# Expansion Roadmap — Assets, Custom Cursor PNG & Hextech Options UI (`ai/EXPANSION_ROADMAP.md`)

Tài liệu này là lộ trình mở rộng chính thức sau khi đã hoàn tất refactor sang `src/` (Phase 1–4). Mọi nâng cấp đồ họa, con trỏ và UI mới **bắt buộc tuân thủ** 7 Nguyên tắc Vàng trong [`ai/INDEX.md`](./INDEX.md) và chuẩn code `< 220` dòng / file trong [`ai/CONVENTIONS.md`](./CONVENTIONS.md) để giữ mượt **60–144 FPS**.

---

## Tổng quan Các Mốc Mở Rộng

| Phase | Mục tiêu trọng tâm | Tài nguyên tham chiếu | Module tác động chính |
| :--- | :--- | :--- | :--- |
| **Phase 5** | Nâng cấp tạo hình **Ezreal** (Sprite + Layered VFX 2.5D) | [`src/assets/character/ezreal.png`](../src/assets/character/ezreal.png) | `AssetLoader`, `SpriteCharacterRenderer`, `drawEzreal.js`, `EntityRenderer` |
| **Phase 6** | Thay thế **Con trỏ game** bằng ảnh PNG thật + Hotspot chuẩn | [`src/assets/common/new_cursor.png`](../src/assets/common/new_cursor.png), [`old_cursor.png`](../src/assets/common/old_cursor.png) | `AssetLoader`, `CursorController.js`, `base.css`, `modals.css` |
| **Phase 7** | Tái thiết kế **Menu Options & Sảnh Lobby** theo UI Hextech Client | [`src/assets/sample/settings_menu.png`](../src/assets/sample/settings_menu.png) | `index.html`, `SettingsModalController.js`, `LobbyController.js`, `src/styles/` |
| **Phase 8** | Thay **Icon Rank PNG** (`src/assets/rank/`) & Tinh gọn **Settings Menu** | [`src/assets/rank/`](../src/assets/rank/) | `ranks.js`, `AssetLoader.js`, `HudController.js`, `LobbyController.js`, `HotkeysTabController.js` |
| **Phase 9** | Cân bằng AI, Chống Chain-CC & Thêm Phép **Thanh Tẩy (`Cleanse`)** | DataDragon `SummonerBoost.png` | `constants.js`, `AISystem.js`, `CombatSystem.js`, `CombatResolver.js`, `summoners.data.js` |
| **Phase 10** | Tái thiết kế **Màn Chọn Tướng (`#start-modal`)** & Chọn D/F Tự Do | [`src/assets/sample/choose_champion.png`](../src/assets/sample/choose_champion.png) | `index.html`, `draft-lobby.css`, `DraftSummonerPicker.js`, `LobbyController.js` |
| **Phase 11** | Thêm Tướng mới, Boss vòng ngoài & Chế độ luyện tập chuyên sâu | *Dựa trên Data Registry hiện có* | `src/data/`, `src/rendering/champions/`, `MatchSession.js` |

---

## Phase 5: Nâng Cấp Visual Assets & Nhân Vật Ezreal Giống `src/assets/character/ezreal.png`

### Phân tích Asset mẫu hiện có
- File [`src/assets/character/ezreal.png`](../src/assets/character/ezreal.png): `384×527 px`, nền trong suốt ARGB (`Format32bppArgb`), vùng nội dung thực `(26, 32) → (378, 488)` *(chân đặt tại `y ≈ 488`, chiếm 92.6% chiều cao ảnh)*.
- Đặc điểm tạo hình bắt buộc phải khớp trong game:
  - **Đầu & Mặt:** Tóc vàng chẻ nhọn phóng khoáng, kính bảo hộ kim loại-nâu đặt trên trán, vệt xăm cyan dưới mắt.
  - **Áo & Cổ lông:** Cổ áo lông màu xanh lam đậm (`#0c3c6b`), áo khoác da nâu đỏ dáng *cropped* ngắn mở vạt lộ áo trong màu trắng ngà có họa tiết kim cương vàng dọc ngực.
  - **Đai & Chân:** Hai lớp thắt lưng da đinh tán + bao túi hông đùi phải, quần xanh navy ôm gọn có bọc gối than chì và bốt chiến đấu nâu đậm.
  - **Tay & Găng Ne'zuk:** Tay phải đeo găng đen hở ngón chỉ hướng; tay trái đeo **Găng Tay Cổ Học vàng đồng góc cạnh** phát ra **đĩa năng lượng cyan kèm tia sét điện tích**.

