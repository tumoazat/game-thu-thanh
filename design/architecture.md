# Technical Architecture — Tower Defense Prototype

## 1. Engine & Structure
- **Engine**: Unity 2022 LTS (C#)
- **Target**: Android & iOS (Landscape, 60 FPS on 4GB RAM mid-range devices)
- **Namespaces**:
  - `TowerDefense.Core`: Managers & infrastructure (`EconomyManager`, `LevelManager`, `WaveSpawner`, `SaveManager`, `AudioManager`, `MonetizationManager`, `ObjectPool`)
  - `TowerDefense.Data`: `ScriptableObject` definitions (`TowerData`, `EnemyData`) & JSON configs (`levels.json`)
  - `TowerDefense.Gameplay`: Scene entities (`TowerController`, `EnemyController`, `Projectile`, `BuildSlot`)
  - `TowerDefense.UI`: HUD & menus (`UIManager`)

## 2. System Data Flow
1. **Level Start**: `LevelManager` loads scene → `EconomyManager` initializes `Gold = 100`, `Lives = 20` → `WaveSpawner` begins wave coroutine.
2. **Combat Loop**: `BuildSlot` spends gold via `EconomyManager` to spawn `TowerController` → `TowerController` polls `EnemyController` by highest `PathProgress` within `range` → spawns `Projectile` → `Projectile` applies `TakeDamage`, `ApplySlow`, or `ApplyPoison` (and AoE if `aoeRadius > 0`).
3. **Enemy Lifecycle**: `EnemyController` moves along `waypoints` → on death: `EconomyManager.AddGold()` → on reaching base: `EconomyManager.LoseLives()`.
4. **Win/Loss & Persistence**: `WaveSpawner` completes all waves → `EconomyManager.TriggerWin()` → `LevelManager.CalculateStars()` → `SaveManager.RecordLevelWin()` writes `save.json`.
5. **Monetization**: `MonetizationManager` handles `Gems`, `adsRemoved`, voluntary `ShowRewardedAd()`, and 3 in-level boosts (`UseGoldBoost`, `UseHealBase`, `UseGlobalSlow`).
