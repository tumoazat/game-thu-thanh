// Expanded Game Data: 1440x810 Wider Maps, 4 Biomes, 7 Towers (2 Gem-Unlockable), 10 Enemy Types, Lv.3 Branches

export const WORLD_W = 1440;
export const WORLD_H = 810;

export const TOWERS = {
  archer: {
    id: 'archer',
    name: 'Cung Thủ',
    desc: 'Bắn nhanh, đơn mục tiêu',
    cost: 50,
    unlockGems: 0,
    damage: 14,
    fireRate: 1.25,
    range: 245,
    damageType: 'physical',
    projSpeed: 680,
    aoeRadius: 0,
    slowPct: 0, slowDur: 0,
    poisonDps: 0, poisonDur: 0,
    maxLevel: 3,
    baseSprite: 'tower_archer',
    defenderKey: 'archer',
    projKey: 'archer_projectile',
    impactKey: 'archer_impact'
  },
  cannon: {
    id: 'cannon',
    name: 'Pháo Đài',
    desc: 'Nổ AoE • Vỡ Băng (+50%) & Lan Độc',
    cost: 100,
    unlockGems: 0,
    damage: 32,
    fireRate: 0.58,
    range: 220,
    damageType: 'physical',
    projSpeed: 500,
    aoeRadius: 96,
    slowPct: 0, slowDur: 0,
    poisonDps: 0, poisonDur: 0,
    maxLevel: 3,
    baseSprite: 'tower_cannon',
    defenderKey: 'cannonner',
    projKey: 'cannon_projectile',
    impactKey: 'cannon_explosion'
  },
  ice: {
    id: 'ice',
    name: 'Tháp Băng',
    desc: 'Làm chậm 42% • Mở Combo Vỡ Băng',
    cost: 75,
    unlockGems: 0,
    damage: 8,
    fireRate: 0.9,
    range: 205,
    damageType: 'magical',
    projSpeed: 560,
    aoeRadius: 0,
    slowPct: 0.42, slowDur: 1.8,
    poisonDps: 0, poisonDur: 0,
    maxLevel: 3,
    baseSprite: 'tower_ice',
    defenderKey: 'icemage',
    projKey: 'ice_projectile',
    impactKey: 'ice_impact'
  },
  poison: {
    id: 'poison',
    name: 'Tháp Độc',
    desc: 'Độc 7/s xuyên giáp • Mở Lan Độc',
    cost: 90,
    unlockGems: 0,
    damage: 8,
    fireRate: 1.05,
    range: 220,
    damageType: 'magical',
    projSpeed: 540,
    aoeRadius: 0,
    slowPct: 0, slowDur: 0,
    poisonDps: 7, poisonDur: 3.5,
    maxLevel: 3,
    baseSprite: 'tower_poison',
    defenderKey: 'alchemist',
    projKey: 'poison_projectile',
    impactKey: 'poison_splash'
  },
  lightning: {
    id: 'lightning',
    name: 'Tháp Sét',
    desc: 'Sét xích nhảy 3 mục tiêu xuyên giáp',
    cost: 115,
    unlockGems: 20,
    damage: 24,
    fireRate: 0.85,
    range: 240,
    damageType: 'magical',
    chainCount: 3,
    chainRange: 175,
    projSpeed: 0,
    aoeRadius: 0,
    slowPct: 0, slowDur: 0,
    poisonDps: 0, poisonDur: 0,
    maxLevel: 3,
    baseSprite: 'tower_ice',
    tint: [1.15, 0.95, 1.45, 1],
    defenderKey: 'icemage',
    projKey: null,
    impactKey: 'ice_impact'
  },
  paladin: {
    id: 'paladin',
    name: 'Doanh Trại',
    desc: 'Triệu hồi 2 Hiệp Sĩ chặn đường & chém quái',
    cost: 110,
    unlockGems: 25,
    damage: 16,
    fireRate: 1.1,
    range: 195,
    damageType: 'physical',
    unitCount: 2,
    unitHp: 120,
    projSpeed: 0,
    aoeRadius: 0,
    slowPct: 0, slowDur: 0,
    poisonDps: 0, poisonDur: 0,
    maxLevel: 3,
    baseSprite: 'tower_cannon',
    tint: [1.22, 1.1, 0.72, 1],
    defenderKey: 'knight',
    projKey: null,
    impactKey: 'archer_impact'
  },
  mine: {
    id: 'mine',
    name: 'Mỏ Vàng',
    desc: 'Tạo +16 vàng mỗi 7 giây',
    cost: 80,
    unlockGems: 0,
    damage: 0,
    fireRate: 0,
    range: 0,
    damageType: 'none',
    goldPerTick: 16,
    tickInterval: 7.0,
    maxLevel: 3,
    baseSprite: 'build_slot',
    defenderKey: null,
    projKey: null,
    impactKey: null
  }
};

