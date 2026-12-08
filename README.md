# Swiss-Distill v6.6 — 交互式硬核论文研读与技术教案生成 Skill

> **把枯燥难懂的顶会论文与数学推导，一键变成可交互、可拖拽、可导出 PPT 矢量图、100% 离线打开的瑞士主义交互式精读专著。**
>
> *An Agent Skill for generating 100% offline, Swiss-typography technical monographs & interactive courseware — zero CDN dependencies, zero build steps, zero "AI slop" cards.*

---

## 核心特性 Highlights

1. **双层友好阅读体系与术语防迷路（`§00` 速查 + 实验先立靶子 + 行内术语浮卡）**
   - **默认折叠 `§00 前置概念与符号速查`（`<details class="swiss-prereq">`）**：高手一眼跳过零冗余，基础较弱或跨方向读者点开 1 分钟补齐前置门槛。
   - **首次出现必声明 + 实验设定总览（`.swiss-exp-brief`）**：所有数据集、基线、对比项目与指标方向（`↑` / `↓`）在放图表之前一次性交代清楚；重复提及之处全部附带 `.term-gloss` **行内悬停解释浮卡**（`initGlossary`），读到后文绝不模糊。
   - **教师批注下限配额**：全篇 `plain`（「说人话」）批注占内联批注总数的 `>= 25%`，可直接按「说人话 / 必须掌握」筛选精读。

2. **全篇羽化矿物纸面与光学雕版纹理（Global Tactile Engraving × 5 Palettes）**
   - 内置 5 套自然矿物色系（**Moss Light 苔藓晨光**、**Harbor Dawn 港湾微曦**、**Sage Horizon 鼠尾青岚**、**Kelp Forest 深林海藻**、**Yuzu Grove 青柚林间**）与 4 种可切换光学微纹理（`Fluted 长虹纹` / `Halftone 网点` / `Engraving 雕版线` / `Fine Grid 细网格`）。
   - 告别生硬的黑色切块与套娃圆角白盒子：封面、章节标题、命题框（`.swiss-theorem`）、重点公式（`.math-block`）与交互舞台顶栏全部采用 **羽化矿物淡彩 + 微纹理洗染** 自然融入温润纸面。

3. **顶刊高密架构规范图 · 一键导出 PPT（Canonical PPT-Ready Plates）**
   - 拒绝简陋的三方框示意图：`renderCanonicalArchDiagram` 严格按照顶刊嵌套围栏、内部方程、放大热力图 Inset（含数值权重与 Colorbar）和定量复杂度对照表排版。
   - 支持 **一键导出纯白底可编辑 SVG 矢量** 与 **3× 300 DPI 高清 PNG**（`SwissPedagogy.exportSvgForPpt`），可直接拖入 PPT 组会汇报。

4. **Scrollama 交互式 LaTeX 公式聚光精读（Elastic LaTeX Spotlight）**
   - 原生提供 `SwissPedagogy.renderFormulaWalkthrough` 组件：基于 KaTeX `\htmlClass` 与弹性平滑追踪聚焦框（`.formula-focus-box`），向下滚动分步解析或点击公式任意项，聚光框立即丝滑滑移锁定目标子公式，联动 `Shape/Range` 徽章与「说人话」直觉拆解。

5. **严守 2D 动效 vs. 真三维流形的视觉边界（Strict 2D vs. 3D Discipline）**
   - **2D 动画流（清晰高密）**：多头分组广播（`MHA / GQA / MQA`）、循环顺序与 Warp 调度对比、Scrollama 粘滞分块矩阵、贝塞尔虚拟页表（`CoW`）、60fps 显存与 IO 测算台。
   - **Three.js 真 3D 舞台（绝不炫技）**：仅在二维投影产生歧义的三轴耦合空间启用 WebGL（如多频 RoPE 相位螺旋、Safe-Softmax FP16 溢出双曲面、IO 复杂度地形与非凸损失鞍点）。

6. **浅纸面同步代码—张量步进演练（Light Archival Code–Tensor Walkthrough）**
   - 放弃传统暗黑大代码块：`renderCodeTensorWalkthrough` 将浅米色纸面代码焦距条与右侧 HBM / SRAM / Registers 张量演化动画严格咬合，支持双模式切换（如 `Decode / Paged` 或 `Forward / Backward`）与逐行点击定位。

