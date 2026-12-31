# Countdown

> 无需后端的年度倒计时页面，显示距离下一年的剩余时间和当前年度进度，支持浅色 / 渐变主题切换。

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Node.js 18+](https://img.shields.io/badge/node-18%2B-339933.svg)](https://nodejs.org/)
[![Test](https://github.com/LceAn/Countdown/actions/workflows/test.yml/badge.svg)](https://github.com/LceAn/Countdown/actions/workflows/test.yml)

[English](README.md) · 简体中文

**在线预览：** <https://lcean.github.io/Countdown/>

![Countdown 页面截图](screenshot.png)

Countdown 是一个用原生 HTML、CSS 和 JavaScript 编写的单页静态倒计时，默认目标为下一年 1 月 1 日零点，也可以添加个人目标，同时展示当前年度已经过去的比例，并允许访客在渐变与浅色主题之间切换。目标日期根据浏览器当前年份自动生成，跨年后无需手动修改；把文件放到任意静态托管即可运行。

浏览器禁用本地存储时，倒计时仍会运行，主题选择保留到本页刷新为止。

## 管理个人目标

点右上角「新建倒计时」，输入名称和设备本地时间。最多保留 20 个自定义目标。底部菜单可以切换目标或返回新年倒计时，「编辑」支持改名、改期和删除。时间按固定时刻保存，进度从创建时间开始计算。到期后可以保留或重新设置。新年倒计时会在跨年祝福显示 10 秒后转向下一年。

浏览器使用 `countdown-events-v1` 保存目标和上次选择。存储不可用时仍可在当前标签页操作。运行 `npm run build` 生成单文件 `dist/countdown.html`，可离线直接打开，文件不含个人目标。

## 功能特性

- 目标日期依据浏览器当前年份生成，倒计时跨年自动滚动到下一年。
- 展示剩余的天、小时、分钟和秒，每秒刷新一次。
- 展示当前年度进度条，区间为当年 1 月 1 日到次年 1 月 1 日，结果自动限制在 0%–100%。
- 默认使用渐变主题，可切换到浅色主题；选择结果保存在 `localStorage` 的 `countdown-theme` 键中。
- 目标时间到达后进入结束状态：计时清零、显示完成文案，并给卡片加上结束标记。
- 可通过配置开关隐藏秒数或进度条。
- 不需要后端、不需要构建，也没有第三方运行时依赖。

## 快速开始

直接在浏览器中打开 `index.html`，或用任意静态文件服务器托管本仓库：

```bash
python -m http.server 8000
```

然后访问 <http://127.0.0.1:8000>。

## 配置

当前生效的配置在 `js/config.js` 中生成：

```javascript
const CONFIG = CountdownTime.createYearConfig();
```

如需为所有访问者固定活动日期，可把这一行改为普通对象，并设置 `annual: false`。`createYearConfig()` 生成的字段如下：

| 字段 | 默认值 | 作用 |
| ---- | ------ | ---- |
| `title` | `` `${targetYear} 新年倒计时` `` | 页面顶部标题。 |
| `targetDate` | `` `${targetYear}-01-01T00:00:00` `` | 倒计时的目标时间。 |
| `message` | `` `${currentYear} 年度进度` `` | 倒计时进行中显示的文案。 |
| `completedMessage` | 含目标年份的庆祝文案 | 到达目标时间后显示的文案。 |
| `defaultTheme` | `'gradient'` | `localStorage` 中没有记录时使用的初始主题。 |
| `showSeconds` | `true` | 设为 `false` 时隐藏秒数。 |
| `showProgress` | `true` | 设为 `false` 时隐藏进度条。 |
| `yearProgress` | `{ startDate, endDate }` | 进度条使用的时间区间，默认从当年年初到次年年初。 |

页面文案（标题、标签、提示语）目前为简体中文，分散写在 `js/config.js`、`js/time-utils.js` 和 `index.html` 中，修改这些字符串即可翻译页面。

日期计算位于 `js/time-utils.js`，是纯函数（`createYearConfig`、`calculateRemaining`、`calculateProgress`）；浏览器界面逻辑（DOM 更新、主题切换、每秒计时）位于 `js/countdown.js`。

## 项目结构

```text
index.html               页面结构与脚本引用
css/styles.css           渐变与浅色主题样式
js/time-utils.js         日期纯函数（年度配置、剩余时间、进度）
js/events.js             目标验证与状态管理
js/manager.js            目标编辑与切换
scripts/build.mjs        离线 HTML 打包
js/config.js             当前配置
js/countdown.js          DOM 更新、主题切换与计时器
test/
  time-utils.test.js     Node.js 内置测试套件
.github/workflows/
  test.yml               CI：在 Node.js 22 上运行 npm test
screenshot.png           本 README 使用的界面截图
CHANGELOG.md             更新日志
ROADMAP.md               未来更新计划
LICENSE                  MIT 许可证
```

## 测试

需要 Node.js 18 或更高版本。

```bash
npm test
```

`npm test` 执行 `node --test`，运行 `test/time-utils.test.js`。测试覆盖年度目标自动指向下一年、剩余时间拆分到天 / 小时 / 分钟 / 秒，以及进度值限制在 0–100。GitHub Actions（`.github/workflows/test.yml`）会在每次 push 和 pull request 时用 Node.js 22 运行同一条命令。

## 文档

- [CHANGELOG.md](CHANGELOG.md) — 更新日志
- [ROADMAP.md](ROADMAP.md) — 未来更新计划

## 许可证

MIT，详见 [LICENSE](LICENSE)。
