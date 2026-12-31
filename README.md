# Countdown

> A backend-free New Year countdown page that shows the remaining time and the current year's progress, with a light / gradient theme toggle.

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Node.js 18+](https://img.shields.io/badge/node-18%2B-339933.svg)](https://nodejs.org/)
[![Test](https://github.com/LceAn/Countdown/actions/workflows/test.yml/badge.svg)](https://github.com/LceAn/Countdown/actions/workflows/test.yml)

English · [简体中文](README.zh-CN.md)

**Live preview:** <https://lcean.github.io/Countdown/>

![Countdown page screenshot](screenshot.png)

Countdown is a single static page built with plain HTML, CSS and JavaScript. It counts down to midnight on 1 January of the next year, shows how much of the current year has elapsed, and lets the visitor switch between a gradient and a light theme. Because the target date is derived from the browser's clock, the page keeps working across New Year without manual edits. Drop the files on any static host and it runs.

If the browser blocks local storage, the clock still runs. Theme changes then last until the page reloads.

## Personal countdowns

Choose **新建倒计时** to save up to 20 targets in this browser. Enter the target in device-local time. Each event is stored as an instant and progress begins when you create it. Use the bottom selector to switch targets or return to New Year. **编辑** lets you rename, reschedule or delete a custom event. Expired events remain available. The annual clock shows the New Year greeting for ten seconds before moving to the next year.

Storage key `countdown-events-v1` holds the events and selection. If storage is unavailable the current tab stays usable. For a standalone copy run `npm run build` and open `dist/countdown.html`. The export contains only the app. No personal countdowns are embedded.

## Features

- The target date is generated from the browser's current year, so the countdown rolls over to the next year automatically.
- Shows remaining days, hours, minutes and seconds, refreshed every second.
- Shows a progress bar for the current year, computed from 1 January to 1 January and clamped to the 0%–100% range.
- Gradient theme by default, with a light theme toggle; the choice is stored in `localStorage` under `countdown-theme`.
- Handles the finished state by zeroing the timer, showing a completion message and marking the card as ended.
- Optional seconds display and progress bar through configuration flags.
- No backend, no build step and no third-party runtime dependencies.

## Quick Start

Open `index.html` directly in a browser, or serve the repository with any static file server:

```bash
python -m http.server 8000
```

Then visit <http://127.0.0.1:8000>.

## Configuration

The active configuration is created in `js/config.js`:

```javascript
const CONFIG = CountdownTime.createYearConfig();
```

To pin a fixed event date, replace the call with a plain object that keeps the same keys. `createYearConfig()` produces:

| Key | Default | Purpose |
| --- | ------- | ------- |
| `title` | `` `${targetYear} 新年倒计时` `` | Heading shown at the top of the page. |
| `targetDate` | `` `${targetYear}-01-01T00:00:00` `` | The moment the countdown counts down to. |
| `message` | `` `${currentYear} 年度进度` `` | Text shown while the countdown is running. |
| `completedMessage` | celebration text for the target year | Text shown once the target time is reached. |
| `defaultTheme` | `'gradient'` | Initial theme when nothing is stored in `localStorage`. |
| `showSeconds` | `true` | Set to `false` to hide the seconds unit. |
| `showProgress` | `true` | Set to `false` to hide the progress bar. |
| `yearProgress` | `{ startDate, endDate }` | Range used for the progress bar; defaults to the start of the current year and the start of the next. |

All on-page text (labels, title, messages) is currently in Simplified Chinese and is set in `js/config.js`, `js/time-utils.js` and `index.html`. Edit those strings to translate the page.

Date logic lives in `js/time-utils.js` as pure functions (`createYearConfig`, `calculateRemaining`, `calculateProgress`). Browser behaviour — DOM updates, theme toggling and the one-second timer — lives in `js/countdown.js`.

## Project Structure

```text
index.html               Page markup and script includes
css/styles.css           Gradient and light theme styles
js/time-utils.js         Pure date helpers (year config, remaining time, progress)
js/events.js             Local target validation and storage model
js/manager.js            Event editor and selector
scripts/build.mjs        Optional offline HTML exporter
js/config.js             Active configuration
js/countdown.js          DOM updates, theme toggle and timer
test/
  time-utils.test.js     Node.js built-in test runner suite
.github/workflows/
  test.yml               CI: runs npm test on Node.js 22
screenshot.png           Screenshot used in this README
CHANGELOG.md             Change history
ROADMAP.md               Planned updates
LICENSE                  MIT license
```

## Testing

Requires Node.js 18 or newer.

```bash
npm test
```

`npm test` runs `node --test`, which executes `test/time-utils.test.js`. The tests cover automatic targeting of the next calendar year, the split of remaining time into days, hours, minutes and seconds, and clamping of the progress value to 0–100. GitHub Actions (`.github/workflows/test.yml`) runs the same command on Node.js 22 for every push and pull request.

## Documentation

- [CHANGELOG.md](CHANGELOG.md) — change history
- [ROADMAP.md](ROADMAP.md) — planned updates

## License

MIT — see [LICENSE](LICENSE).
