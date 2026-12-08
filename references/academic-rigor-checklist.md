# Academic Rigor Self-Audit Checklist for Technical Courseware

Never present pedagogical analogies, empirical benchmarks, or coined intuitions as formal academic theorems or physical laws. Before finalizing any lesson, audit all headings, formula boxes, prose, and quiz explanations against these rules:

1. **No Coined Theorems or "Iron Laws"**
   - Bad: "二跳回声定理 (2-Hop Echo Theorem)", "硬件物理铁律", "Roofline 定律", `THEOREM X.Y` for an informal observation.
   - Good: "多层双向信息泄漏机制 (`PROP`)", "Roofline 一阶性能上界分析模型 (Williams et al., 2009)", "工程关键约束".

2. **Check Exact Mathematical Terminology**
   - Distinguish **因果前缀不变性 (Causal Prefix Invariance)** (appending tokens at the tail preserves fixed prefix states) from **时间平移不变性 (Time-Translation Invariance)** (broken by absolute positional embeddings and RoPE).
   - Distinguish **页表寻址映射 (Address Mapping)** (injection into allocated slots per request; many-to-one under Copy-on-Write) from **双射 (Bijection)** (false whenever free frames or shared CoW blocks exist).
   - Distinguish **high-dimensional geometric intuition** (low subspace overlap) from strict mathematical orthogonality.

3. **State Idealized & Empirical Boundaries Explicitly**
   - When citing empirical statistics (e.g., 60%–80% KV Cache waste in Kwon et al. SOSP '23, 15% MLM ratio, 80/10/10 split, optimal `B_block ∈ {16, 32}`), frame them explicitly as benchmark measurements or microarchitectural trade-offs rather than universal constants.
   - When claiming numerical equivalence (e.g., Prefill GEMM vs. Decode GEMV, Online Softmax vs. Standard Softmax), note that exact equality holds in real arithmetic while GPU FP16/BF16 shows minor rounding drift due to floating-point non-associativity.

4. **Understanding Over Memorization**
   - Avoid "工业界必背公式 / MUST-MEMORIZE". Frame formulas as natural derivations from tensor shapes, memory layouts, or hardware ratios.

5. **Visual Modality Rigor (2D Dataflow vs. Genuine 3D Manifolds)**
   - **Never force Three.js 3D onto 2D problems**: Input-to-head splits (`MHA` / `GQA` / `MQA`), token pipelines, attention score matrices, and memory allocators belong in animated **2D SVG flows** (`renderMultiHead2DFlow`, `renderBezierMapper`, `renderFlowArcStage`), where labels are crisp and broadcast ratios are legible at a glance.
   - **Reserve Three.js strictly for genuine 3D objects**: Use `createThreeStage` only when the third spatial axis carries indispensable mathematical meaning that flattens ambiguously in 2D — e.g., **multi-frequency RoPE phase helices `(Re, Freq Band i, Im)`**, **3D non-convex loss saddle landscapes**, or spatial 3D graph embeddings.

6. **Canonical PPT-Ready Living Architecture Diagrams (`living-architecture-spec.md`)**
   - Enforce publication ink authority (`1.7–2.1px` dark outlines + filled triangular arrowheads), 3-tier nested enclosures with 100% opaque atomic pills, zero line-through-box or crossing spaghetti wires, calibrated axes on runtime comparisons, zero raw ASCII subscripts (`_t`, `^{KV}`) in SVG `<text>`, and clean white-plate `exportPlate` / `exportSvgForPpt` PPT export.

7. **First-Mention Self-Containment, Experimental Protocol Brief & Cross-Background Accessibility**
   - **Zero Parachuted Jargon or Unexplained Experiments**: Audit every domain acronym, baseline method, dataset, metric, and ablation variant — each MUST be explained in plain language on its **first appearance** (what it is, what it does/measures, why it is included).
   - **Declare Experimental Items Before Plotting**: Verify every experimental/evaluation section places a `.swiss-exp-brief` declaration **before** charts, tables, or interactive benchmarks, explicitly naming all tasks, baselines, controlled settings, and metrics with direction arrows (`↑ 越高越好` / `↓ 越低越好`) and units.
   - **Cross-Section Memory Aid & Beginner Lifelines**: Confirm `§00` `<details class="swiss-prereq">` sits collapsed between Hero and `§01`, repeat mentions of experimental items/unfamiliar terms in later sections attach `.term-gloss` hover popovers (`initGlossary`), and `plain` ("说人话") annotations make up `>= 25%` of inline marginalia.
