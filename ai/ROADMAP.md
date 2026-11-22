# Refactoring & Scaling Roadmap (`ai/ROADMAP.md`)

Tài liệu này là lộ trình thực thi chi tiết để **refactor toàn bộ mã nguồn hiện tại (`index.html`, `assets/`, `css/`, `js/`) vào thư mục `src/`** theo kiến trúc chuẩn hiện đại (ES Modules, Domain-Driven Separation, Data-Oriented, 60–144 FPS) và định hướng mở rộng trong tương lai.

---

## 1. Bảng Ánh Xạ Di Chuyển File (`Root -> src/`)

Mọi file đang nằm rải rác ở thư mục gốc sẽ được chia nhỏ và chuẩn hóa vào `src/` theo bảng ánh xạ 1-1 dưới đây:

| File Hiện Tại (Legacy) | Các File Mục Tiêu Trong `src/` (Modern Modular) | Mục Tiêu Refactor & Tinh Gọn |
| :--- | :--- | :--- |
| `assets/midlane_map.jpg` | `src/assets/maps/midlane_map.jpg` | Chuẩn hóa thư mục quản lý tài nguyên tĩnh trong `src/assets/`. |
| `css/style.css` | `src/styles/main.css`<br>`src/styles/base.css`<br>`src/styles/hud.css`<br>`src/styles/modals.css` | Tách file CSS 800 dòng thành 4 module nhỏ gọn theo đúng chức năng (Base/Font, In-Game HUD, Modals). |
| `js/config.js` | `src/config/constants.js`<br>`src/config/ddragon.js`<br>`src/config/ranks.js`<br>`src/config/settingsStore.js` | Tách riêng hằng số vật lý/máu 3-4-5, helper Data Dragon CDN, bảng Rank và Store quản lý `localStorage`. |
| `js/registry.js` | `src/data/modes.data.js`<br>`src/data/champions.data.js`<br>`src/data/skills.data.js`<br>`src/data/summoners.data.js`<br>`src/data/perimeterCasters.data.js` | Chuyển toàn bộ dữ liệu Tướng, Kỹ năng (`Q:1HP, W:+1HP, E:1HP, R:2HP`), Phép bổ trợ (`D/F`) thành các file Pure Data độc lập, cực dễ thêm mới. |
| `js/audio.js` | `src/audio/SoundSynthesizer.js` | Đóng gói thành ES Module độc lập lắng nghe sự kiện từ `EventBus`. |
| `js/cursor.js` | `src/ui/CursorController.js` | Đóng gói thành Module quản lý Con trỏ Mới / Cổ điển và Độ nhạy chuột. |
| `js/map.js` | `src/systems/CollisionSystem.js` *(hàm `isPointInBush`)*<br>`src/rendering/MapRenderer.js` *(vẽ map, cỏ bờ sông, Smartcast)* | Tách phần toán học kiểm tra Bụi Cỏ sang `CollisionSystem` và phần vẽ Canvas sang `MapRenderer`. |
| `js/character_art.js` | `src/rendering/champions/drawEzreal.js`<br>`src/rendering/champions/drawLux.js`<br>`src/rendering/champions/drawMorgana.js`<br>`src/rendering/champions/drawBlitzcrank.js`<br>`src/rendering/champions/drawThresh.js`<br>`src/rendering/champions/drawNidalee.js` | Tách mỗi vị tướng thành **1 file vẽ độc lập (~90 dòng/file)** để dễ dàng nâng cấp chi tiết đồ họa từng tướng mà không làm phình file. |
| `js/entities.js` | `src/entities/Champion.js`<br>`src/entities/Minion.js`<br>`src/entities/PerimeterCaster.js`<br>`src/rendering/HealthBarRenderer.js`<br>`src/rendering/champions/drawLaneTargets.js`<br>`src/rendering/champions/drawMinions.js` | **Tách triệt để State và Render:** Các class trong `src/entities/` chỉ giữ dữ liệu (`x, y, hp, castLockTimer, isInBush`), còn toàn bộ hàm vẽ chuyển sang `src/rendering/`. |
| `js/combat.js` | `src/entities/Projectile.js`<br>`src/systems/CombatSystem.js`<br>`src/rendering/VfxRenderer.js` | Tách logic va chạm/trừ máu sang `CombatSystem` và code vẽ đạn/dây xích/laser sang `VfxRenderer`. |
| `js/main.js` | `src/main.js`<br>`src/core/Engine.js`<br>`src/core/Camera2D.js`<br>`src/core/InputManager.js`<br>`src/systems/AISystem.js`<br>`src/systems/WaveSystem.js`<br>`src/rendering/SceneRenderer.js`<br>`src/ui/HudController.js`<br>`src/ui/LobbyController.js` | Chia nhỏ file `main.js` 1000 dòng thành các hệ thống chuyên biệt (<150 dòng/file). `src/main.js` chỉ còn nhiệm vụ khởi tạo. |