export const TOWER_BRANCHES = {
  archer: [
    { id: 'sniper', name: 'Bắn Tỉa', desc: '+35% tầm, 35% chí mạng ×2.2', rangeMult: 1.35, dmgMult: 1.45, rateMult: 0.95, critChance: 0.35, critMult: 2.2 },
    { id: 'rapid', name: 'Liên Thanh', desc: '+65% tốc bắn liên hoàn', rangeMult: 1.05, dmgMult: 1.15, rateMult: 1.65 }
  ],
  cannon: [
    { id: 'siege', name: 'Đại Pháo', desc: '+45% sát thương, +35% vùng nổ', dmgMult: 1.45, aoeMult: 1.35, rateMult: 0.95 },
    { id: 'cluster', name: 'Bom Chùm', desc: 'Tách 2 bom con quanh điểm nổ', dmgMult: 1.25, aoeMult: 1.05, rateMult: 1.05, cluster: true }
  ],
  ice: [
    { id: 'freeze', name: 'Đóng Băng', desc: '30% đóng băng cứng 1.2s', dmgMult: 1.35, freezeChance: 0.30, freezeDur: 1.2 },
    { id: 'blizzard', name: 'Bão Băng', desc: 'Làm chậm diện rộng (AoE 96)', dmgMult: 1.25, aoeRadius: 96 }
  ],
  poison: [
    { id: 'acid', name: 'Axit Phá Giáp', desc: 'Phá giáp quái Thép, +40% độc', dmgMult: 1.35, shredArmor: true, poisonMult: 1.4 },
    { id: 'plague', name: 'Dịch Hạch', desc: 'Quái chết nổ lan độc xung quanh', dmgMult: 1.25, plagueSpread: true, poisonMult: 1.25 }
  ],
  lightning: [
    { id: 'storm', name: 'Thiên Lôi', desc: 'Sét xích nhảy 5 mục tiêu', dmgMult: 1.25, chainCount: 5, rateMult: 1.15 },
    { id: 'overload', name: 'Quá Tải', desc: '+45% sát thương + choáng 0.8s', dmgMult: 1.45, stunDur: 0.8 }
  ],
  paladin: [
    { id: 'templar', name: 'Thánh Giáp', desc: 'Hiệp sĩ +80% máu & tự hồi máu', dmgMult: 1.25, hpMult: 1.8, regen: 14 },
    { id: 'berserk', name: 'Cuồng Chiến', desc: 'Chém lan AoE + 30% chí mạng', dmgMult: 1.5, cleave: true, critChance: 0.3, critMult: 2.0 }
  ]
};

