# GDD — Bản Đồ, 4 Quần Xã, Đồ Họa WebGL2 & Giao Diện Gỗ Sồi — Giấy Da (`map-biome-ux-system`)

## 1. Overview
Tài liệu này quy định không gian chiến trường `1440×810`, **4 quần xã sinh học (Biomes)**, thuật toán vẽ đường đá cuội bo góc mượt, quy tắc đặt cây/đá không che đường, kiến trúc render **3 lớp tăng tốc phần cứng WebGL2** (bản Web) / **URP 2D** (bản Unity 7) và hệ thống thiết kế UI trung cổ (chống giao diện SaaS/AI slop).

## 2. Player Fantasy
Ngay khi mở game, người chơi bước thẳng vào một **bàn sa bàn trung cổ rực nắng**: đồng cỏ xanh mượt, con đường đá cuội uốn lượn mềm mại dẫn tới cổng thành trì, những tấm bảng gỗ sồi chạm và cuộn giấy da ấm áp cầm tay chắc chắn — đọc hiểu toàn bộ chiến trường chỉ trong dưới 5 giây.

## 3. Detailed Rules

### 3.1 Không Gian Chiến Trường & 4 Quần Xã (Biomes)
- **Hệ tọa độ chuẩn**: `WORLD_W = 1440`, `WORLD_H = 810` (`16:9` letterbox tự co giãn sạch trên mọi màn hình desktop và di động).
- **4 Quần Xã (`MAP_LAYOUTS`)** — mỗi bản đồ có **`9` ô xây dựng đặt sẵn** (gồm ô Thường, ô Gió `+20%` tốc bắn, ô Đá Cổ `+25%` tầm bắn):
  1. **Thung Lũng Xanh (`meadow`)**: Nền xanh nắng (`#7cc942 → #4c8e27`), cây sồi 3 tán, đá rêu, hoa vàng/hồng, đường cát vàng viền nâu đất.
  2. **Hoang Mạc Đá Đỏ (`desert`)**: Nền cát đất nung (`#e0b36a → #b67d3b`), xương rồng saguaro, đá sa thạch đỏ, bụi gai.
  3. **Rừng Sương Băng (`frost`)**: Nền lãnh nguyên băng (`#72a8b8 → #3f6878`), thông phủ tuyết, đá xanh xám, tinh thể băng lấp lánh.
  4. **Pháo Đài Núi Lửa (`volcanic`)**: Nền bazan tối (`#4f4348 → #261e21`), mũi đá hắc diện thạch, khe dung nham cam rực, đường đá tro.

### 3.2 Thuật Toán Đường Bo Góc & Quy Tắc Đặt Vật Thể Trang Trí
- **Đường đá cuội bo góc**: Nối từng đoạn waypoint bằng đường cong `quadraticCurveTo` bán kính `48px`, vẽ 4 lớp chồng nhau (bóng đất `84px` → viền lề `74px` → mặt đường `62px` → dải sáng giữa `34px`) và rải sỏi tròn dọc mẫu đường (`roadSamples` cách nhau `22px`) → **0 đường nối ô vuông**.
- **Đặt cây/đá thủ tục (Procedural Props)**: Sử dụng RNG cố định theo `mapIndex` để mỗi màn có cảnh quan nhất quán; tối đa `44` vật thể, Y-sort theo trục `y`, đảm bảo khoảng cách an toàn:
  - Ngoài vùng HUD trên/dưới (`78 < y < 714`, `42 < x < 1380`).
  - Cách tâm đường `≥ r + 44px`.
  - Cách tâm mọi ô xây dựng `≥ r + 56px`.
  - Cách cổng Thành Trì `≥ 135px`.

### 3.3 Kiến Trúc Render 3 Lớp (Web) & URP 2D (Unity 7)
1. **Lớp 0 (`#bg-canvas`)**: Vẽ sẵn địa hình biome, đường bo góc và toàn bộ cây/đá **1 lần duy nhất** khi vào màn (chỉ vẽ thêm mảng đất tròn `52px` khi người chơi dùng Xẻng đào ô mới) → chi phí CPU/frame = `0`.
2. **Lớp 1 (`#gl-canvas` — WebGL2 `alpha: true`)**: Render toàn bộ `75+` sprite PNG tách nền trong suốt (`Towers`, `Defenders 4×4`, `EnemyAnims`, `VFX 8×4`, `Castle`, `BuildSlots`) được Y-sort mỗi frame.
3. **Lớp 2 (`#overlay-canvas`)**: Vẽ tia Sét Xích gãy khúc, vòng tầm bắn đứt đoạn, vòng Choáng/Nguyền, vòng Khiên bạc, thanh HP Quái & Hiệp Sĩ, hạt nổ và chữ sát thương/vàng nổi.

