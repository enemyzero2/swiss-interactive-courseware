"""Automated static & anti-regression verifier for Swiss-Distill v7.0 Courseware."""
import pathlib
import re
import subprocess
import sys
import tempfile

RIGOR_PATTERN = re.compile(
    r"泄漏定理|回声定理|THEOREM\s+\d|必背|MUST-MEMORIZE|寻址双射|物理铁律|Roofline\s*定律"
)
CDN_PATTERN = re.compile(
    r"(https?://(?:fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com)[^\s\"'>]+)"
)
MODULE_SCRIPT_PATTERN = re.compile(r"<script[^>]*\btype\s*=\s*[\"']module[\"']", re.IGNORECASE)
ASSET_REF_PATTERN = re.compile(r'(?:href|src)\s*=\s*["\'](assets/[^"\'#?]+)', re.IGNORECASE)


def check_shared_assets(root_dir: pathlib.Path) -> list[str]:
    issues = []
    for js_name in ("pedagogy-engine.js", "living-arch-engine.js"):
        engine_js = root_dir / "assets" / js_name
        if engine_js.exists():
            res = subprocess.run(["node", "--check", str(engine_js)], capture_output=True, text=True)
            if res.returncode != 0:
                issues.append(f"assets/{js_name} syntax error: {res.stderr.strip()}")
    css_file = root_dir / "assets" / "swiss-system.css"
    if css_file.exists():
        css_txt = css_file.read_text(encoding="utf-8")
        m = re.search(r"\.code-line\s*\{([^}]*)\}", css_txt)
        if m and re.search(r"display\s*:\s*flex\b", m.group(1), re.IGNORECASE):
            issues.append("CSS regression in assets/swiss-system.css: .code-line must NOT use display: flex (collapses syntax whitespace)")
    return issues


def check_rough_nowrap(txt: str, js: str) -> list[str]:
    missing_nowrap = []
    for m in re.finditer(r'target\s*:\s*["\']#([^"\']+)["\'][^}]*type\s*:\s*["\'](circle|box)["\']', js, re.DOTALL):
        tid = m.group(1)
        el_re = re.compile(rf'<[^>]*id\s*=\s*["\']{re.escape(tid)}["\'][^>]*>')
        el_match = el_re.search(txt)
        if el_match and "rn-nowrap" not in el_match.group(0):
            missing_nowrap.append(tid)
    return missing_nowrap


def collect_course_js(root_dir: pathlib.Path, txt: str) -> str:
    parts = re.findall(r"<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)</script>", txt, re.IGNORECASE)
    for src in re.findall(r'<script[^>]*\bsrc\s*=\s*["\'](assets/[^"\'#?]+)["\']', txt, re.IGNORECASE):
        norm = src.replace("\\", "/")
        if norm.startswith("assets/vendor/") or norm == "assets/pedagogy-engine.js":
            continue
        js_path = root_dir / src
        if js_path.exists():
            parts.append(js_path.read_text(encoding="utf-8"))
    return "\n".join(parts)


def check_glossary(no_script: str, all_js: str) -> tuple[int, list[str], bool]:
    gloss_tags = re.findall(r'<[^>]*class\s*=\s*["\'][^"\']*\bterm-gloss\b[^"\']*["\'][^>]*>', no_script, re.IGNORECASE)
    needed_terms = []
    seen = set()
    for tag in gloss_tags:
        if re.search(r'\bdata-plain\s*=\s*["\'][^"\']+["\']', tag, re.IGNORECASE):
            continue
        m = re.search(r'\bdata-term\s*=\s*["\']([^"\']+)["\']', tag, re.IGNORECASE)
        if m:
            key = m.group(1)
            if key not in seen:
                seen.add(key)
                needed_terms.append(key)

    missing_terms = []
    for key in needed_terms:
        key_pat = rf'(?:["\']{re.escape(key)}["\']|\b{re.escape(key)})\s*:'
        if not re.search(key_pat, all_js):
            missing_terms.append(key)

    missing_init = bool(needed_terms) and ("initGlossary(" not in all_js)
    return len(gloss_tags), missing_terms, missing_init


