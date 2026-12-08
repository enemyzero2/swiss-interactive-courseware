# Swiss-Distill v7.0 API & Offline Boilerplate Reference

Use this reference whenever generating a new interactive technical lesson or multi-module course from `swiss-interactive-courseware`.

---

## 1. 100% Offline `file://` Head & Script Boilerplate

Copy `./resources/swiss-system.css`, `./resources/living-arch.css`, `./resources/pedagogy-engine.js`, `./resources/living-arch-engine.js`, and the entire `./resources/vendor/` folder into `<course>/assets/`. Zero external CDN URLs or `<script type="module">` tags are permitted.

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>课程标题 · Swiss-Distill v6</title>
  <link rel="stylesheet" href="assets/vendor/plus-jakarta/wght.css">
  <link rel="stylesheet" href="assets/vendor/roboto-mono/wght.css">
  <link rel="stylesheet" href="assets/vendor/lxgw/lxgwwenkaiscreen.css">
  <link rel="stylesheet" href="assets/vendor/katex.min.css">
  <link rel="stylesheet" href="assets/swiss-system.css">
  <link rel="stylesheet" href="assets/living-arch.css">
</head>
<body>
  <div id="swiss-topbar-mount"></div>
  <div class="swiss-progress-bar" id="progress" aria-hidden="true"></div>
  <main class="swiss-page">
    <!-- Hero + Sections + References -->
  </main>

  <script src="assets/vendor/katex.min.js"></script>
  <script src="assets/vendor/auto-render.min.js"></script>
  <script src="assets/vendor/rough-notation.iife.js"></script>
  <script src="assets/vendor/scrollama.min.js"></script>
  <script src="assets/vendor/three.min.js"></script>
  <script src="assets/pedagogy-engine.js"></script>
  <script src="assets/living-arch-engine.js"></script>
</body>
</html>
```

---

## 2. Seamless Feathered Mineral Hero Pattern (Zero Abrupt Cutout Box)

```html
<section id="sec-top">
  <div class="swiss-hero-feathered">
    <div class="hero-spectrum-bar" aria-label="当前主题五阶矿物色标条"></div>
    <div class="hero-feathered-tex tex-fluted" id="hero-tex-layer"></div>

    <div class="hero-feathered-specbar">
      <span>MONOGAPH CODE · HIGH-DENSITY EDITORIAL</span>
      <div class="hero-feathered-pills" id="hero-tex-pills">
        <button type="button" class="hero-feathered-pill is-active" data-tex="fluted">Fluted 长虹纹</button>
        <button type="button" class="hero-feathered-pill" data-tex="halftone">Halftone 网点</button>
        <button type="button" class="hero-feathered-pill" data-tex="engraving">Engraving 雕版线</button>
        <button type="button" class="hero-feathered-pill" data-tex="fine-grid">Fine Grid 细网格</button>
      </div>
    </div>

    <div class="swiss-grid" style="align-items: start;">
      <div class="col-2"><p class="swiss-hero-num">01</p></div>
      <div class="col-6">
        <span class="swiss-eyebrow">COURSE SUB-CODE</span>
        <h1 class="swiss-hero-title">主标题<br>副标题</h1>
        <p class="swiss-hero-en">English Monograph Subtitle</p>
        <p class="swiss-hero-lead">紧凑高密度导语……</p>
      </div>
      <div class="col-4">
        <div class="hero-feathered-meta">
          <table class="swiss-meta-table">
            <tr><th>主题</th><td>...</td></tr>
          </table>
        </div>
      </div>
    </div>

    <div class="hero-feathered-foot">
      <span data-theme-spec-label>--theme-moss-light · Moss Light (苔藓晨光)</span>
      <span id="hero-tex-spec-label">effect: fluted glass · feathered wash</span>
    </div>
  </div>
  <!-- Optional immediately visible Frame-0 motion field -->
  <div id="fig-hero-flow-mount"></div>
