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
| **Phase 10** | Màn Chọn Tướng Draft ban đầu & Chọn D/F Tự Do | [`src/assets/sample/choose_champion.png`](../src/assets/sample/choose_champion.png) | `index.html`, `draft-lobby.css`, `DraftSummonerPicker.js`, `LobbyController.js` |
| **Phase 11** | Tái cân bằng tốc độ chuẩn **tỉ lệ LoL (`0.54×`)**, mở rộng Arena, **1 Lính + 1 Tướng** & **1 thang độ khó tăng dần** | Số liệu LoL Wiki (`hitbox 65u → 35px`) | `difficultyCurve.js`, `constants.js`, `champions.data.js`, `skills.data.js`, `perimeterCasters.data.js`, `WaveSystem.js`, `AISystem.js`, `SkillCastSystem.js`, `HudController.js` |
| **Phase 12** | Luồng 2 màn hình chuẩn **League Client**: Màn Chọn Chế Độ (`choose_mode.png`) $\rightarrow$ Màn Chọn Tướng (`choose_champion.png`) sạch tính năng thừa | [`src/assets/sample/choose_mode.png`](../src/assets/sample/choose_mode.png), [`choose_champion.png`](../src/assets/sample/choose_champion.png) | `index.html`, `src/styles/lol-client.css`, `LobbyController.js`, `DraftSummonerPicker.js`, `SettingsModalController.js` |
| **Phase 13** | Pipeline **2.5D Painted Sprite Sheet (Nano Pro + Python Auto-Align)** mượt cho toàn bộ Tướng & Lính | [`src/assets/character/ezreal_sheet.png`](../src/assets/character/ezreal_sheet.png) | `tools/align_spritesheet.py`, `SpriteCharacterRenderer.js`, `EntityRenderer.js`, `src/assets/character/` |
| **Phase 14** | Chuẩn Hóa **Kỹ Năng LoL 1:1** (Thresh Q, Blitz Q, Lux Q/W/E/R, Nidalee Q, Ezreal Passive) & **Độ Khó Theo `enemySkillsCast`** | LoL Wiki Official Stats (`0.54×` scale) | `difficultyCurve.js`, `perimeterCasters.data.js`, `skills.data.js`, `TetherSystem.js`, `AISystem.js`, `CombatSystem.js`, `SkillCastSystem.js` |
| **Phase 15** | Bộ **2.5D Skill VFX Sprite Sheets** (`src/assets/vfx/`) & Hoàn Tất `nidalee_sheet.png` | `src/assets/vfx/*.png`, `nidalee_sheet.png` | `tools/align_spritesheet.py`, `vfxSprites.data.js`, `SpriteVfxRenderer.js`, `VfxRenderer.js`, `AssetLoader.js` |
| **Phase 16** | **Tối Ưu 144 FPS & Cảm Giác Combo**: Input Buffering `0.20s`, Offscreen Glow Cache, Swept Collision & Zero-GC | Engine Profiling & Chromium Canvas2D | `InputManager.js`, `Champion.js`, `GlowSpriteCache.js`, `VfxRenderer.js`, `CollisionSystem.js`, `SceneRenderer.js` |
| **Phase 17** | Thêm Tướng mới (Ahri, Yasuo, Zed), Boss vòng ngoài (Pyke, Xerath, Vel'Koz) & Telemetry phản xạ (`ms`) | *Dựa trên Data Registry hiện có* | `src/data/`, `src/rendering/champions/`, `MatchSession.js`, `LobbyController.js` |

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

## Phase 11: Tái Cân Bằng Gameplay Chuẩn Tỉ Lệ LoL, Mở Rộng Arena & 1 Thang Độ Khó Tăng Dần *(Ưu tiên kế tiếp)*

### Bối cảnh & Tỉ lệ chuẩn hóa (`hitbox 65 LoL units → 35 px ≈ 0.54×`)
- Tốc chạy (`260 px/s`), `castTime` (`0.14s–0.18s`), tốc độ đạn (`1380 px/s` / `980 px/s`) và tốc đánh (`1.35/s`) hiện tại đều nhanh vượt chuẩn LoL `~30%–65%`, cộng thêm sân di chuyển nhỏ (`ARENA_RX: 410`) và đẻ 6 lính tụm một lúc gây sai logic game.

### Checklist Triển Khai
- [x] **11.1. Chuẩn hóa Tốc chạy, Cast Time & Tốc độ Đạn theo tỉ lệ LoL `0.54×`:**
  - Đã cập nhật [`src/data/champions.data.js`](../src/data/champions.data.js): `ezreal` (`moveSpeed: 180`, `attackSpeed: 0.95`), `lux` (`moveSpeed: 185`, `attackSpeed: 0.90`).
  - Đã cập nhật [`src/data/skills.data.js`](../src/data/skills.data.js): chuẩn hóa `castTime` (`Q/W/E ≈ 0.24s–0.25s`, `R ≈ 0.95s`) và `speed` (`Ezreal Q: 1020`, `W: 900`, `R: 1040`; `Lux Q: 660`, `E delay: 0.60s`), hạ tốc đạn đánh thường trong [`SkillCastSystem.js`](../src/systems/SkillCastSystem.js) (`1320 → 960 px/s`).
  - Đã cập nhật [`src/data/perimeterCasters.data.js`](../src/data/perimeterCasters.data.js): hạ tốc đạn địch về tỉ lệ thực (`Lux Q: 580`, `Morgana Q: 540`, `Blitz Q: 780`, `Thresh Q: 760`, `Nidalee Q: 640`) và nâng tầm bắn `range` lên `1280–1450` khớp sân đấu rộng.
- [x] **11.2. Mở rộng Vùng Di Chuyển (`WORLD`) & Sửa Logic Spawn `1 Lính + 1 Tướng`:**
  - Đã cập nhật [`src/config/constants.js`](../src/config/constants.js): mở rộng `ARENA_RX: 410 → 620`, `ARENA_RY: 295 → 430` (diện tích ~2.2×), đẩy vành đai bot tuần tra ra `PATROL_RX: 465 → 730`, `PATROL_RY: 335 → 510`, điều chỉnh `BUSH_ZONES` và `CAMERA_CONFIG` (`LOCK_FOLLOW_FACTOR: 0.52`, `MAX_PAN_X: 560`, `MAX_PAN_Y: 380`).
  - Đã refactor [`src/systems/WaveSystem.js`](../src/systems/WaveSystem.js): bỏ sinh đoàn 6 lính (`MELEE_WAVE_POSITIONS` / `CASTER_WAVE_POSITIONS`); luôn chỉ giữ **tối đa 1 Lính địch** (luân phiên `Cận Chiến 4 HP` ↔ `Đánh Xa 3 HP`) và **1 Tướng mục tiêu** (`Yasuo` ↔ `Zed`), khi hạ lính tự hồi sinh 1 con mới sau `1.2s` ở vị trí thoáng.
  - Đã mở rộng giới hạn di chuyển của bot `Yasuo/Zed` trong [`src/systems/AISystem.js`](../src/systems/AISystem.js) theo `ARENA_RX/RY` mới.
- [x] **11.3. Xóa 4 Độ Khó Thủ Công → 1 Thang Độ Khó Tự Tăng Dần Duy Nhất (`difficultyCurve.js`):**
  - Đã tạo [`src/config/difficultyCurve.js`](../src/config/difficultyCurve.js) với hàm `getDifficultyState(timeSurvived, score)` trả về `{ tier, hazardInterval, hazardSpeedMult, windupMult, maxSimultaneousHazards, botDodgeChance, botReactionCooldown }`: khởi đầu êm (`Cấp 1`: `2.50s/chiêu`, `windupMult 1.25x`, `maxSimultaneousHazards: 1`), tăng dần đều theo thời gian/điểm tới `Cấp 10` (`1.05s/chiêu`, `windupMult 0.88x`, `maxSimultaneousHazards: 3`), giữ nguyên cơ chế **Anti-Chain-CC**.
  - Đã xóa `DIFFICULTY_PROFILES` & `difficulty` khỏi [`constants.js`](../src/config/constants.js), bỏ cụm nút `.diff-choice-btn` khỏi Settings & Lobby, đồng thời hiển thị `Cấp Cường Độ` (`#top-intensity`, `Cấp 1` → `Cấp 10`) trên Top HUD ở [`HudController.js`](../src/ui/HudController.js).

---

## Phase 12: Luồng 2 Màn Hình Chuẩn League Client (`choose_mode.png` → `choose_champion.png`)

### Phân tích 2 Ảnh Mẫu Chính Thức
1. **Màn Hình 1 — Chọn Chế Độ ([`src/assets/sample/choose_mode.png`](../src/assets/sample/choose_mode.png)):**
   - Nền cảnh Summoner's Rift phủ gradient xanh đen Hextech `#010a13 → #061824`.
   - Thanh đầu tối giản: chỉ giữ tab đang chọn **`LUYỆN TẬP`** (bỏ sạch PVP / Co-op / Custom / Trophy thừa) và nút **`⚙ Cài Đặt`** góc phải.
   - Khu vực chính hiển thị **3 Cột Huy Hiệu Chế Độ** đặt ngang nhau đúng phong cách `SUMMONER'S RIFT / ARAM / SPELLBOOK`:
     1. **`TẬP NÉ CHIÊU`** *(chỉ né kỹ năng địch, mở khóa E & D/F)*
     2. **`TẬP XÀI SKILL`** *(tập tung chiêu vào 1 Lính + 1 Tướng mục tiêu)*
     3. **`THỰC CHIẾN MID`** *(kết hợp Né chiêu + 1 Lính + 1 Tướng, độ khó tăng dần)*
   - Dưới đường kẻ ngang mờ: mô tả ngắn + các dòng quy tắc gắn ký hiệu kim cương vàng `◈` của chế độ đang chọn (không tạo nút phụ giả).
   - Giữa đáy màn hình: nút **`XÁC NHẬN` (`CONFIRM`)** vát góc viền cyan `#0ac8b9` kèm nút tròn trái kiểu LoL Client; bấm vào sẽ chuyển mượt sang Màn Hình 2.
2. **Màn Hình 2 — Chọn Tướng ([`src/assets/sample/choose_champion.png`](../src/assets/sample/choose_champion.png)):**
   - **Nền Splash Art toàn khung:** Tự động đổi ảnh Splash Art HD (`Ezreal_0.jpg` / `Lux_0.jpg`) phủ tối sang trọng theo tướng đang chọn.
   - **Thanh đỉnh:** Tiêu đề `CHỌN TƯỚNG ĐƯỜNG GIỮA` + thanh vạch chuyển sắc vàng-đỏ, nút `‹ Đổi Chế Độ` quay về Màn 1 bên trái, nút `⚙ Cài Đặt` bên phải.
   - **Cột trái — Chỉ 1 dòng Player duy nhất:** Avatar tròn **chân dung cận mặt DataDragon** (`Ezreal.png` / `Lux.png`, không dùng sprite toàn thân bé xíu), nhãn `ĐANG CHỌN • MID` + tên tướng. **Xóa sạch** khung `Độ Khó AI` và danh sách chữ `Bộ Chiêu Thức`.
   - **Vòng tròn trung tâm:** Giữ đúng vòng đồng hồ chia độ Hextech của `choose_champion.png`, chỉ hiển thị **2 ô chân dung vuông lớn của `Ezreal` và `Lux`** (không nhồi 4 badge chiêu vào trong ô ảnh, không có tướng chưa làm).
   - **Xóa sạch cột phải thừa:** Đưa `Kiểu Con Trỏ` và `Độ Nhạy Chuột` về duy nhất trong `⚙ Cài Đặt -> Giao Diện`; xóa hộp `Mục Tiêu & Nguy Hiểm` và 5 dòng địch trống.
   - **Thanh đáy (không có Bảng Ngọc & Chat):** Nút **`KHÓA TƯỚNG` (`LOCK IN`)** nổi bật chính giữa kèm **2 ô vuông Phép Bổ Trợ `D` & `F` + `⇄`** bấm mở popover chọn tự do cả 5 phép (`Tốc Biến`, `Tốc Hành`, `Hồi Máu`, `Lá Chắn`, `Thanh Tẩy`).

### Checklist Triển Khai
- [x] **12.1. Tạo hệ thống CSS League Client ([`src/styles/lol-client.css`](../src/styles/lol-client.css)):**
  - Đã thay thế `draft-lobby.css` bằng `lol-client.css` (nhúng trong `main.css`), dựng chuẩn màu LCU (`#010a13`, `#091428`, `#c8aa6d`, `#0ac8b9`, `#f0e6d2`) cho cả `#mode-select-screen` (khớp `choose_mode.png`) và `#champ-select-screen` (khớp `choose_champion.png`).
- [x] **12.2. Xây dựng luồng chuyển màn hình trong [`index.html`](../index.html) & [`LobbyController.js`](../src/ui/LobbyController.js):**
  - Đã dựng Màn 1 (`#mode-select-screen`) chọn 1 trong 3 chế độ → bấm `XÁC NHẬN` → chuyển sang Màn 2 (`#champ-select-screen`) với Splash Art động, 1 dòng Player cận mặt DataDragon, 2 ô vuông Ezreal/Lux, thanh D/F tự do → bấm `KHÓA TƯỚNG` → vào trận; hỗ trợ nút `‹ Đổi Chế Độ` quay lại Màn 1 và đóng popover D/F sạch sẽ.
  - Đã đưa toàn bộ chỉnh `Kiểu Con Trỏ` & `Độ Nhạy Chuột` tập trung duy nhất trong `#settings-modal` (xóa `start-cursor-sens` trùng lặp khỏi `SettingsModalController.js`).

---

## Phase 13: Nâng Cấp Pipeline 2.5D Painted Sprite Sheet (Nano Pro + Auto-Align) Cho Toàn Bộ Nhân Vật

### Phương án kỹ thuật đã chốt (Lựa chọn A — 2.5D Painted Sprite đồng bộ với `midlane_map.jpg`)
- Hiện tại chỉ có `Ezreal` dùng sprite PNG, toàn bộ các nhân vật còn lại (`Lux`, `Yasuo`, `Zed`, `Morgana`, `Blitzcrank`, `Thresh`, `Nidalee`, `Minions`) đang vẽ bằng hình học Canvas 2D vector.
- Để spritesheet gen từ AI (**Nano Pro**) chạy **mượt thực sự không rung giật**, mọi sheet mới bắt buộc đi qua pipeline 4 bước: *Ảnh Reference chuẩn $\rightarrow$ Nano Pro gen lưới nền Chroma-key đồng nhất $\rightarrow$ Script Python tách nền + khử viền `defringe` $\rightarrow$ Auto Foot-Anchor Align (khóa chung trục chân `bottomY` + tâm `centerX` + chiều cao trên mọi frame)*.

### Checklist Triển Khai
- [x] **13.1. Tạo công cụ chuẩn hóa hậu kỳ [`tools/align_spritesheet.py`](../tools/align_spritesheet.py):**
  - Đã xây dựng script Python + Pillow tự động cắt lưới (`4×4` / `2×2`), tách nền chroma-key (`green`/`magenta`/`white`/`auto`) bằng border flood-fill + khử viền `defringe` 2 lớp + lọc nhiễu, căn chuẩn tuyệt đối vị trí chân (`post_foot_drift=0px`) và tâm thân dưới, hỗ trợ `--pixel-art`, đồng thời chuẩn hóa lại `src/assets/character/ezreal_sheet.png`.
- [x] **13.2. Nâng cấp [`SpriteCharacterRenderer.js`](../src/rendering/SpriteCharacterRenderer.js), [`EntityRenderer.js`](../src/rendering/EntityRenderer.js), [`HealthBarRenderer.js`](../src/rendering/HealthBarRenderer.js) & [`AssetLoader.js`](../src/core/AssetLoader.js):**
  - Đã gỡ bỏ mờ bóng ma (*ghost crossfade blending*) khi chuyển bước chạy để khung hình sắc nét ở 60–144 FPS, thêm tùy chọn `pixelArt` (`imageSmoothingEnabled`) và tạo factory chung [`src/data/sprites.data.js`](../src/data/sprites.data.js).
  - Đã mở rộng `EntityRenderer` và `AssetLoader` hỗ trợ `spriteConfig` cho **Player (`Ezreal`, `Lux`)**, **Tướng mục tiêu (`Yasuo`, `Zed`)**, **Bot vòng ngoài** và **Lính (`melee`, `caster`)**, đồng bộ chiều cao header trên đầu tướng (vẫn giữ fallback vector nếu thiếu ảnh).
- [x] **13.3. Sản xuất & Tích hợp Sprite Sheet đồng bộ (AI Image Generator + `align_spritesheet.py`):**
  - Đợt 1 *(hoàn tất 5/5)*: **`Lux`**, **`Yasuo`**, **`Zed`**, **`Minion Cận Chiến`**, **`Minion Đánh Xa`** — tất cả đã căn chân `0px` drift & tích hợp.
  - Đợt 2 *(hoàn tất 3/4)*: **`Morgana`**, **`Blitzcrank`**, **`Thresh`** đã căn chân `0px` drift & tích hợp; riêng **`Nidalee`** tạm giữ fallback vector [`drawNidalee.js`](../src/rendering/champions/drawNidalee.js) do công cụ tạo ảnh chạm hạn mức quota HTTP 429 (chỉ cần chạy lại `align_spritesheet.py` khi có ảnh để ghép vào).

---

## Phase 14: Chuẩn Hóa Kỹ Năng LoL 1:1 & Độ Khó Thuần Theo Số Skill Bot Đã Cast (`enemySkillsCast`) *(Đã hoàn tất)*

### Mục tiêu
- Trả lại đúng bản chất cơ chế, thời gian cast (`castTime`/`windup`), tốc độ đạn và tầm kỹ năng (`range` quy đổi chuẩn `0.54×` từ LoL Wiki) cho toàn bộ 5 Bot vòng ngoài và 2 tướng người chơi (`Ezreal`, `Lux`).
- Đổi độ khó sang tăng **tần suất ra chiêu (`hazardInterval`) & số chiêu đồng thời (`maxSimultaneousHazards`) thuần túy dựa trên số kỹ năng bot đã tung (`enemySkillsCast`)** — bất biến với điểm số, cách né hay thời gian trôi, giữ nguyên 100% tốc độ đạn & thời gian cast chuẩn LoL.

### Checklist Triển Khai
- [x] **14.1. Độ khó `Cast-Count Tempo Scaling` ([`difficultyCurve.js`](../src/config/difficultyCurve.js), [`MatchSession.js`](../src/core/MatchSession.js), [`HudController.js`](../src/ui/HudController.js)):**
  - Đã chuyển `getDifficultyState({ enemySkillsCast, playerSkillsCast, usePlayerCasts })` tính bậc cường độ `Cấp 1 → 10` (`hazardInterval: 2.35s → 0.68s`, `maxSimultaneousHazards: 1 → 4`) thuần theo `stats.enemySkillsCast`, giữ cố định `hazardSpeedMult = 1.0` & `windupMult = 1.0`.
  - Đã cập nhật Top HUD `#top-intensity` hiển thị trực quan `Cấp X • Y Chiêu` (chế độ `Tập Xài Skill` tăng độ lách của bot mục tiêu theo số chiêu người chơi đã tung).
- [x] **14.2. Chuẩn hóa 5 Tướng Địch Vòng Ngoài & Tether/Range Spacing ([`perimeterCasters.data.js`](../src/data/perimeterCasters.data.js), [`PerimeterCaster.js`](../src/entities/PerimeterCaster.js), [`TetherSystem.js`](../src/systems/TetherSystem.js), [`AISystem.js`](../src/systems/AISystem.js)):**
  - **Thresh `Q` (*Án Tử*):** Windup `0.50s` **giấu hướng** (không xoay mặt, ẩn mũi tên vàng trên đất), `range: 620`, `speed: 1020`, `radius: 38`; trúng đích gắn dây xích `1.35s` và **giật kéo mượt 2 nhịp (`2 tugs`)** về phía Thresh (bấm `Thanh Tẩy` cắt đứt xích ngay).
  - **Blitzcrank `Q` (*Bàn Tay Hỏa Tiễn*):** `windup: 0.25s`, `range: 625`, `speed: 970`, `radius: 38`; trúng đích **kéo trượt tốc độ cao (`1450 px/s`)** về sát trước mặt Blitzcrank (giới hạn an toàn trong Arena).
  - **Morgana `Q` (*Khóa Bóng Tối*):** `windup: 0.25s`, `range: 710`, `speed: 650`, `radius: 38`, trói `1.25s`.
  - **Nidalee `Q` (*Phóng Lao*):** `windup: 0.25s`, `range: 820`, `speed: 700`, hitbox mũi lao mảnh `radius: 20`, sát thương `2 HP` ở tầm xa (`> 480 px`).
  - **Lux Địch `Q / E / R`:** `Q` (`range: 680`, `speed: 650`), `E` **bay quả cầu từ vị trí Lux tới điểm rơi (`650 px/s`)** tạo vùng làm chậm trước khi nổ, `R` tụ đúng `1.00s`, `radius: 42`.
  - `AISystem` chọn bot & chiêu dựa trên khoảng cách thật (`dist <= range * 0.96`) để luyện **Tether / Spacing**, và tăng `stats.enemySkillsCast++` mỗi lần bot tung chiêu.
- [x] **14.3. Chuẩn hóa Bộ Kỹ Năng Người Chơi (`Ezreal` & `Lux` — [`skills.data.js`](../src/data/skills.data.js), [`SkillCastSystem.js`](../src/systems/SkillCastSystem.js), [`Projectile.js`](../src/entities/Projectile.js), [`CombatSystem.js`](../src/systems/CombatSystem.js)):**
  - **Ezreal:** Chuẩn hóa tầm & tốc độ `Q/W/E/R` (`R` tụ `1.00s`); bổ sung **Nội tại Pháp Lực Gia Tăng** (`+10%` tốc đánh mỗi lần chiêu trúng đích, tối đa `5 stack = +50%` trong `6s`, hiện số stack trên `#hud-passive-stacks`).
  - **Lux `Q`:** Xuyên qua mục tiêu đầu tiên và trói tối đa **2 mục tiêu (`maxTargets: 2`)**.
  - **Lux `W`:** Ném **gậy ánh sáng boomerang (`620 px`)** bay đi rồi quay ngược về vị trí thực của Lux — nhận `+1 Giáp` lúc ném và `+1 Giáp` (tối đa `2 ô`) khi hứng gậy quay về.
  - **Lux `E`:** Bay thành quả cầu ánh sáng (`650 px/s`) tới điểm chỉ định, làm chậm mục tiêu trong vùng và cho phép **bấm `E` lần 2 (`Recast E2`, hỗ trợ xếp hàng ngay khi cầu đang bay) để kích nổ ngay**.
  - **Lux `R`:** Tụ đúng `1.00s`, tia chuẩn `radius: 42`, kích nổ dấu ấn Chói Lòa cũ rồi gắn lại dấu ấn mới.

---

## Phase 15: Bộ 2.5D Skill VFX Sprite Sheets & Pipeline `--mode vfx` *(Đã hoàn tất)*

- [x] **15.1. Mở rộng [`tools/align_spritesheet.py`](../tools/align_spritesheet.py) với chế độ `--mode vfx` & `--bg black`:**
  - Đã bổ sung chế độ `--mode vfx` căn chuẩn **trọng tâm quang học `(0.5, 0.5)`** cho đạn xoay 360°, cùng bộ tách nền đen phát sáng (`--bg black`) giữ nguyên lõi kim loại tối và khử viền xám (`alpha feather + RGB unpremultiply`).
- [x] **15.2. Sản xuất & Tích hợp Bộ 3 Sprite Sheet Kỹ Năng (`src/assets/vfx/`):**
  - Đã tạo script dựng VFX 2.5D siêu mẫu 4× [`tools/render_vfx_sheets.py`](../tools/render_vfx_sheets.py) xuất 3 bộ PNG trong suốt `512×512` (`2×2 @ 256px`, `cornerA = 0`): [`ezreal_vfx_sheet.png`](../src/assets/vfx/ezreal_vfx_sheet.png), [`lux_vfx_sheet.png`](../src/assets/vfx/lux_vfx_sheet.png), [`caster_vfx_sheet.png`](../src/assets/vfx/caster_vfx_sheet.png) *(đồng thời tương thích thay 1-1 với sheet AI khi có ảnh mới qua `align_spritesheet.py --mode vfx`)*.
  - Đã xây dựng [`src/data/vfxSprites.data.js`](../src/data/vfxSprites.data.js) & [`src/rendering/SpriteVfxRenderer.js`](../src/rendering/SpriteVfxRenderer.js), tích hợp vào [`VfxRenderer.js`](../src/rendering/VfxRenderer.js), [`EntityRenderer.js`](../src/rendering/EntityRenderer.js) & [`AssetLoader.js`](../src/core/AssetLoader.js) (hỗ trợ 13 hiệu ứng đạn/vòng/boomerang/lồng trói + dây mắt xích ghép liên hoàn cho Thresh/Blitz).
  - *(Lưu ý: `nidalee_sheet.png` tạm giữ fallback vector [`drawNidalee.js`](../src/rendering/champions/drawNidalee.js) do dịch vụ AI tạo ảnh đang báo quá tải `HTTP 503 UNAVAILABLE`.)*

---

## Phase 16: Tối Ưu 144 FPS & Cảm Giác Combo (Input Buffer + Glow Cache + Swept Collision) *(Đã hoàn tất)*

- [x] **16.1. Input Buffering `0.20s` ([`InputManager.js`](../src/core/InputManager.js), [`Champion.js`](../src/entities/Champion.js), [`MatchSession.js`](../src/core/MatchSession.js)):**
  - Đã lưu lệnh kỹ năng bấm trong lúc đang khóa cast (`castLockTimer > 0`) với cửa sổ `0.20s` (`bufferedCommand`) để tự động tung ngay frame đầu tiên sau khi hết khóa cast (combo `W→Q`, `E→Q` không bị nuốt phím; tự hủy sau `0.20s` hoặc khi bấm phím `S`).
- [x] **16.2. Gỡ bỏ `ctx.shadowBlur` bằng Offscreen [`GlowSpriteCache.js`](../src/rendering/GlowSpriteCache.js) & Zero-GC:**
  - Đã thay toàn bộ `ctx.shadowBlur` trong [`VfxRenderer.js`](../src/rendering/VfxRenderer.js), [`SpriteVfxRenderer.js`](../src/rendering/SpriteVfxRenderer.js) và [`EntityRenderer.js`](../src/rendering/EntityRenderer.js) bằng bộ đệm radial glow sprite `64×64` tạo sẵn; loại bỏ cấp phát mảng/object mỗi frame trong [`CombatSystem.js`](../src/systems/CombatSystem.js), [`SceneRenderer.js`](../src/rendering/SceneRenderer.js) và [`AISystem.js`](../src/systems/AISystem.js).
- [x] **16.3. Swept Segment-Circle Collision ([`CollisionSystem.js`](../src/systems/CollisionSystem.js), [`Projectile.js`](../src/entities/Projectile.js), [`CombatSystem.js`](../src/systems/CombatSystem.js)):**
  - Đã bổ sung `pointToSegmentPointsDist` & `sweptCircleHit` quét đoạn đường `(prevX, prevY) → (x, y)` cho toàn bộ đạn bay của Player và Địch, đảm bảo mũi lao Nidalee mảnh `20 px` không bao giờ xuyên hitbox ngay cả ở khóa `30 FPS` hay giật khung hình.

---

## Phase 17: Mở Rộng Kho Tướng Mid, Boss Vòng Ngoài & Telemetry Phản Xạ *(Đã hoàn tất)*

- [x] **17.1. Mở rộng Kho Tướng Người Chơi (5 HP):**
  - Đã thêm **Ahri** (*Q Quả Cầu Ma Thuật 1+1 HP đi-về, W Lửa Hồ Ly + tốc chạy, E Hôn Gió trói + dấu ấn, R Phi Hồ 3 lần lướt 0 mana cho lần 2–3*), **Yasuo** (*Q Bão Kiếm lần 3 phóng Lốc Xoáy, W Tường Gió chặn đứng toàn bộ đạn địch, E Quét Kiếm, R Trăn Trối*) và **Zed** (*W Phân Thân + bấm W2 hoán đổi vị trí + Q/E đồng bộ từ Phân Thân, R Dấu Ấn Tử Thần*) trong [`champions.data.js`](../src/data/champions.data.js), [`extraSkills.data.js`](../src/data/extraSkills.data.js), [`ExtraSkillExecutor.js`](../src/systems/ExtraSkillExecutor.js), [`SpecialSkillSystem.js`](../src/systems/SpecialSkillSystem.js) và màn Chọn Tướng [`index.html`](../index.html).
- [x] **17.2. Mở rộng Tướng Địch Đi Tuần Vòng Ngoài (ẩn trong Bụi Cỏ Bờ Sông):**
  - Đã thêm **Pyke** (*Q Đâm Thấu Xương kéo*), **Xerath** (*Q Xung Kích Năng Lượng tia xuyên xa có cảnh báo*) và **Vel'Koz** (*Q Phân Hạch Plasma tách vuông góc 90° thành 2 tia*) vào [`perimeterCasters.data.js`](../src/data/perimeterCasters.data.js), [`drawBossCasters.js`](../src/rendering/champions/drawBossCasters.js) và bộ sheet VFX [`phase17_vfx_sheet.png`](../src/assets/vfx/phase17_vfx_sheet.png).
- [x] **17.3. Chế độ Flash-Only Drill & Phân Tích Phản Xạ (`ms`):**
  - **Flash-Only Drill (`flash_drill`):** Khóa di chuyển chuột phải, giảm hồi chiêu Tốc Biến xuống `3.0s`, tích hợp thành cột chế độ thứ 4 trên màn Chọn Chế Độ.
  - **Telemetry Phản Xạ ([`TelemetryTracker.js`](../src/systems/TelemetryTracker.js) & [`LobbyController.js`](../src/ui/LobbyController.js)):** Đo thời gian phản xạ trung bình (`ms`), xu hướng lách Trái/Phải (`%`) và tướng khắc tinh (tỉ lệ né thấp nhất) hiển thị trực tiếp trên `#gameover-modal`.
