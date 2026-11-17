# Game Design & Mechanics Specification (`ai/GAME_DESIGN_SPEC.md`)

Tài liệu này định nghĩa toàn bộ quy tắc trò chơi, thông số vật lý, hệ thống máu theo ô và cơ chế AI của **LoL Mid-Lane Mechanics Trainer**.

---

## 1. Góc Nhìn, Bản Đồ Đường Giữa & Hệ Tọa Độ 2.5D

### 1.1. Góc Nhìn Chuẩn Summoner's Rift
- **Phối cảnh:** Góc nhìn từ trên xuống nghiêng **56° (Isometric 2.5D)** chuẩn Liên Minh Huyền Thoại.
- **Tỷ lệ nén trục dọc (`ISO_Y_SCALE`):** `0.76` (Mọi vòng tròn tầm đánh, vòng hitbox mặt đất và vùng nổ AOE đều vẽ dưới dạng hình Elip với `radiusY = radiusX * 0.76`).
- **Tâm thế giới `(0, 0)`:** Đặt ngay tại vòng hoa văn cổ ngữ trung tâm Đường Giữa.

### 1.2. Cắt Bản Đồ (`assets/midlane_map.jpg`) & Các Vùng Chiến Thuật
- **Khung cắt chuẩn (Crop Region):**
  - Cắt từ ảnh gốc `assets/midlane_map.jpg` tại `sx = 8%`, `sy = 4%`, `sw = 84%`, `sh = 78%`, phóng ra khung thế giới `1920 x 1460` để lấy vừa đủ hành lang Đường Giữa, 2 Trụ Bảo Vệ (có sẵn trong ảnh map) và 2 Bụi Cỏ Bờ Sông.
- **Vòng Tròn Sân Đấu Người Chơi (`ARENA`):**
  - Elip bán kính ngang `ARENA_RX = 410`, bán kính dọc `ARENA_RY = 295`.
  - Tướng người chơi, Tướng địch mục tiêu (Yasuo/Zed) và Lính hoạt động bên trong vòng này.
- **Quỹ Đạo Đi Tuần Vòng Ngoài (`PATROL`):**
  - Elip bán kính ngang `PATROL_RX = 465`, bán kính dọc `PATROL_RY = 335`.
  - 5 tướng địch tung kỹ năng định hướng đi bộ dọc theo vành đai này.
- **2 Vùng Bụi Cỏ Bờ Sông (`BUSH_ZONES` - Cơ chế Ẩn Thân):**
  1. **Bụi Cỏ Trái-Trên (`top_left_bush`):** Tâm `(x: -315, y: -215)`, bán kính `(rx: 162, ry: 58)`, góc nghiêng `-0.62 rad`.
  2. **Bụi Cỏ Phải-Dưới (`bottom_right_bush`):** Tâm `(x: 375, y: 245)`, bán kính `(rx: 165, ry: 58)`, góc nghiêng `-0.72 rad`.
  - **Quy tắc Bush Stealth:** Khi bất kỳ tướng địch vòng ngoài nào có tọa độ `(x, y)` nằm trong 1 trong 2 elip bụi cỏ này:
    - Hiệu ứng lá cỏ rung (`spawnBushRustle`) xuất hiện lúc bước vào/bước ra.
    - Trạng thái `isInBush = true` $\rightarrow$ **Ẩn hoàn toàn nhân vật, thanh tên, hướng ngắm và chấm trên Minimap**.

---

## 2. Hệ Thống Máu 3 - 4 - 5 Ô & Quy Tắc Sát Thương

Để người chơi mới nhìn vào hiểu ngay lập tức mà không cần tính nhẩm số lớn:

### 2.1. Số Ô Máu (Discrete HP Pips) Của Các Đơn Vị
| Đơn vị | Máu Tối Đa | Hiển thị Thanh Máu | Vai trò trong trận |
| :--- | :---: | :---: | :--- |
| **Lính Đánh Xa (Caster Minion)** | **`3 HP`** | `[■][■][■]` (3 ô đỏ cam) | Đứng hàng sau, dùng để tập Last-hit & dọn lính. |
| **Lính Cận Chiến (Melee Minion)** | **`4 HP`** | `[■][■][■][■]` (4 ô đỏ sẫm) | Đứng hàng trước, cản các kỹ năng đơn mục tiêu (như `Q` của Ezreal). |
| **Tướng (Player & Yasuo/Zed AI)** | **`5 HP`** | `[■][■][■][■][■]` (5 ô lớn) | Mục tiêu chính. Hạ gục Tướng địch hồi `+1 HP` cho người chơi. |

### 2.2. Bảng Sát Thương Chuẩn Của Tướng Người Chơi