</section>
```

---

## 3. High-Density Prose, Theorem Blocks & Single-Line Marks

- Inside `.swiss-main-col .prose`, paragraphs expand full-width (`max-width: 100%`) at compact textbook density (`line-height: 1.80`, `margin-bottom: 12px`).
- Use `.swiss-theorem` (`PROPOSITION`, `PROPERTY`, `LEMMA`, `BOUND`) + `ul.dense-bullets` to structure derivations rigorously without nested white rounded boxes.
- Any inline RoughNotation `circle` or `box` MUST wrap its text in `<span class="rn rn-nowrap" id="rn-id">short text</span>` so line-wrapping never creates an oversized multi-line oval.

### 3.1 v6.6 Dual-Layer Scaffolding (`§00` Prereq Primer + `.swiss-exp-brief` + `.term-gloss`)

Place `<details class="swiss-prereq">` directly before `§01`, `<div class="swiss-exp-brief">` directly before any experiment chart/table, and wrap repeat or domain-specific terms in `.term-gloss`:

```html
<!-- 1. Collapsible §00 Prerequisite & Notation Primer (collapsed by default) -->
<details class="swiss-prereq" id="sec-prereq">
  <summary>
    <span class="prereq-summary-main">
      <span class="prereq-eyebrow">§00 · PRE-FLIGHT PRIMER</span>
      <span class="prereq-title">前置基础与符号速查（选读）</span>
      <span class="prereq-sub">已熟悉可跳过；点击 1 分钟建立核心直觉</span>
    </span>
    <span class="prereq-toggle-hint" aria-hidden="true"></span>
  </summary>
  <div class="swiss-prereq-body">
    <div class="swiss-prereq-grid">
      <div class="prereq-item">
        <div class="prereq-item-term">HBM vs. SRAM</div>
        <p class="prereq-item-desc">主显存容量大但带宽慢，片上 SRAM 极快但只有百 KB 级；减少搬运是加速关键。</p>
      </div>
    </div>
  </div>
</details>

<!-- 2. Upfront Experimental Protocol Brief (declare ALL items BEFORE figures/tables) -->
<div class="swiss-exp-brief" id="exp-protocol-brief">
  <div class="exp-brief-head">
    <span class="exp-brief-eyebrow">EXPERIMENT PROTOCOL BRIEF · 实验设定与评测项总览</span>
    <h3 class="exp-brief-title">以下实验重点对比四项设定（先看规则再读图）</h3>
    <p class="exp-brief-scope">统一硬件平台、序列长度范围与误差容忍度说明……</p>
  </div>
  <div class="exp-brief-grid">
    <div class="exp-brief-item">
      <div class="exp-brief-item-head">
        <span class="exp-item-name">TFLOP/s 有效算力</span>
        <span class="exp-item-tag">评价指标 ↑</span>
      </div>
      <p class="exp-item-desc">实际达成矩阵运算吞吐（越高越好），用来区分算力受限与访存受限。</p>
    </div>
  </div>
</div>

<!-- 3. Inline Glossary Span (also reuse on repeat mentions in later sections) -->
<p>在后续对比中，<span class="term-gloss" data-term="TFLOP/s">有效算力</span>显著提升……</p>
```

---

## 4. `window.SwissPedagogy` Engine Reference

### Navigation, Theme & Chrome
- `renderTopbar(activeModuleId, opts)`:
  - `opts` (optional for single-page monographs): `{ brandCode, brandTitle, brandHref, navItems: [{ id, num, title, href }] }`.
- `initTheme(defaultTheme)` / `setTheme(themeId)` / `getTheme()`:
  - Themes: `"moss"` (default), `"harbor"`, `"sage"`, `"kelp"`, `"yuzu"`.
- `setTexture(texKey)` / `getTexture()`:
  - Optical textures: `"fluted"`, `"halftone"`, `"engraving"`, `"fine-grid"`. Sets `html[data-tex]` and dispatches `swiss-texture-change` so feathered washes on `.swiss-theorem`, `.math-block`, `.swiss-engrave-stage`, and focal SVG `<pattern>` layers stay globally synced across the whole monograph. Also keep `applyHeroTexture` syncing `document.documentElement.dataset.tex`.
- **Real Monograph Rule**: Never embed the large 5-card `#specimen-theme-gallery` inside a real paper study monograph; let readers switch themes via the topbar 5-dot switcher and optical textures via the hero pills.
- `initProgressBar(selector)`: Drives top hairline `.swiss-progress-bar` `scaleX`.
- `initCitations()`: Hydrates `.cite[data-ref]` hover popovers from `<li id="ref-<id>">`.
- `initGlossary(entries)`:
  - Hydrates all `<span class="term-gloss" data-term="KEY">...</span>` spans (or inline `data-plain` / `data-role` / `data-example` / `data-cat` attributes) with a viewport-clamped floating card (`position: fixed`), keyboard (`Tab` + `Enter`/`Space` + `Escape`) support, and click-to-pin toggle.
  - `entries` shape: `{ "KEY": { title, cat, plain, role, example } }` (or compact `"KEY": "一句话解释"`). Additive across multiple calls; run alongside `initCitations()` **after** `renderMath` and `initAnnotations`.