def verify_dir(root_dir: pathlib.Path) -> int:
    html_files = sorted(root_dir.glob("*.html"))
    if not html_files:
        print(f"No HTML files found in {root_dir}")
        return 1

    failed = False
    shared_issues = check_shared_assets(root_dir)
    for issue in shared_issues:
        print(f"[FAIL] {issue}")
        failed = True

    for p in html_files:
        txt = p.read_text(encoding="utf-8")
        scripts = re.findall(r"<script>([\s\S]*?)</script>", txt)
        if not scripts:
            print(f"[FAIL] {p.name}: no inline script found")
            failed = True
            continue
        js = scripts[-1]

        with tempfile.NamedTemporaryFile("w", suffix=".js", delete=False, encoding="utf-8") as tf:
            tf.write(js)
            tname = tf.name
        res = subprocess.run(["node", "--check", tname], capture_output=True, text=True)
        pathlib.Path(tname).unlink(missing_ok=True)

        ids = set(re.findall(r'id="([^"]+)"', txt))
        refs = set(re.findall(r'getElementById\("([^"]+)"\)', js))
        missing_ids = sorted(refs - ids - {"swiss-topbar-mount", "global-quiz-pill", "global-anno-toggle"})

        no_script = re.sub(r"<script[\s\S]*?</script>", "", txt)
        all_js = collect_course_js(root_dir, txt)
        hl_texts = re.findall(r'highlightText:\s*"([^"]+)"', all_js)
        eq_matches = re.findall(r'headerMatch:\s*"([^"]+)"', all_js)
        missing_hl = [h for h in hl_texts if h not in no_script]
        missing_eq = [e for e in eq_matches if e not in no_script]
        rigor_hits = RIGOR_PATTERN.findall(no_script)

        cdn_hits = CDN_PATTERN.findall(txt)
        esm_hits = MODULE_SCRIPT_PATTERN.findall(txt)
        asset_refs = sorted(set(ASSET_REF_PATTERN.findall(txt)))
        missing_assets = [a for a in asset_refs if not (root_dir / a).exists()]
        missing_nowrap = check_rough_nowrap(no_script, all_js)
        gloss_total, missing_gloss, missing_init_gloss = check_glossary(no_script, all_js)

        anno_types = re.findall(r'\btype\s*:\s*["\'](plain|why|derive|example|link|pitfall)["\']', all_js)
        plain_count = sum(1 for t in anno_types if t == "plain")
        plain_ratio = (plain_count / len(anno_types)) if anno_types else 1.0

        page_fail = (
            (res.returncode != 0)
            or bool(missing_ids)
            or bool(missing_hl)
            or bool(missing_eq)
            or bool(cdn_hits)
            or bool(esm_hits)
            or bool(missing_assets)
            or bool(missing_nowrap)
            or bool(missing_gloss)
            or missing_init_gloss
        )
        status = "PASS" if (not page_fail and not rigor_hits) else ("WARN" if not page_fail else "FAIL")
        print(
            f"[{status}] {p.name:28s} | JS={res.returncode==0} | miss_id={len(missing_ids)} "
            f"| hl={len(hl_texts)}(miss={len(missing_hl)}) | eq={len(eq_matches)}(miss={len(missing_eq)}) "
            f"| gloss={gloss_total}(miss={len(missing_gloss)}) | assets_miss={len(missing_assets)} "
            f"| cdn={len(cdn_hits)} | esm={len(esm_hits)} | rn_nowrap_miss={len(missing_nowrap)} | rigor={len(rigor_hits)}"
        )
        if res.returncode != 0:
            print("  JS_ERR:", res.stderr.strip())
        if missing_ids:
            print("  MISSING_IDS:", missing_ids)
        if missing_hl:
            print("  MISSING_HL:", missing_hl)
        if missing_eq:
            print("  MISSING_EQ:", missing_eq)
        if missing_gloss:
            print("  MISSING_GLOSS (data-term missing in JS glossary dict):", missing_gloss)
        if missing_init_gloss:
            print("  MISSING_INIT_GLOSSARY: .term-gloss[data-term] used without calling initGlossary(...)")
        if missing_assets:
            print("  MISSING_ASSETS:", missing_assets)
        if cdn_hits:
            print("  CDN_REFS (must be offline bundled):", cdn_hits)
        if esm_hits:
            print("  MODULE_SCRIPTS (breaks file://):", esm_hits)
        if missing_nowrap:
            print("  RN_MISSING_NOWRAP (wrap circle/box span in .rn-nowrap):", missing_nowrap)
        if rigor_hits:
            print("  RIGOR_FLAGS (audit against references/academic-rigor-checklist.md):", rigor_hits)
        if len(anno_types) >= 8 and plain_ratio < 0.20:
            print(
                f"  [INFO] plain ('说人话') annotations = {plain_count}/{len(anno_types)} "
                f"({plain_ratio:.0%}); v6.6 recommends >= 25% for cross-background accessibility."
            )

        if page_fail or rigor_hits:
            failed = True

    return 1 if failed else 0


if __name__ == "__main__":
    target = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else pathlib.Path.cwd()
    sys.exit(verify_dir(target))
