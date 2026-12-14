# GDD — Hệ Thống Tháp, Tiến Hóa Cấp 3 & Công Cụ Chiến Thuật (`tower-evolution-system`)

## 1. Overview
Hệ thống Tháp và Công Cụ là trung tâm ra quyết định chiến thuật của **Thủ Thành Huyền Thoại**. Người chơi bố trí **7 loại công trình** (4 tháp cơ bản, 2 tháp mở khóa bằng Ngọc, 1 công trình kinh tế) lên các ô xây dựng, nâng cấp từ Cấp 1 → Cấp 2 → chọn **1 trong 2 nhánh tiến hóa chuyên biệt ở Cấp 3** (tổng cộng 12 nhánh Cấp 3), kết hợp với **Xẻng** (tự đào ô đất mới) và **Bẫy Gai** đặt trực tiếp trên đường đi.

## 2. Player Fantasy
Người chơi cảm thấy mình là một **tổng chỉ huy công trình tài ba**: tự do tái thiết địa hình bằng Xẻng ở những khúc cua hiểm yếu, khởi đầu bằng đội hình cân bằng rồi giữa trận bẻ lái xây dựng "build" chuyên sâu (như Cung Bắn Tỉa kết hợp Băng Đóng Băng, hoặc Pháo Bom Chùm kết hợp Độc Dịch Hạch) để bẻ gãy từng đợt quái có moveset khắc chế.

## 3. Detailed Rules

### 3.1 Danh sách 7 Công trình
1. **Cung Thủ (`archer`)** — Mở sẵn, `50g`. Bắn vật lý đơn mục tiêu tốc độ cao, chuyên dọn quái nhẹ và bắn tỉa Pháp Sư từ xa.
2. **Pháo Đài (`cannon`)** — Mở sẵn, `100g`. Sát thương vật lý diện rộng (`AoE 96px`), là ngòi nổ cho cả 2 combo nguyên tố (*Vỡ Băng* và *Nổ Khí Độc*).
3. **Tháp Băng (`ice`)** — Mở sẵn, `75g`. Sát thương phép, làm chậm `42%` trong `1.8s`, tự động **soi tàng hình** quái ẩn thân trong tầm bắn.
4. **Tháp Độc (`poison`)** — Mở sẵn, `90g`. Sát thương phép + Độc `7/s` trong `3.5s` xuyên giáp vật lý, tự động **soi tàng hình**.
5. **Tháp Sét (`lightning`)** — Mở khóa vĩnh viễn **`20 Ngọc`**, giá xây `115g`. Bắn **Sét Xích (Chain Lightning)** tức thì (không có thời gian bay đạn), nhảy qua `3` mục tiêu trong bán kính `185px` (mỗi lần nhảy giảm `15%` sát thương), tự động **soi tàng hình**.
6. **Doanh Trại Hiệp Sĩ (`paladin`)** — Mở khóa vĩnh viễn **`25 Ngọc`**, giá xây `110g`. Triệu hồi `2` Hiệp Sĩ ra điểm đường gần nhất để **chặn đứng quái** và giao chiến cận chiến; Hiệp Sĩ tử trận tự hồi sinh sau `6.5s`.
7. **Mỏ Vàng (`mine`)** — Mở sẵn, `80g`. Không tấn công; tự động sản xuất `+16g` mỗi `7.0s`.

### 3.2 Quy tắc Nâng Cấp & 12 Nhánh Tiến Hóa Cấp 3
- **Cấp 1 → Cấp 2**: Bấm nút `Nâng cấp` trong Inspector. Tăng sát thương cơ bản `×1.4` (riêng Mỏ Vàng tăng sản lượng `+50%` → `24g/7s`; Doanh Trại tăng máu Hiệp Sĩ `×1.35`).
- **Cấp 2 → Cấp 3 (Rẽ Nhánh Tiến Hóa)**: Khi bấm vào tháp Cấp 2, Inspector ẩn nút nâng cấp đơn và hiển thị **2 thẻ Tiến Hóa chuyên biệt**:

| Tháp | Nhánh A (Chuyên Dụng) | Chỉ số & Cơ chế Nhánh A | Nhánh B (Chuyên Dụng) | Chỉ số & Cơ chế Nhánh B |
|---|---|---|---|---|
| **Cung Thủ** | `Bắn Tỉa` (`sniper`) | Tầm `×1.35`, Dmg `×1.45`, Rate `×0.95`, **35% Chí mạng ×2.2** | `Liên Thanh` (`rapid`) | Tầm `×1.05`, Dmg `×1.15`, **Tốc bắn ×1.65** |
| **Pháo Đài** | `Đại Pháo` (`siege`) | Dmg `×1.45`, **AoE ×1.35**, Rate `×0.95`, rung màn mạnh | `Bom Chùm` (`cluster`) | Dmg `×1.25`, AoE `×1.05`, **tách 2 bom con** (45% dmg, AoE 68px) |
| **Tháp Băng** | `Đóng Băng` (`freeze`) | Dmg `×1.35`, **30% đóng băng cứng 1.2s** (trừ Boss) | `Bão Băng` (`blizzard`) | Dmg `×1.25`, **chuyển đạn thành AoE 96px** làm chậm hàng loạt |
| **Tháp Độc** | `Axit Phá Giáp` (`acid`) | Dmg `×1.35`, Độc `×1.4`, **trừ vĩnh viễn 35% giáp vật lý** mục tiêu | `Dịch Hạch` (`plague`) | Dmg `×1.25`, Độc `×1.25`, **quái chết nổ lan độc 9/s (3.5s) trong 110px** |
| **Tháp Sét** | `Thiên Lôi` (`storm`) | Dmg `×1.25`, Rate `×1.15`, **sét xích nhảy 5 mục tiêu** | `Quá Tải` (`overload`) | **Dmg ×1.45**, gây **choáng đứng yên 0.8s** (trừ Boss) |
| **Doanh Trại** | `Thánh Giáp` (`templar`) | Dmg `×1.25`, **HP Hiệp Sĩ ×1.8**, tự hồi **`+14 HP/s`** | `Cuồng Chiến` (`berserk`) | **Dmg ×1.5**, **chém lan AoE 72px**, **30% chí mạng ×2.0** |

### 3.3 Ưu Tiên Mục Tiêu (Targeting Priority)
Mỗi tháp bắn (trừ Mỏ Vàng & Doanh Trại) có nút chuyển chu kỳ 3 chế độ ngay trong Inspector:
- `first` (**Gần đích nhất** — mặc định): tối ưu ngăn quái lọt thành.
- `strong` (**Máu cao nhất**): dồn sát thương vào Boss, Golem, Hiệp Sĩ Thép.
- `weak` (**Máu thấp nhất**): kết liễu nhanh Tiểu Quỷ, Bóng Ma, Pháp Sư Hồi Máu.

### 3.4 Công Cụ Chiến Thuật: Xẻng & Bẫy Gai
- **Xẻng (`shovel` — `60g`)**:
  - Rê chuột hiển thị vòng tròn kiểm tra vị trí (`xanh` = hợp lệ, `đỏ` = cấm).
  - Điều kiện hợp lệ: trong vùng bản đồ (`68 ≤ x ≤ 1362`, `92 ≤ y ≤ 700`), cách tâm đường `≥ 68px`, cách tâm ô xây dựng khác `≥ 88px`, cách Thành Trì `≥ 130px`.
  - Khi bấm đào: trừ `60g`, xóa cây/đá nền tại điểm đào, tạo `BuildSlot` mới loại `normal` và chuyển công cụ về `archer` để xây ngay.
- **Bẫy Gai (`trap` — `35g`)**:
  - Chỉ đặt được khi cách tâm đường `≤ 48px`.
  - Mỗi bẫy có `3` lần kích hoạt (`cooldown 0.45s` giữa 2 lần): gây `34 × PerkDmgMult` sát thương vật lý + làm chậm `35%` trong `2.0s`.

## 4. Formulas

- **Chi phí nâng cấp**:
  $$\text{UpgradeCost}(L) = \text{round}(\text{BaseCost} \times 1.25^{L})$$
  *(Ví dụ Cung Thủ `50g`: Cấp 1→2 tốn `63g`, Cấp 2→3 tốn `78g`; tổng vốn = `191g`)*
- **Hoàn tiền khi bán tháp**:
  $$\text{SellRefund} = \text{round}(0.60 \times \text{TotalInvestedGold})$$
- **Sát thương thực tế mỗi phát bắn**:
  $$\text{Dmg} = \text{BaseDmg} \times 1.4^{(L - 1)} \times \text{BranchDmgMult} \times \text{PerkDmgMult}$$