### Typography Motion & Hand-Drawn Emphasis
- `createRollingNumber(targetEl, initialStr)`: Number-Flow vertical digit roller (`api.set(nextStr)`).
- `initRoughMarks([{ target, options }])`: Initializes `RoughNotation` strictly after `document.fonts.ready` with automatic single-line guard for circles/boxes (`4`–`6` marks max per monograph).
- `renderFormulaWalkthrough(mountEl, config)`:
  - Scrollama + Clickable **Interactive LaTeX Formula Walkthrough** with elastic spotlight `.formula-focus-box` that glides smoothly across `\htmlClass{fw-term fw-t<k>}{...}` sub-expressions (`katex.render(..., { displayMode: true, trust: true, strict: false })`).
  - `config`: `{ eyebrow, title, subtitle, playBtn, pauseBtn, latex, steps: [{ stepLabel, title, targets: ["fw-t0"], shapeBadge, rangeBadge, intuition, body }] }`.
  - Automatically dims inactive `.fw-term` groups, binds click-to-jump on every rendered `.fw-term` inside KaTeX, re-aligns via `ResizeObserver` & `document.fonts.ready`, and pairs scrolling `.fw-step-card` blocks beside the sticky `.fw-sticky-plate` (`top: 72px`).

### Living Publication Architecture Plates (`window.LivingArchEngine`)
- Follow [living-architecture-spec.md](./living-architecture-spec.md) for the Six Publication Ink & Living-Motion Laws and separate Chinese copy dictionary (`window.<TOPIC>_COPY`).
- `LivingArchEngine.createPlate(mountEl, copyObj, plateKey, opts)`:
  - Builds responsive `viewBox` SVG stage (`opts` optional: `{ width, height }`, defaulting to `1120×510` or `1160×640` for `deepseek`), Play/Pause/Step buttons, clean white-background PPT SVG / 3× PNG export (`exportPlate`), causal path spotlighting, moving signal pulses, and global `.living-lens` borderless feathered mineral-wash + optical-engraving hover sheets (`98%` paper core, `border: none`, smooth `opacity/transform/filter` fade, click-to-pin, `Escape` dismiss).
  - Each `[data-node]` reads `copy[plateKey].nodes[nodeKey]` containing `{ title, badge, location, shapes, latex, whatChanged, microVisual }` where `microVisual.type` is `"metrics"`, `"ratio"` (prefer `summaryNote`), `"vector"`, `"bars"`, or `"matrix"`.
- Helpers & Flagship Reference Plates exported on `window.LivingArchEngine`:
  - `box(g, x, y, w, h, label, fill, size, foreground)` — 100% opaque publication operator pill with crisp `1.8px` dark stroke.
  - `microChart(parent, data)` / `exportPlate(drawing, filename, format)`.
  - `renderDeepSeekLivingPlate(mountEl, copy)` — Raschka 3-tier nested backbone + `SwiGLU` / `DeepSeekMoE` / `MLA` triple dotted zoom chambers.
  - `renderFlashAttnLivingPlate(mountEl, copy)` — 3-column hardware pyramid × tiling compute loop × calibrated `Time (ms)` runtime bar chart.
  - `renderRibbonExplainerPlate(mountEl, copy)` — Bezier `Q/K/V` token ribbons × head-interpolating causal dot-matrix × Top-k probability bars.

