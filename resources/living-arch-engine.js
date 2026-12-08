(function () {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const INK = "var(--ink-primary)";
  const MUTED = "var(--ink-secondary)";
  const RULE = "var(--rule-heavy)";
  const PAPER = "var(--bg-elevated)";
  const ACCENT = "var(--accent-primary)";
  const K = "var(--k)", Q = "var(--q)", V = "var(--v)";
  const CHANNELS = [Q, K, V];
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mounts = new WeakMap();
  let uid = 0;
  let hoverLens;

  function html(tag, parent, className, content) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (content != null) el.textContent = content;
    parent.append(el);
    return el;
  }

  function attrs(el, values) {
    for (const [key, value] of Object.entries(values)) el.setAttribute(key, value);
    return el;
  }

  function svg(tag, parent, values = {}) {
    const el = attrs(document.createElementNS(NS, tag), values);
    parent.append(el);
    return el;
  }

  const rect = (g, x, y, width, height, props) => svg("rect", g, { x, y, width, height, ...props });
  const path = (g, d, props) => svg("path", g, { d, fill: "none", ...props });
  const line = (g, x1, y1, x2, y2, props) => svg("line", g, { x1, y1, x2, y2, stroke: INK, "stroke-width": 1.8, ...props });
  const clamp = (n, min, max) => Math.min(Math.max(n, min), Math.max(min, max));
  const mix = (a, b, t) => a + (b - a) * t;
  const pct = (n) => (100 * n).toFixed(1) + "%";
  const damping = (dt, init) => init || reduce.matches ? 1 : 1 - Math.exp(-10 * dt);
  const approach = (a, b, blend) => Math.abs(a - b) < 0.001 ? b : mix(a, b, blend);

  function text(g, x, y, content, options = {}) {
    const { size = 14, weight = 550, fill = INK, align = "start", mono = false } = options;
    const el = svg("text", g, { x, y, fill, "font-size": size, "font-weight": weight, "text-anchor": align,
      style: "font-family:" + (mono ? "var(--font-mono)" : "var(--font-sans)") });
    el.textContent = content;
    return el;
  }

  const DARK = "#17201B";
  const WHITE = "#FFFFFF";
  const frameMix = "color-mix(in srgb, var(--bg-subtle) 82%, var(--ink-primary) 18%)";
  const coreMix = "color-mix(in srgb, var(--k) 68%, #FFFFFF 32%)";

  function box(g, x, y, w, h, label, fill = WHITE, size = 13, foreground = DARK) {
    const shape = rect(g, x, y, w, h, { rx: 6, fill, stroke: DARK, "stroke-width": 1.8 });
    const lines = Array.isArray(label) ? label : [label];
    lines.forEach((part, i) => text(g, x + w / 2, y + h / 2 + size * .34 + (i - (lines.length - 1) / 2) * (size + 2),
      part, { size, align: "middle", weight: 750, fill: foreground }));
    return shape;
  }

  function microChart(parent, data) {
    const figure = html("figure", parent, "living-micro");
    html("figcaption", figure, "", data.caption);
    const chart = (w, h) => svg("svg", figure, { class: "living-micro-svg", viewBox: "0 0 " + w + " " + h });
    const labels = (names) => {
      const row = html("div", figure, "living-micro-labels");
      names.forEach((name) => html("span", row, "", name));
    };
    switch (data.type) {
      case "metrics": {
        const list = html("dl", figure, "living-metrics");
        data.items.forEach(({ k, v }) => {
          const pair = html("div", list);
          html("dt", pair, "", k);
          html("dd", pair, "", v);
        });
        break;
      }
      case "ratio": {
        labels([data.leftLabel, data.rightLabel]);
        const g = chart(320, 14);
        rect(g, 0, 3, 320, 7, { rx: 3, fill: K, opacity: 0.19 });
        rect(g, 0, 3, 3.2 * data.pct, 7, { rx: 3, fill: Q });
        html("div", figure, "living-micro-highlight", data.summaryNote || data.highlightText || "");
        break;
      }
      case "vector": {
        labels([data.beforeLabel, data.afterLabel]);
        const g = chart(320, 35);
        [data.before, data.after].forEach((values, side) => {
          const stride = 144 / values.length;
          const x = side * 176;
          line(g, x, 33, x + 144, 33);
          values.forEach((v, i) => rect(g, x + i * stride + 2, 33 - v * 31, stride - 4, v * 31,
            { rx: 2, fill: side ? Q : K, opacity: 0.77 }));
        });
        break;
      }
      case "bars": {
        const g = chart(320, 54);
        const stride = 320 / data.bars.length;
        const max = Math.max(1e-6, ...data.bars.map(({ value }) => value));
        line(g, 0, 38, 320, 38);
        data.bars.forEach(({ label, value, active }, i) => {
          const x = stride * (i + 0.5), h = 34 * value / max;
          rect(g, x - stride * 0.25, 38 - h, stride * 0.5, h, { rx: 2, fill: active ? V : K, opacity: active ? 0.92 : 0.52 });
          text(g, x, 51, label, { size: 11, fill: MUTED, align: "middle" });
        });
        break;
      }
      case "matrix": {
        const n = data.labels.length, s = 17, column = 25;
        const g = chart(29 + n * column, 14 + n * s);
        g.classList.add("living-micro-matrix");
        data.labels.forEach((label, i) => {
          text(g, 28 + column * (i + 0.5), 10, label, { size: 8, align: "middle" });
          text(g, 23, 25 + s * i, label, { size: 8, align: "end" });
        });
        data.values.forEach((row, i) => row.forEach((value, j) => {
          const el = rect(g, 28 + column * j + 2, 13 + s * i, column - 4, s - 2,
            { rx: 2, fill: value ? K : RULE, opacity: value ? 0.27 + 0.73 * value : 0.48 });
          svg("title", el).textContent = data.labels[i] + " → " + data.labels[j] + " · " + pct(value);
        }));
        break;
      }
    }
    return figure;
  }

  function createLens() {
    const lens = html("aside", document.body, "living-lens");
    lens.inert = true;
    lens.setAttribute("aria-hidden", "true");
    ["backdrop", "engrave", "spectrum"].forEach((layer) => html("div", lens, "living-lens-" + layer));
    const body = html("div", lens, "living-lens-content");
    body.tabIndex = 0;
    let active, hint, timer, chart, microData, math, mathDisplay;
    let pinned = false;

    function place() {
      if (!active) return;
      const r = active.group.getBoundingClientRect();
      const w = lens.offsetWidth, h = lens.offsetHeight;
      const vw = document.documentElement.clientWidth, vh = window.innerHeight;
      const cx = (r.left + r.right - w) / 2, cy = (r.top + r.bottom - h) / 2;
      const options = [[r.right + 12, cy], [r.left - w - 12, cy], [cx, r.top - h - 12], [cx, r.bottom + 12]];
      let best = Infinity;
      for (const [x, y] of options) {
        const left = clamp(x, 16, vw - w - 16), top = clamp(y, 16, vh - h - 16);
        const ox = Math.max(0, Math.min(r.right, left + w) - Math.max(r.left, left));
        const oy = Math.max(0, Math.min(r.bottom, top + h) - Math.max(r.top, top));
        const score = ox * oy * (vw + vh + 1) + Math.abs(x - left) + Math.abs(y - top);
        if (score >= best) continue;
        best = score;
        lens.style.left = left + "px";
        lens.style.top = top + "px";
      }
    }

    function refresh() {
      if (!active) return;
      const data = active.getMicro();
      if (data === microData) return;
      microData = data;
      chart?.remove();
      chart = data ? microChart(body, data) : null;
      layoutLens();
    }

    function layoutLens() {
      if (!active) return;
      if (mathDisplay) {
        mathDisplay.style.fontSize = "";
        const width = mathDisplay.offsetWidth;
        const available = math.clientWidth - 2;
        if (available > 0 && width > available) {
          const fontSize = parseFloat(getComputedStyle(mathDisplay).fontSize);
          mathDisplay.style.fontSize = fontSize * available / width + "px";
        }
      }
      place();
    }

    function fill({ copy, common }) {
      body.replaceChildren();
      chart = microData = null;
      const meta = html("div", body, "living-lens-meta");
      html("span", meta, "living-lens-badge", copy.badge);
      html("span", meta, "living-lens-location", copy.location);
      html("h3", body, "living-lens-title", copy.title);
      hint = html("p", body, "living-pin-hint");
      function section(label) {
        const group = html("div", body, "living-lens-section");
        html("div", group, "living-lens-label", label);
        return group;
      }
      const chain = html("div", section(common.shapeLabel), "living-shapes");
      copy.shapes.forEach((shape, i) => {
        if (i && !shape.startsWith("→") && !copy.shapes[i - 1].endsWith("→")) html("span", chain, "", "→");
        html("span", chain, "living-shape", shape);
      });
      math = html("div", section(common.formulaLabel), "living-math");
      if (window.katex) window.katex.render(copy.latex, math, { displayMode: true, throwOnError: false });
      else math.textContent = copy.latex;
      mathDisplay = math.querySelector(".katex-display");
      html("p", section(common.changeLabel), "living-explanation", copy.whatChanged);
      refresh();
      body.scrollTop = 0;
    }

    const cancel = () => window.clearTimeout(timer);
    function close() {
      cancel();
      if (!active) return;
      active.group.setAttribute("aria-pressed", "false");
      active.spotlight(null);
      active = null;
      pinned = false;
      lens.inert = true;
      lens.setAttribute("aria-hidden", "true");
      lens.classList.remove("is-visible", "is-pinned");
    }

    function leave(group) {
      if (pinned || !active || (group && active.group !== group)) return;
      cancel();
      timer = window.setTimeout(close, 170);
    }

    function open(entry, pin = false) {
      if (pinned && !pin) return;
      cancel();
      if (pin && pinned && active === entry) return close();
      if (active !== entry) {
        if (active) {
          active.group.setAttribute("aria-pressed", "false");
          active.spotlight(null);
        }
        active = entry;
        fill(entry);
      }
      pinned = pin;
      hint.textContent = pinned ? entry.common.unpinHint : entry.common.pinHint;
      entry.group.setAttribute("aria-pressed", String(pinned));
      entry.spotlight(entry.group);
      lens.classList.toggle("is-pinned", pinned);
      lens.inert = false;
      lens.removeAttribute("aria-hidden");
      layoutLens();
      lens.classList.add("is-visible");
    }

    lens.addEventListener("mouseenter", cancel);
    lens.addEventListener("mouseleave", (e) => { if (!active?.group.contains(e.relatedTarget)) leave(); });
    lens.addEventListener("focusin", cancel);
    lens.addEventListener("focusout", (e) => { if (!lens.contains(e.relatedTarget)) leave(); });
    document.addEventListener("pointerdown", (e) => {
      if (!lens.contains(e.target) && !active?.group.contains(e.target)) close();
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
    window.addEventListener("scroll", (e) => {
      if (!active || lens.contains(e.target)) return;
      if (pinned) place();
      else close();
    }, { capture: true, passive: true });
    window.addEventListener("resize", layoutLens);
    document.fonts?.addEventListener("loadingdone", layoutLens);
    return {
      open, leave, refresh,
      reposition: (group) => { if (active?.group === group) place(); },
      release: (root) => { if (active && root.contains(active.group)) close(); }
    };
  }

  const slideColors = {
    "--bg-paper": "#FFFFFF", "--bg-elevated": "#FFFFFF", "--bg-subtle": "#EEF0ED", "--ink-inverse": "#FFFFFF",
    "--ink-primary": "#17201B", "--ink-secondary": "#43545C", "--rule-heavy": "#B1BDC2",
    "--rule-medium": "#D0D8DB", "--rule-light": "#E2E8E9", "--accent-primary": "#305F58",
    "--k": "#365D89", "--q": "#207362", "--v": "#A84E3A", "--npg-ochre": "#A96929", "--npg-plum": "#72596D",
    "--font-sans": '"Plus Jakarta Sans", "Microsoft YaHei", sans-serif',
    "--font-mono": '"Roboto Mono", "Microsoft YaHei", Consolas, monospace'
  };

  function exportPlate(drawing, filename, format) {
    const save = window.SwissPedagogy?.exportSvgForPpt;
    if (!save) return false;
    const clone = drawing.cloneNode(true);
    clone.querySelectorAll(".is-transient-anim, .living-hit").forEach((el) => el.remove());
    clone.querySelector(".living-paper").setAttribute("fill", "#FFFFFF");
    const theme = getComputedStyle(drawing);
    for (const el of [clone, ...clone.querySelectorAll("*")]) {
      for (const { name, value } of Array.from(el.attributes)) {
        if (name === "tabindex" || name.startsWith("data-") || name.startsWith("aria-")) el.removeAttribute(name);
        else if (value === frameMix) el.setAttribute(name, "#C7CBC7");
        else if (value === coreMix) el.setAttribute(name, "#7691AF");
        else if (value.includes("var(")) el.setAttribute(name, value.replace(/var\((--[\w-]+)\)/g,
          (_, token) => slideColors[token] || theme.getPropertyValue(token).trim()));
      }
    }
    return save(clone, filename, format);
  }

  function control(parent, label, click) {
    const button = html("button", parent, "living-control", label);
    button.type = "button";
    button.addEventListener("click", click);
    return button;
  }

  function choices(plate, label, items, name, select) {
    const row = html("div", plate.toolbar, "living-choice-row");
    html("span", row, "living-choice-label", label);
    const list = html("div", row, "living-options");
    attrs(list, { role: "group", "aria-label": label });
    const buttons = items.map((item, i) => control(list, name(item), () => pick(i)));
    function pick(index) {
      buttons.forEach((btn, i) => btn.setAttribute("aria-pressed", String(index === i)));
      select(items[index], index);
    }
    return pick;
  }

  function createPlate(mount, copy, key, opts) {
    mounts.get(mount)?.();
    mount.replaceChildren();
    const spec = copy[key], common = copy.common;
    const id = "living-" + key + "-" + ++uid;
    const root = html("article", mount, "living-plate");
    const header = html("header", root, "living-plate-head");
    const intro = html("div", header);
    html("div", intro, "living-eyebrow", spec.eyebrow);
    html("h3", intro, "living-plate-title", spec.title).id = id;
    html("p", intro, "living-plate-subtitle", spec.subtitle);
    const buttons = html("div", header, "living-actions");
    const toolbar = html("div", root, "living-toolbar");
    const [defW, defH] = key === "deepseek" ? [1160, 640] : [1120, 510];
    const width = (opts && opts.width) || defW;
    const height = (opts && opts.height) || defH;
    const drawing = svg("svg", root, { class: "living-svg", viewBox: "0 0 " + width + " " + height, "aria-labelledby": id, role: "group" });
    const defs = svg("defs", drawing);
    const arrowIds = new Map();
    for (const [name, ink] of [["ink", DARK], ["accent", ACCENT], ["k", K], ["q", Q], ["v", V]]) {
      const markerId = id + "-arrow-" + name;
      const marker = svg("marker", defs, { id: markerId, viewBox: "0 0 8 8", refX: 8, refY: 4,
        markerWidth: 7, markerHeight: 7, markerUnits: "userSpaceOnUse", orient: "auto" });
      path(marker, "M0 0 L8 4 L0 8 Z", { fill: ink });
      arrowIds.set(ink, markerId);
    }
    rect(drawing, 0, 0, width, height, { class: "living-paper", fill: PAPER });
    const surfaces = svg("g", drawing), wires = svg("g", drawing), nodes = svg("g", drawing);
    const particles = svg("g", drawing, { class: "is-transient-anim", "pointer-events": "none" });
    const foot = html("footer", root, "living-plate-foot");
    html("span", foot, "", common.lensDemoHint);
    const toast = html("span", foot, "living-toast");
    toast.setAttribute("role", "status");
    const graph = [], packets = [], groups = [];
    let toastTimer, frame = 0, previous = 0;
    let running = !reduce.matches, visible = true;
    let draw = () => false, step = () => {};

    function schedule() {
      if (!frame && visible && root.isConnected) frame = window.requestAnimationFrame(tick);
    }

    function tick(now) {
      frame = 0;
      const dt = previous ? Math.min(0.05, (now - previous) / 1000) : 1 / 60;
      previous = now;
      const moving = draw(dt, running ? dt : 0);
      if (running && !reduce.matches) advance(dt);
      else if (moving && !reduce.matches) advance(0);
      if (running || moving) schedule();
      else previous = 0;
    }

    function advance(dt) {
      for (const edge of graph) {
        if (!edge.dashed) continue;
        edge.offset = (edge.offset - dt * (edge.el.classList.contains("is-related") ? 32 : 10)) % 10;
        edge.el.setAttribute("stroke-dashoffset", edge.offset.toFixed(2));
      }
      for (const packet of packets) {
        const { edge, halo, dot, len, strength } = packet;
        const related = edge.el.classList.contains("is-related");
        packet.phase = (packet.phase + dt * (related ? 0.66 : 0.29)) % 1;
        const p = edge.el.getPointAtLength(packet.phase * len);
        const a = strength() * Math.min(1, 12 * packet.phase, 12 * (1 - packet.phase)) *
          (drawing.classList.contains("has-spotlight") && !related ? 0.19 : 1);
        attrs(dot, { cx: p.x, cy: p.y, opacity: a });
        attrs(halo, { cx: p.x, cy: p.y, opacity: a * 0.22 });
      }
    }

    function wire(name, from, to, d, color = DARK, options = {}) {
      const { width = 1.8, opacity = 1, dashed = false, pulse, phase } = options;
      const el = path(wires, d, { class: "living-wire", "data-wire": name, stroke: color, opacity,
        "marker-end": "url(#" + (arrowIds.get(color) || arrowIds.get(DARK)) + ")",
        "stroke-width": width, "stroke-linecap": "round", ...(dashed ? { "stroke-dasharray": "5 5" } : {}) });
      const edge = { from, to, el, dashed, offset: 0 };
      graph.push(edge);
      if (pulse) {
        const halo = svg("circle", particles, { r: 5.6, fill: color });
        const dot = svg("circle", particles, { r: 2.65, fill: color, stroke: PAPER, "stroke-width": 0.65 });
        packets.push({ edge, dot, halo, len: el.getTotalLength(), phase: phase ?? (0.19 + graph.length * 0.17) % 1,
          strength: typeof pulse === "function" ? pulse : () => 1 });
      }
      return el;
    }

    function spotlight(anchor) {
      const links = new Set(anchor?.dataset.links.split(","));
      const peers = new Set(anchor?.dataset.peers.split(","));
      drawing.classList.toggle("has-spotlight", Boolean(anchor));
      groups.forEach(el => el.classList.toggle("is-related", el.dataset.node === anchor?.dataset.node || peers.has(el.dataset.node)));
      graph.forEach(({ el }) => el.classList.toggle("is-related", links.has(el.dataset.wire)));
      advance(0);
    }

    hoverLens ||= createLens();
    function node(name, bounds, getMicro = () => spec.nodes[name].microVisual) {
      const group = svg("g", nodes, { "data-node": name, tabindex: 0, role: "button",
        "aria-label": spec.nodes[name].title, "aria-pressed": "false" });
      rect(group, ...bounds, { class: "living-hit", rx: 4 });
      groups.push(group);
      const entry = { group, copy: spec.nodes[name], common, getMicro, spotlight };
      group.addEventListener("mouseenter", () => hoverLens.open(entry));
      group.addEventListener("mouseleave", () => hoverLens.leave(group));
      group.addEventListener("focusin", () => hoverLens.open(entry));
      group.addEventListener("focusout", (e) => { if (!group.contains(e.relatedTarget)) hoverLens.leave(group); });
      group.addEventListener("click", () => hoverLens.open(entry, true));
      group.addEventListener("keydown", (e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        hoverLens.open(entry, true);
      });
      return group;
    }

    const play = control(buttons, common.play, () => { running = !running; syncPlay(); schedule(); });
    function syncPlay() {
      play.textContent = running ? common.pause : common.play;
      play.setAttribute("aria-pressed", String(running));
      particles.setAttribute("visibility", reduce.matches ? "hidden" : "visible");
    }
    syncPlay();
    control(buttons, common.step, () => {
      running = false;
      syncPlay();
      step();
      if (!reduce.matches) advance(0.24);
      schedule();
    });

    function exportButton(format, label, message) {
      control(buttons, label, () => {
        if (!exportPlate(drawing, "living-" + key, format)) return;
        window.clearTimeout(toastTimer);
        toast.textContent = message;
        toast.classList.add("is-visible");
        toastTimer = window.setTimeout(() => {
          toast.classList.remove("is-visible");
          toast.textContent = "";
        }, 2700);
      });
    }
    exportButton("svg", common.exportSvg, common.exportedSvgMsg);
    exportButton("png", common.exportPng, common.exportedPngMsg);

    function finish(update, next) {
      groups.forEach(el => {
        const key = el.dataset.node;
        const connected = graph.filter((edge) => edge.from === key || edge.to === key);
        el.dataset.links = connected.map((edge) => edge.el.dataset.wire).join(",");
        el.dataset.peers = [...new Set(connected.map((edge) => edge.from === key ? edge.to : edge.from)
          .filter((peer) => peer !== key))].join(",");
      });
      draw = update;
      step = next;
      draw(0, 0, true);
      advance(0);
      schedule();
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) schedule();
      else {
        window.cancelAnimationFrame(frame);
        previous = frame = 0;
      }
    });
    observer.observe(root);
    const motionChange = () => { if (reduce.matches) running = false; syncPlay(); schedule(); };
    reduce.addEventListener("change", motionChange);
    mounts.set(mount, () => {
      observer.disconnect();
      reduce.removeEventListener("change", motionChange);
      window.cancelAnimationFrame(frame);
      window.clearTimeout(toastTimer);
      hoverLens.release(root);
    });
    return { uid: id, drawing, defs, surfaces, toolbar, wire, node, finish, schedule };
  }
  function renderDeepSeekLivingPlate(mount, copy = window.LIVING_ARCH_COPY) {
    if (!mount) return;
    const spec = copy.deepseek;
    const plate = createPlate(mount, copy, "deepseek");
    const { surfaces: g, wire, node } = plate;
    const [first] = spec.moeTokens;
    const sample = spec.nodes.router.microVisual;
    const labels = sample.bars.map(({ label }) => label.replace(/\*$/, ""));
    let selected = first, tokenIndex = 0, routerMicro = sample;
    const gates = first.weights.map((_, i) => Number(first.topIdx.includes(i)));
    const dotted = { stroke: INK, "stroke-width": 2.2, "stroke-linecap": "round", "stroke-dasharray": "2 5" };
    function label(parent, x, y, value, size = 13, props = {}) {
      return text(parent, x, y, value, { size, weight: 750, fill: DARK, ...props });
    }
    function flow(from, to, d, color = DARK, options) {
      return wire(from + "-" + to + "-" + d, from, to, d, color, options);
    }
    function junction(parent, x, y, product = false) {
      svg("circle", parent, { cx: x, cy: y, r: 12, fill: WHITE, stroke: DARK, "stroke-width": 1.9 });
      path(parent, "M-5 0H5 M0 -5V5", { transform: "translate(" + x + " " + y + ") rotate(" + (product ? 45 : 0) + ")",
        stroke: DARK, "stroke-width": 1.8 });
    }
    rect(g, 224, 44, 264, 506, { rx: 24, fill: frameMix, stroke: DARK, "stroke-width": 2 });
    rect(g, 250, 140, 212, 340, { rx: 18, fill: coreMix, stroke: DARK, "stroke-width": 2 });
    const macro = node("block_macro", [250, 140, 212, 340]);
    label(macro, 259, 460, "Transformer", 12, { fill: WHITE });
    label(macro, 259, 474, "block", 12, { fill: WHITE });
    const norm = node("rmsnorm", [284, 403, 138, 26]);
    box(norm, 284, 403, 138, 26, "RMSNorm 1");
    box(node("rmsnorm", [284,255,138,26]), 284, 255, 138, 26, "RMSNorm 2");
    box(node("mha_mla", [275,327,154,46]), 275, 327, 154, 46, ["Multi-Head Latent", "Attention (MLA)"], "#454F59", 13, WHITE);
    box(node("routed_exp", [280,202,146,29]), 280, 202, 146, 29, "DeepSeekMoE", "#CFD7DF");
    box(node("rmsnorm", [280,99,146,26]), 280, 99, 146, 26, "Final RMSNorm");
    box(g, 273, 58, 160, 26, "Linear output layer");
    box(g, 265, 498, 176, 30, "Token embedding layer");
    box(g, 286, 560, 134, 25, "Tokenized text");
    label(g, 353, 625, "Sample input text", 15, { align: "middle", fill: INK });
    box(node("rope_decoupled", [139,345,97,24]), 139, 345, 97, 24, "Partial RoPE", "#E2EFE7", 12);
    flow("rope_decoupled", "mha_mla", "M236 357H275");
    junction(node("residual_add", [341,295,24,24]), 353, 307);
    junction(node("residual_add", [341,153,24,24]), 353, 165);
    const spine = [
      [609,585,"block_macro","block_macro"], [560,528,"block_macro","block_macro"],
      [498,429,"block_macro","rmsnorm"], [403,373,"rmsnorm","mha_mla"],
      [327,319,"mha_mla","residual_add"], [295,281,"residual_add","rmsnorm"],
      [255,231,"rmsnorm","routed_exp"], [202,177,"routed_exp","residual_add"],
      [153,125,"residual_add","rmsnorm"], [99,84,"rmsnorm","block_macro"], [58,18,"block_macro","block_macro"]
    ];
    spine.forEach(([start,end,from,to]) => flow(from,to,"M353 " + start + "V" + end));
    flow("block_macro","residual_add","M353 440H437Q444 440 444 433V314Q444 307 437 307H365");
    flow("residual_add","block_macro","M353 289H437Q444 289 444 282V172Q444 165 437 165H365");
    label(g, 213, 449, "{", 50, { fill: INK });
    attrs(label(g, 205, 432, "61×", 20, { align: "end", fill: INK }),
      { stroke: WHITE, "stroke-width": 3, "paint-order": "stroke" });
    const leaders = [[68,"M151 71H273"],[303,"M145 304H187L248 334H275"],
      [378,"M115 379L139 357"],[443,"M128 446H155L170 434"],[519,"M146 522H205L265 513"]];
    spec.callouts.forEach(({ label: title, value }, i) => {
      const [y,d] = leaders[i];
      path(g,d,{ ...dotted, "stroke-dasharray": "1.5 5.5" });
      label(g,14,y-10,title,13,{ fill: INK });
      label(g,14,y+12,value,16,{ fill: ACCENT });
    });

    // Enlargement cones stay in the gutters, clear of the two residual lanes.
    ["M488 207L556 188","M488 232L556 372","M488 323L556 422","M488 360L556 608",
      "M1024 172L1008 154","M1102 172L1123 154"].forEach(d => path(g,d,dotted));
    [[16,138,"#E6EAE6"],[172,216,WHITE],[406,218,WHITE]].forEach(([y,h,fill]) =>
      rect(g,556,y,584,h,{ rx: 14, fill, ...dotted, stroke: DARK }));

    const ff = node("swiglu",[556,16,584,138]);
    label(ff,574,47,"Feed forward",18);
    label(ff,574,69,"(SwiGLU)",15);
    label(ff,1118,78,"2,048",18,{ align:"end" });
    label(ff,1118,97,"hidden dim.",11,{ align:"end" });
    box(ff,837,22,86,21,"Linear",WHITE,12);
    junction(ff,880,65,true);
    box(ff,770,79,68,21,"SiLU","#E2EFE7",12);
    box(ff,770,113,68,21,"Linear",WHITE,12);
    box(ff,922,95,68,22,"Linear",WHITE,12);
    svg("circle", g, { cx: 880, cy: 146, r: 2.8, fill: DARK });
    label(g, 880, 138, "x", 12, { align: "middle" });
    flow("router","swiglu","M880 146H804V134");
    flow("router","swiglu","M880 146H956V117");
    flow("swiglu","swiglu","M804 113V100");
    flow("swiglu","swiglu","M804 79V65H868");
    flow("swiglu","swiglu","M956 95V65H892");
    flow("swiglu","swiglu","M880 53V43");

    label(g,574,201,"DeepSeekMoE",18);
    label(g,574,221,"Layer",15);
    label(g,574,336,"Top-2 example",13);
    label(g,574,354,"6 routed experts",12);
    const router = node("router",[810,330,92,27],() => routerMicro);
    box(router,810,330,92,27,"Router","#E1ECF7");
    const add = node("residual_add",[844,211,24,24]);
    junction(add,856,223);
    flow("residual_add","block_macro","M856 211V197");
    label(g,856,192,"h′ₜ",15,{align:"middle"});
    label(g,856,382,"uₜ",14,{align:"middle"});
    flow("block_macro","router","M856 370V357");
    const shared = node("shared_exp",[1008,265,120,28]);
    box(shared,1008,265,120,28,"1 Shared Expert","#E2EFE7",12);
    flow("block_macro","shared_exp","M856 367H1068V293",Q,{pulse:true});
    flow("shared_exp","residual_add","M1068 265V223H868",Q,{pulse:true});
    const routed = node("routed_exp",[718,265,276,28]);
    const experts = labels.map((_,i) => {
      const x = 736 + 48*i;
      const strength = () => selected.topIdx.includes(i) ? gates[i] : 0;
      const into = flow("router","routed_exp","M" + (836+i*8) + " 330L" + x + " 293",K,{pulse:strength});
      const angle = (150 - i*24) * Math.PI/180;
      const out = flow("routed_exp","residual_add","M" + x + " 265L" +
        (856 + 12*Math.cos(angle)) + " " + (223 + 12*Math.sin(angle)),K,{pulse:strength});
      return {cell:box(routed,x-18,265,36,28,"E"+(i+1)),into,out};
    });
    const note = html("p",plate.toolbar,"living-note");
    const pick = choices(plate,spec.tokenLabel,spec.moeTokens,item => item.token,(item,index) => {
      selected = item;
      tokenIndex = index;
      note.textContent = item.note;
      routerMicro = { ...sample, bars:item.weights.map((value,i) => ({label:labels[i],value,active:item.topIdx.includes(i)})) };
      hoverLens.refresh();
      plate.schedule();
    });
    plate.toolbar.append(note);
    pick(0);

    label(g,574,435,"Multi-Head Latent Attention (MLA)",17);
    const cacheId = plate.uid + "-cache-hatch";
    const pattern = svg("pattern",plate.defs,{id:cacheId,width:7,height:7,patternUnits:"userSpaceOnUse",patternTransform:"rotate(38)"});
    rect(pattern,0,0,7,7,{fill:"#E1ECF7"});
    line(pattern,0,0,0,7,{stroke:"#96ADC0","stroke-width":1.6});
    const hatch = "url(#"+cacheId+")";
    const mha = node("mha_mla",[725,459,333,26]);
    box(mha,725,459,333,26,"Multi-Head Attention","#FDF4D8").setAttribute("stroke-width",1.9);
    flow("mha_mla","block_macro","M1036 459V437");
    label(g,1036,432,"uₜ",15,{align:"middle"});
    const rope = node("rope_decoupled",[797,559,98,25]);
    const cache = node("latent_kv",[939,559,143,25]);
    box(rope,797,559,98,25,"kₜᴿ  (RoPE)",hatch);
    box(cache,939,559,143,25,"cₜᴷⱽ  (Cached)",hatch);
    box(g,627,559,78,25,"cₜQ","#E2EFE7");
    box(g,580,521,67,23,"WᵁQ");
    box(g,684,521,67,23,"RoPE");
    box(g,636,488,60,22,"concat",WHITE,11);
    box(g,865,501,70,22,"concat",WHITE,11);
    box(g,928,530,61,20,"Wᵁᴷ",WHITE,12);
    box(g,1048,518,61,23,"Wᵁⱽ",WHITE,12);
    label(g,846,615,"hₜ",15,{align:"end"});
    [855,867,879].forEach(cx => svg("circle",g,{cx,cy:610,r:4,fill:WHITE,stroke:DARK,"stroke-width":1.7}));
    flow("rmsnorm","mha_mla","M867 606V596H666V584");
    flow("rmsnorm","rope_decoupled","M867 596H846V584");
    flow("rmsnorm","latent_kv","M867 596H1010V584");
    flow("rmsnorm","mha_mla","M650 559L614 544");
    flow("rmsnorm","mha_mla","M682 559L718 544");
    flow("rmsnorm","mha_mla","M614 521L646 510");
    flow("rope_decoupled","mha_mla","M718 521L686 510");
    flow("rmsnorm","mha_mla","M666 488V472H725");
    flow("rope_decoupled","mha_mla","M846 559V541L880 523");
    flow("latent_kv","mha_mla","M975 559L959 550");
    flow("latent_kv","mha_mla","M959 530L919 523");
    flow("latent_kv","mha_mla","M1050 559L1079 541");
    flow("latent_kv","mha_mla","M1079 518V472H1058");
    flow("rope_decoupled","mha_mla","M900 501V485");

    plate.finish((dt, playDt, init) => {
      const blend = damping(dt,init);
      let moving = false;
      experts.forEach(({cell,into,out},i) => {
        const target = Number(selected.topIdx.includes(i));
        const gate = gates[i] = approach(gates[i],target,blend);
        moving ||= gate !== target;
        cell.setAttribute("fill", "#" + [169,205,234].map(v => Math.round(mix(255,v,gate)).toString(16).padStart(2,"0")).join(""));
        for (const edge of [into,out]) {
          edge.setAttribute("stroke-width",1.7 + .4 * gate);
          edge.setAttribute("opacity", .86 + .14 * gate);
        }
      });
      return moving;
    }, () => pick((tokenIndex + 1) % spec.moeTokens.length));
  }

  function renderFlashAttnLivingPlate(mount, copy = window.LIVING_ARCH_COPY) {
    if (!mount) return;
    const spec = copy.flash;
    const plate = createPlate(mount, copy, "flash");
    const { surfaces: g, node, wire } = plate;
    const readout = html("div", plate.toolbar, "living-phase", spec.phases[0].label);
    const matrix = spec.nodes.sram_core.microVisual.values;
    const maxima = spec.nodes.inner_q.microVisual;
    const count = matrix.length;
    const x0 = 406, y0 = 143, dx = 101, dy = 57;
    let phase = 0, row = 0, col = 0, elapsed = 0;

    [[30, 269, spec.col1Title], [305, 830, spec.col2Title], [869, 1090, spec.col3Title]].forEach(([x, end, title]) => {
      text(g, x, 48, title, { size: 15, weight: 750 });
      line(g, x, 63, end, 63);
    });
    [286, 850].forEach((x) => line(g, x, 34, x, 474, { stroke: "var(--rule-medium)" }));

    const sram = node("pyramid_sram", [98, 111, 108, 126]);
    const hbm = node("pyramid_hbm", [28, 243, 246, 145]);
    const memory = spec.nodes.pyramid_sram.shapes;
    const layers = [
      [sram, "M151 112 L201 219 H101 Z", "SRAM", 193, "#F7DFC2", memory.at(-1).replace(/^SRAM\s*/, ""), 235],
      [hbm, "M99 245 H203 L232 302 H70 Z", "HBM", 269, "#CFE5D5", memory[0].replace(/^HBM\s*/, ""), 287],
      [hbm, "M66 317 H236 L274 386 H28 Z", "DRAM", 356, "#D8E4EA"]
    ];
    const tiers = layers.map(([group, d, name, y, ink, rate, rateY]) => {
      const shape = path(group, d, { fill: ink, stroke: DARK, "stroke-width": 1.8, "stroke-linejoin": "round" });
      text(group, 151, y, name, { fill: DARK, size: 15, mono: true, align: "middle", weight: 750 });
      if (rate) text(group, 151, rateY, rate, { size: 11.5, mono: true, align: "middle", fill: MUTED });
      return shape;
    });
    wire("hbm-to-sram", "pyramid_hbm", "pyramid_sram", "M216 271 C250 235 245 188 179 171", Q,
      { dashed: true, pulse: () => phase === 3 ? 0.23 : 1 });
    wire("hbm-load", "pyramid_hbm", "outer_kv", "M221 280H277V115H406", V,
      { dashed: true, pulse: () => phase === 0 ? 1 : 0.18 });
    const kvFeed = wire("kv-compute", "outer_kv", "sram_core", "M453 131V143", V);
    const qFeed = wire("q-compute", "inner_q", "sram_core", "M382 168H406", K);
    wire("compute-softmax", "sram_core", "online_softmax", "M611 367 V412", Q,
      { dashed: true, pulse: () => phase >= 2 ? 1 : 0.18 });
    wire("runtime", "online_softmax", "runtime_bar", "M809 445 H860", ACCENT,
      { dashed: true, pulse: () => phase === 3 ? 1 : 0.18 });

    const outer = node("outer_kv", [404, 75, 408, 60]);
    const inner = node("inner_q", [324, 141, 61, 228]);
    text(outer, 405, 89, spec.outerLoopLabel, { size: 12, weight: 750, fill: V });
    text(inner, 320, 396, spec.innerLoopLabel, { size: 12, weight: 750, fill: K });
    text(g, 393, 98, "Kⱼ, Vⱼ", { size: 14, fill: V, mono: true, align: "end" });
    text(g, 337, 133, "Qᵢ", { size: 14, fill: K, mono: true });
    const colBands = [], rowBands = [];
    matrix.forEach((_, i) => {
      const x = x0 + dx * i, y = y0 + dy * i;
      colBands.push(rect(outer, x, 100, dx - 6, 31, { rx: 4, fill: V, stroke: INK, "stroke-width": 1.8 }));
      rowBands.push(rect(inner, 336, y, 46, dy - 5, { rx: 4, fill: K, stroke: INK, "stroke-width": 1.8 }));
      text(outer, x + 47, 120, "K" + (i + 1) + " · V" + (i + 1), { size: 11, mono: true, align: "middle" });
      text(inner, 359, y + 30, "Q" + (i + 1), { size: 11, mono: true, align: "middle" });
      matrix.forEach((_, j) => {
        const left = x0 + dx * j;
        rect(g, left, y, dx - 6, dy - 5, {
          rx: 3, fill: "var(--bg-subtle)", "fill-opacity": 0.52, stroke: INK, "stroke-width": 1.7
        });
        text(g, left + 47, y + 30, (i + 1) + "," + (j + 1), { size: 11, mono: true, fill: MUTED, align: "middle" });
      });
    });

    const core = node("sram_core", [0, 0, dx - 6, dy - 5]);
    rect(core, 0, 0, dx - 6, dy - 5,
      { rx: 4, fill: "#FDF4D8", stroke: DARK, "stroke-width": 1.8 });
    text(core, 7, 22, spec.sramBoxTitle.split(" ")[0], { size: 11, weight: 750, mono: true, fill: DARK });
    text(core, 7, 37, "Sᵢⱼ → P̃ᵢⱼ", { size: 10, mono: true, fill: "var(--npg-ochre)" });
    const tiles = matrix.flatMap((values, i) => values.map((value, j) => ({
      value, cell: rect(core, 55 + j * 8, 10 + i * 8, 7, 7, { rx: 1, fill: "var(--npg-ochre)" })
    })));
    const softmax = node("online_softmax", [402, 408, 411, 70]);
    text(softmax, 405, 426, spec.rescaleBadge, { size: 12, weight: 750, fill: Q });
    line(softmax, 406, 443, 808, 443, { stroke: Q, "stroke-opacity": 0.23, "stroke-width": 4, "stroke-linecap": "round" });
    const alphaLine = line(softmax, 406, 443, 406, 443, { stroke: Q, "stroke-width": 4, "stroke-linecap": "round" });
    text(softmax, 406, 470, spec.writebackLabel, { size: 12, weight: 700, fill: MUTED });
    const outputRail = rect(softmax, 692, 455, 116, 20, { fill: Q, opacity: 0.09, rx: 3 });
    text(softmax, 750, 469, "Oᵢ → HBM", { size: 11, align: "middle", mono: true, fill: Q });

    const runtime = node("runtime_bar", [864, 102, 232, 369]);
    const data = spec.nodes.runtime_bar;
    const original = data.shapes[0].match(/[\d.]+ ms/)[0], fused = data.shapes[2].match(/[\d.]+ ms/)[0];
    const speedup = data.badge.match(/[\d.]+×/)[0];
    const tones = ["#C6D9EA", "#E1EACD", "#F4D9B6", "#E8D1DD", "#C1DECF"];
    const segments = data.microVisual.bars.slice(0, tones.length);
    const total = segments.reduce((sum, item) => sum + item.value, 0);
    const baseline = 385, unit = 13.2;
    text(runtime, 871, 105, "Time (ms)", { size: 14, weight: 750 });
    path(runtime, "M901 141V385H1098", { stroke: INK, "stroke-width": 1.8 });
    [0, 5, 10, 15].forEach(value => {
      const y = baseline - unit * value;
      line(runtime, 895, y, 901, y);
      text(runtime, 889, y + 4, value, { size: 12, align: "end", mono: true });
    });
    let top = baseline;
    const bars = segments.map(({ value }, i) => {
      const h = unit * parseFloat(original) * value / total;
      top -= h;
      const bar = rect(runtime, 919, top, 75, h, { fill: tones[i], stroke: DARK, "stroke-width": 1.8 });
      text(runtime, 956.5, top + h/2 + 4, ["Matmul","Mask","Softmax","Dropout","Matmul"][i],
        { align: "middle", size: 11.5, weight: 700, fill: DARK });
      return bar;
    });
    const fusedTop = baseline - unit * parseFloat(fused);
    rect(runtime, 1020, fusedTop, 65, baseline - fusedTop, { fill: "#B3D5C8", stroke: DARK, "stroke-width": 1.8 });
    text(runtime, 956.5, top - 9, original, { size: 14, align: "middle", weight: 750 });
    text(runtime, 1052, fusedTop - 9, fused, { size: 14, align: "middle", weight: 750 });
    text(runtime, 956.5, 406, "PyTorch", { size: 13, align: "middle", weight: 750 });
    text(runtime, 1052, 406, "FlashAttention", { size: 12, align: "middle", weight: 750 });
    text(runtime, 1052, 422, "Fused Kernel", { size: 11, align: "middle" });
    text(runtime, 1051, 231, speedup, { size: 27, weight: 800, fill: ACCENT, align: "middle" });
    const sweep = rect(runtime, 1022, fusedTop + 2, 3, baseline - fusedTop - 4,
      { fill: WHITE, class: "is-transient-anim" });

    function next() {
      phase = (phase + 1) % spec.phases.length;
      if (phase === 0) {
        row = (row + 1) % count;
        if (row === 0) col = (col + 1) % count;
      }
      elapsed = 0;
      readout.textContent = spec.phases[phase].label;
    }

    let x = x0, y = y0, glow = 0, alpha = 0, writeGlow = 0;
    const rowGlow = rowBands.map(() => 0), colGlow = colBands.map(() => 0);
    const barGlow = bars.map(() => 0);
    plate.finish((dt, playDt, init) => {
      elapsed += playDt;
      const duration = [1.25, 1, 1.33, 1.23][phase];
      if (elapsed >= duration) next();
      const blend = damping(dt, init);
      const targetX = x0 + dx * col, targetY = y0 + dy * row;
      const targetGlow = phase === 2 ? 1 : 0;
      const targetAlpha = phase >= 2 ? Math.exp(Math.min(0, maxima.before[row] - maxima.after[row])) : 0;
      const writing = Number(phase === 3);
      x = approach(x, targetX, blend);
      y = approach(y, targetY, blend);
      glow = approach(glow, targetGlow, blend);
      alpha = approach(alpha, targetAlpha, blend);
      writeGlow = approach(writeGlow, writing, blend);
      let moving = x !== targetX || y !== targetY || glow !== targetGlow || alpha !== targetAlpha || writeGlow !== writing;
      kvFeed.setAttribute("d", "M" + (x + 47) + " 131V143");
      qFeed.setAttribute("d", "M382 " + (y + 25) + "H406");
      const position = "translate(" + x.toFixed(2) + " " + y.toFixed(2) + ")";
      if (core.getAttribute("transform") !== position) {
        core.setAttribute("transform", position);
        hoverLens.reposition(core);
      }
      tiers.forEach((tier, i) => {
        const active = i === (phase === 0 || phase === 3 ? 1 : 0);
        tier.setAttribute("stroke-width", active ? 2.9 : 1.8);
        tier.classList.toggle("is-memory-active", active);
      });
      [[colBands, colGlow, col], [rowBands, rowGlow, row]].forEach(([bands, values, index]) => bands.forEach((band, i) => {
        const active = Number(i === index);
        values[i] = approach(values[i], active, blend);
        moving ||= values[i] !== active;
        band.setAttribute("fill-opacity", 0.08 + 0.33 * values[i]);
      }));
      tiles.forEach(({ cell, value }) => cell.setAttribute("fill-opacity", 0.12 + value * (0.44 + 0.44 * glow)));
      alphaLine.setAttribute("x2", 406 + 402 * alpha);
      outputRail.setAttribute("opacity", 0.09 + 0.36 * writeGlow);
      bars.forEach((bar, i) => {
        const active = Number(i === phase || (i === 4 && phase === 2));
        barGlow[i] = approach(barGlow[i], active, blend);
        moving ||= barGlow[i] !== active;
        bar.setAttribute("stroke-width", 1.8 + 0.3 * barGlow[i]);
      });
      const progress = Math.min(1, elapsed / duration);
      attrs(sweep, { x: 1022 + 58 * progress,
        opacity: reduce.matches ? 0 : Math.sin(Math.PI * progress) * (phase >= 2 ? 0.8 : 0.4) });
      return moving;
    }, next);
  }
  function renderRibbonExplainerPlate(mount, copy = window.LIVING_ARCH_COPY) {
    if (!mount) return;
    const spec = copy.ribbon;
    const plate = createPlate(mount, copy, "ribbon");
    const { surfaces: g, wire, node } = plate;
    let current = spec.heads[0];
    let headIndex = 0;
    let time = 0;
    let probe;
    let matrixMicro;
    let probsMicro;
    const headNote = document.createElement("p");
    headNote.className = "living-note";
    const pick = choices(plate, spec.headLabel, spec.heads, ({ name }) => name, (head, index) => {
      current = head;
      headIndex = index;
      headNote.textContent = head.desc;
      matrixMicro = { ...spec.nodes.attn_dots.microVisual, labels: spec.tokens, values: head.matrix };
      probsMicro = {
        ...spec.nodes.next_prob.microVisual,
        bars: spec.nextCandidates.map(({ word, highlight }, i) => ({ label: word, active: highlight, value: head.probs[i] }))
      };
      hoverLens.refresh();
      plate.schedule();
    });
    plate.toolbar.append(headNote);

    const ranges = [[30, 167], [185, 385], [415, 655], [679, 877], [904, 1090]];
    spec.colLabels.forEach((label, i) => {
      const [x, end] = ranges[i];
      text(g, x, 48, label, { size: 15, weight: 750 });
      line(g, x, 63, end, 63);
    });

    const embed = node("embed", [30, 110, 136, 290]);
    const split = node("qkv_split", [181, 72, 212, 329]);
    const attention = node("attn_dots", [407, 89, 244, 342], () => matrixMicro);
    const mlp = node("mlp_swiglu", [666, 109, 213, 295]);
    const next = node("next_prob", [896, 110, 198, 290], () => probsMicro);
    const embeddings = [];
    const matrixDots = [];
    const probBars = [];
    const rowY = (i) => 138 + i * 55;
    const cellX = (j) => 450 + j * 42;
    const vector = spec.nodes.embed.microVisual;
    const probabilityScale = Math.ceil(10 * Math.max(...spec.heads.flatMap(({ probs }) => probs))) / 10;

    ["Q", "K", "V"].forEach((label, i) => {
      const x = 207 + i * 46;
      svg("circle", split, { cx: x, cy: 89, r: 4, fill: CHANNELS[i] });
      text(split, x + 9, 93, label, { size: 12, mono: true, fill: CHANNELS[i], weight: 700 });
    });

    spec.tokens.forEach((token, i) => {
      const y = rowY(i);
      line(g, 32, y + 27, 1088, y + 27, { stroke: "var(--rule-light)" });
      box(embed, 32, y - 15, 56, 30, token).setAttribute("stroke-width", 1.6);
      const embeddingBars = vector.before.map((_, j) => rect(embed, 98 + j * 9, y + 12, 6, 0, {
        fill: i % 2 === 0 ? Q : K, rx: 1.2, opacity: 0.7
      }));
      embeddings.push(embeddingBars);
      wire("embed-" + i, "embed", "qkv_split", "M154 " + y + " H182", ACCENT, { pulse: true, opacity: 0.55 });
      CHANNELS.forEach((color, j) => {
        const fan = y + (j - 1) * 14;
        const endpoint = y + (j - 1) * 8;
        wire("qkv-" + i + "-" + j, "qkv_split", "attn_dots",
          "M182 " + y + " C224 " + y + " 230 " + fan + " 274 " + fan +
          " S328 " + endpoint + " 356 " + endpoint, color,
          { width: 7.8, opacity: 0.51, pulse: (i + j) % 2 === 0, phase: (0.15 + i * 0.19 + j * 0.23) % 1 });
        wire("qkv-tip-" + i + "-" + j, "qkv_split", "attn_dots",
          "M356 " + endpoint + " Q364 " + endpoint + " 371 " + y, color,
          { width: 1.5, opacity: 0.68 });
      });
      const shade = i % 2 ? ACCENT : "var(--npg-plum)";
      wire("attn-out-" + i, "attn_dots", "mlp_swiglu", "M642 " + y + " H674", shade, { pulse: true, opacity: 0.52 });
      [-1, 0, 1].forEach((lane) => {
        const upper = y + lane * 15;
        wire("swiglu-" + i + "-" + lane, "mlp_swiglu", i === spec.tokens.length - 1 ? "next_prob" : "mlp_swiglu",
          "M674 " + y + " C707 " + y + " 721 " + upper + " 766 " + upper +
          " S817 " + y + " 857 " + y + (i === spec.tokens.length - 1 ? " H893" : ""),
          shade, { width: lane === 0 ? 8 : 5.5, opacity: lane === 0 ? 0.68 : 0.37, pulse: lane === 0 });
      });
      if (i < spec.tokens.length - 1) {
        svg("circle", mlp, { cx: 858, cy: y, r: 3, fill: shade });
      }
      text(attention, cellX(i), 104, token, { size: 12, align: "middle", weight: 700 });
      text(attention, 424, y + 4, token, { size: 11.5, align: "end", fill: MUTED, weight: 650 });
    });

    const cellLabel = text(attention, 533, 403, "", {
      fill: ACCENT, size: 12.5, align: "middle", weight: 700, mono: true
    });
    cellLabel.setAttribute("class", "is-transient-anim");
    function updateProbe() {
      cellLabel.textContent = probe ? spec.tokens[probe.row] + " → " + spec.tokens[probe.col] + " · " + pct(probe.value) : "";
    }

    spec.tokens.forEach((_, row) => spec.tokens.forEach((__, col) => {
      const x = cellX(col);
      const y = rowY(row);
      const cell = svg("g", attention, { "data-cell": row + "," + col, tabindex: 0, role: "img" });
      const base = rect(cell, x - 19, y - 21, 38, 42, {
        rx: 3, fill: "var(--bg-subtle)", "fill-opacity": col > row ? 0.55 : 0.88, stroke: INK, "stroke-width": 1.4
      });
      const dot = svg("circle", cell, { cx: x, cy: y, fill: K });
      rect(cell, x - 19, y - 21, 38, 42, { rx: 3, class: "living-hit" });
      const info = { row, col, cell, dot, value: current.matrix[row][col] };
      matrixDots.push(info);
      const inspect = () => {
        probe = info;
        base.setAttribute("stroke", ACCENT);
        base.setAttribute("stroke-opacity", "1");
        updateProbe();
      };
      const release = () => {
        if (probe !== info) return;
        probe = null;
        base.setAttribute("stroke", INK);
        base.setAttribute("stroke-opacity", "1");
        updateProbe();
      };
      cell.addEventListener("mouseenter", inspect);
      cell.addEventListener("focus", inspect);
      cell.addEventListener("mouseleave", release);
      cell.addEventListener("blur", release);
    }));

    text(g, 33, 454, vector.afterLabel, { size: 12, fill: MUTED });
    text(g, 775, 454, spec.nodes.mlp_swiglu.shapes[0] + " → " + spec.nodes.mlp_swiglu.shapes[1].match(/\[[^\]]+\]/)[0] +
      " → " + spec.nodes.mlp_swiglu.shapes[0], { size: 11, fill: MUTED, align: "middle", mono: true });
    spec.nextCandidates.forEach(({ word, highlight }, i) => {
      const y = rowY(i);
      const ink = highlight ? ACCENT : K;
      text(next, 903, y - 3, word, { size: 13, weight: highlight ? 750 : 550 });
      rect(next, 904, y + 6, 136, 10, { rx: 2.5, fill: "var(--bg-subtle)" });
      const bar = rect(next, 904, y + 6, 0, 10, { rx: 2.5, fill: ink, opacity: highlight ? 0.95 : 0.64 });
      const label = text(next, 1090, y + 15, "", { size: 12, align: "end", fill: ink, mono: true });
      probBars.push({ bar, label, value: current.probs[i] });
    });
    pick(0);

    plate.finish((dt, playDt, init) => {
      const blend = init || reduce.matches ? 1 : 1 - Math.exp(-9 * dt);
      const interpolate = (value, target) => Math.abs(value - target) < 0.00035 ? target : mix(value, target, blend);
      let moving = false;
      time += playDt;
      matrixDots.forEach((item) => {
        const target = current.matrix[item.row][item.col];
        const value = item.value = interpolate(item.value, target);
        moving ||= value !== target;
        attrs(item.dot, { r: 2 + 14.3 * Math.sqrt(value), opacity: value ? 0.27 + 0.69 * Math.sqrt(value) : 0 });
        const label = spec.tokens[item.row] + " → " + spec.tokens[item.col] + " · " + pct(value);
        if (item.cell.getAttribute("aria-label") !== label) item.cell.setAttribute("aria-label", label);
      });
      probBars.forEach((item, i) => {
        const target = current.probs[i];
        const value = item.value = interpolate(item.value, target);
        moving ||= value !== target;
        item.bar.setAttribute("width", (136 * value / probabilityScale).toFixed(2));
        item.label.textContent = pct(value);
      });
      embeddings.forEach((bars, i) => bars.forEach((bar, j) => {
        const t = (1 + Math.sin(time * 2.4 + i * 0.44 + j * 0.53)) / 2;
        const h = 24 * mix(vector.before[(j + i) % bars.length], vector.after[(j + i) % bars.length], t);
        attrs(bar, { height: h, y: rowY(i) + 12 - h });
      }));
      if (probe) updateProbe();
      return moving;
    }, () => pick((headIndex + 1) % spec.heads.length));
  }

  window.LivingArchEngine = {
    createPlate,
    box,
    microChart,
    exportPlate,
    renderDeepSeekLivingPlate,
    renderFlashAttnLivingPlate,
    renderRibbonExplainerPlate
  };
})();
