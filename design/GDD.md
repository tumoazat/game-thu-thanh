# Game Design Document (GDD) — Thủ Thành Huyền Thoại (Tower Defense)

> **Phiên bản**: `v2.0 — Hybrid-Casual Deep Strategy Edition`
> **Nền tảng mục tiêu**: HTML5 WebGL (chơi trực tiếp trên trình duyệt Desktop/Mobile Landscape) & Unity 7 (`7000.0.0a23`, URP 2D, C# — Mobile Android/iOS & WebGL)
> **Bộ GDD chi tiết từng hệ thống (`design/gdd/`)**:
> - [systems-index.md](gdd/systems-index.md) — Mục lục tổng hợp toàn bộ hệ thống
> - [tower-evolution-system.md](gdd/tower-evolution-system.md) — 7 Công trình, 12 Nhánh tiến hóa Cấp 3, AI Hiệp Sĩ, Xẻng & Bẫy Gai
> - [combat-synergy-system.md](gdd/combat-synergy-system.md) — Công thức sát thương, Cộng hưởng Nguyên tố, 2 Skill chủ động & 6 Thẻ Roguelike
> - [enemy-boss-moveset-system.md](gdd/enemy-boss-moveset-system.md) — 10 Loại quái, 7 Moveset chiến thuật & Boss Rồng Chúa 3 pha
> - [wave-economy-progression.md](gdd/wave-economy-progression.md) — Kinh tế từng đợt (Wave-by-Wave), 10 Màn + Endless, ROI Mỏ Vàng & Meta Ngọc
> - [map-biome-ux-system.md](gdd/map-biome-ux-system.md) — Bản đồ `1440×810`, 4 Quần xã, WebGL2 3 lớp & Design System Gỗ sồi — Giấy da

---

## 1. Tổng Quan Sản Phẩm (Product Vision)

| Hạng mục | Nội dung |
|---|---|
| **Tên dự án** | Thủ Thành Huyền Thoại (Tower Defense Prototype → Beta) |
| **Thể loại** | Hybrid-Casual Tower Defense kết hợp Roguelike Draft & Elemental Synergy |
| **Phong cách Mỹ thuật** | Trung cổ tươi sáng (Sunlit Medieval Fantasy Cartoon) — Gỗ sồi chạm, giấy da vellum, đồng thau, mái ngói xanh lam & cờ đỏ |
| **Thời lượng phiên chơi** | 2–5 phút/màn Chiến dịch; 10–25 phút chế độ Vô hạn (Endless) |
| **Tỷ lệ khung hình** | `16:9` Landscape (`1440×810` logical world space, scale tự động theo viewport) |
| **Hiệu năng mục tiêu** | 60 FPS ổn định (WebGL2 3 lớp canvas trên web; URP 2D + Object Pooling trên Unity) |
| **Mô hình kiếm tiền** | Không Pay-to-Win: Ngọc kho bạc (Gem) kiếm qua mốc 3★, Nhiệm vụ & quảng cáo tự nguyện dùng mở khóa Tháp đặc biệt hoặc gọi Tiếp viện khẩn cấp |

---

## 2. Vòng Lặp Cốt Lõi & Tiến Trình (Core & Meta Loop)

### 2.1 Core Loop (Trong trận)
```
[Chọn Màn / Endless]
      ↓
[Nhận Vàng khởi đầu + 20 Mạng Thành Trì]
      ↓
[Xây Tháp / Đào thêm ô bằng Xẻng / Đặt Bẫy Gai lên đường]
      ↓
[Đợt Quái xuất kích → Quái kích hoạt Moveset → Tháp bắn + Cộng hưởng Nguyên tố]
      ↓
[Hạ Quái nhận Vàng → Nâng cấp Cấp 2 → Chọn 1 trong 2 Nhánh Tiến Hóa Cấp 3]
      ↓
[Qua mỗi Đợt → Chọn 1 trong 3 Thẻ Ban Phước Roguelike]
      ↓
[Hạ Boss Rồng Chúa (3 pha) → Thắng (1–3★) + Mở Màn Mới / Thưởng Ngọc]
```

### 2.2 Luật Chơi & Công Thức Cốt Lõi
- **Mạng Thành Trì**: `20/20`. Quái thường tới đích trừ `1` mạng; Hiệp Sĩ/Bóng Ma/Tách Đôi/Shaman/Golem/Kỵ Sĩ Bóng Tối trừ `1–2` mạng; **Boss Rồng Chúa** trừ `5` mạng.
- **Tính Sao (1–3★)**: `≥ 80%` mạng → **3★** (+10 Ngọc lần đầu đạt 3★); `≥ 50%` → **2★**; `> 0%` → **1★** (mở khóa màn tiếp theo).
- **Gọi Đợt Sớm**: Cộng ngay **`+15` vàng** khi bấm gọi đợt kế tiếp trước khi hết đếm ngược.
- **Bán Tháp**: Hoàn lại **`60%`** tổng vốn đã đầu tư (xây + các lần nâng cấp).
- **Ưu Tiên Mục Tiêu (Targeting Priority)**: Mỗi tháp (trừ Mỏ Vàng & Doanh Trại) cho phép chuyển 3 chế độ trong Inspector:
  1. `Gần đích nhất` (mặc định)
  2. `Máu cao nhất` (chuyên xử lý Boss / Golem / Hiệp Sĩ Thép)
  3. `Máu thấp nhất` (kết liễu Pháp Sư / Tiểu Quỷ sắp lọt lưới)

---

## 3. Hệ Thống 7 Công Trình & 12 Nhánh Tiến Hóa Cấp 3

- **Nâng cấp Cấp 1 → 2**: Sát thương `×1.4`, chi phí = `round(giá gốc × 1.25)`.
- **Tiến hóa Cấp 2 → 3**: Chi phí = `round(giá gốc × 1.25²)`, mở **2 nhánh chuyên biệt** để tùy biến theo chiến thuật từng màn:

| ID | Tên | Mở khóa | Giá | Sát thương | Tốc bắn | Tầm | Loại ST | Nhánh 1 (Cấp 3) | Nhánh 2 (Cấp 3) |
|---|---|---:|---:|---:|---:|---:|---|---|---|
| `archer` | Cung Thủ | Sẵn | 50g | 14 | 1.25/s | 245 | Vật lý | **Bắn Tỉa**: +35% tầm, 35% chí mạng ×2.2 | **Liên Thanh**: +65% tốc bắn liên hoàn |
| `cannon` | Pháo Đài | Sẵn | 100g | 32 (AoE 96) | 0.58/s | 220 | Vật lý | **Đại Pháo**: +45% dmg, +35% vùng nổ | **Bom Chùm**: tách 2 bom con quanh điểm nổ |
| `ice` | Tháp Băng | Sẵn | 75g | 8 | 0.90/s | 205 | Phép | **Đóng Băng**: 30% đóng băng cứng 1.2s | **Bão Băng**: làm chậm diện rộng (AoE 96) |
| `poison` | Tháp Độc | Sẵn | 90g | 8 + 7/s (3.5s) | 1.05/s | 220 | Phép | **Axit Phá Giáp**: trừ 35% giáp Thép, +40% độc | **Dịch Hạch**: quái chết nổ lan độc xung quanh |
| `lightning` | Tháp Sét | **20 Ngọc** | 115g | 24 (xích 3) | 0.85/s | 240 | Phép | **Thiên Lôi**: sét xích nhảy 5 mục tiêu | **Quá Tải**: +45% dmg + choáng 0.8s |
| `paladin` | Doanh Trại | **25 Ngọc** | 110g | 16 (2 lính) | 1.10/s | 195 | Vật lý | **Thánh Giáp**: +80% HP + hồi 14 HP/s | **Cuồng Chiến**: chém lan AoE + 30% chí mạng ×2 |
| `mine` | Mỏ Vàng | Sẵn | 80g | — | 1 lần/7s | — | Kinh tế | Tăng lãi +50%/cấp (`16g → 24g → 32g / 7s`) | — |

### 3.1 Quy Tắc AI Doanh Trại Hiệp Sĩ (Anti-Deadlock Spec)
- Mỗi Doanh Trại điều 2 Hiệp Sĩ ra điểm đường gần nhất.
- **Bắt buộc**: Tầm chém (`54px` web / `0.95u` Unity) phải **lớn hơn** tầm chặn quái (`40px` web / `0.70u` Unity) để không bao giờ kẹt trạng thái đứng nhìn nhau.
- Ưu tiên chặn quái chưa bị chặn; nếu không còn quái tự do, Hiệp Sĩ thứ 2 lập tức **hội đồng** mục tiêu đang bị chặn để luôn dọn sạch con quái cuối cùng.
- Quái chết giải phóng `blockedBy` an toàn trước khi kiểm tra phản đòn (chống lỗi null-deref).

---

## 4. Công Cụ Chiến Thuật & Cộng Hưởng Nguyên Tố

### 4.1 Vật Phẩm Bản Đồ (Tools)
- **Bẫy Gai (`35g`)**: Đặt trực tiếp lên đường đi; gây `34` dmg vật lý + làm chậm `35%` trong `2s`, kích hoạt tối đa `3` lần.
- **Xẻng (`60g`)**: Tự đào thêm một **ô đất đặt tháp mới** tại bất kỳ vị trí trống hợp lệ nào (cách đường `≥ 68px`, cách ô khác `≥ 88px`, cách thành `≥ 130px`), tự dọn sạch cây/đá nền bên dưới.

### 4.2 Cộng Hưởng Nguyên Tố (Elemental Synergies)
1. **Băng + Pháo → `VỠ BĂNG (+50%)`**: Đạn Pháo Đài trúng mục tiêu đang bị làm chậm hoặc đóng băng gây thêm `+50%` sát thương (tính vào tiến độ nhiệm vụ *Bậc Thầy Vỡ Băng*).
2. **Độc + Pháo → `NỔ KHÍ ĐỘC`**: Đạn Pháo Đài nổ trúng mục tiêu đang dính Độc sẽ lan độc `7/s` (3s) ra toàn bộ quái trong bán kính nổ.

### 4.3 Kỹ Năng Chủ Động (Active Skills)
- **Mưa Tên (Cooldown `18s`)**: Chọn điểm thả AoE bán kính `165px`, gây `68 × DamageMult` sát thương vật lý + 5 vụ nổ liên tiếp + rung màn hình.
- **Bão Tuyết (Cooldown `24s`)**: Làm chậm toàn bộ quái trên bản đồ `62%` trong `4.5s` và **phá tàng hình** toàn bộ quái ẩn thân.

### 4.4 Thẻ Ban Phước Roguelike (Chọn 1 trong 3 sau mỗi Đợt)
- `Sức Mạnh Cường Hóa` (+18% sát thương toàn tháp)
- `Tốc Độ Thần Tốc` (+18% tốc bắn toàn tháp)
- `Kho Báu Chiến Trận` (+3 vàng mỗi quái bị hạ)
- `Viện Trợ Hoàng Gia` (+55 vàng tức thì)
- `Mũi Tên Nảy` (đạn Cung Thủ nảy thêm 1 mục tiêu gần đó, gây 75% sát thương)
- `Thuốc Nổ Cực Đại` (+35% bán kính nổ Pháo Đài)

---

## 5. Hệ Thống 10 Loại Quái & 7 Moveset Chiến Thuật

Công thức tăng máu theo đợt:
- Quái thường/Elite: `HP = BaseHP × (1 + 0.26 × (Đợt − 1))`
- Boss Rồng Chúa: `HP = BaseHP × (1 + 0.20 × (Đợt − 1))`

| ID | Tên | HP | Tốc | Vàng | Trừ Mạng | Giáp VL / Phép | Moveset Đặc Trưng |
|---|---|---:|---:|---:|---:|---|---|
| `normal` | Goblin | 78 | 98 | 6g | 1 | 0% / 0% | Quái cơ bản đi theo đàn |
| `fast` | Tiểu Quỷ | 58 | 168 | 7g | 1 | 0% / 0% | **Lướt (`<60%` HP)**: vọt `+120%` tốc trong `1.0s` (1 lần) |
| `armored` | Hiệp Sĩ Thép | 195 | 72 | 15g | 1 | 35% / 0% | **Dựng Khiên**: mỗi `5.5s` giảm `75%` dmg vật lý trong `2.0s` |
| `heal` | Pháp Sư Hồi Máu | 165 | 86 | 13g | 1 | 0% / 25% | **Hồi Máu + Giải Độc**: hồi `36` HP/2s và xóa sạch làm chậm/độc đồng minh |
| `stealth` | Bóng Ma Tàng Hình | 105 | 142 | 11g | 2 | 0% / 0% | **Tàng Hình + Tốc Biến**: chỉ lộ khi gặp Băng/Độc/Sét; `<70%` HP nhảy `+95px` |
| `splitter` | Quái Tách Đôi | 160 | 92 | 12g | 2 | 15% / 0% | **Tách Đôi**: chết tách ngay `2` Tiểu Quỷ lao tiếp |
| `shaman` | Pháp Sư Nguyền | 190 | 94 | 15g | 2 | 0% / 35% | **Tăng Tốc + Nguyền Tháp**: buff `+50%` tốc đồng minh & nguyền tháp gần nhất `-50%` tốc bắn `3s` |
| `golem` | Người Đá Khổng Lồ | 360 | 54 | 24g | 2 | 40% / 0% | **Dậm Đất**: chết gây `45` dmg lên Hiệp sĩ + choáng tháp gần nhất `1.5s` + tách `2` Goblin |
| `phantom` | Kỵ Sĩ Bóng Tối | 145 | 148 | 18g | 2 | 10% / 15% | **Tàng Hình + Tốc Biến** tốc độ cao |
| `boss` | Rồng Chúa | 1200 | 52 | 130g | 5 | 20% / 0% | **3 Pha**: Thanh máu Boss phía trên; `75%` HP gầm tăng tốc + gọi quân; `45%` HP cuồng nộ gọi `3` Tiểu Quỷ + choáng tháp `2.5s`; định kỳ khạc lửa choáng tháp `2.2s` + đốt `55` dmg Hiệp sĩ |

---

## 6. Thiết Kế Bản Đồ, Quần Xã & Màn Chơi

- **Kích thước chiến trường**: `1440×810` (mỗi bản đồ có `9` ô xây dựng đặt sẵn + ô đào thêm bằng Xẻng).
- **Ô Địa Hình Buff**:
  - **Ô Gió (xanh băng)**: `+20%` tốc độ bắn.
  - **Ô Đá Cổ (vàng đồng)**: `+25%` tầm bắn.
- **4 Quần Xã (Biomes)** phân bổ xuyên suốt **10 Màn Chiến Dịch** + **Chế độ Vô hạn (Endless)**:
  1. **Thung Lũng Xanh (`meadow`)**: Đồng cỏ nắng ấm, cây sồi, đá rêu, hoa dại.
  2. **Hoang Mạc Đá Đỏ (`desert`)**: Đồi cát đất nung, xương rồng saguaro, đá sa thạch đỏ.
  3. **Rừng Sương Băng (`frost`)**: Lãnh nguyên xanh xám, thông phủ tuyết, tinh thể băng.
  4. **Pháo Đài Núi Lửa (`volcanic`)**: Đá bazan tối, mũi đá hắc diện thạch, khe dung nham phát sáng.
- **Đường đi**: Đường đá cuội bo góc cong mượt (`quadraticCurveTo`, viền đất sẫm + sỏi rải ngẫu nhiên), loại bỏ hoàn toàn đường nối ô vuông.

---

## 7. Kinh Tế Ngọc (Gems), Nhiệm Vụ & Hỗ Trợ

- **Ngọc khởi đầu**: `35 Ngọc` (đủ mở khóa 1 tháp đặc biệt ngay từ đầu).
- **Nguồn kiếm Ngọc**:
  - Đạt mốc `3★` lần đầu ở mỗi màn: `+10 Ngọc`.
  - **4 Nhiệm Vụ & Thành Tựu**:
    - *Thợ Săn Quái Vật* (Hạ 30 quái) → `+15 Ngọc`
    - *Bậc Thầy Vỡ Băng* (10 combo Băng + Pháo) → `+20 Ngọc`
    - *Bất Khả Xâm Phạm* (Thắng 1 màn không mất mạng) → `+25 Ngọc`
    - *Huyền Thoại Vô Tận* (Đạt Đợt 10 Endless) → `+30 Ngọc`
- **Tiếp Viện Trong Trận (Gem Support)**:
  - `+60 Vàng ngay` (`10 Ngọc`)
  - `Hồi +4 Mạng thành trì` (`15 Ngọc`)
  - `Đóng băng toàn bản đồ 5.5s` (`15 Ngọc`)

---

## 8. Hệ Thống Mỹ Thuật & Giao Diện (UI/UX Design System)

Thiết kế theo hướng **Gỗ Sồi Chạm & Giấy Da Trung Cổ** (chống giao diện SaaS/AI slop):
- **Bảng màu 5 tông chính**:
  - `--oak-deep: #24160e` & `--oak-frame: #3d2719` (Khung gỗ sồi & viền mực)
  - `--parchment: #efe3c6` (Bảng giấy da cho Menu, Bản đồ, Inspector, Thẻ ban phước)
  - `--brass: #d69624` / `--brass-bright: #f2c14e` (Đồng thau & Vàng)
  - `--crimson: #a82824` (Cờ đỏ thành trì — CTA chính & nút Bán/Mưa tên)
  - `--slate: #365c78` (Mái ngói xanh lam — nút phụ & kỹ năng Bão tuyết)
- **Typography**: `Playfair Display` (tiêu đề serif hỗ trợ đầy đủ dấu tiếng Việt) + `Nunito` (`tabular-nums` cho toàn bộ bộ đếm Vàng/Mạng/Đợt/Cooldown).
- **Sprite-first HUD**: Toàn bộ nút trên thanh dock dưới và Inspector hiển thị **sprite PNG tách nền thật** của công trình và VFX, không dùng emoji làm icon chính.
- **Màn hình mở đầu**: Mở thẳng lên chiến trường WebGL sống động phía sau phù điêu giấy da.

---

## 9. Kiến Trúc Kỹ Thuật (Dual-Target: HTML5 WebGL & Unity 7)

### 9.1 Phiên bản HTML5 WebGL (`web-game/`)
- **Kiến trúc render 3 lớp**:
  1. `#bg-canvas`: Vẽ sẵn 1 lần/màn (địa hình biome, đường bo góc mượt, cây/đá/hoa) → `0` chi phí CPU mỗi frame.
  2. `#gl-canvas` (`webgl.js`, `alpha: true`): Engine **WebGL2 / WebGL1** vẽ toàn bộ 75+ sprite PNG tách nền có Y-sorting, xoay góc đạn, lật hướng nhân vật, nhuộm màu hiệu ứng.
  3. `#overlay-canvas`: Tia sét xích, vòng tầm bắn, vòng choáng/nguyền, thanh máu, hạt vỡ & chữ nổi.
- **Âm thanh (`audio.js`)**: Web Audio API tổng hợp trực tiếp (bắn, nổ, combo, gầm Boss, thắng/thua — không phụ thuộc file mp3).
- **Lưu dữ liệu**: `localStorage` (`TD_WEBGL_SAVE_V2`).

### 9.2 Phiên bản Unity 7 (`unity-project/Assets/`)
- **Render Pipeline**: **URP 2D (`com.unity.render-pipelines.universal 17.7.0`)** + `Global Light 2D`.
- **Scripts (`Assets/Scripts/`)**:
  - `Data/`: `TowerData` (7 loại + `TowerBranchOption`), `EnemyData` (10 loại + moveset flags).
  - `Core/`: `EconomyManager`, `LevelManager`, `WaveSpawner`, `SaveManager` (`PlayerPrefs` trên WebGL / `save.json` trên Mobile), `AudioManager`, `MonetizationManager`, `PerkManager`, `ActiveSkillManager`, `QuestManager`, `TowerSelector`, `ObjectPool`.
  - `Gameplay/`: `TowerController`, `EnemyController`, `Projectile`, `BuildSlot`, `PaladinUnit`, `GoldMineTower`, `RoadTrap`, `ShovelTool`.
  - `UI/`: `UIManager`.
- **Editor Automation (`Assets/Editor/`)**: `FullAssetAndAnimationBuilder.cs`, `URP2DSetup.cs`, `WebGLBuilder.cs`.

---

## 10. Tiêu Chí Nghiệm Thu (QA Acceptance Criteria)

- [ ] Toàn bộ 7 công trình + 12 nhánh tiến hóa Cấp 3 hoạt động đúng chỉ số, đổi ưu tiên mục tiêu mượt.
- [ ] Doanh Trại Hiệp Sĩ chặn & dọn sạch 100% quái (bao gồm con cuối cùng), không kẹt tầm, không crash khi quái chết.
- [ ] Vật phẩm Xẻng (`60g`) đào được ô đất mới tại vùng hợp lệ, từ chối vùng trùng đường/ô cũ, đặt tháp ngay sau khi đào.
- [ ] 7 moveset quái + 3 pha Boss Rồng Chúa + thanh máu Boss phía trên hoạt động chính xác, không lỗi Console.
- [ ] Lưu & tải tiến trình (sao, màn mở, Ngọc, tháp đã mở khóa, nhiệm vụ, kỷ lục Endless) giữ nguyên sau khi tải lại trang / khởi động lại app.
- [ ] Giao diện tiếng Việt chuẩn font (`Playfair Display` + `Nunito`), không vỡ dấu, 60 FPS ổn định trên trình duyệt & thiết bị di động tầm trung.
