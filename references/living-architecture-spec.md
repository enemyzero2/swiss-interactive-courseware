# Swiss-Distill v7.0 Publication-Grade Living Architecture Specification

Use this specification whenever drawing **model architectures, system pipelines, or multi-component mathematical workflows** in `swiss-interactive-courseware` (powered by `assets/living-arch.css` and `assets/living-arch-engine.js`).

Every architecture figure MUST look like a curated top-conference plate (NeurIPS / ICLR / Sebastian Raschka / DeepSeek-V3 / FlashAttention / Polo Club) when static — AND feel effortlessly alive when hovered or animated on the web.

---

## 1. The Six Publication Ink & Living-Motion Laws (Mandatory)

1. **Ink Authority & Filled Arrowheads (No Pale Wireframes)**
   - Primary structural borders, axes, and connectors MUST use crisp, confident dark ink (`1.7px–2.1px` `var(--ink-primary)` / `#17201B`), NEVER washed-out `1px` light gray skeleton boxes.
   - Define real filled triangular `<marker>` arrowheads in `<defs>` (`arrow-ink`, `arrow-accent`, `arrow-k`, `arrow-q`, `arrow-v`) and apply `marker-end` cleanly to every directed dataflow path.

2. **Three-Tier Nested Contrast & 100% Opaque Atomic Pills**
   - Establish unmistakable structural hierarchy across three visual planes:
     1. **Tier 1 Outer Model Shell**: Rounded mineral cool-gray enclosure (`color-mix(in srgb, var(--bg-subtle) 82%, var(--ink-primary) 18%)`, `2px` dark border) framing input/output layers and repeated core blocks.
     2. **Tier 2 Saturated Core Frame**: Theme-reactive saturated core enclosure (`color-mix(in srgb, var(--k) 68%, #FFFFFF 32%)`, `2px` dark border) with bottom-left curly brace `{` and crisp `×L` repeat badge.
     3. **Tier 3 Opaque Atomic Operator Pills**: 100% opaque solid fills — `#FFFFFF` for normalizers/projections, dark slate `#454F59` with bold `#FFFFFF` text for the hero operator, cool silver `#CFD7DF` for secondary blocks, warm cream `#FDF4D8` for multi-head attention bars, and diagonal hatch `<pattern>` fills for cached inference vectors.

3. **Zero Line-Through-Box & Zero Spaghetti Crossings (CRITICAL)**
   - **NEVER draw one continuous line running behind or through any operator pill or text label.** Every connector segment MUST terminate strictly at `box.edge` (with arrowhead) and start anew from the opposite `box.edge`.
   - Route residual skip connections along crisp orthogonal outer tracks (`⊕` junction circles with horizontal arrowheads).
   - Route multi-branch structures (such as `Router → Experts → ⊕`) as clean symmetric fan-out / fan-in ray trees + a dedicated orthogonal Shared Expert bypass — **zero tangled crossing spaghetti wires**.

4. **Dotted Zoom Chambers & Perimeter Engineering Callouts**
   - Connect complex sub-modules (e.g., `SwiGLU`, `DeepSeekMoE`, `MLA`) via thick round-dotted leaders (`stroke-width: 2.2px; stroke-dasharray: 2 5; stroke-linecap: round`) to right-hand dotted-border zoom chambers.
   - Surround the outer macro backbone with radial dotted engineering callouts displaying real dimensions, head counts, context windows, and active parameter ratios (`129K`, `7,168`, `128 Heads`, `37B / 671B`) with highlighted accent numbers.

5. **Real Typeset Math Glyphs (Zero Raw ASCII Subscripts in SVG)**
   - **Strictly ban** raw LaTeX/ASCII substrings like `c_t^{KV}`, `k_t^R`, `S_{ij}`, `P̃_ij`, `Top-K_r`, or `1..N_r` inside SVG `<text>` labels. Always render crisp Unicode typography (`cₜᴷⱽ`, `kₜᴿ`, `Sᵢⱼ`, `P̃ᵢⱼ`, `Oᵢ`, `Qᵢ`, `Kⱼ`, `Vⱼ`, `Top-Kᵣ`, `Nᵣ`) or `<tspan>`. Full LaTeX belongs inside `katex.render(...)` inside the hover lens.