### Checklist Triển Khai
- [x] **5.1. Chuẩn hóa & Preload Sprite Assets nhân vật:**
  - Đã nạp sẵn `./src/assets/character/ezreal_sheet.png` và `./src/assets/character/ezreal.png` vào `assetLoader.preloadGameAssets()` trong [`src/core/AssetLoader.js`](../src/core/AssetLoader.js).
  - Đã khai báo `spriteConfig` cho Ezreal trong [`src/data/champions.data.js`](../src/data/champions.data.js) (`1600×1600` 16-cell sheet `4×4` kích thước `400×400`/ô, `anchorX: 0.48`, `anchorY: 0.955`, `drawHeight: 112`, `barOffsetY: -108`, kèm fallback `crop (26, 32, 352, 456)`).
- [x] **5.2. Xây dựng bộ tạo hình Sprite 2.5D & Hoạt ảnh Tách Lớp (`SpriteCharacterRenderer.js`):**
  - Đã tạo [`src/rendering/SpriteCharacterRenderer.js`](../src/rendering/SpriteCharacterRenderer.js) và đấu nối vào [`src/rendering/EntityRenderer.js`](../src/rendering/EntityRenderer.js).
  - Hỗ trợ tự động lật ngang (`ctx.scale(faceRight ? 1 : -1, 1)`), làm mượt chuyển tiếp giữa các frame bằng *eased sub-frame crossfade blending*, nhịp bước/thở (`walkCycle` tilt + squash-stretch), và **Hit Flash** trắng qua `whiteMaskCache` (offscreen silhouette canvas tạo 1 lần).
