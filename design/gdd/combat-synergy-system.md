# GDD — Hệ Thống Chiến Đấu, Cộng Hưởng Nguyên Tố & Thẻ Roguelike (`combat-synergy-system`)

## 1. Overview
Hệ thống Chiến Đấu quy định đường đi của sát thương (Vật lý vs Phép), tương tác giáp/kháng phép, **2 Cộng Hưởng Nguyên Tố** giữa các loại tháp, **2 Kỹ Năng Chủ Động** của người chơi và **6 Thẻ Ban Phước Roguelike** xuất hiện sau mỗi đợt quái.

## 2. Player Fantasy
Người chơi không chỉ đặt tháp và ngồi xem mà liên tục tạo ra các pha **combo bùng nổ**: làm chậm cả đàn quái bằng Băng rồi nã Pháo kích hoạt chữ nổi `VỠ BĂNG +50%!`, thả `Mưa Tên` cứu thành đúng giây cuối, và tùy biến build mỗi trận nhờ chọn 1 trong 3 thẻ Roguelike.

## 3. Detailed Rules

### 3.1 Đường Ống Tính Sát Thương (Damage Pipeline)
Mỗi lần sát thương đi qua đúng 5 bước tuần tự:
1. **Base & Upgrade**: Tính sát thương tháp theo cấp, nhánh Cấp 3 và hệ số Perk (`PerkDmgMult`).
2. **Critical Roll**: Nếu nhánh có `critChance` (Cung `Bắn Tỉa` 35% ×2.2, Hiệp Sĩ `Cuồng Chiến` 30% ×2.0), nhân hệ số chí mạng và tung hiệu ứng chữ nổi + hạt vàng.
3. **Elemental Synergy Multiplier**: Nếu là `Pháo Đài` đánh trúng quái đang bị `Slow` hoặc `Freeze`, nhân **`×1.50`** (*Vỡ Băng*) và cộng tiến độ nhiệm vụ `shatter`.
4. **Armor / Resistance Mitigation**:
   - **Vật lý (`physical`)**: Nếu quái đang bật `Dựng Khiên` (`shieldTimer > 0`), giáp cơ sở tăng lên `75%`; ngược lại lấy `physArmor`. Trừ đi lượng phá giáp `armorShred` (tối đa `35%` từ nhánh `Axit Phá Giáp`), kẹp không âm.
   - **Phép (`magical`)**: Giảm theo `magicArmor` của quái (Pháp Sư Nguyền `35%`, Kỵ Sĩ Bóng Tối `15%`, Pháp Sư Hồi Máu `25%`).
5. **Post-Hit Triggers**: Kích hoạt `Lướt` (Tiểu Quỷ `<60%` HP), `Tốc Biến` (Bóng Ma `<70%` HP), `Đóng Băng`, `Độc`, hoặc sự kiện chết (`Tách Đôi`, `Dịch Hạch`, `Dậm Đất`).

### 3.2 Hai Cộng Hưởng Nguyên Tố (Elemental Synergies)
| Combo | Điều kiện kích hoạt | Hiệu ứng | Ý nghĩa chiến thuật |
|---|---|---|---|
| **Vỡ Băng (`Shatter`)** | Đạn `Pháo Đài` trúng quái đang `Slow` hoặc `Freeze` | Sát thương phát nổ tăng **`+50%`**, tung hạt băng xanh + âm thanh combo | Đặt Tháp Băng đầu khúc cua, Pháo Đài ở giữa khúc cua |
| **Nổ Khí Độc (`Toxic Blast`)** | Mục tiêu chính của `Pháo Đài` đang dính `Poison` | Lan hiệu ứng Độc `7/s` (3.0s) ra toàn bộ quái trong bán kính nổ AoE | Chỉ cần 1 Tháp Độc đánh dấu đầu đàn, Pháo Đài nhân độc cho cả đàn |

### 3.3 Hiệu Ứng Trạng Thái (Status Effects)
- **Slow (Làm chậm)**: Giảm tốc độ di chuyển (`max` giữa các nguồn, không cộng dồn tuyến tính), phá tàng hình `2.5s`, nhuộm quái xanh dương.
- **Freeze / Stun (Đóng băng / Choáng)**: Tốc độ di chuyển = `0` (miễn nhiễm trên Boss để tránh stun-lock Boss).
- **Poison (Độc DoT)**: Gây sát thương phép liên tục theo `dt` (không kích hoạt hoạt ảnh giật `Hit` mỗi frame), phá tàng hình `3.0s`, nhuộm quái xanh lá.
- **Armor Shred (Phá Giáp)**: Giảm vĩnh viễn `35%` giáp vật lý của mục tiêu đến khi chết.
- **Plague Tag (Đánh dấu Dịch Hạch)**: Quái chết phát nổ lan độc `9/s` (3.5s) và tiếp tục truyền `Plague Tag` cho quái trong `110px`.
- **Haste (Tăng tốc)**: Tăng `+45%` tốc di chuyển (từ Pháp Sư Nguyền hoặc Boss gầm).
- **Tower Stun / Tower Hex**: Khóa bắn hoàn toàn (`Stun`) hoặc giảm `50%` tốc bắn (`Hex`) trên tháp của người chơi.

