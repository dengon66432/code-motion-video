# code-motion-video

用代码制作动效视频（motion graphics）的 Agent Skill：**每一帧都是代码**。同一个脚本 → 同样的帧 → 渲染 → 合成 → MP4，全流程确定性可复现。

适用场景：MG 动效短片、10 秒成片、片头片尾、HUD 动效、数据/信息动画、数学公式动画、logo motion、把网页动画导出成 MP4。
不适用：纯视频模型生成（Runway / Veo / Sora）、已有素材剪辑。

## 三引擎分工

| 片段 | 引擎 |
|------|------|
| 封面 · 片头 · 片尾 · 最终合成 | **Remotion** |
| 数学 · 公式推导 | **Manim** |
| 其余所有画面与转场 | **HTML/CSS/JS + 无头浏览器逐帧截取** |

拿不准时默认 HTML；需要应用级合成时升级到 Remotion，只有真数学才用 Manim。

## 目录结构

```
SKILL.md                  # 技能主体：何时用、引擎分工、工作流、默认参数
references/               # 按需加载的深度文档
  pipeline.md             # 三引擎协作、输出统一契约、完整分步流程、故障排查
  shot-library.md         # 题材库：10 类 124 条镜头配方 + 选取指南
  styles.md               # 15 种风格语法（配色/运镜/手法/适用）
  rhythm.md               # 节奏：时长、缓动、节拍表、自评
  principles.md           # 12 条动画原则 + 确定性规则 + 问题诊断
  prompt-template.md      # 风格卡 + 完整导演提示词
scripts/                  # Node 脚本（需先 npm install 安装 puppeteer-core）
  doctor.mjs              # 检查 Node / ffmpeg / Chromium 工具链
  new-project.mjs         # 从 starter 生成新片子工程
  render-html.mjs         # 逐帧截取 HTML 动画并编码为 MP4
  compose.mjs             # 多段合成，统一分辨率/帧率/色彩/音频
assets/
  starter/                # 可直接运行的 Canvas HUD 影片（renderAt 契约 + 缓动 + 节拍表）
  remotion/               # Cover / Intro / Outro 标题卡 + Storyboard + Assembly + shots/
  manim/formula_scene.py  # LaTeX 公式推导场景
```

## 快速开始

```bash
cd code-motion-video

# 1. 检查工具链（Node + ffmpeg + Chromium + puppeteer-core）
node scripts/doctor.mjs

# 2. 从 starter 生成工程
node scripts/new-project.mjs my-film

# 3. 先出关键帧，再快速预览，最后完整渲染
node scripts/render-html.mjs my-film --stills 0.5,2.4,4.8,6.2
node scripts/render-html.mjs my-film --duration 3 --scale 0.5
node scripts/render-html.mjs my-film                 # -> my-film/out/video.mp4

# 4. Remotion / Manim 片段（仅在用到时；安装依赖前请先确认）
cd assets/remotion && npm install && npx remotion render Storyboard out/story.mp4
manim -qh --resolution 1920,1080 --fps 30 assets/manim/formula_scene.py FormulaDerivation

# 5. 合成整片（统一 WxH / fps / 色彩 / 音频）
node scripts/compose.mjs --out out/film.mp4 --w 1920 --h 1080 --fps 30 \
  out/intro.mp4 out/body.mp4 out/math.mp4 out/outro.mp4
```

## HTML 影片的唯一契约

影片页（`index.html` + `film.js`）必须在 `window.__ready = true` 之前定义：

```js
window.DEMO = { width: 1920, height: 1080, fps: 30, duration: 10, motionBlur: { samples: 2, shutter: 0.5 } };
window.renderAt = async (t) => { /* 绘制 t 秒处的画面：t 的纯函数 */ };
window.__ready = true;
```

确定性规则：禁止 `Math.random()` / `Date.now()`；随机数一律带种子（`mulberry32`）；物理用闭式解或预计算；字体加载完成后再置 `__ready`。
`assets/starter/film.js` 是一份完整的 HUD 示例，含缓动工具集与节拍表。

## 工作流

1. **先写节拍表** —— 节拍与命中时间（`references/rhythm.md` §9），画面与声音共用。
2. **定一个风格** —— 只选一种风格语法（`references/styles.md`）。
3. **先出关键帧再动** —— 渲染 6–10 张静帧，检查构图与字体。
4. **按引擎做动画** —— `--scale 0.5` 预览，快动作逐帧检查。
5. **分段渲染** —— 全部输出到同一规格。
6. **合成** —— 用 `compose.mjs`，不要直接 concat 混合文件。
7. **QC** —— 时长/分辨率/帧率精确、有音轨、无黑帧、无豆腐块、无色带；自评 ≥9 并修最低分项。

## 默认规格

1920×1080 · 30 fps · H.264 yuv420p BT.709 CRF 18 · AAC 48 kHz · −14 LUFS / ≤ −1 dBTP。
竖屏 1080×1920、24 fps 亦可，改 `Output` 并传 `--w/--h/--fps`。
前 0.5 s 必须有钩子 · 60–75% 处给 hero 时刻 · 末帧保持 0.8–1.2 s。

## 环境依赖

- Node.js（`scripts/` 首次使用需 `npm install`，依赖 `puppeteer-core`）
- ffmpeg（`doctor.mjs` 依次从 `FFMPEG` 环境变量、PATH、`imageio-ffmpeg`、`ffmpeg-static` 解析）
- Chromium / Chrome / Edge（`doctor.mjs` 依次从 `MG_CHROME`、系统 Chrome、Edge 解析）
- 可选：Remotion（`assets/remotion`）、Manim + LaTeX（`assets/manim`）

Windows 上常见可用组合：Microsoft Edge + `pip install imageio-ffmpeg`。缺二进制时 `doctor.mjs` 会直接打印安装命令。

## 作为 Skill 安装

把整个目录放到 Agent 的 skills 目录即可，例如：

```bash
# Trae
xcopy /E /I code-motion-video "%USERPROFILE%\.trae-cn\skills\code-motion-video"
# Claude Code
cp -r code-motion-video ~/.claude/skills/
```

`SKILL.md` 的 frontmatter（`name` / `description`）即技能触发条件，请勿改动文件名。
