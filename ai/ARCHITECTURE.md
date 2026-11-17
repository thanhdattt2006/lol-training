# System Architecture & `src/` Blueprint (`ai/ARCHITECTURE.md`)

Tài liệu này mô tả kiến trúc hiện tại và **Kiến trúc Mục tiêu Chuẩn Hiện Đại trong `src/`** nhằm đảm bảo code ngắn gọn, tách biệt trách nhiệm (Separation of Concerns), đạt **60–144 FPS** và dễ dàng mở rộng.

---

## 1. Phân Tích Hiện Trạng (Legacy Root Structure)

Hiện tại dự án đang chạy ổn định với cấu trúc phẳng ở thư mục gốc:
- `index.html`: Chứa toàn bộ khung DOM (HUD, Start Modal, Settings Modal, Gameover Modal) và nạp các thẻ `<script>`.
- `assets/midlane_map.jpg`: Ảnh bản đồ Summoner's Rift Mid Lane.
- `css/style.css`: Toàn bộ CSS (HUD, Modals, Pips, Typography) nằm chung trong 1 file (~800 dòng).
- `js/`:
  - `config.js`: Hằng số thế giới, cấu hình Rank, lưu/đọc `localStorage`.
  - `registry.js`: Đăng ký Tướng (`ezreal`, `lux`), Kỹ năng (`Q/W/E/R`), Phép bổ trợ (`D/F`) và Chế độ chơi.
  - `audio.js`: Bộ phát âm thanh Web Audio API.
  - `cursor.js`: Quản lý Con trỏ Mới / Cổ điển và Độ nhạy chuột.
  - `map.js`: Cắt và vẽ bản đồ Đường Giữa, kiểm tra va chạm 2 Bụi Cỏ Bờ Sông (`isPointInBush`), vẽ cỏ đung đưa và chỉ báo Smartcast.
  - `character_art.js`: Vẽ chi tiết đồ họa 2.5D của Ezreal, Lux, Morgana, Blitzcrank, Thresh, Nidalee.
  - `entities.js`: Chứa các lớp `PerimeterEnemyCaster`, `MinionEntity`, `ChampionEntity` và hàm `drawDiscreteHealthBar`.
  - `combat.js`: Quản lý đạn bay (`projectiles`), vùng nổ (`groundZones`), tia laser (`laserBeams`), đạn tự tìm mục tiêu (`homingBolts`) và hạt nổ (`particles`).
  - `main.js`: Vòng lặp game, Input, Camera, Spawner và cập nhật DOM HUD (~1000 dòng — đang ôm nhiều việc cùng lúc).

### Điểm nghẽn cần giải quyết khi Refactor vào `src/`:
1. `js/main.js`, `js/entities.js` và `css/style.css` đang quá dài, gộp chung **Logic trạng thái (State)**, **Vật lý/Va chạm (Physics)**, **Đồ họa (Rendering)** và **Giao diện DOM (UI Controller)**.
2. Sử dụng biến toàn cục `window.*` thay vì **ES Modules (`import` / `export`)**.

---

## 2. Kiến Trúc Mục Tiêu Chuẩn Hiện Đại Trong `src/`

Khi refactor sang `src/`, toàn bộ dự án tuân theo mô hình **Modular Domain-Driven Game Architecture** kết hợp **Data-Oriented Design**:

```text
lol/
├── ai/                                 # Tài liệu ngữ cảnh & quy chuẩn cho AI (Không xóa)
│   ├── INDEX.md
│   ├── GAME_DESIGN_SPEC.md
│   ├── ARCHITECTURE.md
│   ├── CONVENTIONS.md
│   └── ROADMAP.md
│
├── index.html                          # Entry HTML cực gọn (<120 dòng), chỉ nạp <script type="module" src="./src/main.js">
│
└── src/                                # TOÀN BỘ SOURCE CODE CHUẨN HIỆN ĐẠI NẰM TẠI ĐÂY
    ├── main.js                         # Bootstrapper: Khởi tạo GameEngine và kết nối các Module (<60 dòng)
    │
    ├── assets/                         # Tài nguyên hình ảnh nội bộ
    │   └── maps/
    │       └── midlane_map.jpg         # Ảnh bản đồ Summoner's Rift Mid Lane
    │
    ├── styles/                         # CSS tách nhỏ theo từng phần (Import qua main.css)
    │   ├── main.css                    # Entry CSS (@import các file con + biến :root)
    │   ├── base.css                    # Reset, Typography ('Be Vietnam Pro' & 'Chakra Petch'), Cursor
    │   ├── hud.css                     # Top Scoreboard, Bottom Ability Dock, 5-Pip Health Bar, Minimap
    │   └── modals.css                  # Lobby Start Modal, Settings Modal, Game Over Modal
    │
    ├── config/                         # Cấu hình tĩnh & Hằng số
    │   ├── constants.js                # ISO_Y_SCALE, kích thước ARENA/PATROL, BUSH_ZONES, UNIT_HP (3-4-5)
    │   ├── ddragon.js                  # Helper lấy URL ảnh chính thức từ Riot Data Dragon CDN
    │   ├── ranks.js                    # Bảng phân bậc Rank từ Sắt Đoàn -> Thách Đấu
    │   └── settingsStore.js            # Quản lý đọc/ghi cài đặt người chơi (localStorage + Reactivity)
    │
    ├── core/                           # Nhân Engine (Không phụ thuộc logic cụ thể của LoL)
    │   ├── Engine.js                   # Vòng lặp requestAnimationFrame 60-144 FPS + Bộ đo FPS
    │   ├── EventBus.js                 # Pub/Sub giao tiếp lỏng (VD: 'unit:damaged', 'skill:cast', 'bush:enter')
    │   ├── Camera2D.js                 # Quản lý tọa độ Camera, Lerp mượt, Screen <-> World conversion
    │   ├── InputManager.js             # Chuột phải/trái, phím Q/W/E/R/D/F/S/A/Y/C/Space (chống focus button)
    │   ├── AssetLoader.js              # Cache ảnh Image() cho Data Dragon icons & Map
    │   └── ObjectPool.js               # Tái sử dụng đối tượng Particle / FloatingText (Zero GC!)
    │
    ├── data/                           # Dữ liệu Game thuần túy (Pure Data Configs - Cực dễ thêm mới!)
    │   ├── modes.data.js               # Cấu hình 3 chế độ: 'dodge', 'skill', 'both'
    │   ├── champions.data.js           # Chỉ số & map kỹ năng của Ezreal, Lux (5 HP)
    │   ├── skills.data.js              # Thông số Q (1HP), W (+1HP), E (1HP), R (2HP)
    │   ├── summoners.data.js           # Thông số Tốc Biến, Hồi Máu (+2HP), Tốc Hành, Lá Chắn (+2 Giáp)
    │   └── perimeterCasters.data.js    # Thông số 5 tướng vòng ngoài: Lux, Morgana, Blitzcrank, Thresh, Nidalee
    │
    ├── entities/                       # Lớp Thực thể (Chỉ chứa Dữ liệu Trạng thái & Toán học Di chuyển, KHÔNG chứa code vẽ!)
    │   ├── Champion.js                 # Trạng thái Tướng (5 HP, Mana, Shield, W Mark, Cooldowns, Cast Lock)
    │   ├── Minion.js                   # Trạng thái Lính Cận Chiến (4 HP) & Lính Đánh Xa (3 HP)
    │   ├── PerimeterCaster.js          # Trạng thái 5 tướng đi tuần vòng ngoài + Kiểm tra isInBush + Windup Timer
    │   └── Projectile.js               # Trạng thái Đạn bay, Vùng nổ trễ (AOE), Tia Laser, Đạn tự tìm mục tiêu
    │
    ├── systems/                        # Các Hệ thống Xử lý Logic (Stateless Systems)
    │   ├── CombatSystem.js             # Xử lý tung chiêu, kích nổ dấu ấn W (+1 HP), trừ máu theo ô, tính Né Sát Nút
    │   ├── CollisionSystem.js          # Toán học va chạm Elip/Tròn, Điểm-Đoạn thẳng (Laser), Kiểm tra Bụi Cỏ
    │   ├── AISystem.js                 # AI Jiggle-step & Sidestep 90° của Yasuo/Zed + Điều phối 5 tướng vòng ngoài bắn
    │   └── WaveSystem.js               # Quản lý sinh đợt lính (3 Cận chiến 4 HP + 3 Đánh xa 3 HP) & hồi sinh Tướng
    │
    ├── rendering/                      # Tầng Đồ họa 2.5D Canvas (Chỉ đọc trạng thái từ Entities để vẽ!)
    │   ├── SceneRenderer.js            # Điều phối thứ tự vẽ (Terrain -> Ground AOE -> Y-Sorted Units -> Bush -> VFX)
    │   ├── MapRenderer.js              # Vẽ nền Map đã cắt, cỏ bờ sông đung đưa, mũi tên Click & Smartcast Indicator
    │   ├── HealthBarRenderer.js        # Vẽ Thanh Máu Chia Ô (3-4-5 Pips) + Huy hiệu [W +1HP] + Thanh Cast Windup
    │   ├── VfxRenderer.js              # Vẽ Đạn Q/W/R, Dây xích Blitz/Thresh, Lao Nidalee, Laser Lux, Hạt nổ
    │   ├── MinimapRenderer.js          # Vẽ Minimap góc dưới phải (Ẩn tướng địch khi isInBush === true)
    │   └── champions/                  # Mỗi tướng có 1 file vẽ 2.5D riêng biệt để dễ chăm chút từng chi tiết!
    │       ├── drawEzreal.js
    │       ├── drawLux.js
    │       ├── drawMorgana.js
    │       ├── drawBlitzcrank.js
    │       ├── drawThresh.js
    │       ├── drawNidalee.js
    │       ├── drawLaneTargets.js      # Yasuo & Zed
    │       └── drawMinions.js          # Lính Cận Chiến & Lính Đánh Xa
    │
    ├── ui/                             # Quản lý Giao diện DOM & Sự kiện Menu
    │   ├── CursorController.js         # Con trỏ Mới / Cổ điển + Tính toán Độ nhạy chuột
    │   ├── HudController.js            # Cập nhật 5 ô máu HUD đáy, Cooldown QWERDF, Bảng điểm Top Bar
    │   ├── FloatingTextManager.js      # Quản lý chữ bay (-1 HP, NỔ W! -2 HP, LÁCH SÁT NÚT!)
    │   └── LobbyController.js          # Xử lý chọn Mode, Tướng, Phép D/F (Đảo D/F), Độ nhạy ở Start & Settings Modal
    │
    └── audio/                          # Âm thanh
        └── SoundSynthesizer.js         # Web Audio API tạo tiếng Click, Q/W/E/R, Tốc Biến, Kéo xích, Nổ dấu ấn
```

