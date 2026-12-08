---
name: swiss-interactive-courseware
description: >-
  Build rigorous, 100% offline, Swiss-Distill v7.0 interactive technical lessons
  and visual monographs: publication-grade living model architecture plates with
  borderless feathered mineral-wash & optical-engraving hover lenses, dual-layer
  progressive scaffolding (collapsible §00 primer, upfront experimental protocol
  briefs, and .term-gloss inline hover glossary), feathered mineral-wash hero
  headers with page-wide tactile engraving emphasis, Google Latin + LXGW WenKai
  typography, fluid kinetic 2D pedagogical motion primitives, Scrollama sticky
  matrices & elastic LaTeX formula walkthrough spotlights, light-paper
  code-tensor walkthroughs, strictly scoped Three.js 3D manifolds, and a
  high-density book-margin Teacher Marginalia system. Use when the user asks to
  create, expand, or refine an interactive technical lesson, courseware, or
  visual paper monograph.
---

# Swiss-Distill v7.0 Interactive Courseware Workflow

Use this runbook whenever creating or upgrading an interactive technical teaching webpage, study monograph, or multi-module curriculum.

## 1. Audience, Dual-Layer Accessibility & First-Mention Discipline
- **Clarify scope & baseline upfront**: When given an ambiguous placeholder or multi-topic syllabus, ask concisely which topic(s), target reader baseline (beginner / intermediate / domain specialist), and packaging format (standalone monograph SPA vs. multi-HTML curriculum) the user prefers.
- **Dual-Layer Progressive Scaffolding (Dense for Experts, Zero-Friction for Beginners)**:
  - Keep main `.prose` crisp and non-repetitive for specialists, while guaranteeing immediate zero-noise lifelines so readers with weaker foundations never hit an unexplained wall:
    1. **Collapsible `§00` Prerequisite & Notation Primer (`<details class="swiss-prereq">`)**: Place right below the Hero and before `§01`, **collapsed by default** (zero clutter for experts, 1-click expandable for newcomers) with 4–8 plain-language foundational concepts and a key tensor/symbol notation table.
    2. **First-Mention Self-Containment (首次出现必声明)**: Every domain term, acronym, dataset, baseline method, metric, or ablation variant MUST be declared in 1 concise plain sentence on its **first appearance** (what it is, what it does/measures, why it is here). Never parachute naked jargon into prose or diagrams.
    3. **Experimental Protocol Brief First (实验先立靶子再放图)**: Before ANY experimental chart, benchmark table, ablation matrix, or evaluation figure, insert a `.swiss-exp-brief` block declaring **all** experimental items upfront: datasets/tasks, compared baselines, metrics with explicit optimization direction (`↑ 越高越好` / `↓ 越低越好`) & units, and controlled variables.
    4. **Inline Hover Glossary (`.term-gloss` + `SwissPedagogy.initGlossary`)**: Attach `.term-gloss[data-term]` (light dashed underline, non-intrusive) to prerequisite concepts and **repeat mentions of experimental items/baselines** in later sections so readers never lose track halfway through a long paper.
- **High-density textbook rigor (Never sparse demo fluff)**:
  - Expand main `.prose` to full column width (`max-width: 100%`, compact `line-height: 1.80`, concise section padding).
  - Structure insights cleanly into numbered subsections, frameless `.swiss-theorem` callout blocks (`PROPOSITION`, `PROPERTY`, `LEMMA`, `BOUND`), `.dense-bullets` proofs/properties, and `12`–`20` dense teacher marginalia annotations per chapter.
  - Derive every formula from tensor shapes, algebraic group properties, or hardware ratios rather than asking the student to rote-memorize.

## 2. Seven-Part Pedagogical Skeleton & Strict Visual Modality Matrix
Every complete interactive monograph follows a cohesive progressive arc, assigning each concept to its highest-clarity visual modality (never forcing Three.js 3D onto 2D workflows):

