# LoL Mid-Lane Mechanics Trainer (WebGL 3D / Three.js — 60+ FPS)

Trang web game huấn luyện kỹ năng cá nhân (**Micro-Mechanics Trainer**) lấy cảm hứng từ **League of Legends (Liên Minh Huyền Thoại)**, tập trung vào **Tập Né Chiêu (Dodging / Sidestepping)** và **Tập Sử Dụng Kỹ Năng Định Hướng (Skillshot Accuracy & Combo)** tại khu vực **Đường Giữa (Mid Lane)**.

---

## 1. Tổng hợp Research Cơ chế Gameplay của League of Legends (Đã áp dụng vào Game)

### A. Góc nhìn Camera chuẩn Summoner's Rift
- **Field of View (FOV):** `40°` (Góc nhìn phối cảnh hẹp giúp hạn chế méo hình ở rìa màn hình).
- **Camera Pitch Angle:** Nghiêng `56°` từ trên nhìn xuống mặt đất (Có thể tùy chỉnh từ `45°` đến `68°` trong phần **Cài Đặt**).
- **Locked / Unlocked Camera (`Phím Y` & `Space`):** Hỗ trợ cả chế độ khóa camera theo tướng và mở khóa camera để lia chuột sát 4 mép màn hình (tùy chỉnh tốc độ lia camera).

### B. Cơ chế Hitbox Chân (Feet-Based 2D Ground Hitbox)
- Trong LoL, va chạm giữa kỹ năng định hướng và tướng được tính trên **mặt phẳng 2D dưới mặt đất (X, Z)** ngay tại **tâm bàn chân tướng** (bán kính chuẩn `65 LoL units` = `0.65m`), không phải ở phần đầu hay thân trên.
- Người chơi có thể nhấn phím **`C`** bất kỳ lúc nào trong trận để bật/tắt vòng tròn Hitbox chân chuẩn 65 units.
- **Kỹ thuật Sidestep chuẩn cao thủ:** Luôn click chuột phải sát chân tướng theo góc **vuông góc 90°** so với vector đường bay của đạn thay vì chạy lùi theo đường thẳng, kết hợp phím **`S` (Stop)** để phanh gấp trước rìa vùng nổ hoặc tia Laser.

### C. Thông số Kỹ năng & Phép Bổ Trợ chuẩn LoL (Quy đổi `100 LoL Units = 1.0m`)
- **Ezreal — Phát Bắn Thần Bí (`Q`):** Tầm xa `1200 units`, tốc độ bay `2000 units/s`, độ rộng `120 units` (bán kính `60 units`), thời gian niệm `0.22s`. Khi trúng mục tiêu sẽ **giảm 1.5 giây hồi chiêu** của tất cả các kỹ năng!
- **Ezreal — Tinh Hoa Tuôn Chảy (`W`):** Đánh dấu mục tiêu bằng vòng năng lượng vàng trong `4s`. Kỹ năng hoặc đòn đánh tiếp theo trúng mục tiêu sẽ **kích nổ dấu ấn** gây sát thương cộng thêm lớn và hồi năng lượng.
- **Ezreal — Dịch Chuyển Cổ Học (`E`):** Dịch chuyển tức thời tối đa `475 units` và tự động bắn một tia năng lượng vào kẻ địch gần nhất (ưu tiên mục tiêu đang bị đánh dấu `W`).
- **Ezreal — Cung Ánh Sáng (`R`):** Tụ lực `0.85s` rồi phóng luồng sóng năng lượng hình cánh cung xuyên toàn bộ Đường Giữa.
- **Lux (`Q / W / E / R`):** Bộ kỹ năng Khóa Ánh Sáng (Trói chân), Lăng Kính Phòng Hộ (Tạo lá chắn), Quả Cầu Ánh Sáng (Nổ diện rộng) và Cầu Vồng Tối Thượng (Tia Laser xuyên bản đồ kích nổ nội tại Chói Lòa).
- **Tốc Biến (`D` - Flash):** Dịch chuyển tức thời tối đa `400 units` về phía con trỏ chuột (nếu trỏ gần hơn 400 units sẽ tốc biến chính xác tới điểm con trỏ).

---

## 2. Các Tính Năng Nổi Bật

1. **3 Chế Độ Chơi (Chọn ngay từ đầu hoặc đổi bất kỳ lúc nào):**
   - **Tập Né Chiêu (Dodge Only):** Đứng ở đường giữa và tập trung 100% vào di chuyển chuột phải, phím `S`, dịch chuyển `E` và Tốc Biến `D` để né đạn thẳng, khóa bóng tối Morgana Q, bàn tay hỏa tiễn Blitzcrank Q, cột lửa Brand W và tia laser Lux R.
   - **Tập Kỹ Năng (Skillshot Only):** Tập bắn định hướng `Q, W, E, R` + Đánh thường vào các mục tiêu AI biết di chuyển Jiggle-step và phản xạ né đạn.
   - **Thực Chiến Đường Giữa (Both):** Kết hợp cả Né Chiêu và Xài Kỹ Năng để tích điểm và leo từ **Sắt Đoàn (Iron)** lên **Thách Đấu (Challenger)**.
2. **Hệ Thống Con Trỏ & Độ Nhạy (Settings):**
   - **Con Trỏ Mới (Modern Cursor):** Mũi giáo kim cương Hextech sắc nét, tự chuyển sang thanh kiếm đỏ khi trỏ vào tướng địch.
   - **Con Trỏ Truyền Thống (Legacy Cursor):** Bàn tay găng sắt vàng cổ điển huyền thoại của LoL đời đầu.
   - **Độ Nhạy Con Trỏ (Cursor Sensitivity `0.4x` – `2.2x`):** Hoạt động trực tiếp giúp khuếch đại hoặc tinh chỉnh biên độ vẩy chuột quanh tướng, đồng thời hỗ trợ chế độ **Raw Input (Pointer Lock)**.

---

## 3. Hướng Dẫn Mở Rộng (Extensible Architecture)

Toàn bộ Tướng, Kỹ năng, Chiêu thức địch và Chế độ chơi được quản lý thông qua hệ thống **Data-Driven Registry** tại file [`js/registry.js`](js/registry.js).

### Thêm Kỹ năng mới:
```javascript
GameRegistry.registerSkill('zed_q', {
    slot: 'Q',
    name: 'Phi Tiêu Sắc Lẻm (Razor Shuriken)',
    type: 'linear_projectile',
    cooldown: 4.5,
    manaCost: 40,
    castTime: 0.22,
    range: 9.25,
    speed: 17.5,
    radius: 0.55,
    damage: 125,
    pierceAll: true,
    color: 0xff2a55,
    secondaryColor: 0x222222,
    description: 'Phóng phi tiêu bóng tối xuyên qua các mục tiêu trên đường bay.'
});
```

### Thêm Chiêu thức địch mới vào chế độ Né Chiêu:
```javascript
GameRegistry.registerHazard('thresh_hook', {
    name: 'Án Tử (Death Sentence)',
    type: 'linear',
    speed: 14.5,
    radius: 0.70,
    range: 18.0,
    damage: 140,
    pullDistance: 2.5,
    rootDuration: 0.8,
    color: 0x00ffaa,
    secondaryColor: 0x80ffdb,
    weight: 20
});
```