export const ENEMIES = {
  normal: {
    id: 'normal', name: 'Goblin', hp: 78, speed: 98, gold: 6, livesDamage: 1,
    physArmor: 0, animKey: 'goblin', scale: 0.34, yOffset: -18
  },
  fast: {
    id: 'fast', name: 'Tiểu Quỷ', hp: 58, speed: 168, gold: 7, livesDamage: 1,
    physArmor: 0, canDash: true, animKey: 'imp', scale: 0.34, yOffset: -18
  },
  armored: {
    id: 'armored', name: 'Hiệp Sĩ Thép', hp: 195, speed: 72, gold: 15, livesDamage: 1,
    physArmor: 0.35, canShield: true, animKey: 'knight', scale: 0.38, yOffset: -20
  },
  heal: {
    id: 'heal', name: 'Pháp Sư Hồi Máu', hp: 165, speed: 86, gold: 13, livesDamage: 1,
    physArmor: 0, magicArmor: 0.25, healAmount: 36, healRadius: 185, healInterval: 2.0, canCleanse: true,
    animKey: 'healer', scale: 0.31, yOffset: -20
  },
  stealth: {
    id: 'stealth', name: 'Bóng Ma Tàng Hình', hp: 105, speed: 142, gold: 11, livesDamage: 2,
    physArmor: 0, isStealth: true, canBlink: true, animKey: 'imp', scale: 0.34, yOffset: -18
  },
  splitter: {
    id: 'splitter', name: 'Quái Tách Đôi', hp: 160, speed: 92, gold: 12, livesDamage: 2,
    physArmor: 0.15, splitCount: 2, splitChild: 'fast', animKey: 'goblin', scale: 0.43, yOffset: -20
  },
  shaman: {
    id: 'shaman', name: 'Pháp Sư Nguyền', hp: 190, speed: 94, gold: 15, livesDamage: 2,
    physArmor: 0, magicArmor: 0.35, hasteBuff: 0.50, hasteRadius: 190, hasteInterval: 2.6, canHex: true,
    animKey: 'healer', tint: [1.3, 0.72, 1.35], scale: 0.33, yOffset: -20
  },
  golem: {
    id: 'golem', name: 'Người Đá Khổng Lồ', hp: 360, speed: 54, gold: 24, livesDamage: 2,
    physArmor: 0.40, splitCount: 2, splitChild: 'normal', canSlam: true,
    animKey: 'knight', tint: [0.85, 0.72, 0.58], scale: 0.48, yOffset: -24
  },
  phantom: {
    id: 'phantom', name: 'Kỵ Sĩ Bóng Tối', hp: 145, speed: 148, gold: 18, livesDamage: 2,
    physArmor: 0.10, magicArmor: 0.15, isStealth: true, canBlink: true,
    animKey: 'knight', tint: [0.55, 0.45, 0.95], scale: 0.40, yOffset: -20
  },
  boss: {
    id: 'boss', name: 'Rồng Chúa', hp: 1200, speed: 52, gold: 130, livesDamage: 5,
    physArmor: 0.20, animKey: 'boss', scale: 0.56, yOffset: -28
  }
};

export const PERKS = [
  { id: 'damage_up', title: 'Sức Mạnh Cường Hóa', desc: '+18% sát thương cho mọi tháp' },
  { id: 'firerate_up', title: 'Tốc Độ Thần Tốc', desc: '+18% tốc độ bắn cho mọi tháp' },
  { id: 'gold_rush', title: 'Kho Báu Chiến Trận', desc: '+3 vàng thưởng mỗi quái bị hạ' },
  { id: 'instant_gold', title: 'Viện Trợ Hoàng Gia', desc: 'Nhận ngay +55 vàng tức thì' },
  { id: 'ricochet', title: 'Mũi Tên Nảy', desc: 'Đạn Cung Thủ nảy thêm 1 mục tiêu gần đó' },
  { id: 'mega_blast', title: 'Thuốc Nổ Cực Đại', desc: '+35% bán kính nổ cho Pháo Đài' }
];

export const QUESTS = [
  { id: 'kills_30', title: 'Thợ Săn Quái Vật', desc: 'Hạ gục 30 quái vật', target: 30, rewardGems: 15 },
  { id: 'shatter_10', title: 'Bậc Thầy Vỡ Băng', desc: 'Kích hoạt 10 lần combo Băng + Pháo', target: 10, rewardGems: 20 },
  { id: 'flawless_1', title: 'Bất Khả Xâm Phạm', desc: 'Thắng 1 màn không mất mạng nào', target: 1, rewardGems: 25 },
  { id: 'endless_10', title: 'Huyền Thoại Vô Tận', desc: 'Đạt đợt 10 trong chế độ Vô hạn', target: 10, rewardGems: 30 }
];