---

## 2. Lộ Trình Thực Thi Từng Giai Đoạn (Phased Execution Plan)

Khi thực hiện refactor ở các phiên chat tiếp theo, hãy làm lần lượt từng **Phase** và đánh dấu `[x]` sau khi kiểm tra game chạy mượt mà:

### Phase 1: Xây dựng Nền tảng Core, Config & Data trong `src/`
- [x] **1.1.** Di chuyển `assets/midlane_map.jpg` vào `src/assets/maps/midlane_map.jpg` *(đã copy vào `src/assets/maps/midlane_map.jpg`, giữ bản gốc ở `assets/` cho tới Phase 4 để game hiện tại tiếp tục chạy bình thường)*.
- [x] **1.2.** Tách `css/style.css` thành 4 file trong `src/styles/` (`main.css`, `base.css`, `hud.css`, `modals.css`).
- [x] **1.3.** Tạo nhóm `src/config/` (`constants.js`, `ddragon.js`, `ranks.js`, `settingsStore.js`).
- [x] **1.4.** Tạo nhóm `src/data/` (`modes.data.js`, `champions.data.js`, `skills.data.js`, `summoners.data.js`, `perimeterCasters.data.js`).
- [x] **1.5.** Tạo nhóm `src/core/` (`EventBus.js`, `AssetLoader.js`, `ObjectPool.js`, `Camera2D.js`).

### Phase 2: Tách Biệt Thực Thể (Entities) và Hệ Thống Xử Lý (Systems)
- [x] **2.1.** Tạo các Pure State Entities trong `src/entities/`:
  - `Champion.js` (5 HP, Mana, Shield, W Mark, Cooldowns, Cast Lock).
  - `Minion.js` (Lính Cận Chiến 4 HP, Lính Đánh Xa 3 HP).
  - `PerimeterCaster.js` (5 tướng đi vòng quanh vòng tròn + trạng thái `isInBush`).
  - `Projectile.js` (Đạn thẳng, Vùng nổ trễ, Tia Laser, Đạn tự tìm mục tiêu).
- [x] **2.2.** Tạo các Stateless Systems trong `src/systems/`:
  - `CollisionSystem.js` (Va chạm mặt phẳng 2.5D, kiểm tra 2 Bụi Cỏ Bờ Sông `isPointInBush`).
  - `CombatSystem.js` *(cùng sub-module `SkillCastSystem.js` & `CombatResolver.js` để mỗi file `< 220` dòng)* (Xử lý sát thương theo ô `1 HP / +1 HP / 2 HP`, giảm hồi chiêu Q, kích nổ dấu ấn W, phát hiện Né Sát Nút, ObjectPool hạt nổ).
  - `AISystem.js` (AI Jiggle-step & Sidestep 90° của Yasuo/Zed + Điều phối 5 tướng vòng ngoài dừng lại niệm chiêu & ẩn trong bụi cỏ).
  - `WaveSystem.js` (Tự động sinh đợt lính Đường Giữa & hồi sinh tướng mục tiêu).