6. **Borderless Feathered Mineral-Wash Hover Lens (`.living-lens`) & Silky Physics**
   - **Hover Lens Craft**:
     - `border: none` (zero solid rectangular box outline).
     - `98%` opaque mineral paper core (`color-mix(in srgb, var(--bg-paper) 98%, transparent)`) + `backdrop-filter: blur(12px)` so underlying diagram text NEVER bleeds through, softly feathered to `transparent` only along the outer `20px` perimeter.
     - Live `html[data-tex]` optical engraving wash (`.living-lens-engrave`) + feathered top spectrum bar (`.living-lens-spectrum`) reacting automatically to all 5 themes (`Moss`, `Harbor`, `Sage`, `Kelp`, `Yuzu`) and 4 optical textures (`fluted`, `halftone`, `engraving`, `fine-grid`).
     - Silky CSS transition (`opacity 280ms`, `transform 320ms`, `filter 260ms`, `cubic-bezier(0.22, 1, 0.36, 1)`); non-occluding viewport-clamped placement; `170ms` hover bridge; click-to-pin toggle + `Escape` / outside-click dismiss.
   - **Polymorphic Content Per Node**: Each `[data-node]` lens adapts dynamically with:
     - Component badge, topological location, and Chinese title
     - Tensor shape transformation chain pills (`[B, T, 7168] → × Wᴰᴷⱽ → [B, T, 512]`)
     - Rendered KaTeX display formula (`font-size: 0.88em` scaled cleanly with zero scrollbar)
     - Plain-language `"此刻数据发生了什么变化"` explanation
     - One of 5 domain-matched `microVisual` mini-charts (`metrics`, `ratio`, `vector`, `bars`, `matrix`)
   - **Causal Path Spotlight & Clean PPT Export**: Hovering any `[data-node]` dims unrelated nodes (`opacity: 0.72`) and wires (`opacity: 0.20`), illuminates connected edges (`opacity: 1`), and accelerates moving signal dots along the active causal path. Clicking **Export SVG / 3× PNG** strips `.is-transient-anim` & hitboxes, enforces `#FFFFFF` paper, resolves CSS theme vars to light publication hex colors, and exports via `SwissPedagogy.exportSvgForPpt`.

---

## 2. Three Flagship Layout Archetypes

Choose the structural archetype that matches the paper's core contribution (or build custom plates atop `window.LivingArchEngine.createPlate` + `box` + `microChart`):

| Archetype | Ideal Paper / Topic | Visual Signature |
| --- | --- | --- |
| **A. Nested Triple-Zoom Blueprint** (`renderDeepSeekLivingPlate`) | Transformer / Attention / MoE / Multimodal model architectures | Left Raschka 3-tier backbone + perimeter dim callouts + right triple dotted zoom chambers (`SwiGLU`, `MoE` tree + token routing pills, `MLA` diagonal-hatched cache) |
| **B. 3-Column Hardware × Tiling × Runtime Composite** (`renderFlashAttnLivingPlate`) | GPU kernels, memory-wall systems, quantization, speculative decoding | Left phase-lit hardware pyramid (`SRAM/HBM/DRAM`) → Middle tiled execution loop (`Outer/Inner`, sliding SRAM compute matrix, rescale bar) → Right calibrated `Time (ms)` axis stacked bar comparison |
| **C. Bezier Sankey Ribbons × Interpolating Matrix** (`renderRibbonExplainerPlate`) | Token-level interpretability, attention head specialization, sequence flow | Horizontal token tracks + embedding mini-bars → 3-color `Q/K/V` Bezier ribbons → Head-switching smoothly interpolating `N×N` causal dot-matrix → MLP hourglass → Live Top-k probability bars |

---

## 3. Clean Copy Separation Contract (`window.<TOPIC>_COPY`)

Never hardcode explanatory Chinese text inside SVG layout functions. Keep all prose, KaTeX strings, shape badges, phase steps, and `microVisual` specs in a separate `assets/<topic>-copy.js` data dictionary:

```js
window.TOPIC_COPY = {
  common: {
    play, pause, step, exportSvg, exportPng,
    formulaLabel, shapeLabel, changeLabel,
    pinHint, unpinHint, lensDemoHint,
    exportedSvgMsg, exportedPngMsg
  },
  <plateKey>: {
    eyebrow, title, subtitle,
    nodes: {
      "<nodeKey>": {
        title: "组件中文名",
        badge: "核心定位 · 一句话标签",
        location: "在全图中的层级位置",
        shapes: ["输入形状", "→ 算子作用 →", "输出形状"],
        latex: "\\operatorname{Attn}(Q,K,V) = ...",
        whatChanged: "此刻数据流经该算子时究竟发生了什么变化（人话 + 精度/访存直觉）",
        microVisual: {
          type: "metrics | ratio | vector | bars | matrix",
          caption: "内置微图说明",
          // summaryNote for 'ratio' (avoid using key 'highlightText' so verify_course.py stays unambiguous)
        }
      }
    }
  }
};
```
