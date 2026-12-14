// Boot, Live WebGL Battlefield Backdrop, Asset Loading, UI Wiring & 60 FPS Main Loop

import { WORLD_W, WORLD_H, TOWERS, TOWER_BRANCHES, LEVELS, QUESTS } from './data.js';
import { SFX } from './audio.js';
import { WebGLSpriteRenderer, loadAllGameSprites } from './webgl.js';
import { SaveStore, GameEngine } from './engine.js';

const $ = (id) => document.getElementById(id);

const bgCanvas = $('bg-canvas');
const glCanvas = $('gl-canvas');
const overlayCanvas = $('overlay-canvas');
bgCanvas.width = WORLD_W; bgCanvas.height = WORLD_H;
glCanvas.width = WORLD_W; glCanvas.height = WORLD_H;
overlayCanvas.width = WORLD_W; overlayCanvas.height = WORLD_H;

const renderer = new WebGLSpriteRenderer(glCanvas);
const saveStore = new SaveStore();
SFX.enabled = saveStore.data.sound;

let engine = null;
let pendingUnlockTower = null;

function showScreen(mode) {
  $('screen-menu').classList.toggle('hidden', mode !== 'menu');
  $('screen-levels').classList.toggle('hidden', mode !== 'levels');
  $('hud-layer').classList.toggle('hidden', mode !== 'game');
}

function renderLevelGrid() {
  const grid = $('level-grid');
  grid.innerHTML = '';
  for (const lvl of LEVELS) {
    const unlocked = lvl.id <= saveStore.data.unlockedLevel;
    const stars = saveStore.data.stars[lvl.id] || 0;
    const card = document.createElement('button');
    card.className = `level-card ${unlocked ? 'unlocked' : 'locked'}`;
    card.disabled = !unlocked;
    card.innerHTML = `
      <div class="lvl-num">${unlocked ? lvl.id : 'Khóa'}</div>
      <div class="lvl-title">${lvl.title.replace(/^Màn \d+:\s*/, '')}</div>
      <div class="lvl-stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
    `;
    card.onclick = () => launchLevel(lvl.id, false);
    grid.appendChild(card);
  }
  $('endless-best-label').textContent = `Đợt ${saveStore.data.endlessBest}`;
}

function renderQuestsModal() {
  const list = $('quest-list');
  list.innerHTML = '';
  for (const q of QUESTS) {
    const prog = saveStore.getQuestProgress(q.id);
    const claimed = saveStore.data.claimedQuests.includes(q.id);
    const ready = prog >= q.target && !claimed;
    const row = document.createElement('div');
    row.className = 'quest-row';
    row.innerHTML = `
      <div>
        <div class="q-title">${q.title}</div>
        <div class="q-desc">${q.desc} (${Math.min(prog, q.target)}/${q.target})</div>
      </div>
      <button class="wood-btn btn-compact ${ready ? 'btn-brass' : 'btn-oak'}" ${ready ? '' : 'disabled'}>
        ${claimed ? 'Đã nhận' : `Nhận +${q.rewardGems} Ngọc`}
      </button>
    `;
    row.querySelector('button').onclick = () => {
      if (saveStore.claimQuest(q.id)) {
        SFX.playCoin();
        updateAllGems();
        renderQuestsModal();
      }
    };
    list.appendChild(row);
  }
}

function updateAllGems() {
  const g = saveStore.data.gems;
  $('menu-gems').textContent = g;
  $('hud-gems').textContent = g;
}

function launchLevel(levelId, endless) {
  if (!engine) return;
  showScreen('game');
  $('modal-result').classList.add('hidden');
  $('modal-pause').classList.add('hidden');
  $('modal-perks').classList.add('hidden');
  $('modal-support').classList.add('hidden');
  engine.startLevel(levelId, endless);
}

