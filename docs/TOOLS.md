# Инструменты: точный синтаксис

Все пути ниже относительно корня репозитория. `tools/cosprite` и `tools/pixelfx` ставит `init.sh` (в git не входят).

## cosprite (спрайты)

Источник: `tools/cosprite/README.md`, `tools/cosprite/bin/sprite.mjs`, `tools/cosprite/.studio/agent-guide.md`
(сгенерирован вызовом `agentGuide()` из `server/workspace.mjs`; `ensureWorkspace()` не запускали, потому что он дописывает строку в наш CLAUDE.md).

CLI (только Node, без сервера):

```sh
node tools/cosprite/bin/sprite.mjs info     <file.sprite.json>
node tools/cosprite/bin/sprite.mjs render   <file.sprite.json> [out.png] [--frame N] [--scale S] [--sheet]
node tools/cosprite/bin/sprite.mjs from-png <in.png> <out.sprite.json> [--frame-width W] [--frame-height H] [--frames N] [--duration MS] [--key "#rrggbb"]
node tools/cosprite/bin/sprite.mjs new      <out.sprite.json> <width> <height> [--frames N] [--duration MS]
```

- `render` без `--sheet` пишет один кадр (`--frame`, по умолчанию 0); с `--sheet` горизонтальную ленту всех кадров.
- `--scale` целочисленный, nearest-neighbour.
- `from-png` режет PNG на кадры по `--frame-width/--frame-height`, `--key` делает цвет прозрачным.

Формат `cosprite/sprite@1`:

```jsonc
{
  "format": "cosprite/sprite@1",
  "width": 48, "height": 48,
  "encoding": "indexed",                 // или "rgba" (RRGGBBAA, 8 hex на пиксель)
  "palette": ["#00000000", "#1a1c2cff"], // индекс 00 всегда прозрачный
  "layers": [{ "id": "body", "name": "Body", "visible": true, "opacity": 1 }],
  "frames": [{ "duration": 100 }],       // мс на кадр
  "tags": [{ "name": "idle", "from": 0, "to": 3, "direction": "forward" | "pingpong", "color": "#0a84ff" }],
  "pivot": { "x": 24, "y": 47 },
  "cels": { "body": [ ["<width*2 hex на строку>", "... ровно height строк"], null ] }
}
```

Правила: строка = `width*2` символа (indexed), строк = `height`, у каждого слоя по одному элементу на кадр (`null` = пусто), слои рисуются снизу вверх.

Скиллы cosprite лежат в `.claude/skills/` проекта (MIT, скопированы `seedSkills()`): `pixel-sprite`, `animation-cycle`, `tileset`, `sprite-from-reference`.
Цикл проверки из скиллов: записать JSON, `info`, `render ... .studio/tmp/check.png --scale 8 --sheet`, посмотреть PNG, исправить.

Игровой рантайм не зависит от cosprite: `scripts/sprite-render.mjs` (появится в G1) собирает атлас из тех же `.sprite.json`.

## pixelfx (VFX)

Источник: `tools/pixelfx/README.md`, `tools/pixelfx/docs/AUTHORING.md`, `tools/pixelfx/tools/*.mjs`. Рантайм-библиотека стоит в `node_modules/pixelfx` (`npm i github:patch-gg/pixelfx`, v0.3.1, MIT).

Рантайм в игре:

```js
import { createFrame, clearFrame, createFx, createAct, composite } from "pixelfx";
import * as parry from "pixelfx/fx/impacts/parry";
const frame = createFrame(480, 270);
const fx = createFx(parry, { x, y, flip, angle, seed, palette: ["#..." /* тёмный -> светлый */], light });
fx.update(dtSeconds); fx.draw(frame, "back" | "front");
composite(frame, imageData.data, bgColor);   // цвет, затем аддитивный свет
```

Кадр: `{ w, h, ox, oy, color, light }`. Эффекты детерминированы по `seed`, рисуют в локальных координатах (0,0 = точка удара или ноги), смотрят вправо, `flip` зеркалит.

CLI (из `tools/pixelfx`):

```sh
node tools/list.mjs [слова...]                       # поиск по id, имени, тегам
node tools/render.mjs <id|категория|шаблон>... [--gif] [--mp4] [--sheet] [--all] [--max N] [--zoom N] [--scale N]
                     [--bg dark|ground|sky|light|black|none] [--seed N] [--fps N] [--opts JSON] [--out DIR] [--no-actor] [--loops N]
                                                      # контакт-лист: records/<id>/contact.png
node tools/act.mjs <id> [--mp4] [--sheet] [--from S] [--to S] [--step S] [--cols N] [--zoom N] [--bg KIND] [--out FILE] [--no-target] [--seconds S]
                                                      # акт покадрово 12 fps: records/act/<cat>-<name>.png
node tools/check.mjs [id|категория...]               # вылеты за холст, швы петель, несидированный random, медленные кадры
node tools/new.mjs <category>/<name> [--loop]        # новый эффект из шаблона в src/fx/<category>/<name>.js
node tools/compare.mjs "<шаблон>" [ids...] [--frames N] [--out FILE]
node tools/montage.mjs <out.mp4|gif|png> [--ids a,b|--category c|--pick N] [--cols N --rows N] [--cell WxH] [--scale N] [--seconds S]
node tools/sheets.mjs [категории...]                 # sheets/<cat>/<name>.png + .json
```

Перекраска: `--opts '{"palette":["#102","#215","#43a","#8cf","#fff"]}'`. Палитру игры берём из `assets/palette.json` (рампы тёмный -> светлый).

Кандидаты для боевого ядра: `impacts/parry`, `impacts/hit-spark`, `impacts/blunt-hit`, `impacts/crit-hit`, `impacts/bullet-impact`, `impacts/heavy-landing`, `melee/sword-slash`, `melee/heavy-cleave`, `melee/thrust`, `projectiles/cannonball`, `explosions/barrel-explosion`, `water/splash`.

Скилл `pixelfx` установлен копией `skills/pixelfx` в `~/.claude/skills/pixelfx` (команда `claude plugin marketplace add patch-gg/pixelfx` упала с EBUSY на Windows; README разрешает копию).

## sakurai

`~/.claude/skills/sakurai/SKILL.md` (клон `kociden/sakurai-skill`). В репозиторий не копируется: лицензии нет.

## Playwright

- Библиотека `playwright` (devDependency) + Chromium headless shell: `scripts/smoke.mjs`, `scripts/capture.mjs`.
- MCP-сервер для критика: `.mcp.json` -> `npx @playwright/mcp@latest` (добавлен `claude mcp add playwright --scope project`).

## deep-research

Встроенный скилл `anthropic-skills:deep-research`. Результаты в `docs/research/` с источниками.
