# GDD — Hệ Thống 10 Loại Quái, 7 Moveset & Boss Rồng Chúa (`enemy-boss-moveset-system`)

## 1. Overview
Hệ thống Quái vật thiết kế **10 chủng loại quái** đi kèm **7 moveset chủ động** và **Boss Rồng Chúa 3 pha**. Mỗi loại quái đóng một vai trò khắc chế rõ ràng buộc người chơi phải phối hợp Vật lý + Phép + Làm chậm + AoE + Chặn đường thay vì spam một loại tháp duy nhất.

## 2. Player Fantasy
Quái vật có cá tính và mối đe dọa rõ ràng: Tiểu Quỷ lướt qua khe hở khi sắp chết, Hiệp Sĩ dựng khiên bạc chặn tên, Pháp Sư Nguyền làm chậm tháp chủ lực, Bóng Ma tốc biến vượt hàng rào đầu, và **Rồng Chúa** xuất hiện với thanh máu lớn phía trên cùng tiếng gầm làm rung chuyển chiến trường.

## 3. Detailed Rules

### 3.1 Bảng Chỉ Số 10 Loại Quái (Giá trị Cân Bằng Sau Playtest)
| ID | Tên | HP | Tốc | Vàng | Trừ Mạng | Giáp VL | Kháng Phép | Moveset Chính |
|---|---|---:|---:|---:|---:|---:|---:|---|
| `normal` | Goblin | 78 | 98 | 6g | 1 | 0% | 0% | Đi theo đàn đông |
| `fast` | Tiểu Quỷ | 58 | 168 | 7g | 1 | 0% | 0% | **Lướt** (`<60%` HP → `+120%` tốc `1.0s`) |
| `armored` | Hiệp Sĩ Thép | 195 | 72 | 15g | 1 | 35% | 0% | **Dựng Khiên** (mỗi `5.5s` → giáp `75%` trong `2.0s`) |
| `heal` | Pháp Sư Hồi Máu | 165 | 86 | 13g | 1 | 0% | 25% | **Hồi Máu + Giải Độc** (`+36` HP/2s, xóa Slow & Poison) |
| `stealth` | Bóng Ma Tàng Hình | 105 | 142 | 11g | 2 | 0% | 0% | **Tàng Hình + Tốc Biến** (`<70%` HP nhảy `+95px`) |
| `splitter` | Quái Tách Đôi | 160 | 92 | 12g | 2 | 15% | 0% | **Tách Đôi** (chết sinh `2` Tiểu Quỷ 72% HP) |
| `shaman` | Pháp Sư Nguyền | 190 | 94 | 15g | 2 | 0% | 35% | **Tăng Tốc + Nguyền Tháp** (`+50%` tốc đồng minh; tháp `-50%` tốc `3s`) |
| `golem` | Người Đá Khổng Lồ | 360 | 54 | 24g | 2 | 40% | 0% | **Dậm Đất + Tách Đôi** (chết choáng tháp `1.5s`, `45` dmg Hiệp sĩ, tách `2` Goblin) |
| `phantom` | Kỵ Sĩ Bóng Tối | 145 | 148 | 18g | 2 | 10% | 15% | **Tàng Hình + Tốc Biến** tốc độ cao |
| `boss` | Rồng Chúa | 1200 | 52 | 130g | 5 | 20% | 0% | **3 Pha + Khạc Lửa** (xem mục 3.3) |

### 3.2 Chi Tiết 7 Moveset & Cách Khắc Chế (Counter-Play Matrix)
1. **Lướt (`canDash`) — Tiểu Quỷ**: Khi dính đòn làm `HP ≤ 60%` lần đầu, tăng tốc `×2.2` trong `1.0s`, tung hạt lửa + chữ `LƯỚT!`.
   - *Khắc chế*: Tháp Băng / Bẫy Gai / Hiệp Sĩ chặn đường.
2. **Dựng Khiên (`canShield`) — Hiệp Sĩ Thép**: Chu kỳ `5.5s` dựng vòng khiên bạc trong `2.0s`, nâng giáp vật lý lên `75%` (chỉ bị khóa khi đang bị `Đóng Băng`).
   - *Khắc chế*: Tháp Độc (`Axit Phá Giáp`), Tháp Sét (xuyên giáp vật lý), Tháp Băng `Đóng Băng`.
3. **Hồi Máu + Giải Độc (`canCleanse`) — Pháp Sư Hồi Máu**: Chu kỳ `2.0s` hồi `36` HP trong `185px` và xóa sạch `Slow` + `Poison` của đồng minh.
   - *Khắc chế*: Chỉnh Cung Thủ sang ưu tiên `Máu thấp nhất` hoặc dùng `Bắn Tỉa` kết liễu sớm.
4. **Nguyền Tháp (`canHex`) — Pháp Sư Nguyền**: Chu kỳ `6.5s` nguyền tháp bắn gần nhất trong `290px`, giảm `50%` tốc bắn trong `3.0s` (hiện vòng tím `NGUYỀN`).
   - *Khắc chế*: Phân tán tháp chủ lực, dùng Cung Thủ / Sát thương vật lý vì Shaman kháng phép `35%`.
5. **Tàng Hình + Tốc Biến (`isStealth`, `canBlink`) — Bóng Ma & Kỵ Sĩ Bóng Tối**: Mờ `34%` alpha; tháp Vật lý không thể ngắm trừ khi bị lộ hình bởi Tháp Băng / Độc / Sét / Bão Tuyết. Khi `HP ≤ 70%`, tốc biến nhảy dọc đường `+95px` và tự thoát trạng thái bị chặn (`blockedBy = null`).
   - *Khắc chế*: Đặt Tháp Băng/Độc ở đầu và giữa bản đồ, giữ kỹ năng `Bão Tuyết`.