// 4 Wider 1440x810 Biomes with 9-10 tactical build slots each
const MAP_LAYOUTS = [
  {
    name: 'Thung Lũng Xanh',
    biome: 'meadow',
    bgClear: [0.38, 0.65, 0.22, 1],
    roadBorder: '#6e522d',
    roadFill: '#d6b072',
    roadPebble: '#b88f52',
    waypoints: [
      { x: -30, y: 215 }, { x: 370, y: 215 }, { x: 370, y: 585 },
      { x: 960, y: 585 }, { x: 960, y: 265 }, { x: 1320, y: 265 }
    ],
    slots: [
      { x: 225, y: 345, buff: 'normal' },
      { x: 225, y: 110, buff: 'normal' },
      { x: 515, y: 350, buff: 'wind' },
      { x: 515, y: 475, buff: 'normal' },
      { x: 740, y: 460, buff: 'stone' },
      { x: 670, y: 695, buff: 'normal' },
      { x: 830, y: 250, buff: 'normal' },
      { x: 1100, y: 410, buff: 'wind' },
      { x: 1100, y: 145, buff: 'stone' }
    ]
  },
  {
    name: 'Hoang Mạc Đá Đỏ',
    biome: 'desert',
    bgClear: [0.76, 0.59, 0.34, 1],
    roadBorder: '#7c4322',
    roadFill: '#e0bc85',
    roadPebble: '#be9157',
    waypoints: [
      { x: -30, y: 580 }, { x: 310, y: 580 }, { x: 310, y: 195 },
      { x: 740, y: 195 }, { x: 740, y: 600 }, { x: 1135, y: 600 },
      { x: 1135, y: 290 }, { x: 1320, y: 290 }
    ],
    slots: [
      { x: 170, y: 430, buff: 'normal' },
      { x: 455, y: 345, buff: 'wind' },
      { x: 455, y: 520, buff: 'stone' },
      { x: 595, y: 360, buff: 'normal' },
      { x: 530, y: 95, buff: 'stone' },
      { x: 885, y: 440, buff: 'wind' },
      { x: 885, y: 215, buff: 'normal' },
      { x: 990, y: 455, buff: 'normal' },
      { x: 1240, y: 465, buff: 'normal' }
    ]
  },
  {
    name: 'Rừng Sương Băng',
    biome: 'frost',
    bgClear: [0.30, 0.49, 0.56, 1],
    roadBorder: '#354f5e',
    roadFill: '#b5cedb',
    roadPebble: '#88aab9',
    waypoints: [
      { x: -30, y: 175 }, { x: 1060, y: 175 }, { x: 1060, y: 410 },
      { x: 290, y: 410 }, { x: 290, y: 635 }, { x: 1320, y: 635 }
    ],
    slots: [
      { x: 340, y: 292, buff: 'normal' },
      { x: 580, y: 292, buff: 'wind' },
      { x: 830, y: 292, buff: 'stone' },
      { x: 1200, y: 292, buff: 'normal' },
      { x: 155, y: 515, buff: 'normal' },
      { x: 495, y: 522, buff: 'stone' },
      { x: 750, y: 522, buff: 'wind' },
      { x: 1005, y: 522, buff: 'normal' },
      { x: 1200, y: 500, buff: 'wind' }
    ]
  },
  {
    name: 'Pháo Đài Núi Lửa',
    biome: 'volcanic',
    bgClear: [0.24, 0.21, 0.23, 1],
    roadBorder: '#1b1416',
    roadFill: '#645458',
    roadPebble: '#8f4736',
    waypoints: [
      { x: -30, y: 405 }, { x: 270, y: 405 }, { x: 270, y: 175 },
      { x: 685, y: 175 }, { x: 685, y: 615 }, { x: 1075, y: 615 },
      { x: 1075, y: 345 }, { x: 1320, y: 345 }
    ],
    slots: [
      { x: 140, y: 270, buff: 'normal' },
      { x: 140, y: 530, buff: 'normal' },
      { x: 465, y: 315, buff: 'stone' },
      { x: 465, y: 505, buff: 'wind' },
      { x: 875, y: 465, buff: 'wind' },
      { x: 875, y: 235, buff: 'stone' },
      { x: 1205, y: 495, buff: 'normal' },
      { x: 1205, y: 210, buff: 'normal' },
      { x: 685, y: 720, buff: 'normal' }
    ]
  }
];