| Concept / Teaching Moment | Required Modality | v7.0 Engine API & Container |
| --- | --- | --- |
| Prerequisites, unfamiliar jargon & experimental item definitions | **Dual-Layer Progressive Scaffolding** | `<details class="swiss-prereq">` (`§00` collapsed primer) + `.swiss-exp-brief` (upfront experiment brief) + `.term-gloss` (`initGlossary`) |
| Live token generation & GPU hierarchy flow (Frame-0 alive!) | **Dense Living Flow Field** | `renderFlowArcStage` or domain equivalent (tiled memory banks, pulsing compute arrays, live utilization gauges, switchable modes) |
| Model architecture for study, hover deep-dive & PowerPoint slides | **Living Publication Architecture Plates + Borderless Hover Lens + PPT Export** | `LivingArchEngine` (`createPlate` / Raschka nested triple-zoom / 3-col hardware composite / Bezier ribbons + `.living-lens` feathered mineral-wash hover sheet + `exportPlate` `.svg` & 3× `.png` export; see [living-architecture-spec.md](./references/living-architecture-spec.md)) |
| Multi-step algebraic equations & derivations | **Scrollama Interactive LaTeX Formula Walkthrough** | `renderFormulaWalkthrough` (KaTeX `\htmlClass{fw-term fw-t<k>}{...}` + elastic `.formula-focus-box` spotlight + Scrollama narrative & clickable terms) |
| Rotations, inner products, projections, 2D planes | **Interactive 2D Math Plane** | `renderInteractiveMathPlane` (Pointer-drag handles, synced cosine curve, shift-invariance proof) |
| Head grouping (`MHA → GQA → MQA`), pipelines, loop/warp partition | **Animated 2D Multi-Head Dataflow** | `renderMultiHead2DFlow` or dual-pane 2D comparison (Glowing packets, live bandwidth savings & `RollingNumber` compression) |
| Complexity collapse (`O(n²) → O(n)`) & kinetic block tiling | **Kinetic Scrollama Sticky Matrix** | `renderScrollyMatrix` or domain tiling grid (Projection beams, live cell values, animated rescale pulse bar, sticky probe) |
| Virtual-to-physical memory paging & Prefix CoW | **Bezier Memory Table Mapper** | `renderBezierMapper` (`+ token`, `CoW ref=2`, contiguous fragmentation diff) |
| Hyperparameter sizing & hardware boundaries | **60fps Interpolated Budget Calculator** | `renderKvCalculator` (Animated stacked bars, ghost baseline, H100/A100 threshold) |
| Small-scale exact arithmetic & causal masks | **Clickable Numeric Heatmap Matrix** | `renderNumericMatrix` (Masked upper-triangle hatch, cell inspection) |
| Mapping math formulas directly to PyTorch kernels | **Light Archival Code + Tensor Walkthrough** | `renderCodeTensorWalkthrough` (Dual-mode light `.code-plate` + elastic `.code-focus-bar` synced to live HBM/SRAM/Register SVG) |
| Roofline models, VRAM scaling laws, Pareto frontiers | **Pure-SVG Multi-Panel Scientific Plots** | `.sci-figure` + `renderSciLineChart` / `renderSciBarChart` / `renderSciScatterChart` |
| **Genuinely 3D abstract math / spatial topology ONLY** | **On-Demand Three.js 3D Stage** | `createThreeStage` (e.g., **3D Multi-Frequency RoPE Phase Helix**, **3D Safe-Softmax FP16 Overflow Surface**, **3D Non-Convex Loss Saddle Landscape** — NEVER plain Q/K/V boxes) |

## 3. Swiss-Distill v7.0 Aesthetic & Anti-Regression Invariants

### Visual Craft & Anti-AI-Slop Discipline
- **Page-Wide Tactile Engraving System (Never Hero-Only)**:
  - Keep `html[data-tex]` synced via `SwissPedagogy.setTexture(texKey)` (`fluted` / `halftone` / `engraving` / `fine-grid`) whenever hero texture pills or theme palettes change.
  - Propagate restrained feathered engraving washes (via CSS `mask-image` fading seamlessly into `var(--bg-paper)`) onto `.swiss-theorem`, `.math-block`, `.fw-sticky-plate`, `.swiss-engrave-stage` headers, and key SVG focus chambers (using theme-reactive SVG `<pattern>` defs) to give key takeaways tactile weight — never isolate engraving textures solely inside the opening hero.
- **No Theme Swatch Showcase Walls Inside Real Monographs**:
  - **NEVER** render the 5-card large theme specimen gallery (`#specimen-theme-gallery`) inside a real paper study monograph or technical course! Keep theme switching sleek inside the topbar 5-dot switcher + Hero texture pills. Reserve the swatch gallery strictly for standalone design-system showcase demos.