- **Tốc độ bắn thực tế**:
  $$\text{Rate} = \text{BaseRate} \times \text{TileWindBuff} \times \text{BranchRateMult} \times \text{PerkRateMult} \times \text{HexPenalty}$$
  *(Với $\text{TileWindBuff} = 1.20$ trên Ô Gió, $\text{HexPenalty} = 0.50$ khi bị Pháp Sư Nguyền)*
- **Tầm bắn thực tế**:
  $$\text{Range} = \text{BaseRange} \times \text{TileStoneBuff} \times \text{BranchRangeMult}$$
  *(Với $\text{TileStoneBuff} = 1.25$ trên Ô Đá Cổ)*
- **Sát thương Sét Xích ở bước nhảy thứ $k$ ($k = 0..N-1$)**:
  $$\text{ChainDmg}_k = \text{Dmg} \times 0.85^k$$
- **Sản lượng Mỏ Vàng theo cấp $L$**:
  $$\text{GoldPerTick}(L) = \text{round}(16 \times (1 + 0.5 \times (L - 1)))$$
  *(Cấp 1: `16g/7s` — hoàn vốn sau 5 nhịp = `35s`; Cấp 2: `24g/7s`; Cấp 3: `32g/7s`)*

## 5. Edge Cases
1. **Hiệp Sĩ deadlock với quái cuối**: Tầm chém Hiệp Sĩ (`54px`) luôn lớn hơn tầm dừng chặn của quái (`40px`). Khi không còn quái tự do trong bán kính `135px`, Hiệp Sĩ thứ 2 chuyển sang chế độ **hội đồng** mục tiêu đang bị đồng đội chặn.
2. **Hiệp Sĩ hạ quái ngay trước dòng phản đòn**: Luôn lưu tham chiếu cục bộ `foe = u.target` trước `_damageEnemy`; chỉ cho quái phản đòn khi `foe && !foe.dead`.
3. **Bán hoặc nâng cấp Doanh Trại giữa lúc giao tranh**: Phải duyệt giải phóng `e.blockedBy = null` cho mọi quái đang bị tổ đội cũ của ô đó chặn trước khi xóa/tạo mới Hiệp Sĩ.
4. **Tháp bị Choáng (`stunTimer > 0`)**: Tạm dừng đếm `cd` và không bắn; vẫn giữ trạng thái `hexTimer` giảm dần theo thời gian.
5. **Đào Xẻng đè lên cây/đá trang trí**: Lớp `#bg-canvas` vẽ đè một mảng đất nền sinh học bán kính `52px` để xóa sạch vật thể trang trí bên dưới ô mới.

## 6. Dependencies
- `combat-synergy-system.md` (xử lý đạn, combo nguyên tố, phá giáp, thẻ Perk).
- `enemy-boss-moveset-system.md` (nhận debuff `Stun`/`Hex` từ quái & Boss, soi tàng hình).
- `wave-economy-progression.md` (trừ vàng, mở khóa Ngọc, hoàn vốn bán tháp).
- `map-biome-ux-system.md` (ô địa hình buff, vẽ Inspector và Dock).

## 7. Tuning Knobs
- `upgradeCostMultiplier = 1.25`, `upgradeDamageMultiplier = 1.40`, `sellRefundRatio = 0.60`.
- `SHOVEL_COST = 60`, `TRAP_COST = 35`, `TRAP_CHARGES = 3`.
- `UNLOCK_GEMS_LIGHTNING = 20`, `UNLOCK_GEMS_PALADIN = 25`.
- `PALADIN_BLOCK_DIST = 40`, `PALADIN_MELEE_RANGE = 54`, `PALADIN_RESPAWN = 6.5s`.

## 8. Acceptance Criteria
- [ ] Tất cả 7 công trình xây được, trừ vàng chính xác, không âm vàng.
- [ ] 12 nhánh Cấp 3 hiển thị đúng khi Inspector mở ở Cấp 2, áp dụng đủ hiệu ứng đặc biệt (chí mạng, bom chùm, đóng băng, phá giáp, dịch hạch, sét 5 mục tiêu, choáng, hồi máu, chém lan).
- [ ] Doanh Trại dọn sạch `6/6` Goblin Màn 1 ở tốc độ `2x` không kẹt, không crash.
- [ ] Xẻng chỉ cho đào ngoài vùng đường/ô cũ/thành và đặt tháp ngay được lên ô vừa đào.