export const LEVELS = [
  {
    id: 1, title: 'Màn 1: Khởi Đầu', mapIndex: 0, startGold: 140,
    waves: [
      { groups: [{ enemy: 'normal', count: 10, interval: 0.72 }] },
      { groups: [{ enemy: 'normal', count: 8, interval: 0.6 }, { enemy: 'fast', count: 8, interval: 0.5 }] },
      { groups: [{ enemy: 'armored', count: 4, interval: 1.05 }, { enemy: 'shaman', count: 2, interval: 1.2 }, { enemy: 'fast', count: 8, interval: 0.48 }] },
      { groups: [{ enemy: 'splitter', count: 5, interval: 0.95 }, { enemy: 'heal', count: 3, interval: 1.3 }, { enemy: 'stealth', count: 5, interval: 0.7 }] },
      { groups: [{ enemy: 'boss', count: 1, interval: 1.0 }, { enemy: 'armored', count: 3, interval: 1.2 }, { enemy: 'heal', count: 2, interval: 1.5 }] }
    ]
  },
  {
    id: 2, title: 'Màn 2: Bão Cát', mapIndex: 1, startGold: 165,
    waves: [
      { groups: [{ enemy: 'normal', count: 8, interval: 0.85 }] },
      { groups: [{ enemy: 'fast', count: 6, interval: 0.68 }, { enemy: 'stealth', count: 4, interval: 1.0 }] },
      { groups: [{ enemy: 'armored', count: 4, interval: 1.35 }, { enemy: 'shaman', count: 2, interval: 1.6 }] },
      { groups: [{ enemy: 'splitter', count: 3, interval: 1.3 }, { enemy: 'heal', count: 2, interval: 1.8 }] },
      { groups: [{ enemy: 'boss', count: 1, interval: 1.0 }, { enemy: 'fast', count: 6, interval: 0.7 }] }
    ]
  },
  {
    id: 3, title: 'Màn 3: Đỉnh Băng', mapIndex: 2, startGold: 180,
    waves: [
      { groups: [{ enemy: 'normal', count: 10, interval: 0.8 }] },
      { groups: [{ enemy: 'golem', count: 2, interval: 2.2 }, { enemy: 'fast', count: 8, interval: 0.65 }] },
      { groups: [{ enemy: 'stealth', count: 6, interval: 0.9 }, { enemy: 'shaman', count: 2, interval: 1.6 }] },
      { groups: [{ enemy: 'armored', count: 5, interval: 1.2 }, { enemy: 'heal', count: 3, interval: 1.6 }] },
      { groups: [{ enemy: 'boss', count: 1, interval: 1.0 }, { enemy: 'golem', count: 1, interval: 2.0 }] }
    ]
  },
  {
    id: 4, title: 'Màn 4: Hỏa Ngục', mapIndex: 3, startGold: 190,
    waves: [
      { groups: [{ enemy: 'fast', count: 11, interval: 0.65 }] },
      { groups: [{ enemy: 'golem', count: 3, interval: 2.0 }, { enemy: 'shaman', count: 2, interval: 1.5 }] },
      { groups: [{ enemy: 'phantom', count: 4, interval: 1.1 }, { enemy: 'heal', count: 3, interval: 1.6 }] },
      { groups: [{ enemy: 'splitter', count: 5, interval: 1.1 }, { enemy: 'armored', count: 4, interval: 1.3 }] },
      { groups: [{ enemy: 'boss', count: 1, interval: 1.0 }, { enemy: 'phantom', count: 3, interval: 1.2 }] }
    ]
  },
  {
    id: 5, title: 'Màn 5: Song Độc', mapIndex: 0, startGold: 200,
    waves: [
      { groups: [{ enemy: 'normal', count: 12, interval: 0.7 }] },
      { groups: [{ enemy: 'golem', count: 3, interval: 1.9 }, { enemy: 'heal', count: 2, interval: 1.5 }] },
      { groups: [{ enemy: 'phantom', count: 5, interval: 1.0 }, { enemy: 'shaman', count: 2, interval: 1.5 }] },
      { groups: [{ enemy: 'armored', count: 6, interval: 1.1 }, { enemy: 'splitter', count: 4, interval: 1.2 }] },
      { groups: [{ enemy: 'boss', count: 1, interval: 1.0 }, { enemy: 'golem', count: 2, interval: 2.2 }] }
    ]
  },
  {
    id: 6, title: 'Màn 6: Cơn Lốc Đỏ', mapIndex: 1, startGold: 215,
    waves: [
      { groups: [{ enemy: 'fast', count: 14, interval: 0.55 }, { enemy: 'shaman', count: 3, interval: 1.4 }] },
      { groups: [{ enemy: 'golem', count: 4, interval: 1.8 }] },
      { groups: [{ enemy: 'phantom', count: 6, interval: 0.9 }, { enemy: 'heal', count: 3, interval: 1.5 }] },
      { groups: [{ enemy: 'splitter', count: 6, interval: 1.0 }, { enemy: 'stealth', count: 6, interval: 0.8 }] },
      { groups: [{ enemy: 'boss', count: 1, interval: 1.0 }, { enemy: 'shaman', count: 3, interval: 1.5 }] }
    ]
  },
  {
    id: 7, title: 'Màn 7: Thép Lạnh', mapIndex: 2, startGold: 230,
    waves: [
      { groups: [{ enemy: 'armored', count: 8, interval: 1.0 }] },
      { groups: [{ enemy: 'phantom', count: 7, interval: 0.85 }, { enemy: 'shaman', count: 3, interval: 1.3 }] },
      { groups: [{ enemy: 'golem', count: 5, interval: 1.7 }, { enemy: 'heal', count: 4, interval: 1.4 }] },
      { groups: [{ enemy: 'splitter', count: 7, interval: 0.9 }, { enemy: 'fast', count: 12, interval: 0.5 }] },
      { groups: [{ enemy: 'boss', count: 1, interval: 1.0 }, { enemy: 'golem', count: 3, interval: 2.0 }] }
    ]
  },
  {
    id: 8, title: 'Màn 8: Huyết Chiến', mapIndex: 3, startGold: 245,
    waves: [
      { groups: [{ enemy: 'fast', count: 16, interval: 0.45 }, { enemy: 'shaman', count: 3, interval: 1.3 }] },
      { groups: [{ enemy: 'golem', count: 5, interval: 1.6 }, { enemy: 'armored', count: 6, interval: 1.0 }] },
      { groups: [{ enemy: 'phantom', count: 8, interval: 0.8 }, { enemy: 'heal', count: 4, interval: 1.3 }] },
      { groups: [{ enemy: 'splitter', count: 8, interval: 0.85 }, { enemy: 'stealth', count: 8, interval: 0.7 }] },
      { groups: [{ enemy: 'boss', count: 2, interval: 4.5 }, { enemy: 'shaman', count: 3, interval: 1.4 }] }
    ]
  },
  {
    id: 9, title: 'Màn 9: Song Long', mapIndex: 1, startGold: 260,
    waves: [
      { groups: [{ enemy: 'golem', count: 6, interval: 1.5 }] },
      { groups: [{ enemy: 'phantom', count: 10, interval: 0.75 }, { enemy: 'shaman', count: 4, interval: 1.2 }] },
      { groups: [{ enemy: 'armored', count: 10, interval: 0.85 }, { enemy: 'heal', count: 5, interval: 1.25 }] },
      { groups: [{ enemy: 'splitter', count: 10, interval: 0.8 }, { enemy: 'golem', count: 4, interval: 1.7 }] },
      { groups: [{ enemy: 'boss', count: 2, interval: 3.6 }, { enemy: 'heal', count: 4, interval: 1.5 }] }
    ]
  },
  {
    id: 10, title: 'Màn 10: Đại Chiến Cuối', mapIndex: 3, startGold: 280,
    waves: [
      { groups: [{ enemy: 'phantom', count: 10, interval: 0.7 }, { enemy: 'shaman', count: 4, interval: 1.2 }] },
      { groups: [{ enemy: 'golem', count: 6, interval: 1.4 }, { enemy: 'heal', count: 5, interval: 1.2 }] },
      { groups: [{ enemy: 'splitter', count: 10, interval: 0.75 }, { enemy: 'armored', count: 8, interval: 0.9 }] },
      { groups: [{ enemy: 'phantom', count: 12, interval: 0.65 }, { enemy: 'golem', count: 5, interval: 1.5 }] },
      { groups: [{ enemy: 'boss', count: 2, interval: 3.2 }, { enemy: 'golem', count: 4, interval: 1.8 }, { enemy: 'heal', count: 4, interval: 1.4 }] }
    ]
  }
];