7. **高密度教师页边批注与学术严谨性自检（Teacher Marginalia & Rigor Audit）**
   - 支持 **6 色高亮标注**（说人话 / 为什么 / 怎么来的 / 举个例子 / 知识关联 / 容易误解）、`core / recommended / advanced` 三级过滤与一键纯净阅读切换，并随附 [academic-rigor-checklist.md](references/academic-rigor-checklist.md) 与自动化静态反回归脚本 [verify_course.py](scripts/verify_course.py)。

8. **100% 离线打包（Zero CDN / Zero ESM）**
   - 离线内置 `Plus Jakarta Sans Variable`、`Roboto Mono Variable`、`LXGW WenKai Screen（霞鹜文楷）`、`KaTeX`、`RoughNotation`、`Scrollama` 与 `Three.js` 全套资源（136 个静态文件），本地双击 `file://` 即可秒开，不依赖外网与打包工具。

---

## 视觉预览 Preview

| 封面羽化矿物纹理 & GPU 流光数据流 | 顶刊高密架构图（支持导出 PPT 矢量） |
| :---: | :---: |
| ![Feathered Hero & GPU Dataflow](docs/previews/01-hero-engrave-flow.png) | ![Canonical PPT Architecture Plate](docs/previews/02-ppt-arch-plate.png) |

| Scrollama LaTeX 公式聚光精读 | 严格限定的 Three.js 三维数学流形 |
| :---: | :---: |
| ![Interactive LaTeX Formula Walkthrough](docs/previews/03-latex-formula-walkthrough.png) | ![Genuine 3D Safe-Softmax Manifold](docs/previews/04-3d-manifold.png) |

| 浅纸面同步代码—张量步进演练 |
| :---: |
| ![Light Code-Tensor Walkthrough](docs/previews/05-code-tensor-walkthrough.png) |

---

## 目录结构 Structure

```text
swiss-interactive-courseware/
├── SKILL.md                             # Swiss-Distill v6.6 核心工作流与双层引导铁律
├── references/
│   ├── v6-api-reference.md              # 100% 离线 HTML 模板与 window.SwissPedagogy API 手册
│   └── academic-rigor-checklist.md      # 学术严谨性自查清单（禁止自造伪定理 / 严明浮点边界）
├── resources/
│   ├── swiss-system.css                 # 5 套矿物主题 + 全局光学雕版 + 完整组件样式
│   ├── pedagogy-engine.js               # 共享教案、公式聚光、PPT导出、Three.js、批注与测验引擎
│   └── vendor/                          # 136 个 100% 离线字体与前端库（KaTeX / Three / Scrollama）
├── scripts/
│   └── verify_course.py                 # 自动化反回归 & 学术严谨性静态校验脚本
└── docs/
    └── previews/                        # GitHub 展示预览图（安装到 Agent Skills 目录后可按需保留或忽略）
```

---

## 安装与使用 Installation & Usage

### 安装到 Agent Skills 目录

**Antigravity / Gemini CLI（推荐）：**

```bash
git clone https://github.com/enemyzero2/swiss-interactive-courseware.git ~/.gemini/config/skills/swiss-interactive-courseware
```

**Codex / Claude Code / 通用 `~/.agents/skills`：**

```bash
git clone https://github.com/enemyzero2/swiss-interactive-courseware.git ~/.agents/skills/swiss-interactive-courseware
```

*(Windows PowerShell 下将 `~/.gemini` 替换为 `$env:USERPROFILE\.gemini` 即可。)*

### 典型调用示例 Prompts

安装完成后，直接在对话中提及或调用 `swiss-interactive-courseware` 即可，例如：
- 「使用 `swiss-interactive-courseware`，把 FlashAttention / DeepSeek MLA / GRPO 论文做成一套可导出 PPT 架构图、带 LaTeX 公式聚光精读的 100% 离线交互研读专著。」
- 「帮我把这份机器学习推导笔记重构为 Swiss-Distill 风格的高密度教学网页，加上 6 色教师页边批注和随堂自测。」

### 自动化静态校验

生成网页后，在课程目录旁运行内置校验脚本（要求返回码 `0` 且 `rigor=0`）：

```bash
python scripts/verify_course.py <path-to-your-course-dir>
```

---

## License

[MIT License](LICENSE) © 2026 [enemyzero2](https://github.com/enemyzero2)