### Phase 3: Tách Tầng Đồ Họa 2.5D (`src/rendering/`) & Giao Diện (`src/ui/`)
- [x] **3.1.** Tách mỗi vị tướng thành 1 module vẽ độc lập trong `src/rendering/champions/` (`drawEzreal.js`, `drawLux.js`, `drawMorgana.js`, `drawBlitzcrank.js`, `drawThresh.js`, `drawNidalee.js`, `drawLaneTargets.js`, `drawMinions.js`, `index.js`).
- [x] **3.2.** Xây dựng `MapRenderer.js`, `SkillIndicatorRenderer.js`, `HealthBarRenderer.js` (thanh máu 3-4-5 ô + nhãn `W +1HP`), `VfxRenderer.js` (`projectileStyles.js`) và `MinimapRenderer.js`.
- [x] **3.3.** Xây dựng `SceneRenderer.js` & `EntityRenderer.js` thực hiện Y-Sorting (sắp xếp chiều sâu theo trục Y) giữa toàn bộ đơn vị trên bản đồ.
- [x] **3.4.** Xây dựng `src/audio/SoundSynthesizer.js` và `src/ui/` (`CursorController.js`, `cursorSvgs.js`, `HudController.js` với DOM caching & dirty-check, `FloatingTextManager.js`, `LobbyController.js`, `SettingsModalController.js`).

### Phase 4: Kết Nối Entry Point (`src/main.js`) & Dọn Dẹp Thư Mục Gốc
- [x] **4.1.** Viết `src/core/InputManager.js`, `src/core/MatchSession.js` và `src/core/Engine.js` kết nối toàn bộ Systems + Renderers vào `src/main.js`.
- [x] **4.2.** Cập nhật `index.html` trỏ sang `src/styles/main.css` và `src/main.js`.
- [x] **4.3.** Kiểm thử Node ESM E2E (3 chế độ chơi, 5 tướng vòng ngoài ẩn trong bụi cỏ, hệ thống máu 3-4-5 ô, phím `Space` êm ái, hiệu năng mô phỏng 900 frame) và HTTP `200 OK` cho toàn bộ 58 tài nguyên/module; *chờ kiểm thử trực quan trên Chrome thực tế qua local HTTP server*.
- [x] **4.4.** Đã xóa các thư mục cũ (`js/`, `css/`, `assets/`) ở ngoài thư mục gốc; toàn bộ mã nguồn chạy gọn trong `src/`.

---

## 3. Lộ Trình Mở Rộng Tính Năng Sau Khi Hoàn Tất Refactor (Phase 5 – Phase 14)

> Toàn bộ kế hoạch mở rộng chi tiết đã được tách riêng thành tài liệu chuyên sâu tại **[`ai/EXPANSION_ROADMAP.md`](./EXPANSION_ROADMAP.md)**, bao gồm:
> - **Đã hoàn tất (Phase 5–10):** Sprite 16-frame Ezreal, Con trỏ PNG chuẩn hotspot, Hextech Options 5 tab (FPS Cap, ánh sáng/màu sắc, mù màu), 10 huy hiệu Rank PNG, cân bằng AI/Anti-Chain-CC, Phép Thanh Tẩy (`Cleanse`) và chọn D/F tự do.
> - **Ưu tiên kế tiếp (Phase 11–13):**
>   - **Phase 11:** Chuẩn hóa tốc độ di chuyển/cast/đạn về tỉ lệ LoL (`0.54×`), mở rộng sân đấu (`ARENA 620×430`, `PATROL 730×510`), đổi sang **1 Lính + 1 Tướng** cùng lúc, và thay 4 mức độ khó cũ bằng **1 thang độ khó tự tăng dần duy nhất**.
>   - **Phase 12:** Tái thiết kế luồng 2 màn hình chuẩn League Client: **Màn 1 Chọn Chế Độ** ([`choose_mode.png`](../src/assets/sample/choose_mode.png)) $\rightarrow$ **Màn 2 Chọn Tướng** ([`choose_champion.png`](../src/assets/sample/choose_champion.png)) sạch toàn bộ widget thừa.
>   - **Phase 13:** Pipeline **2.5D Painted Sprite Sheet** (Nano Pro + Python Auto Foot-Anchor Align) cho toàn bộ tướng & lính.
> - **Tương lai (Phase 14):** Thêm tướng mới (Ahri, Yasuo, Zed), bot rìa (Pyke, Xerath, Vel'Koz) và Telemetry.

Hãy đọc [`ai/EXPANSION_ROADMAP.md`](./EXPANSION_ROADMAP.md) trước khi triển khai các Phase tiếp theo.