const TOWER_THUMBS = {
  archer: 'assets/Sprites/Towers/tower_archer.png',
  cannon: 'assets/Sprites/Towers/tower_cannon.png',
  ice: 'assets/Sprites/Towers/tower_ice.png',
  poison: 'assets/Sprites/Towers/tower_poison.png',
  lightning: 'assets/Sprites/Towers/tower_ice.png',
  paladin: 'assets/Sprites/EnemyAnims/knight/knight_01.png',
  mine: 'assets/Sprites/Environment/build_slot.png'
};

function refreshDockUnlockBadges() {
  for (const tid of ['lightning', 'paladin']) {
    const unlocked = saveStore.isTowerUnlocked(tid);
    const btn = document.querySelector(`.dock-slot[data-tool="${tid}"]`);
    const costEl = $(`cost-${tid}`);
    if (btn) btn.classList.toggle('locked-tower', !unlocked);
    if (costEl) costEl.textContent = unlocked ? `${TOWERS[tid].cost}` : `${TOWERS[tid].unlockGems} Ngọc`;
  }
}

const uiHooks = {
  onHudUpdate(eng) {
    $('hud-gold').textContent = eng.gold;
    $('hud-lives').textContent = `${eng.lives}/${eng.maxLives}`;
    $('hud-wave').textContent = eng.isEndless
      ? `Đợt ${eng.waveIndex}`
      : `Đợt ${eng.waveIndex}/${eng.totalWaves}`;
    $('hud-level-name').textContent = eng.levelConfig.title;
    $('btn-speed').textContent = `${eng.speed}x`;
    $('btn-early-wave').disabled = eng.waveActive || (!eng.isEndless && eng.waveIndex >= eng.totalWaves);

    document.querySelectorAll('.dock-slot').forEach(b => {
      b.classList.toggle('active', b.dataset.tool === eng.selectedTool);
    });
    refreshDockUnlockBadges();

    const arCd = Math.ceil(eng.skills.arrowRainCd);
    const fnCd = Math.ceil(eng.skills.frostNovaCd);
    $('btn-skill-rain').querySelector('.skill-text').textContent = arCd > 0 ? `${arCd}s` : 'Mưa tên';
    $('btn-skill-rain').disabled = arCd > 0;
    $('btn-skill-nova').querySelector('.skill-text').textContent = fnCd > 0 ? `${fnCd}s` : 'Bão tuyết';
    $('btn-skill-nova').disabled = fnCd > 0;

    // Top Boss Health Bar
    const boss = eng.getActiveBoss();
    const bossWrap = $('boss-bar-wrap');
    if (boss) {
      bossWrap.classList.remove('hidden');
      $('boss-name').textContent = boss.enraged ? 'Rồng Chúa (Cuồng Nộ!)' : 'Rồng Chúa';
      $('boss-hp-text').textContent = `${Math.max(0, Math.ceil(boss.hp))} / ${Math.ceil(boss.maxHp)}`;
      $('boss-hp-fill').style.width = `${Math.max(0, Math.min(100, (boss.hp / boss.maxHp) * 100))}%`;
    } else {
      bossWrap.classList.add('hidden');
    }

    updateAllGems();
  },

  onSlotInspect(slot) {
    const panel = $('tower-inspector');
    if (!slot || !slot.tower) {
      panel.classList.add('hidden');
      return;
    }
    const cfg = TOWERS[slot.tower.type];
    const stats = engine.getTowerStats(slot);
    const isMax = slot.tower.level >= cfg.maxLevel;
    const upgCost = Math.round(cfg.cost * Math.pow(1.25, slot.tower.level));
    const sellVal = Math.round(slot.tower.invested * 0.6);
    const br = stats.branch;

    $('insp-thumb').src = TOWER_THUMBS[slot.tower.type] || TOWER_THUMBS.archer;
    $('insp-title').textContent = br
      ? `${br.name} (Cấp 3)`
      : `${cfg.name} (Cấp ${slot.tower.level})`;
    $('insp-stats').textContent = cfg.id === 'mine'
      ? `Tạo +${Math.round(cfg.goldPerTick * (1 + 0.5 * (slot.tower.level - 1)))} vàng / 7s`
      : `Sát thương ${Math.round(stats.damage)} / Tầm ${Math.round(stats.range)}`;

    const targetLabels = { first: 'Gần đích nhất', strong: 'Máu cao nhất', weak: 'Máu thấp nhất' };
    const tgtBtn = $('btn-target-mode');
    tgtBtn.classList.toggle('hidden', cfg.id === 'mine' || cfg.id === 'paladin');
    tgtBtn.textContent = `Mục tiêu: ${targetLabels[slot.tower.targetMode || 'first']}`;

    // Show 2 Specialization Branch choices when upgrading Lv.2 -> Lv.3!
    const branches = slot.tower.level === 2 ? TOWER_BRANCHES[slot.tower.type] : null;
    const branchBox = $('insp-branches');
    if (branches && branches.length > 0) {
      branchBox.innerHTML = '';
      for (const b of branches) {
        const bb = document.createElement('button');
        bb.className = 'branch-btn';
        bb.innerHTML = `<div class="branch-name">Tiến hóa: ${b.name} (${upgCost})</div><div class="branch-desc">${b.desc}</div>`;
        bb.onclick = () => engine.upgradeInspectedTower(b.id);
        branchBox.appendChild(bb);
      }
      branchBox.classList.remove('hidden');
      $('btn-upgrade').classList.add('hidden');
    } else {
      branchBox.classList.add('hidden');
      $('btn-upgrade').classList.remove('hidden');
      $('btn-upgrade').textContent = isMax ? 'Đã tối đa' : `Nâng cấp (${upgCost})`;
      $('btn-upgrade').disabled = isMax;
    }

    $('btn-sell').textContent = `Bán (+${sellVal})`;
    panel.classList.remove('hidden');
  },

  onShowPerks(choices, clearedWave) {
    $('perk-subtitle').textContent = `Vượt qua đợt ${clearedWave}. Chọn một ban phước cho trận chiến này.`;
    const grid = $('perk-cards');
    grid.innerHTML = '';
    for (const p of choices) {
      const card = document.createElement('button');
      card.className = 'perk-card';
      card.innerHTML = `
        <div class="perk-title">${p.title}</div>
        <div class="perk-desc">${p.desc}</div>
      `;
      card.onclick = () => {
        $('modal-perks').classList.add('hidden');
        engine.applyPerk(p.id);
      };
      grid.appendChild(card);
    }
    $('modal-perks').classList.remove('hidden');
  },

  onRequestUnlockTower(towerId) {
    const cfg = TOWERS[towerId];
    if (!cfg) return;
    pendingUnlockTower = towerId;
    const canAfford = saveStore.data.gems >= cfg.unlockGems;
    $('unlock-title').textContent = `Mở khóa ${cfg.name}`;
    $('unlock-desc').textContent = `${cfg.desc}. Chi phí mở khóa vĩnh viễn: ${cfg.unlockGems} Ngọc (hiện có ${saveStore.data.gems} Ngọc).`;
    $('btn-confirm-unlock').textContent = canAfford ? `Mở khóa (${cfg.unlockGems} Ngọc)` : `Thiếu Ngọc (cần ${cfg.unlockGems})`;
    $('btn-confirm-unlock').disabled = !canAfford;
    $('modal-unlock').classList.remove('hidden');
  },

  onPauseChanged(paused) {
    $('modal-pause').classList.toggle('hidden', !paused);
  },

  onGameEnd(won, stars, waveReached, isEndless) {
    $('res-title').textContent = won ? 'Chiến thắng' : 'Thành trì thất thủ';
    $('res-stars').textContent = isEndless
      ? `Đạt tới đợt ${waveReached}`
      : (won ? `${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}` : 'Thử lại');
    $('res-desc').textContent = won
      ? (stars === 3 ? 'Giữ vững thành trì xuất sắc! Thưởng thêm 10 Ngọc kho bạc.' : 'Màn chiến dịch tiếp theo đã mở khóa.')
      : 'Đặt Tháp Băng cạnh Pháo Đài để kích hoạt Vỡ Băng (+50% sát thương).';
    const hasNext = won && !isEndless && engine.levelConfig.id < LEVELS.length;
    $('btn-res-next').classList.toggle('hidden', !hasNext);
    $('modal-result').classList.remove('hidden');
  }
};

