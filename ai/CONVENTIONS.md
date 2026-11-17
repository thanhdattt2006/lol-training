# Coding Conventions & Extension Standards (`ai/CONVENTIONS.md`)

Tài liệu này quy định các quy chuẩn code, đặt tên, tối ưu hiệu năng và quy trình mở rộng tính năng mà mọi phiên làm việc tiếp theo (của cả Developer và AI) phải tuân thủ nghiêm ngặt.

---

## 1. Quy Chuẩn Đặt Tên & Tổ Chức File (Naming & File Rules)

1. **Giới hạn độ dài File:**
   - Mỗi file JavaScript trong `src/` chỉ đảm nhận **1 trách nhiệm duy nhất (Single Responsibility Principle)** và không nên vượt quá **220 dòng code**.
   - Nếu một file vẽ nhân vật hoặc hệ thống vượt quá 220 dòng, hãy tách thành các sub-module nhỏ hơn.
2. **Quy ước đặt tên File:**
   - **Lớp (Classes) & Systems:** `PascalCase.js` (VD: `CombatSystem.js`, `PerimeterCaster.js`, `SceneRenderer.js`).
   - **Dữ liệu tĩnh (Data Configs):** `camelCase.data.js` (VD: `champions.data.js`, `skills.data.js`).
   - **Hàm vẽ nhân vật (Renderers):** `draw<ChampionName>.js` (VD: `drawEzreal.js`, `drawThresh.js`).
   - **Stylesheets:** `kebab-case.css` (VD: `base.css`, `hud.css`, `modals.css`).
3. **Quy ước đặt tên Biến & Hàm:**
   - **Hằng số cấu hình:** `UPPER_SNAKE_CASE` (VD: `ISO_Y_SCALE`, `ARENA_RX`, `PATROL_RY`, `MELEE_MINION_HP`).
   - **Biến & Hàm:** `camelCase` mang tính mô tả rõ nghĩa (VD: `isPointInBush()`, `consumeMark()`, `triggerPerimeterCast()`).
   - **Boolean:** Luôn bắt đầu bằng `is`, `has`, `can`, `should` (VD: `isInBush`, `isSpaceHeld`, `hasMark`, `pierceMinions`).

---

## 2. Quy Tắc Tối Ưu Hiệu Năng 60–144 FPS (Performance Rules)

1. **Cấm truy vấn DOM lặp lại trong Game Loop (`loop`):**
   - Tất cả các phần tử DOM (`#hud-hp-pips`, `#top-score`, `.ability-slot`, `#lol-cursor`) **bắt buộc phải được cache 1 lần duy nhất** khi khởi tạo `HudController` / `CursorController`.
   - Chỉ cập nhật `innerHTML` hoặc `style.width` khi giá trị thực sự thay đổi (**Dirty-Flag Check**), không ghi đè DOM ở mỗi frame nếu máu/điểm không đổi!
2. **Tái sử dụng Đối tượng (Object Pooling):**
   - Các hiệu ứng xuất hiện tần suất cao như `Particles` (hạt nổ), `GrassRustles` (lá cỏ bay) và `ClickIndicators` (mũi tên chuột phải) nên dùng `ObjectPool` hoặc mảng giới hạn kích thước để tránh Garbage Collection (GC) gây khựng khung hình.
3. **Sử dụng GPU Compositing cho lớp phủ UI:**
   - Mọi chuyển động của Con trỏ tùy chỉnh (`#lol-cursor`) và Chữ sát thương bay (`.floating-text`) phải dùng `transform: translate3d(x, y, 0)` kèm `will-change: transform`, tuyệt đối không dùng `top` / `left`.

---

## 3. Quy Tắc Thiết Kế Đồ Họa Nhân Vật 2.5D (`src/rendering/champions/`)