- **Seamless Feathered Mineral Hero (Zero Hard Cutout Edges)**:
  - Use `.swiss-hero-feathered` topped by the 4px `.hero-spectrum-bar` and subtle optical texture (`.hero-feathered-tex.tex-fluted/halftone/engraving/fine-grid`) masked with a vertical transparency gradient into `var(--bg-paper)` (`linear-gradient(180deg, var(--hero-wash-top) 0%, var(--hero-wash-mid) 56%, var(--bg-paper) 100%)`).
  - **NEVER** slap an un-feathered dark box directly atop light paper with a harsh horizontal edge.
- **Publication Ink Authority & Living Architecture Craft (Follow [living-architecture-spec.md](./references/living-architecture-spec.md))**:
  - **Zero washed-out wireframes or line-through-box defects**: Use confident `1.7–2.1px` dark ink strokes (`#17201B` / `var(--ink-primary)`), filled `<marker>` arrowheads, 3-tier nested Raschka contrast with **100% opaque atomic pills**, orthogonal residual loops terminating strictly at box edges, symmetric non-crossing fan-out/fan-in trees, and real Unicode math glyphs (`cₜᴷⱽ`, `Sᵢⱼ`, `Top-Kᵣ`) in SVG text (never raw ASCII `_t` / `^{KV}`).
  - **Borderless Feathered Mineral-Wash Hover Lens (`.living-lens`)**: Zero rectangular borders (`border: none`), `98%` mineral-paper core + `12px` blur (zero bleed-through) + `20px` outer perimeter feathering + live `html[data-tex]` optical engraving wash, showing KaTeX formulas, tensor shape pills, data-flow explanations, and polymorphic `microVisual` charts on hover with smooth `opacity/transform/filter` transitions.
- **Anti-Box / Anti-Card Discipline**: Prose, math displays, theorems, tables (`.swiss-table` Booktabs), interactive calculators, and marginalia breathe directly on warm mineral archival paper (`#F4F4EE` default) separated strictly by whitespace and `1px` hairlines. Never wrap sections in nested white rounded boxes, drop shadows, or rainbow border pills.
- **Five Theme-Reactive Mineral Palettes**: `moss` (**Moss Light**, default), `harbor` (**Harbor Dawn**), `sage` (**Sage Horizon**), `kelp` (**Kelp Forest**), and `yuzu` (**Yuzu Grove**). Map SVG diagram/motion colors via CSS custom properties (`var(--k)`, `var(--v)`, `var(--q)`, `var(--bg-paper)`, `var(--rule-heavy)`) so every theme switch recolors the entire page and all interactive SVGs live.
- **100% Offline Bilingual Typography Stack**:
  - **Latin, Numerals & UI**: `Plus Jakarta Sans Variable` + `Roboto Mono Variable` (`tabular-nums`).
  - **Chinese Display & Prose**: `Noto Serif SC` / `Source Han Serif SC` (headings) + `LXGW WenKai Screen` (霞鹜文楷, body prose).

### Hard Engineering Guards (Never Regress These)
1. **Frame-0 Populated Hero**: Initialize `renderFlowArcStage` already populated (`initialIdx` mid-sequence) so initial paint is never blank.
2. **Code Plate Whitespace Safety**: `.code-line` inside `.code-plate` MUST use `display: block; white-space: pre;` — **NEVER** `display: flex`, which collapses HTML whitespace between syntax spans (`defdecode_step`).
3. **Scrollama Sticky Safety**: Keep ancestors (`.swiss-study-shell`, `.swiss-main-col`, `.swiss-page`, `.swiss-section`) free of `overflow: hidden` / `overflow: auto` (use `overflow-x: clip` on `body` only) so `position: sticky` works reliably.
4. **Marginalia Rail Isolation**: Never apply negative right margins (`.l-wide`) inside `.swiss-main-col` while the sticky `.swiss-marginalia-rail` is attached, preventing page-level horizontal overflow.
5. **Single-Line RoughNotation Guard**: Always trigger `initRoughMarks` after `document.fonts.ready`, cap at `4`–`6` restrained marks per monograph, and wrap any `circle` or `box` target span in `.rn-nowrap` (`display: inline-block; white-space: nowrap;`) so it can never draw a giant multi-line oval across unrelated lines.
6. **Number-Flow Init Guard**: `createRollingNumber` passes `animate=false` on initial build and validates `currentStr === expected` inside `rAF` so initial synchronous updates are never overwritten.
7. **Dual Viewport Integrity**: Both `1440×940` desktop and `780×940` narrow tablet viewports MUST maintain `document.documentElement.scrollWidth <= window.innerWidth`.