### Pedagogical Motion & Legacy Diagram Primitives
- `renderFlowArcStage(mountEl, config)`: Frame-0 populated autoregressive attention arcs + packet pulse (`tokens`, `promptCount`, `initialIdx`, `salient`, `keyLabel`, `valueLabel`, `captionHtml`).
- `renderCanonicalArchDiagram(mountEl, config)`: Publication-grade white-plate architecture diagrams with preset switcher (`"decoder"`, `"vaswani"`, `"cnn"`), zoomed heatmap inset, node inspection, and **SVG / 3× 300-DPI PNG PPT export**.
- `exportSvgForPpt(svgEl, filenameBase, format)`: Direct client-side `.svg` (`"svg"`) or 3× `.png` (`"png"`) exporter for any inline vector diagram.
- `renderInteractiveMathPlane(mountEl, config)`: Interactive 2D RoPE vector rotation + synced cosine dot-product curve (`mInit`, `nInit`, `kAngleInit`, `phi0Init`, `thetaStep`, `"平移验证"` button).
- `renderScrollyMatrix(mountEl, config)`: 5-step Scrollama sticky compute matrix (`O(n²) → O(n)`) with cell hover probe & clickable step cards (`tokens`, `stepTexts`).
- `renderBezierMapper(mountEl, config)`: Interactive PagedAttention virtual-to-physical HBM mapper (`+ token`, `CoW`, `Contiguous Comparison`, `Reset`).
- `renderKvCalculator(mountEl, config)`: Smooth 60fps interpolated KV Cache VRAM calculator (`8B / 70B`, `FP16 / FP8`, `S & B` sliders, MHA ghost baseline, H100 threshold).
- `renderMultiHead2DFlow(mountEl, config)`: Animated 2D multi-head broadcast flow (`MHA 1:1 / GQA 4:1 / MQA 16:1`, live `H_kv` slider, glowing packets, compression ratio `RollingNumber`).
- `renderCodeTensorWalkthrough(mountEl, config)`: Dual-mode light archival `.code-plate` + elastic `.code-focus-bar` synchronized to live SVG tensor animations (`Mode 1 · Decode KV Concat` + `Mode 2 · PagedAttention Gather`). Note: `.code-line` must remain `display: block; white-space: pre;`.

### Quantitative Plots, Matrices, Code, Quizzes & Marginalia
- `renderNumericMatrix(container, opts)`: Interactive heatmap matrix with masked upper-triangle diagonal hatches (`rows`, `cols`, `data`, `selectedRow`, `selectedCol`, `colorHex`, `precision`, `maskedPredicate`, `onSelectCell`).
- `renderSciLineChart(containerOrId, opts)` / `renderSciBarChart` / `renderSciScatterChart`: Pure-SVG multi-panel `.sci-figure` plots.
- `renderTextbookDiagram(containerOrId, opts)`: Click-to-inspect node/edge/memory schematic renderer.
- `createThreeStage(containerId, opts)`: Built-in WebGL stage with custom spherical orbit controller & raycast picking (**strictly for true 3D math manifolds/structures only**).
- `renderMath(rootEl)` & `highlightAllCodeBlocks()`: Run KaTeX (`$$...$$`, `$...$`) + inline backticks + Python syntax highlighting **before** calling `initAnnotations`.
- `initAnnotations(moduleId, { sectionTiers, formulaBreakdowns, annotations })`: Injects right marginalia rail, hover Spotlight, color-coded left borders, inline fold drawers, and 6-color prose highlighters.
- `initQuizzes(moduleId, quizzes)`: Interactive multiple-choice checkpoint cards persisted in `localStorage`.
