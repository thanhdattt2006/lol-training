# AI Context & Project Governance (`ai/INDEX.md`)

> **ĐỌC FILE NÀY ĐẦU TIÊN TRong MỌI PHIÊN CHAT MỚI:**
> Thư mục `ai/` chứa toàn bộ ngữ cảnh thiết kế (Game Design), quy chuẩn code (Conventions), kiến trúc hệ thống (Architecture) và lộ trình nâng cấp/refactor (`ROADMAP.md`) của dự án **LoL Mid-Lane Mechanics Trainer**.
> Trước khi sửa code hoặc thêm tính năng mới, AI **bắt buộc** phải đọc các tài liệu trong thư mục này để giữ đúng tinh thần của game và đồng nhất chuẩn code.

---

## 1. Bản đồ Tài liệu trong `ai/`

| File | Mục đích & Khi nào cần đọc |
| :--- | :--- |
| **[`ai/INDEX.md`](./INDEX.md)** | *(File hiện tại)* Tổng quan dự án, 7 Nguyên tắc Vàng (Golden Rules) và hướng dẫn sử dụng thư mục `ai/`. |
| **[`ai/GAME_DESIGN_SPEC.md`](./GAME_DESIGN_SPEC.md)** | Đặc tả chi tiết cơ chế Gameplay: Hệ thống máu **3-4-5 Ô**, sát thương **Ezreal/Lux**, **5 Tướng địch đi vòng quanh vòng tròn**, cơ chế **Ẩn thân trong Bụi cỏ (Bush Stealth)** và luồng màn hình Lobby. |
| **[`ai/ARCHITECTURE.md`](./ARCHITECTURE.md)** | Kiến trúc hiện tại (`js/`, `css/`, `assets/`) và **Kiến trúc mục tiêu chuẩn hiện đại trong `src/`** (Modular ES Modules, tách biệt Logic & Render, EventBus, Object Pool). |
| **[`ai/CONVENTIONS.md`](./CONVENTIONS.md)** | Quy chuẩn đặt tên, cấu trúc file, quy tắc tối ưu **60–144 FPS**, quy tắc UI/UX ít chữ và chuẩn mở rộng Data-Driven. |
| **[`ai/rule.md`](./rule.md)** | Quy tắc làm việc bắt buộc: chuẩn commit tiếng Anh (`feat:`, `fix:`, `chore:`, `docs:`), kiểm tra trước khi commit và **tự động commit sau khi xong mỗi Phase**. |
| **[`ai/ROADMAP.md`](./ROADMAP.md)** | **Lộ trình Refactor (Migration Roadmap — Phase 1–4 đã hoàn tất)** để chuyển toàn bộ mã nguồn vào `src/`. |
| **[`ai/EXPANSION_ROADMAP.md`](./EXPANSION_ROADMAP.md)** | **Lộ trình Mở Rộng (Phase 5–14):** Sprite nhân vật, con trỏ PNG, Hextech Options/Client UI, cân bằng gameplay & mở rộng tướng. |

---

## 2. 7 Nguyên Tắc Vàng (Golden Rules) Không Được Phá Vỡ

1. **Hệ thống Máu & Sát thương theo Ô (Discrete Pip HP System):**
   - Tuyệt đối không dùng máu số lớn gây rối mắt (như `640 HP`, `-115`).
   - Luôn giữ chuẩn: **Lính Đánh Xa = `3 HP` (3 ô)**, **Lính Cận Chiến = `4 HP` (4 ô)**, **Tướng = `5 HP` (5 ô)**.
   - Sát thương chuẩn (ví dụ Ezreal): **Đánh thường = `1 HP`**, **`Q` = `1 HP`** (bị lính chặn), **`W` = `+1 HP`** khi kích nổ dấu ấn (bay xuyên lính), **`E` = `1 HP`**, **`R` = `2 HP`** (xuyên tất cả).
2. **5 Tướng Địch Đi Tuần Vòng Ngoài & Phán Đoán Động Tác Cast:**
   - Xung quanh vòng tròn Đường Giữa luôn có **5 nhân vật vật lý đi vòng quanh**: **Lux (`Q/E/R`)**, **Morgana (`Q`)**, **Blitzcrank (`Q`)**, **Thresh (`Q` quay lưỡi hái trên đầu)**, **Nidalee (`Q` phóng lao)**.
   - Trước khi đạn bay ra, tướng địch **phải dừng lại, xoay mặt về hướng bắn và thực hiện hoạt ảnh Niệm Chiêu (Cast Windup)** với tốc độ hợp lý để người chơi nhìn nhân vật và phán đoán né trước.
3. **Cơ chế Ẩn Thân Khi Vào Bụi Cỏ (Bush Stealth):**
   - Bản đồ Đường Giữa (`assets/midlane_map.jpg`) được cắt vừa khít vùng trung tâm với **2 Bụi Cỏ Bờ Sông** (Trái-Trên và Phải-Dưới).
   - Khi bất kỳ ai trong 5 tướng vòng ngoài đi vào vùng bụi cỏ, lá cỏ rung nhẹ và **tướng đó phải bị ẩn hoàn toàn (tàng hình trên sân đấu & Minimap)** cho tới khi bước ra khỏi bụi.
4. **Giao diện Thân Thiện, Ít Chữ, Nhìn Là Biết Chơi:**
   - Sử dụng font **`Be Vietnam Pro`** & **`Chakra Petch`** (hỗ trợ 100% tiếng Việt).
   - Không viết đoạn văn mô tả dài dòng trên UI. Dùng biểu tượng (Icon Riot Data Dragon), vạch ô máu (`■■■■■`) và nhãn sát thương ngắn gọn (`1 HP`, `+1 HP`, `2 HP`).
5. **Luồng Màn Hình Bắt Đầu (Lobby) Trực Quan:**
   - Chọn Chế độ (`Né Chiêu` / `Xài Skill` / `Thực Chiến`) $\rightarrow$ Chọn Tướng & Phép Bổ Trợ (`D` & `F`, có nút `⇄ Đảo D/F`) $\rightarrow$ Chỉnh **Độ Nhạy Chuột** & **Kiểu Con Trỏ (Mới / Cổ Điển)** ngay tại màn hình bắt đầu $\rightarrow$ **Vào Trận**.
6. **Phím `Space` Êm Ái, Không Bao Giờ Gây Giật Hay Bấm Nhầm Nút:**
   - Mọi `<button>` sau khi click phải tự động `.blur()`, và phím `Space` luôn `e.preventDefault()`.
   - Khi giữ `Space`, chỉ chiếu vòng sáng vàng định vị dưới chân tướng và trượt camera mượt (`lerp`), tuyệt đối không nhảy/giật khung hình.
7. **Hiệu năng 60–144 FPS & Dễ Mở Rộng (Data-Driven):**
   - Không tạo cấp phát rác (GC spikes) hoặc thao tác DOM nặng trong vòng lặp `requestAnimationFrame`.
   - Mọi thông số Tướng, Kỹ năng, Chiêu thức địch phải khai báo qua `Registry` / `Config` tách biệt khỏi Engine.

---

## 3. Cách Giao Việc Cho AI Ở Các Phiên Chat Sau

Khi bắt đầu phiên chat mới, bạn chỉ cần nhắn ngắn gọn:
- *"Đọc `@[ai/INDEX.md]` và `@[ai/ROADMAP.md]`, thực hiện **Phase 1** của lộ trình refactor vào `@[src]`."*
- Hoặc: *"Đọc `@[ai/INDEX.md]` và `@[ai/CONVENTIONS.md]`, thêm tướng **Ahri** (5 HP) vào game theo đúng chuẩn."*
