// Core Engine: 3-Layer Map Art (Biomes, Rounded Roads, Trees/Rocks), Gem-Unlockable Lightning & Paladin Towers, 10 Enemies

import { WORLD_W, WORLD_H, TOWERS, TOWER_BRANCHES, ENEMIES, PERKS, QUESTS, LEVELS, getMapLayout, generateEndlessWave } from './data.js';
import { SFX } from './audio.js';

const SAVE_KEY = 'TD_WEBGL_SAVE_V2';

export class SaveStore {
  constructor() {
    this.data = this.load();
  }

  defaultData() {
    return {
      unlockedLevel: 1,
      stars: {},
      gems: 35,
      sound: true,
      endlessBest: 0,
      unlockedTowers: ['archer', 'cannon', 'ice', 'poison', 'mine'],
      stats: { kills: 0, shatter: 0, flawless: 0 },
      claimedQuests: []
    };
  }

  load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return this.defaultData();
      const parsed = Object.assign(this.defaultData(), JSON.parse(raw));
      if (!Array.isArray(parsed.unlockedTowers)) parsed.unlockedTowers = this.defaultData().unlockedTowers;
      return parsed;
    } catch {
      return this.defaultData();
    }
  }

  save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.data)); } catch {}
  }

  isTowerUnlocked(towerId) {
    const cfg = TOWERS[towerId];
    if (!cfg || !cfg.unlockGems) return true;
    return this.data.unlockedTowers.includes(towerId);
  }

  unlockTower(towerId) {
    const cfg = TOWERS[towerId];
    if (!cfg || this.isTowerUnlocked(towerId)) return true;
    if (this.data.gems < cfg.unlockGems) return false;
    this.data.gems -= cfg.unlockGems;
    this.data.unlockedTowers.push(towerId);
    this.save();
    return true;
  }

  recordWin(levelId, stars, isFlawless) {
    const prev = this.data.stars[levelId] || 0;
    if (stars > prev) {
      this.data.stars[levelId] = stars;
      if (stars === 3 && prev < 3) this.data.gems += 10;
    }
    if (levelId >= this.data.unlockedLevel && levelId < LEVELS.length) {
      this.data.unlockedLevel = levelId + 1;
    }
    if (isFlawless) this.data.stats.flawless += 1;
    this.save();
  }

  getQuestProgress(qId) {
    if (qId === 'kills_30') return this.data.stats.kills;
    if (qId === 'shatter_10') return this.data.stats.shatter;
    if (qId === 'flawless_1') return this.data.stats.flawless;
    if (qId === 'endless_10') return this.data.endlessBest;
    return 0;
  }

  claimQuest(qId) {
    const q = QUESTS.find(x => x.id === qId);
    if (!q || this.data.claimedQuests.includes(qId)) return false;
    if (this.getQuestProgress(qId) < q.target) return false;
    this.data.claimedQuests.push(qId);
    this.data.gems += q.rewardGems;
    this.save();
    return true;
  }
}

export class GameEngine {
  constructor(bgCanvas, renderer, overlayCanvas, saveStore, uiHooks) {
    this.bgCanvas = bgCanvas;
    this.bctx = bgCanvas.getContext('2d');
    this.renderer = renderer;
    this.overlay = overlayCanvas;
    this.octx = overlayCanvas.getContext('2d');
    this.save = saveStore;
    this.ui = uiHooks;

    this.state = 'menu';
    this.speed = 1;
    this.isEndless = false;
    this.levelConfig = LEVELS[0];
    this.layout = getMapLayout(0);

    this.gold = 150;
    this.lives = 20;
    this.maxLives = 20;
    this.waveIndex = 0;
    this.totalWaves = 5;
    this.waveActive = false;
    this.waveWaitTimer = 3.5;
    this.spawnQueue = [];
    this.spawnTimer = 0;

    this.slots = [];
    this.enemies = [];
    this.projectiles = [];
    this.vfx = [];
    this.traps = [];
    this.floaters = [];
    this.particles = [];
    this.lightningArcs = [];
    this.paladins = [];
    this.roadSamples = [];

    this.selectedTool = 'archer';
    this.inspectedSlot = null;
    this.hoverPos = { x: -999, y: -999 };
    this.skills = { arrowRainCd: 0, arrowRainMax: 18, frostNovaCd: 0, frostNovaMax: 24 };
    this.perks = { dmgMult: 1, rateMult: 1, bonusGold: 0, ricochet: 0, aoeMult: 1 };

    this.shakeTime = 0;
    this.shakeAmp = 0;
    this.animClock = 0;
    this._rebuildMapArt();
  }

  startLevel(levelId, endless = false) {
    this.isEndless = endless;
    this.levelConfig = endless
      ? { id: 99, title: 'Thử Thách Vô Hạn', mapIndex: 3, startGold: 190, waves: [] }
      : (LEVELS.find(l => l.id === levelId) || LEVELS[0]);

    this.layout = getMapLayout(this.levelConfig.mapIndex);
    this.gold = this.levelConfig.startGold;
    this.lives = 20;
    this.maxLives = 20;
    this.waveIndex = 0;
    this.totalWaves = endless ? 999 : this.levelConfig.waves.length;
    this.waveActive = false;
    this.waveWaitTimer = 3.5;
    this.spawnQueue = [];
    this.spawnTimer = 0;
    this.speed = 1;

    this.enemies = [];
    this.projectiles = [];
    this.vfx = [];
    this.traps = [];
    this.floaters = [];
    this.particles = [];
    this.lightningArcs = [];
    this.paladins = [];
    this.inspectedSlot = null;
    this.selectedTool = 'archer';
    this.shakeTime = 0;

    this.skills.arrowRainCd = 0;
    this.skills.frostNovaCd = 0;
    this.perks = { dmgMult: 1, rateMult: 1, bonusGold: 0, ricochet: 0, aoeMult: 1 };

    this.slots = this.layout.slots.map((s, idx) => ({
      id: idx, x: s.x, y: s.y, buff: s.buff, tower: null
    }));

    this._rebuildMapArt();
    this.state = 'playing';
    this.ui.onHudUpdate(this);
  }

  // Pre-render gorgeous static map: biome terrain, silky-smooth rounded cobblestone road, trees, boulders & flowers!
  _rebuildMapArt() {
    this.roadSamples = [];
    const wps = this.layout.waypoints;
    for (let i = 0; i < wps.length - 1; i++) {
      const a = wps[i], b = wps[i + 1];
      const dist = Math.hypot(b.x - a.x, b.y - a.y);
      const steps = Math.max(4, Math.ceil(dist / 22));
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        this.roadSamples.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
      }
    }

    const ctx = this.bctx;
    const biome = this.layout.biome || 'meadow';