function getWorldCoords(evt) {
  const rect = overlayCanvas.getBoundingClientRect();
  const clientX = evt.touches ? evt.touches[0].clientX : evt.clientX;
  const clientY = evt.touches ? evt.touches[0].clientY : evt.clientY;
  return {
    x: ((clientX - rect.left) / rect.width) * WORLD_W,
    y: ((clientY - rect.top) / rect.height) * WORLD_H
  };
}

overlayCanvas.addEventListener('mousemove', (e) => {
  if (engine) engine.hoverPos = getWorldCoords(e);
});
overlayCanvas.addEventListener('mouseleave', () => {
  if (engine) engine.hoverPos = { x: -999, y: -999 };
});
overlayCanvas.addEventListener('click', (e) => {
  if (engine) {
    const pos = getWorldCoords(e);
    engine.handleCanvasClick(pos.x, pos.y);
  }
});

// Wire Menu & HUD buttons
$('btn-play-campaign').onclick = () => { renderLevelGrid(); showScreen('levels'); };
$('btn-play-endless').onclick = () => launchLevel(99, true);
$('btn-open-quests').onclick = () => { renderQuestsModal(); $('modal-quests').classList.remove('hidden'); };
$('btn-close-quests').onclick = () => $('modal-quests').classList.add('hidden');
$('btn-back-menu').onclick = () => showScreen('menu');
$('btn-levels-endless').onclick = () => launchLevel(99, true);