---

## 3. Luồng Dữ Liệu Một Chiều (Unidirectional Data Flow)

```mermaid
flowchart LR
    Input["InputManager\n(Chuột & Phím)"] --> Systems["Systems\n(Combat, AI, Wave, Collision)"]
    Data["Data Configs\n(src/data/*.data.js)"] --> Systems
    Systems --> Entities["Entities State\n(Champion, Minion, PerimeterCaster)"]
    Entities --> Render["SceneRenderer\n(Canvas 2.5D 60-144 FPS)"]
    Systems -- "EventBus.emit()" --> UI["UI & Audio\n(HudController, SoundSynthesizer)"]
```

- **Quy tắc bất di bất dịch:**
  1. Các lớp trong `src/entities/` **không bao giờ** gọi `ctx.fillRect()` hay `document.getElementById()`. Chúng chỉ lưu tọa độ `(x, y)`, máu `hp`, `castLockTimer`, `isInBush`.
  2. Các hàm trong `src/rendering/` **không bao giờ** tự ý trừ máu hay thay đổi vận tốc của nhân vật. Chúng chỉ nhận `(ctx, entity, elapsedTime)` và vẽ ra màn hình.
  3. Nhờ tách rời hoàn toàn **Dữ liệu (`data/`)** — **Trạng thái (`entities/`)** — **Xử lý (`systems/`)** — **Hiển thị (`rendering/` & `ui/`)**, mỗi file chỉ dài **60 – 180 dòng**, cực kỳ dễ đọc, dễ bảo trì và mở rộng!