### 3.4 Hai Kỹ Năng Chủ Động (Active Commander Skills)
1. **Mưa Tên (`arrow_rain`)** — Cooldown `18s`:
   - Bấm chọn kỹ năng → hiện vòng đỏ bán kính `165px` theo con trỏ → click vị trí thả.
   - Gọi 5 vụ nổ liên tiếp, gây `68 × PerkDmgMult` sát thương vật lý lên toàn bộ quái trong vùng + rung màn hình (`amp=7, dur=0.22s`).
2. **Bão Tuyết (`frost_nova`)** — Cooldown `24s`:
   - Kích hoạt tức thì toàn bản đồ: làm chậm `62%` trong `4.5s` và **lộ hình mọi quái tàng hình** trong `4.5s`.

### 3.5 Sáu Thẻ Ban Phước Roguelike (Wave Draft)
Sau khi hạ sạch quái mỗi đợt (trừ đợt cuối cùng), game tạm dừng vào trạng thái `perk` và rút ngẫu nhiên `3` thẻ không trùng nhau từ bể `6` thẻ:
1. **Sức Mạnh Cường Hóa**: `PerkDmgMult += 0.18` (cộng dồn vô hạn).
2. **Tốc Độ Thần Tốc**: `PerkRateMult += 0.18`.
3. **Kho Báu Chiến Trận**: `BonusGoldPerKill += 3` cho mọi quái hạ sau đó.
4. **Viện Trợ Hoàng Gia**: `+55g` ngay lập tức.
5. **Mũi Tên Nảy**: `Ricochet += 1` (đạn Cung Thủ nảy sang quái gần nhất trong `165px`, gây `75%` sát thương).
6. **Thuốc Nổ Cực Đại**: `PerkAoeMult += 0.35` cho Pháo Đài.

## 4. Formulas

- **Sát thương cuối sau Giáp/Kháng**:
  $$\text{FinalDmg}_{\text{phys}} = \text{RawDmg} \times \left(1 - \max(0, \text{EffPhysArmor} - \text{ArmorShred})\right)$$
  $$\text{FinalDmg}_{\text{mag}} = \text{RawDmg} \times (1 - \text{MagicArmor})$$
- **Tốc độ di chuyển thực tế của quái**:
  $$v_{\text{eff}} = \begin{cases} 0 & \text{nếu } t_{\text{freeze}} > 0 \\ v_{\text{base}} \times (1 - \text{SlowPct}) \times (t_{\text{haste}} > 0 ? 1.45 : 1) \times (t_{\text{dash}} > 0 ? 2.2 : 1) & \text{ngược lại} \end{cases}$$

## 5. Edge Cases
1. **Đạn đang bay nhưng mục tiêu đã chết**: Đạn tự hủy sạch sẽ, không chuyển hướng bất ngờ và không gây lỗi null.
2. **Giải độc của Pháp Sư Hồi Máu**: Xóa cả `Slow` và `Poison`, nhưng **không** xóa `Armor Shred` vĩnh viễn và **không** xóa `Freeze`.
3. **Quái vừa bị `Slow` vừa bị `Haste` / `Dash`**: Hai hệ số nhân cùng nhau để Tháp Băng vẫn có tác dụng kìm hãm Tiểu Quỷ đang `Lướt`.
4. **Cộng dồn nhiều thẻ `Mũi Tên Nảy`**: Mỗi mũi tên giảm còn `75%` sát thương ở mỗi lần nảy và không nảy ngược về mục tiêu vừa trúng.

## 6. Dependencies
- `tower-evolution-system.md` (nhận chỉ số nhánh Cấp 3).
- `enemy-boss-moveset-system.md` (nhận giáp, kháng phép, trạng thái ẩn thân).
- `wave-economy-progression.md` (kích hoạt chọn thẻ Perk sau mỗi đợt, cộng thưởng vàng từ `Kho Báu Chiến Trận`).

## 7. Tuning Knobs
- `SHATTER_MULT = 1.50`, `RICOCHET_FALLOFF = 0.75`, `RICOCHET_RANGE = 165`.
- `ARROW_RAIN_CD = 18s`, `ARROW_RAIN_DMG = 68`, `ARROW_RAIN_RADIUS = 165`.
- `FROST_NOVA_CD = 24s`, `FROST_NOVA_SLOW = 0.62`, `FROST_NOVA_DUR = 4.5s`.
- `PERK_DMG_STEP = 0.18`, `PERK_RATE_STEP = 0.18`, `PERK_AOE_STEP = 0.35`.

## 8. Acceptance Criteria
- [ ] Combo *Vỡ Băng* tăng đúng `+50%` sát thương, hiện chữ nổi và cộng vào bộ đếm nhiệm vụ `shatter`.
- [ ] Combo *Nổ Khí Độc* lan độc sang ít nhất 1 quái khác trong bán kính AoE khi mục tiêu chính đang dính độc.
- [ ] Bảng 3 thẻ Roguelike luôn xuất hiện sau khi dọn sạch đợt `1..N-1`, tạm dừng game hoàn toàn cho tới khi người chơi chọn xong.
- [ ] Cả 2 kỹ năng chủ động có đếm ngược cooldown rõ ràng và không thể bấm lại khi đang hồi chiêu.
