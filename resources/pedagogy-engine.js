/* ==========================================================================
   SWISS PEDAGOGY ENGINE — SHARED MATH, CODE, QUIZ, MATRIX & THREE.JS HELPERS
   Works offline via file:// and http:// with zero ES-module CORS issues.
   ========================================================================== */

(function () {
  "use strict";

  const NPG = {
    vermilion: "#C85A46",
    cerulean: "#4A8FA3",
    emerald: "#2E7D6B",
    navy: "#3B527A",
    apricot: "#D4957D",
    ochre: "#BA7B34",
    slate: "#77859E",
    plum: "#7A5E54",
    ink: "#131E18",
    paper: "#F4F4EE"
  };

  const THEMES = {
    moss: {
      id: "moss",
      name: "Moss Light",
      cnName: "苔藓晨光",
      dot: "#5D7B5F",
      effect: "fluted glass",
      cell: "6 px",
      cssVar: "--theme-moss-light",
      defaultTex: "fluted",
      stops: [
        { pct: "0%",   hex: "#E5E8DC", darkText: true },
        { pct: "28%",  hex: "#B2C3AA", darkText: true },
        { pct: "56%",  hex: "#5D7B5F", darkText: false },
        { pct: "80%",  hex: "#243F2C", darkText: false },
        { pct: "100%", hex: "#0D1C12", darkText: false }
      ]
    },
    harbor: {
      id: "harbor",
      name: "Harbor Dawn",
      cnName: "港湾微曦",
      dot: "#6E8199",
      effect: "ring halftone",
      cell: "7 px",
      cssVar: "--theme-harbor-dawn",
      defaultTex: "halftone",
      stops: [
        { pct: "0%",   hex: "#E6BBB4", darkText: true },
        { pct: "26%",  hex: "#C69793", darkText: true },
        { pct: "54%",  hex: "#6E8199", darkText: false },
        { pct: "78%",  hex: "#2B4461", darkText: false },
        { pct: "100%", hex: "#101B2D", darkText: false }
      ]
    },
    sage: {
      id: "sage",
      name: "Sage Horizon",
      cnName: "鼠尾青岚",
      dot: "#5B82B8",
      effect: "dot matrix",
      cell: "7 px",
      cssVar: "--theme-sage-horizon",
      defaultTex: "halftone",
      stops: [
        { pct: "0%",   hex: "#CBE2B5", darkText: true },
        { pct: "28%",  hex: "#94B7A4", darkText: true },
        { pct: "55%",  hex: "#5B82B8", darkText: false },
        { pct: "80%",  hex: "#29477A", darkText: false },
        { pct: "100%", hex: "#0E1B36", darkText: false }
      ]
    },
    kelp: {
      id: "kelp",
      name: "Kelp Forest",
      cnName: "深林海藻",
      dot: "#3F6A59",
      effect: "engraving",
      cell: "4 px",
      cssVar: "--theme-kelp-forest",
      defaultTex: "engraving",
      stops: [
        { pct: "0%",   hex: "#DDD49B", darkText: true },
        { pct: "26%",  hex: "#9E9F69", darkText: true },
        { pct: "54%",  hex: "#3F6A59", darkText: false },
        { pct: "78%",  hex: "#183E35", darkText: false },
        { pct: "100%", hex: "#0B1A15", darkText: false }
      ]
    },
    yuzu: {
      id: "yuzu",
      name: "Yuzu Grove",
      cnName: "青柚林间",
      dot: "#9E9B43",
      effect: "fine grid",
      cell: "14 px",
      cssVar: "--theme-yuzu-grove",
      defaultTex: "fine-grid",
      stops: [
        { pct: "0%",   hex: "#EFEAC6", darkText: true },
        { pct: "28%",  hex: "#D4C874", darkText: true },
        { pct: "56%",  hex: "#9E9B43", darkText: true },
        { pct: "80%",  hex: "#5A6529", darkText: false },
        { pct: "100%", hex: "#222911", darkText: false }
      ]
    }
  };

  const THEME_STORAGE_KEY = "swiss_course_theme_v1";

  function getTheme() {
    const cur = document.documentElement.dataset.theme;
    return THEMES[cur] ? cur : "moss";
  }

  const TEXTURES = new Set(["fluted", "halftone", "engraving", "fine-grid"]);

  function getTexture() {
    const key = document.documentElement.dataset.tex;
    return TEXTURES.has(key) ? key : THEMES[getTheme()].defaultTex;
  }

  function setTexture(texKey) {
    const key = TEXTURES.has(texKey) ? texKey : THEMES[getTheme()].defaultTex;
    document.documentElement.dataset.tex = key;
    if (typeof CustomEvent === "function") {
      window.dispatchEvent(new CustomEvent("swiss-texture-change", { detail: { texKey: key, texture: key } }));
    }
    return key;
  }

  function setTheme(themeId) {
    const id = THEMES[themeId] ? themeId : "moss";
    const meta = THEMES[id];
    document.documentElement.dataset.theme = id;
    setTexture(meta.defaultTex);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, id);
    } catch (_) {
      /* ignore */
    }

    document.querySelectorAll(".swiss-theme-dot").forEach((dot) => {
      dot.classList.toggle("is-active", dot.dataset.themeId === id);
    });
    document.querySelectorAll(".swiss-specimen-card[data-theme-id]").forEach((card) => {
      card.classList.toggle("is-active", card.dataset.themeId === id);
    });

    document.querySelectorAll('.swiss-swatch-ruler[data-sync-theme="true"]').forEach((ruler) => {
      ruler.innerHTML = meta.stops.map((st) => `
        <div class="swiss-swatch-stop" style="background:${st.hex}; color:${st.darkText ? "#131E18" : "#F4F6F0"};">
          <span class="stop-pct">${st.pct}</span>
          <span class="stop-hex">${st.hex}</span>
        </div>
      `).join("");
    });

    document.querySelectorAll("[data-theme-spec-label]").forEach((el) => {
      el.textContent = `${meta.cssVar} · ${meta.name} (${meta.cnName})`;
    });

    try {
      window.dispatchEvent(new CustomEvent("swiss-theme-change", { detail: { themeId: id, theme: meta } }));
    } catch (_) {
      /* ignore */
    }
    return meta;
  }

  function initTheme(defaultTheme) {
    let saved = null;
    try {
      saved = localStorage.getItem(THEME_STORAGE_KEY);
    } catch (_) {
      saved = null;
    }
    return setTheme(THEMES[saved] ? saved : (defaultTheme || "moss"));
  }

  const MODULES = [
    { id: "index", num: "00", title: "课程总览", href: "index.html" },
    { id: "m01", num: "01", title: "BERT 模型架构", href: "01_bert_architecture.html" },
    { id: "m02", num: "02", title: "BERT 预训练与微调", href: "02_bert_pretrain_finetune.html" },
    { id: "m03", num: "03", title: "大模型推理基础", href: "03_llm_inference_basics.html" },
    { id: "m04", num: "04", title: "KV Cache", href: "04_kv_cache.html" },
    { id: "m05", num: "05", title: "PagedAttention", href: "05_paged_attention.html" }
  ];

  const STORAGE_KEY = "swiss_llm_course_progress_v1";

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  function saveProgress(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (_) {
      /* ignore private mode errors */
    }
  }

  /* --------------------------------------------------------------------------
     1. Top Navigation Bar Injection & Progress Sync
     -------------------------------------------------------------------------- */
  function renderTopbar(activeModuleId, opts) {
    const mount = document.getElementById("swiss-topbar-mount");
    if (!mount) return;
    const cfg = opts || {};
    const navItems = Array.isArray(cfg.navItems) && cfg.navItems.length ? cfg.navItems : MODULES;
    const brandHref = cfg.brandHref || "index.html";
    const brandCode = cfg.brandCode || "CS-LLM";
    const brandTitle = cfg.brandTitle || "Transformer 架构与推理系统交互教案";

    const linksHtml = navItems.map((m) => {
      const active = m.id === activeModuleId ? "is-active" : "";
      return `<a class="swiss-module-link ${active}" href="${m.href}">
        <span class="mod-num">${m.num}</span>
        <span>${m.title}</span>
      </a>`;
    }).join("");

    const themeDotsHtml = Object.values(THEMES).map((t) => `
      <button type="button" class="swiss-theme-dot" data-theme-id="${t.id}" title="${t.name} · ${t.cnName}" style="background:${t.dot};" aria-label="切换主题 ${t.name}"></button>
    `).join("");

    mount.innerHTML = `
      <header class="swiss-topbar">
        <div class="swiss-topbar-inner">
          <a class="swiss-brand" href="${brandHref}">
            <span class="swiss-brand-code">${brandCode}</span>
            <span class="swiss-brand-title">${brandTitle}</span>
          </a>
          <nav class="swiss-module-nav" aria-label="专题导航">
            ${linksHtml}
          </nav>
          <div class="swiss-topbar-actions">
            <div class="swiss-theme-switcher" role="group" aria-label="学术氛围配色主题">
              ${themeDotsHtml}
            </div>
            <button type="button" class="swiss-anno-toggle-btn is-on" id="global-anno-toggle" style="display:none;" title="开启或关闭全页荧光笔标记与右侧教师批注栏">✎ 教师批注: 开</button>
            <div class="swiss-score-pill" id="global-quiz-pill">测验进度: 0 / 0</div>
          </div>
        </div>
      </header>
    `;
    mount.querySelectorAll(".swiss-theme-dot").forEach((btn) => {
      btn.addEventListener("click", () => setTheme(btn.dataset.themeId));
    });
    initTheme();
    updateGlobalScorePill(activeModuleId);
  }

  function updateGlobalScorePill(activeModuleId) {
    const pill = document.getElementById("global-quiz-pill");
    if (!pill) return;
    const prog = loadProgress();
    if (activeModuleId && activeModuleId !== "index") {
      const modScores = prog[activeModuleId] || {};
      const answered = Object.keys(modScores).length;
      const correct = Object.values(modScores).filter((v) => v === true).length;
      const totalOnPage = document.querySelectorAll(".quiz-mount").length || 6;
      pill.textContent = `本讲测验: ${correct}/${totalOnPage} 正确 (${answered} 已答)`;
    } else {
      let totalCorrect = 0;
      let totalAnswered = 0;
      ["m01", "m02", "m03", "m04", "m05"].forEach((id) => {
        const ms = prog[id] || {};
        totalAnswered += Object.keys(ms).length;
        totalCorrect += Object.values(ms).filter((v) => v === true).length;
      });
      pill.textContent = `全套总测验: ${totalCorrect}/30 正确 (${totalAnswered} 已答)`;
    }
  }

  /* --------------------------------------------------------------------------
     2. KaTeX Formula Auto-Rendering + Inline Backtick Code Formatter
     -------------------------------------------------------------------------- */
  function formatInlineBackticks(rootEl) {
    if (!rootEl) return;
    const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || node.nodeValue.indexOf("`") === -1) {
          return NodeFilter.FILTER_SKIP;
        }
        let p = node.parentElement;
        while (p) {
          const tag = p.tagName;
          if (
            tag === "PRE" ||
            tag === "CODE" ||
            tag === "SCRIPT" ||
            tag === "STYLE" ||
            tag === "TEXTAREA" ||
            p.classList.contains("katex")
          ) {
            return NodeFilter.FILTER_REJECT;
          }
          p = p.parentElement;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    });

    const nodes = [];
    let cur;
    while ((cur = walker.nextNode())) nodes.push(cur);

    const re = /`([^`\n]+)`/g;
    nodes.forEach((textNode) => {
      const val = textNode.nodeValue;
      re.lastIndex = 0;
      if (!re.test(val)) return;
      re.lastIndex = 0;
      const frag = document.createDocumentFragment();
      let lastIdx = 0;
      let m;
      while ((m = re.exec(val)) !== null) {
        if (m.index > lastIdx) {
          frag.appendChild(document.createTextNode(val.slice(lastIdx, m.index)));
        }
        const codeEl = document.createElement("code");
        codeEl.className = "inline-code";
        codeEl.textContent = m[1];
        frag.appendChild(codeEl);
        lastIdx = re.lastIndex;
      }
      if (lastIdx < val.length) {
        frag.appendChild(document.createTextNode(val.slice(lastIdx)));
      }
      if (textNode.parentNode) {
        textNode.parentNode.replaceChild(frag, textNode);
      }
    });
  }

  function renderMath(rootEl) {
    const target = rootEl || document.body;
    if (window.renderMathInElement) {
      window.renderMathInElement(target, {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "\\[", right: "\\]", display: true },
          { left: "$", right: "$", display: false },
          { left: "\\(", right: "\\)", display: false }
        ],
        throwOnError: false,
        strict: false
      });
    }
    formatInlineBackticks(target);
  }

  const formulaWalkthroughs = new WeakMap();

  function renderFormulaWalkthrough(mountEl, config) {
    const mount = resolveMount(mountEl);
    if (!mount || !config?.steps?.length || !window.katex) return;
    formulaWalkthroughs.get(mount)?.destroy();
    const steps = config.steps;
    const root = document.createElement("section");
    root.className = "fw-walkthrough swiss-engrave-stage";
    mount.replaceChildren(root);
    function add(parent, tag, className, content) {
      const el = document.createElement(tag);
      el.className = className;
      if (content !== undefined) el.textContent = content;
      if (tag === "button") el.type = "button";
      parent.append(el);
      return el;
    }
    const head = add(root, "header", "fw-head swiss-engrave-head");
    add(head, "p", "fw-eyebrow", config.eyebrow);
    add(head, "h3", "fw-title", config.title);
    add(head, "p", "fw-subtitle", config.subtitle);
    const layout = add(root, "div", "fw-layout");
    const cardsColumn = add(layout, "div", "fw-steps");
    const plate = add(layout, "div", "fw-sticky-plate");
    const controls = add(plate, "div", "fw-controls swiss-engrave-head");
    const navigator = add(controls, "div", "fw-pills");
    const play = add(controls, "button", "fw-play", config.playBtn);
    play.setAttribute("aria-pressed", "false");
    const stage = add(plate, "div", "fw-formula-stage");
    const focus = add(stage, "div", "formula-focus-box");
    focus.setAttribute("aria-hidden", "true");
    const formula = add(stage, "div", "fw-formula");
    window.katex.render(config.latex, formula, { displayMode: true, trust: true, strict: false, throwOnError: false });
    const micro = add(plate, "div", "fw-micro-bar");
    const badges = add(micro, "div", "fw-badges");
    const shape = add(badges, "span", "fw-badge");
    const range = add(badges, "span", "fw-badge");
    const intuition = add(micro, "p", "fw-intuition");
    const pills = [];
    const cards = steps.map((step, index) => {
      const number = String(index + 1).padStart(2, "0");
      const pill = add(navigator, "button", "fw-pill", number);
      pill.setAttribute("aria-label", step.stepLabel);
      pill.addEventListener("click", () => goTo(index));
      pills.push(pill);
      const card = add(cardsColumn, "button", "fw-step-card");
      add(card, "span", "fw-step-number", number).setAttribute("aria-hidden", "true");
      add(card, "span", "fw-step-label", step.stepLabel);
      add(card, "strong", "fw-step-title", step.title);
      add(card, "span", "fw-step-body", step.body);
      card.addEventListener("click", () => goTo(index));
      return card;
    });
    const terms = [...formula.querySelectorAll(".fw-term")];
    const targets = steps.map((step) => terms.filter((term) => step.targets.some((name) => term.classList.contains(name))));
    for (const term of terms) {
      const index = targets.findIndex((group) => group.includes(term));
      if (index < 0) continue;
      term.setAttribute("role", "button");
      term.setAttribute("tabindex", "0");
      term.setAttribute("aria-label", steps[index].stepLabel);
      term.addEventListener("click", () => goTo(index));
      term.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          goTo(index);
        }
      });
    }
    let active = -1;
    let timer = 0;
    let frame = 0;
    let destroyed = false;

    function positionFocus() {
      focus.hidden = !targets[active]?.length;
      if (focus.hidden || !stage.clientWidth) return;
      const origin = stage.getBoundingClientRect();
      const rects = targets[active].map((term) => term.getBoundingClientRect());
      const pad = 5;
      const x = Math.max(0, Math.min(...rects.map((r) => r.left)) - origin.left - pad);
      const y = Math.max(0, Math.min(...rects.map((r) => r.top)) - origin.top - pad);
      focus.style.transform = `translate(${x}px, ${y}px)`;
      focus.style.width = Math.min(origin.width - x, Math.max(...rects.map((r) => r.right)) - origin.left - x + pad) + "px";
      focus.style.height = Math.max(...rects.map((r) => r.bottom)) - origin.top - y + pad + "px";
    }

    function fitFormula() {
      if (!stage.clientWidth || !formula.offsetWidth) return;
      const currentSize = parseFloat(getComputedStyle(formula).fontSize);
      const fitted = Math.min(17, currentSize * (stage.clientWidth - 24) / formula.offsetWidth);
      if (Math.abs(currentSize - fitted) > 0.08) formula.style.fontSize = fitted.toFixed(2) + "px";
      positionFocus();
    }

    function requestFit() {
      if (destroyed) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(fitFormula);
    }

    function select(index) {
      if (active === index) return;
      active = index;
      const step = steps[index];
      shape.textContent = step.shapeBadge;
      range.textContent = step.rangeBadge;
      intuition.textContent = step.intuition;
      cards.forEach((card, i) => card.setAttribute("aria-pressed", i === index));
      pills.forEach((pill, i) => pill.setAttribute("aria-pressed", i === index));
      for (const term of terms) {
        const selected = targets[index].includes(term);
        term.classList.toggle("is-active", selected);
        term.classList.toggle("is-dim", !selected);
        if (term.hasAttribute("tabindex")) term.setAttribute("aria-pressed", selected);
      }
      positionFocus();
    }

    function stop() {
      clearInterval(timer);
      timer = 0;
      play.textContent = config.playBtn;
      play.setAttribute("aria-pressed", "false");
    }

    function goTo(index) {
      stop();
      select(index);
    }

    play.addEventListener("click", () => {
      if (timer) return stop();
      if (active === steps.length - 1) select(0);
      play.textContent = config.pauseBtn;
      play.setAttribute("aria-pressed", "true");
      timer = setInterval(() => {
        select(Math.min(active + 1, steps.length - 1));
        if (active === steps.length - 1) stop();
      }, 3500);
    });

    let scroller;
    if (window.scrollama && window.IntersectionObserver) {
      scroller = window.scrollama().setup({ step: cards, offset: 0.56 });
      scroller.onStepEnter(({ index }) => goTo(index));
    }
    function resize() {
      requestFit();
      scroller?.resize();
    }
    const resizeObserver = window.ResizeObserver ? new ResizeObserver(requestFit) : null;
    resizeObserver?.observe(stage);
    window.addEventListener("resize", resize);
    document.fonts?.ready.then(resize);
    select(0);
    fitFormula();
    const api = {
      destroy() {
        destroyed = true;
        stop();
        cancelAnimationFrame(frame);
        resizeObserver?.disconnect();
        scroller?.destroy();
        window.removeEventListener("resize", resize);
        root.remove();
        formulaWalkthroughs.delete(mount);
      }
    };
    formulaWalkthroughs.set(mount, api);
    return api;
  }

  /* --------------------------------------------------------------------------
     3. Offline Deterministic Python / PyTorch Syntax Highlighter
     -------------------------------------------------------------------------- */
  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function highlightPython(code) {
    const tokenRegex = /(#[^\n]*)|("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(@[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)*)|\b(def|class|return|if|elif|else|for|while|in|not|and|or|import|from|as|with|None|True|False|assert|raise|yield|lambda|pass|break|continue)\b|\b(torch|nn|F|math|Tensor|Module|ModuleList|Linear|Embedding|LayerNorm|Dropout|Parameter|CrossEntropyLoss)\b|\b([A-Za-z_]\w*)(?=\s*\()|\b(\d+(?:\.\d+)?(?:e[+-]?\d+)?)\b/g;

    let lastIndex = 0;
    let out = "";
    let match;
    while ((match = tokenRegex.exec(code)) !== null) {
      out += escapeHtml(code.slice(lastIndex, match.index));
      const [full, cmt, str, dec, kw, cls, fn, num] = match;
      if (cmt) out += `<span class="tok-cmt">${escapeHtml(cmt)}</span>`;
      else if (str) out += `<span class="tok-str">${escapeHtml(str)}</span>`;
      else if (dec) out += `<span class="tok-dec">${escapeHtml(dec)}</span>`;
      else if (kw) out += `<span class="tok-kw">${escapeHtml(kw)}</span>`;
      else if (cls) out += `<span class="tok-cls">${escapeHtml(cls)}</span>`;
      else if (fn) out += `<span class="tok-fn">${escapeHtml(fn)}</span>`;
      else if (num) out += `<span class="tok-num">${escapeHtml(num)}</span>`;
      else out += escapeHtml(full);
      lastIndex = tokenRegex.lastIndex;
    }
    out += escapeHtml(code.slice(lastIndex));
    return out;
  }

  function highlightAllCodeBlocks() {
    document.querySelectorAll("pre.code-pre[data-lang='python']").forEach((pre) => {
      if (pre.dataset.highlighted === "1") return;
      const raw = pre.textContent;
      pre.innerHTML = highlightPython(raw);
      pre.dataset.highlighted = "1";
    });
  }

  /* --------------------------------------------------------------------------
     4. Chapter Checkpoint Quizzes (with localStorage Persistence & KaTeX)
     -------------------------------------------------------------------------- */
  function initQuizzes(moduleId, quizzes) {
    const prog = loadProgress();
    if (!prog[moduleId]) prog[moduleId] = {};

    quizzes.forEach((q) => {
      const mount = document.getElementById(q.mountId);
      if (!mount) return;
      mount.classList.add("quiz-mount");

      const keys = ["A", "B", "C", "D"];
      const optsHtml = q.options.map((optText, idx) => `
        <button type="button" class="quiz-opt" data-idx="${idx}">
          <span class="opt-key">${keys[idx] || idx + 1}</span>
          <span class="opt-text">${optText}</span>
        </button>
      `).join("");

      mount.innerHTML = `
        <div class="quiz-box">
          <div class="quiz-header">
            <span>理解测试 · CHECKPOINT ${q.label || ""}</span>
            <button type="button" class="swiss-btn quiz-reset-btn" style="padding:2px 8px;font-size:0.68rem;">重置本题</button>
          </div>
          <p class="quiz-question">${q.question}</p>
          <div class="quiz-options">${optsHtml}</div>
          <div class="quiz-feedback"></div>
        </div>
      `;

      const optBtns = mount.querySelectorAll(".quiz-opt");
      const fb = mount.querySelector(".quiz-feedback");
      const resetBtn = mount.querySelector(".quiz-reset-btn");

      function applyChoice(chosenIdx, persist) {
        const isCorrect = chosenIdx === q.correctIndex;
        optBtns.forEach((b, idx) => {
          b.classList.remove("is-correct", "is-wrong");
          if (idx === q.correctIndex) b.classList.add("is-correct");
          else if (idx === chosenIdx && !isCorrect) b.classList.add("is-wrong");
        });

        const statusTag = isCorrect
          ? `<strong style="color:var(--npg-emerald);">[回答正确]</strong> `
          : `<strong style="color:var(--npg-vermilion);">[再思考一下 · 正确项为 ${keys[q.correctIndex]}]</strong> `;

        fb.innerHTML = statusTag + q.explanation;
        fb.classList.add("is-visible");
        renderMath(fb);

        if (persist) {
          const latest = loadProgress();
          if (!latest[moduleId]) latest[moduleId] = {};
          latest[moduleId][q.mountId] = isCorrect;
          saveProgress(latest);
          updateGlobalScorePill(moduleId);
        }
      }

      optBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.idx);
          applyChoice(idx, true);
        });
      });

      resetBtn.addEventListener("click", () => {
        optBtns.forEach((b) => b.classList.remove("is-correct", "is-wrong"));
        fb.classList.remove("is-visible");
        fb.innerHTML = "";
        const latest = loadProgress();
        if (latest[moduleId]) {
          delete latest[moduleId][q.mountId];
          saveProgress(latest);
          updateGlobalScorePill(moduleId);
        }
      });

      renderMath(mount);

      if (prog[moduleId][q.mountId] === true) {
        applyChoice(q.correctIndex, false);
      }
    });

    updateGlobalScorePill(moduleId);
  }

  /* --------------------------------------------------------------------------
     5. Numeric Matrix Renderer with Heatmap & Cell Selection
     -------------------------------------------------------------------------- */
  function renderNumericMatrix(container, opts) {
    const {
      rows,
      cols,
      data,
      selectedRow = -1,
      selectedCol = -1,
      colorHex = NPG.navy,
      precision = 3,
      maskedPredicate = null,
      onSelectCell = null
    } = opts;

    let minVal = Infinity;
    let maxVal = -Infinity;
    for (let r = 0; r < data.length; r++) {
      for (let c = 0; c < data[r].length; c++) {
        const v = data[r][c];
        if (Number.isFinite(v)) {
          if (v < minVal) minVal = v;
          if (v > maxVal) maxVal = v;
        }
      }
    }
    const span = Math.max(1e-6, maxVal - minVal);

    const rgb = hexToRgb(colorHex);
    let html = `<table class="swiss-matrix"><thead><tr><th></th>`;
    cols.forEach((colLbl) => {
      html += `<th>${colLbl}</th>`;
    });
    html += `</tr></thead><tbody>`;

    for (let r = 0; r < data.length; r++) {
      html += `<tr><th>${rows[r]}</th>`;
      for (let c = 0; c < data[r].length; c++) {
        const v = data[r][c];
        const isMasked = maskedPredicate ? maskedPredicate(r, c, v) : !Number.isFinite(v);
        const isSel = r === selectedRow && c === selectedCol;
        let style = "";
        let txt = "";
        if (isMasked) {
          style = `background: repeating-linear-gradient(-45deg, #ECEAE3, #ECEAE3 4px, #E0DDD4 4px, #E0DDD4 8px); color: #8A8D91;`;
          txt = Number.isFinite(v) ? v.toFixed(precision) : "-inf";
        } else {
          const norm = Math.max(0, Math.min(1, (v - minVal) / span));
          const alpha = (0.06 + norm * 0.36).toFixed(3);
          style = `background: rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha}); color: var(--ink-primary);`;
          txt = v.toFixed(precision);
        }
        html += `<td data-r="${r}" data-c="${c}" class="${isSel ? "is-selected" : ""}" style="${style}">${txt}</td>`;
      }
      html += `</tr>`;
    }
    html += `</tbody></table>`;
    container.innerHTML = html;

    if (onSelectCell) {
      container.querySelectorAll("td[data-r]").forEach((td) => {
        td.addEventListener("click", () => {
          onSelectCell(Number(td.dataset.r), Number(td.dataset.c));
        });
      });
    }
  }

  function hexToRgb(hex) {
    const clean = hex.replace("#", "");
    const num = parseInt(clean, 16);
    return {
      r: (num >> 16) & 255,
      g: (num >> 8) & 255,
      b: num & 255
    };
  }

  /* --------------------------------------------------------------------------
     6. Three.js Scientific Stage + Custom Spherical OrbitController
        (Zero dependency on external ESM OrbitControls; works on file://)
     -------------------------------------------------------------------------- */
  function createThreeStage(containerId, config) {
    const container = document.getElementById(containerId);
    if (!container || !window.THREE) return null;

    const THREE = window.THREE;
    const cfg = Object.assign({
      bg: "transparent",
      theta: 0.65,
      phi: 1.05,
      radius: 18,
      minRadius: 6,
      maxRadius: 48,
      target: [0, 0, 0],
      showGrid: true
    }, config || {});

    const isTransparent = cfg.bg === "transparent" || cfg.bg === null;
    const scene = new THREE.Scene();
    if (!isTransparent) {
      scene.background = new THREE.Color(cfg.bg);
    }

    const w = container.clientWidth || 800;
    const h = container.clientHeight || 440;
    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 300);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    if (isTransparent) {
      renderer.setClearColor(0x000000, 0);
    }
    container.insertBefore(renderer.domElement, container.firstChild);

    // Crisp architectural lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.82);
    scene.add(ambient);
    const dir1 = new THREE.DirectionalLight(0xffffff, 0.66);
    dir1.position.set(16, 26, 18);
    scene.add(dir1);
    const dir2 = new THREE.DirectionalLight(0xdce8e0, 0.34);
    dir2.position.set(-16, -10, -14);
    scene.add(dir2);

    if (cfg.showGrid) {
      const grid = isTransparent
        ? new THREE.GridHelper(28, 28, 0x5A7D68, 0x243B2E)
        : new THREE.GridHelper(28, 28, 0xbab7ae, 0xe2e0d8);
      grid.position.y = -4.2;
      scene.add(grid);
    }

    // Spherical Orbit State
    const orbit = {
      theta: cfg.theta,
      phi: cfg.phi,
      radius: cfg.radius,
      target: new THREE.Vector3(cfg.target[0], cfg.target[1], cfg.target[2]),
      initial: {
        theta: cfg.theta,
        phi: cfg.phi,
        radius: cfg.radius,
        target: cfg.target.slice()
      },
      dragging: false,
      panning: false,
      lastX: 0,
      lastY: 0,
      autoRotate: false
    };

    function syncCamera() {
      orbit.phi = Math.max(0.15, Math.min(Math.PI - 0.15, orbit.phi));
      orbit.radius = Math.max(cfg.minRadius, Math.min(cfg.maxRadius, orbit.radius));
      const sinPhi = Math.sin(orbit.phi);
      camera.position.set(
        orbit.target.x + orbit.radius * sinPhi * Math.sin(orbit.theta),
        orbit.target.y + orbit.radius * Math.cos(orbit.phi),
        orbit.target.z + orbit.radius * sinPhi * Math.cos(orbit.theta)
      );
      camera.lookAt(orbit.target);
    }
    syncCamera();

    const dom = renderer.domElement;
    dom.addEventListener("pointerdown", (e) => {
      orbit.dragging = true;
      orbit.panning = e.button === 2 || e.shiftKey;
      orbit.lastX = e.clientX;
      orbit.lastY = e.clientY;
      dom.setPointerCapture(e.pointerId);
    });

    dom.addEventListener("pointermove", (e) => {
      if (!orbit.dragging) return;
      const dx = e.clientX - orbit.lastX;
      const dy = e.clientY - orbit.lastY;
      orbit.lastX = e.clientX;
      orbit.lastY = e.clientY;

      if (orbit.panning) {
        const panScale = orbit.radius * 0.0016;
        const right = new THREE.Vector3();
        const up = new THREE.Vector3();
        camera.matrix.extractBasis(right, up, new THREE.Vector3());
        orbit.target.addScaledVector(right, -dx * panScale);
        orbit.target.addScaledVector(up, dy * panScale);
      } else {
        orbit.theta -= dx * 0.0075;
        orbit.phi -= dy * 0.0075;
      }
      syncCamera();
    });

    const endDrag = () => { orbit.dragging = false; };
    dom.addEventListener("pointerup", endDrag);
    dom.addEventListener("pointercancel", endDrag);
    dom.addEventListener("contextmenu", (e) => e.preventDefault());

    dom.addEventListener("wheel", (e) => {
      e.preventDefault();
      orbit.radius *= e.deltaY > 0 ? 1.08 : 0.92;
      syncCamera();
    }, { passive: false });

    // Raycaster for interactive inspection
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const interactiveMeshes = [];
    let onHoverMesh = null;
    let onClickMesh = null;

    dom.addEventListener("mousemove", (e) => {
      if (!onHoverMesh || orbit.dragging || interactiveMeshes.length === 0) return;
      const rect = dom.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, false);
      onHoverMesh(hits.length > 0 ? hits[0].object : null);
    });

    dom.addEventListener("click", (e) => {
      if (!onClickMesh || interactiveMeshes.length === 0) return;
      const rect = dom.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, false);
      if (hits.length > 0) onClickMesh(hits[0].object);
    });

    window.addEventListener("resize", () => {
      const nw = container.clientWidth || 800;
      const nh = container.clientHeight || 440;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });

    const tickCallbacks = [];
    function animate(time) {
      requestAnimationFrame(animate);
      if (orbit.autoRotate && !orbit.dragging) {
        orbit.theta += 0.0025;
        syncCamera();
      }
      for (let i = 0; i < tickCallbacks.length; i++) {
        tickCallbacks[i](time * 0.001);
      }
      renderer.render(scene, camera);
    }
    requestAnimationFrame(animate);

    return {
      THREE,
      scene,
      camera,
      renderer,
      orbit,
      syncCamera,
      interactiveMeshes,
      setHoverHandler(fn) { onHoverMesh = fn; },
      setClickHandler(fn) { onClickMesh = fn; },
      onTick(fn) { tickCallbacks.push(fn); },
      resetView() {
        orbit.theta = orbit.initial.theta;
        orbit.phi = orbit.initial.phi;
        orbit.radius = orbit.initial.radius;
        orbit.target.set(orbit.initial.target[0], orbit.initial.target[1], orbit.initial.target[2]);
        syncCamera();
      },
      clearGroup(group) {
        while (group.children.length > 0) {
          const child = group.children.pop();
          if (child.geometry) child.geometry.dispose();
          if (child.material) {
            if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose());
            else child.material.dispose();
          }
        }
      }
    };
  }

  /* Helper: Crisp Swiss Tensor Block with Ink/Light Wireframe Edges */
  function createWireBox(w, h, d, colorHex, opacity, edgeColor) {
    const THREE = window.THREE;
    const group = new THREE.Group();
    const geom = new THREE.BoxGeometry(w, h, d);
    const mat = new THREE.MeshPhongMaterial({
      color: new THREE.Color(colorHex),
      transparent: opacity < 1,
      opacity: opacity === undefined ? 0.88 : opacity,
      shininess: 28
    });
    const mesh = new THREE.Mesh(geom, mat);
    const edges = new THREE.EdgesGeometry(geom);
    const line = new THREE.LineSegments(
      edges,
      new THREE.LineBasicMaterial({
        color: edgeColor !== undefined ? edgeColor : 0xE4ECE6,
        transparent: true,
        opacity: edgeColor !== undefined ? 0.48 : 0.34
      })
    );
    group.add(mesh);
    group.add(line);
    group.userData.mesh = mesh;
    return group;
  }

  /* Helper: Crisp High-DPI 3D Text Label Sprite */
  function createTextSprite(text, opts) {
    const THREE = window.THREE;
    const cfg = Object.assign({
      fontsize: 28,
      color: "#111315",
      bg: "rgba(246,245,240,0.9)",
      border: "#111315",
      scale: 0.022
    }, opts || {});

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const fontStr = `700 ${cfg.fontsize}px "JetBrains Mono", Consolas, monospace`;
    ctx.font = fontStr;
    const metrics = ctx.measureText(text);
    const padX = 18;
    const padY = 12;
    canvas.width = Math.ceil(metrics.width + padX * 2);
    canvas.height = Math.ceil(cfg.fontsize + padY * 2);

    ctx.fillStyle = cfg.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (cfg.border) {
      ctx.strokeStyle = cfg.border;
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, canvas.width - 2, canvas.height - 2);
    }
    ctx.font = fontStr;
    ctx.fillStyle = cfg.color;
    ctx.textBaseline = "middle";
    ctx.fillText(text, padX, canvas.height / 2 + 1);

    const texture = new THREE.CanvasTexture(canvas);
    texture.minFilter = THREE.LinearFilter;
    const mat = new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(canvas.width * cfg.scale, canvas.height * cfg.scale, 1);
    return sprite;
  }

  /* Format numbers cleanly */
  function fmtBytes(bytes) {
    if (bytes >= 1024 ** 3) return (bytes / (1024 ** 3)).toFixed(2) + " GB";
    if (bytes >= 1024 ** 2) return (bytes / (1024 ** 2)).toFixed(2) + " MB";
    if (bytes >= 1024) return (bytes / 1024).toFixed(1) + " KB";
    return bytes + " B";
  }

  function fmtFlops(flops) {
    if (flops >= 1e12) return (flops / 1e12).toFixed(2) + " TFLOPs";
    if (flops >= 1e9) return (flops / 1e9).toFixed(2) + " GFLOPs";
    if (flops >= 1e6) return (flops / 1e6).toFixed(2) + " MFLOPs";
    if (flops >= 1e3) return (flops / 1e3).toFixed(1) + " KFLOPs";
    return Math.round(flops) + " FLOPs";
  }

  /* --------------------------------------------------------------------------
     7. Teacher Marginalia & Archival Highlighter System (教师批注系统)
        Six Types: plain (说人话), why (为什么), derive (怎么来的),
                   example (举个例子), link (知识关联), pitfall (容易误解)
        Three Tiers: core (必须掌握), recommended (建议理解), advanced (进阶拓展)
     -------------------------------------------------------------------------- */
  const ANNO_TYPE_META = {
    plain:   { label: "说人话",   cls: "hl-plain",   border: "#B88B1E" },
    why:     { label: "为什么",   cls: "hl-why",     border: "#C85A46" },
    derive:  { label: "怎么来的", cls: "hl-derive",  border: "#3B527A" },
    example: { label: "举个例子", cls: "hl-example", border: "#2E7D6B" },
    link:    { label: "知识关联", cls: "hl-link",    border: "#3E8296" },
    pitfall: { label: "容易误解", cls: "hl-pitfall", border: "#BA7B34" }
  };

  const ANNO_TIER_META = {
    core:        { label: "★ 必须掌握", short: "必须掌握", cls: "tier-core" },
    recommended: { label: "◆ 建议理解", short: "建议理解", cls: "tier-recommended" },
    advanced:    { label: "▲ 进阶拓展", short: "进阶拓展", cls: "tier-advanced" }
  };

  const ANNO_PREF_KEY = "swiss_llm_teacher_anno_enabled_v1";

  function getAnnoEnabled() {
    try {
      const v = localStorage.getItem(ANNO_PREF_KEY);
      return v === null ? true : v === "1";
    } catch (_) {
      return true;
    }
  }

  function setAnnoEnabled(flag) {
    try {
      localStorage.setItem(ANNO_PREF_KEY, flag ? "1" : "0");
    } catch (_) {
      /* ignore */
    }
  }

  function formatMdBold(htmlStr) {
    if (!htmlStr) return "";
    return String(htmlStr).replace(/\*\*([^\*\n]+)\*\*/g, "<strong>$1</strong>");
  }

  function makeTierBadgeHtml(tierKey) {
    const tm = ANNO_TIER_META[tierKey] || ANNO_TIER_META.core;
    return `<span class="tier-badge ${tm.cls}" data-tier="${tierKey}">${tm.label}</span>`;
  }

  function highlightPhraseInScope(scopeEl, phrase, anno, indexNum) {
    if (!scopeEl || !phrase) return null;
    const typeMeta = ANNO_TYPE_META[anno.type] || ANNO_TYPE_META.plain;

    // Walk text nodes inside scopeEl (skipping interactive controls, scripts, code blocks, math, quizzes)
    const walker = document.createTreeWalker(scopeEl, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || node.nodeValue.indexOf(phrase) === -1) {
          return NodeFilter.FILTER_SKIP;
        }
        let p = node.parentElement;
        while (p && p !== scopeEl) {
          const tag = p.tagName;
          if (
            tag === "SCRIPT" ||
            tag === "STYLE" ||
            tag === "PRE" ||
            tag === "CANVAS" ||
            tag === "BUTTON" ||
            tag === "SELECT" ||
            tag === "MARK" ||
            p.classList.contains("katex") ||
            p.classList.contains("quiz-box") ||
            p.classList.contains("lab-workbench") ||
            p.classList.contains("inline-anno-card") ||
            p.classList.contains("math-breakdown-drawer")
          ) {
            return NodeFilter.FILTER_REJECT;
          }
          p = p.parentElement;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    });

    const hitNode = walker.nextNode();
    if (!hitNode) return null;

    const val = hitNode.nodeValue;
    const pos = val.indexOf(phrase);
    if (pos === -1) return null;

    const frag = document.createDocumentFragment();
    if (pos > 0) {
      frag.appendChild(document.createTextNode(val.slice(0, pos)));
    }

    const mark = document.createElement("mark");
    mark.className = `swiss-hl ${typeMeta.cls}`;
    mark.dataset.annoId = anno.id;
    mark.dataset.tier = anno.tier || "core";
    mark.dataset.type = anno.type || "plain";
    mark.tabIndex = 0;
    mark.textContent = phrase;
    frag.appendChild(mark);

    const sup = document.createElement("button");
    sup.type = "button";
    sup.className = `hl-sup-tag ${typeMeta.cls}`;
    sup.dataset.annoId = anno.id;
    sup.title = "鼠标悬停在右侧页边栏查看精讲；点击可在正文中单独展开/折叠";
    sup.textContent = `注${String(indexNum).padStart(2, "0")}·${typeMeta.label}`;
    frag.appendChild(sup);

    const afterIdx = pos + phrase.length;
    if (afterIdx < val.length) {
      frag.appendChild(document.createTextNode(val.slice(afterIdx)));
    }

    const parentBlock = hitNode.parentElement.closest("p, li, .swiss-note, .math-block, h4, td") || hitNode.parentElement;
    hitNode.parentNode.replaceChild(frag, hitNode);

    return { mark, sup, parentBlock };
  }

  function initAnnotations(moduleId, config) {
    if (!config) return;
    const mainPage = document.querySelector("main.swiss-page");
    if (!mainPage) return;

    const sectionTiers = config.sectionTiers || [];
    const formulaBreakdowns = config.formulaBreakdowns || [];
    const annotations = config.annotations || [];

    // 1. Wrap main.swiss-page in .swiss-study-shell + create aside.swiss-marginalia-rail
    let shell = document.querySelector(".swiss-study-shell");
    let rail = document.getElementById("swiss-marginalia-rail");
    if (!shell) {
      shell = document.createElement("div");
      shell.className = "swiss-study-shell";
      const mainCol = document.createElement("div");
      mainCol.className = "swiss-main-col";
      mainPage.parentNode.insertBefore(shell, mainPage);
      mainCol.appendChild(mainPage);
      shell.appendChild(mainCol);

      rail = document.createElement("aside");
      rail.className = "swiss-marginalia-rail";
      rail.id = "swiss-marginalia-rail";
      rail.setAttribute("aria-label", "教师页边批注栏");
      shell.appendChild(rail);
    }

    // 2. Inject Mastery Tier Badges onto headings / sections
    sectionTiers.forEach((st) => {
      let target = null;
      if (st.selector) {
        target = document.querySelector(st.selector);
      }
      if (!target && st.headingText) {
        const allH = mainPage.querySelectorAll("h3, .swiss-sec-title");
        for (let i = 0; i < allH.length; i++) {
          if (allH[i].textContent.indexOf(st.headingText) !== -1) {
            target = allH[i];
            break;
          }
        }
      }
      if (target && !target.querySelector(".tier-badge")) {
        target.insertAdjacentHTML("beforeend", " " + makeTierBadgeHtml(st.tier));
        const container = target.closest(".prose, .swiss-section") || target;
        container.dataset.studyTier = st.tier;
      }
    });

    // Unified registry of all margin items (both inline highlights & formula breakdowns)
    const registry = [];
    let seqCounter = 1;

    // 3. Attach Formula Intuition & Term-by-Term Breakdowns to .math-block
    const allMathBlocks = Array.from(mainPage.querySelectorAll(".math-block"));
    formulaBreakdowns.forEach((fb, fbIdx) => {
      const mb = allMathBlocks.find((el) => {
        const hdr = el.querySelector(".math-block-header");
        return hdr && hdr.textContent.indexOf(fb.headerMatch) !== -1;
      });
      if (!mb) return;

      const itemId = fb.id || `${moduleId}-eq-${fbIdx + 1}`;
      const tier = fb.tier || "core";
      const type = fb.type || "derive";
      const typeMeta = ANNO_TYPE_META[type] || ANNO_TYPE_META.derive;
      const idxLabel = seqCounter++;

      mb.classList.add("has-breakdown");
      mb.dataset.annoId = itemId;
      mb.dataset.tier = tier;
      mb.dataset.type = type;

      const hdr = mb.querySelector(".math-block-header");
      if (hdr && !hdr.querySelector(".tier-badge")) {
        hdr.firstElementChild.insertAdjacentHTML("beforeend", " " + makeTierBadgeHtml(tier));
      }

      const termsRowsHtml = (fb.terms || []).map((t) => `
        <tr>
          <td>$${t.sym}$</td>
          <td>${t.meaning}</td>
        </tr>
      `).join("");

      const derivationHtml = fb.derivation
        ? `<div style="margin-top:9px; padding-top:8px; border-top:1px solid var(--rule-light); color:var(--ink-secondary);">
             <strong style="color:var(--ink-primary);">[怎么推出来的 / 省略步骤补全]</strong> ${fb.derivation}
           </div>`
        : "";

      const fullBodyHtml = formatMdBold(`
        <div class="math-intuition-box">
          <strong style="color:var(--npg-vermilion);">[先建直觉 · 说人话]</strong> ${fb.intuition}
        </div>
        ${termsRowsHtml ? `<table class="math-terms-table"><thead><tr><th>公式符号项</th><th>老师逐项白话解释</th></tr></thead><tbody>${termsRowsHtml}</tbody></table>` : ""}
        ${derivationHtml}
      `);

      const bar = document.createElement("div");
      bar.className = "math-explain-bar";
      bar.innerHTML = `
        <span style="font-family:var(--font-mono);font-size:0.7rem;color:var(--ink-muted);">
          <mark class="swiss-hl ${typeMeta.cls}" data-anno-id="${itemId}">✎ 注${String(idxLabel).padStart(2, "0")} · 公式直觉与逐项拆解</mark>（悬停投射至右侧栏）
        </span>
        <button type="button" class="math-explain-toggle" data-drawer-id="eq-drawer-${itemId}">▾ 展开公式逐项拆解</button>
      `;

      const drawer = document.createElement("div");
      drawer.className = "math-breakdown-drawer";
      drawer.id = `eq-drawer-${itemId}`;
      drawer.innerHTML = fullBodyHtml;

      mb.appendChild(bar);
      mb.appendChild(drawer);
      renderMath(bar);
      renderMath(drawer);

      const toggleBtn = bar.querySelector(".math-explain-toggle");
      toggleBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const open = drawer.classList.toggle("is-open");
        toggleBtn.textContent = open ? "▴ 收起公式逐项拆解" : "▾ 展开公式逐项拆解";
      });

      registry.push({
        id: itemId,
        num: idxLabel,
        type,
        tier,
        title: fb.title || `公式精讲：${fb.headerMatch}`,
        bodyHtml: fullBodyHtml,
        anchorEl: mb,
        inlineDrawer: drawer,
        inlineToggleFn(forceOpen) {
          const next = forceOpen !== undefined ? forceOpen : !drawer.classList.contains("is-open");
          drawer.classList.toggle("is-open", next);
          toggleBtn.textContent = next ? "▴ 收起公式逐项拆解" : "▾ 展开公式逐项拆解";
        }
      });
    });

    // 4. Attach In-Text Archival Highlighter Marks & Adjacent Inline Notes
    annotations.forEach((anno, aIdx) => {
      const itemId = anno.id || `${moduleId}-anno-${aIdx + 1}`;
      anno.id = itemId;
      const scope = anno.scopeSelector ? mainPage.querySelector(anno.scopeSelector) : mainPage;
      if (!scope) return;

      const idxLabel = seqCounter++;
      const typeMeta = ANNO_TYPE_META[anno.type] || ANNO_TYPE_META.plain;
      const tier = anno.tier || "core";

      const matchRes = highlightPhraseInScope(scope, anno.highlightText, anno, idxLabel);
      let anchorEl = scope;
      let inlineCard = null;

      if (matchRes) {
        anchorEl = matchRes.mark;
        inlineCard = document.createElement("div");
        inlineCard.className = `inline-anno-card ${typeMeta.cls}`;
        inlineCard.id = `inline-card-${itemId}`;
        inlineCard.dataset.tier = tier;
        inlineCard.dataset.type = anno.type;
        inlineCard.innerHTML = `
          <div class="inline-anno-head">
            <span>
              <span class="anno-type-badge ${typeMeta.cls}">注${String(idxLabel).padStart(2, "0")} · ${typeMeta.label}</span>
              ${makeTierBadgeHtml(tier)}
              <strong style="color:var(--ink-primary); margin-left:4px;">${formatMdBold(anno.title)}</strong>
            </span>
            <button type="button" class="marg-jump-btn inline-close-btn">收起 ▲</button>
          </div>
          <div class="inline-anno-body">${formatMdBold(anno.body)}</div>
        `;
        if (matchRes.parentBlock.tagName === "TD" || matchRes.parentBlock.tagName === "LI") {
          matchRes.parentBlock.appendChild(inlineCard);
        } else {
          matchRes.parentBlock.insertAdjacentElement("afterend", inlineCard);
        }
        renderMath(inlineCard);

        const toggleInline = (e) => {
          e.stopPropagation();
          inlineCard.classList.toggle("is-open");
          activateItem(itemId, true);
        };
        matchRes.mark.addEventListener("click", toggleInline);
        matchRes.sup.addEventListener("click", toggleInline);
        inlineCard.querySelector(".inline-close-btn").addEventListener("click", (e) => {
          e.stopPropagation();
          inlineCard.classList.remove("is-open");
        });
      }

      registry.push({
        id: itemId,
        num: idxLabel,
        type: anno.type || "plain",
        tier,
        title: formatMdBold(anno.title),
        quote: anno.highlightText,
        bodyHtml: formatMdBold(anno.body),
        anchorEl,
        inlineDrawer: inlineCard,
        inlineToggleFn(forceOpen) {
          if (!inlineCard) return;
          const next = forceOpen !== undefined ? forceOpen : !inlineCard.classList.contains("is-open");
          inlineCard.classList.toggle("is-open", next);
        }
      });
    });

    // Sort registry in visual top-to-bottom document order so numbers & sidebar match reading flow!
    registry.sort((a, b) => {
      if (!a.anchorEl || !b.anchorEl || a.anchorEl === b.anchorEl) return a.num - b.num;
      const pos = a.anchorEl.compareDocumentPosition(b.anchorEl);
      return pos & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
    });
    registry.forEach((item, i) => {
      item.displayNum = String(i + 1).padStart(2, "0");
      const supBtn = mainPage.querySelector(`.hl-sup-tag[data-anno-id="${item.id}"]`);
      if (supBtn) {
        const tm = ANNO_TYPE_META[item.type] || ANNO_TYPE_META.plain;
        supBtn.textContent = `注${item.displayNum}·${tm.label}`;
      }
      const eqMark = mainPage.querySelector(`.math-explain-bar mark[data-anno-id="${item.id}"]`);
      if (eqMark) {
        eqMark.textContent = `✎ 注${item.displayNum} · 公式直觉与逐项拆解`;
      }
    });

    // 5. Build Right-Hand Book Marginalia Sidebar UI (Minimalist Select Controls)
    const typeOptions = [
      { k: "all", lbl: "类型：全部" },
      { k: "plain", lbl: "类型：说人话" },
      { k: "why", lbl: "类型：为什么" },
      { k: "derive", lbl: "类型：怎么来的" },
      { k: "example", lbl: "类型：举个例子" },
      { k: "link", lbl: "类型：知识关联" },
      { k: "pitfall", lbl: "类型：容易误解" }
    ].map((t) => `<option value="${t.k}">${t.lbl}</option>`).join("");

    const tierOptions = [
      { k: "all", lbl: "层级：全部" },
      { k: "core", lbl: "层级：★ 必须掌握" },
      { k: "recommended", lbl: "层级：◆ 建议理解" },
      { k: "advanced", lbl: "层级：▲ 进阶拓展" }
    ].map((t) => `<option value="${t.k}">${t.lbl}</option>`).join("");

    const cardsHtml = registry.map((item, idx) => {
      const tm = ANNO_TYPE_META[item.type] || ANNO_TYPE_META.plain;
      return `
        <article class="marg-card ${idx < 2 ? "is-open" : ""}" data-card-id="${item.id}" data-type="${item.type}" data-tier="${item.tier}">
          <div class="marg-card-head">
            <div class="marg-card-meta">
              <span class="anno-type-badge ${tm.cls}">#${item.displayNum} ${tm.label}</span>
              ${makeTierBadgeHtml(item.tier)}
            </div>
            <span style="font-family:var(--font-mono);font-size:0.68rem;color:var(--ink-muted);" class="marg-fold-lbl">${idx < 2 ? "折叠 ▴" : "展开 ▾"}</span>
          </div>
          <div class="marg-card-title">${item.title}</div>
          <div class="marg-card-body">
            <div class="marg-card-content">${item.bodyHtml}</div>
            <div style="margin-top:7px; display:flex; justify-content:space-between; align-items:center;">
              <button type="button" class="marg-jump-btn" data-jump-id="${item.id}">↖ 定位到正文位置</button>
              <button type="button" class="marg-jump-btn" data-pin-inline="${item.id}">在正文中展开/收起</button>
            </div>
          </div>
        </article>
      `;
    }).join("");

    rail.innerHTML = `
      <div class="marginalia-head">
        <div class="marginalia-head-top">
          <span class="marginalia-title">✎ 页边批注 (${registry.length})</span>
          <div class="marg-action-links">
            <button type="button" class="marg-text-btn" id="marg-inline-expand-all" title="在正文段落下方展开所有紧邻批注">展开页内</button>
            <button type="button" class="marg-text-btn" id="marg-inline-collapse-all" title="收起正文段落下方展开的批注">收起</button>
            <button type="button" class="marg-text-btn" id="marg-rail-toggle-all" data-open="0">全展</button>
          </div>
        </div>
        <div class="marg-select-row">
          <select class="marg-select" id="marg-tier-select" aria-label="按掌握层级筛选">${tierOptions}</select>
          <select class="marg-select" id="marg-type-select" aria-label="按批注语义筛选">${typeOptions}</select>
        </div>
      </div>

      <div class="marginalia-spotlight" id="marg-spotlight">
        <div class="spotlight-eyebrow">
          <span id="spot-meta">当前悬停精讲 · HOVER ON HIGHLIGHT</span>
          <button type="button" class="marg-jump-btn" id="spot-jump-btn" style="display:none;">↖ 定位原文</button>
        </div>
        <h4 class="spotlight-title" id="spot-title">将鼠标悬停在正文荧光笔标记或公式框上</h4>
        <div class="spotlight-body" id="spot-body">
          正文中所有带荧光笔底色的关键概念与核心公式均配有老师的面对面白话拆解。<strong>悬停即可在此处即时阅读</strong>；点击荧光笔旁的 <code>[注XX]</code> 标签还可在正文下方单独固定展开。
        </div>
      </div>

      <div class="marginalia-stream" id="marg-stream">
        ${cardsHtml}
      </div>
    `;

    renderMath(rail);

    const streamEl = document.getElementById("marg-stream");
    const spotMeta = document.getElementById("spot-meta");
    const spotTitle = document.getElementById("spot-title");
    const spotBody = document.getElementById("spot-body");
    const spotJumpBtn = document.getElementById("spot-jump-btn");
    let currentActiveId = null;

    function activateItem(itemId, scrollSidebar) {
      const item = registry.find((r) => r.id === itemId);
      if (!item) return;
      currentActiveId = itemId;
      const tm = ANNO_TYPE_META[item.type] || ANNO_TYPE_META.plain;

      // Update Spotlight
      spotMeta.innerHTML = `<span class="anno-type-badge ${tm.cls}">#${item.displayNum} ${tm.label}</span> ${makeTierBadgeHtml(item.tier)}`;
      spotTitle.innerHTML = formatMdBold(item.title);
      renderMath(spotTitle);
      spotBody.innerHTML = item.bodyHtml;
      renderMath(spotBody);
      spotJumpBtn.style.display = "inline-block";

      // Highlight active mark in text
      mainPage.querySelectorAll("mark.swiss-hl.is-active-hl").forEach((m) => m.classList.remove("is-active-hl"));
      mainPage.querySelectorAll(`mark.swiss-hl[data-anno-id="${itemId}"]`).forEach((m) => m.classList.add("is-active-hl"));

      // Highlight & scroll inside sidebar stream without scrolling outer page
      rail.querySelectorAll(".marg-card").forEach((c) => {
        const match = c.dataset.cardId === itemId;
        c.classList.toggle("is-focused", match);
        if (match) {
          c.classList.add("is-open");
          const lbl = c.querySelector(".marg-fold-lbl");
          if (lbl) lbl.textContent = "折叠 ▴";
          if (scrollSidebar && streamEl) {
            const topRel = c.offsetTop - streamEl.offsetTop - 12;
            streamEl.scrollTo({ top: Math.max(0, topRel), behavior: "smooth" });
          }
        }
      });

      if (window.innerWidth <= 980) {
        rail.classList.add("is-drawer-open");
      }
    }

    spotJumpBtn.addEventListener("click", () => {
      const item = registry.find((r) => r.id === currentActiveId);
      if (item && item.anchorEl) {
        item.anchorEl.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    });

    // Keep spotlight sleek until hovered/focused (no duplicate #01 clutter above card #01)
    spotTitle.textContent = "悬停正文荧光笔或公式框 · 即时投射精讲";
    spotBody.innerHTML = "<p>下方已为你收拢展示全章 <strong>" + registry.length + " 条</strong>批注，点击任意条目或正文中 <code>[注XX]</code> 即可快速跳转定位。</p>";

    // 6. Hover & Focus Listeners on Main Text Highlights & Formula Blocks
    mainPage.querySelectorAll("[data-anno-id]").forEach((el) => {
      const id = el.dataset.annoId;
      el.addEventListener("mouseenter", () => {
        if (document.body.classList.contains("anno-global-off")) return;
        activateItem(id, true);
      });
      el.addEventListener("focus", () => {
        if (document.body.classList.contains("anno-global-off")) return;
        activateItem(id, true);
      });
    });

    // 7. Sidebar Card Fold/Expand, Reverse Hover & Jump Controls
    rail.querySelectorAll(".marg-card").forEach((card) => {
      const id = card.dataset.cardId;
      const head = card.querySelector(".marg-card-head");
      const foldLbl = card.querySelector(".marg-fold-lbl");

      head.addEventListener("click", () => {
        const open = card.classList.toggle("is-open");
        if (foldLbl) foldLbl.textContent = open ? "折叠 ▴" : "展开 ▾";
      });

      card.addEventListener("mouseenter", () => {
        mainPage.querySelectorAll("mark.swiss-hl.is-active-hl").forEach((m) => m.classList.remove("is-active-hl"));
        mainPage.querySelectorAll(`mark.swiss-hl[data-anno-id="${id}"]`).forEach((m) => m.classList.add("is-active-hl"));
      });
    });

    rail.querySelectorAll("[data-jump-id]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const item = registry.find((r) => r.id === btn.dataset.jumpId);
        if (item && item.anchorEl) {
          item.anchorEl.scrollIntoView({ behavior: "smooth", block: "center" });
          activateItem(item.id, false);
        }
      });
    });

    rail.querySelectorAll("[data-pin-inline]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const item = registry.find((r) => r.id === btn.dataset.pinInline);
        if (item) {
          item.inlineToggleFn();
          if (item.anchorEl) item.anchorEl.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      });
    });

    // Batch Expand / Collapse
    document.getElementById("marg-inline-expand-all").addEventListener("click", () => {
      registry.forEach((r) => r.inlineToggleFn(true));
    });
    document.getElementById("marg-inline-collapse-all").addEventListener("click", () => {
      registry.forEach((r) => r.inlineToggleFn(false));
    });
    document.getElementById("marg-rail-toggle-all").addEventListener("click", function () {
      const nextOpen = this.dataset.open !== "1";
      this.dataset.open = nextOpen ? "1" : "0";
      this.textContent = nextOpen ? "全折" : "全展";
      rail.querySelectorAll(".marg-card").forEach((c) => {
        c.classList.toggle("is-open", nextOpen);
        const lbl = c.querySelector(".marg-fold-lbl");
        if (lbl) lbl.textContent = nextOpen ? "折叠 ▴" : "展开 ▾";
      });
    });

    // Type & Tier Filtering
    let activeTypeFilter = "all";
    let activeTierFilter = "all";

    function applyFilters() {
      rail.querySelectorAll(".marg-card").forEach((c) => {
        const okType = activeTypeFilter === "all" || c.dataset.type === activeTypeFilter;
        const okTier = activeTierFilter === "all" || c.dataset.tier === activeTierFilter;
        c.style.display = okType && okTier ? "" : "none";
      });

      mainPage.querySelectorAll("mark.swiss-hl").forEach((m) => {
        const okType = activeTypeFilter === "all" || m.dataset.type === activeTypeFilter;
        const okTier = activeTierFilter === "all" || m.dataset.tier === activeTierFilter;
        m.classList.toggle("is-tier-dimmed", !(okType && okTier));
      });

      mainPage.querySelectorAll("[data-study-tier]").forEach((sec) => {
        const okTier = activeTierFilter === "all" || sec.dataset.studyTier === activeTierFilter;
        sec.classList.toggle("is-tier-dimmed", !okTier);
      });
    }

    const tierSelect = document.getElementById("marg-tier-select");
    const typeSelect = document.getElementById("marg-type-select");
    if (tierSelect) {
      tierSelect.addEventListener("change", () => {
        activeTierFilter = tierSelect.value;
        applyFilters();
      });
    }
    if (typeSelect) {
      typeSelect.addEventListener("change", () => {
        activeTypeFilter = typeSelect.value;
        applyFilters();
      });
    }

    // 8. Global Enable / Disable Button in Topbar
    const topToggleBtn = document.getElementById("global-anno-toggle");
    function syncGlobalState(enabled) {
      document.body.classList.toggle("anno-global-off", !enabled);
      if (topToggleBtn) {
        topToggleBtn.style.display = "inline-block";
        topToggleBtn.classList.toggle("is-on", enabled);
        topToggleBtn.textContent = enabled ? `✎ 教师批注: 开 (${registry.length})` : "✎ 教师批注: 关";
      }
      window.dispatchEvent(new Event("resize"));
    }

    if (topToggleBtn) {
      topToggleBtn.addEventListener("click", () => {
        const next = document.body.classList.contains("anno-global-off");
        setAnnoEnabled(next);
        syncGlobalState(next);
      });
    }
    syncGlobalState(getAnnoEnabled());
  }

  /* --------------------------------------------------------------------------
     8. Publication-Grade 2D Scientific Plots & Textbook Vector Schematics
        Pure SVG + NPG Palette · Zero external charting dependencies
     -------------------------------------------------------------------------- */
  let svgUidCounter = 0;

  function resolveContainer(target) {
    return typeof target === "string" ? document.getElementById(target) : target;
  }

  function makeScaleFn(domain, range, mode) {
    const d0 = domain[0];
    const d1 = domain[1];
    const r0 = range[0];
    const r1 = range[1];
    if (mode === "log") {
      const l0 = Math.log10(Math.max(1e-9, d0));
      const l1 = Math.log10(Math.max(1e-9, d1));
      const span = Math.max(1e-9, l1 - l0);
      return (v) => r0 + ((Math.log10(Math.max(1e-9, v)) - l0) / span) * (r1 - r0);
    }
    const span = Math.max(1e-9, d1 - d0);
    return (v) => r0 + ((v - d0) / span) * (r1 - r0);
  }

  function defaultFmtNum(v) {
    if (!Number.isFinite(v)) return "";
    if (Math.abs(v) >= 1000 || (Math.abs(v) > 0 && Math.abs(v) < 0.01)) {
      return v.toExponential(1).replace("+", "");
    }
    if (Number.isInteger(v)) return String(v);
    return Number(v.toFixed(2)).toString();
  }

  function computeAutoTicks(domain, mode, count) {
    const n = count || 5;
    if (mode === "log") {
      const p0 = Math.floor(Math.log10(Math.max(1e-9, domain[0])));
      const p1 = Math.ceil(Math.log10(Math.max(1e-9, domain[1])));
      const out = [];
      for (let p = p0; p <= p1; p++) {
        const val = Math.pow(10, p);
        if (val >= domain[0] * 0.999 && val <= domain[1] * 1.001) out.push(val);
      }
      return out.length >= 2 ? out : [domain[0], domain[1]];
    }
    const out = [];
    for (let i = 0; i < n; i++) {
      out.push(domain[0] + ((domain[1] - domain[0]) * i) / (n - 1));
    }
    return out;
  }

  function buildSvgPatternDef(id, kind, color, opacity) {
    const op = opacity !== undefined ? opacity : 0.24;
    if (kind === "dots") {
      return `<pattern id="${id}" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.05" fill="${color}" fill-opacity="${op}"/></pattern>`;
    }
    if (kind === "fluted") {
      return `<pattern id="${id}" width="5" height="6" patternUnits="userSpaceOnUse"><line x1="1.5" y1="0" x2="1.5" y2="6" stroke="${color}" stroke-width="1.15" stroke-opacity="${op}"/></pattern>`;
    }
    return `<pattern id="${id}" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="${color}" stroke-width="1.2" stroke-opacity="${op}"/></pattern>`;
  }

  function swatchPatternCss(kind) {
    if (kind === "dots") {
      return "background-image: radial-gradient(rgba(255,255,255,0.58) 1px, transparent 1.2px); background-size: 4px 4px;";
    }
    if (kind === "fluted") {
      return "background-image: repeating-linear-gradient(90deg, rgba(255,255,255,0.45) 0 1px, transparent 1px 3px);";
    }
    if (kind === "hatch") {
      return "background-image: repeating-linear-gradient(45deg, rgba(255,255,255,0.45) 0 1.2px, transparent 1.2px 4px);";
    }
    return "";
  }

  function renderSciLineChart(containerOrId, opts) {
    const container = resolveContainer(containerOrId);
    if (!container || !opts) return;

    const uid = ++svgUidCounter;
    const W = opts.width || 560;
    const H = opts.height || 300;
    const pad = Object.assign({ top: 20, right: 24, bottom: 44, left: 58 }, opts.padding || {});
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;

    const xScaleMode = opts.xScale || "linear";
    const yScaleMode = opts.yScale || "linear";
    const allPts = [];
    (opts.series || []).forEach((s) => (s.points || []).forEach((p) => allPts.push(p)));

    const xDomain = opts.xDomain || [
      Math.min.apply(null, allPts.map((p) => p[0])),
      Math.max.apply(null, allPts.map((p) => p[0]))
    ];
    const yDomain = opts.yDomain || [
      Math.min.apply(null, allPts.map((p) => p[1])),
      Math.max.apply(null, allPts.map((p) => p[1]))
    ];

    const sx = makeScaleFn(xDomain, [pad.left, pad.left + plotW], xScaleMode);
    const sy = makeScaleFn(yDomain, [pad.top + plotH, pad.top], yScaleMode);
    const fmtX = opts.formatX || defaultFmtNum;
    const fmtY = opts.formatY || defaultFmtNum;
    const xTicks = opts.xTicks || computeAutoTicks(xDomain, xScaleMode, 5);
    const yTicks = opts.yTicks || computeAutoTicks(yDomain, yScaleMode, 5);

    const defs = [`<clipPath id="sci-clip-${uid}"><rect x="${pad.left}" y="${pad.top}" width="${plotW}" height="${plotH}"/></clipPath>`];
    const regionOverlays = [];
    (opts.regions || []).forEach((reg, rIdx) => {
      const rx0 = Math.max(pad.left, sx(reg.x0));
      const rx1 = Math.min(pad.left + plotW, sx(reg.x1));
      if (rx1 <= rx0) return;
      const rCol = reg.color || NPG.navy;
      const rgb = hexToRgb(rCol);
      const alpha = reg.alpha !== undefined ? reg.alpha : 0.065;
      const patKind = reg.pattern === "solid" ? null : (reg.pattern || (rIdx % 2 === 0 ? "hatch" : "dots"));
      regionOverlays.push(`<rect x="${rx0.toFixed(1)}" y="${pad.top}" width="${(rx1 - rx0).toFixed(1)}" height="${plotH}" fill="rgba(${rgb.r},${rgb.g},${rgb.b},${alpha})"/>`);
      if (patKind) {
        const pid = `sci-reg-pat-${uid}-${rIdx}`;
        defs.push(buildSvgPatternDef(pid, patKind, rCol, 0.20));
        regionOverlays.push(`<rect x="${rx0.toFixed(1)}" y="${pad.top}" width="${(rx1 - rx0).toFixed(1)}" height="${plotH}" fill="url(#${pid})"/>`);
      }
      if (reg.label) {
        regionOverlays.push(`<text class="sci-region-label" x="${((rx0 + rx1) / 2).toFixed(1)}" y="${pad.top + 14}" text-anchor="middle" fill="${rCol}">${escapeHtml(reg.label)}</text>`);
      }
    });

    const seriesParts = [];
    (opts.series || []).forEach((s, sIdx) => {
      const pts = (s.points || []).filter((p) => {
        if (xScaleMode === "log" && p[0] <= 0) return false;
        if (yScaleMode === "log" && p[1] <= 0) return false;
        return Number.isFinite(p[0]) && Number.isFinite(p[1]);
      });
      if (pts.length === 0) return;

      const coords = pts.map((p) => [sx(p[0]), sy(p[1])]);
      const lineD = coords.map((c, idx) => `${idx === 0 ? "M" : "L"} ${c[0].toFixed(2)} ${c[1].toFixed(2)}`).join(" ");
      const col = s.color || NPG.navy;

      if (s.areaFill) {
        const rgb = hexToRgb(col);
        const baseY = pad.top + plotH;
        const areaD = `${lineD} L ${coords[coords.length - 1][0].toFixed(2)} ${baseY} L ${coords[0][0].toFixed(2)} ${baseY} Z`;
        seriesParts.push(`<path d="${areaD}" fill="rgba(${rgb.r},${rgb.g},${rgb.b},${s.areaAlpha || 0.11})" stroke="none"/>`);
        const areaPat = s.areaPattern === "solid" ? null : (s.areaPattern || "fluted");
        if (areaPat) {
          const apid = `sci-area-pat-${uid}-${sIdx}`;
          defs.push(buildSvgPatternDef(apid, areaPat, col, 0.24));
          seriesParts.push(`<path d="${areaD}" fill="url(#${apid})" stroke="none"/>`);
        }
      }

      const dashAttr = s.dashed ? `stroke-dasharray="${typeof s.dashed === "string" ? s.dashed : "5 3"}"` : "";
      seriesParts.push(`<path d="${lineD}" fill="none" stroke="${col}" stroke-width="${s.width || 2.2}" ${dashAttr}/>`);

      if (s.showPoints) {
        coords.forEach((c) => {
          seriesParts.push(`<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="2.9" fill="#FFFFFF" stroke="${col}" stroke-width="1.8"/>`);
        });
      }
      if (s.directLabel) {
        const lastC = coords[coords.length - 1];
        const lx = Math.min(pad.left + plotW - 4, lastC[0] - 4);
        const ly = Math.max(pad.top + 12, lastC[1] - 7);
        seriesParts.push(`<text class="sci-direct-label" x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="end" fill="${col}">${escapeHtml(s.directLabel)}</text>`);
      }
    });

    const parts = [];
    parts.push(`<defs>${defs.join("")}</defs>`);
    regionOverlays.forEach((r) => parts.push(r));

    yTicks.forEach((yv) => {
      const py = sy(yv);
      parts.push(`<line x1="${pad.left}" y1="${py.toFixed(1)}" x2="${pad.left + plotW}" y2="${py.toFixed(1)}" stroke="rgba(19,30,24,0.08)" stroke-width="1"/>`);
    });
    xTicks.forEach((xv) => {
      const px = sx(xv);
      parts.push(`<line x1="${px.toFixed(1)}" y1="${pad.top}" x2="${px.toFixed(1)}" y2="${pad.top + plotH}" stroke="rgba(19,30,24,0.045)" stroke-width="1"/>`);
    });

    (opts.vLines || []).forEach((vl) => {
      const px = sx(vl.x);
      if (px < pad.left || px > pad.left + plotW) return;
      const dash = vl.dashed === false ? "" : `stroke-dasharray="4 3"`;
      parts.push(`<line x1="${px.toFixed(1)}" y1="${pad.top}" x2="${px.toFixed(1)}" y2="${pad.top + plotH}" stroke="${vl.color || NPG.ink}" stroke-width="1.25" ${dash}/>`);
      if (vl.label) {
        const ly = vl.labelPos === "bottom" ? (pad.top + plotH - 10) : (pad.top + 28);
        const anchor = vl.labelAnchor || (px > pad.left + plotW * 0.72 ? "end" : "start");
        const lx = anchor === "end" ? px - 5 : px + 5;
        parts.push(`<text class="sci-direct-label" x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${anchor}" fill="${vl.color || NPG.ink}">${escapeHtml(vl.label)}</text>`);
      }
    });
    (opts.hLines || []).forEach((hl) => {
      const py = sy(hl.y);
      if (py < pad.top || py > pad.top + plotH) return;
      const dash = hl.dashed === false ? "" : `stroke-dasharray="4 3"`;
      parts.push(`<line x1="${pad.left}" y1="${py.toFixed(1)}" x2="${pad.left + plotW}" y2="${py.toFixed(1)}" stroke="${hl.color || NPG.ink}" stroke-width="1.25" ${dash}/>`);
      if (hl.label) {
        parts.push(`<text class="sci-direct-label" x="${pad.left + plotW - 4}" y="${(py - 5).toFixed(1)}" text-anchor="end" fill="${hl.color || NPG.ink}">${escapeHtml(hl.label)}</text>`);
      }
    });

    parts.push(`<g clip-path="url(#sci-clip-${uid})">`);
    seriesParts.forEach((sp) => parts.push(sp));

    (opts.markers || []).forEach((mk) => {
      const mx = sx(mk.x);
      const my = sy(mk.y);
      const col = mk.color || NPG.vermilion;
      parts.push(`<circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="5.5" fill="${col}" stroke="#FFFFFF" stroke-width="2"/>`);
      if (mk.label) {
        const anchor = mx > pad.left + plotW * 0.65 ? "end" : "start";
        const dx = anchor === "end" ? -9 : 9;
        parts.push(`<text class="sci-direct-label" x="${(mx + dx).toFixed(1)}" y="${(my - 8).toFixed(1)}" text-anchor="${anchor}" fill="${col}">${escapeHtml(mk.label)}</text>`);
      }
    });
    parts.push(`</g>`);

    const axisStroke = "rgba(19,30,24,0.52)";
    parts.push(`<line x1="${pad.left}" y1="${pad.top}" x2="${pad.left}" y2="${pad.top + plotH}" stroke="${axisStroke}" stroke-width="1.2"/>`);
    parts.push(`<line x1="${pad.left}" y1="${pad.top + plotH}" x2="${pad.left + plotW}" y2="${pad.top + plotH}" stroke="${axisStroke}" stroke-width="1.2"/>`);

    xTicks.forEach((xv) => {
      const px = sx(xv);
      parts.push(`<line x1="${px.toFixed(1)}" y1="${pad.top + plotH}" x2="${px.toFixed(1)}" y2="${pad.top + plotH + 4}" stroke="${axisStroke}" stroke-width="1.1"/>`);
      parts.push(`<text class="sci-tick-text" x="${px.toFixed(1)}" y="${pad.top + plotH + 16}" text-anchor="middle">${escapeHtml(fmtX(xv))}</text>`);
    });
    if (opts.xLabel) {
      parts.push(`<text class="sci-axis-label" x="${(pad.left + plotW / 2).toFixed(1)}" y="${H - 7}" text-anchor="middle">${escapeHtml(opts.xLabel)}</text>`);
    }

    yTicks.forEach((yv) => {
      const py = sy(yv);
      parts.push(`<line x1="${pad.left - 4}" y1="${py.toFixed(1)}" x2="${pad.left}" y2="${py.toFixed(1)}" stroke="${axisStroke}" stroke-width="1.1"/>`);
      parts.push(`<text class="sci-tick-text" x="${pad.left - 7}" y="${(py + 3.5).toFixed(1)}" text-anchor="end">${escapeHtml(fmtY(yv))}</text>`);
    });
    if (opts.yLabel) {
      parts.push(`<text class="sci-axis-label" transform="rotate(-90 15 ${(pad.top + plotH / 2).toFixed(1)})" x="15" y="${(pad.top + plotH / 2).toFixed(1)}" text-anchor="middle">${escapeHtml(opts.yLabel)}</text>`);
    }

    parts.push(`<line id="sci-xhair-${uid}" x1="0" y1="${pad.top}" x2="0" y2="${pad.top + plotH}" stroke="${NPG.ink}" stroke-width="1" stroke-dasharray="3 3" style="display:none;"/>`);
    parts.push(`<rect id="sci-hover-${uid}" x="${pad.left}" y="${pad.top}" width="${plotW}" height="${plotH}" fill="transparent" style="cursor:crosshair;"/>`);

    const legendHtml = opts.showLegend !== false && (opts.series || []).length > 0
      ? `<div class="sci-chart-legend">${(opts.series || []).map((s) => `
          <span class="sci-legend-item">
            <span class="sci-legend-line" style="background:${s.color || NPG.navy}; ${s.dashed ? "border-top:2px dashed " + (s.color || NPG.navy) + ";background:transparent;height:0;" : ""}"></span>
            <span>${escapeHtml(s.name || "")}</span>
          </span>`).join("")}</div>`
      : "";

    container.innerHTML = `
      <div class="sci-svg-host">
        <svg class="sci-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escapeHtml(opts.ariaLabel || opts.yLabel || "Scientific Line Chart")}">
          ${parts.join("")}
        </svg>
        <div class="sci-tooltip" id="sci-tip-${uid}"></div>
      </div>
      ${legendHtml}
    `;

    const svgEl = container.querySelector("svg");
    const hoverRect = document.getElementById(`sci-hover-${uid}`);
    const xhair = document.getElementById(`sci-xhair-${uid}`);
    const tip = document.getElementById(`sci-tip-${uid}`);
    if (hoverRect && xhair && tip && svgEl) {
      hoverRect.addEventListener("mousemove", (e) => {
        const rect = svgEl.getBoundingClientRect();
        const svgX = ((e.clientX - rect.left) / rect.width) * W;
        const clampedX = Math.max(pad.left, Math.min(pad.left + plotW, svgX));
        const t = (clampedX - pad.left) / plotW;
        const xVal = xScaleMode === "log"
          ? Math.pow(10, Math.log10(Math.max(1e-9, xDomain[0])) + t * (Math.log10(Math.max(1e-9, xDomain[1])) - Math.log10(Math.max(1e-9, xDomain[0]))))
          : xDomain[0] + t * (xDomain[1] - xDomain[0]);

        xhair.setAttribute("x1", clampedX.toFixed(1));
        xhair.setAttribute("x2", clampedX.toFixed(1));
        xhair.style.display = "";

        const rows = [`<strong>${escapeHtml(opts.xLabel || "x")}: ${escapeHtml(fmtX(xVal))}</strong>`];
        (opts.series || []).forEach((s) => {
          const pts = s.points || [];
          if (pts.length === 0) return;
          let best = pts[0];
          let bestDist = Infinity;
          for (let i = 0; i < pts.length; i++) {
            const d = Math.abs(sx(pts[i][0]) - clampedX);
            if (d < bestDist) {
              bestDist = d;
              best = pts[i];
            }
          }
          rows.push(`<span style="color:${s.color || NPG.navy};">■</span> ${escapeHtml(s.name || "Series")}: <strong>${escapeHtml(fmtY(best[1]))}</strong>`);
        });
        tip.innerHTML = rows.join("<br>");
        tip.classList.add("is-visible");
      });
      hoverRect.addEventListener("mouseleave", () => {
        xhair.style.display = "none";
        tip.classList.remove("is-visible");
      });
    }
  }

  function renderSciBarChart(containerOrId, opts) {
    const container = resolveContainer(containerOrId);
    if (!container || !opts) return;

    const uid = ++svgUidCounter;
    const W = opts.width || 520;
    const H = opts.height || 300;
    const pad = Object.assign({ top: 22, right: 20, bottom: 44, left: 54 }, opts.padding || {});
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;

    const categories = opts.categories || [];
    const series = opts.series || [];
    const mode = opts.mode || "stacked";
    const fmtVal = opts.formatVal || defaultFmtNum;

    let yMax = opts.yMax;
    if (!yMax) {
      if (mode === "stacked") {
        yMax = Math.max.apply(null, categories.map((_, cIdx) =>
          series.reduce((acc, s) => acc + (s.values[cIdx] || 0), 0)
        ));
      } else {
        yMax = Math.max.apply(null, series.flatMap((s) => s.values || [0]));
      }
      yMax = Math.max(1e-6, yMax * 1.15);
    }

    const sy = makeScaleFn([0, yMax], [pad.top + plotH, pad.top], "linear");
    const yTicks = opts.yTicks || computeAutoTicks([0, yMax], "linear", 5);
    const slotW = plotW / Math.max(1, categories.length);

    const barDefs = [];
    const seriesPatIds = {};
    series.forEach((s, sIdx) => {
      if (s.pattern && s.pattern !== "solid") {
        const pid = `sci-bar-pat-${uid}-${sIdx}`;
        seriesPatIds[sIdx] = pid;
        barDefs.push(buildSvgPatternDef(pid, s.pattern, "#FFFFFF", 0.34));
      }
    });

    const axisStroke = "rgba(19,30,24,0.52)";
    const parts = [];
    if (barDefs.length > 0) parts.push(`<defs>${barDefs.join("")}</defs>`);
    yTicks.forEach((yv) => {
      const py = sy(yv);
      parts.push(`<line x1="${pad.left}" y1="${py.toFixed(1)}" x2="${pad.left + plotW}" y2="${py.toFixed(1)}" stroke="rgba(19,30,24,0.08)" stroke-width="1"/>`);
      parts.push(`<line x1="${pad.left - 4}" y1="${py.toFixed(1)}" x2="${pad.left}" y2="${py.toFixed(1)}" stroke="${axisStroke}" stroke-width="1.1"/>`);
      parts.push(`<text class="sci-tick-text" x="${pad.left - 7}" y="${(py + 3.5).toFixed(1)}" text-anchor="end">${escapeHtml(fmtVal(yv))}</text>`);
    });

    categories.forEach((cat, cIdx) => {
      const cx = pad.left + cIdx * slotW;
      const barGroupW = Math.min(58, slotW * 0.62);
      const bx0 = cx + (slotW - barGroupW) / 2;

      if (mode === "stacked") {
        let cum = 0;
        series.forEach((s, sIdx) => {
          const val = s.values[cIdx] || 0;
          const yTop = sy(cum + val);
          const yBot = sy(cum);
          const bh = Math.max(0, yBot - yTop);
          cum += val;
          parts.push(`<rect x="${bx0.toFixed(1)}" y="${yTop.toFixed(1)}" width="${barGroupW.toFixed(1)}" height="${bh.toFixed(1)}" rx="2" fill="${s.color || NPG.navy}" stroke="#FFFFFF" stroke-width="0.9"/>`);
          if (seriesPatIds[sIdx] && bh > 2) {
            parts.push(`<rect x="${bx0.toFixed(1)}" y="${yTop.toFixed(1)}" width="${barGroupW.toFixed(1)}" height="${bh.toFixed(1)}" rx="2" fill="url(#${seriesPatIds[sIdx]})" pointer-events="none"/>`);
          }
        });
        if (opts.showValues !== false) {
          const totalY = sy(cum);
          parts.push(`<text class="sci-direct-label" x="${(cx + slotW / 2).toFixed(1)}" y="${(totalY - 5).toFixed(1)}" text-anchor="middle" fill="${NPG.ink}">${escapeHtml(fmtVal(cum))}${escapeHtml(opts.unit || "")}</text>`);
        }
      } else {
        const subW = barGroupW / Math.max(1, series.length);
        series.forEach((s, sIdx) => {
          const val = s.values[cIdx] || 0;
          const yTop = sy(val);
          const bh = Math.max(0, pad.top + plotH - yTop);
          const sx0 = bx0 + sIdx * subW;
          const bw = Math.max(2, subW - 2);
          parts.push(`<rect x="${sx0.toFixed(1)}" y="${yTop.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="2" fill="${s.color || NPG.navy}"/>`);
          if (seriesPatIds[sIdx] && bh > 2) {
            parts.push(`<rect x="${sx0.toFixed(1)}" y="${yTop.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="2" fill="url(#${seriesPatIds[sIdx]})" pointer-events="none"/>`);
          }
        });
      }

      parts.push(`<text class="sci-tick-text" x="${(cx + slotW / 2).toFixed(1)}" y="${pad.top + plotH + 17}" text-anchor="middle" fill="${NPG.ink}">${escapeHtml(cat)}</text>`);
      parts.push(`<rect class="sci-bar-hit" data-cidx="${cIdx}" x="${cx.toFixed(1)}" y="${pad.top}" width="${slotW.toFixed(1)}" height="${plotH}" fill="transparent" style="cursor:pointer;"/>`);
    });

    parts.push(`<line x1="${pad.left}" y1="${pad.top}" x2="${pad.left}" y2="${pad.top + plotH}" stroke="${axisStroke}" stroke-width="1.2"/>`);
    parts.push(`<line x1="${pad.left}" y1="${pad.top + plotH}" x2="${pad.left + plotW}" y2="${pad.top + plotH}" stroke="${axisStroke}" stroke-width="1.2"/>`);
    if (opts.yLabel) {
      parts.push(`<text class="sci-axis-label" transform="rotate(-90 15 ${(pad.top + plotH / 2).toFixed(1)})" x="15" y="${(pad.top + plotH / 2).toFixed(1)}" text-anchor="middle">${escapeHtml(opts.yLabel)}</text>`);
    }

    const legendHtml = series.length > 0
      ? `<div class="sci-chart-legend">${series.map((s) => `
          <span class="sci-legend-item">
            <span class="sci-legend-swatch" style="background-color:${s.color || NPG.navy}; ${swatchPatternCss(s.pattern)}"></span>
            <span>${escapeHtml(s.name || "")}</span>
          </span>`).join("")}</div>`
      : "";

    container.innerHTML = `
      <div class="sci-svg-host">
        <svg class="sci-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escapeHtml(opts.yLabel || "Scientific Bar Chart")}">
          ${parts.join("")}
        </svg>
        <div class="sci-tooltip" id="sci-tip-${uid}"></div>
      </div>
      ${legendHtml}
    `;

    const tip = document.getElementById(`sci-tip-${uid}`);
    container.querySelectorAll(".sci-bar-hit").forEach((rect) => {
      rect.addEventListener("mouseenter", () => {
        const cIdx = Number(rect.dataset.cidx);
        const total = series.reduce((acc, s) => acc + (s.values[cIdx] || 0), 0);
        const rows = [`<strong>${escapeHtml(categories[cIdx])}</strong>`];
        series.forEach((s) => {
          const val = s.values[cIdx] || 0;
          const pct = total > 0 ? ` (${((val / total) * 100).toFixed(0)}%)` : "";
          rows.push(`<span style="color:${s.color || NPG.navy};">■</span> ${escapeHtml(s.name)}: <strong>${escapeHtml(fmtVal(val))}${escapeHtml(opts.unit || "")}</strong>${mode === "stacked" ? pct : ""}`);
        });
        tip.innerHTML = rows.join("<br>");
        tip.classList.add("is-visible");
      });
      rect.addEventListener("mouseleave", () => {
        tip.classList.remove("is-visible");
      });
    });
  }

  function renderSciScatterChart(containerOrId, opts) {
    const container = resolveContainer(containerOrId);
    if (!container || !opts) return;

    const uid = ++svgUidCounter;
    const W = opts.width || 520;
    const H = opts.height || 300;
    const pad = Object.assign({ top: 20, right: 24, bottom: 44, left: 56 }, opts.padding || {});
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;

    const pts = opts.points || [];
    const xDomain = opts.xDomain || [0, 100];
    const yDomain = opts.yDomain || [0, 100];
    const sx = makeScaleFn(xDomain, [pad.left, pad.left + plotW], opts.xScale || "linear");
    const sy = makeScaleFn(yDomain, [pad.top + plotH, pad.top], opts.yScale || "linear");
    const fmtX = opts.formatX || defaultFmtNum;
    const fmtY = opts.formatY || defaultFmtNum;
    const xTicks = opts.xTicks || computeAutoTicks(xDomain, opts.xScale || "linear", 5);
    const yTicks = opts.yTicks || computeAutoTicks(yDomain, opts.yScale || "linear", 5);

    const axisStroke = "rgba(19,30,24,0.52)";
    const parts = [];
    if (opts.quadrants) {
      const qPatId = `sci-quad-dots-${uid}`;
      parts.push(`<defs>${buildSvgPatternDef(qPatId, "dots", NPG.emerald, 0.22)}</defs>`);
      const qx = sx(opts.quadrants.x);
      const qy = sy(opts.quadrants.y);
      const swW = Math.max(0, pad.left + plotW - qx);
      const swH = Math.max(0, qy - pad.top);
      parts.push(`<rect x="${qx.toFixed(1)}" y="${pad.top}" width="${swW.toFixed(1)}" height="${swH.toFixed(1)}" fill="rgba(46,125,107,0.06)"/>`);
      parts.push(`<rect x="${qx.toFixed(1)}" y="${pad.top}" width="${swW.toFixed(1)}" height="${swH.toFixed(1)}" fill="url(#${qPatId})"/>`);
    }

    yTicks.forEach((yv) => {
      const py = sy(yv);
      parts.push(`<line x1="${pad.left}" y1="${py.toFixed(1)}" x2="${pad.left + plotW}" y2="${py.toFixed(1)}" stroke="rgba(19,30,24,0.08)" stroke-width="1"/>`);
    });
    xTicks.forEach((xv) => {
      const px = sx(xv);
      parts.push(`<line x1="${px.toFixed(1)}" y1="${pad.top}" x2="${px.toFixed(1)}" y2="${pad.top + plotH}" stroke="rgba(19,30,24,0.045)" stroke-width="1"/>`);
    });

    if (opts.quadrants) {
      const qx = sx(opts.quadrants.x);
      const qy = sy(opts.quadrants.y);
      parts.push(`<line x1="${qx.toFixed(1)}" y1="${pad.top}" x2="${qx.toFixed(1)}" y2="${pad.top + plotH}" stroke="${NPG.slate}" stroke-width="1.1" stroke-dasharray="4 3"/>`);
      parts.push(`<line x1="${pad.left}" y1="${qy.toFixed(1)}" x2="${pad.left + plotW}" y2="${qy.toFixed(1)}" stroke="${NPG.slate}" stroke-width="1.1" stroke-dasharray="4 3"/>`);
      const qLabels = opts.quadrants.labels || [];
      if (qLabels[0]) parts.push(`<text class="sci-region-label" x="${pad.left + 8}" y="${pad.top + 14}" fill="${NPG.slate}">${escapeHtml(qLabels[0])}</text>`);
      if (qLabels[1]) parts.push(`<text class="sci-region-label" x="${pad.left + plotW - 8}" y="${pad.top + 14}" text-anchor="end" fill="${NPG.emerald}">${escapeHtml(qLabels[1])}</text>`);
    }

    if (opts.frontier && opts.frontier.length >= 2) {
      const d = opts.frontier.map((p, idx) => `${idx === 0 ? "M" : "L"} ${sx(p[0]).toFixed(1)} ${sy(p[1]).toFixed(1)}`).join(" ");
      parts.push(`<path d="${d}" fill="none" stroke="${NPG.emerald}" stroke-width="1.7" stroke-dasharray="5 3"/>`);
    }

    pts.forEach((p, idx) => {
      const cx = sx(p.x);
      const cy = sy(p.y);
      const r = p.r || (p.highlight ? 6.5 : 5);
      const col = p.color || NPG.navy;
      parts.push(`<circle class="sci-scatter-pt" data-pidx="${idx}" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r}" fill="${col}" stroke="#FFFFFF" stroke-width="1.7" style="cursor:pointer;"/>`);
      if (p.label) {
        const anchor = cx > pad.left + plotW * 0.72 ? "end" : "start";
        const dx = anchor === "end" ? -(r + 4) : (r + 4);
        parts.push(`<text class="sci-direct-label" x="${(cx + dx).toFixed(1)}" y="${(cy + 3).toFixed(1)}" text-anchor="${anchor}" fill="${p.highlight ? col : NPG.ink}">${escapeHtml(p.label)}</text>`);
      }
    });

    parts.push(`<line x1="${pad.left}" y1="${pad.top}" x2="${pad.left}" y2="${pad.top + plotH}" stroke="${axisStroke}" stroke-width="1.2"/>`);
    parts.push(`<line x1="${pad.left}" y1="${pad.top + plotH}" x2="${pad.left + plotW}" y2="${pad.top + plotH}" stroke="${axisStroke}" stroke-width="1.2"/>`);

    xTicks.forEach((xv) => {
      const px = sx(xv);
      parts.push(`<line x1="${px.toFixed(1)}" y1="${pad.top + plotH}" x2="${px.toFixed(1)}" y2="${pad.top + plotH + 4}" stroke="${axisStroke}" stroke-width="1.1"/>`);
      parts.push(`<text class="sci-tick-text" x="${px.toFixed(1)}" y="${pad.top + plotH + 16}" text-anchor="middle">${escapeHtml(fmtX(xv))}</text>`);
    });
    yTicks.forEach((yv) => {
      const py = sy(yv);
      parts.push(`<line x1="${pad.left - 4}" y1="${py.toFixed(1)}" x2="${pad.left}" y2="${py.toFixed(1)}" stroke="${axisStroke}" stroke-width="1.1"/>`);
      parts.push(`<text class="sci-tick-text" x="${pad.left - 7}" y="${(py + 3.5).toFixed(1)}" text-anchor="end">${escapeHtml(fmtY(yv))}</text>`);
    });

    if (opts.xLabel) parts.push(`<text class="sci-axis-label" x="${(pad.left + plotW / 2).toFixed(1)}" y="${H - 7}" text-anchor="middle">${escapeHtml(opts.xLabel)}</text>`);
    if (opts.yLabel) parts.push(`<text class="sci-axis-label" transform="rotate(-90 15 ${(pad.top + plotH / 2).toFixed(1)})" x="15" y="${(pad.top + plotH / 2).toFixed(1)}" text-anchor="middle">${escapeHtml(opts.yLabel)}</text>`);

    container.innerHTML = `
      <div class="sci-svg-host">
        <svg class="sci-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escapeHtml(opts.yLabel || "Scientific Scatter Plot")}">
          ${parts.join("")}
        </svg>
        <div class="sci-tooltip" id="sci-tip-${uid}"></div>
      </div>
    `;

    const tip = document.getElementById(`sci-tip-${uid}`);
    container.querySelectorAll(".sci-scatter-pt").forEach((el) => {
      el.addEventListener("mouseenter", () => {
        const p = pts[Number(el.dataset.pidx)];
        if (!p) return;
        tip.innerHTML = `<strong>${escapeHtml(p.label || "Data Point")}</strong>${p.sublabel ? "<br>" + escapeHtml(p.sublabel) : ""}<br>${escapeHtml(opts.xLabel || "X")}: <strong>${escapeHtml(fmtX(p.x))}</strong><br>${escapeHtml(opts.yLabel || "Y")}: <strong>${escapeHtml(fmtY(p.y))}</strong>`;
        tip.classList.add("is-visible");
      });
      el.addEventListener("mouseleave", () => tip.classList.remove("is-visible"));
    });
  }

  function renderTextbookDiagram(containerOrId, opts) {
    const container = resolveContainer(containerOrId);
    if (!container || !opts) return;

    const uid = ++svgUidCounter;
    const W = opts.width || 760;
    const H = opts.height || 300;
    const groups = opts.groups || [];
    const nodes = opts.nodes || [];
    const edges = opts.edges || [];
    const activeNodes = new Set(opts.activeNodeIds || []);
    const activeEdges = new Set(opts.activeEdgeIds || []);
    const hasFilter = activeNodes.size > 0 || activeEdges.size > 0;
    const nodeMap = {};
    nodes.forEach((n) => { nodeMap[n.id] = n; });

    function anchorPt(n, side) {
      if (side === "left") return [n.x, n.y + n.h / 2];
      if (side === "right") return [n.x + n.w, n.y + n.h / 2];
      if (side === "top") return [n.x + n.w / 2, n.y];
      if (side === "bottom") return [n.x + n.w / 2, n.y + n.h];
      return [n.x + n.w / 2, n.y + n.h / 2];
    }

    const parts = [];
    const uniqueColors = Array.from(new Set([NPG.ink].concat(edges.map((e) => e.color || NPG.ink))));
    const markerIdMap = {};
    parts.push("<defs>");
    uniqueColors.forEach((col, i) => {
      const mid = `tb-arr-${uid}-${i}`;
      markerIdMap[col] = mid;
      parts.push(`<marker id="${mid}" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="${col}"/></marker>`);
    });
    parts.push("</defs>");

    groups.forEach((g) => {
      const col = g.color || NPG.slate;
      parts.push(`<rect class="tb-group-box" x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" rx="8" style="stroke:${col};"/>`);
      if (g.label) {
        parts.push(`<text x="${g.x + 10}" y="${g.y + 16}" font-family="var(--font-mono)" font-size="10" font-weight="600" fill="${col}">${escapeHtml(g.label)}</text>`);
      }
    });

    edges.forEach((e, idx) => {
      const col = e.color || NPG.ink;
      const eid = e.id || `edge-${idx}`;
      const isAct = activeEdges.has(eid);
      const cls = `tb-edge ${isAct ? "is-active" : (hasFilter ? "is-dimmed" : "")}`;
      let d = e.d;
      let labelPos = null;

      if (!d && e.points && e.points.length >= 2) {
        d = e.points.map((pt, i) => `${i === 0 ? "M" : "L"} ${pt[0]} ${pt[1]}`).join(" ");
        const mid = e.points[Math.floor(e.points.length / 2)];
        labelPos = [mid[0], mid[1] - 6];
      } else if (!d && nodeMap[e.from] && nodeMap[e.to]) {
        const na = nodeMap[e.from];
        const nb = nodeMap[e.to];
        const dx = (nb.x + nb.w / 2) - (na.x + na.w / 2);
        const dy = (nb.y + nb.h / 2) - (na.y + na.h / 2);
        const aSide = e.fromAnchor || (Math.abs(dx) >= Math.abs(dy) ? (dx >= 0 ? "right" : "left") : (dy >= 0 ? "bottom" : "top"));
        const bSide = e.toAnchor || (Math.abs(dx) >= Math.abs(dy) ? (dx >= 0 ? "left" : "right") : (dy >= 0 ? "top" : "bottom"));
        const p1 = anchorPt(na, aSide);
        const p2 = anchorPt(nb, bSide);
        d = `M ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]}`;
        labelPos = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2 - 6];
      }
      if (!d) return;

      const dash = e.dashed ? `stroke-dasharray="5 3"` : "";
      const marker = e.markerEnd === false ? "" : `marker-end="url(#${markerIdMap[col] || markerIdMap[NPG.ink]})"`;
      parts.push(`<path class="${cls}" d="${d}" fill="none" stroke="${col}" stroke-width="${isAct ? 2.4 : 1.5}" ${dash} ${marker}/>`);
      if (e.label) {
        const lx = e.labelX !== undefined ? e.labelX : (labelPos ? labelPos[0] : 0);
        const ly = e.labelY !== undefined ? e.labelY : (labelPos ? labelPos[1] : 0);
        parts.push(`<text class="sci-direct-label" x="${lx}" y="${ly}" text-anchor="middle" fill="${col}">${escapeHtml(e.label)}</text>`);
      }
    });

    nodes.forEach((n) => {
      const col = n.color || NPG.navy;
      const isAct = activeNodes.has(n.id) || opts.selectedNodeId === n.id;
      const cls = `tb-node ${isAct ? "is-active" : (hasFilter ? "is-dimmed" : "")}`;
      parts.push(`<g class="${cls}" data-node-id="${escapeHtml(n.id)}">`);

      if (n.kind === "op") {
        const cx = n.x + n.w / 2;
        const cy = n.y + n.h / 2;
        const r = Math.min(n.w, n.h) / 2;
        parts.push(`<circle class="tb-node-box" cx="${cx}" cy="${cy}" r="${r}" fill="#FFFFFF" stroke="${col}" stroke-width="1.7"/>`);
        parts.push(`<text x="${cx}" y="${cy + 5}" text-anchor="middle" font-family="var(--font-mono)" font-size="15" font-weight="600" fill="${col}">${escapeHtml(n.title || "+")}</text>`);
      } else if (n.kind === "memory") {
        parts.push(`<rect class="tb-node-box" x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="6" fill="#FFFFFF" stroke="rgba(19,30,24,0.22)" stroke-width="1.2"/>`);
        parts.push(`<text x="${n.x + 10}" y="${n.y + 16}" font-family="var(--font-mono)" font-size="10.5" font-weight="600" fill="${NPG.ink}">${escapeHtml(n.title || "")}</text>`);
        const slots = n.slots || [];
        const padX = 8;
        const slotY = n.y + 23;
        const slotH = Math.max(18, n.h - 31);
        const slotW = (n.w - padX * 2) / Math.max(1, slots.length);
        slots.forEach((sl, sIdx) => {
          const sx = n.x + padX + sIdx * slotW;
          const sCol = sl.color || col;
          const rgb = hexToRgb(sCol);
          const fill = sl.state === "free" ? "#F4F4EE" : `rgba(${rgb.r},${rgb.g},${rgb.b},0.16)`;
          const dash = sl.state === "free" ? `stroke-dasharray="3 2"` : "";
          parts.push(`<rect x="${sx.toFixed(1)}" y="${slotY}" width="${(slotW - 3).toFixed(1)}" height="${slotH}" rx="4" fill="${fill}" stroke="${sCol}" stroke-width="1.15" ${dash}/>`);
          parts.push(`<text x="${(sx + (slotW - 3) / 2).toFixed(1)}" y="${slotY + slotH / 2 + 3.5}" text-anchor="middle" font-family="var(--font-mono)" font-size="9.5" font-weight="600" fill="${NPG.ink}">${escapeHtml(sl.label || "")}</text>`);
        });
      } else {
        if (n.kind === "tensor") {
          parts.push(`<rect x="${n.x + 6}" y="${n.y - 6}" width="${n.w}" height="${n.h}" rx="6" fill="#EAECE3" stroke="rgba(19,30,24,0.18)" stroke-width="1"/>`);
          parts.push(`<rect x="${n.x + 3}" y="${n.y - 3}" width="${n.w}" height="${n.h}" rx="6" fill="#F4F4EE" stroke="rgba(19,30,24,0.20)" stroke-width="1"/>`);
        }
        parts.push(`<rect class="tb-node-box" x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="6" fill="#FFFFFF" stroke="rgba(19,30,24,0.22)" stroke-width="1.2"/>`);
        parts.push(`<rect x="${n.x + 4}" y="${n.y + 5}" width="3.5" height="${Math.max(8, n.h - 10)}" rx="1.75" fill="${col}"/>`);
        if (n.badge) {
          parts.push(`<text x="${n.x + n.w - 8}" y="${n.y + 14}" text-anchor="end" font-family="var(--font-mono)" font-size="9" font-weight="600" fill="${col}">${escapeHtml(n.badge)}</text>`);
        }
        const titleY = n.subtitle ? n.y + n.h / 2 - 3 : n.y + n.h / 2 + 4;
        parts.push(`<text x="${n.x + 13}" y="${titleY}" font-family="var(--font-display)" font-size="12" font-weight="600" fill="${NPG.ink}">${escapeHtml(n.title || "")}</text>`);
        if (n.subtitle) {
          parts.push(`<text x="${n.x + 13}" y="${n.y + n.h / 2 + 13}" font-family="var(--font-mono)" font-size="9.5" fill="#6C7A72">${escapeHtml(n.subtitle)}</text>`);
        }
      }
      parts.push("</g>");
    });

    container.innerHTML = `
      <div class="textbook-diagram-host">
        <svg class="sci-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escapeHtml(opts.ariaLabel || "Textbook Schematic Diagram")}">
          ${parts.join("")}
        </svg>
      </div>
    `;

    if (opts.onSelectNode) {
      container.querySelectorAll(".tb-node").forEach((g) => {
        g.addEventListener("click", () => {
          const n = nodeMap[g.dataset.nodeId];
          if (n) opts.onSelectNode(n);
        });
      });
    }
  }

  /* --------------------------------------------------------------------------
     9. Swiss-Distill v5 Pedagogical Motion Primitives (Data-Driven APIs)
     -------------------------------------------------------------------------- */
  const SVG_NS = "http://www.w3.org/2000/svg";
  function prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }
  function createSvgEl(tag, attrs, parent) {
    const el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach((k) => el.setAttribute(k, attrs[k]));
    }
    if (parent) parent.appendChild(el);
    return el;
  }
  function clampNum(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
  function easeInOutCubic(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function resolveMount(target) {
    return typeof target === "string" ? document.getElementById(target) : target;
  }

  function initProgressBar(selector) {
    const bar = typeof selector === "string" ? document.querySelector(selector) : selector;
    if (!bar) return;
    function sync() {
      const doc = document.documentElement;
      const p = doc.scrollTop / Math.max(1, doc.scrollHeight - doc.clientHeight);
      bar.style.transform = `scaleX(${Math.max(0, Math.min(1, p)).toFixed(4)})`;
    }
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync, { passive: true });
    sync();
  }

  function initCitations() {
    document.querySelectorAll(".cite[data-ref]").forEach((anchor) => {
      if (anchor.querySelector(".pop")) return;
      const refEl = document.getElementById("ref-" + anchor.dataset.ref);
      if (!refEl) return;
      const pop = document.createElement("span");
      pop.className = "pop";
      pop.innerHTML = refEl.innerHTML;
      anchor.appendChild(pop);
    });
  }

  /* --------------------------------------------------------------------------
     9b. Inline Glossary Hover/Click Popover (.term-gloss + initGlossary)
     -------------------------------------------------------------------------- */
  const glossaryDict = Object.create(null);
  let glossPopEl = null;
  let glossActiveTrigger = null;
  let glossPinnedTrigger = null;
  let glossHideTimer = null;
  let glossGlobalBound = false;

  function ensureGlossaryPopover() {
    if (!glossPopEl) {
      glossPopEl = document.createElement("div");
      glossPopEl.className = "swiss-gloss-popover";
      glossPopEl.setAttribute("role", "tooltip");
      glossPopEl.hidden = true;
      document.body.appendChild(glossPopEl);

      glossPopEl.addEventListener("mouseenter", () => {
        clearTimeout(glossHideTimer);
      });
      glossPopEl.addEventListener("mouseleave", () => {
        if (!glossPinnedTrigger) scheduleGlossaryHide();
      });
    }

    if (!glossGlobalBound) {
      glossGlobalBound = true;
      document.addEventListener("click", (evt) => {
        if (!glossActiveTrigger && !glossPinnedTrigger) return;
        const target = evt.target;
        if (glossPopEl && glossPopEl.contains(target)) return;
        if (target && target.closest && target.closest(".term-gloss") === glossPinnedTrigger) return;
        if (target && target.closest && target.closest(".term-gloss") === glossActiveTrigger) return;
        hideGlossaryPopover();
      });
      document.addEventListener("keydown", (evt) => {
        if (evt.key === "Escape") hideGlossaryPopover();
      });
      window.addEventListener("scroll", hideGlossaryPopover, { passive: true });
      window.addEventListener("resize", hideGlossaryPopover, { passive: true });
    }
    return glossPopEl;
  }

  function hideGlossaryPopover() {
    clearTimeout(glossHideTimer);
    if (glossActiveTrigger) {
      glossActiveTrigger.setAttribute("aria-expanded", "false");
    }
    if (glossPinnedTrigger) {
      glossPinnedTrigger.setAttribute("aria-expanded", "false");
    }
    glossActiveTrigger = null;
    glossPinnedTrigger = null;
    if (glossPopEl) {
      glossPopEl.hidden = true;
      glossPopEl.style.visibility = "";
    }
  }

  function scheduleGlossaryHide() {
    clearTimeout(glossHideTimer);
    glossHideTimer = setTimeout(() => {
      if (!glossPinnedTrigger) hideGlossaryPopover();
    }, 140);
  }

  function resolveGlossaryEntry(el) {
    const key = el.dataset.term || "";
    const dictRaw = key && Object.prototype.hasOwnProperty.call(glossaryDict, key) ? glossaryDict[key] : null;
    const dictEntry = typeof dictRaw === "string" ? { plain: dictRaw } : dictRaw;
    const inlinePlain = el.dataset.plain || "";
    const plain = (dictEntry && dictEntry.plain) || inlinePlain;
    if (!plain) return null;
    return {
      title: el.dataset.title || (dictEntry && dictEntry.title) || key || (el.textContent || "").trim(),
      cat: el.dataset.cat || (dictEntry && dictEntry.cat) || "",
      plain,
      role: el.dataset.role || (dictEntry && dictEntry.role) || "",
      example: el.dataset.example || (dictEntry && dictEntry.example) || ""
    };
  }

  function showGlossaryPopover(el, entry, pin) {
    const pop = ensureGlossaryPopover();
    clearTimeout(glossHideTimer);
    if (glossActiveTrigger && glossActiveTrigger !== el) {
      glossActiveTrigger.setAttribute("aria-expanded", "false");
    }
    if (glossPinnedTrigger && glossPinnedTrigger !== el) {
      glossPinnedTrigger.setAttribute("aria-expanded", "false");
      if (!pin) glossPinnedTrigger = null;
    }

    const catHtml = entry.cat ? `<span class="gloss-cat">${escapeHtml(String(entry.cat))}</span>` : "";
    const roleHtml = entry.role
      ? `<p class="gloss-role"><span class="gloss-k">本文角色</span>${escapeHtml(String(entry.role))}</p>`
      : "";
    const exampleHtml = entry.example
      ? `<p class="gloss-example"><span class="gloss-k">直觉举例</span>${escapeHtml(String(entry.example))}</p>`
      : "";

    pop.innerHTML = `
      <div class="gloss-head">
        <strong class="gloss-term">${escapeHtml(String(entry.title || ""))}</strong>
        ${catHtml}
      </div>
      <p class="gloss-plain">${escapeHtml(String(entry.plain))}</p>
      ${roleHtml}
      ${exampleHtml}
    `;

    pop.hidden = false;
    pop.style.visibility = "hidden";
    pop.style.left = "12px";
    pop.style.top = "12px";

    const rect = el.getBoundingClientRect();
    const popW = pop.offsetWidth || 320;
    const popH = pop.offsetHeight || 120;
    const vw = window.innerWidth || document.documentElement.clientWidth || 1024;
    const vh = window.innerHeight || document.documentElement.clientHeight || 768;

    const rawLeft = rect.left + rect.width / 2 - popW / 2;
    const clampedLeft = Math.max(12, Math.min(vw - popW - 12, rawLeft));

    let rawTop = rect.top - popH - 10;
    if (rawTop < 12) {
      rawTop = rect.bottom + 10;
    }
    const clampedTop = Math.max(12, Math.min(vh - popH - 12, rawTop));

    pop.style.left = `${Math.round(clampedLeft)}px`;
    pop.style.top = `${Math.round(clampedTop)}px`;
    pop.style.visibility = "visible";

    glossActiveTrigger = el;
    if (pin) glossPinnedTrigger = el;
    el.setAttribute("aria-expanded", "true");
  }

  function initGlossary(entries) {
    if (entries && typeof entries === "object") {
      Object.assign(glossaryDict, entries);
    }
    let count = 0;
    document.querySelectorAll(".term-gloss").forEach((el) => {
      const entry = resolveGlossaryEntry(el);
      if (!entry) return;
      count += 1;
      if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "0");
      el.setAttribute("role", "button");
      if (!el.hasAttribute("aria-expanded")) el.setAttribute("aria-expanded", "false");
      if (el.dataset.glossBound === "1") return;
      el.dataset.glossBound = "1";

      el.addEventListener("mouseenter", () => {
        if (glossPinnedTrigger && glossPinnedTrigger !== el) return;
        const resolved = resolveGlossaryEntry(el);
        if (resolved) showGlossaryPopover(el, resolved, false);
      });
      el.addEventListener("focus", () => {
        if (glossPinnedTrigger && glossPinnedTrigger !== el) return;
        const resolved = resolveGlossaryEntry(el);
        if (resolved) showGlossaryPopover(el, resolved, false);
      });
      el.addEventListener("mouseleave", () => {
        if (glossPinnedTrigger !== el) scheduleGlossaryHide();
      });
      el.addEventListener("blur", () => {
        if (glossPinnedTrigger !== el) scheduleGlossaryHide();
      });
      el.addEventListener("click", (evt) => {
        evt.stopPropagation();
        if (glossPinnedTrigger === el) {
          hideGlossaryPopover();
          return;
        }
        const resolved = resolveGlossaryEntry(el);
        if (resolved) showGlossaryPopover(el, resolved, true);
      });
      el.addEventListener("keydown", (evt) => {
        if (evt.key === "Enter" || evt.key === " ") {
          evt.preventDefault();
          if (glossPinnedTrigger === el) {
            hideGlossaryPopover();
          } else {
            const resolved = resolveGlossaryEntry(el);
            if (resolved) showGlossaryPopover(el, resolved, true);
          }
        }
      });
    });
    return { count, dict: glossaryDict };
  }

  function createRollingNumber(targetEl, initialStr) {
    const el = resolveMount(targetEl);
    if (!el) return { set: () => {} };
    const reduce = prefersReducedMotion();
    let currentStr = "";
    let strips = [];
    const container = document.createElement("span");
    container.className = "nf";
    el.textContent = "";
    el.appendChild(container);

    function patternOf(s) {
      return s.replace(/[0-9]/g, "#");
    }

    function build(s, animate) {
      container.innerHTML = "";
      strips = [];
      for (let i = 0; i < s.length; i++) {
        const ch = s.charAt(i);
        if (ch >= "0" && ch <= "9") {
          const col = document.createElement("span");
          col.className = "nf-col";
          const strip = document.createElement("span");
          strip.className = "nf-strip";
          for (let d = 0; d <= 9; d++) {
            const sp = document.createElement("span");
            sp.textContent = String(d);
            strip.appendChild(sp);
          }
          const targetDigit = Number(ch);
          if (!animate || reduce) {
            strip.style.transform = `translateY(${-targetDigit * 1.05}em)`;
          } else {
            strip.style.transform = "translateY(0em)";
            ((st, td, expected) => {
              requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                  if (currentStr === expected) {
                    st.style.transform = `translateY(${-td * 1.05}em)`;
                  }
                });
              });
            })(strip, targetDigit, s);
          }
          col.appendChild(strip);
          container.appendChild(col);
          strips.push(strip);
        } else {
          const lit = document.createElement("span");
          lit.className = "nf-lit";
          lit.textContent = ch;
          container.appendChild(lit);
          strips.push(null);
        }
      }
      currentStr = s;
    }

    function set(nextStr) {
      const s = String(nextStr);
      if (s === currentStr) return;
      if (patternOf(s) !== patternOf(currentStr)) {
        build(s, true);
        return;
      }
      for (let i = 0; i < s.length; i++) {
        const ch = s.charAt(i);
        if (strips[i] && ch >= "0" && ch <= "9") {
          strips[i].style.transform = `translateY(${-Number(ch) * 1.05}em)`;
        }
      }
      currentStr = s;
    }

    build(String(initialStr !== undefined ? initialStr : el.textContent || "0"), false);
    return { set };
  }

  function initRoughMarks(specs) {
    const RN = window.RoughNotation;
    if (!RN || !Array.isArray(specs) || !specs.length) return;
    const reduce = prefersReducedMotion();
    const readyP = document.fonts && document.fonts.ready
      ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1400))])
      : Promise.resolve();

    readyP.then(() => {
      specs.forEach((spec) => {
        const el = typeof spec.target === "string" ? document.querySelector(spec.target) : spec.target;
        if (!el) return;
        const opts = Object.assign({ iterations: 1, strokeWidth: 1.5 }, spec.options || {});
        // Anti-regression guard: prevent circle/box from wrapping across multiple lines
        if ((opts.type === "circle" || opts.type === "box") && el.getClientRects && el.getClientRects().length > 1) {
          opts.type = "underline";
          opts.multiline = true;
          opts.padding = 1;
        }
        if (reduce) opts.animate = false;
        const annotation = RN.annotate(el, opts);
        if (window.IntersectionObserver) {
          const io = new IntersectionObserver((entries) => {
            if (entries[0] && entries[0].isIntersecting) {
              setTimeout(() => annotation.show(), 180);
              io.disconnect();
            }
          }, { rootMargin: "0px 0px -15% 0px", threshold: 0.1 });
          io.observe(el);
        } else {
          annotation.show();
        }
      });
    });
  }

  /* Primitive 1: Living Autoregressive Attention & Packet Flow Field */
  function renderFlowArcStage(targetEl, config) {
    const mount = resolveMount(targetEl);
    if (!mount) return;
    const cfg = Object.assign({
      tokens: ["旋转", "记住", "相对", "位置", "，", "再", "把", "算过", "的", "K", "和", "V", "存入", "显存", "。"],
      promptCount: 5,
      initialIdx: 11,
      salient: { 0: 0.48, 2: 0.34, 3: 0.42, 7: 0.25, 9: 0.65, 11: 0.55 },
      keyLabel: "Key 缓存",
      valueLabel: "Value 缓存",
      captionHtml: "<b>图 · 正在发生的自回归注意：</b>蓝色节点为已写入的 Key 缓存，朱红弧线表示各历史词元对当前生成步的注意力权重；光粒演示信息读取路径。切换 <b>Prefill 预填充</b> 感受全序列并行建表与 <b>Decode</b> 逐词步进的差异；悬停或点击任意词元可检视。"
    }, config || {});

    const reduce = prefersReducedMotion();
    mount.innerHTML = `
      <figure class="hero-motion" aria-label="自回归注意力与 KV 缓存流向动画">
        <div class="motion-ctrl-bar">
          <div class="motion-seg" role="tablist" aria-label="推理阶段切换">
            <button type="button" class="on" data-flow-mode="decode" role="tab">Decode 逐词生成</button>
            <button type="button" data-flow-mode="prefill" role="tab">Prefill 预填充（并行写入）</button>
          </div>
          <div style="display:flex;gap:18px;align-items:center;">
            <span class="swiss-tag tag-navy" data-flow-focus-tag>当前步骤: Decode 第 12 步</span>
            <button type="button" class="motion-textbtn" data-flow-toggle>${reduce ? "" : "暂停"}</button>
          </div>
        </div>
        <svg viewBox="0 0 1040 246" role="img" aria-label="注意力弧线与底部键值缓存点阵"></svg>
        <figcaption class="motion-caption">${cfg.captionHtml}</figcaption>
      </figure>
    `;

    const svg = mount.querySelector("svg");
    const focusTag = mount.querySelector("[data-flow-focus-tag]");
    const toggleBtn = mount.querySelector("[data-flow-toggle]");
    const modeBtns = Array.from(mount.querySelectorAll("[data-flow-mode]"));
    if (reduce && toggleBtn) toggleBtn.style.display = "none";

    const TOK = cfg.tokens;
    const PROMPT = cfg.promptCount;
    const SALIENT = cfg.salient;
    const W = 1040, X0 = 112, slot = (W - X0 - 10) / TOK.length;
    const yTok = 170, yK = 203, yV = 222;
    const xOf = (i) => X0 + slot * (i + 0.5);

    createSvgEl("text", { x: X0 - 20, y: yK + 4, "text-anchor": "end", class: "row-label" }, svg).textContent = cfg.keyLabel;
    createSvgEl("text", { x: X0 - 20, y: yV + 4, "text-anchor": "end", class: "row-label" }, svg).textContent = cfg.valueLabel;
    createSvgEl("line", { x1: X0 - 10, x2: W - 4, y1: yK, y2: yK, class: "cache-rail" }, svg);
    createSvgEl("line", { x1: X0 - 10, x2: W - 4, y1: yV, y2: yV, class: "cache-rail" }, svg);

    const gArcs = createSvgEl("g", {}, svg);
    const gPackets = createSvgEl("g", {}, svg);
    const gPills = createSvgEl("g", {}, svg);

    const toks = [], kd = [], vd = [];
    TOK.forEach((t, i) => {
      const tx = createSvgEl("text", { x: xOf(i), y: yTok, "text-anchor": "middle", class: "tok" + (i < PROMPT ? " prompt" : "") }, svg);
      tx.textContent = t;
      toks.push(tx);
      kd.push(createSvgEl("circle", { cx: xOf(i), cy: yK, r: 4.3, class: "kdot" }, svg));
      vd.push(createSvgEl("circle", { cx: xOf(i), cy: yV, r: 4.3, class: "vdot" }, svg));
    });

    function hash(n) { const s = Math.sin(n * 12.9898) * 43758.5453; return s - Math.floor(s); }
    function weights(c) {
      const raw = [];
      for (let j = 0; j < c; j++) {
        raw.push(0.45 * Math.exp(-(c - 1 - j) / 2.4) + (SALIENT[j] || 0) + 0.16 * hash(c * 31 + j));
      }
      const sum = raw.reduce((a, b) => a + b, 0) || 1;
      const norm = raw.map((r) => r / sum);
      const mx = Math.max.apply(null, norm) || 1;
      return { norm, rel: norm.map((r) => r / mx) };
    }

    let activeArcs = [];
    function clearPackets() {
      gPackets.innerHTML = "";
      gPills.innerHTML = "";
      activeArcs = [];
    }

    function drawDecodeArcs(c, instant) {
      gArcs.innerHTML = "";
      clearPackets();
      if (c <= 0) return;
      const wObj = weights(c);
      const y0 = yTok - 22, xc = xOf(c);
      const ranked = wObj.norm.map((v, idx) => ({ v, i: idx })).sort((a, b) => b.v - a.v).slice(0, 2);
      const topSet = {};
      ranked.forEach((item) => { topSet[item.i] = item.v; });

      wObj.rel.forEach((wj, j) => {
        const xj = xOf(j), h = Math.min(134, 22 + (xc - xj) * 0.21);
        const d = `M${xj},${y0} Q${(xc + xj) / 2},${y0 - 2 * h} ${xc},${y0}`;
        const p = createSvgEl("path", {
          d,
          pathLength: 1,
          class: "arc" + (instant ? " drawn" : ""),
          "stroke-width": (0.75 + 2.4 * wj * wj).toFixed(2),
          opacity: (0.16 + 0.78 * wj).toFixed(2)
        }, gArcs);
        if (!instant) {
          requestAnimationFrame(() => requestAnimationFrame(() => p.classList.add("drawn")));
        }
        if (wj > 0.35 && !reduce) {
          const dot = createSvgEl("circle", { r: 2.8, class: "packet", opacity: (0.45 + 0.55 * wj).toFixed(2) }, gPackets);
          activeArcs.push({ path: p, len: p.getTotalLength(), speed: 0.42 + wj * 0.22, phase: j * 0.17, dot });
        }
        if (topSet[j] !== undefined) {
          const lbl = createSvgEl("text", { x: (xc + xj) / 2, y: y0 - h - 6, "text-anchor": "middle", class: "w-pill" }, gPills);
          lbl.textContent = topSet[j].toFixed(2);
        }
      });
    }

    function drawPrefillMesh(instant) {
      gArcs.innerHTML = "";
      clearPackets();
      const y0 = yTok - 22;
      const meshLimit = Math.min(9, TOK.length);
      for (let c = 1; c < meshLimit; c++) {
        const xc = xOf(c);
        for (let j = Math.max(0, c - 4); j < c; j++) {
          const xj = xOf(j), h = Math.min(108, 16 + (xc - xj) * 0.2);
          const d = `M${xj},${y0} Q${(xc + xj) / 2},${y0 - 2 * h} ${xc},${y0}`;
          const p = createSvgEl("path", {
            d,
            pathLength: 1,
            class: "arc prefill" + (instant ? " drawn" : ""),
            "stroke-width": (0.7 + 0.8 * Math.exp(-(c - j) / 3)).toFixed(2),
            opacity: (0.24 + 0.36 * Math.exp(-(c - j) / 2.5)).toFixed(2)
          }, gArcs);
          if (!instant) {
            requestAnimationFrame(() => p.classList.add("drawn"));
          }
          if (!reduce && (c + j) % 3 === 0) {
            const dot = createSvgEl("circle", { r: 2.3, class: "packet prefill", opacity: 0.72 }, gPackets);
            activeArcs.push({ path: p, len: p.getTotalLength(), speed: 0.55, phase: (c * 0.13 + j * 0.19) % 1, dot });
          }
        }
      }
    }

    let mode = "decode";
    let curIdx = cfg.initialIdx;
    let paused = false;
    let lockedByHover = false;
    let visible = true;
    let timer = null;

    function showUpTo(idx, isPrefill) {
      toks.forEach((t, i) => {
        t.classList.toggle("on", i <= idx);
        t.classList.toggle("cur", !isPrefill && i === idx);
      });
      kd.forEach((d, i) => {
        d.classList.toggle("on", i <= idx);
        vd[i].classList.toggle("on", i <= idx);
      });
    }

    function applyState(idx, instant) {
      curIdx = idx;
      if (mode === "prefill") {
        showUpTo(Math.min(8, TOK.length - 1), true);
        drawPrefillMesh(instant);
        if (focusTag) focusTag.textContent = "Prefill 并行预填充 · O(n²) 建缓存";
      } else {
        showUpTo(idx, false);
        drawDecodeArcs(idx, instant);
        if (focusTag) focusTag.textContent = `Decode 第 ${idx + 1} 步 · 「${TOK[idx]}」`;
      }
    }

    applyState(curIdx, true);

    let lastTime = performance.now();
    function tickPackets(now) {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      if (visible && !paused && !reduce && activeArcs.length) {
        for (let i = 0; i < activeArcs.length; i++) {
          const a = activeArcs[i];
          a.phase = (a.phase + dt * a.speed) % 1;
          const pt = a.path.getPointAtLength(easeInOutCubic(a.phase) * a.len);
          a.dot.setAttribute("cx", pt.x.toFixed(1));
          a.dot.setAttribute("cy", pt.y.toFixed(1));
        }
      }
      requestAnimationFrame(tickPackets);
    }
    if (!reduce) requestAnimationFrame(tickPackets);

    function scheduleNext() {
      clearTimeout(timer);
      if (paused || !visible || lockedByHover || reduce || mode === "prefill") return;
      timer = setTimeout(() => {
        let next = curIdx + 1;
        if (next >= TOK.length) next = PROMPT;
        applyState(next, false);
        scheduleNext();
      }, 2100);
    }

    toks.forEach((tx, i) => {
      tx.addEventListener("mouseenter", () => {
        if (i === 0) return;
        lockedByHover = true;
        clearTimeout(timer);
        if (mode === "prefill") {
          mode = "decode";
          modeBtns.forEach((b) => b.classList.toggle("on", b.dataset.flowMode === "decode"));
        }
        applyState(i, false);
      });
      tx.addEventListener("click", () => {
        if (i === 0) return;
        paused = true;
        if (toggleBtn) toggleBtn.textContent = "继续播放";
        applyState(i, false);
      });
    });

    svg.addEventListener("mouseleave", () => {
      lockedByHover = false;
      scheduleNext();
    });

    modeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        mode = btn.dataset.flowMode;
        modeBtns.forEach((b) => b.classList.toggle("on", b === btn));
        lockedByHover = false;
        applyState(mode === "prefill" ? Math.min(8, TOK.length - 1) : curIdx, false);
        scheduleNext();
      });
    });

    if (!reduce && toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        paused = !paused;
        toggleBtn.textContent = paused ? "继续播放" : "暂停";
        if (!paused) scheduleNext();
        else clearTimeout(timer);
      });
      if (window.IntersectionObserver) {
        const io = new IntersectionObserver((es) => {
          visible = es[0].isIntersecting;
          if (visible) scheduleNext();
          else clearTimeout(timer);
        }, { threshold: 0.12 });
        io.observe(svg);
      }
      scheduleNext();
    }
  }

  /* Primitive 2: Interactive 2D RoPE Vector Rotation & Invariance Plane */
  function renderInteractiveMathPlane(targetEl, config) {
    const mount = resolveMount(targetEl);
    if (!mount) return;
    const cfg = Object.assign({
      mInit: 7,
      nInit: 4,
      kAngleInit: 20,
      phi0Init: 14,
      thetaStep: 15,
      captionHtml: "<b>图 · 旋转位置编码的二维复平面与内积函数：</b>拖动左图的圆点改变位置，或拖动 Δ 滑块；点击“平移验证”观察 m 与 n 同增 +3 时，绝对坐标旋转 45° 但相对夹角与点积保持严格不变。"
    }, config || {});

    const reduce = prefersReducedMotion();
    mount.innerHTML = `
      <figure class="motion-figure rope-fig">
        <div class="motion-ctrl-bar">
          <div class="motion-ctl" style="min-width:265px;flex:1 1 280px;">
            <span class="motion-ctl-label">相对位置差 Δ=m−n</span>
            <input type="range" data-rope-delta min="-12" max="12" step="1" value="${cfg.mInit - cfg.nInit}">
            <output data-rope-delta-out>+${cfg.mInit - cfg.nInit}</output>
          </div>
          <div style="display:flex;gap:18px;align-items:center;">
            <button type="button" class="motion-textbtn" data-rope-shift>平移验证：m, n 同时 +3</button>
            <button type="button" class="motion-textbtn" data-rope-reset>重置</button>
          </div>
        </div>
        <div class="rope-grid">
          <svg data-rope-stage viewBox="0 0 420 330" role="img" aria-label="二维旋转向量与投影示意"></svg>
          <svg data-rope-curve viewBox="0 0 440 330" role="img" aria-label="相对位置差与余弦点积曲线"></svg>
        </div>
        <div class="rope-readout">
          <div>
            <span>余弦相似度 ⟨Rₘq, Rₙk⟩ ＝ </span>
            <span class="rope-val" data-rope-dot>0.52</span>
          </div>
          <div>
            <span>当前坐标 m = <b data-rope-m>${cfg.mInit}</b>，n = <b data-rope-n>${cfg.nInit}</b>，相对步距 <b data-rope-d>+${cfg.mInit - cfg.nInit}</b>（夹角 <b data-rope-deg>59°</b>）</span>
          </div>
        </div>
        <figcaption class="motion-caption">${cfg.captionHtml}</figcaption>
      </figure>
    `;

    const stage = mount.querySelector("[data-rope-stage]");
    const curve = mount.querySelector("[data-rope-curve]");
    const rollDot = createRollingNumber(mount.querySelector("[data-rope-dot]"), "0.52");
    const slider = mount.querySelector("[data-rope-delta]");
    const outDelta = mount.querySelector("[data-rope-delta-out]");
    const shiftBtn = mount.querySelector("[data-rope-shift]");
    const resetBtn = mount.querySelector("[data-rope-reset]");
    const outM = mount.querySelector("[data-rope-m]");
    const outN = mount.querySelector("[data-rope-n]");
    const outD = mount.querySelector("[data-rope-d]");
    const outDeg = mount.querySelector("[data-rope-deg]");

    const cx = 210, cy = 165, R = 110;
    const thetaStep = cfg.thetaStep;
    const state = { m: cfg.mInit, n: cfg.nInit, kAngle: cfg.kAngleInit, phi0: cfg.phi0Init, shiftAnim: null };
    let qAngle = state.kAngle + state.phi0 + (state.m - state.n) * thetaStep;

    createSvgEl("circle", { cx, cy, r: R, fill: "none", stroke: "var(--rule-medium)", "stroke-width": 1.2 }, stage);
    createSvgEl("circle", { cx, cy, r: R * 0.55, fill: "none", stroke: "var(--rule-light)", "stroke-dasharray": "3 4" }, stage);
    createSvgEl("line", { x1: cx - R - 22, x2: cx + R + 22, y1: cy, y2: cy, stroke: "var(--rule-medium)" }, stage);
    createSvgEl("line", { x1: cx, x2: cx, y1: cy - R - 20, y2: cy + R + 20, stroke: "var(--rule-medium)" }, stage);
    createSvgEl("text", { x: cx + R + 26, y: cy + 4, class: "rope-axis-lbl" }, stage).textContent = "Re";
    createSvgEl("text", { x: cx - 10, y: cy - R - 14, "text-anchor": "end", class: "rope-axis-lbl" }, stage).textContent = "Im";

    for (let a = 0; a < 360; a += 30) {
      const rad = a * Math.PI / 180;
      createSvgEl("line", {
        x1: cx + (R - 4) * Math.cos(rad), y1: cy - (R - 4) * Math.sin(rad),
        x2: cx + (R + 4) * Math.cos(rad), y2: cy - (R + 4) * Math.sin(rad),
        stroke: "var(--rule-heavy)", "stroke-width": 1
      }, stage);
    }

    const wedge = createSvgEl("path", { fill: "var(--q)", "fill-opacity": "0.12", stroke: "none" }, stage);
    const projLine = createSvgEl("line", { stroke: "var(--ink-muted)", "stroke-width": 1.1, "stroke-dasharray": "3 3" }, stage);
    const projBar = createSvgEl("line", { stroke: "var(--q)", "stroke-width": 4.2, "stroke-linecap": "round", opacity: 0.5 }, stage);
    const lineK = createSvgEl("line", { x1: cx, y1: cy, stroke: "var(--k)", "stroke-width": 2.4, "stroke-linecap": "round" }, stage);
    const lineQ = createSvgEl("line", { x1: cx, y1: cy, stroke: "var(--q)", "stroke-width": 2.4, "stroke-linecap": "round" }, stage);
    createSvgEl("circle", { cx, cy, r: 3.5, fill: "var(--ink-primary)" }, stage);
    const handleK = createSvgEl("circle", { r: 9, fill: "var(--bg-paper)", stroke: "var(--k)", "stroke-width": 2.5, class: "rope-handle" }, stage);
    const handleQ = createSvgEl("circle", { r: 9, fill: "var(--bg-paper)", stroke: "var(--q)", "stroke-width": 2.5, class: "rope-handle" }, stage);
    const lblK = createSvgEl("text", { class: "rope-vec-lbl", fill: "var(--k)" }, stage);
    const lblQ = createSvgEl("text", { class: "rope-vec-lbl", fill: "var(--q)" }, stage);
    const lblWedge = createSvgEl("text", { class: "rope-axis-lbl", fill: "var(--q)", "text-anchor": "middle" }, stage);

    const mxL = 44, mxR = 414, myT = 46, myB = 278;
    const yZero = myT + (myB - myT) / 2;
    const xCurve = (delta) => mxL + ((delta + 12) / 24) * (mxR - mxL);
    const yCurve = (val) => yZero - val * ((myB - myT) / 2 - 10);

    createSvgEl("line", { x1: mxL, x2: mxR, y1: yZero, y2: yZero, stroke: "var(--rule-heavy)", "stroke-dasharray": "3 3" }, curve);
    createSvgEl("line", { x1: mxL, x2: mxL, y1: myT, y2: myB, stroke: "var(--rule-heavy)" }, curve);
    [-1, 0, 1].forEach((v) => {
      createSvgEl("text", { x: mxL - 8, y: yCurve(v) + 4, "text-anchor": "end", class: "rope-axis-lbl" }, curve).textContent = v.toFixed(1);
    });
    [-12, -6, 0, 6, 12].forEach((d) => {
      const tx = xCurve(d);
      createSvgEl("line", { x1: tx, x2: tx, y1: myB, y2: myB + 5, stroke: "var(--rule-heavy)" }, curve);
      createSvgEl("text", { x: tx, y: myB + 20, "text-anchor": "middle", class: "rope-axis-lbl" }, curve).textContent = d > 0 ? "+" + d : String(d);
    });
    createSvgEl("text", { x: (mxL + mxR) / 2, y: myB + 42, "text-anchor": "middle", class: "rope-axis-lbl" }, curve).textContent = "相对位置差 Δ = m − n";
    createSvgEl("text", { x: mxL + 4, y: myT - 18, class: "rope-axis-lbl" }, curve).textContent = "余弦内积 ⟨Rₘq, Rₙk⟩";

    const curvePath = createSvgEl("path", { fill: "none", stroke: "var(--k)", "stroke-width": 2, opacity: 0.8 }, curve);
    const guideV = createSvgEl("line", { y1: myT, y2: myB, stroke: "var(--v)", "stroke-width": 1.1, "stroke-dasharray": "3 3" }, curve);
    const dotMarker = createSvgEl("circle", { r: 6.5, fill: "var(--v)", stroke: "var(--bg-paper)", "stroke-width": 2.5 }, curve);
    const lblMarker = createSvgEl("text", { class: "rope-vec-lbl", fill: "var(--v)" }, curve);

    function normDeg(d) {
      const r = ((d % 360) + 360) % 360;
      return r > 180 ? r - 360 : r;
    }

    function renderRope() {
      const radQ = qAngle * Math.PI / 180;
      const radK = state.kAngle * Math.PI / 180;
      const qx = cx + R * Math.cos(radQ), qy = cy - R * Math.sin(radQ);
      const kx = cx + (R * 0.94) * Math.cos(radK), ky = cy - (R * 0.94) * Math.sin(radK);

      lineQ.setAttribute("x2", qx); lineQ.setAttribute("y2", qy);
      handleQ.setAttribute("cx", qx); handleQ.setAttribute("cy", qy);
      lblQ.setAttribute("x", cx + (R + 22) * Math.cos(radQ));
      lblQ.setAttribute("y", cy - (R + 22) * Math.sin(radQ) + 4);
      lblQ.setAttribute("text-anchor", Math.cos(radQ) >= 0 ? "start" : "end");
      lblQ.textContent = "Rₘq";

      lineK.setAttribute("x2", kx); lineK.setAttribute("y2", ky);
      handleK.setAttribute("cx", kx); handleK.setAttribute("cy", ky);
      lblK.setAttribute("x", cx + (R + 22) * Math.cos(radK));
      lblK.setAttribute("y", cy - (R + 22) * Math.sin(radK) + 4);
      lblK.setAttribute("text-anchor", Math.cos(radK) >= 0 ? "start" : "end");
      lblK.textContent = "Rₙk";

      const diffDeg = normDeg(qAngle - state.kAngle);
      const diffRad = diffDeg * Math.PI / 180;
      const dotVal = Math.cos(diffRad);

      const px = cx + (R * dotVal) * Math.cos(radK);
      const py = cy - (R * dotVal) * Math.sin(radK);
      projLine.setAttribute("x1", qx); projLine.setAttribute("y1", qy);
      projLine.setAttribute("x2", px); projLine.setAttribute("y2", py);
      projBar.setAttribute("x1", cx); projBar.setAttribute("y1", cy);
      projBar.setAttribute("x2", px); projBar.setAttribute("y2", py);
      projBar.setAttribute("stroke", dotVal >= 0 ? "var(--q)" : "var(--v)");

      const wR = 44;
      const a1 = radK, a2 = radK + diffRad;
      const sx1 = cx + wR * Math.cos(a1), sy1 = cy - wR * Math.sin(a1);
      const sx2 = cx + wR * Math.cos(a2), sy2 = cy - wR * Math.sin(a2);
      const sweep = diffDeg >= 0 ? 0 : 1;
      wedge.setAttribute("d", `M${cx},${cy} L${sx1.toFixed(1)},${sy1.toFixed(1)} A${wR},${wR} 0 0 ${sweep} ${sx2.toFixed(1)},${sy2.toFixed(1)} Z`);
      const midA = radK + diffRad * 0.5;
      lblWedge.setAttribute("x", cx + (wR + 18) * Math.cos(midA));
      lblWedge.setAttribute("y", cy - (wR + 18) * Math.sin(midA) + 4);
      lblWedge.textContent = Math.round(Math.abs(diffDeg)) + "°";

      const delta = state.m - state.n;
      const pts = [];
      for (let d = -12; d <= 12; d += 0.25) {
        const ang = (state.phi0 + d * thetaStep) * Math.PI / 180;
        pts.push((d === -12 ? "M" : "L") + xCurve(d).toFixed(1) + "," + yCurve(Math.cos(ang)).toFixed(1));
      }
      curvePath.setAttribute("d", pts.join(" "));
      const curX = xCurve(clampNum(delta, -12, 12));
      const curY = yCurve(dotVal);
      guideV.setAttribute("x1", curX); guideV.setAttribute("x2", curX);
      dotMarker.setAttribute("cx", curX); dotMarker.setAttribute("cy", curY);
      lblMarker.setAttribute("x", curX > 340 ? curX - 10 : curX + 10);
      lblMarker.setAttribute("y", curY < 80 ? curY + 18 : curY - 10);
      lblMarker.setAttribute("text-anchor", curX > 340 ? "end" : "start");
      lblMarker.textContent = dotVal.toFixed(2);

      rollDot.set(dotVal.toFixed(2));
      outM.textContent = Math.round(state.m);
      outN.textContent = Math.round(state.n);
      outD.textContent = (delta > 0 ? "+" : "") + Math.round(delta);
      outDeg.textContent = Math.round(Math.abs(diffDeg)) + "°";
      outDelta.textContent = (delta > 0 ? "+" : "") + Math.round(delta);
      slider.value = clampNum(Math.round(delta), -12, 12);
    }

    let dragging = null;
    function ptrAngle(evt) {
      const rect = stage.getBoundingClientRect();
      const vx = (evt.clientX - rect.left) * (420 / rect.width);
      const vy = (evt.clientY - rect.top) * (330 / rect.height);
      return Math.atan2(cy - vy, vx - cx) * 180 / Math.PI;
    }
    function startDrag(which, evt) {
      evt.preventDefault();
      if (state.shiftAnim) cancelAnimationFrame(state.shiftAnim);
      dragging = which;
      (which === "q" ? handleQ : handleK).classList.add("dragging");
      if (evt.target.setPointerCapture) evt.target.setPointerCapture(evt.pointerId);
    }
    handleQ.addEventListener("pointerdown", (e) => startDrag("q", e));
    handleK.addEventListener("pointerdown", (e) => startDrag("k", e));
    window.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const ang = ptrAngle(e);
      if (dragging === "q") {
        qAngle = ang;
        const diff = normDeg(qAngle - state.kAngle);
        const dSteps = Math.round((diff - state.phi0) / thetaStep);
        state.m = state.n + clampNum(dSteps, -12, 12);
        state.phi0 = diff - (state.m - state.n) * thetaStep;
      } else {
        const step = ang - state.kAngle;
        state.kAngle = ang;
        qAngle += step;
        const diff2 = normDeg(qAngle - state.kAngle);
        state.phi0 = diff2 - (state.m - state.n) * thetaStep;
      }
      renderRope();
    });
    window.addEventListener("pointerup", () => {
      if (!dragging) return;
      handleQ.classList.remove("dragging");
      handleK.classList.remove("dragging");
      dragging = null;
    });

    slider.addEventListener("input", () => {
      if (state.shiftAnim) cancelAnimationFrame(state.shiftAnim);
      const d = Number(slider.value);
      state.m = state.n + d;
      qAngle = state.kAngle + state.phi0 + d * thetaStep;
      renderRope();
    });

    shiftBtn.addEventListener("click", () => {
      if (state.shiftAnim) cancelAnimationFrame(state.shiftAnim);
      const startK = state.kAngle, startQ = qAngle;
      const startM = state.m, startN = state.n;
      const deltaDeg = 3 * thetaStep;
      if (reduce) {
        state.kAngle = startK + deltaDeg;
        qAngle = startQ + deltaDeg;
        state.m = startM + 3; state.n = startN + 3;
        renderRope();
        return;
      }
      shiftBtn.classList.add("is-busy");
      const t0 = performance.now();
      (function frame(now) {
        const p = Math.min(1, (now - t0) / 1350);
        const e = easeInOutCubic(p);
        state.kAngle = startK + deltaDeg * e;
        qAngle = startQ + deltaDeg * e;
        state.m = startM + 3 * e;
        state.n = startN + 3 * e;
        renderRope();
        if (p < 1) {
          state.shiftAnim = requestAnimationFrame(frame);
        } else {
          state.m = startM + 3; state.n = startN + 3;
          renderRope();
          shiftBtn.classList.remove("is-busy");
          state.shiftAnim = null;
        }
      })(t0);
    });

    resetBtn.addEventListener("click", () => {
      if (state.shiftAnim) cancelAnimationFrame(state.shiftAnim);
      state.m = cfg.mInit; state.n = cfg.nInit; state.kAngle = cfg.kAngleInit; state.phi0 = cfg.phi0Init;
      qAngle = state.kAngle + state.phi0 + (state.m - state.n) * thetaStep;
      shiftBtn.classList.remove("is-busy");
      renderRope();
    });

    renderRope();
  }

  /* Primitive 3: Scrollama Step Compute Matrix (O(n^2) -> O(n)) */
  function renderScrollyMatrix(targetEl, config) {
    const mount = resolveMount(targetEl);
    if (!mount) return;
    const cfg = Object.assign({
      tokens: ["旋转", "记住", "相对", "位置", "，", "再", "把", "算过"],
      stepTexts: [
        "第 1 步。模型第一次生成“旋转”，只算一次 K、V，这是刚起步。",
        "第 3 步。算到“相对”时，没有缓存的推理会把前面已经算过的 K、V 整套重算一遍（斜线阴影格）。",
        "第 8 步。没有缓存时，36 次投影与旋转里，28 次都是纯重复劳作。复杂度随序列平方级 O(n²) 膨胀。",
        "接入 KV Cache：只算并旋转当前这一个新 token，其余历史全部从缓存矩阵直接读取。斜线浪费归零。",
        "用底部一段 O(n) 的显存槽位，永久买断原本 O(n²) 的历史重算——这就是 KV Cache 的全部物理本质。"
      ]
    }, config || {});

    const stepsHtml = cfg.stepTexts.map((txt, idx) => `
      <div class="step" data-mx-step="${idx}">
        <p><span class="step-no">STEP 0${idx + 1} / 0${cfg.stepTexts.length}</span>${txt}</p>
      </div>
    `).join("");

    mount.innerHTML = `
      <div class="scrolly">
        <div class="scrolly-steps">${stepsHtml}</div>
        <div class="scrolly-figure">
          <svg viewBox="0 0 540 536" role="img" aria-label="生成第1到第8个 token 的 K/V 计算矩阵"></svg>
          <div class="mx-readout">
            <div><span class="num" data-mx-count>1</span> <span>次 K/V 计算</span></div>
            <div>
              <span class="mx-legend"><svg viewBox="0 0 12 12"><rect width="12" height="12" rx="2" fill="var(--k)"/></svg>本步新算</span>
              <span class="mx-legend"><svg viewBox="0 0 12 12"><rect width="12" height="12" rx="2" fill="url(#mx-hatch)" stroke="var(--ink-muted)"/></svg>重复计算</span>
              <span class="mx-legend"><svg viewBox="0 0 12 12"><rect width="12" height="12" rx="2" fill="var(--tint-navy)" stroke="var(--k)"/></svg>缓存读取</span>
            </div>
          </div>
          <div class="mx-probe" data-mx-probe>把鼠标移到右侧矩阵格子里，或点击左侧任意步骤卡片，检视每一步对具体 token 做了什么。</div>
        </div>
      </div>
    `;

    const svg = mount.querySelector(".scrolly-figure svg");
    const rollCount = createRollingNumber(mount.querySelector("[data-mx-count]"), "1");
    const probe = mount.querySelector("[data-mx-probe]");
    const stepEls = Array.from(mount.querySelectorAll(".step"));

    const N = cfg.tokens.length, ox = 92, oy = 56, pitch = 54, cs = 44;
    const LBL = cfg.tokens;
    const defs = createSvgEl("defs", {}, svg);
    const pat = createSvgEl("pattern", { id: "mx-hatch", width: 6, height: 6, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" }, defs);
    createSvgEl("rect", { width: 6, height: 6, fill: "var(--bg-subtle)" }, pat);
    createSvgEl("line", { x1: 0, y1: 0, x2: 0, y2: 6, stroke: "var(--ink-muted)", "stroke-width": 1.4, opacity: 0.65 }, pat);

    createSvgEl("text", { x: ox + N * pitch / 2 - 5, y: 18, "text-anchor": "middle", class: "mx-label" }, svg).textContent = "token 位置 →";
    LBL.forEach((t, j) => {
      createSvgEl("text", { x: ox + j * pitch + cs / 2, y: oy - 14, "text-anchor": "middle", class: "mx-tok" }, svg).textContent = t;
    });

    const cells = [];
    let curStepIdx = 0;
    const STEPS = [
      { rows: 1, mode: "nocache", note: "", mem: 0 },
      { rows: 3, mode: "nocache", note: "", mem: 0 },
      { rows: 8, mode: "nocache", note: "≈ n² / 2", mem: 0 },
      { rows: 8, mode: "cache", note: "≈ n", mem: 0 },
      { rows: 8, mode: "cache", note: "≈ n", mem: 8 }
    ];

    for (let i = 0; i < N; i++) {
      createSvgEl("text", { x: ox - 16, y: oy + i * pitch + cs / 2 + 4, "text-anchor": "end", class: "mx-label" }, svg).textContent = "第 " + (i + 1) + " 步";
      cells.push([]);
      for (let j = 0; j < N; j++) {
        const x = ox + j * pitch, y = oy + i * pitch;
        if (j <= i) {
          const r = createSvgEl("rect", { x: x + 0.5, y: y + 0.5, width: cs - 1, height: cs - 1, rx: 2, class: "cell off" }, svg);
          r.style.transitionDelay = (i * 28 + j * 10) + "ms";
          ((row, col, rect) => {
            rect.addEventListener("mouseenter", () => {
              rect.classList.add("hovered");
              const st = STEPS[curStepIdx];
              if (!probe) return;
              if (row >= st.rows) probe.textContent = `第 ${row + 1} 步尚未执行到当前阶段。`;
              else if (col === row) probe.textContent = `第 ${row + 1} 步 · token「${LBL[col]}」：新计算 K、V 并写入缓存。`;
              else if (st.mode === "cache") probe.textContent = `第 ${row + 1} 步 · token「${LBL[col]}」：直接从 KV 缓存读取，零重复计算。`;
              else probe.textContent = `第 ${row + 1} 步 · token「${LBL[col]}」：无缓存，重新投影与旋转该历史词（浪费）。`;
            });
            rect.addEventListener("mouseleave", () => {
              rect.classList.remove("hovered");
              if (probe) probe.textContent = "把鼠标移到矩阵格子里，或点击左侧步骤卡片，可以检视每一步对具体 token 做了什么。";
            });
          })(i, j, r);
          cells[i].push(r);
        } else {
          createSvgEl("circle", { cx: x + cs / 2, cy: y + cs / 2, r: 1.4, class: "future" }, svg);
        }
      }
    }

    const yMem = oy + N * pitch + 18;
    createSvgEl("text", { x: ox - 16, y: yMem + 12, "text-anchor": "end", class: "mx-label" }, svg).textContent = "缓存";
    const slots = [];
    for (let s = 0; s < N; s++) {
      const sl = createSvgEl("rect", { x: ox + s * pitch + 0.5, y: yMem + 0.5, width: cs - 1, height: 15, rx: 2, class: "slot" }, svg);
      sl.style.transitionDelay = (s * 60) + "ms";
      slots.push(sl);
    }
    const note = createSvgEl("text", { x: ox + 5.1 * pitch, y: oy + 2.3 * pitch, class: "mx-note", opacity: 0 }, svg);

    function setMatrix(k) {
      curStepIdx = clampNum(k, 0, STEPS.length - 1);
      stepEls.forEach((el, i) => el.classList.toggle("is-active", i === curStepIdx));
      const st = STEPS[curStepIdx];
      for (let i = 0; i < N; i++) {
        for (let j = 0; j <= i; j++) {
          const cls = i >= st.rows ? "off" : (j === i ? "new" : (st.mode === "cache" ? "read" : "waste"));
          cells[i][j].setAttribute("class", "cell " + cls);
        }
      }
      slots.forEach((sl, idx) => sl.setAttribute("class", "slot" + (idx < st.mem ? " on" : "")));
      if (st.note) { note.textContent = st.note; note.setAttribute("opacity", 1); }
      else { note.setAttribute("opacity", 0); }
      const total = st.mode === "cache" ? st.rows : st.rows * (st.rows + 1) / 2;
      rollCount.set(String(Math.round(total)));
    }

    stepEls.forEach((el, idx) => {
      el.addEventListener("click", () => setMatrix(idx));
    });

    setMatrix(0);

    if (window.scrollama) {
      const sc = window.scrollama();
      sc.setup({ step: stepEls, offset: 0.56 }).onStepEnter((r) => setMatrix(r.index));
      window.addEventListener("resize", () => sc.resize());
    }
  }

  /* Primitive 4: PagedAttention Virtual-to-Physical Bezier Memory Mapper */
  function renderBezierMapper(targetEl, config) {
    const mount = resolveMount(targetEl);
    if (!mount) return;
    const cfg = Object.assign({
      captionHtml: "<b>图 · 分页注意力与零拷贝前缀共享：</b>逻辑上连续的 KV 序列被拆分为 4 槽物理块（Block），按需分配到 GPU HBM 的任意空闲槽位，彻底消除预留外部碎片。"
    }, config || {});

    const reduce = prefersReducedMotion();
    mount.innerHTML = `
      <figure class="motion-figure paged-fig">
        <div class="motion-ctrl-bar">
          <div class="motion-seg" data-pg-mode>
            <button type="button" class="on" data-mode="paged">PagedAttention 分页映射</button>
            <button type="button" data-mode="contig">传统连续预分配</button>
          </div>
          <div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap;">
            <button type="button" class="motion-textbtn" data-pg-append>+ 生成新 token</button>
            <button type="button" class="motion-textbtn" data-pg-cow>共享系统提示词 (CoW)</button>
            <button type="button" class="motion-textbtn" data-pg-reset>重置</button>
          </div>
        </div>
        <svg viewBox="0 0 908 320" role="img" aria-label="PagedAttention 虚拟块与物理 HBM 页表映射"></svg>
        <div class="pg-stat-bar">
          <div>
            <span>物理显存有效利用率：</span>
            <span class="pg-util" data-pg-util>94%</span>
          </div>
          <div>
            <span>已占用物理块：<b data-pg-slots>5 / 12</b> · <span data-pg-waste>内部尾块碎片：仅 1 个槽位</span></span>
          </div>
        </div>
        <figcaption class="motion-caption">${cfg.captionHtml}</figcaption>
      </figure>
    `;

    const svg = mount.querySelector("svg");
    const rollUtil = createRollingNumber(mount.querySelector("[data-pg-util]"), "95%");
    const statSlots = mount.querySelector("[data-pg-slots]");
    const statWaste = mount.querySelector("[data-pg-waste]");
    const btnAppend = mount.querySelector("[data-pg-append]");
    const btnCow = mount.querySelector("[data-pg-cow]");
    const btnReset = mount.querySelector("[data-pg-reset]");
    const modeBtns = Array.from(mount.querySelectorAll("[data-pg-mode] button"));

    const defs = createSvgEl("defs", {}, svg);
    const pat = createSvgEl("pattern", { id: "pg-hatch-v5", width: 6, height: 6, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" }, defs);
    createSvgEl("rect", { width: 6, height: 6, fill: "var(--bg-subtle)" }, pat);
    createSvgEl("line", { x1: 0, y1: 0, x2: 0, y2: 6, stroke: "var(--rule-heavy)", "stroke-width": 1.3 }, pat);

    const gWires = createSvgEl("g", {}, svg);
    const gPulses = createSvgEl("g", {}, svg);
    const gBlocks = createSvgEl("g", {}, svg);
    const gHeads = createSvgEl("g", {}, svg);

    const CAP = 4, TOTAL_PHYS = 12;
    const FREE_POOL = [0, 5, 3, 9, 7, 2, 10, 1, 8, 4, 11, 6];
    let pgState;
    function initState() {
      pgState = {
        mode: "paged",
        cow: false,
        nextReq: "A",
        reqA: [
          { label: "A0·sys", fill: 4, phys: 0 },
          { label: "A1", fill: 4, phys: 5 },
          { label: "A2", fill: 3, phys: 9 }
        ],
        reqB: [
          { label: "B0·sys", fill: 4, phys: 3 },
          { label: "B1", fill: 4, phys: 7 }
        ]
      };
    }
    initState();

    let pulses = [];
    let visible = true;

    function usedPhysSet() {
      const map = {};
      pgState.reqA.concat(pgState.reqB).forEach((b) => {
        if (!map[b.phys]) map[b.phys] = [];
        map[b.phys].push(b);
      });
      return map;
    }

    function nextFreePhys() {
      const used = usedPhysSet();
      for (let i = 0; i < FREE_POOL.length; i++) {
        if (!used[FREE_POOL[i]]) return FREE_POOL[i];
      }
      return -1;
    }

    function drawBlockBox(parent, x, y, w, h, fillCount, strokeColor, fillColor, tag, sub) {
      createSvgEl("rect", { x, y, width: w, height: h, rx: 3, fill: "var(--bg-paper)", stroke: strokeColor, "stroke-width": 1.3 }, parent);
      const innerW = (w - 10 - (CAP - 1) * 2) / CAP;
      for (let s = 0; s < CAP; s++) {
        const filled = s < fillCount;
        createSvgEl("rect", {
          x: x + 5 + s * (innerW + 2),
          y: y + 18,
          width: innerW,
          height: h - 24,
          rx: 1.5,
          fill: filled ? fillColor : "url(#pg-hatch-v5)",
          "fill-opacity": filled ? "0.82" : "1",
          stroke: filled ? "none" : "var(--rule-medium)",
          "stroke-width": 0.7
        }, parent);
      }
      createSvgEl("text", { x: x + 6, y: y + 13, class: "pg-block-label" }, parent).textContent = tag;
      if (sub) {
        createSvgEl("text", { x: x + w - 5, y: y + 13, "text-anchor": "end", class: "pg-sub" }, parent).textContent = sub;
      }
    }

    function renderPaged() {
      gWires.innerHTML = "";
      gPulses.innerHTML = "";
      gBlocks.innerHTML = "";
      gHeads.innerHTML = "";
      pulses = [];

      const yReqA = 32, yReqB = 118, yPhys = 248;
      const bw = 104, bh = 44, bGap = 12;

      createSvgEl("text", { x: 2, y: 18, class: "pg-head", style: "fill:var(--k);" }, gHeads).textContent = "逻辑请求 A（Query Stream A）";
      createSvgEl("text", { x: 2, y: 104, class: "pg-head", style: "fill:var(--v);" }, gHeads).textContent = "逻辑请求 B（Query Stream B）";
      createSvgEl("text", { x: 2, y: 232, class: "pg-head" }, gHeads).textContent =
        pgState.mode === "paged" ? "GPU 物理显存 HBM（按块按需分配 · 12 Blocks）" : "GPU 物理显存 HBM（为每条请求连续预分配各 6 Blocks）";

      const pw = 66, pGap = 9.5, ph = 52;
      const physCoords = [];
      for (let p = 0; p < TOTAL_PHYS; p++) {
        physCoords.push({ x: p * (pw + pGap), y: yPhys });
      }

      if (pgState.mode === "paged") {
        function layoutStream(list, yRow, color, tagPrefix) {
          list.forEach((blk, idx) => {
            const bx = idx * (bw + bGap);
            const isShared = pgState.cow && blk.phys === 0;
            const strokeC = isShared ? "var(--q)" : color;
            drawBlockBox(gBlocks, bx, yRow, bw, bh, blk.fill, strokeC, strokeC, blk.label, blk.fill + "/4");

            const pc = physCoords[blk.phys];
            const x1 = bx + bw / 2, y1 = yRow + bh;
            const x2 = pc.x + pw / 2, y2 = yPhys;
            const midY = (y1 + y2) / 2 + (tagPrefix === "A" ? -16 : 10);
            const d = `M${x1},${y1} C${x1},${midY} ${x2},${midY} ${x2},${y2}`;
            const wire = createSvgEl("path", {
              d,
              class: "pg-wire",
              stroke: strokeC,
              "stroke-width": isShared ? 2.1 : 1.5,
              opacity: isShared ? 0.88 : 0.64
            }, gWires);
            if (!reduce) {
              const dot = createSvgEl("circle", { r: 2.8, fill: strokeC, opacity: 0.9 }, gPulses);
              pulses.push({ path: wire, len: wire.getTotalLength(), phase: (idx * 0.27 + (tagPrefix === "B" ? 0.45 : 0)) % 1, dot });
            }
          });
        }
        layoutStream(pgState.reqA, yReqA, "var(--k)", "A");
        layoutStream(pgState.reqB, yReqB, "var(--v)", "B");

        const pMap = usedPhysSet();
        let totalSlotsFilled = 0, activeBlocks = 0;
        for (let i = 0; i < TOTAL_PHYS; i++) {
          const pc = physCoords[i];
          const owners = pMap[i];
          if (owners && owners.length) {
            activeBlocks++;
            const first = owners[0];
            totalSlotsFilled += first.fill;
            const shared = owners.length > 1;
            const cColor = shared ? "var(--q)" : (first.label.charAt(0) === "A" ? "var(--k)" : "var(--v)");
            drawBlockBox(gBlocks, pc.x, pc.y, pw, ph, first.fill, cColor, cColor, "#" + i, shared ? "ref=2" : first.label.slice(0, 2));
          } else {
            createSvgEl("rect", { x: pc.x, y: pc.y, width: pw, height: ph, rx: 3, fill: "none", stroke: "var(--rule-heavy)", "stroke-dasharray": "3 3" }, gBlocks);
            createSvgEl("text", { x: pc.x + pw / 2, y: pc.y + 30, "text-anchor": "middle", class: "pg-sub" }, gBlocks).textContent = "#" + i + " 空闲";
          }
        }
        const totalAllocatedSlots = activeBlocks * CAP;
        const utilPct = Math.round((totalSlotsFilled / Math.max(1, totalAllocatedSlots)) * 100);
        const wastedSlots = totalAllocatedSlots - totalSlotsFilled;
        rollUtil.set(utilPct + "%");
        statSlots.textContent = activeBlocks + " / " + TOTAL_PHYS;
        statWaste.textContent = (pgState.cow ? "CoW 零拷贝省出 1 块 · " : "") + "内部尾块碎片：仅 " + wastedSlots + " 个槽位";
      } else {
        const tokA = pgState.reqA.reduce((s, b) => s + b.fill, 0);
        const tokB = pgState.reqB.reduce((s, b) => s + b.fill, 0);
        createSvgEl("text", { x: 2, y: yReqA + 24, class: "pg-sub" }, gBlocks).textContent =
          `请求 A 当前仅有 ${tokA} 个 token，却必须按最大上限连续圈占 24 个槽位（#0 ~ #5）`;
        createSvgEl("text", { x: 2, y: yReqB + 24, class: "pg-sub" }, gBlocks).textContent =
          `请求 B 当前仅有 ${tokB} 个 token，同样被迫连续圈占 24 个槽位（#6 ~ #11）——整张卡已被彻底占满！`;

        createSvgEl("rect", { x: physCoords[0].x - 3, y: yPhys - 6, width: 6 * pw + 5 * pGap + 6, height: ph + 12, rx: 4, fill: "none", stroke: "var(--k)", "stroke-width": 1.2, "stroke-dasharray": "4 3" }, gBlocks);
        createSvgEl("rect", { x: physCoords[6].x - 3, y: yPhys - 6, width: 6 * pw + 5 * pGap + 6, height: ph + 12, rx: 4, fill: "none", stroke: "var(--v)", "stroke-width": 1.2, "stroke-dasharray": "4 3" }, gBlocks);

        for (let j = 0; j < TOTAL_PHYS; j++) {
          const pc2 = physCoords[j];
          const isA = j < 6;
          const idxInStream = isA ? j : j - 6;
          const list = isA ? pgState.reqA : pgState.reqB;
          const fillN = idxInStream < list.length ? list[idxInStream].fill : 0;
          const sColor = isA ? "var(--k)" : "var(--v)";
          drawBlockBox(gBlocks, pc2.x, pc2.y, pw, ph, fillN, sColor, sColor, "#" + j, fillN > 0 ? (isA ? "A" : "B") + idxInStream : "闲置");
        }
        const utilContig = Math.round(((tokA + tokB) / (TOTAL_PHYS * CAP)) * 100);
        const wastedContig = TOTAL_PHYS * CAP - (tokA + tokB);
        rollUtil.set(utilContig + "%");
        statSlots.textContent = "12 / 12（全部锁死）";
        statWaste.textContent = `连续预留浪费：${wastedContig} 个槽位闲置（外部 + 内部碎片）`;
      }
    }

    let lastP = performance.now();
    function tickPaged(now) {
      const dt = Math.min(0.05, (now - lastP) / 1000);
      lastP = now;
      if (visible && !reduce && pulses.length && pgState.mode === "paged") {
        for (let i = 0; i < pulses.length; i++) {
          const pl = pulses[i];
          pl.phase = (pl.phase + dt * 0.48) % 1;
          const pt = pl.path.getPointAtLength(pl.phase * pl.len);
          pl.dot.setAttribute("cx", pt.x.toFixed(1));
          pl.dot.setAttribute("cy", pt.y.toFixed(1));
        }
      }
      requestAnimationFrame(tickPaged);
    }
    if (!reduce) requestAnimationFrame(tickPaged);
    if (window.IntersectionObserver) {
      new IntersectionObserver((es) => { visible = es[0].isIntersecting; }, { threshold: 0.1 }).observe(svg);
    }

    modeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        pgState.mode = btn.dataset.mode;
        modeBtns.forEach((b) => b.classList.toggle("on", b === btn));
        renderPaged();
      });
    });

    btnAppend.addEventListener("click", () => {
      const list = pgState.nextReq === "A" ? pgState.reqA : pgState.reqB;
      const last = list[list.length - 1];
      if (last.fill < CAP) {
        last.fill++;
      } else {
        if (list.length >= 6) {
          statWaste.textContent = "单条请求已达演示上限（6 块），可点“重置”重新生成。";
          return;
        }
        const freeP = nextFreePhys();
        if (freeP === -1) {
          statWaste.textContent = "12 块物理显存已满！打开“共享系统提示词”试试 CoW 释放。";
          return;
        }
        list.push({ label: pgState.nextReq + list.length, fill: 1, phys: freeP });
      }
      pgState.nextReq = pgState.nextReq === "A" ? "B" : "A";
      renderPaged();
    });

    btnCow.addEventListener("click", () => {
      pgState.cow = !pgState.cow;
      if (pgState.cow) {
        pgState.reqB[0].phys = 0;
        pgState.reqB[0].label = "CoW";
        pgState.reqA[0].label = "CoW";
        btnCow.textContent = "取消共享系统提示词";
      } else {
        const freeP = nextFreePhys();
        pgState.reqB[0].phys = freeP !== -1 ? freeP : 3;
        pgState.reqA[0].label = "A0·sys";
        pgState.reqB[0].label = "B0·sys";
        btnCow.textContent = "共享系统提示词 (CoW)";
      }
      renderPaged();
    });

    btnReset.addEventListener("click", () => {
      const prevMode = pgState.mode;
      initState();
      pgState.mode = prevMode;
      btnCow.textContent = "共享系统提示词 (CoW)";
      renderPaged();
    });

    renderPaged();
  }

  /* Primitive 5: Dual-Mode Synchronized Code + Animated Tensor Walkthrough */
  function renderCodeTensorWalkthrough(targetEl, config) {
    const mount = resolveMount(targetEl);
    if (!mount) return;
    const reduce = prefersReducedMotion();
    const cfg = Object.assign({
      captionHtml: "<b>图 · 双模式同步代码张量走查：</b>右侧浅米色纸质码盘（非暗色大黑框）与实时张量动画严格绑定，可在「Decode KV 拼接」与「PagedAttention 页表寻址」之间一键切换，点击 01–04 步或任意代码行即时聚焦。"
    }, config || {});

    const MODES = {
      decode: {
        lines: [
          `<div class="code-line"><span class="code-ln">01</span><span class="tok-kw">def</span> <span class="tok-fn">decode_step</span>(x_t, k_prev, v_prev, pos_t):</div>`,
          `<div class="code-line"><span class="code-ln">02</span>  <span class="tok-cm"># x_t 形状仅为 [B, 1, D]（单步解码输入）</span></div>`,
          `<div class="code-line"><span class="code-ln">03</span>  q, k_new, v_new = <span class="tok-fn">proj_qkv</span>(x_t).<span class="tok-fn">split</span>(<span class="tok-num">3</span>, dim=-<span class="tok-num">1</span>)</div>`,
          `<div class="code-line"><span class="code-ln">04</span>  q, k_new = <span class="tok-fn">apply_rope</span>(q, k_new, pos_t) <span class="tok-cm"># V 不旋转</span></div>`,
          `<div class="code-line"><span class="code-ln">05</span>  <span class="tok-cm"># 将长度 1 的新键值滑入缓存尾部：t-1 → t</span></div>`,
          `<div class="code-line"><span class="code-ln">06</span>  K = torch.<span class="tok-fn">cat</span>([k_prev, k_new], dim=-<span class="tok-num">2</span>)</div>`,
          `<div class="code-line"><span class="code-ln">07</span>  V = torch.<span class="tok-fn">cat</span>([v_prev, v_new], dim=-<span class="tok-num">2</span>)</div>`,
          `<div class="code-line"><span class="code-ln">08</span>  <span class="tok-kw">return</span> <span class="tok-fn">sdpa</span>(q, K, V, is_causal=<span class="tok-kw">False</span>), K, V</div>`
        ],
        steps: [
          { tab: "01 投影当前步", lines: [2], explain: "<b>01 投影当前步：</b>只把刚到达的那 1 个新 token <code>x_t</code> 乘以权重矩阵，切出极薄的 <code>q</code>、<code>k_new</code>、<code>v_new</code>（序列长度永远为 <code>1</code>）。" },
          { tab: "02 施加 RoPE", lines: [3], explain: "<b>02 旋转位置 RoPE：</b>仅对 <code>q</code> 和 <code>k_new</code> 施加当前位置 <code>pos_t</code> 的二维旋转角；而内容向量 <code>v_new</code> 完全不参与旋转。" },
          { tab: "03 拼接 KV 缓存", lines: [5, 6], explain: "<b>03 拼接 KV 缓存：</b>把长度为 1 的新键值滑入历史缓存末尾，<code>[B, t-1, H_kv, d]</code> 与 <code>[B, 1, H_kv, d]</code> 沿着序列维合体为长度为 <code>t</code> 的张量。" },
          { tab: "04 因果注意力输出", lines: [7], explain: "<b>04 因果注意力：</b>用单步查询 <code>q</code> 同时对整条长度为 <code>t</code> 的 <code>K</code> 做点积归一化，加权读出所有 <code>V</code>，吐出本步结果并回写更新后的缓存。" }
        ]
      },
      paged: {
        lines: [
          `<div class="code-line"><span class="code-ln">01</span><span class="tok-kw">def</span> <span class="tok-fn">paged_gather_attn</span>(q_b, k_arena, v_arena, tbl_b, len_b):</div>`,
          `<div class="code-line"><span class="code-ln">02</span>  <span class="tok-cm"># 1. 计算当前请求占用的物理块数量（假设每块 B_blk = 16）</span></div>`,
          `<div class="code-line"><span class="code-ln">03</span>  num_blks = (len_b + <span class="tok-num">15</span>) // <span class="tok-num">16</span></div>`,
          `<div class="code-line"><span class="code-ln">04</span>  blk_ids = tbl_b[:num_blks] <span class="tok-cm"># 查页表，例如 [9, 2, 7]</span></div>`,
          `<div class="code-line"><span class="code-ln">05</span>  <span class="tok-cm"># 2. 从非连续物理显存池直接索引并按真实有效长度截断</span></div>`,
          `<div class="code-line"><span class="code-ln">06</span>  K_seq = k_arena[blk_ids].<span class="tok-fn">reshape</span>(-<span class="tok-num">1</span>, H_kv, d)[:len_b]</div>`,
          `<div class="code-line"><span class="code-ln">07</span>  V_seq = v_arena[blk_ids].<span class="tok-fn">reshape</span>(-<span class="tok-num">1</span>, H_kv, d)[:len_b]</div>`,
          `<div class="code-line"><span class="code-ln">08</span>  <span class="tok-kw">return</span> <span class="tok-fn">sdpa</span>(q_b, K_seq, V_seq, enable_gqa=<span class="tok-kw">True</span>)</div>`
        ],
        steps: [
          { tab: "01 换算块数", lines: [2], explain: "<b>01 换算物理块数：</b>对当前上下文长度 <code>len_b</code> 向上取整（每块 16 槽位），确定本次读取只需查几个物理块。" },
          { tab: "02 查 Block Table", lines: [3], explain: "<b>02 读取页表映射：</b>从 <code>block_tables[b]</code> 取出稀疏分布的物理 ID 列表 <code>[#9, #2, #7]</code>——无需在 HBM 里相邻。" },
          { tab: "03 离散汇聚与截断", lines: [5, 6], explain: "<b>03 物理块 Gather：</b>把物理池里散落的 <code>#9, #2, #7</code> 号块读入 SRAM 拼成虚拟连续视图，并裁掉尾块未使用槽位 <code>[:len_b]</code>。" },
          { tab: "04 GQA 融合算子", lines: [7], explain: "<b>04 GQA 就地注意力：</b>开启 <code>enable_gqa=True</code> 直接在高速片上完成多 Query 共享少 Key/Value 的计算并输出。" }
        ]
      }
    };

    mount.innerHTML = `
      <div class="motion-figure walkthrough">
        <div class="motion-ctrl-bar">
          <div class="motion-seg" data-wt-mode>
            <button type="button" class="on" data-mode="decode">模式 1 · Decode KV 拼接</button>
            <button type="button" data-mode="paged">模式 2 · PagedAttention 页表寻址</button>
          </div>
          <div class="motion-seg" data-wt-step></div>
          <button type="button" class="motion-textbtn" data-wt-play>自动演示</button>
        </div>
        <div class="wt-grid">
          <div class="code-plate" data-code-plate></div>
          <div class="wt-tensor">
            <svg data-tensor-svg viewBox="0 0 420 265" role="img" aria-label="代码执行步骤与实时张量演化同步图"></svg>
          </div>
        </div>
        <div class="wt-explain" data-wt-explain></div>
        <div class="motion-caption">${cfg.captionHtml}</div>
      </div>
    `;

    const plate = mount.querySelector("[data-code-plate]");
    const stepBar = mount.querySelector("[data-wt-step]");
    const modeBtns = Array.from(mount.querySelectorAll("[data-wt-mode] button"));
    const tSvg = mount.querySelector("[data-tensor-svg]");
    const explain = mount.querySelector("[data-wt-explain]");
    const playBtn = mount.querySelector("[data-wt-play]");

    let activeMode = "decode";
    let curStep = 0;
    let autoTimer = null;
    let autoPlaying = false;
    let focusBar = null;
    let lineEls = [];
    let stageApi = null;

    function mkBox(parent, x, y, w, h, fill, fillOpacity, stroke, txt) {
      const g = createSvgEl("g", { transform: `translate(${x},${y})` }, parent);
      g.style.transition = reduce ? "none" : "transform 0.55s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.4s ease";
      createSvgEl("rect", { width: w, height: h, rx: 3, fill, "fill-opacity": fillOpacity, stroke, "stroke-width": 1.3 }, g);
      const t = createSvgEl("text", { x: w / 2, y: h / 2 + 4, "text-anchor": "middle", class: "ts-lbl" }, g);
      t.textContent = txt;
      return { g, t };
    }

    function buildDecodeSvg() {
      tSvg.innerHTML = "";
      const gT = createSvgEl("g", {}, tSvg);
      const lblStage = createSvgEl("text", { x: 8, y: 18, class: "ts-muted" }, gT);
      const boxPrevK = mkBox(gT, 28, 128, 224, 34, "var(--k)", "0.13", "var(--k)", "k_prev  [B, t-1, H_kv, d]");
      const boxPrevV = mkBox(gT, 28, 180, 224, 34, "var(--v)", "0.13", "var(--v)", "v_prev  [B, t-1, H_kv, d]");
      const boxQ = mkBox(gT, 28, 52, 68, 34, "var(--q)", "0.18", "var(--q)", "q [1]");
      const boxK = mkBox(gT, 118, 52, 68, 34, "var(--k)", "0.24", "var(--k)", "k_new");
      const boxV = mkBox(gT, 208, 52, 68, 34, "var(--v)", "0.24", "var(--v)", "v_new");

      const gSpin = createSvgEl("g", { opacity: 0 }, gT);
      gSpin.style.transition = reduce ? "none" : "opacity 0.35s ease";
      createSvgEl("circle", { cx: 62, cy: 102, r: 10, fill: "none", stroke: "var(--q)", "stroke-width": 1.3, "stroke-dasharray": "42 18" }, gSpin);
      createSvgEl("circle", { cx: 152, cy: 102, r: 10, fill: "none", stroke: "var(--k)", "stroke-width": 1.3, "stroke-dasharray": "42 18" }, gSpin);
      createSvgEl("text", { x: 80, y: 106, class: "ts-muted" }, gSpin).textContent = "× R(pos_t)";
      createSvgEl("text", { x: 170, y: 106, class: "ts-muted" }, gSpin).textContent = "× R(pos_t)";
      createSvgEl("text", { x: 242, y: 106, class: "ts-muted" }, gSpin).textContent = "不旋转";

      const gBeams = createSvgEl("g", { opacity: 0 }, gT);
      gBeams.style.transition = reduce ? "none" : "opacity 0.45s ease";
      for (let b = 0; b < 5; b++) {
        const bx = 56 + b * 60;
        createSvgEl("line", { x1: 62, y1: 86, x2: bx, y2: 128, stroke: "var(--q)", "stroke-width": (0.8 + b * 0.35).toFixed(2), opacity: 0.55 }, gBeams);
        createSvgEl("line", { x1: bx, y1: 162, x2: bx, y2: 180, stroke: "var(--v)", "stroke-width": (0.8 + b * 0.35).toFixed(2), opacity: 0.45 }, gBeams);
      }
      const boxOut = mkBox(gT, 322, 52, 82, 34, "var(--q)", "0.14", "var(--q)", "out [1]");
      boxOut.g.style.opacity = 0;

      return (idx) => {
        if (idx === 0) {
          lblStage.textContent = "Step 1 · x_t [B, 1, D] 投影拆分为薄切片";
          boxQ.g.setAttribute("transform", "translate(28, 52)");
          boxK.g.setAttribute("transform", "translate(118, 52)");
          boxV.g.setAttribute("transform", "translate(208, 52)");
          boxPrevK.g.style.opacity = 0.35; boxPrevV.g.style.opacity = 0.35;
          gSpin.setAttribute("opacity", 0); gBeams.setAttribute("opacity", 0); boxOut.g.style.opacity = 0;
        } else if (idx === 1) {
          lblStage.textContent = "Step 2 · q 与 k_new 施加位置旋转，v_new 保持不变";
          boxQ.g.setAttribute("transform", "translate(28, 48)");
          boxK.g.setAttribute("transform", "translate(118, 48)");
          boxV.g.setAttribute("transform", "translate(208, 52)");
          boxPrevK.g.style.opacity = 0.45; boxPrevV.g.style.opacity = 0.45;
          gSpin.setAttribute("opacity", 1); gBeams.setAttribute("opacity", 0); boxOut.g.style.opacity = 0;
        } else if (idx === 2) {
          lblStage.textContent = "Step 3 · 新键值滑入并拼接到 KV 缓存尾部 (t-1 → t)";
          boxQ.g.setAttribute("transform", "translate(28, 48)");
          boxK.g.setAttribute("transform", "translate(256, 128)");
          boxV.g.setAttribute("transform", "translate(256, 180)");
          boxPrevK.g.style.opacity = 1; boxPrevV.g.style.opacity = 1;
          gSpin.setAttribute("opacity", 0); gBeams.setAttribute("opacity", 0); boxOut.g.style.opacity = 0;
        } else {
          lblStage.textContent = "Step 4 · q 对全长 t 的 K, V 做注意力加权输出";
          boxQ.g.setAttribute("transform", "translate(28, 52)");
          boxK.g.setAttribute("transform", "translate(256, 128)");
          boxV.g.setAttribute("transform", "translate(256, 180)");
          boxPrevK.g.style.opacity = 1; boxPrevV.g.style.opacity = 1;
          gSpin.setAttribute("opacity", 0); gBeams.setAttribute("opacity", 1); boxOut.g.style.opacity = 1;
        }
      };
    }

    function buildPagedSvg() {
      tSvg.innerHTML = "";
      const gT = createSvgEl("g", {}, tSvg);
      const lblStage = createSvgEl("text", { x: 8, y: 18, class: "ts-muted" }, gT);
      createSvgEl("text", { x: 14, y: 40, class: "ts-muted" }, gT).textContent = "Physical HBM Arena (非连续物理显存池)";

      const ARENA_SLOTS = [
        { id: 0, hit: false },
        { id: 2, hit: true, col: "var(--k)" },
        { id: 4, hit: false },
        { id: 7, hit: true, col: "var(--v)" },
        { id: 8, hit: false },
        { id: 9, hit: true, col: "var(--k)" }
      ];
      const slotCenterX = {};
      ARENA_SLOTS.forEach((sl, i) => {
        const ax = 14 + i * 66;
        slotCenterX[sl.id] = ax + 28;
        const col = sl.hit ? sl.col : "var(--rule-heavy)";
        mkBox(gT, ax, 48, 56, 30, sl.hit ? col : "var(--bg-subtle)", sl.hit ? "0.22" : "1", col, "#" + sl.id);
      });

      const gLines = createSvgEl("g", { opacity: 0 }, gT);
      gLines.style.transition = reduce ? "none" : "opacity 0.4s ease";
      createSvgEl("path", { d: `M ${slotCenterX[9]} 78 C ${slotCenterX[9]} 124, 61 124, 61 168`, fill: "none", stroke: "var(--k)", "stroke-width": 1.3, "stroke-dasharray": "4 3" }, gLines);
      createSvgEl("path", { d: `M ${slotCenterX[2]} 78 C ${slotCenterX[2]} 124, 161 124, 161 168`, fill: "none", stroke: "var(--k)", "stroke-width": 1.3, "stroke-dasharray": "4 3" }, gLines);
      createSvgEl("path", { d: `M ${slotCenterX[7]} 78 C ${slotCenterX[7]} 124, 261 124, 261 168`, fill: "none", stroke: "var(--v)", "stroke-width": 1.3, "stroke-dasharray": "4 3" }, gLines);

      // Opaque backing under tblBox so dashed wires pass cleanly behind it
      const tblGroup = createSvgEl("g", { transform: "translate(14, 102)" }, gT);
      tblGroup.style.transition = reduce ? "none" : "opacity 0.4s ease";
      createSvgEl("rect", { width: 204, height: 30, rx: 3, fill: "var(--bg-paper)", stroke: "var(--q)", "stroke-width": 1.4 }, tblGroup);
      createSvgEl("rect", { width: 204, height: 30, rx: 3, fill: "var(--q)", "fill-opacity": "0.10" }, tblGroup);
      createSvgEl("text", { x: 102, y: 19, "text-anchor": "middle", class: "ts-lbl" }, tblGroup).textContent = "tbl[b] = [#9, #2, #7]";

      const blkA = mkBox(gT, 14, 168, 94, 34, "var(--k)", "0.18", "var(--k)", "Blk #9 [16]");
      const blkB = mkBox(gT, 114, 168, 94, 34, "var(--k)", "0.18", "var(--k)", "Blk #2 [16]");
      const blkC = mkBox(gT, 214, 168, 94, 34, "var(--v)", "0.18", "var(--v)", "Blk #7 [len]");
      const qBox = mkBox(gT, 14, 218, 128, 32, "var(--q)", "0.18", "var(--q)", "q_b [H_q, 1, d]");
      const outBox = mkBox(gT, 318, 168, 88, 82, "var(--q)", "0.16", "var(--q)", "SDPA 输出");

      return (idx) => {
        if (idx === 0) {
          lblStage.textContent = "Step 1 · 根据 len_b 换算需要读取 3 个物理块";
          tblGroup.style.opacity = 0.45; blkA.g.style.opacity = 0.2; blkB.g.style.opacity = 0.2; blkC.g.style.opacity = 0.2;
          qBox.g.style.opacity = 0.3; outBox.g.style.opacity = 0; gLines.setAttribute("opacity", 0);
        } else if (idx === 1) {
          lblStage.textContent = "Step 2 · 查询 block_tables[b] 锁定 #9, #2, #7";
          tblGroup.style.opacity = 1; blkA.g.style.opacity = 0.35; blkB.g.style.opacity = 0.35; blkC.g.style.opacity = 0.35;
          qBox.g.style.opacity = 0.4; outBox.g.style.opacity = 0; gLines.setAttribute("opacity", 0.55);
        } else if (idx === 2) {
          lblStage.textContent = "Step 3 · 离散物理块汇集拼出虚拟连续 KV 序列";
          tblGroup.style.opacity = 0.95; blkA.g.style.opacity = 1; blkB.g.style.opacity = 1; blkC.g.style.opacity = 1;
          qBox.g.style.opacity = 0.65; outBox.g.style.opacity = 0; gLines.setAttribute("opacity", 1);
        } else {
          lblStage.textContent = "Step 4 · Q_b 对拼出的 K_seq/V_seq 执行 GQA SDPA";
          tblGroup.style.opacity = 0.85; blkA.g.style.opacity = 1; blkB.g.style.opacity = 1; blkC.g.style.opacity = 1;
          qBox.g.style.opacity = 1; outBox.g.style.opacity = 1; gLines.setAttribute("opacity", 0.5);
        }
      };
    }

    function moveFocusBar(lineIndices) {
      if (!focusBar) return;
      const first = lineEls[lineIndices[0]];
      const last = lineEls[lineIndices[lineIndices.length - 1]];
      if (!first || !last) return;
      const top = first.offsetTop;
      const h = (last.offsetTop + last.offsetHeight) - top;
      focusBar.style.height = h + "px";
      focusBar.style.transform = `translateY(${top}px)`;
      lineEls.forEach((ln, idx) => ln.classList.toggle("dim", lineIndices.indexOf(idx) === -1));
    }

    function setStep(idx) {
      const m = MODES[activeMode];
      curStep = clampNum(idx, 0, m.steps.length - 1);
      const st = m.steps[curStep];
      Array.from(stepBar.querySelectorAll("button")).forEach((b) => b.classList.toggle("on", Number(b.dataset.step) === curStep));
      moveFocusBar(st.lines);
      explain.innerHTML = st.explain;
      if (stageApi) stageApi(curStep);
    }

    function mountMode(modeKey) {
      activeMode = MODES[modeKey] ? modeKey : "decode";
      const m = MODES[activeMode];
      modeBtns.forEach((b) => b.classList.toggle("on", b.dataset.mode === activeMode));
      stepBar.innerHTML = m.steps.map((s, i) => `<button type="button" class="${i === 0 ? "on" : ""}" data-step="${i}">${s.tab}</button>`).join("");
      plate.innerHTML = `<div class="code-focus-bar" data-focus-bar></div>` + m.lines.join("");
      focusBar = plate.querySelector("[data-focus-bar]");
      lineEls = Array.from(plate.querySelectorAll(".code-line"));
      stageApi = activeMode === "decode" ? buildDecodeSvg() : buildPagedSvg();

      Array.from(stepBar.querySelectorAll("button")).forEach((btn) => {
        btn.addEventListener("click", () => {
          autoPlaying = false; clearInterval(autoTimer); playBtn.textContent = "自动演示";
          setStep(Number(btn.dataset.step));
        });
      });
      lineEls.forEach((ln, idx) => {
        ln.addEventListener("click", () => {
          let found = -1;
          m.steps.forEach((s, si) => { if (s.lines.indexOf(idx) !== -1) found = si; });
          if (found !== -1) {
            autoPlaying = false; clearInterval(autoTimer); playBtn.textContent = "自动演示";
            setStep(found);
          }
        });
      });

      const readyP = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
      readyP.then(() => setStep(0));
    }

    modeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        autoPlaying = false; clearInterval(autoTimer); playBtn.textContent = "自动演示";
        mountMode(btn.dataset.mode);
      });
    });

    playBtn.addEventListener("click", () => {
      autoPlaying = !autoPlaying;
      playBtn.textContent = autoPlaying ? "暂停演示" : "自动演示";
      clearInterval(autoTimer);
      if (autoPlaying) {
        autoTimer = setInterval(() => setStep((curStep + 1) % MODES[activeMode].steps.length), 2400);
      }
    });

    mountMode("decode");
    window.addEventListener("resize", () => moveFocusBar(MODES[activeMode].steps[curStep].lines));
  }

  /* Primitive 6: Live 60fps Interpolated KV Cache Budget Calculator */
  function renderKvCalculator(targetEl, config) {
    const mount = resolveMount(targetEl);
    if (!mount) return;
    const reduce = prefersReducedMotion();
    const cfg = Object.assign({
      captionHtml: "<b>图 · GQA 与量化后的显存条形占空比：</b>虚线外框为传统多头注意力（MHA）的等价开销，竖线标示单卡 80 GB 显存边界。"
    }, config || {});

    mount.innerHTML = `
      <figure class="motion-figure calc-fig">
        <div class="motion-ctrl-bar">
          <div class="motion-seg" data-calc-key="model" aria-label="模型规模">
            <button type="button" class="on" data-v="8b">Llama 3 8B</button>
            <button type="button" data-v="70b">Llama 3 70B</button>
          </div>
          <div class="motion-seg" data-calc-key="prec" aria-label="KV 精度">
            <button type="button" class="on" data-v="2">FP16（2 字节）</button>
            <button type="button" data-v="1">FP8（1 字节）</button>
          </div>
        </div>
        <div class="calc-top">
          <div>
            <label class="motion-ctl">
              <span class="motion-ctl-label">序列长度 S</span>
              <input type="range" data-calc-s min="0" max="8" value="4">
              <output data-out-s>8,192</output>
            </label>
            <label class="motion-ctl">
              <span class="motion-ctl-label">并发数 B</span>
              <input type="range" data-calc-b min="1" max="64" value="16">
              <output data-out-b>16</output>
            </label>
          </div>
          <div class="calc-readout">
            <div class="big"><span data-ro-kv>16.0</span><span class="unit">GiB 缓存</span></div>
            <div class="ro-line">每新生成 1 个词 ≈ <b data-ro-tok>128 KiB</b> · <b data-ro-ratio>1.07</b>× 模型权重</div>
            <div class="ro-line" data-ro-ghost></div>
            <div class="ro-line" data-ro-note></div>
          </div>
        </div>
        <svg class="calc-svg" viewBox="0 0 908 104" role="img" aria-label="模型权重、KV 缓存与单卡 H100 显存上限的横向比例条"></svg>
        <figcaption class="motion-caption">${cfg.captionHtml}</figcaption>
      </figure>
    `;

    const svg = mount.querySelector("svg");
    const rollKV = createRollingNumber(mount.querySelector("[data-ro-kv]"), "16.0");
    const outS = mount.querySelector("[data-out-s]");
    const outB = mount.querySelector("[data-out-b]");
    const roTok = mount.querySelector("[data-ro-tok]");
    const roRatio = mount.querySelector("[data-ro-ratio]");
    const roGhost = mount.querySelector("[data-ro-ghost]");
    const roNote = mount.querySelector("[data-ro-note]");

    const GiB = Math.pow(2, 30), H100 = 80e9 / GiB;
    const MODELS = {
      "8b": { L: 32, kv: 8, heads: 32, dh: 128, params: 8.03e9 },
      "70b": { L: 80, kv: 8, heads: 64, dh: 128, params: 70.6e9 }
    };
    const SVALS = [512, 1024, 2048, 4096, 8192, 16384, 32768, 65536, 131072];
    const state = { model: "8b", prec: 2, s: 4, b: 16 };
    const fmtInt = (n) => Math.round(n).toLocaleString("en-US");
    const fmtGiB = (v) => v < 1 ? v.toFixed(2) : v < 100 ? v.toFixed(1) : v.toFixed(0);

    const W = 908, x0 = 2, x1 = 904, barY = 36, barH = 26;
    const ticks = createSvgEl("g", {}, svg);
    const ghost = createSvgEl("rect", { y: barY - 4, height: barH + 8, fill: "none", stroke: "var(--ink-muted)", "stroke-dasharray": "3 3", "stroke-width": 1 }, svg);
    const rW = createSvgEl("rect", { y: barY, height: barH, fill: "var(--rule-heavy)" }, svg);
    const rK = createSvgEl("rect", { y: barY, height: barH, fill: "var(--v)" }, svg);
    const hLine = createSvgEl("line", { y1: 16, y2: barY + barH + 8, stroke: "var(--ink-primary)", "stroke-width": 1, "stroke-dasharray": "2 3" }, svg);
    const hText = createSvgEl("text", { y: 11, "text-anchor": "middle", class: "c-tick" }, svg);
    hText.textContent = "单卡 H100 · 80 GB";
    const lW = createSvgEl("text", { y: barY + barH / 2 + 4, class: "c-label" }, svg);
    const lK = createSvgEl("text", { y: barY + barH / 2 + 4, class: "c-label" }, svg);
    const lGhost = createSvgEl("text", { y: barY + barH / 2 + 4, class: "c-tick", "text-anchor": "end" }, svg);
    const arrow = createSvgEl("text", { y: barY + barH / 2 + 4, "text-anchor": "end", class: "c-tick" }, svg);

    function niceStep(max) {
      const raw = max / 6, p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p;
      return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
    }

    function compute() {
      const m = MODELS[state.model], S = SVALS[state.s], B = state.b, b = state.prec;
      const perTok = 2 * m.L * m.kv * m.dh * b;
      return {
        w: m.params * 2 / GiB,
        kv: perTok * S * B / GiB,
        mha: 2 * m.L * m.heads * m.dh * b * S * B / GiB,
        perTokKiB: perTok / 1024,
        S, B
      };
    }

    let cur = null, anim = null;
    function draw(v) {
      const xs = (g) => x0 + Math.min(g, v.max) / v.max * (x1 - x0);
      ticks.innerHTML = "";
      const st = niceStep(v.max);
      createSvgEl("line", { x1: x0, x2: x1, y1: barY + barH + 8, y2: barY + barH + 8, stroke: "var(--rule-light)" }, ticks);
      for (let t = 0; t <= v.max + 1e-6; t += st) {
        const tx = xs(t);
        createSvgEl("line", { x1: tx, x2: tx, y1: barY + barH + 8, y2: barY + barH + 12, stroke: "var(--rule-heavy)" }, ticks);
        createSvgEl("text", { x: tx, y: barY + barH + 26, "text-anchor": t === 0 ? "start" : "middle", class: "c-tick" }, ticks).textContent = fmtInt(t) + (t === 0 ? " GiB" : "");
      }
      const xW = xs(v.w), xK = xs(v.w + v.kv), xG = xs(v.w + v.mha);
      rW.setAttribute("x", x0); rW.setAttribute("width", Math.max(0, xW - x0));
      rK.setAttribute("x", xW); rK.setAttribute("width", Math.max(0, xK - xW));
      ghost.setAttribute("x", xW); ghost.setAttribute("width", Math.max(0, xG - xW));

      const overflow = v.w + v.mha > v.max;
      arrow.setAttribute("x", x1 - 6);
      arrow.textContent = overflow ? "→" : "";

      const hx = xs(H100);
      hLine.setAttribute("x1", hx); hLine.setAttribute("x2", hx);
      hText.setAttribute("x", clampNum(hx, 52, W - 52));

      lW.setAttribute("x", x0 + 8);
      lW.textContent = "权重 " + fmtGiB(v.w);
      lW.style.display = (xW - x0 > 76) ? "" : "none";

      const inside = (xK - xW) > 74;
      lK.setAttribute("x", inside ? xW + 8 : xK + 8);
      lK.setAttribute("fill", inside ? "#FFFFFF" : "var(--ink-secondary)");
      lK.textContent = "KV " + fmtGiB(v.kv);

      if (!overflow && xG - (inside ? xK : xK + 70) > 105) {
        lGhost.setAttribute("x", xG - 8);
        lGhost.textContent = "无 GQA: " + fmtGiB(v.mha) + " GiB";
        lGhost.style.display = "";
      } else {
        lGhost.style.display = "none";
      }
    }

    function update() {
      const r = compute();
      const need = Math.max(H100 * 1.12, (r.w + r.kv) * 1.12);
      const st = niceStep(need);
      const target = { w: r.w, kv: r.kv, mha: r.mha, max: Math.ceil(need / st) * st };

      outS.textContent = fmtInt(r.S);
      outB.textContent = fmtInt(r.B);
      rollKV.set(fmtGiB(r.kv));
      roTok.textContent = fmtInt(r.perTokKiB) + " KiB";
      roRatio.textContent = (r.kv / r.w).toFixed(2);
      roGhost.innerHTML = `若不用 GQA，需要 <b>${fmtGiB(r.mha)} GiB</b>`;
      const total = r.w + r.kv;
      if (r.w > H100) {
        roNote.className = "ro-line";
        roNote.innerHTML = "权重本身已超过单卡 H100，需要多卡部署";
      } else if (total > H100) {
        roNote.className = "ro-line ro-warn";
        roNote.innerHTML = "权重加缓存超出单卡 H100（74.5 GiB）";
      } else {
        roNote.className = "ro-line";
        roNote.innerHTML = `单卡 H100 还剩 <b>${fmtGiB(H100 - total)} GiB</b>`;
      }

      if (!cur || reduce) { cur = target; draw(cur); return; }
      const from = cur, t0 = performance.now();
      cancelAnimationFrame(anim);
      (function frame(now) {
        const p = Math.min(1, (now - t0) / 380), e = easeOutCubic(p);
        cur = {
          w: from.w + (target.w - from.w) * e, kv: from.kv + (target.kv - from.kv) * e,
          mha: from.mha + (target.mha - from.mha) * e, max: from.max + (target.max - from.max) * e
        };
        draw(cur);
        if (p < 1) anim = requestAnimationFrame(frame);
      })(t0);
    }

    mount.querySelectorAll("[data-calc-key]").forEach((seg) => {
      seg.addEventListener("click", (e) => {
        const btn = e.target.closest("button");
        if (!btn) return;
        seg.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b === btn));
        state[seg.dataset.calcKey] = seg.dataset.calcKey === "prec" ? Number(btn.dataset.v) : btn.dataset.v;
        update();
      });
    });
    mount.querySelector("[data-calc-s]").addEventListener("input", (e) => { state.s = Number(e.target.value); update(); });
    mount.querySelector("[data-calc-b]").addEventListener("input", (e) => { state.b = Number(e.target.value); update(); });
    update();
  }

  /* --------------------------------------------------------------------------
     10. Swiss-Distill v6 Canonical Architecture Diagrams (+ PPT SVG/PNG Export)
         & 2D Multi-Head GQA Dataflow Primitive
     -------------------------------------------------------------------------- */
  function buildStandaloneSvgXml(svgEl) {
    const clone = svgEl.cloneNode(true);
    const vb = clone.getAttribute("viewBox") || "0 0 960 400";
    const parts = vb.trim().split(/\s+/).map(Number);
    const w = parts[2] || 960, h = parts[3] || 400;
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    clone.setAttribute("width", String(w));
    clone.setAttribute("height", String(h));

    const bg = document.createElementNS(SVG_NS, "rect");
    bg.setAttribute("x", "0"); bg.setAttribute("y", "0");
    bg.setAttribute("width", String(w)); bg.setAttribute("height", String(h));
    bg.setAttribute("fill", "#FFFFFF");
    clone.insertBefore(bg, clone.firstChild);

    const style = document.createElementNS(SVG_NS, "style");
    style.textContent = `
      text { font-family: "Plus Jakarta Sans", "Noto Sans SC", "Microsoft YaHei", sans-serif; }
      .arch-mono { font-family: "Roboto Mono", "JetBrains Mono", Consolas, monospace; }
    `;
    clone.insertBefore(style, bg.nextSibling);
    return { xml: '<?xml version="1.0" encoding="UTF-8"?>\n' + new XMLSerializer().serializeToString(clone), w, h };
  }

  function exportSvgForPpt(svgEl, filenameBase, format) {
    if (!svgEl) return null;
    const { xml, w, h } = buildStandaloneSvgXml(svgEl);
    const base = filenameBase || "swiss-arch-diagram";
    if (format === "png") {
      const svgBlob = new Blob([xml], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(svgBlob);
      const img = new Image();
      img.onload = () => {
        const scale = 3;
        const canvas = document.createElement("canvas");
        canvas.width = w * scale;
        canvas.height = h * scale;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((pngBlob) => {
          URL.revokeObjectURL(url);
          if (!pngBlob) return;
          const a = document.createElement("a");
          a.href = URL.createObjectURL(pngBlob);
          a.download = `${base}-300dpi.png`;
          document.body.appendChild(a);
          a.click();
          setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
        }, "image/png");
      };
      img.src = url;
      return xml;
    }
    const blob = new Blob([xml], { type: "image/svg+xml;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${base}.svg`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    return xml;
  }

  function renderCanonicalArchDiagram(targetEl, config) {
    const mount = resolveMount(targetEl);
    if (!mount) return;
    const cfg = Object.assign({
      initialPreset: "decoder"
    }, config || {});

    const ARCH_PRESETS = {
      decoder: {
        title: "Llama / Modern LLM Decoder Block + RoPE + GQA + KV Cache（含注意力矩阵局部放大）",
        viewBox: "0 0 980 418",
        nodes: {
          inp: { name: "Input Hidden State x_t", info: "输入隐状态 [B, 1, D]（Decode 阶段仅输入新词元）或 [B, S, D]（Prefill）。" },
          gqa: { name: "Grouped-Query Self-Attention + RoPE", info: "核心计算层：Q 为 32 头，K/V 压缩为 8 头；对 Q 与 K 施加旋转角 R_m / R_n 后接入 KV Cache。" },
          kv: { name: "KV Cache Bank (Paged Blocks)", info: "历史已算出的 R_n·k 与 v 按页表驻留于 GPU HBM，新步长直接追加 t-1 → t。" },
          inset: { name: "Causal Attention Weight Heatmap Inset", info: "下三角因果掩码归一化热力图：当前词仅关注历史高频词元（高权重深红）与最近邻上下文，未来位置严格屏蔽。" },
          norm1: { name: "Add & RMSNorm (Pre-Norm)", info: "残差短路直连：H₁ = x_t + Attn(RMSNorm(x_t))，保持深层梯度无损回传。" },
          ffn: { name: "SwiGLU Point-wise FFN", info: "FFN(h) = (SiLU(h W_gate) ⊙ h W_up) W_down，承担事实知识检索与通道非线性映射。" },
          head: { name: "RMSNorm + LM Head", info: "末层归一化后投影回词表维度 [B, 1, V] 输出 Softmax 下一词元概率。" }
        },
        draw() {
          return `
            <defs>
              <marker id="arch-arr-k" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M0 1.5 L8.5 5 L0 8.5 z" fill="#232B2E"/>
              </marker>
              <marker id="arch-arr-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M0 1.5 L8.5 5 L0 8.5 z" fill="#3B527A"/>
              </marker>
              <linearGradient id="heat-cb" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0%" stop-color="#3B527A"/>
                <stop offset="50%" stop-color="#F3F2EE"/>
                <stop offset="100%" stop-color="#C85A46"/>
              </linearGradient>
            </defs>

            <!-- Title inside SVG so PPT Export stays self-contained -->
            <text x="20" y="24" font-size="14" font-weight="700" fill="#131E18">LLM Autoregressive Decoder Layer (RoPE · GQA · KV Cache)</text>
            <text x="960" y="24" text-anchor="end" class="arch-mono" font-size="10.5" fill="#6C7A72">Vector Publication Plate · 300 DPI Ready</text>

            <!-- Zone 1: Input Token Stream -->
            <g class="arch-node-hit" data-arch-node="inp">
              <rect class="arch-outline" x="18" y="46" width="136" height="350" rx="8" fill="#F8F9F6" stroke="#8C968F" stroke-width="1.4"/>
              <text x="86" y="68" text-anchor="middle" font-size="12" font-weight="700" fill="#131E18">Input Tokens</text>
              <rect x="32" y="88" width="108" height="34" rx="4" fill="#D5E4C8" stroke="#5A7A4C" stroke-width="1.2"/>
              <text x="86" y="109" text-anchor="middle" font-size="11" font-weight="600" fill="#1D2E18">Prompt t₀</text>
              <rect x="32" y="132" width="108" height="34" rx="4" fill="#D5E4C8" stroke="#5A7A4C" stroke-width="1.2"/>
              <text x="86" y="153" text-anchor="middle" font-size="11" font-weight="600" fill="#1D2E18">Prompt t₁</text>
              <text x="86" y="192" text-anchor="middle" font-size="15" font-weight="700" fill="#6C7A72">⋮</text>
              <rect x="32" y="210" width="108" height="34" rx="4" fill="#C9DCF0" stroke="#3B527A" stroke-width="1.2"/>
              <text x="86" y="231" text-anchor="middle" font-size="11" font-weight="600" fill="#182B49">Cached tₙ₋₁</text>
              <rect x="32" y="256" width="108" height="38" rx="4" fill="#F5D7CE" stroke="#C85A46" stroke-width="1.5"/>
              <text x="86" y="274" text-anchor="middle" font-size="11" font-weight="700" fill="#7B291B">New Token x_t</text>
              <text x="86" y="287" text-anchor="middle" class="arch-mono" font-size="9" fill="#9E3E2D">[B, 1, D]</text>
              <rect x="32" y="316" width="108" height="58" rx="4" fill="#FFFFFF" stroke="#9EA7A2" stroke-dasharray="3 2"/>
              <text x="86" y="338" text-anchor="middle" font-size="10.5" font-weight="600" fill="#3E4B43">RMSNorm</text>
              <text x="86" y="356" text-anchor="middle" class="arch-mono" font-size="9.5" fill="#6C7A72">Pre-Norm Input</text>
            </g>

            <!-- Arrow Input -> Layer -->
            <line x1="154" y1="224" x2="184" y2="224" stroke="#232B2E" stroke-width="1.6" marker-end="url(#arch-arr-k)"/>

            <!-- Zone 2: Decoder Layer Frame -->
            <rect x="188" y="46" width="474" height="350" rx="10" fill="#FBFBF9" stroke="#232B2E" stroke-width="1.5"/>
            <text x="206" y="68" font-size="12" font-weight="700" fill="#131E18">Transformer Decoder Block × L</text>
            <text x="646" y="68" text-anchor="end" class="arch-mono" font-size="10" fill="#6C7A72">L = 32 Layers</text>

            <!-- Sub-block: Multi-Head GQA + RoPE -->
            <g class="arch-node-hit" data-arch-node="gqa">
              <rect class="arch-outline" x="206" y="84" width="438" height="168" rx="7" fill="#E6F0F4" stroke="#4A8FA3" stroke-width="1.35"/>
              <text x="220" y="103" font-size="11.5" font-weight="700" fill="#183A4A">Grouped-Query Self-Attention (H_q=32, H_kv=8) + RoPE</text>

              <!-- Stacked Paper Cards for Heads -->
              <rect x="234" y="114" width="388" height="100" rx="5" fill="#DCE8EE" stroke="#7BA5B6" stroke-width="1"/>
              <rect x="226" y="120" width="388" height="100" rx="5" fill="#FBF1EC" stroke="#C88E7B" stroke-width="1.2"/>

              <!-- Q K V boxes -->
              <rect x="242" y="132" width="34" height="22" rx="3" fill="#FFFFFF" stroke="#2E7D6B" stroke-width="1.2"/>
              <text x="259" y="147" text-anchor="middle" class="arch-mono" font-size="11" font-weight="700" fill="#2E7D6B">Q</text>
              <rect x="242" y="160" width="34" height="22" rx="3" fill="#FFFFFF" stroke="#3B527A" stroke-width="1.2"/>
              <text x="259" y="175" text-anchor="middle" class="arch-mono" font-size="11" font-weight="700" fill="#3B527A">K</text>
              <rect x="242" y="188" width="34" height="22" rx="3" fill="#FFFFFF" stroke="#C85A46" stroke-width="1.2"/>
              <text x="259" y="203" text-anchor="middle" class="arch-mono" font-size="11" font-weight="700" fill="#C85A46">V</text>

              <!-- RoPE pills -->
              <rect x="296" y="132" width="66" height="22" rx="11" fill="#E5F2EE" stroke="#2E7D6B" stroke-width="1.1"/>
              <text x="329" y="147" text-anchor="middle" class="arch-mono" font-size="9.5" font-weight="600" fill="#1F5B4D">× R(m)</text>
              <rect x="296" y="160" width="66" height="22" rx="11" fill="#E9EEF6" stroke="#3B527A" stroke-width="1.1"/>
              <text x="329" y="175" text-anchor="middle" class="arch-mono" font-size="9.5" font-weight="600" fill="#2B3F62">× R(n)</text>
              <text x="329" y="203" text-anchor="middle" font-size="9.5" fill="#6C7A72">(no rot)</text>

              <line x1="276" y1="143" x2="294" y2="143" stroke="#2E7D6B" stroke-width="1.2" marker-end="url(#arch-arr-k)"/>
              <line x1="276" y1="171" x2="294" y2="171" stroke="#3B527A" stroke-width="1.2" marker-end="url(#arch-arr-k)"/>

              <!-- Equation & Compute label inside -->
              <rect x="382" y="132" width="218" height="46" rx="4" fill="#FFFFFF" stroke="#C7B8AE" stroke-width="1"/>
              <text x="491" y="151" text-anchor="middle" font-size="11" font-weight="600" fill="#131E18">Attention(Q, K, V) = softmax(QKᵀ/√d)V</text>
              <text x="491" y="169" text-anchor="middle" class="arch-mono" font-size="9.5" fill="#6C7A72">Scale 1/√d_h + Causal Mask</text>

              <rect x="382" y="186" width="218" height="24" rx="4" fill="#EBF1F6" stroke="#3B527A" stroke-width="1"/>
              <text x="491" y="202" text-anchor="middle" class="arch-mono" font-size="9.8" font-weight="600" fill="#3B527A">KV Cache Append: [t-1] ⊕ [1] → [t]</text>
            </g>

            <!-- Residual Skip 1 -->
            <g class="arch-node-hit" data-arch-node="norm1">
              <path d="M 196 224 L 196 270 L 410 270" fill="none" stroke="#2E7D6B" stroke-width="1.35" stroke-dasharray="4 3" marker-end="url(#arch-arr-k)"/>
              <rect class="arch-outline" x="414" y="256" width="136" height="28" rx="4" fill="#EBF4F1" stroke="#2E7D6B" stroke-width="1.2"/>
              <text x="482" y="274" text-anchor="middle" font-size="10.5" font-weight="600" fill="#1F5B4D">Add &amp; RMSNorm</text>
              <line x1="482" y1="252" x2="482" y2="256" stroke="#232B2E" stroke-width="1.4"/>
            </g>

            <!-- Sub-block: SwiGLU FFN -->
            <g class="arch-node-hit" data-arch-node="ffn">
              <rect class="arch-outline" x="206" y="298" width="438" height="82" rx="7" fill="#F9F4E2" stroke="#BA7B34" stroke-width="1.35"/>
              <text x="220" y="319" font-size="11.5" font-weight="700" fill="#6E4414">SwiGLU Point-wise Feed-Forward Network (FFN)</text>
              <rect x="224" y="330" width="402" height="36" rx="4" fill="#FFFFFF" stroke="#D5C4A1" stroke-width="1"/>
              <text x="425" y="352" text-anchor="middle" class="arch-mono" font-size="11" font-weight="600" fill="#131E18">FFN(h) = ( SiLU(h · W_gate) ⊙ (h · W_up) ) · W_down</text>
            </g>

            <!-- Arrow Layer -> Right Inset & Output Head -->
            <line x1="600" y1="155" x2="688" y2="120" stroke="#3B527A" stroke-width="1.4" stroke-dasharray="4 2" marker-end="url(#arch-arr-blue)"/>
            <line x1="644" y1="340" x2="688" y2="340" stroke="#232B2E" stroke-width="1.6" marker-end="url(#arch-arr-k)"/>

            <!-- Zone 3 Top: Zoomed Attention Weight Heatmap Inset (SciDraw Fig 5 style!) -->
            <g class="arch-node-hit" data-arch-node="inset">
              <rect class="arch-outline" x="692" y="46" width="268" height="222" rx="7" fill="#FFFFFF" stroke="#232B2E" stroke-width="1.4"/>
              <text x="826" y="66" text-anchor="middle" font-size="11" font-weight="700" fill="#131E18">Attention Weight Heatmap Inset</text>
              <!-- 4x4 Causal Heatmap Cells -->
              ${[
                [0.92, 0.04, 0.04, 0.04],
                [0.34, 0.66, 0.04, 0.04],
                [0.14, 0.56, 0.30, 0.04],
                [0.09, 0.44, 0.16, 0.31]
              ].map((row, r) => row.map((v, c) => {
                const isMask = c > r;
                const fill = isMask ? "#EEF1F5" : (v > 0.55 ? "#C85A46" : v > 0.35 ? "#E49A89" : v > 0.2 ? "#F2E2DC" : "#8EAAC8");
                const x = 718 + c * 36, y = 84 + r * 36;
                return `<rect x="${x}" y="${y}" width="34" height="34" rx="2" fill="${fill}" stroke="#FFFFFF" stroke-width="1"/>` +
                  `<text x="${x + 17}" y="${y + 21}" text-anchor="middle" class="arch-mono" font-size="9.5" fill="${v > 0.55 ? "#FFFFFF" : "#3E4B43"}">${isMask ? "0" : v.toFixed(2)}</text>`;
              }).join("")).join("")}
              <!-- Colorbar -->
              <rect x="880" y="84" width="12" height="142" fill="url(#heat-cb)" stroke="#9EA7A2" stroke-width="0.8"/>
              <text x="898" y="94" class="arch-mono" font-size="8.5" fill="#6C7A72">1.0</text>
              <text x="898" y="159" class="arch-mono" font-size="8.5" fill="#6C7A72">0.5</text>
              <text x="898" y="226" class="arch-mono" font-size="8.5" fill="#6C7A72">0.0</text>
              <text x="790" y="248" text-anchor="middle" font-size="9.5" fill="#6C7A72">Key Positions (t₀ → t)</text>
            </g>

            <!-- Zone 3 Bottom: KV Cache Bank + LM Head -->
            <g class="arch-node-hit" data-arch-node="head">
              <rect class="arch-outline" x="692" y="284" width="268" height="112" rx="7" fill="#EBF4F1" stroke="#2E7D6B" stroke-width="1.35"/>
              <text x="826" y="306" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1F5B4D">KV Paged Arena &amp; LM Head</text>
              <rect x="710" y="318" width="232" height="28" rx="4" fill="#FFFFFF" stroke="#85B8AA"/>
              <text x="826" y="336" text-anchor="middle" class="arch-mono" font-size="9.8" fill="#131E18">Paged Block Table → O(1) Alloc</text>
              <rect x="710" y="354" width="232" height="28" rx="4" fill="#2E7D6B"/>
              <text x="826" y="372" text-anchor="middle" font-size="10.5" font-weight="600" fill="#FFFFFF">Softmax(Linear(RMSNorm(h_L)))</text>
            </g>
          `;
        }
      },
      vaswani: {
        title: "Classic Encoder–Decoder Transformer Architecture (Vaswani et al., 2017)",
        viewBox: "0 0 980 418",
        nodes: {
          enc: { name: "N× Encoder Stack", info: "左侧双向编码器堆叠：Multi-Head Self-Attention 无因果掩码，提取整句上下文编码作为 Cross-Attention 的 Key/Value。" },
          dec: { name: "N× Decoder Stack", info: "右侧自回归解码器：底层用 Masked Self-Attention 遮蔽未来词，中层接入 Encoder K/V 做 Cross-Attention。" },
          cross: { name: "Cross-Attention Bridge", info: "Query 来自解码器，Key & Value 来自编码器顶层输出，连接源语言与目标语言序列。" },
          out: { name: "Linear + Softmax Head", info: "将隐向量映射到词表 logits 并输出下一词元概率分布。" }
        },
        draw() {
          return `
            <defs>
              <marker id="v-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M0 1.5 L8.5 5 L0 8.5 z" fill="#232B2E"/>
              </marker>
            </defs>
            <text x="20" y="24" font-size="14" font-weight="700" fill="#131E18">Classic Encoder–Decoder Transformer (Vaswani et al., 2017)</text>
            <text x="960" y="24" text-anchor="end" class="arch-mono" font-size="10.5" fill="#6C7A72">Canonical Slides Ready</text>

            <!-- Encoder Side -->
            <g class="arch-node-hit" data-arch-node="enc">
              <rect class="arch-outline" x="108" y="138" width="276" height="202" rx="10" fill="#F7F8FA" stroke="#232B2E" stroke-width="1.4"/>
              <text x="86" y="244" text-anchor="end" font-size="13" font-weight="700" fill="#3B527A">N×</text>
              <rect x="136" y="156" width="220" height="38" rx="5" fill="#EBF4F1" stroke="#2E7D6B" stroke-width="1.2"/>
              <text x="246" y="179" text-anchor="middle" font-size="11" font-weight="600" fill="#1F5B4D">Add &amp; Norm</text>
              <rect x="136" y="204" width="220" height="40" rx="5" fill="#E6F0F4" stroke="#4A8FA3" stroke-width="1.2"/>
              <text x="246" y="228" text-anchor="middle" font-size="11" font-weight="600" fill="#183A4A">Feed Forward (FFN)</text>
              <rect x="136" y="254" width="220" height="32" rx="5" fill="#EBF4F1" stroke="#2E7D6B" stroke-width="1.2"/>
              <text x="246" y="274" text-anchor="middle" font-size="11" font-weight="600" fill="#1F5B4D">Add &amp; Norm</text>
              <rect x="136" y="294" width="220" height="34" rx="5" fill="#FCEAD7" stroke="#BA7B34" stroke-width="1.3"/>
              <text x="246" y="315" text-anchor="middle" font-size="11" font-weight="700" fill="#6E4414">Multi-Head Attention</text>
              <rect x="156" y="360" width="180" height="34" rx="5" fill="#FBE8E8" stroke="#C85A46" stroke-width="1.2"/>
              <text x="246" y="381" text-anchor="middle" font-size="11" font-weight="600" fill="#7B291B">Input Embed + PosEnc</text>
              <line x1="246" y1="360" x2="246" y2="332" stroke="#232B2E" stroke-width="1.5" marker-end="url(#v-arr)"/>
            </g>

            <!-- Cross Attention Bridge -->
            <g class="arch-node-hit" data-arch-node="cross">
              <path d="M 246 138 L 246 112 L 456 112 L 456 220 L 548 220" fill="none" stroke="#3B527A" stroke-width="1.8" marker-end="url(#v-arr)"/>
              <rect class="arch-outline" x="404" y="96" width="110" height="28" rx="4" fill="#EBF1F6" stroke="#3B527A" stroke-width="1.2"/>
              <text x="459" y="114" text-anchor="middle" class="arch-mono" font-size="10.5" font-weight="700" fill="#3B527A">K, V Memory</text>
            </g>

            <!-- Decoder Side -->
            <g class="arch-node-hit" data-arch-node="dec">
              <rect class="arch-outline" x="530" y="96" width="280" height="248" rx="10" fill="#F7F8FA" stroke="#232B2E" stroke-width="1.4"/>
              <text x="826" y="220" font-size="13" font-weight="700" fill="#C85A46">×N</text>
              <rect x="556" y="112" width="228" height="32" rx="5" fill="#EBF4F1" stroke="#2E7D6B"/>
              <text x="670" y="132" text-anchor="middle" font-size="10.5" font-weight="600" fill="#1F5B4D">Add &amp; Norm</text>
              <rect x="556" y="152" width="228" height="34" rx="5" fill="#E6F0F4" stroke="#4A8FA3"/>
              <text x="670" y="173" text-anchor="middle" font-size="10.5" font-weight="600" fill="#183A4A">Feed Forward</text>
              <rect x="556" y="196" width="228" height="38" rx="5" fill="#FCEAD7" stroke="#BA7B34" stroke-width="1.3"/>
              <text x="670" y="219" text-anchor="middle" font-size="11" font-weight="700" fill="#6E4414">Cross Multi-Head Attention</text>
              <rect x="556" y="244" width="228" height="30" rx="5" fill="#EBF4F1" stroke="#2E7D6B"/>
              <text x="670" y="263" text-anchor="middle" font-size="10.5" font-weight="600" fill="#1F5B4D">Add &amp; Norm</text>
              <rect x="556" y="284" width="228" height="44" rx="5" fill="#FCEAD7" stroke="#C85A46" stroke-width="1.3"/>
              <text x="670" y="310" text-anchor="middle" font-size="11" font-weight="700" fill="#7B291B">Masked Multi-Head Attn</text>
              <rect x="580" y="360" width="180" height="34" rx="5" fill="#FBE8E8" stroke="#C85A46" stroke-width="1.2"/>
              <text x="670" y="381" text-anchor="middle" font-size="11" font-weight="600" fill="#7B291B">Shifted Outputs + PosEnc</text>
              <line x1="670" y1="360" x2="670" y2="332" stroke="#232B2E" stroke-width="1.5" marker-end="url(#v-arr)"/>
            </g>

            <!-- Output Head -->
            <g class="arch-node-hit" data-arch-node="out">
              <rect class="arch-outline" x="584" y="42" width="172" height="36" rx="5" fill="#D5E4C8" stroke="#2E7D6B" stroke-width="1.3"/>
              <text x="670" y="64" text-anchor="middle" font-size="11" font-weight="700" fill="#1D2E18">Linear + Softmax Probs</text>
              <line x1="670" y1="96" x2="670" y2="82" stroke="#232B2E" stroke-width="1.5" marker-end="url(#v-arr)"/>
            </g>
          `;
        }
      },
      cnn: {
        title: "Classic CNN Spatial-to-Channel Pyramid (Conv + Pool + GAP + Classifier)",
        viewBox: "0 0 980 418",
        nodes: {
          stage1: { name: "Stage 1 · Stem Conv (224→112)", info: "高空间分辨率特征图 [224×224×3] 经 7×7 卷积提取边缘与纹理基元。" },
          stage2: { name: "Stage 2–3 · Residual Pyramids", info: "空间步长下采样伴随通道倍增（64 → 128 → 256），逐步扩大感受野。" },
          fc: { name: "Global Avg Pool + Classifier Head", info: "空间全局平均池化消去空间坐标平移依赖，线性投影至类别概率输出。" }
        },
        draw() {
          return `
            <defs>
              <marker id="c-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M0 1.5 L8.5 5 L0 8.5 z" fill="#232B2E"/>
              </marker>
            </defs>
            <text x="20" y="24" font-size="14" font-weight="700" fill="#131E18">CNN Spatial Hierarchy &amp; Tensor Shape Progression</text>
            <text x="960" y="24" text-anchor="end" class="arch-mono" font-size="10.5" fill="#6C7A72">Vector Publication Plate</text>

            <g class="arch-node-hit" data-arch-node="stage1">
              <rect class="arch-outline" x="34" y="94" width="110" height="220" rx="3" fill="#EAECEF" stroke="#5A636E" stroke-width="1.4"/>
              <polygon points="34,94 56,74 166,74 144,94" fill="#F4F6F8" stroke="#5A636E"/>
              <polygon points="144,94 166,74 166,294 144,314" fill="#D5DBE2" stroke="#5A636E"/>
              <text x="98" y="346" text-anchor="middle" font-size="11.5" font-weight="700" fill="#131E18">Input Image</text>
              <text x="98" y="365" text-anchor="middle" class="arch-mono" font-size="10" fill="#6C7A72">224×224×3</text>
            </g>

            <line x1="176" y1="196" x2="220" y2="196" stroke="#232B2E" stroke-width="1.5" marker-end="url(#c-arr)"/>
            <text x="198" y="186" text-anchor="middle" class="arch-mono" font-size="9" fill="#6C7A72">Conv3×3</text>

            <g class="arch-node-hit" data-arch-node="stage2">
              <rect class="arch-outline" x="230" y="122" width="84" height="164" rx="3" fill="#DCE8F2" stroke="#3B527A" stroke-width="1.4"/>
              <polygon points="230,122 256,102 340,102 314,122" fill="#EBF2F8" stroke="#3B527A"/>
              <polygon points="314,122 340,102 340,266 314,286" fill="#C4D7EA" stroke="#3B527A"/>
              <text x="280" y="346" text-anchor="middle" font-size="11.5" font-weight="700" fill="#131E18">Stage 1</text>
              <text x="280" y="365" text-anchor="middle" class="arch-mono" font-size="10" fill="#3B527A">112×112×64</text>

              <line x1="350" y1="196" x2="394" y2="196" stroke="#232B2E" stroke-width="1.5" marker-end="url(#c-arr)"/>

              <rect x="404" y="148" width="66" height="114" rx="3" fill="#FCE5DE" stroke="#C85A46" stroke-width="1.4"/>
              <polygon points="404,148 434,128 500,128 470,148" fill="#FDF0EC" stroke="#C85A46"/>
              <polygon points="470,148 500,128 500,242 470,262" fill="#F2CFC4" stroke="#C85A46"/>
              <text x="450" y="346" text-anchor="middle" font-size="11.5" font-weight="700" fill="#131E18">Stage 2</text>
              <text x="450" y="365" text-anchor="middle" class="arch-mono" font-size="10" fill="#C85A46">56×56×128</text>

              <line x1="510" y1="196" x2="554" y2="196" stroke="#232B2E" stroke-width="1.5" marker-end="url(#c-arr)"/>

              <rect x="564" y="166" width="52" height="78" rx="3" fill="#DDEEE8" stroke="#2E7D6B" stroke-width="1.4"/>
              <polygon points="564,166 598,146 650,146 616,166" fill="#ECF6F2" stroke="#2E7D6B"/>
              <polygon points="616,166 650,146 650,224 616,244" fill="#C5E2D7" stroke="#2E7D6B"/>
              <text x="606" y="346" text-anchor="middle" font-size="11.5" font-weight="700" fill="#131E18">Stage 3</text>
              <text x="606" y="365" text-anchor="middle" class="arch-mono" font-size="10" fill="#2E7D6B">28×28×256</text>
            </g>

            <line x1="660" y1="196" x2="706" y2="196" stroke="#232B2E" stroke-width="1.5" marker-end="url(#c-arr)"/>

            <g class="arch-node-hit" data-arch-node="fc">
              <rect class="arch-outline" x="716" y="112" width="44" height="176" rx="6" fill="#F7F1DC" stroke="#BA7B34" stroke-width="1.4"/>
              <text x="738" y="204" text-anchor="middle" font-size="11" font-weight="700" fill="#6E4414" transform="rotate(-90 738 204)">Global Avg Pool</text>

              <line x1="762" y1="196" x2="806" y2="196" stroke="#232B2E" stroke-width="1.5" marker-end="url(#c-arr)"/>

              <rect x="812" y="140" width="128" height="114" rx="8" fill="#EBF1F6" stroke="#3B527A" stroke-width="1.4"/>
              <text x="876" y="182" text-anchor="middle" font-size="12" font-weight="700" fill="#131E18">FC Linear</text>
              <text x="876" y="204" text-anchor="middle" font-size="11.5" font-weight="600" fill="#3B527A">+ Softmax</text>
              <text x="876" y="226" text-anchor="middle" class="arch-mono" font-size="10" fill="#6C7A72">[B, 1000]</text>
            </g>
          `;
        }
      }
    };

    mount.innerHTML = `
      <figure class="arch-figure">
        <div class="arch-toolbar">
          <div class="motion-seg" data-arch-presets>
            <button type="button" class="on" data-preset="decoder">LLM Decoder + RoPE + KV Heatmap</button>
            <button type="button" data-preset="vaswani">Classic Transformer (2017)</button>
            <button type="button" data-preset="cnn">CNN Feature Pyramid</button>
          </div>
          <div class="arch-actions">
            <button type="button" class="arch-export-btn is-primary" data-export="svg">⬇ 导出矢量 SVG (PPT)</button>
            <button type="button" class="arch-export-btn" data-export="png">⬇ 导出 3× 高清 PNG</button>
          </div>
        </div>
        <div class="arch-svg-wrap">
          <svg data-arch-svg role="img" aria-label="顶刊论文与 PPT 级架构图"></svg>
        </div>
        <div class="arch-inspector">
          <span data-arch-info><strong>点击架构图中任意模块</strong>，查看该部件的张量形状流向与数学语义（导出图始终保持纯白出版级背景）。</span>
          <span class="arch-toast" data-arch-toast></span>
        </div>
      </figure>
    `;

    const svg = mount.querySelector("[data-arch-svg]");
    const infoEl = mount.querySelector("[data-arch-info]");
    const toastEl = mount.querySelector("[data-arch-toast]");
    const presetBtns = Array.from(mount.querySelectorAll("[data-arch-presets] button"));
    let activePreset = cfg.initialPreset;

    function drawPreset(key) {
      activePreset = ARCH_PRESETS[key] ? key : "decoder";
      const p = ARCH_PRESETS[activePreset];
      presetBtns.forEach((b) => b.classList.toggle("on", b.dataset.preset === activePreset));
      svg.setAttribute("viewBox", p.viewBox);
      svg.innerHTML = p.draw();
      infoEl.innerHTML = `<strong>${p.title}：</strong>点击任意子模块框查看详情。`;
      svg.querySelectorAll("[data-arch-node]").forEach((g) => {
        g.addEventListener("click", () => {
          svg.querySelectorAll("[data-arch-node].is-selected").forEach((n) => n.classList.remove("is-selected"));
          g.classList.add("is-selected");
          const meta = p.nodes[g.dataset.archNode];
          if (meta) infoEl.innerHTML = `<strong>${meta.name}：</strong>${meta.info}`;
        });
      });
    }

    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => drawPreset(btn.dataset.preset));
    });

    mount.querySelectorAll("[data-export]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const fmt = btn.dataset.export;
        exportSvgForPpt(svg, `swiss-v6-${activePreset}-arch`, fmt);
        toastEl.textContent = fmt === "svg" ? "✓ 已导出可编辑矢量 SVG（直接拖入 PPT）" : "✓ 已渲染并导出 3× 300-DPI 高清 PNG";
        setTimeout(() => { toastEl.textContent = ""; }, 3500);
      });
    });

    drawPreset(activePreset);
  }

  /* 2D Animated Multi-Head GQA Split & KV Compression Flow (Replaces Gimmicky 3D Cuboids) */
  function renderMultiHead2DFlow(targetEl, config) {
    const mount = resolveMount(targetEl);
    if (!mount) return;
    const reduce = prefersReducedMotion();
    const cfg = Object.assign({
      captionHtml: "<b>图 · 为什么二维张量分头更应该用 2D 动效表示：</b>在 2D 平面中，Query 头如何按分组共享同一组 Key/Value 头的扇出广播关系、以及带宽压缩倍率一目了然，无需使用 3D 立方体炫技。"
    }, config || {});

    mount.innerHTML = `
      <figure class="gqa-flow-fig">
        <div class="motion-ctrl-bar">
          <div class="motion-seg" data-gqa-presets>
            <button type="button" data-hq="16" data-hkv="16">MHA 1:1 (16Q / 16KV)</button>
            <button type="button" class="on" data-hq="16" data-hkv="4">GQA 4:1 (16Q / 4KV)</button>
            <button type="button" data-hq="16" data-hkv="1">MQA 16:1 (16Q / 1KV)</button>
          </div>
          <div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap;">
            <label class="motion-ctl" style="min-width:210px;grid-template-columns:6.8em 1fr auto;">
              <span class="motion-ctl-label">KV 头数 H_kv</span>
              <input type="range" data-gqa-kv min="0" max="4" step="1" value="2">
              <output data-gqa-kv-out>4</output>
            </label>
          </div>
        </div>
        <svg class="gqa-svg" viewBox="0 0 920 278" role="img" aria-label="2D 动画展示 MHA 到 GQA / MQA 的多头分组广播流"></svg>
        <div class="gqa-readout-strip">
          <div>
            <span>KV Cache 显存与搬运压缩比：</span>
            <span class="gqa-ratio-big" data-gqa-ratio>4.0×</span>
          </div>
          <div>
            <span>每组 <b>1</b> 个 KV Head 服务 <b data-gqa-grp>4</b> 个 Query Head · 节省 HBM 带宽 <b data-gqa-save>75%</b></span>
          </div>
        </div>
        <figcaption class="motion-caption">${cfg.captionHtml}</figcaption>
      </figure>
    `;

    const svg = mount.querySelector("svg");
    const rollRatio = createRollingNumber(mount.querySelector("[data-gqa-ratio]"), "4.0×");
    const kvOut = mount.querySelector("[data-gqa-kv-out]");
    const grpEl = mount.querySelector("[data-gqa-grp]");
    const saveEl = mount.querySelector("[data-gqa-save]");
    const kvSlider = mount.querySelector("[data-gqa-kv]");
    const presetBtns = Array.from(mount.querySelectorAll("[data-gqa-presets] button"));

    const KV_OPTS = [1, 2, 4, 8, 16];
    let Hq = 16, Hkv = 4;
    let packets = [];
    let visible = true;

    function rebuild() {
      svg.innerHTML = "";
      packets = [];
      const gSize = Hq / Hkv;
      const ratio = Hq / Hkv;
      rollRatio.set(ratio.toFixed(1) + "×");
      kvOut.textContent = Hkv;
      grpEl.textContent = gSize;
      saveEl.textContent = Math.round((1 - 1 / ratio) * 100) + "%";

      presetBtns.forEach((b) => {
        b.classList.toggle("on", Number(b.dataset.hkv) === Hkv);
      });

      const GROUP_COLORS = ["var(--k)", "var(--q)", "var(--v)", "var(--npg-ochre)"];
      const gWires = createSvgEl("g", {}, svg);
      const gPkts = createSvgEl("g", {}, svg);
      const gBoxes = createSvgEl("g", {}, svg);

      // Column headers
      createSvgEl("text", { x: 46, y: 18, "text-anchor": "middle", class: "pg-sub" }, gBoxes).textContent = "输入 x_t";
      createSvgEl("text", { x: 256, y: 18, "text-anchor": "middle", class: "pg-sub" }, gBoxes).textContent = `KV 投影头 (H_kv = ${Hkv})`;
      createSvgEl("text", { x: 560, y: 18, "text-anchor": "middle", class: "pg-sub" }, gBoxes).textContent = `Query 分组头 (H_q = ${Hq}, ${gSize}Q 共享 1KV)`;
      createSvgEl("text", { x: 860, y: 18, "text-anchor": "middle", class: "pg-sub" }, gBoxes).textContent = "输出 O";

      // Input X block
      createSvgEl("rect", { x: 10, y: 84, width: 72, height: 112, rx: 5, fill: "var(--bg-subtle)", stroke: "var(--ink-primary)", "stroke-width": 1.3 }, gBoxes);
      createSvgEl("text", { x: 46, y: 138, "text-anchor": "middle", class: "ts-lbl" }, gBoxes).textContent = "X_t";
      createSvgEl("text", { x: 46, y: 156, "text-anchor": "middle", class: "pg-sub" }, gBoxes).textContent = "[B,1,D]";

      // Output O block
      createSvgEl("rect", { x: 824, y: 84, width: 72, height: 112, rx: 5, fill: "var(--q)", "fill-opacity": "0.14", stroke: "var(--q)", "stroke-width": 1.4 }, gBoxes);
      createSvgEl("text", { x: 860, y: 138, "text-anchor": "middle", class: "ts-lbl" }, gBoxes).textContent = "Out";
      createSvgEl("text", { x: 860, y: 156, "text-anchor": "middle", class: "pg-sub" }, gBoxes).textContent = "W_O·Concat";

      // Draw Hkv blocks cleanly distributed vertically
      const yTop = 34, yBot = 258, span = yBot - yTop;
      const kvCoords = [];
      for (let g = 0; g < Hkv; g++) {
        const yCenter = yTop + (g + 0.5) * (span / Hkv);
        const hBox = Math.min(34, Math.max(11, span / Hkv - 4));
        const col = GROUP_COLORS[g % GROUP_COLORS.length];
        createSvgEl("rect", {
          x: 204, y: yCenter - hBox / 2, width: 104, height: hBox, rx: 3,
          fill: col, "fill-opacity": "0.18", stroke: col, "stroke-width": 1.25
        }, gBoxes);
        if (Hkv <= 8) {
          createSvgEl("text", { x: 256, y: yCenter + 4, "text-anchor": "middle", class: "pg-block-label" }, gBoxes).textContent = `KV_${g}`;
        }
        kvCoords.push({ y: yCenter, col });

        // Input -> KV wire
        const dIn = `M 82 140 C 142 140, 152 ${yCenter.toFixed(1)}, 204 ${yCenter.toFixed(1)}`;
        const wIn = createSvgEl("path", { d: dIn, fill: "none", stroke: col, "stroke-width": Hkv <= 4 ? 1.5 : 1.0, opacity: 0.45 }, gWires);
        if (!reduce && (Hkv <= 8 || g % 2 === 0)) {
          const dt = createSvgEl("circle", { r: 2.5, fill: col }, gPkts);
          packets.push({ path: wIn, len: wIn.getTotalLength(), phase: (g * 0.21) % 1, speed: 0.55, dot: dt });
        }
      }

      // Draw 16 Query heads distributed & broadcast from parent KV group!
      for (let q = 0; q < Hq; q++) {
        const gIdx = Math.floor(q / gSize);
        const kv = kvCoords[gIdx];
        const yQ = yTop + (q + 0.5) * (span / Hq);
        const hQ = 10.5;
        createSvgEl("rect", {
          x: 516, y: yQ - hQ / 2, width: 88, height: hQ, rx: 2,
          fill: kv.col, "fill-opacity": "0.22", stroke: kv.col, "stroke-width": 1
        }, gBoxes);

        // KV -> Query broadcast fan-out wire
        const dFan = `M 308 ${kv.y.toFixed(1)} C 402 ${kv.y.toFixed(1)}, 426 ${yQ.toFixed(1)}, 516 ${yQ.toFixed(1)}`;
        const wFan = createSvgEl("path", { d: dFan, fill: "none", stroke: kv.col, "stroke-width": 1.1, opacity: 0.52 }, gWires);
        // Query -> Output wire
        const dOut = `M 604 ${yQ.toFixed(1)} C 708 ${yQ.toFixed(1)}, 730 140, 824 140`;
        createSvgEl("path", { d: dOut, fill: "none", stroke: kv.col, "stroke-width": 0.9, opacity: 0.28 }, gWires);

        if (!reduce && q % Math.max(1, Math.floor(gSize / 2)) === 0) {
          const dt2 = createSvgEl("circle", { r: 2.4, fill: kv.col }, gPkts);
          packets.push({ path: wFan, len: wFan.getTotalLength(), phase: (q * 0.14) % 1, speed: 0.62, dot: dt2 });
        }
      }
    }

    let lastG = performance.now();
    function tickGqa(now) {
      const dt = Math.min(0.05, (now - lastG) / 1000);
      lastG = now;
      if (visible && !reduce && packets.length) {
        for (let i = 0; i < packets.length; i++) {
          const p = packets[i];
          p.phase = (p.phase + dt * p.speed) % 1;
          const pt = p.path.getPointAtLength(p.phase * p.len);
          p.dot.setAttribute("cx", pt.x.toFixed(1));
          p.dot.setAttribute("cy", pt.y.toFixed(1));
        }
      }
      requestAnimationFrame(tickGqa);
    }
    if (!reduce) requestAnimationFrame(tickGqa);
    if (window.IntersectionObserver) {
      new IntersectionObserver((es) => { visible = es[0].isIntersecting; }, { threshold: 0.1 }).observe(svg);
    }

    kvSlider.addEventListener("input", () => {
      Hkv = KV_OPTS[Number(kvSlider.value)];
      rebuild();
    });
    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        Hkv = Number(btn.dataset.hkv);
        kvSlider.value = String(KV_OPTS.indexOf(Hkv));
        rebuild();
      });
    });

    rebuild();
  }

  window.SwissPedagogy = {
    NPG,
    THEMES,
    MODULES,
    getTheme,
    setTheme,
    getTexture,
    setTexture,
    initTheme,
    loadProgress,
    saveProgress,
    renderTopbar,
    renderMath,
    renderFormulaWalkthrough,
    highlightPython,
    highlightAllCodeBlocks,
    initQuizzes,
    renderNumericMatrix,
    createThreeStage,
    createWireBox,
    createTextSprite,
    initAnnotations,
    renderSciLineChart,
    renderSciBarChart,
    renderSciScatterChart,
    renderTextbookDiagram,
    fmtBytes,
    fmtFlops,
    initProgressBar,
    initCitations,
    initGlossary,
    createRollingNumber,
    initRoughMarks,
    renderFlowArcStage,
    renderInteractiveMathPlane,
    renderScrollyMatrix,
    renderBezierMapper,
    renderCodeTensorWalkthrough,
    renderKvCalculator,
    exportSvgForPpt,
    renderCanonicalArchDiagram,
    renderMultiHead2DFlow
  };
})();