$('btn-toggle-sound').onclick = () => {
  SFX.enabled = !SFX.enabled;
  saveStore.data.sound = SFX.enabled;
  saveStore.save();
  $('btn-toggle-sound').textContent = SFX.enabled ? 'Âm thanh: Bật' : 'Âm thanh: Tắt';
};

document.querySelectorAll('.dock-slot').forEach(btn => {
  btn.onclick = () => engine.setTool(btn.dataset.tool);
});

$('btn-speed').onclick = () => engine.toggleSpeed();
$('btn-early-wave').onclick = () => engine.callWaveEarly();
$('btn-pause').onclick = () => engine.togglePause();
$('btn-resume').onclick = () => engine.togglePause();
$('btn-pause-restart').onclick = () => launchLevel(engine.levelConfig.id, engine.isEndless);
$('btn-pause-menu').onclick = () => { engine.state = 'menu'; $('modal-pause').classList.add('hidden'); showScreen('menu'); };

$('btn-skill-rain').onclick = () => engine.setTool('arrow_rain');
$('btn-skill-nova').onclick = () => engine.triggerFrostNova();
$('btn-support-open').onclick = () => $('modal-support').classList.remove('hidden');
$('btn-support-close').onclick = () => $('modal-support').classList.add('hidden');
$('btn-sup-gold').onclick = () => { if (engine.useSupportBoost('gold')) $('modal-support').classList.add('hidden'); };
$('btn-sup-lives').onclick = () => { if (engine.useSupportBoost('lives')) $('modal-support').classList.add('hidden'); };
$('btn-sup-slow').onclick = () => { if (engine.useSupportBoost('slow')) $('modal-support').classList.add('hidden'); };

$('btn-target-mode').onclick = () => engine.cycleInspectedTargetMode();
$('btn-upgrade').onclick = () => engine.upgradeInspectedTower();
$('btn-sell').onclick = () => engine.sellInspectedTower();
$('btn-insp-close').onclick = () => { engine.inspectedSlot = null; uiHooks.onSlotInspect(null); };

