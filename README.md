# BLACKOUT

2D-гра з виглядом зверху про електрика, який під час відключення світла бігає темним багатоповерховим будинком, шукає запобіжники й по черзі повертає світло в під'їзди. Ліхтар світить вузьким конусом і постійно сідає — кожен крок це вибір між «бачити» і «зберегти заряд».

Повний дизайн-документ — [docs/GDD.md](docs/GDD.md), звіт про тестування — [docs/test-report.md](docs/test-report.md).

## Запуск

```
npm install
npm run dev      # http://localhost:5173
npm run build    # продакшн-збірка у dist/
npm run test     # автотести (Vitest)
```

Після пушу в `main` гра автоматично публікується на GitHub Pages (`.github/workflows/deploy.yml`).

## Керування

| Клавіша | Дія |
| --- | --- |
| `W` `A` `S` `D` / стрілки | рух |
| миша | поворот конуса ліхтаря |
| `F` / права кнопка миші | увімкнути / вимкнути ліхтар |
| `E` | взяти, вставити запобіжник, відчинити двері; якщо поруч нічого — покласти предмет |
| `Shift` | біг |
| `Esc` | пауза |
| `R` | перезапуск рівня |
| `M` | звук |

## Структура

```
src/
  main.js        конфіг Phaser, реєстрація сцен
  config.js      баланс, сюжет і карти рівнів в одному місці
  scenes/        Boot, Menu, LevelSelect, Info, Intro, Game, UI, Pause, GameOver
  systems/       BatterySystem, FuseSystem, LightSystem, ScoreSystem, StaminaSystem, ProgressSystem, LevelLoader
  entities/      Player, Rat (+ RatBrain), Panel, Fuse, Battery, Key, Door, Puddle, Exit
  ui/            HUD, кнопки, тема
  audio/         Sfx — синтез звуків через Web Audio
assets/
  levels/        level1.json … level5.json (формат Tiled, відкриваються в Tiled)
  sprites/       tiles.png, sprites.png
data/
  balance.json   усі числа балансу
  story.json     тексти заставок
tools/
  build-levels.mjs   опис рівнів → Tiled JSON (npm run levels; --preview малює ASCII-карту)
  build-sprites.mjs  піксель-арт → PNG (npm run sprites)
tests/           юніт-тести систем і перевірка прохідності рівнів
```

## Відхилення від GDD

- **Арт.** Замість паків Kenney — власний піксель-арт, описаний кодом у `tools/sprites-src.mjs` і зібраний у PNG скриптом. Так уся графіка одразу в одній палітрі й без питань щодо ліцензій. Деталі — `assets/CREDITS.md`.
- **Звук.** Усі ефекти синтезуються в браузері через Web Audio («власна генерація» з таблиці джерел), файлів у `assets/audio/` немає. Фонової музики немає — вона перша в порядку скорочення обсягу.
- **Рівні.** Карти описані прямокутниками кімнат у `tools/levels/*.mjs` і збираються в Tiled JSON скриптом. Файли сумісні з Tiled, їх можна відкривати й правити там.
- **Доповнення, яких немає в GDD:** клавіша `M` (звук), покласти предмет на `E`, підказка `E` біля об'єктів, щури не переслідують гравця в уже освітлених секціях, блимання ліхтаря при критичному заряді.