6. **Dậm Đất (`canSlam`) — Người Đá**: Khi chết, tung sóng xung kích gây `45` sát thương lên Hiệp Sĩ trong `95px`, làm **choáng tháp gần nhất `1.5s`** trong `220px` và tách `2` Goblin.
   - *Khắc chế*: Dùng Pháo Đài / Sét dọn Goblin con, không gom hết tháp sát một khúc cua.
7. **Boss Rồng Chúa 3 Pha (`boss`)**:
   - **Khởi xuất**: Rung màn hình (`amp=7`), tiếng gầm, hiện **Thanh Máu Boss** lớn phía trên màn hình có vạch mốc Cuồng Nộ.
   - **Pha 1 (`HP ≤ 75%`)**: Gầm tăng tốc toàn bộ quái trên bản đồ trong `3.0s`, triệu hồi `1 Hiệp Sĩ Thép` + `1 Tiểu Quỷ` ngay tại vị trí Boss.
   - **Pha 2 (`HP ≤ 45%` — Cuồng Nộ)**: Đổi tên thanh máu thành `Rồng Chúa (Cuồng Nộ!)`, nổ AoE lớn, triệu hồi `3 Tiểu Quỷ` và làm **choáng tháp gần nhất `2.5s`** (tầm `360px`).
   - **Chiêu định kỳ (`Khạc Lửa`)**: Mỗi `6.8s` (rút xuống `5.2s` khi Cuồng Nộ), choáng tháp gần nhất `2.2s` và thiêu đốt `55` sát thương lên mọi Hiệp Sĩ trong `130px`.

## 4. Formulas

- **Hệ số tăng máu theo Đợt $W$**:
  $$\text{MaxHP}(W) = \text{BaseHP} \times (1 + r \times (W - 1)) \times \text{SplitScale}$$
  - Quái thường/Elite: $r = 0.26$ (Đợt 1: `×1.00`, Đợt 3: `×1.52`, Đợt 5: `×2.04`, Đợt 10 Endless: `×3.34`).
  - Boss Rồng Chúa: $r = 0.20$ (Đợt 5: `×1.80` → `2,160 HP`).
  - Quái con sinh ra từ `Tách Đôi`: $\text{SplitScale} = 0.72$.
- **Quãng đường Tốc Biến (`Blink`)**:
  $$\text{Step} = \min(95, \max(0, \text{DistToNextWaypoint} - 12))$$
  *(Không bao giờ nhảy xuyên qua góc cua hoặc nhảy ra ngoài đường đi).*

## 5. Edge Cases
1. **Boss chết khi đang có 2 Boss (Màn 9, 10, Endless Wave 10+)**: `getActiveBoss()` tự động chuyển Thanh Máu Boss phía trên sang con Boss còn sống tiếp theo; chỉ ẩn thanh máu khi không còn Boss nào sống.
2. **Tách Đôi gần Thành Trì**: Quái con kế thừa đúng `wpIndex` hiện tại của quái mẹ, cách lệch `±16px`, không quay lại `WP_0`.
3. **Bóng Ma Tốc Biến lúc đang bị Hiệp Sĩ chặn**: Bắt buộc giải phóng `e.blockedBy.target = null; e.blockedBy = null` để Hiệp Sĩ không bị kẹt mục tiêu cũ.
4. **Đóng Băng lên Boss**: Boss miễn nhiễm `Freeze` và `Stun` để tránh chiến thuật khóa chết Boss vĩnh viễn; vẫn chịu `Slow` bình thường.

## 6. Dependencies
- `combat-synergy-system.md` (nhận sát thương, hiệu ứng và phản hồi combo).
- `tower-evolution-system.md` (gây `Stun`/`Hex` lên tháp, giao chiến với `PaladinUnit`).
- `wave-economy-progression.md` (cộng vàng thưởng khi chết, trừ mạng khi tới đích).

## 7. Tuning Knobs
- `WAVE_HP_RATE_NORMAL = 0.26`, `WAVE_HP_RATE_BOSS = 0.20`.
- `SHIELD_ARMOR = 0.75`, `SHIELD_DUR = 2.0s`, `SHIELD_CD = 5.5s`.
- `HEX_PENALTY = 0.50`, `HEX_DUR = 3.0s`, `HEX_CD = 6.5s`.
- `BOSS_PHASE1_HP = 0.75`, `BOSS_ENRAGE_HP = 0.45`, `BOSS_STUN_DUR = 2.5s`.

## 8. Acceptance Criteria
- [ ] Tất cả 7 moveset kích hoạt đúng điều kiện HP/thời gian, có tín hiệu hình ảnh rõ ràng (vòng khiên bạc, vòng nguyền tím, vòng choáng vàng, chữ nổi).
- [ ] Thanh Máu Boss hiển thị chính xác tỷ lệ HP và chuyển trạng thái `Cuồng Nộ` đúng mốc.
- [ ] Quái Tàng Hình không bị Cung Thủ/Pháo Đài ngắm bắn cho tới khi vào tầm Tháp Băng/Độc/Sét hoặc dính Bão Tuyết.
- [ ] Hiệp Sĩ Thép và Kỵ Sĩ Bóng Tối bị hạ hợp lý ở Màn 1–2 mà không gây tường chắn bất khả thi.