### 3.4 Hệ Thống Thiết Kế UI (Oak & Parchment Design System)
- **Bảng màu cố định (5 tông chính)**:
  - Gỗ sồi: `--oak-deep: #24160e`, `--oak-frame: #3d2719`, `--oak-light: #5c3c26`
  - Giấy da: `--parchment: #efe3c6`, `--parchment-edge: #d8c398`, mực `--ink: #2b1d12`
  - Đồng thau: `--brass: #d69624`, `--brass-bright: #f2c14e`
  - Cờ đỏ thành trì: `--crimson: #a82824`
  - Mái ngói xanh lam: `--slate: #365c78`
- **Typography**:
  - Tiêu đề: **`Playfair Display`** (serif cổ điển, hỗ trợ 100% dấu tiếng Việt sắc nét, không dùng `Cinzel` bị tách dấu).
  - UI & Số liệu: **`Nunito`** với `font-variant-numeric: tabular-nums` cho toàn bộ đồng hồ/vàng/mạng/cooldown.
- **Nguyên tắc chống AI Slop**:
  - Không dùng nền tối SaaS/gradient tím hay thẻ marketing giới thiệu tính năng.
  - Màn hình tiêu đề mở thẳng lên chiến trường WebGL đang hoạt động phía sau phù điêu giấy da.
  - Toàn bộ nút trên thanh dock (7 công trình + Bẫy + Xẻng) và Inspector dùng **ảnh sprite PNG thật** hoặc SVG thủ công, không dùng emoji.

## 4. Formulas

- **Chuyển đổi tọa độ chuột/chạm sang tọa độ thế giới (`1440×810`)**:
  $$x_w = \frac{x_{\text{client}} - \text{rect.left}}{\text{rect.width}} \times 1440, \qquad y_w = \frac{y_{\text{client}} - \text{rect.top}}{\text{rect.height}} \times 810$$
- **Rung màn hình (Screen Shake)**:
  $$\Delta x, \Delta y \in [-\text{amp}, +\text{amp}] \quad \text{khi } t_{\text{shake}} > 0$$
  Áp dụng đồng bộ CSS `transform: translate()` lên cả 3 lớp canvas để không lệch khớp hình ảnh và vùng bấm.

## 5. Edge Cases
1. **Trình duyệt không bật WebGL**: `WebGLSpriteRenderer` tự động fallback sang `Canvas 2D` trong suốt mà không vỡ giao diện hay lỗi JS.
2. **Đứt kết nối mạng (không tải được Google Fonts)**: Fallback sang `Georgia, serif` và `'Trebuchet MS', sans-serif` vẫn giữ đúng hệ tiếng Việt và độ đọc rõ.
3. **Màn hình nhỏ hơn 780px (điện thoại)**: Ẩn bảng tên màn ở giữa thanh HUD trên để giữ đủ chỗ cho bộ đếm tài nguyên và nút điều khiển `≥ 48dp`.
4. **Hiệu ứng chữ/thanh máu Boss không đè lên Inspector**: Thanh máu Boss đặt giữa trên (`top: 62px`), Inspector đặt sát mép phải (`right: 14px, top: 66px`), không chồng lấn ở khung `16:9`.

## 6. Dependencies
- `tower-evolution-system.md` (sprite tháp, Inspector nâng cấp/rẽ nhánh, vòng kiểm tra Xẻng).
- `enemy-boss-moveset-system.md` (Thanh máu Boss, vòng Khiên/Nguyền/Choáng).

## 7. Tuning Knobs
- `WORLD_W = 1440`, `WORLD_H = 810`, `ROAD_CORNER_RADIUS = 48`, `ROAD_WIDTH = 62`.
- `MAX_PROPS_PER_MAP = 44`, `ROAD_SAMPLE_STEP = 22`.

## 8. Acceptance Criteria
- [ ] Cả 4 quần xã hiển thị khác biệt rõ rệt về bảng màu, cây/đá và mặt đường; 0 đường nối ô vuông trên đường đi.
- [ ] Mọi chữ tiếng Việt (`Thủ Thành Huyền Thoại`, `Màn 1: Khởi Đầu`, `Bản đồ chiến dịch`, `Chọn ban phước chiến trận`) hiển thị đúng dấu, không tràn khung.
- [ ] Đạt 60 FPS ổn định trên trình duyệt WebGL2 với 0 lỗi Console.
