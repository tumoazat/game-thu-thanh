# Thủ Thành Huyền Thoại (Legendary Tower Defense)

> **Chơi trực tiếp trên web (Vercel):** https://game-thu-thanh.vercel.app/

Tựa game **Thủ Thành 2D chiến thuật chiều sâu cao** lấy bối cảnh Trung cổ giả tưởng, được phát triển song song trên hai nền tảng:

- **HTML5 WebGL2 (`web-game/`)**: Chạy trực tiếp trên trình duyệt, không phụ thuộc thư viện ngoài, renderer 3 lớp (`Canvas 2D Background` + `WebGL2 Sprite Batch` + `Canvas 2D Overlay`) kết hợp Web Audio synthesizer.
- **Unity 7 URP 2D (`unity-project/` & `src/`)**: Đồng bộ đầy đủ hệ thống tháp, tiến hóa nhánh, kỹ năng quái, Boss 3 pha, Xẻng đào đất, Bẫy đường và Editor Automation cho build WebGL.

![Gameplay Thủ Thành Huyền Thoại](preview/gameplay.png)

---

## Mục lục

1. [Điểm nổi bật gameplay](#điểm-nổi-bật-gameplay)
2. [Hệ thống Tháp & Tiến hóa nhánh (7 tháp · 12 nhánh Lv.3)](#hệ-thống-tháp--tiến-hóa-nhánh)
3. [Hệ thống Quái vật, Moveset & Boss Rồng Chúa](#hệ-thống-quái-vật-moveset--boss-rồng-chúa)
4. [Công cụ chiến thuật, Phép chủ động & Ban phước](#công-cụ-chiến-thuật-phép-chủ-động--ban-phước)
5. [Kiến trúc & Cấu trúc mã nguồn](#kiến-trúc--cấu-trúc-mã-nguồn)
6. [Hướng dẫn chạy nhanh](#hướng-dẫn-chạy-nhanh)
7. [Lưu ý về Asset hình ảnh](#lưu-ý-về-asset-hình-ảnh)
8. [Tài liệu thiết kế (GDD)](#tài-liệu-thiết-kế-gdd)

---

## Điểm nổi bật gameplay

- **Bản đồ 1440×810 mở rộng với 4 quần xã (Biomes)**: Đồng Cỏ, Sa Mạc, Vùng Tuyết và Núi Lửa, đi kèm đường bo góc mượt, cảnh quan cây/đá và các **ô địa hình chiến thuật** (`+25% Tầm bắn` cao địa, `+20% Tốc bắn` mạch năng lượng).
- **10 màn Chiến dịch (Campaign) + Chế độ Vô Tận (Endless)**: Tự động lưu tiến độ, số sao, kim cương, nâng cấp vĩnh viễn và nhiệm vụ ngày bằng `localStorage` (Web) / `PlayerPrefs` (Unity).
- **Phản ứng nguyên tố (Elemental Combos)**:
  - **Shatter (Băng + Pháo)**: Gây sát thương nổ vỡ chí mạng lên mục tiêu đang bị làm chậm/đóng băng.
  - **Plague Detonation (Độc + Sét / Pháo)**: Kích nổ lan độc diện rộng khi mục tiêu dính độc bị giáng đòn mạnh.
- **Kinh tế & Nhịp độ chiến thuật**: Hỗ trợ gọi đợt sớm (`+15g`), tăng tốc `1x / 2x`, hoàn trả vàng khi bán tháp, chọn chế độ ưu tiên mục tiêu (`Đầu đàn / Mạnh nhất / Yếu nhất / Gần nhất`).

---

## Hệ thống Tháp & Tiến hóa nhánh

Mỗi tháp nâng cấp từ **Lv.1 → Lv.2** và phân nhánh chuyên hóa tại **Lv.3** (mỗi loại 2 nhánh chiến thuật):

| Tháp | Giá | Vai trò | Nhánh tiến hóa Lv.3 |
| --- | ---: | --- | --- |
| **Cung Thủ** (`archer`) | 50g | Sát thương đơn mục tiêu tốc độ cao, đánh được quái bay | **Bắn Tỉa** (tầm siêu xa + chí mạng) / **Xạ Thủ Liên Thanh** (bắn đa mũi tên) |
| **Pháo Đài** (`cannon`) | 100g | Sát thương lan AoE, xuyên giáp, kích nổ Shatter | **Cối Khổng Lồ** (vụ nổ lớn) / **Pháo Chùm** (tách mảnh bom thứ cấp) |
| **Tháp Băng** (`ice`) | 75g | Làm chậm diện rộng, khống chế tốc độ đoàn quái | **Băng Giá Vĩnh Cửu** (đóng băng cứng) / **Bão Tuyết** (AoE rộng + giảm giáp) |
| **Tháp Độc** (`poison`) | 90g | Sát thương theo thời gian (DoT), ăn mòn giáp | **Dịch Hạch** (lan độc khi quái chết) / **Axit Ăn Mòn** (phá giáp mạnh) |
| **Tháp Sét** (`lightning`) | 115g *(mở bằng Ngọc)* | Giật sét chuỗi (Chain Lightning), khắc tinh quái bay & bầy đàn | **Lôi Đình** (nhảy nhiều mục tiêu) / **Tụ Điện** (dồn sát thương đơn cực đại) |
| **Hiệp Sĩ** (`paladin`) | 110g *(mở bằng Ngọc)* | Triệu hồi 2 cận vệ chặn đường, giữ chân quái cho tháp AoE | **Thánh Kỵ Sĩ** (hồi máu + giáp dày) / **Chiến Binh Cuồng Nộ** (đánh lan cận chiến) |
| **Mỏ Vàng** (`goldmine`) | 80g | Tạo vàng thụ động giữa trận & sau mỗi đợt | **Ngân Hàng Hoàng Gia** (lãi kép theo đợt) / **Lò Đúc Ngọc** (tăng vàng + thưởng Kim cương) |

---

## Hệ thống Quái vật, Moveset & Boss Rồng Chúa

- **10 chủng loại quái**: Yêu Tinh (Goblin), Quỷ Lửa bay (Imp), Kỵ Sĩ Giáp Nặng (Knight), Pháp Sư Hồi Máu (Healer), Sói Hoang (Wolf), Pháp Sư Dịch Chuyển (Blink Mage), Ma Sương (Wraith), Kỵ Binh Đột Kích (Charger), Chiến Binh Khiên (Shieldbearer) và **Boss Rồng Chúa**.
- **7 Moveset chủ động khắc chế đội hình thủ**:
  1. **Dash / Charge**: Tăng tốc đột ngột vượt vùng hỏa lực.
  2. **Blink**: Dịch chuyển ngắn qua bẫy hoặc chốt chặn.
  3. **Shield / Armor**: Giảm sát thương vật lý, buộc người chơi phối hợp Độc / Sét / Pháo.
  4. **Heal Aura**: Hồi máu theo chu kỳ cho đồng minh xung quanh.
  5. **Haste Aura**: Tăng tốc độ di chuyển cho nhóm quái đi cùng.
  6. **Flying**: Bay bỏ qua Hiệp sĩ chặn đường và Bẫy gai dưới mặt đất.
  7. **Tower Stun / Roar**: Vô hiệu hóa tạm thời tháp thủ gần nhất.
- **Boss Rồng Chúa (3 Pha + Thanh máu Boss lớn phía trên)**:
  - **Pha 1 (100%–50% HP)**: Tiến công ổn định với giáp cao và kháng khống chế một phần.
  - **Pha 2 (≤50% HP)**: **Rồng Gầm** — triệu hồi tiểu quái tiếp viện và làm choáng tháp gần nhất trong 2 giây.
  - **Pha 3 (≤25% HP)**: Cuồng nộ tăng tốc độ di chuyển và tần suất tung chiêu cuối.

---

## Công cụ chiến thuật, Phép chủ động & Ban phước

- **Xẻng Đào Đất (`60g`)**: Cho phép người chơi tự do đào thêm ô xây tháp mới trên địa hình trống hợp lệ (tránh đường đi, cây/đá và ô có sẵn) để mở rộng chiến thuật.
- **Bẫy Gai Đường (`35g`)**: Đặt trực tiếp lên mặt đường, gây sát thương & làm chậm quái bộ binh đi qua.
- **2 Phép Chủ Động** (có thời gian hồi chiêu):
  - **Mưa Tên**: Dội mưa tên diện rộng tại điểm chỉ định.
  - **Bão Tuyết**: Đóng băng & làm chậm toàn bộ quái trên bản đồ.
- **Tiếp Viện (Reinforcement)**: Gọi nhanh lính dự bị chặn đường khẩn cấp.
- **6 Ban Phước Roguelike (Perk Draft)**: Sau các mốc đợt quan trọng, chọn 1 trong 3 thẻ tăng sức mạnh cho trận đấu hiện tại (tăng tốc bắn, mở rộng bán kính nổ, viện trợ vàng, cường hóa chí mạng, giảm hồi chiêu kỹ năng...).

---

## Kiến trúc & Cấu trúc mã nguồn

```text
gamethuthanh/
├── preview/
│   └── gameplay.png                 # Ảnh chụp gameplay hiển thị trên README
├── web-game/                        # Phiên bản HTML5 WebGL2 chạy trực tiếp trên trình duyệt
│   ├── index.html                   # Khung giao diện HUD, màn hình tiêu đề, chọn màn & modal
│   ├── css/style.css                # Giao diện gỗ sồi - giấy da cổ điển, font Playfair Display & Nunito
│   ├── js/
│   │   ├── data.js                  # Cấu hình 7 tháp, 12 nhánh Lv.3, 10 quái, 10 màn, perks & quests
│   │   ├── audio.js                 # Web Audio API procedural sound effects
│   │   ├── webgl.js                 # WebGL2 2D sprite batch renderer + fallback
│   │   ├── engine.js                # Vòng lặp game, AI tháp/quái, movesets, boss, xẻng & va chạm
│   │   └── main.js                  # Điều khiển UI, input chuột/cảm ứng, lưu trữ & điều hướng màn
│   └── serve.ps1                    # HTTP server nội bộ siêu nhẹ bằng PowerShell
├── unity-project/                   # Phiên bản Unity 7 (7000.0.0a23) URP 2D (chỉ mã nguồn & cấu hình)
│   ├── Assets/Scripts/              # Core, Data, Gameplay (Tower, Enemy, Boss, Paladin, Shovel, Trap), UI
│   ├── Assets/Editor/               # Công cụ tự động dựng Scene, URP 2D, cắt Sprite & build WebGL
│   ├── Assets/Data/                 # Dữ liệu màn chơi JSON
│   ├── Assets/Scenes/               # Scene Level_1
│   ├── Assets/Settings/             # Cấu hình URP 2D Renderer
│   ├── Packages/                    # manifest.json & packages-lock.json
│   └── ProjectSettings/             # Cấu hình dự án Unity
├── src/                             # Kiến trúc C# cốt lõi & dữ liệu màn chơi gốc
│   ├── Data/levels.json
│   └── Scripts/
└── design/                          # Bộ tài liệu thiết kế game (GDD) dạng mô-đun
    ├── GDD.md
    ├── architecture.md
    └── gdd/
```

---

## Hướng dẫn chạy nhanh

### 1. Chơi trực tiếp trên trình duyệt (Vercel)

Không cần cài đặt, mở trực tiếp trên trình duyệt máy tính hoặc di động:

- **Link chơi live:** [https://game-thu-thanh.vercel.app/](https://game-thu-thanh.vercel.app/)
- Game tự động nạp tài nguyên qua thanh tải nhẹ (chạy song song, có giới hạn timeout chống kẹt) và tự chuyển sang chế độ đồ họa dự phòng nếu thiếu ảnh sprite.

### 2. Chạy local trên máy (`web-game/`)

Dùng bất kỳ HTTP server tĩnh nào (trình duyệt hiện đại hỗ trợ ES Modules & WebGL2):

**Cách A — PowerShell (Windows, không cần cài thêm):**
```powershell
powershell -ExecutionPolicy Bypass -File .\web-game\serve.ps1
```
Mở trình duyệt tại `http://localhost:8080/`

**Cách B — Python 3 hoặc Node.js:**
```bash
# Python 3
cd web-game && python -m http.server 8080

# hoặc Node.js
npx serve web-game -l 8080
```

**Thao tác & phím tắt trong trận:**
- **Xây tháp:** Chọn tháp ở thanh công cụ phía dưới → click vào ô đá trống (ưu tiên ô `+25% Tầm bắn` hoặc `+20% Tốc bắn`).
- **Nâng cấp / Bán / Đổi mục tiêu:** Click vào tháp đã xây để nâng Lv.2 → chọn 1 trong 2 nhánh Lv.3, đổi chế độ nhắm (`Đầu đàn / Mạnh nhất / Yếu nhất / Gần nhất`) hoặc bán hoàn vàng.
- **Xẻng (`60g`):** Chọn **Xẻng** → click vào vùng cỏ trống hợp lệ để tự đào thêm ô xây tháp mới.
- **Bẫy gai (`35g`):** Chọn **Bẫy gai** → click trực tiếp lên mặt đường đi của quái.
- **Phép & Nhịp độ:** Dùng **Mưa tên**, **Bão tuyết**, **Tiếp viện**, nút **Gọi đợt (+15g)**, tốc độ **1x/2x** và phím `Space` để tạm dừng.

### 3. Mở & build phiên bản Unity 7 (`unity-project/`)

1. Cài **Unity 7 (`7000.0.0a23`)** kèm module **WebGL Build Support**.
2. Mở thư mục `unity-project/` bằng Unity Hub hoặc Unity CLI.
3. Nạp bộ asset sprite vào `unity-project/Assets/Sprites/` (xem mục [Lưu ý về Asset hình ảnh](#lưu-ý-về-asset-hình-ảnh)).
4. Trong Unity Editor, mở menu `TowerDefense` để chạy các script tự động hóa:
   - Cấu hình URP 2D & ánh sáng (`URP2DSetup.cs`)
   - Cắt sprite sheet, dựng Animation Clip, Prefab & Scene (`FullAssetAndAnimationBuilder.cs`)
   - Build bản phát hành HTML5 WebGL (`WebGLBuilder.cs`)

---

## Lưu ý về Asset hình ảnh

Để giữ repository mã nguồn nhẹ và sạch, **toàn bộ file asset nhị phân của game** (sprite sheet nhân vật/tháp/quái/môi trường, chuỗi frame VFX đạn bay & vụ nổ, animation Unity) được chủ động loại trừ qua `.gitignore` và **không push lên Git**:

- `web-game/assets/`
- `unity-project/Assets/Sprites/` & `unity-project/Assets/Animations/`
- `src/Assets/`
- `projectile_vfx_animation_frames/`

Khi chạy bản `web-game/` chưa có thư mục `web-game/assets/`, engine vẫn hoạt động bình thường với lớp hình học/hiệu ứng dự phòng; để hiển thị đầy đủ đồ họa sprite như ảnh minh họa phía trên, hãy bổ sung bộ sprite vào đúng cấu trúc thư mục tương ứng.

---

## Tài liệu thiết kế (GDD)

Toàn bộ đặc tả cân bằng, tiến hóa tháp, công thức sát thương/phản ứng nguyên tố, moveset quái & kinh tế từng đợt được lưu trong thư mục `design/`:

- [`design/GDD.md`](design/GDD.md) — Tài liệu thiết kế tổng quan
- [`design/architecture.md`](design/architecture.md) — Kiến trúc kỹ thuật
- [`design/gdd/systems-index.md`](design/gdd/systems-index.md) — Chỉ mục hệ thống
- [`design/gdd/tower-evolution-system.md`](design/gdd/tower-evolution-system.md) — Hệ thống 7 tháp & 12 nhánh tiến hóa Lv.3
- [`design/gdd/combat-synergy-system.md`](design/gdd/combat-synergy-system.md) — Công thức chiến đấu & phản ứng nguyên tố
- [`design/gdd/enemy-boss-moveset-system.md`](design/gdd/enemy-boss-moveset-system.md) — 10 chủng quái, 7 moveset & Boss 3 pha
- [`design/gdd/wave-economy-progression.md`](design/gdd/wave-economy-progression.md) — Kinh tế từng đợt, sao, kim cương & chế độ Vô tận
- [`design/gdd/map-biome-ux-system.md`](design/gdd/map-biome-ux-system.md) — 4 quần xã, bản đồ 1440×810, Xẻng & UX/HUD