#### A. Ezreal (Nhà Thám Hiểm — 5 HP)
- **Đánh thường (`Chuột phải` / `A`):** **`1 HP`** (Đạn tự tìm mục tiêu).
- **`Q` — Phát Bắn Thần Bí:** **`1 HP`** | Bị chặn bởi Lính hoặc Tướng đầu tiên trúng phải | Giảm `1.5s` hồi chiêu mọi kỹ năng khi trúng đích | Kích nổ dấu ấn `W`.
- **`W` — Tinh Hoa Tuôn Chảy:** **`0 HP` khi mới chạm, `+1 HP` khi kích nổ** | **Bay xuyên qua Lính**, gắn vòng dấu ấn vàng và nhãn **`[W +1HP]`** lên Tướng địch trong `4.5s`. Đòn đánh thường hoặc kỹ năng (`Q`, `E`, `R`) trúng mục tiêu đang có dấu ấn sẽ gây thêm **`+1 HP`** và hồi Mana!
- **`E` — Dịch Chuyển Cổ Học:** **`1 HP`** | Biến tức thời tới vị trí trỏ chuột và tự động bắn tia năng lượng (`1 HP`) vào kẻ địch gần nhất (**Ưu tiên số 1: Mục tiêu đang dính dấu ấn `W` $\rightarrow$ Nổ tổng `2 HP`!**).
- **`R` — Cung Ánh Sáng:** **`2 HP`** | Tụ lực `0.68s` rồi bắn sóng năng lượng bán nguyệt **xuyên qua tất cả Lính và Tướng** trên đường bay (Nếu Tướng địch đang có dấu ấn `W` $\rightarrow$ Nổ tổng **`3 HP`**!).

#### B. Lux (Tiểu Thư Ánh Sáng — 5 HP)
- **Đánh thường (`Chuột phải` / `A`):** **`1 HP`** (Kích nổ dấu ấn ánh sáng `+1 HP`).
- **`Q` — Khóa Ánh Sáng:** **`1 HP`** + Trói chân `1.3s` + Gắn dấu ấn (`+1 HP` khi kích nổ).
- **`W` — Lăng Kính Phòng Hộ:** Tạo **`+1 Ô Giáp Ảo (Shield)`** trong `4.0s`.
- **`E` — Quả Cầu Ánh Sáng:** **`1 HP`** nổ diện rộng lên mọi Lính & Tướng trong vùng + Gắn dấu ấn (`+1 HP`).
- **`R` — Cầu Vồng Tối Thượng:** **`2 HP`** xuyên toàn bộ Lính & Tướng (Kích nổ dấu ấn thành **`3 HP`**).

#### C. Phép Bổ Trợ (`D` & `F` — Người chơi tự chọn ở Màn hình Bắt đầu)
- **Tốc Biến (Flash):** Biến tức thời tối đa `400 LoL units` về hướng con trỏ.
- **Hồi Máu (Heal):** Hồi lập tức **`+2 HP`** và tăng `30%` tốc chạy trong `2.5s`.
- **Tốc Hành (Ghost):** Tăng **`45%` tốc chạy** trong `5.0s`.
- **Lá Chắn (Barrier):** Tạo **`+2 Ô Giáp Ảo`** trong `3.5s`.

---

## 3. Hệ Thống 5 Tướng Địch Đi Vòng Quanh Vòng Tròn (Perimeter Casters)

Trong chế độ **Tập Né Chiêu** và **Thực Chiến Đường Giữa**, 5 vị tướng sau đây luôn đi bộ vòng quanh quỹ đạo ngoài (`PATROL_RX`, `PATROL_RY`):

| Tướng Địch | Kỹ Năng Tung Ra | Thời Gian Niệm (Windup) | Đặc Điểm Nhận Diện Động Tác & Hiệu Ứng Trúng Đòn |
| :--- | :--- | :---: | :--- |
| **1. Lux** | **`Q`** Khóa Ánh Sáng<br>**`E`** Quả Cầu Ánh Sáng<br>**`R`** Cầu Vồng Tối Thượng | `Q`: `0.34s`<br>`E`: `0.30s` (+`0.75s` nổ)<br>`R`: `0.85s` | Dừng lại giơ Quyền Trượng Ánh Sáng. `Q` gây `1 HP` + Trói; `E` tạo vùng tròn nổ `1 HP`; `R` hiện vạch cảnh báo Laser rồi bắn tia cầu vồng gây **`2 HP`**. |
| **2. Morgana** | **`Q`** Khóa Bóng Tối | `0.36s` | Dừng lại **xòe rộng 4 cánh Thiên Thần Sa Ngã màu tím đen**, tụ cầu năng lượng trên tay rồi phóng quả cầu tím to gây **`1 HP` + Trói chân `1.3s`**. |
| **3. Blitzcrank** | **`Q`** Bàn Tay Hỏa Tiễn | `0.32s` | Dừng lại **thu lùi cánh tay máy bên phải tích điện xanh**, rồi phóng bàn tay sắt vàng nối dây xích gây **`1 HP` + Kéo người chơi về phía Blitzcrank**. |
| **4. Thresh** | **`Q`** Án Tử (Death Sentence) | `0.55s` | Dừng lại và **quay tròn Lưỡi Hái Xích thành vòng lửa xanh lục trên đầu trong `0.55s`** trước khi quăng lưỡi hái nối dây xích linh hồn gây **`1 HP` + Kéo & Giữ chân**. |
| **5. Nidalee** | **`Q`** Phóng Lao (Javelin Toss) | `0.30s` | Dừng lại **nghiêng người kéo ngược cây Lao Săn Mồi dài 84px ra sau vai**, rồi phóng mũi lao mảnh bay xuyên sân. Gây **`1 HP`** ở tầm gần, hoặc **`2 HP`** nếu lao bay xa `> 520px`! |
