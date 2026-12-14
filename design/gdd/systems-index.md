# Systems Index — Thủ Thành Huyền Thoại (`design/gdd/`)

> Danh mục tổng hợp toàn bộ tài liệu GDD theo chuẩn `game-studios` (thứ tự: **Foundation → Core → Feature → Presentation → Polish**).

| Tầng | Hệ thống | Tài liệu GDD | Mục tiêu chính | Mã nguồn đối chiếu |
|---|---|---|---|---|
| **Foundation** | Tổng quan & Kiến trúc | [GDD.md](../GDD.md), [architecture.md](../architecture.md) | Tầm nhìn sản phẩm, luồng dữ liệu, kiến trúc Dual-Target | `project.yaml`, `web-game/js/main.js` |
| **Core** | Tháp, Tiến Hóa & Công Cụ | [tower-evolution-system.md](tower-evolution-system.md) | 7 công trình, 12 nhánh Cấp 3, AI Hiệp Sĩ, Xẻng, Bẫy Gai | `web-game/js/data.js`, `engine.js`, `TowerController.cs`, `PaladinUnit.cs`, `ShovelTool.cs` |
| **Core** | Chiến Đấu, Synergy & Perks | [combat-synergy-system.md](combat-synergy-system.md) | Damage pipeline, Vỡ Băng, Nổ Khí Độc, 2 Skill, 6 Thẻ Roguelike | `web-game/js/engine.js`, `Projectile.cs`, `PerkManager.cs`, `ActiveSkillManager.cs` |
| **Feature** | 10 Quái, 7 Moveset & Boss | [enemy-boss-moveset-system.md](enemy-boss-moveset-system.md) | Chỉ số 10 quái, 7 moveset khắc chế, Rồng Chúa 3 pha | `web-game/js/data.js`, `engine.js`, `EnemyController.cs`, `EnemyData.cs` |
| **Feature** | Kinh Tế Đợt & Meta Ngọc | [wave-economy-progression.md](wave-economy-progression.md) | Kinh tế từng đợt Màn 1–10, Endless, ROI Mỏ Vàng, Ngọc & Nhiệm vụ | `web-game/js/data.js`, `SaveManager.cs`, `EconomyManager.cs`, `QuestManager.cs` |
| **Presentation** | Bản Đồ, 4 Biome & UI/UX | [map-biome-ux-system.md](map-biome-ux-system.md) | Map `1440×810`, 4 biome, đường bo góc, WebGL2 3 lớp, UI Gỗ sồi & Giấy da | `web-game/js/webgl.js`, `index.html`, `css/style.css`, `URP2DSetup.cs` |
| **Polish / QA** | Sprint & Kiểm thử | [sprint-plan.md](../../production/sprint-plan.md), [qa-plan.md](../../production/qa-plan.md) | Lộ trình M1–M5, tiêu chí nghiệm thu & playtest | `web-game/`, `unity-project/` |