## 4. High-Density Teacher Marginalia & 6-Color Highlighter System
- **Six Annotation Types**: `plain` (**说人话**), `why` (**为什么**), `derive` (**怎么来的**), `example` (**举个例子**), `link` (**知识关联**), `pitfall` (**容易误解**), each mapped to a color-coded left stripe in `.marg-card[data-type]`.
- **`plain` ("说人话") Minimum Quota (`>= 25%`)**: At least **25%** of inline annotations in every monograph MUST be `type: "plain"`, explicitly unpacking high-barrier concepts, equations, or experimental setups in everyday intuition so weaker-foundation readers can filter the margin rail by `类型: 说人话` or `层级: 必须掌握`.
- **Three Mastery Tiers**: `core` (`★ 必须掌握`), `recommended` (`◆ 建议理解`), `advanced` (`▲ 进阶拓展`), with filter dropdowns + global clean-reading toggle (`✎ 教师批注: 开 / 关`).
- **Execution Order**: Call `renderMath(document.body)` and `highlightAllCodeBlocks()` **before** `initAnnotations(...)`, then run `initCitations()` and `initGlossary(entries)`. Verify zero overlapping target substrings against `.rn` spans or KaTeX `$...$`, avoid wrapping a `.term-gloss` tag across an annotation's `highlightText` substring, and keep Spotlight sleek at initial load instead of duplicating `#01` right above `#01`.

## 5. Offline-First Packaging & API Reference
1. **Copy-and-Go Bundle**: Copy [swiss-system.css](./resources/swiss-system.css), [living-arch.css](./resources/living-arch.css), [pedagogy-engine.js](./resources/pedagogy-engine.js), [living-arch-engine.js](./resources/living-arch-engine.js), and the full offline [vendor/](./resources/vendor/) folder (`plus-jakarta`, `roboto-mono`, `lxgw`, `katex`, `rough-notation.iife.js`, `scrollama.min.js`, `three.min.js`) into `<course>/assets/`.
2. **HTML Boilerplate & Engine Signatures**: Follow [v6-api-reference.md](./references/v6-api-reference.md) for exact `<head>` / `<script>` tags, `window.SwissPedagogy`, and `window.LivingArchEngine`, and [living-architecture-spec.md](./references/living-architecture-spec.md) for living architecture plate copy contracts.
3. **Zero CDN / Zero ESM**: Never inject external CDN URLs or `<script type="module">` tags so opening via `file://` works instantaneously without CORS issues or internet access.

## 6. Academic Rigor Audit & Dual Verification (Mandatory)
1. **Academic Rigor Audit**: Audit all headings, `.swiss-theorem` headers, equations, and quiz explanations against [academic-rigor-checklist.md](./references/academic-rigor-checklist.md) — zero coined theorems (`THEOREM X.Y` for informal rules), precise mathematical terms, explicit empirical boundaries, and strict 2D-vs-3D modality discipline.
2. **Static & Anti-Regression Verification**: Run `python <skill>/scripts/verify_course.py <course_dir>` to confirm exit code `0`: zero JS syntax errors, zero missing IDs, 100% annotation highlight/formula/glossary matches, zero missing local assets, zero CDN/module tags, `.code-line` non-flex guard, `.rn-nowrap` single-line guard, and zero rigor flags.
3. **Headless Chrome CDP / Browser QA**: Inspect rendered pages at `1440×940` and `780×940` verifying zero console/runtime errors, all vendored fonts loaded, zero `.katex-error`, `scrollWidth <= innerWidth`, working theme/texture switching, borderless `.living-lens` hover fade-in/out (`opacity 1↔0`, zero bleed-through, zero raw ASCII subscripts inside SVG `<text>`), working PPT SVG/PNG export, working Scrollama sticky pinning, and crisp visual spacing via screenshots.