export function getMapLayout(mapIndex) {
  return MAP_LAYOUTS[mapIndex % MAP_LAYOUTS.length];
}

export function generateEndlessWave(waveNum) {
  const groups = [];
  if (waveNum % 5 === 0) {
    groups.push({ enemy: 'boss', count: Math.max(1, Math.floor(waveNum / 5)), interval: 3.2 });
    groups.push({ enemy: 'golem', count: 2 + Math.floor(waveNum / 4), interval: 1.8 });
    groups.push({ enemy: 'heal', count: Math.min(6, 1 + Math.floor(waveNum / 3)), interval: 1.5 });
  } else {
    groups.push({ enemy: waveNum % 2 === 0 ? 'fast' : 'normal', count: 8 + waveNum * 2, interval: Math.max(0.32, 0.9 - waveNum * 0.03) });
    if (waveNum >= 2) groups.push({ enemy: waveNum % 3 === 0 ? 'golem' : 'armored', count: 2 + Math.floor(waveNum * 0.6), interval: 1.3 });
    if (waveNum >= 3) groups.push({ enemy: waveNum % 2 === 0 ? 'phantom' : 'splitter', count: 2 + Math.floor(waveNum / 2), interval: 1.1 });
    if (waveNum >= 4) groups.push({ enemy: 'shaman', count: Math.min(4, Math.floor(waveNum / 2)), interval: 1.5 });
  }
  return { groups };
}