Khi vẽ mới hoặc chỉnh sửa bất kỳ nhân vật nào trên Canvas 2.5D, **cấm vẽ hình học phẳng sơ sài**. Mỗi nhân vật bắt buộc phải có đủ **6 lớp chi tiết (6-Layer Anatomical Standard)**:

1. **Lớp Mặt Đất (Ground Layer):** Bóng đổ elip mờ + Vòng định vị dưới chân + Vòng Hitbox (nếu bật phím `C`) + Mũi tên hướng ngắm (nếu đang Niệm Chiêu).
2. **Lớp Áo Choàng / Cánh / Phụ Kiện Lưng (Back Layer):** Khăn choàng bay theo hàm `Math.sin(elapsedTime)` (Ezreal), Áo choàng lụa (Lux), hoặc 4 Cánh Thiên Thần Sa Ngã (Morgana).
3. **Lớp Chân & Nhịp Bước Đi (Locomotion Layer):** 2 chân tách biệt di chuyển ngược pha nhau theo `Math.sin(entity.walkCycle)` để tạo cảm giác bước chạy thật.
4. **Lớp Thân Giáp Đổ Bóng Khối (Volumetric Torso Layer):** Dùng `createLinearGradient` / `createRadialGradient` kèm viền tối và chi tiết trang phục đặc trưng (đai da, khóa vàng, lò lửa ngực Blitzcrank).
5. **Lớp Vũ Khí & Động Tác Niệm Chiêu (Weapon & Cast Windup Layer):**
   - Phải phân biệt rõ 2 trạng thái: **Trạng thái đi bộ (`castLockTimer === 0`)** và **Trạng thái tụ lực Niệm Chiêu (`castLockTimer > 0`)**.
   - Ví dụ: Khi `castLockTimer > 0`, Ezreal giương rộng Cung Ánh Sáng kèm mũi tên; Blitzcrank thu lùi bàn tay phải tích điện; Thresh quay tít lưỡi hái thành vòng tròn lửa xanh trên đầu; Nidalee kéo ngược cây lao dài ra sau vai.
6. **Lớp Đầu, Khuôn Mặt, Tóc & Phụ Kiện Đầu (Head & Iconic Feature Layer):** Mắt nhìn theo vector hướng mặt `(dirX, dirY)`, tóc nhiều lớp có highlight, kính phi công (Ezreal), vương miện (Lux/Morgana), đầu lâu lửa xanh (Thresh).

---

## 4. Quy Chuẩn Mở Rộng Tính Năng (How to Extend)

### 4.1. Cách Thêm 1 Tướng Người Chơi Mới (VD: Ahri — 5 HP)
1. Khai báo dữ liệu chỉ số (`baseHp: 5`) và 4 kỹ năng (`Q: 1 HP`, `W: 1 HP`, `E: 1 HP + Hôn Gió`, `R: Phi Hồ 1 HP`) vào `src/data/champions.data.js` và `src/data/skills.data.js`.
2. Tạo file vẽ mô hình 2.5D riêng tại `src/rendering/champions/drawAhri.js` (vẽ 9 đuôi cáo trắng và quả cầu hồ ly xanh).
3. Đăng ký vào bảng map của `SceneRenderer` — không cần sửa đổi `CombatSystem` hay `InputManager`!

### 4.2. Cách Thêm 1 Tướng Địch Đi Tuần Vòng Ngoài Mới (VD: Pyke Kéo Q)
1. Thêm cấu hình vào `src/data/perimeterCasters.data.js` (chỉ định `windup: 0.45`, `visualStyle: 'pyke_q'`, `damage: 1`, `pullDistance: 180`).
2. Tạo hàm vẽ `drawPyke.js` với động tác cầm lao móc xương cá mập tụ lực.
3. Cơ chế đi vòng quanh vòng tròn và **tự động ẩn thân khi đi vào 2 Bụi Cỏ Bờ Sông (`isInBush`)** sẽ tự động hoạt động 100% mà không cần viết lại logic!