$('btn-res-retry').onclick = () => launchLevel(engine.levelConfig.id, engine.isEndless);
$('btn-res-next').onclick = () => launchLevel(engine.levelConfig.id + 1, false);
$('btn-res-menu').onclick = () => { engine.state = 'menu'; $('modal-result').classList.add('hidden'); showScreen('menu'); };

$('btn-confirm-unlock').onclick = () => {
  if (pendingUnlockTower && saveStore.unlockTower(pendingUnlockTower)) {
    SFX.playWin();
    $('modal-unlock').classList.add('hidden');
    engine.setTool(pendingUnlockTower);
    refreshDockUnlockBadges();
    updateAllGems();
  }
};
$('btn-cancel-unlock').onclick = () => $('modal-unlock').classList.add('hidden');

async function boot() {
  $('btn-toggle-sound').textContent = SFX.enabled ? 'Âm thanh: Bật' : 'Âm thanh: Tắt';
  updateAllGems();

  const loaderEl = $('asset-loader');
  const bannerEl = $('loading-banner');
  const pctEl = $('loading-percent');
  const fillEl = $('loading-bar-fill');

  let pendingProg = null;
  let rafScheduled = false;
  let loadingDone = false;
  const paintProgress = () => {
    rafScheduled = false;
    if (loadingDone || !pendingProg) return;
    const { loaded, total, percent } = pendingProg;
    const ratio = total > 0 ? Math.min(1, loaded / total) : 1;
    fillEl.style.transform = `scaleX(${ratio})`;
    pctEl.textContent = `${percent}%`;
    bannerEl.textContent = `Đang tải tài nguyên (${loaded}/${total})...`;
    loaderEl.setAttribute('aria-valuenow', String(percent));
  };

  const loadStats = await loadAllGameSprites(renderer, (prog) => {
    pendingProg = prog;
    if (!rafScheduled && !loadingDone) {
      rafScheduled = true;
      requestAnimationFrame(paintProgress);
    }
  }, { concurrency: 8, timeoutMs: 4500 });

  loadingDone = true;
  fillEl.style.transform = 'scaleX(1)';
  pctEl.textContent = '100%';
  loaderEl.setAttribute('aria-valuenow', '100');
  loaderEl.classList.add('is-ready');
  bannerEl.textContent = loadStats.ok > 0
    ? `Sẵn sàng · ${loadStats.ok}/${loadStats.total} tài nguyên (${loadStats.elapsedMs}ms)`
    : `Sẵn sàng · Chế độ dự phòng (${loadStats.elapsedMs}ms)`;

  engine = new GameEngine(bgCanvas, renderer, overlayCanvas, saveStore, uiHooks);
  $('btn-play-campaign').disabled = false;
  $('btn-play-endless').disabled = false;
  $('btn-open-quests').disabled = false;
  refreshDockUnlockBadges();
  // Seed live backdrop slots so the title screen opens onto the real sunlit valley!
  engine.slots = engine.layout.slots.map((s, idx) => ({ id: idx, x: s.x, y: s.y, buff: s.buff, tower: null }));
  engine.slots[0].tower = { type: 'archer', level: 1, invested: 50, cd: 0, mineTimer: 0, facingLeft: false, attackAnimTimer: 0 };
  engine.slots[1].tower = { type: 'ice', level: 1, invested: 75, cd: 0, mineTimer: 0, facingLeft: false, attackAnimTimer: 0 };

  let lastTs = performance.now();
  let hudTick = 0;
  function loop(now) {
    const dt = (now - lastTs) / 1000;
    lastTs = now;
    engine.update(dt);
    engine.render();
    if (engine.state === 'playing') {
      hudTick += dt;
      if (hudTick >= 0.25) {
        hudTick = 0;
        uiHooks.onHudUpdate(engine);
      }
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}

boot();