- [x] **5.3. Tạo bộ Sprite Sheet đa tư thế & Đồng bộ Vector Fallback (`drawEzreal.js`):**
  - Đã dựng bộ sheet trong suốt **16 khung hình (4×4)** chuẩn [`src/assets/character/ezreal_sheet.png`](../src/assets/character/ezreal_sheet.png) (Hàng 1: 4 frame Idle hít thở; Hàng 2: 4 frame Chạy sải bước; Hàng 3: 4 frame Q/W/E tung găng tia sét; Hàng 4: 4 frame R tụ & bắn Cung Ánh Sáng) kèm hiệu ứng ảnh mờ cyan khi `E`.
  - Đã đồng bộ bảng màu & trang phục [`src/rendering/champions/drawEzreal.js`](../src/rendering/champions/drawEzreal.js) (cổ lông xanh đậm, áo khoác nâu đỏ dáng cropped, áo trắng kim cương vàng, 2 đai đinh tán, găng Ne'zuk + đĩa cyan) làm fallback khi ảnh chưa tải xong.
- [x] **5.4. Lớp VFX Găng Tay Arcane & Chuẩn hóa cho Các Tướng Khác:**
  - Giữ lớp VFX hào quang găng tay cho chế độ single-sprite, tự động căn chỉnh vị trí thanh máu 5 HP (`barOffsetY: -108`) phía trên tóc Ezreal, và sẵn sàng áp dụng `spriteConfig` cho Lux / Yasuo / Zed / 5 tướng vòng ngoài ở các bản cập nhật sau.

---

## Phase 6: Thay Thế Con Trỏ Game Bằng Assets PNG (`src/assets/common/`)

### Phân tích Asset mẫu hiện có
- [`src/assets/common/new_cursor.png`](../src/assets/common/new_cursor.png): `156×154 px` (`Format32bppArgb`), vùng nội dung `(8, 0) → (142, 146)` — **Con Trỏ Mới** (viền kim loại vàng Champagne vát cạnh, lõi tam giác tối, trỏ góc trên-trái tại `~(0.051, 0.015)`).
- [`src/assets/common/old_cursor.png`](../src/assets/common/old_cursor.png): `182×170 px` (`Format32bppArgb`), vùng nội dung `(10, 4) → (176, 168)` — **Con Trỏ Cổ Điển** (găng tay đồng-vàng LoL mùa cũ, đầu ngón trỏ hướng góc trên-trái tại `~(0.055, 0.024)`).

### Checklist Triển Khai
- [x] **6.1. Chuyển `CursorController.js` sang Image Asset + Zero-DOM-Thrash:**
  - Cập nhật [`src/core/AssetLoader.js`](../src/core/AssetLoader.js) preload đầy đủ `new_cursor.png`, `old_cursor.png`, `new_cursor_enemy.png`, `old_cursor_enemy.png`.
  - Trong [`src/ui/CursorController.js`](../src/ui/CursorController.js), thay thế `innerHTML` SVG bằng một phần tử `<img id="lol-cursor-img">` cố định bên trong `#lol-cursor`, chỉ cập nhật `img.src` & kích thước, xóa bỏ `cursorSvgs.js`.
  - Chuẩn hóa kích thước hiển thị gốc (`36px` với `new_cursor.png`, `40px` với `old_cursor.png` & kiếm tấn công) nhân `settings.cursorScale`, giữ GPU `transform: translate3d(x, y, 0) scale(...)`.
- [x] **6.2. Cấu hình Hotspot Pixel Chính Xác & Đổ Bóng Sắc Nét:**
  - Tạo [`src/ui/cursorPresets.js`](../src/ui/cursorPresets.js) với bảng `CURSOR_PRESETS` định nghĩa `{ src, size, hotspotX, hotspotY, hotspotType }` căn chuẩn đầu mũi nhọn / đầu ngón trỏ vào đúng `(this.x, this.y)`.
  - Đã nâng cấp [`src/styles/base.css`](../src/styles/base.css) cho `#lol-cursor img` (`object-fit: contain` + `drop-shadow` sắc nét + hào quang theo trạng thái `enemy` / `attack_move` / `cast`).
- [x] **6.3. Đồng bộ Biến thể Hover Địch, Attack-Move & Cast Crosshair:**
  - Đã tạo 2 asset kiếm tấn công PNG nền trong suốt chuẩn phong cách [`new_cursor_enemy.png`](../src/assets/common/new_cursor_enemy.png) và [`old_cursor_enemy.png`](../src/assets/common/old_cursor_enemy.png) (`160×160`), kèm data-URI `cast_crosshair` sắc nét khi giữ tầm chiêu.
  - Đã cập nhật trực tiếp ảnh xem trước `new_cursor.png` và `old_cursor.png` trong [`index.html`](../index.html) & [`src/styles/modals.css`](../src/styles/modals.css) tại sảnh Lobby.

---

## Phase 7: Tái Thiết Kế Menu & Options Theo UI `src/assets/sample/settings_menu.png`

### Phân tích Ngôn ngữ Thiết Kế từ `settings_menu.png`
- Ảnh tham chiếu [`src/assets/sample/settings_menu.png`](../src/assets/sample/settings_menu.png) (`668×527 px`) thể hiện chuẩn **Hextech Dark Client OPTIONS** của Liên Minh Huyền Thoại:
  - **Khung ngoài (Frame):** Nền tối `#010a13 → #091428` với ánh teal nhẹ ở đỉnh tiêu đề, viền vàng đồng Hextech kép `#785a28` / `#c89b3c`, các góc vát nhẹ kèm nút đóng tròn **`[X]`** viền vàng nhô ở góc trên-phải.
  - **Thanh Tab dọc bên trái (~160px):** Danh sách tab `HOTKEYS`, `VIDEO`, `SOUND`, `INTERFACE`, `GAME`; tab đang chọn có nền chuyển sắc xanh-teal nhạt, chữ sáng `#f0e6d2` và dấu mũi tên kim cương `▸` ở lề trái.
  - **Khung nội dung chính (Scrollable Pane) & Header phụ:** Nút **`Restore Defaults`** (`Khôi phục mặc định`) ở góc trên-phải nội dung, các ô phím cơ học (**`Q W E R`**, **`D F`**) có chân biểu tượng **Quick Cast toggle arrow (`↷`)**, các nút phẳng **`Quick Cast All`** / **`Normal Cast All`**, ô tích vuông viền vàng (`Quick Cast With Indicator`) và thanh cuộn mảnh màu teal `#0a323c → #c89b3c`.
  - **Footer điều khiển đáy bảng:** Bên trái đặt nhóm nút thoát trận (`Exit Game` / `Về Sảnh`, `Chơi Lại`), bên phải đặt cặp nút xác nhận **`Okay`** *(viền vàng sáng)* và **`Cancel`** *(hủy thay đổi chưa lưu)*.

### Checklist Triển Khai
- [x] **7.1. Xây dựng lại Modal Cài Đặt (`#settings-modal`) khớp 1:1 với `settings_menu.png`:**
  - Đã tạo [`src/styles/options-menu.css`](../src/styles/options-menu.css) (nhúng vào [`src/styles/main.css`](../src/styles/main.css)) với `.lol-options-dialog`, `.lol-close-circle`, `.lol-options-sidebar`, `.lol-tab-btn`, `.lol-keycap-card`, `.lol-qc-toggle`, `.lol-square-check` và `.lol-options-footer`.
  - Đã dựng 5 tab trong `#settings-modal` ở [`index.html`](../index.html):
    1. **PHÍM TẮT (`HOTKEYS`):** `Quick Cast All` / `Normal Cast All`, lưới phím **`Q W E R`** & **`D F`** gắn icon chiêu thật + công tắc Quick Cast `↷` từng ô, ô tích `Quick Cast With Indicator` và `Tự tung chiêu đang giữ tầm khi nhấn sang kỹ năng khác`.
    2. **HÌNH ẢNH (`VIDEO`):** Độ phóng đại Camera (`Zoom`), Tốc độ lia Camera, Hạt Năng Lượng Cao Cấp, Hitbox (`C`), Tầm Đánh Thường.
    3. **ÂM THANH (`SOUND`):** Âm lượng SFX & Tắt toàn bộ âm thanh (`sfxMuted`).
    4. **GIAO DIỆN (`INTERFACE`):** Chọn Con trỏ với ảnh thật `new_cursor.png` / `old_cursor.png`, Độ nhạy chuột, Kích thước con trỏ, Raw Input Pointer Lock.
    5. **TRẬN ĐẤU (`GAME`):** Khóa Camera (`Y`), chọn Độ khó AI (`Dễ` / `Thường` / `Khó` / `Thách Đấu`).
- [x] **7.2. Cơ chế Draft / Okay / Cancel & Nút Footer trong `SettingsModalController.js`:**
  - Đã nâng cấp [`src/ui/SettingsModalController.js`](../src/ui/SettingsModalController.js) và tách [`src/ui/HotkeysTabController.js`](../src/ui/HotkeysTabController.js) hỗ trợ chuyển 5 tab mượt, snapshot hoàn tác khi nhấn `Cancel` / `[×]` / `Esc`, giữ lưu khi nhấn `Okay`, đặt lại khi nhấn `Restore Defaults`, và đấu nối `Exit Game` / `Chơi Lại` vào [`src/ui/LobbyController.js`](../src/ui/LobbyController.js).
  - Đã bổ sung `slotQuickCast`, `castOnAnotherPress`, `sfxMuted` vào [`src/config/constants.js`](../src/config/constants.js), [`src/config/settingsStore.js`](../src/config/settingsStore.js), [`src/core/InputManager.js`](../src/core/InputManager.js) và [`src/audio/SoundSynthesizer.js`](../src/audio/SoundSynthesizer.js).
- [x] **7.3. Tái thiết kế Menu Bắt Đầu (`#start-modal`) đồng bộ phong cách `settings_menu.png`:**
  - Đã đồng bộ khung nền `#010a13`, viền vàng `#785a28 → #c89b3c`, ánh sáng teal và nút bevel `.lol-flat-btn` trong [`src/styles/modals.css`](../src/styles/modals.css) & [`index.html`](../index.html).
  - Thẻ tướng Ezreal hiển thị ảnh tạo hình [`src/assets/character/ezreal.png`](../src/assets/character/ezreal.png) + nhãn `5 HP`, và thẻ Con trỏ hiển thị trực tiếp `new_cursor.png` & `old_cursor.png`.

---

## Phase 8: Thay Icon Rank PNG (`src/assets/rank/`) & Tinh Gọn Settings Menu

- [x] **8.1. Tích hợp 10 Huy Hiệu Rank Nền Trong Suốt:**
  - Cập nhật [`src/config/ranks.js`](../src/config/ranks.js) gắn đường dẫn `iconUrl` cho đủ 10 bậc (`iron.png` → `grand-master.png` → `challenger.png`) và preload qua [`src/core/AssetLoader.js`](../src/core/AssetLoader.js).
  - Hiển thị `#top-rank-icon` trên Top HUD ở [`index.html`](../index.html), [`src/styles/hud.css`](../src/styles/hud.css) và [`src/ui/HudController.js`](../src/ui/HudController.js) với *dirty-check* theo `rank.id`.
  - Thay vòng chữ `#go-rank-badge` trong `#gameover-modal` bằng huy hiệu PNG cỡ lớn `#go-rank-icon` ở [`index.html`](../index.html), [`src/styles/modals.css`](../src/styles/modals.css) và [`src/ui/LobbyController.js`](../src/ui/LobbyController.js).
- [x] **8.2. Rà soát & Tinh gọn Settings Menu (`#settings-modal`):**
  - Biến toàn bộ thẻ keycap `Q W E R D F` trong [`HotkeysTabController.js`](../src/ui/HotkeysTabController.js) & [`index.html`](../index.html) thành nút toggle Quick Cast / Normal Cast thống nhất, xóa bỏ vùng bấm chết gây hiểu nhầm remap phím.
  - Ẩn các nút thao tác trong trận (`Về Sảnh`, `Chơi Lại` — class `.lol-match-only`) khi mở Settings từ Sảnh chính lúc chưa vào trận, và Việt hóa đồng nhất toàn bộ nút trong Options.

---

## Phase 9: Cân Bằng AI, Chống Chain-CC & Thêm Phép Bổ Trợ Thanh Tẩy (`Cleanse`)

- [x] **9.1. Cân bằng lại `DIFFICULTY_PROFILES` & Thời lượng Trói:**
  - Giãn nhịp ra chiêu gốc (`easy: 2.35s`, `normal: 1.75s`, `hard: 1.30s`, `challenger: 0.96s`), giới hạn hệ số tăng tốc theo thời gian (`speedUpFloor: 0.65–0.78`), thêm `windupMult` để cảnh báo rõ ràng ở Dễ/Thường và hạ tỉ lệ né tool của bot mục tiêu (`challenger: 78%`).
- [x] **9.2. Cơ chế Anti-Chain-CC (`AISystem.js`, `Champion.js`, `CombatSystem.js`, `CombatResolver.js`):**
  - Giới hạn số chiêu địch tối đa đang hoạt động (`maxSimultaneousHazards`: `1 / 2 / 2 / 3`).
  - AI tạm hoãn dồn chiêu khi người chơi đang bị Trói (`rootTimer > 0`) hoặc vừa trúng đạn (`recentHitGraceTimer > 0`), và tự động cấp `1.2s` miễn nhiễm CC sau khi hết trói tự nhiên.
- [x] **9.3. Thêm Phép Bổ Trợ Thanh Tẩy (`summoner_cleanse`):**
  - Bấm được ngay cả khi đang bị Trói/Cast, giải ngay lập tức khống chế, cấp `1.8s` kháng CC (`ccImmuneTimer`), tăng nhẹ tốc chạy và nháy sáng nhắc bấm trên HUD khi bị trói.

---

## Phase 10: Chọn Phép D/F Tự Do & Màn Chọn Tướng Theo `src/assets/sample/choose_champion.png`

- [x] **10.1. Bố cục Hextech Draft Pick (`#start-modal` & `draft-lobby.css`):**
  - Lấy ngôn ngữ thiết kế vòng tròn trung tâm & thanh tiêu đề từ [`src/assets/sample/choose_champion.png`](../src/assets/sample/choose_champion.png): giữ duy nhất **Ezreal & Lux**, chỉ hiển thị **1 dòng Player (MID)** bên trái và loại bỏ hoàn toàn bảng ngọc.
- [x] **10.2. Chọn Phép Bổ Trợ D/F Tự Do (`DraftSummonerPicker.js`):**
  - Click vào ô `D` hoặc `F` để bật Popover chọn cả 5 phép (`Tốc Biến`, `Tốc Hành`, `Hồi Máu`, `Lá Chắn`, `Thanh Tẩy`) cho bất kỳ phím nào, tự động hoán đổi nếu chọn trùng ô còn lại.

---

## Phase 11: Mở Rộng Nội Dung Gameplay & Luyện Phản Xạ Chuyên Sâu *(Kế tiếp)*

- [ ] **11.1. Mở rộng Kho Tướng Người Chơi (5 HP):**
  - Thêm **Ahri** (*Q Quả Cầu Ma Thuật 1 HP đi-về, W 1 HP, E Hôn Gió 1 HP + Khống chế, R Phi Hồ 3 lần lướt 1 HP*), **Yasuo** (*Q Bão Kiếm, W Tường Gió chặn đạn của 5 tướng vòng ngoài*) và **Zed** (*W Phân Thân + Q Phi Tiêu*).
- [ ] **11.2. Mở rộng 5+ Tướng Địch Đi Tuần Vòng Ngoài (ẩn trong Bụi Cỏ Bờ Sông):**
  - Thêm **Pyke** (*Q Đâm Lao Kéo*), **Xerath** (*Q Xung Kích Năng Lượng xuyên xa có tia cảnh báo*) và **Vel'Koz** (*Q Phân Hạch Plasma tách góc 90°*), tự động áp dụng cơ chế ẩn thân khi đi vào `BUSH_ZONES`.
- [ ] **11.3. Chế độ Luyện Phản Xạ Đặc Biệt & Phân Tích Dữ Liệu:**
  - **Flash-Only Drill:** Khóa chuột phải di chuyển, luyện phản xạ Tốc Biến (`D`/`F`) né chiêu tốc độ cao.
  - **Dodge Heatmap & Telemetry:** Thống kê xu hướng lách trái/phải, thời gian phản xạ trung bình (ms) sau khi hoàn thành ván đấu ở `#gameover-modal`.