    // 1. Rich biome gradient ground
    const grad = ctx.createRadialGradient(WORLD_W * 0.5, WORLD_H * 0.42, 80, WORLD_W * 0.5, WORLD_H * 0.5, WORLD_W * 0.72);
    if (biome === 'meadow') { grad.addColorStop(0, '#7cc942'); grad.addColorStop(1, '#4c8e27'); }
    else if (biome === 'desert') { grad.addColorStop(0, '#e0b36a'); grad.addColorStop(1, '#b67d3b'); }
    else if (biome === 'frost') { grad.addColorStop(0, '#72a8b8'); grad.addColorStop(1, '#3f6878'); }
    else { grad.addColorStop(0, '#4f4348'); grad.addColorStop(1, '#261e21'); }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);

    // Deterministic RNG per map layout
    let seed = (this.levelConfig.mapIndex + 1) * 9187;
    const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

    // 2. Soft sunlit terrain patches & texture tufts
    for (let i = 0; i < 48; i++) {
      const px = rand() * WORLD_W;
      const py = rand() * WORLD_H;
      const rx = 45 + rand() * 85;
      const ry = 28 + rand() * 52;
      ctx.fillStyle = biome === 'meadow' ? (rand() > 0.5 ? 'rgba(155, 224, 86, 0.22)' : 'rgba(56, 118, 28, 0.16)')
        : biome === 'desert' ? (rand() > 0.5 ? 'rgba(250, 218, 150, 0.22)' : 'rgba(155, 92, 36, 0.16)')
        : biome === 'frost' ? (rand() > 0.5 ? 'rgba(224, 246, 255, 0.24)' : 'rgba(32, 65, 82, 0.18)')
        : (rand() > 0.7 ? 'rgba(234, 88, 12, 0.14)' : 'rgba(24, 16, 18, 0.26)');
      ctx.beginPath();
      ctx.ellipse(px, py, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Silky-Smooth Rounded Cobblestone Road (layered border -> rim -> fill -> cobblestones!)
    const traceRoad = () => {
      ctx.beginPath();
      ctx.moveTo(wps[0].x, wps[0].y);
      for (let i = 1; i < wps.length - 1; i++) {
        const prev = wps[i - 1], curr = wps[i], next = wps[i + 1];
        // Smooth quadratic rounded corners (radius 48px)!
        const r = 48;
        const v1x = prev.x - curr.x, v1y = prev.y - curr.y;
        const l1 = Math.hypot(v1x, v1y);
        const v2x = next.x - curr.x, v2y = next.y - curr.y;
        const l2 = Math.hypot(v2x, v2y);
        const p1x = curr.x + (v1x / l1) * Math.min(r, l1 * 0.4);
        const p1y = curr.y + (v1y / l1) * Math.min(r, l1 * 0.4);
        const p2x = curr.x + (v2x / l2) * Math.min(r, l2 * 0.4);
        const p2y = curr.y + (v2y / l2) * Math.min(r, l2 * 0.4);
        ctx.lineTo(p1x, p1y);
        ctx.quadraticCurveTo(curr.x, curr.y, p2x, p2y);
      }
      ctx.lineTo(wps[wps.length - 1].x, wps[wps.length - 1].y);
    };

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // Outer grass/earth shadow
    traceRoad(); ctx.strokeStyle = 'rgba(22, 16, 8, 0.34)'; ctx.lineWidth = 84; ctx.stroke();
    // Road curb border
    traceRoad(); ctx.strokeStyle = this.layout.roadBorder; ctx.lineWidth = 74; ctx.stroke();
    // Road warm surface
    traceRoad(); ctx.strokeStyle = this.layout.roadFill; ctx.lineWidth = 62; ctx.stroke();
    // Center highlight strip
    traceRoad(); ctx.strokeStyle = 'rgba(255, 246, 220, 0.22)'; ctx.lineWidth = 34; ctx.stroke();

    // Scattered rounded cobblestones along road
    for (let i = 0; i < this.roadSamples.length; i += 1) {
      const pt = this.roadSamples[i];
      for (let p = 0; p < 2; p++) {
        const ox = (rand() - 0.5) * 44;
        const oy = (rand() - 0.5) * 44;
        ctx.fillStyle = rand() > 0.4 ? this.layout.roadPebble : 'rgba(255,244,218,0.28)';
        ctx.beginPath();
        ctx.ellipse(pt.x + ox, pt.y + oy, 5 + rand() * 5, 3.5 + rand() * 3.5, rand() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 4. Generate & Y-sort Environment Props (Trees, Rocks, Flowers, Crystals) safely outside roads, slots & HUD margins!
    const props = [];
    const isClear = (x, y, pad) => {
      if (y < 78 || y > WORLD_H - 96 || x < 42 || x > WORLD_W - 60) return false;
      for (const rs of this.roadSamples) if (Math.hypot(rs.x - x, rs.y - y) < pad + 44) return false;
      for (const sl of this.layout.slots) if (Math.hypot(sl.x - x, sl.y - y) < pad + 56) return false;
      const end = wps[wps.length - 1];
      if (Math.hypot(end.x - x, end.y - y) < 135) return false;
      for (const pr of props) if (Math.hypot(pr.x - x, pr.y - y) < pad + pr.r) return false;
      return true;
    };

    // Trees & Large Rocks
    for (let tries = 0; tries < 240 && props.length < 44; tries++) {
      const x = 50 + rand() * (WORLD_W - 110);
      const y = 85 + rand() * (WORLD_H - 185);
      const roll = rand();
      const kind = roll < 0.52 ? 'tree' : (roll < 0.82 ? 'rock' : 'accent');
      const r = kind === 'tree' ? 28 : (kind === 'rock' ? 20 : 12);
      if (isClear(x, y, r)) {
        props.push({ x, y, kind, r, s: 0.82 + rand() * 0.42, v: rand() });
      }
    }
    props.sort((a, b) => a.y - b.y);

    for (const pr of props) {
      if (pr.kind === 'tree') this._drawBiomeTree(ctx, pr.x, pr.y, pr.s, biome);
      else if (pr.kind === 'rock') this._drawBiomeRock(ctx, pr.x, pr.y, pr.s, biome);
      else this._drawBiomeAccent(ctx, pr.x, pr.y, pr.s, biome, pr.v);
    }
  }

  _drawBiomeTree(ctx, x, y, s, biome) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    // Ground shadow
    ctx.fillStyle = 'rgba(15, 20, 10, 0.28)';
    ctx.beginPath(); ctx.ellipse(4, 6, 24, 11, 0, 0, Math.PI * 2); ctx.fill();

    if (biome === 'desert') {
      // Stylized Saguaro Cactus
      ctx.fillStyle = '#2d7a47'; ctx.strokeStyle = '#1b472a'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(-7, -40, 14, 44, 7); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(-19, -28, 12, 8, 4); ctx.roundRect(-19, -36, 8, 14, 4); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(7, -22, 12, 8, 4); ctx.roundRect(11, -33, 8, 17, 4); ctx.fill(); ctx.stroke();
    } else if (biome === 'volcanic') {
      // Obsidian Spire + Glowing Lava Base
      ctx.fillStyle = '#f97316';
      ctx.beginPath(); ctx.ellipse(0, 4, 14, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2d232b'; ctx.strokeStyle = '#140f13'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-14, 4); ctx.lineTo(-4, -44); ctx.lineTo(4, -36); ctx.lineTo(13, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#5c4b59';
      ctx.beginPath(); ctx.moveTo(-4, -44); ctx.lineTo(0, -10); ctx.lineTo(-10, 2); ctx.closePath(); ctx.fill();
    } else if (biome === 'frost') {
      // Snow-dusted Pine Tree
      ctx.fillStyle = '#4a3222'; ctx.fillRect(-5, -10, 10, 14);
      const layers = [[-22, -8, 0, -34, 22, -8], [-18, -22, 0, -48, 18, -22], [-13, -34, 0, -58, 13, -34]];
      for (const [x1, y1, x2, y2, x3, y3] of layers) {
        ctx.fillStyle = '#265863'; ctx.strokeStyle = '#16353d'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#e0f2fe';
        ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - (x2 - x1) * 0.45, y2 + (y1 - y2) * 0.45); ctx.lineTo(x2 + (x3 - x2) * 0.45, y2 + (y3 - y2) * 0.45); ctx.closePath(); ctx.fill();
      }
    } else {
      // Lush Cartoon Oak Tree
      ctx.fillStyle = '#6b4423'; ctx.strokeStyle = '#3b2210'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(-6, -18, 12, 22, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2e7d32'; ctx.strokeStyle = '#1b4a1e';
      ctx.beginPath(); ctx.arc(-12, -26, 15, 0, Math.PI * 2); ctx.arc(12, -26, 14, 0, Math.PI * 2); ctx.arc(0, -38, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#5cb83c';
      ctx.beginPath(); ctx.arc(-5, -39, 10, 0, Math.PI * 2); ctx.arc(7, -30, 8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  _drawBiomeRock(ctx, x, y, s, biome) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = 'rgba(15, 18, 12, 0.25)';
    ctx.beginPath(); ctx.ellipse(2, 5, 19, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = biome === 'desert' ? '#b56e3b' : biome === 'frost' ? '#648394' : biome === 'volcanic' ? '#3d3338' : '#7d858a';
    ctx.strokeStyle = '#2d3338'; ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-16, 4); ctx.lineTo(-13, -10); ctx.lineTo(-2, -16); ctx.lineTo(12, -11); ctx.lineTo(16, 4); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.beginPath(); ctx.moveTo(-11, -8); ctx.lineTo(-2, -14); ctx.lineTo(7, -9); ctx.lineTo(-3, -4); ctx.closePath(); ctx.fill();
    if (biome === 'meadow') {
      ctx.fillStyle = '#5cb83c';
      ctx.beginPath(); ctx.ellipse(-7, -10, 6, 3, -0.3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  _drawBiomeAccent(ctx, x, y, s, biome, v) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    if (biome === 'meadow') {
      ctx.fillStyle = v > 0.5 ? '#fde047' : '#f472b6';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.arc((i - 1) * 7, (i % 2) * -5, 3.2, 0, Math.PI * 2); ctx.fill();
      }
    } else if (biome === 'frost') {
      ctx.fillStyle = '#7dd3fc'; ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(6, 0); ctx.lineTo(0, 5); ctx.lineTo(-6, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (biome === 'volcanic') {
      ctx.fillStyle = 'rgba(249, 115, 22, 0.65)';
      ctx.beginPath(); ctx.ellipse(0, 0, 12, 5, 0.3, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#7a9e3b';
      ctx.beginPath(); ctx.arc(0, 0, 6, Math.PI, 0); ctx.fill();
    }
    ctx.restore();
  }

  setTool(toolId) {
    if (TOWERS[toolId] && !this.save.isTowerUnlocked(toolId)) {
      this.ui.onRequestUnlockTower(toolId);
      return;
    }
    this.selectedTool = toolId;
    this.inspectedSlot = null;
    this.ui.onSlotInspect(null);
    this.ui.onHudUpdate(this);
  }

  toggleSpeed() { this.speed = this.speed === 1 ? 2 : 1; this.ui.onHudUpdate(this); }

  togglePause() {
    if (this.state === 'playing') this.state = 'paused';
    else if (this.state === 'paused') this.state = 'playing';
    this.ui.onPauseChanged(this.state === 'paused');
  }

  callWaveEarly() {
    if (this.state !== 'playing' || this.waveActive) return;
    if (!this.isEndless && this.waveIndex >= this.totalWaves) return;
    this.gold += 15;
    this.addFloater(WORLD_W * 0.5, 95, '+15g Gọi Đợt Sớm!', '#facc15', 1.2);
    SFX.playCoin();
    this._startNextWave();
    this.ui.onHudUpdate(this);
  }

  triggerFrostNova() {
    if (this.state !== 'playing' || this.skills.frostNovaCd > 0) return;
    this.skills.frostNovaCd = this.skills.frostNovaMax;
    SFX.playCombo();
    for (const e of this.enemies) {
      if (e.dead) continue;
      e.slowPct = Math.max(e.slowPct, 0.62);
      e.slowTimer = Math.max(e.slowTimer, 4.5);
      e.revealedTimer = Math.max(e.revealedTimer, 4.5);
      this.spawnVfx('ice_impact', e.x, e.y, 0.9);
    }
    this.addFloater(WORLD_W * 0.5, 160, 'BÃO TUYẾT! (-62% Tốc 4.5s)', '#38bdf8', 1.4);
    this.ui.onHudUpdate(this);
  }

  useSupportBoost(type) {
    if (this.state !== 'playing') return false;
    const costs = { gold: 10, lives: 15, slow: 15 };
    const cost = costs[type] || 15;
    if (this.save.data.gems < cost) return false;
    this.save.data.gems -= cost;
    this.save.save();
    if (type === 'gold') { this.gold += 60; this.addFloater(WORLD_W * 0.5, 140, '+60 Vàng!', '#facc15', 1.3); SFX.playCoin(); }
    else if (type === 'lives') { this.lives = Math.min(this.maxLives, this.lives + 4); this.addFloater(WORLD_W * 0.5, 140, '+4 Mạng!', '#4ade80', 1.3); SFX.playBuild(); }
    else if (type === 'slow') {
      for (const e of this.enemies) if (!e.dead) { e.slowPct = Math.max(e.slowPct, 0.55); e.slowTimer = Math.max(e.slowTimer, 5.5); }
      this.addFloater(WORLD_W * 0.5, 140, 'Đóng Băng Toàn Bản Đồ!', '#38bdf8', 1.3); SFX.playCombo();
    }
    this.ui.onHudUpdate(this);
    return true;
  }

  applyPerk(perkId) {
    if (perkId === 'damage_up') this.perks.dmgMult += 0.18;
    else if (perkId === 'firerate_up') this.perks.rateMult += 0.18;
    else if (perkId === 'gold_rush') this.perks.bonusGold += 3;
    else if (perkId === 'instant_gold') { this.gold += 55; SFX.playCoin(); }
    else if (perkId === 'ricochet') this.perks.ricochet += 1;
    else if (perkId === 'mega_blast') this.perks.aoeMult += 0.35;
    SFX.playBuild();
    this.state = 'playing';
    this.ui.onHudUpdate(this);
  }

  _findClosestRoadPoint(x, y) {
    let best = this.roadSamples[0] || { x, y };
    let minD = 1e9;
    for (const rs of this.roadSamples) {
      const d = Math.hypot(rs.x - x, rs.y - y);
      if (d < minD) { minD = d; best = rs; }
    }
    return best;
  }

  _spawnPaladinSquad(slot) {
    // Clear any enemy blocked by old units from this slot
    for (const e of this.enemies) {
      if (e.blockedBy && e.blockedBy.slotId === slot.id) e.blockedBy = null;
    }
    this.paladins = this.paladins.filter(u => u.slotId !== slot.id);
    const rally = this._findClosestRoadPoint(slot.x, slot.y);
    const stats = this.getTowerStats(slot);
    const maxHp = Math.round(120 * Math.pow(1.35, slot.tower.level - 1) * (stats.branch?.hpMult || 1));
    for (let i = 0; i < 2; i++) {
      this.paladins.push({
        slotId: slot.id,
        homeX: rally.x + (i === 0 ? -18 : 18),
        homeY: rally.y + (i === 0 ? -8 : 8),
        x: slot.x,
        y: slot.y,
        hp: maxHp,
        maxHp,
        atkCd: 0,
        respawnTimer: 0,
        facingLeft: false,
        target: null
      });
    }
  }

  handleCanvasClick(wx, wy) {
    if (this.state !== 'playing') return;

    if (this.selectedTool === 'arrow_rain') {
      if (this.skills.arrowRainCd <= 0) {
        this.skills.arrowRainCd = this.skills.arrowRainMax;
        SFX.playHit(true);
        this.triggerShake(7, 0.22);
        for (let k = 0; k < 5; k++) {
          this.spawnVfx('cannon_explosion', wx + (Math.random() - 0.5) * 120, wy + (Math.random() - 0.5) * 90, 0.88);
        }
        for (const e of this.enemies) {
          if (!e.dead && Math.hypot(e.x - wx, e.y - wy) <= 165) this._damageEnemy(e, 68 * this.perks.dmgMult, 'physical');
        }
        this.addFloater(wx, wy - 30, 'MƯA TÊN!', '#fb923c', 1.35);
      }
      this.selectedTool = 'archer';
      this.ui.onHudUpdate(this);
      return;
    }

    if (this.selectedTool === 'shovel') {
      if (this.gold < 60) { this.addFloater(wx, wy - 20, 'Cần 60g!', '#f87171', 1.0); return; }
      if (!this._canDigSlotAt(wx, wy)) {
        this.addFloater(wx, wy - 20, 'Không thể đào ở đây!', '#fbbf24', 1.0);
        return;
      }
      this.gold -= 60;
      const newId = this.slots.length;
      this.slots.push({ id: newId, x: wx, y: wy, buff: 'normal', tower: null });

      // Clear ground patch on #bg-canvas so any tree/rock underneath is cleanly removed!
      const bctx = this.bctx;
      const biome = this.layout.biome || 'meadow';
      bctx.save();
      bctx.fillStyle = biome === 'meadow' ? '#65aa33' : biome === 'desert' ? '#cca059' : biome === 'frost' ? '#588999' : '#3a3034';
      bctx.beginPath(); bctx.arc(wx, wy, 52, 0, Math.PI * 2); bctx.fill();
      bctx.fillStyle = 'rgba(72, 48, 26, 0.45)';
      bctx.beginPath(); bctx.ellipse(wx, wy + 2, 46, 37, 0, 0, Math.PI * 2); bctx.fill();
      bctx.restore();

      SFX.playBuild();
      this.triggerShake(3, 0.12);
      this.spawnParticles(wx, wy, '#a87114', 14);
      this.addFloater(wx, wy - 36, 'Đào ô đặt tháp (-60g)', '#4ade80', 1.1);
      this.selectedTool = 'archer';
      this.ui.onHudUpdate(this);
      return;
    }

    if (this.selectedTool === 'trap') {
      if (this.gold < 35) { this.addFloater(wx, wy - 20, 'Cần 35g!', '#f87171', 1.0); return; }
      if (!this._isNearRoad(wx, wy, 48)) { this.addFloater(wx, wy - 20, 'Đặt bẫy lên đường đi!', '#fbbf24', 1.0); return; }
      this.gold -= 35;
      this.traps.push({ x: wx, y: wy, charges: 3, cd: 0 });
      SFX.playBuild();
      this.addFloater(wx, wy - 20, 'Đặt Bẫy Gai (-35g)', '#e2e8f0', 1.0);
      this.ui.onHudUpdate(this);
      return;
    }

    for (const slot of this.slots) {
      if (Math.hypot(wx - slot.x, wy - slot.y) <= 46) {
        if (!slot.tower) {
          const cfg = TOWERS[this.selectedTool] || TOWERS.archer;
          if (!this.save.isTowerUnlocked(cfg.id)) { this.ui.onRequestUnlockTower(cfg.id); return; }
          if (this.gold < cfg.cost) { this.addFloater(slot.x, slot.y - 35, `Cần ${cfg.cost}g!`, '#f87171', 1.05); return; }
          this.gold -= cfg.cost;
          slot.tower = {
            type: cfg.id, level: 1, branch: null, targetMode: 'first',
            invested: cfg.cost, cd: 0, stunTimer: 0, hexTimer: 0, mineTimer: 0, facingLeft: false, attackAnimTimer: 0
          };
          if (cfg.id === 'paladin') this._spawnPaladinSquad(slot);
          SFX.playBuild();
          this.spawnParticles(slot.x, slot.y - 16, '#f2c14e', 10);
          this.addFloater(slot.x, slot.y - 45, `Xây ${cfg.name}!`, '#4ade80', 1.05);
          this.inspectedSlot = null;
          this.ui.onSlotInspect(null);
          this.ui.onHudUpdate(this);
        } else {
          this.inspectedSlot = slot;
          this.ui.onSlotInspect(slot);
        }
        return;
      }
    }

    this.inspectedSlot = null;
    this.ui.onSlotInspect(null);
  }

  getBranchConfig(tower) {
    if (!tower || !tower.branch) return null;
    const list = TOWER_BRANCHES[tower.type];
    return list ? list.find(b => b.id === tower.branch) || null : null;
  }

  getTowerStats(slot) {
    const t = slot.tower;
    const cfg = TOWERS[t.type];
    const br = this.getBranchConfig(t);
    const lvDmg = Math.pow(1.4, t.level - 1);
    const rangeBuff = slot.buff === 'stone' ? 1.25 : 1.0;
    const rateBuff = slot.buff === 'wind' ? 1.20 : 1.0;
    return {
      damage: cfg.damage * lvDmg * (br?.dmgMult || 1) * this.perks.dmgMult,
      range: cfg.range * rangeBuff * (br?.rangeMult || 1),
      fireRate: cfg.fireRate * rateBuff * (br?.rateMult || 1) * this.perks.rateMult,
      aoeRadius: (br?.aoeRadius || cfg.aoeRadius) * (br?.aoeMult || 1) * (cfg.id === 'cannon' ? this.perks.aoeMult : 1),
      chainCount: br?.chainCount || cfg.chainCount || 0,
      branch: br
    };
  }

  cycleInspectedTargetMode() {
    const slot = this.inspectedSlot;
    if (!slot || !slot.tower || slot.tower.type === 'mine' || slot.tower.type === 'paladin') return;
    const order = ['first', 'strong', 'weak'];
    slot.tower.targetMode = order[(order.indexOf(slot.tower.targetMode || 'first') + 1) % order.length];
    this.ui.onSlotInspect(slot);
  }

  upgradeInspectedTower(branchId = null) {
    const slot = this.inspectedSlot;
    if (!slot || !slot.tower) return;
    const cfg = TOWERS[slot.tower.type];
    if (slot.tower.level >= cfg.maxLevel) return;
    const cost = Math.round(cfg.cost * Math.pow(1.25, slot.tower.level));
    if (this.gold < cost) { this.addFloater(slot.x, slot.y - 45, `Cần ${cost}g!`, '#f87171', 1.05); return; }
    this.gold -= cost;
    slot.tower.level += 1;
    slot.tower.invested += cost;
    if (slot.tower.level === 3 && branchId) slot.tower.branch = branchId;
    if (slot.tower.type === 'paladin') this._spawnPaladinSquad(slot);

    SFX.playBuild();
    this.spawnVfx('archer_impact', slot.x, slot.y - 30, 1.15);
    this.spawnParticles(slot.x, slot.y - 24, '#f2c14e', 14);
    const br = this.getBranchConfig(slot.tower);
    this.addFloater(slot.x, slot.y - 55, br ? `Tiến hóa: ${br.name}!` : `Cấp ${slot.tower.level}!`, '#facc15', 1.25);
    this.ui.onSlotInspect(slot);
    this.ui.onHudUpdate(this);
  }

  sellInspectedTower() {
    const slot = this.inspectedSlot;
    if (!slot || !slot.tower) return;
    const refund = Math.round(slot.tower.invested * 0.6);
    this.gold += refund;
    if (slot.tower.type === 'paladin') {
      for (const e of this.enemies) {
        if (e.blockedBy && e.blockedBy.slotId === slot.id) e.blockedBy = null;
      }
      this.paladins = this.paladins.filter(u => u.slotId !== slot.id);
    }
    slot.tower = null;
    this.inspectedSlot = null;
    SFX.playCoin();
    this.addFloater(slot.x, slot.y - 35, `+${refund}g Bán Tháp`, '#facc15', 1.1);
    this.ui.onSlotInspect(null);
    this.ui.onHudUpdate(this);
  }

  _canDigSlotAt(x, y) {
    if (x < 68 || x > WORLD_W - 78 || y < 92 || y > WORLD_H - 110) return false;
    for (const r of this.roadSamples) if (Math.hypot(r.x - x, r.y - y) < 68) return false;
    for (const s of this.slots) if (Math.hypot(s.x - x, s.y - y) < 88) return false;
    const end = this.layout.waypoints[this.layout.waypoints.length - 1];
    if (Math.hypot(end.x - x, end.y - y) < 130) return false;
    return true;
  }

  _isNearRoad(x, y, maxDist) {
    for (const r of this.roadSamples) if (Math.hypot(r.x - x, r.y - y) <= maxDist) return true;
    return false;
  }

  _startNextWave() {
    this.waveIndex += 1;
    this.waveActive = true;
    SFX.playWave();
    const waveCfg = this.isEndless ? generateEndlessWave(this.waveIndex) : this.levelConfig.waves[this.waveIndex - 1];
    this.spawnQueue = [];
    for (const g of waveCfg.groups) for (let i = 0; i < g.count; i++) this.spawnQueue.push({ type: g.enemy, delay: g.interval });
    this.spawnTimer = 0.1;
    if (this.isEndless && this.waveIndex > this.save.data.endlessBest) {
      this.save.data.endlessBest = this.waveIndex;
      this.save.save();
    }
    this.ui.onHudUpdate(this);
  }

  _spawnEnemy(type, customPos = null, customWpIndex = 1, hpScale = 1) {
    const cfg = ENEMIES[type] || ENEMIES.normal;
    const waveRate = type === 'boss' ? 0.20 : 0.26;
    const hpMult = (1 + waveRate * (this.waveIndex - 1)) * hpScale;
    const start = customPos || this.layout.waypoints[0];
    this.enemies.push({
      type, x: start.x, y: start.y, wpIndex: customWpIndex,
      hp: cfg.hp * hpMult, maxHp: cfg.hp * hpMult, speed: cfg.speed,
      armorShred: 0, isStealth: !!cfg.isStealth, revealedTimer: 0,
      freezeTimer: 0, slowPct: 0, slowTimer: 0, hasteTimer: 0,
      dashUsed: false, dashTimer: 0,
      blinkUsed: false,
      shieldTimer: 0, shieldCd: 3.0 + Math.random() * 2.0,
      hexCd: 4.5,
      poisonDps: 0, poisonTimer: 0, plagueTagged: false,
      bossPhase1: false, enraged: false, bossSkillTimer: 5.5,
      healTimer: 0, shamanTimer: 0, blockedBy: null,
      facingLeft: false, hitTimer: 0, dead: false, deathTimer: 0
    });
    if (type === 'boss') {
      this.triggerShake(7, 0.3);
      SFX.playBossRoar();
      this.addFloater(WORLD_W * 0.5, 165, 'RỒNG CHÚA XUẤT HIỆN!', '#ef4444', 1.45);
    }
  }

  _fireChainLightning(slot, firstTarget, stats) {
    const chainMax = stats.chainCount || 3;
    const visited = new Set([firstTarget]);
    const pts = [{ x: slot.x, y: slot.y - 62 }, { x: firstTarget.x, y: firstTarget.y - 18 }];
    let curr = firstTarget;
    let dmg = stats.damage;

    this._damageEnemy(curr, dmg, 'magical', true);
    curr.revealedTimer = Math.max(curr.revealedTimer, 2.5);
    if (stats.branch?.stunDur && curr.type !== 'boss') curr.freezeTimer = Math.max(curr.freezeTimer, stats.branch.stunDur);

    for (let jump = 1; jump < chainMax; jump++) {
      let next = null;
      let minD = 185;
      for (const e of this.enemies) {
        if (!e.dead && !visited.has(e)) {
          const d = Math.hypot(e.x - curr.x, e.y - curr.y);
          if (d < minD) { minD = d; next = e; }
        }
      }
      if (!next) break;
      visited.add(next);
      pts.push({ x: next.x, y: next.y - 18 });
      dmg *= 0.85;
      this._damageEnemy(next, dmg, 'magical', true);
      next.revealedTimer = Math.max(next.revealedTimer, 2.5);
      if (stats.branch?.stunDur && next.type !== 'boss') next.freezeTimer = Math.max(next.freezeTimer, stats.branch.stunDur * 0.7);
      this.spawnParticles(next.x, next.y - 18, '#a5f3fc', 5);
      curr = next;
    }

    this.lightningArcs.push({ pts, age: 0, life: 0.24 });
    SFX.playCombo();
  }

  update(rawDt) {
    const dt = Math.min(rawDt, 0.05) * (this.state === 'playing' ? this.speed : 0);
    this.animClock += Math.min(rawDt, 0.05) * (this.state === 'playing' ? this.speed : 0.4);
    if (this.state !== 'playing') return;

    if (this.skills.arrowRainCd > 0) this.skills.arrowRainCd = Math.max(0, this.skills.arrowRainCd - dt);
    if (this.skills.frostNovaCd > 0) this.skills.frostNovaCd = Math.max(0, this.skills.frostNovaCd - dt);
    if (this.shakeTime > 0) this.shakeTime = Math.max(0, this.shakeTime - rawDt);

    // Wave Spawner
    if (!this.waveActive) {
      if (this.isEndless || this.waveIndex < this.totalWaves) {
        this.waveWaitTimer -= dt;
        if (this.waveWaitTimer <= 0) this._startNextWave();
      }
    } else {
      if (this.spawnQueue.length > 0) {
        this.spawnTimer -= dt;
        if (this.spawnTimer <= 0) {
          const item = this.spawnQueue.shift();
          this._spawnEnemy(item.type);
          this.spawnTimer = item.delay;
        }
      } else if (this.enemies.every(e => e.dead)) {
        this.waveActive = false;
        this.waveWaitTimer = 5.0;
        if (!this.isEndless && this.waveIndex >= this.totalWaves) { this._endGame(true); return; }
        const pool = [...PERKS].sort(() => Math.random() - 0.5).slice(0, 3);
        this.state = 'perk';
        this.ui.onShowPerks(pool, this.waveIndex);
        return;
      }
    }

    // Update Towers
    for (const slot of this.slots) {
      const t = slot.tower;
      if (!t || t.type === 'paladin') continue;
      const cfg = TOWERS[t.type];
      if (t.attackAnimTimer > 0) t.attackAnimTimer = Math.max(0, t.attackAnimTimer - dt);
      if (t.hexTimer > 0) t.hexTimer = Math.max(0, t.hexTimer - dt);
      if (t.stunTimer > 0) { t.stunTimer = Math.max(0, t.stunTimer - dt); continue; }

      if (t.type === 'mine') {
        t.mineTimer += dt;
        if (t.mineTimer >= cfg.tickInterval) {
          t.mineTimer = 0;
          const gain = Math.round(cfg.goldPerTick * (1 + 0.5 * (t.level - 1)));
          this.gold += gain;
          SFX.playCoin();
          this.addFloater(slot.x, slot.y - 36, `+${gain}g`, '#facc15', 1.1);
          this.ui.onHudUpdate(this);
        }
        continue;
      }

      if (t.type === 'ice' || t.type === 'poison' || t.type === 'lightning') {
        const stats = this.getTowerStats(slot);
        for (const e of this.enemies) {
          if (!e.dead && e.isStealth && Math.hypot(e.x - slot.x, e.y - slot.y) <= stats.range) {
            e.revealedTimer = Math.max(e.revealedTimer, 1.5);
          }
        }
      }

      t.cd -= dt;
      if (t.cd <= 0) {
        const stats = this.getTowerStats(slot);
        const canSeeStealth = t.type === 'ice' || t.type === 'poison' || t.type === 'lightning';
        const target = this._findBestTarget(slot.x, slot.y, stats.range, t.targetMode || 'first', canSeeStealth);
        if (target) {
          t.facingLeft = target.x < slot.x;
          t.attackAnimTimer = 0.28;
          if (t.type === 'lightning') {
            this._fireChainLightning(slot, target, stats);
          } else {
            this.projectiles.push({
              towerType: t.type, branch: stats.branch, aoeRadius: stats.aoeRadius,
              x: slot.x, y: slot.y - 54, target, tx: target.x, ty: target.y,
              speed: cfg.projSpeed, damage: stats.damage,
              rot: Math.atan2(target.y - (slot.y - 54), target.x - slot.x),
              bouncesLeft: t.type === 'archer' ? this.perks.ricochet : 0
            });
            SFX.playShoot(t.type);
          }
          const hexMult = t.hexTimer > 0 ? 0.5 : 1.0;
          t.cd = 1 / Math.max(0.05, stats.fireRate * hexMult);
        }
      }
    }

    // Update Paladin Knights (Clean Block, Assist & Melee Fight — zero deadlocks!)
    for (const u of this.paladins) {
      const slot = this.slots.find(s => s.id === u.slotId);
      if (!slot || !slot.tower) continue;
      const stats = this.getTowerStats(slot);
      if (u.atkCd > 0) u.atkCd = Math.max(0, u.atkCd - dt);

      if (u.respawnTimer > 0) {
        u.respawnTimer -= dt;
        if (u.respawnTimer <= 0) { u.hp = u.maxHp; u.x = slot.x; u.y = slot.y; }
        continue;
      }

      if (stats.branch?.regen && u.hp < u.maxHp) u.hp = Math.min(u.maxHp, u.hp + stats.branch.regen * dt);

      // Release invalid or out-of-leash target
      if (u.target && (u.target.dead || Math.hypot(u.target.x - u.homeX, u.target.y - u.homeY) > 155)) {
        if (u.target.blockedBy === u) u.target.blockedBy = null;
        u.target = null;
      }

      // Acquire enemy: prefer unblocked in range, otherwise ASSIST blocked enemy so no Knight stands idle!
      if (!u.target) {
        let bestUnblocked = null, minU = 135;
        let bestAny = null, minA = 135;
        for (const e of this.enemies) {
          if (e.dead) continue;
          const d = Math.hypot(e.x - u.homeX, e.y - u.homeY);
          if (d < minA) { minA = d; bestAny = e; }
          if ((!e.blockedBy || e.blockedBy === u) && d < minU) { minU = d; bestUnblocked = e; }
        }
        const chosen = bestUnblocked || bestAny;
        if (chosen) {
          u.target = chosen;
          if (!chosen.blockedBy) chosen.blockedBy = u;
        }
      }

      // Move smoothly to melee range (18px offset)
      const destX = u.target ? u.target.x + (u.x <= u.target.x ? -18 : 18) : u.homeX;
      const destY = u.target ? u.target.y : u.homeY;
      const dx = destX - u.x, dy = destY - u.y;
      const dist = Math.hypot(dx, dy);
      if (u.target) u.facingLeft = u.target.x < u.x;
      else if (Math.abs(dx) > 1) u.facingLeft = dx < 0;

      if (dist > 4) {
        const mv = Math.min(dist, 145 * dt);
        u.x += (dx / dist) * mv;
        u.y += (dy / dist) * mv;
      }

      // Attack range (54px) > Enemy block distance (40px) => NEVER deadlocks!
      if (u.target && !u.target.dead && Math.hypot(u.target.x - u.x, u.target.y - u.y) <= 54) {
        if (u.atkCd <= 0) {
          u.atkCd = 0.78;
          const foe = u.target;
          let dmg = stats.damage;
          let isCrit = false;
          if (stats.branch?.critChance && Math.random() < stats.branch.critChance) {
            dmg *= stats.branch.critMult;
            isCrit = true;
            this.addFloater(foe.x, foe.y - 44, `CHÍ MẠNG ${Math.round(dmg)}!`, '#facc15', 1.15);
          }
          if (stats.branch?.cleave) {
            for (const e of this.enemies) {
              if (!e.dead && Math.hypot(e.x - u.x, e.y - u.y) <= 72) this._damageEnemy(e, dmg, 'physical', true);
            }
          } else {
            this._damageEnemy(foe, dmg, 'physical', true);
          }
          if (!isCrit) this.addFloater(foe.x, foe.y - 36, `-${Math.round(dmg)}`, '#fef08a', 0.85);
          this.spawnVfx('archer_impact', foe.x, foe.y - 16, 0.55);
          SFX.playHit(false);

          // Enemy strikes back only if still alive
          if (foe && !foe.dead) {
            u.hp -= (foe.type === 'boss' ? 42 : 12);
            if (u.hp <= 0) {
              for (const e of this.enemies) if (e.blockedBy === u) e.blockedBy = null;
              u.target = null;
              u.respawnTimer = 6.5;
            }
          }
        }
      }
    }

    // Update Road Traps
    for (let i = this.traps.length - 1; i >= 0; i--) {
      const trap = this.traps[i];
      if (trap.cd > 0) { trap.cd -= dt; continue; }
      for (const e of this.enemies) {
        if (!e.dead && Math.hypot(e.x - trap.x, e.y - trap.y) <= 36) {
          this._damageEnemy(e, 34 * this.perks.dmgMult, 'physical');
          e.slowPct = Math.max(e.slowPct, 0.35);
          e.slowTimer = Math.max(e.slowTimer, 2.0);
          this.spawnVfx('archer_impact', trap.x, trap.y, 0.8);
          SFX.playHit(false);
          trap.charges -= 1;
          trap.cd = 0.45;
          if (trap.charges <= 0) this.traps.splice(i, 1);
          break;
        }
      }
    }

    // Update Projectiles
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      if (!p.target || p.target.dead) { this.projectiles.splice(i, 1); continue; }
      p.tx = p.target.x; p.ty = p.target.y - 16;
      const dx = p.tx - p.x, dy = p.ty - p.y;
      const dist = Math.hypot(dx, dy);
      p.rot = Math.atan2(dy, dx);
      const step = p.speed * dt;
      if (dist <= step + 8) { this._onProjectileHit(p); this.projectiles.splice(i, 1); }
      else { p.x += (dx / dist) * step; p.y += (dy / dist) * step; }
    }

    // Update Enemies
    const wps = this.layout.waypoints;
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e.dead) { e.deathTimer -= dt; if (e.deathTimer <= 0) this.enemies.splice(i, 1); continue; }

      if (e.hitTimer > 0) e.hitTimer -= dt;
      if (e.revealedTimer > 0) e.revealedTimer -= dt;
      if (e.freezeTimer > 0) e.freezeTimer -= dt;
      if (e.hasteTimer > 0) e.hasteTimer -= dt;
      if (e.dashTimer > 0) e.dashTimer -= dt;
      if (e.shieldTimer > 0) e.shieldTimer -= dt;
      if (e.slowTimer > 0) { e.slowTimer -= dt; if (e.slowTimer <= 0) e.slowPct = 0; }
      if (e.poisonTimer > 0) {
        e.poisonTimer -= dt;
        this._damageEnemy(e, e.poisonDps * dt, 'magical', false);
        if (e.dead) continue;
        if (e.poisonTimer <= 0) e.poisonDps = 0;
      }

      const cfg = ENEMIES[e.type];

      // Moveset 1: Armored Knight Shield Wall (blocks 75% phys dmg for 2s every 5.5s)
      if (cfg.canShield && e.freezeTimer <= 0) {
        e.shieldCd -= dt;
        if (e.shieldCd <= 0) {
          e.shieldCd = 5.5;
          e.shieldTimer = 2.0;
          this.addFloater(e.x, e.y - 44, 'DỰNG KHIÊN!', '#cbd5e1', 0.95);
        }
      }

      // Moveset 2: Healer Heal + Cleanse (strips Slow & Poison from nearby allies!)
      if (cfg.healAmount > 0) {
        e.healTimer += dt;
        if (e.healTimer >= cfg.healInterval) {
          e.healTimer = 0;
          let cleansed = false;
          for (const ally of this.enemies) {
            if (!ally.dead && Math.hypot(ally.x - e.x, ally.y - e.y) <= cfg.healRadius) {
              if (ally.hp < ally.maxHp) {
                ally.hp = Math.min(ally.maxHp, ally.hp + cfg.healAmount);
                this.addFloater(ally.x, ally.y - 38, `+${cfg.healAmount}`, '#4ade80', 0.85);
              }
              if (cfg.canCleanse && (ally.slowTimer > 0 || ally.poisonTimer > 0)) {
                ally.slowTimer = 0; ally.slowPct = 0; ally.poisonTimer = 0; ally.poisonDps = 0;
                cleansed = true;
              }
            }
          }
          if (cleansed) this.addFloater(e.x, e.y - 46, 'GIẢI ĐỘC!', '#86efac', 1.0);
        }
      }

      // Moveset 3: Shaman Haste Aura + Tower Hex (-50% fire rate for 3s!)
      if (cfg.hasteBuff > 0) {
        e.shamanTimer += dt;
        if (e.shamanTimer >= cfg.hasteInterval) {
          e.shamanTimer = 0;
          for (const ally of this.enemies) {
            if (!ally.dead && Math.hypot(ally.x - e.x, ally.y - e.y) <= cfg.hasteRadius) ally.hasteTimer = 2.5;
          }
          this.addFloater(e.x, e.y - 44, 'TĂNG TỐC!', '#f59e0b', 1.0);
        }
      }
      if (cfg.canHex && e.freezeTimer <= 0) {
        e.hexCd -= dt;
        if (e.hexCd <= 0) {
          e.hexCd = 6.5;
          this._enemyHexNearestTower(e, 3.0, 290);
        }
      }

      // Moveset 4: Boss 3-Phase Moveset (75% Summon + 40% Enrage + 5.5s Fire Breath Stun/AoE)
      if (e.type === 'boss') {
        if (!e.bossPhase1 && e.hp <= e.maxHp * 0.75) {
          e.bossPhase1 = true;
          this.triggerShake(8, 0.28);
          SFX.playBossRoar();
          this.addFloater(e.x, e.y - 90, 'GẦM TĂNG TỐC & GỌI QUÂN!', '#f97316', 1.3);
          for (const ally of this.enemies) if (!ally.dead) ally.hasteTimer = Math.max(ally.hasteTimer, 3.0);
          this._spawnEnemy('armored', { x: e.x - 24, y: e.y }, e.wpIndex, 0.85);
          this._spawnEnemy('fast', { x: e.x + 24, y: e.y }, e.wpIndex, 0.9);
        }
        if (!e.enraged && e.hp <= e.maxHp * 0.45) {
          e.enraged = true;
          this.triggerShake(11, 0.38);
          SFX.playBossRoar();
          this.spawnVfx('cannon_explosion', e.x, e.y - 24, 1.6);
          this.spawnParticles(e.x, e.y - 24, '#f97316', 20);
          this.addFloater(e.x, e.y - 94, 'CUỒNG NỘ! TRIỆU HỒI!', '#ef4444', 1.4);
          for (let s = 0; s < 3; s++) {
            this._spawnEnemy('fast', { x: e.x + (s - 1) * 28, y: e.y + (s === 1 ? -14 : 12) }, e.wpIndex, 0.9);
          }
          this._bossStunNearestTower(e, 2.5, 360);
        }
        e.bossSkillTimer -= dt;
        if (e.bossSkillTimer <= 0) {
          e.bossSkillTimer = e.enraged ? 5.2 : 6.8;
          this._bossStunNearestTower(e, 2.2, 310);
          // Fire Breath damages nearby Paladins
          for (const u of this.paladins) {
            if (u.respawnTimer <= 0 && Math.hypot(u.x - e.x, u.y - e.y) <= 130) {
              u.hp -= 55;
              this.spawnVfx('cannon_explosion', u.x, u.y - 12, 0.8);
              if (u.hp <= 0) {
                for (const en of this.enemies) if (en.blockedBy === u) en.blockedBy = null;
                u.target = null; u.respawnTimer = 6.5;
              }
            }
          }
        }
      }

      // Clear stale blockedBy if knight died or switched target
      if (e.blockedBy && (e.blockedBy.respawnTimer > 0 || e.blockedBy.target !== e)) {
        e.blockedBy = null;
      }
      // Blocked by Paladin? (40px < Paladin 54px attack range -> guaranteed hit!)
      if (e.blockedBy && Math.hypot(e.blockedBy.x - e.x, e.blockedBy.y - e.y) <= 40) {
        continue;
      }

      const wp = wps[e.wpIndex];
      if (!wp) { this._enemyReachedBase(e, i); continue; }
      const dx = wp.x - e.x, dy = wp.y - e.y;
      const dist = Math.hypot(dx, dy);
      const hasteMult = (e.hasteTimer > 0 ? 1.45 : 1.0) * (e.dashTimer > 0 ? 2.2 : 1.0);
      const effSpeed = e.freezeTimer > 0 ? 0 : e.speed * (1 - e.slowPct) * hasteMult;
      const move = effSpeed * dt;
      if (Math.abs(dx) > 1) e.facingLeft = dx < 0;
      if (dist <= move) {
        e.x = wp.x; e.y = wp.y; e.wpIndex += 1;
        if (e.wpIndex >= wps.length) this._enemyReachedBase(e, i);
      } else {
        e.x += (dx / dist) * move; e.y += (dy / dist) * move;
      }
    }

    // Update VFX, Lightning Arcs, Floaters, Particles
    for (let i = this.vfx.length - 1; i >= 0; i--) { this.vfx[i].age += dt; if (this.vfx[i].age >= this.vfx[i].duration) this.vfx.splice(i, 1); }
    for (let i = this.lightningArcs.length - 1; i >= 0; i--) { this.lightningArcs[i].age += dt; if (this.lightningArcs[i].age >= this.lightningArcs[i].life) this.lightningArcs.splice(i, 1); }
    for (let i = this.floaters.length - 1; i >= 0; i--) { const f = this.floaters[i]; f.age += dt; f.y -= 36 * dt; if (f.age >= f.duration) this.floaters.splice(i, 1); }
    for (let i = this.particles.length - 1; i >= 0; i--) { const pt = this.particles[i]; pt.age += dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 220 * dt; if (pt.age >= pt.life) this.particles.splice(i, 1); }
  }

  _enemyHexNearestTower(enemy, hexDur, maxRange) {
    let closest = null, minD = maxRange;
    for (const slot of this.slots) {
      if (!slot.tower || slot.tower.type === 'mine' || slot.tower.type === 'paladin') continue;
      const d = Math.hypot(slot.x - enemy.x, slot.y - enemy.y);
      if (d < minD) { minD = d; closest = slot; }
    }
    if (closest) {
      closest.tower.hexTimer = Math.max(closest.tower.hexTimer || 0, hexDur);
      this.spawnParticles(closest.x, closest.y - 30, '#c084fc', 10);
      this.addFloater(closest.x, closest.y - 64, 'BỊ NGUYỀN (-50% TỐC)!', '#c084fc', 1.05);
    }
  }

  _bossStunNearestTower(boss, stunDur, maxRange) {
    let closest = null, minD = maxRange;
    for (const slot of this.slots) {
      if (!slot.tower || slot.tower.type === 'mine') continue;
      const d = Math.hypot(slot.x - boss.x, slot.y - boss.y);
      if (d < minD) { minD = d; closest = slot; }
    }
    if (closest) {
      closest.tower.stunTimer = Math.max(closest.tower.stunTimer || 0, stunDur);
      this.spawnVfx('cannon_explosion', closest.x, closest.y - 28, 0.95);
      this.spawnParticles(closest.x, closest.y - 28, '#facc15', 10);
      this.addFloater(closest.x, closest.y - 68, `BỊ CHOÁNG ${stunDur}s!`, '#facc15', 1.15);
    }
  }

  getActiveBoss() {
    return this.enemies.find(e => !e.dead && e.type === 'boss') || null;
  }

  _findBestTarget(x, y, range, mode = 'first', canSeeStealth = false) {
    let best = null, bestScore = -1e12;
    const wps = this.layout.waypoints;
    for (const e of this.enemies) {
      if (e.dead) continue;
      if (e.isStealth && !canSeeStealth && e.revealedTimer <= 0 && e.slowTimer <= 0 && e.poisonTimer <= 0) continue;
      if (Math.hypot(e.x - x, e.y - y) > range) continue;
      let score = 0;
      if (mode === 'strong') score = e.hp;
      else if (mode === 'weak') score = -e.hp;
      else {
        const nextWp = wps[e.wpIndex] || wps[wps.length - 1];
        score = e.wpIndex * 10000 - Math.hypot(nextWp.x - e.x, nextWp.y - e.y);
      }
      if (score > bestScore) { bestScore = score; best = e; }
    }
    return best;
  }

  _onProjectileHit(p) {
    const cfg = TOWERS[p.towerType];
    const br = p.branch || null;
    const aoe = p.aoeRadius ?? (cfg.aoeRadius * (cfg.id === 'cannon' ? this.perks.aoeMult : 1));
    const scale = p.towerType === 'cannon' ? 1.15 * (br?.aoeMult || 1) * this.perks.aoeMult : 0.78;
    this.spawnVfx(cfg.impactKey, p.tx, p.ty, scale);
    SFX.playHit(p.towerType === 'cannon');

    if (p.towerType === 'cannon') {
      this.triggerShake(br?.id === 'siege' ? 7 : 4, 0.16);
      this.spawnParticles(p.tx, p.ty, '#f97316', 10);
    }

    if (aoe > 0) {
      const primaryPoisoned = p.target && p.target.poisonTimer > 0;
      let spreadCount = 0;
      for (const e of this.enemies) {
        if (e.dead) continue;
        if (Math.hypot(e.x - p.tx, e.y - p.ty) <= aoe) {
          this._applyTowerEffects(e, cfg, p.damage, primaryPoisoned, br);
          if (primaryPoisoned && e !== p.target && p.towerType === 'cannon') spreadCount++;
        }
      }
      if (spreadCount > 0) { this.addFloater(p.tx, p.ty - 38, 'NỔ KHÍ ĐỘC!', '#4ade80', 1.15); SFX.playCombo(); }
      if (br?.cluster) {
        for (let k = 0; k < 2; k++) {
          const cx = p.tx + (Math.random() - 0.5) * 95, cy = p.ty + (Math.random() - 0.5) * 75;
          this.spawnVfx('cannon_explosion', cx, cy, 0.75);
          this.spawnParticles(cx, cy, '#fb923c', 6);
          for (const e of this.enemies) if (!e.dead && Math.hypot(e.x - cx, e.y - cy) <= 68) this._damageEnemy(e, p.damage * 0.45, 'physical', true);
        }
      }
    } else if (p.target && !p.target.dead) {
      this._applyTowerEffects(p.target, cfg, p.damage, false, br);
      if (p.bouncesLeft > 0) {
        let nextTarget = null, minD = 165;
        for (const e of this.enemies) {
          if (!e.dead && e !== p.target) { const d = Math.hypot(e.x - p.tx, e.y - p.ty); if (d < minD) { minD = d; nextTarget = e; } }
        }
        if (nextTarget) {
          this.projectiles.push({
            towerType: 'archer', branch: br, aoeRadius: 0, x: p.tx, y: p.ty,
            target: nextTarget, tx: nextTarget.x, ty: nextTarget.y, speed: p.speed,
            damage: p.damage * 0.75, rot: Math.atan2(nextTarget.y - p.ty, nextTarget.x - p.tx), bouncesLeft: p.bouncesLeft - 1
          });
        }
      }
    }
  }

  _applyTowerEffects(enemy, cfg, baseDmg, spreadPoison, br = null) {
    let dmg = baseDmg;
    if (br?.critChance && Math.random() < br.critChance) {
      dmg *= br.critMult;
      this.addFloater(enemy.x, enemy.y - 50, `CHÍ MẠNG ${Math.round(dmg)}!`, '#facc15', 1.2);
      this.spawnParticles(enemy.x, enemy.y - 20, '#facc15', 8);
    }
    if (cfg.id === 'cannon' && (enemy.slowTimer > 0 || enemy.freezeTimer > 0)) {
      dmg *= 1.5;
      this.save.data.stats.shatter += 1;
      this.addFloater(enemy.x, enemy.y - 44, 'VỠ BĂNG +50%!', '#38bdf8', 1.25);
      this.spawnParticles(enemy.x, enemy.y - 18, '#7dd3fc', 10);
      SFX.playCombo();
    }
    if (br?.shredArmor && enemy.armorShred < 0.35) {
      enemy.armorShred = 0.35;
      this.addFloater(enemy.x, enemy.y - 46, 'PHÁ GIÁP!', '#4ade80', 1.1);
    }
    if (br?.plagueSpread) enemy.plagueTagged = true;
    this._damageEnemy(enemy, dmg, cfg.damageType, true);

    if (spreadPoison) { enemy.poisonDps = Math.max(enemy.poisonDps, 7); enemy.poisonTimer = Math.max(enemy.poisonTimer, 3.0); }
    if (cfg.slowPct > 0) {
      enemy.slowPct = Math.max(enemy.slowPct, cfg.slowPct);
      enemy.slowTimer = Math.max(enemy.slowTimer, cfg.slowDur);
      enemy.revealedTimer = Math.max(enemy.revealedTimer, 2.5);
      if (br?.freezeChance && Math.random() < br.freezeChance && enemy.type !== 'boss') {
        enemy.freezeTimer = Math.max(enemy.freezeTimer, br.freezeDur);
        this.addFloater(enemy.x, enemy.y - 46, 'ĐÓNG BĂNG!', '#7dd3fc', 1.15);
      }
    }
    if (cfg.poisonDps > 0) {
      enemy.poisonDps = Math.max(enemy.poisonDps, cfg.poisonDps * (br?.poisonMult || 1));
      enemy.poisonTimer = Math.max(enemy.poisonTimer, cfg.poisonDur);
      enemy.revealedTimer = Math.max(enemy.revealedTimer, 3.0);
    }
  }

  _damageEnemy(e, dmg, dmgType, triggerHit = true) {
    if (e.dead) return;
    const cfg = ENEMIES[e.type];
    let finalDmg = dmg;
    if (dmgType === 'physical') {
      const baseArmor = e.shieldTimer > 0 ? 0.75 : (cfg.physArmor || 0);
      if (baseArmor > 0) finalDmg *= (1 - Math.max(0, baseArmor - (e.armorShred || 0)));
    } else if (dmgType === 'magical' && cfg.magicArmor > 0) {
      finalDmg *= (1 - cfg.magicArmor);
    }
    e.hp -= finalDmg;
    if (triggerHit) { e.hitTimer = 0.14; this.spawnParticles(e.x, e.y - 16, dmgType === 'magical' ? '#7dd3fc' : '#fde047', 3); }

    // Moveset 5: Fast Imp Emergency Dash at <60% HP!
    if (!e.dead && cfg.canDash && !e.dashUsed && e.hp > 0 && e.hp <= e.maxHp * 0.6) {
      e.dashUsed = true;
      e.dashTimer = 1.0;
      this.spawnParticles(e.x, e.y - 14, '#f97316', 8);
      this.addFloater(e.x, e.y - 40, 'LƯỚT!', '#fb923c', 1.05);
    }

    // Moveset 6: Stealth / Phantom Shadow Blink forward +95px along path at <70% HP!
    if (!e.dead && cfg.canBlink && !e.blinkUsed && e.hp > 0 && e.hp <= e.maxHp * 0.7) {
      e.blinkUsed = true;
      const wp = this.layout.waypoints[e.wpIndex];
      if (wp) {
        const dx = wp.x - e.x, dy = wp.y - e.y;
        const d = Math.hypot(dx, dy);
        const step = Math.min(95, Math.max(0, d - 12));
        if (step > 15) {
          this.spawnParticles(e.x, e.y - 16, '#a855f7', 10);
          e.x += (dx / d) * step;
          e.y += (dy / d) * step;
          if (e.blockedBy) { e.blockedBy.target = null; e.blockedBy = null; }
          this.spawnParticles(e.x, e.y - 16, '#c084fc', 10);
          this.addFloater(e.x, e.y - 44, 'TỐC BIẾN!', '#c084fc', 1.15);
        }
      }
    }

    if (e.hp <= 0) {
      e.dead = true; e.deathTimer = 0.45;
      if (e.blockedBy) { e.blockedBy.target = null; e.blockedBy = null; }
      const reward = cfg.gold + this.perks.bonusGold;
      this.gold += reward;
      this.save.data.stats.kills += 1;
      this.save.save();
      this.addFloater(e.x, e.y - 32, `+${reward}g`, '#fde047', 0.95);

      // Moveset 7: Golem Death Earthquake Slam (stuns nearest tower 1.5s + damages Paladins!)
      if (cfg.canSlam) {
        this.triggerShake(7, 0.25);
        this.spawnVfx('cannon_explosion', e.x, e.y - 12, 1.2);
        this.addFloater(e.x, e.y - 60, 'DẬM ĐẤT!', '#fb923c', 1.2);
        this._bossStunNearestTower(e, 1.5, 220);
        for (const u of this.paladins) {
          if (u.respawnTimer <= 0 && Math.hypot(u.x - e.x, u.y - e.y) <= 95) {
            u.hp -= 45;
            if (u.hp <= 0) { u.target = null; u.respawnTimer = 6.5; }
          }
        }
      }

      if (e.plagueTagged) {
        this.spawnVfx('poison_splash', e.x, e.y, 1.0);
        for (const other of this.enemies) {
          if (!other.dead && other !== e && Math.hypot(other.x - e.x, other.y - e.y) <= 110) {
            other.poisonDps = Math.max(other.poisonDps, 9); other.poisonTimer = Math.max(other.poisonTimer, 3.5); other.plagueTagged = true;
          }
        }
      }
      if (cfg.splitCount > 0) {
        this.addFloater(e.x, e.y - 48, 'TÁCH ĐÔI!', '#fb923c', 1.15);
        for (let s = 0; s < cfg.splitCount; s++) {
          this._spawnEnemy(cfg.splitChild || 'fast', { x: e.x + (s === 0 ? -16 : 16), y: e.y + (s === 0 ? -10 : 10) }, e.wpIndex, 0.72);
        }
      }
      this.ui.onHudUpdate(this);
    }
  }

  _enemyReachedBase(e, idx) {
    const cfg = ENEMIES[e.type];
    if (e.blockedBy) { e.blockedBy.target = null; e.blockedBy = null; }
    this.lives = Math.max(0, this.lives - cfg.livesDamage);
    this.enemies.splice(idx, 1);
    this.addFloater(WORLD_W - 140, 290, `-${cfg.livesDamage} Mạng`, '#ef4444', 1.3);
    this.triggerShake(8, 0.25);
    SFX.playHit(true);
    this.ui.onHudUpdate(this);
    if (this.lives <= 0) this._endGame(false);
  }

  _endGame(won) {
    this.state = 'ended';
    let stars = 0;
    if (won) {
      const ratio = this.lives / this.maxLives;
      stars = ratio >= 0.8 ? 3 : (ratio >= 0.5 ? 2 : 1);
      this.save.recordWin(this.levelConfig.id, stars, this.lives === this.maxLives);
      SFX.playWin();
    } else SFX.playLose();
    this.ui.onGameEnd(won, stars, this.waveIndex, this.isEndless);
  }

  triggerShake(amp, dur) { this.shakeAmp = Math.max(this.shakeAmp, amp); this.shakeTime = Math.max(this.shakeTime, dur); }
  spawnVfx(key, x, y, scale = 1) { this.vfx.push({ key, x, y, scale, age: 0, duration: 0.38 }); }
  addFloater(x, y, text, color = '#fff', scale = 1) { this.floaters.push({ x, y, text, color, scale, age: 0, duration: 0.95 }); }
  spawnParticles(x, y, color, count = 6) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2, spd = 45 + Math.random() * 115;
      this.particles.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 45, color, size: 2.5 + Math.random() * 3, age: 0, life: 0.28 + Math.random() * 0.25 });
    }
  }

  render() {
    const r = this.renderer;
    r.beginFrame(); // transparent WebGL clear over #bg-canvas!

    // 1. Build Slots
    for (const slot of this.slots) {
      let tint = [1, 1, 1, 1];
      if (slot.buff === 'wind') tint = [0.78, 1.0, 0.98, 1];
      else if (slot.buff === 'stone') tint = [1.0, 0.92, 0.72, 1];
      r.drawSprite('build_slot', slot.x, slot.y, 90, 74, 0, false, 0.5, 0.5, tint);
    }

    // 2. Castle Base Gatehouse
    const endWp = this.layout.waypoints[this.layout.waypoints.length - 1];
    r.drawSprite('castle_base', endWp.x + 14, endWp.y - 28, 185, 195);

    // 3. Y-Sorted Entities (Towers, Paladins, Enemies)
    const drawList = [];
    for (const slot of this.slots) if (slot.tower) drawList.push({ y: slot.y, kind: 'tower', slot });
    for (const u of this.paladins) if (u.respawnTimer <= 0) drawList.push({ y: u.y, kind: 'paladin', u });
    for (const e of this.enemies) drawList.push({ y: e.y, kind: 'enemy', e });
    drawList.sort((a, b) => a.y - b.y);

    for (const item of drawList) {
      if (item.kind === 'tower') {
        const { slot } = item, t = slot.tower, cfg = TOWERS[t.type];
        if (t.type === 'mine') {
          r.drawSprite('build_slot', slot.x, slot.y - 4, 74, 60, 0, false, 0.5, 0.5, [1, 0.85, 0.25, 1]);
        } else {
          const sz = r.getSize(cfg.baseSprite);
          const h = 114, w = h * (sz.w / sz.h);
          r.drawSprite(cfg.baseSprite, slot.x, slot.y + 12, w, h, 0, false, 0.5, 0.88, cfg.tint || [1, 1, 1, 1]);

          if (cfg.defenderKey && cfg.defenderKey !== 'knight') {
            let frameNum = t.attackAnimTimer > 0 ? (t.attackAnimTimer > 0.14 ? 3 : 4) : (cfg.defenderKey === 'icemage' ? 2 : (Math.floor(this.animClock * 3) % 2) + 1);
            const dKey = `${cfg.defenderKey}_0${frameNum}`;
            const dsz = r.getSize(dKey);
            const dh = 66, dw = dh * (dsz.w / dsz.h);
            const dTint = t.type === 'lightning' ? [1.25, 1.0, 1.5, 1] : [1, 1, 1, 1];
            r.drawSprite(dKey, slot.x, slot.y - 54, dw, dh, 0, t.facingLeft, 0.5, 0.85, dTint);
          }
        }
      } else if (item.kind === 'paladin') {
        const u = item.u;
        const f = (Math.floor(this.animClock * 5) % 2) + 1;
        const k = `knight_0${f}`;
        const sz = r.getSize(k);
        r.drawSprite(k, u.x, u.y - 14, sz.w * 0.34, sz.h * 0.34, 0, u.facingLeft, 0.5, 0.8, [1.25, 1.15, 0.72, 1]);
      } else {
        const e = item.e, cfg = ENEMIES[e.type];
        let spriteKey = 'healer_01';
        if (cfg.animKey !== 'healer') {
          const isFive = cfg.animKey === 'goblin' || cfg.animKey === 'imp';
          const frame = e.dead ? (isFive ? 5 : 4) : (e.hitTimer > 0 ? (isFive ? 4 : 3) : (Math.floor(this.animClock * 7) % (isFive ? 3 : 2)) + 1);
          spriteKey = `${cfg.animKey}_0${frame}`;
        }
        const sz = r.getSize(spriteKey);
        const w = sz.w * cfg.scale, h = sz.h * cfg.scale;
        let alpha = e.dead ? Math.max(0.2, e.deathTimer / 0.45) : 1;
        if (!e.dead && e.isStealth && e.revealedTimer <= 0 && e.slowTimer <= 0 && e.poisonTimer <= 0) alpha = 0.34;
        const baseT = cfg.tint || [1, 1, 1];
        let tint = [baseT[0], baseT[1], baseT[2], alpha];
        if (!e.dead && e.freezeTimer > 0) tint = [0.45, 0.88, 1.35, alpha];
        else if (!e.dead && e.hitTimer > 0) tint = [1.35, 0.72, 0.72, alpha];
        else if (!e.dead && e.slowTimer > 0) tint = [0.65, 0.88, 1.05, alpha];
        else if (!e.dead && e.poisonTimer > 0) tint = [0.65, 1.05, 0.65, alpha];
        else if (!e.dead && e.hasteTimer > 0) tint = [1.25, 1.12, 0.68, alpha];
        const bob = cfg.animKey === 'healer' && !e.dead ? Math.sin(this.animClock * 5) * 4 : 0;
        r.drawSprite(spriteKey, e.x, e.y + cfg.yOffset + bob, w, h, 0, e.facingLeft, 0.5, 0.78, tint);
      }
    }

    // 4. Projectiles & VFX
    for (const p of this.projectiles) {
      const f = (Math.floor(this.animClock * 16) % 4) + 1;
      r.drawSprite(`${TOWERS[p.towerType].projKey}_0${f}`, p.x, p.y, 46, 46, p.rot);
    }
    for (const v of this.vfx) {
      const idx = Math.min(4, Math.floor((v.age / v.duration) * 4) + 1);
      r.drawSprite(`${v.key}_0${idx}`, v.x, v.y, 96 * v.scale, 96 * v.scale);
    }

    // Screen Shake
    if (this.shakeTime > 0) {
      const sx = (Math.random() - 0.5) * this.shakeAmp * 2;
      const sy = (Math.random() - 0.5) * this.shakeAmp * 2;
      const tr = `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px)`;
      this.bgCanvas.style.transform = tr;
      this.renderer.canvas.style.transform = tr;
      this.overlay.style.transform = tr;
    } else if (this.bgCanvas.style.transform) {
      this.bgCanvas.style.transform = '';
      this.renderer.canvas.style.transform = '';
      this.overlay.style.transform = '';
    }

    this._renderOverlay();
  }

  _renderOverlay() {
    const ctx = this.octx;
    ctx.clearRect(0, 0, WORLD_W, WORLD_H);

    // Chain Lightning Jagged Electric Arcs!
    for (const arc of this.lightningArcs) {
      const alpha = Math.max(0, 1 - arc.age / arc.life);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i < arc.pts.length - 1; i++) {
        const a = arc.pts[i], b = arc.pts[i + 1];
        ctx.moveTo(a.x, a.y);
        const midX = (a.x + b.x) * 0.5 + (Math.random() - 0.5) * 26;
        const midY = (a.y + b.y) * 0.5 + (Math.random() - 0.5) * 26;
        ctx.lineTo(midX, midY);
        ctx.lineTo(b.x, b.y);
      }
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 7; ctx.stroke();
      ctx.strokeStyle = '#f0f9ff'; ctx.lineWidth = 2.6; ctx.stroke();
      ctx.restore();
    }

    // Road Traps
    for (const trap of this.traps) {
      ctx.save();
      ctx.fillStyle = 'rgba(36, 22, 14, 0.85)';
      ctx.beginPath(); ctx.arc(trap.x, trap.y, 16, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#d69624'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#f2c14e'; ctx.font = 'bold 12px Nunito, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(`×${trap.charges}`, trap.x, trap.y + 4);
      ctx.restore();
    }

    // Slot Buffs & Tower Level Badges
    for (const slot of this.slots) {
      if (!slot.tower && slot.buff !== 'normal') {
        ctx.save();
        ctx.font = '800 11px Nunito, sans-serif'; ctx.textAlign = 'center';
        const isWind = slot.buff === 'wind';
        ctx.fillStyle = isWind ? '#233f54' : '#5c3c26';
        ctx.beginPath(); ctx.roundRect(slot.x - 42, slot.y + 24, 84, 19, 6); ctx.fill();
        ctx.strokeStyle = isWind ? '#7dd3fc' : '#f2c14e'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = '#fffaf0';
        ctx.fillText(isWind ? '+20% Tốc bắn' : '+25% Tầm bắn', slot.x, slot.y + 37);
        ctx.restore();
      }
      if (slot.tower) {
        if (slot.tower.type === 'mine') {
          ctx.fillStyle = '#24160e'; ctx.font = '900 13px Nunito, sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('+Vàng', slot.x, slot.y + 4);
        }
        ctx.save();
        ctx.fillStyle = 'rgba(36, 22, 14, 0.88)';
        ctx.beginPath(); ctx.roundRect(slot.x - 24, slot.y + 18, 48, 18, 6); ctx.fill();
        ctx.strokeStyle = '#d69624'; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.fillStyle = '#f2c14e'; ctx.font = 'bold 12px Nunito, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('★'.repeat(slot.tower.level), slot.x, slot.y + 31);
        ctx.restore();

        if (slot.tower.stunTimer > 0) {
          ctx.save();
          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = 3;
          ctx.setLineDash([6, 4]);
          ctx.beginPath();
          ctx.arc(slot.x, slot.y - 28, 34, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = 'rgba(168, 40, 36, 0.9)';
          ctx.beginPath(); ctx.roundRect(slot.x - 32, slot.y - 84, 64, 18, 6); ctx.fill();
          ctx.fillStyle = '#fef08a'; ctx.font = '900 11px Nunito, sans-serif'; ctx.textAlign = 'center';
          ctx.fillText(`CHOÁNG ${slot.tower.stunTimer.toFixed(1)}s`, slot.x, slot.y - 71);
          ctx.restore();
        } else if (slot.tower.hexTimer > 0) {
          ctx.save();
          ctx.strokeStyle = '#c084fc';
          ctx.lineWidth = 2.5;
          ctx.setLineDash([5, 4]);
          ctx.beginPath(); ctx.arc(slot.x, slot.y - 28, 32, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = 'rgba(88, 28, 135, 0.88)';
          ctx.beginPath(); ctx.roundRect(slot.x - 28, slot.y - 82, 56, 17, 6); ctx.fill();
          ctx.fillStyle = '#e9d5ff'; ctx.font = '900 10px Nunito, sans-serif'; ctx.textAlign = 'center';
          ctx.fillText(`NGUYỀN ${slot.tower.hexTimer.toFixed(1)}s`, slot.x, slot.y - 70);
          ctx.restore();
        }
      }
    }

    // Range Circles & Shovel Placement Preview
    if (this.selectedTool === 'shovel' && this.hoverPos.x > 0) {
      const ok = this._canDigSlotAt(this.hoverPos.x, this.hoverPos.y) && this.gold >= 60;
      this._drawRangeCircle(
        ctx, this.hoverPos.x, this.hoverPos.y, 44,
        ok ? 'rgba(74, 222, 128, 0.24)' : 'rgba(239, 68, 68, 0.24)',
        ok ? '#4ade80' : '#ef4444'
      );
    } else if (this.selectedTool === 'arrow_rain' && this.hoverPos.x > 0) {
      this._drawRangeCircle(ctx, this.hoverPos.x, this.hoverPos.y, 165, 'rgba(168, 40, 36, 0.2)', '#ef4444');
    } else if (this.inspectedSlot && this.inspectedSlot.tower) {
      const stats = this.getTowerStats(this.inspectedSlot);
      if (stats.range > 0) this._drawRangeCircle(ctx, this.inspectedSlot.x, this.inspectedSlot.y, stats.range, 'rgba(56, 189, 248, 0.16)', '#38bdf8');
    } else if (TOWERS[this.selectedTool] && TOWERS[this.selectedTool].range > 0) {
      for (const slot of this.slots) {
        if (!slot.tower && Math.hypot(this.hoverPos.x - slot.x, this.hoverPos.y - slot.y) <= 46) {
          this._drawRangeCircle(ctx, slot.x, slot.y, TOWERS[this.selectedTool].range * (slot.buff === 'stone' ? 1.25 : 1), 'rgba(74, 222, 128, 0.16)', '#4ade80');
          break;
        }
      }
    }

    // Paladin HP Bars
    for (const u of this.paladins) {
      if (u.respawnTimer > 0) continue;
      const bw = 34, bh = 5, bx = u.x - bw / 2, by = u.y - 54;
      ctx.fillStyle = 'rgba(20, 14, 9, 0.85)'; ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
      ctx.fillStyle = '#38bdf8'; ctx.fillRect(bx, by, bw * Math.max(0, u.hp / u.maxHp), bh);
    }

    // Enemy HP Bars
    for (const e of this.enemies) {
      if (e.dead) continue;
      const isBoss = e.type === 'boss';
      const bw = isBoss ? 88 : 42, bh = isBoss ? 9 : 6;
      const bx = e.x - bw / 2, by = e.y - (isBoss ? 105 : 64);
      const pct = Math.max(0, e.hp / e.maxHp);
      ctx.fillStyle = 'rgba(20, 14, 9, 0.85)'; ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
      ctx.fillStyle = pct > 0.5 ? '#22c55e' : (pct > 0.25 ? '#eab308' : '#ef4444');
      ctx.fillRect(bx, by, bw * pct, bh);
      // Visual Shield Wall Aura on Armored Knight
      if (e.shieldTimer > 0) {
        ctx.save();
        ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(e.x, e.y - 18, 24, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
    }

    // Particles
    for (const pt of this.particles) {
      ctx.save(); ctx.globalAlpha = Math.max(0, 1 - pt.age / pt.life);
      ctx.fillStyle = pt.color; ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Floaters
    for (const f of this.floaters) {
      ctx.save(); ctx.globalAlpha = Math.max(0, 1 - f.age / f.duration);
      ctx.font = `900 ${Math.round(18 * f.scale)}px Nunito, sans-serif`; ctx.textAlign = 'center';
      ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(20, 14, 9, 0.9)'; ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    }
  }

  _drawRangeCircle(ctx, x, y, r, fill, stroke) {
    ctx.save();
    ctx.fillStyle = fill; ctx.strokeStyle = stroke; ctx.lineWidth = 2.5; ctx.setLineDash([8, 5]);
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
}
