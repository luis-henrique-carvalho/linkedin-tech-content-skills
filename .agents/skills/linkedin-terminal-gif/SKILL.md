---
name: linkedin-terminal-gif
description: >-
  Design, validate, and render 800x1000 animated LinkedIn architecture GIFs
  in the project's Obsidian Ember/Amber (#f97316 / #f59e0b) visual identity using diagram-design
  orthogonal geometry, 25 fps cubic-eased SVG animation, and mobile 390px verification.
  Use whenever creating or revising an animated infographic HTML/GIF in this repo.
---

# LinkedIn Obsidian Ember/Amber GIF Production

## 1. Visual Tokens (Obsidian Ember/Amber Standard — Open Canvas, Semantic Contrast)
- Outer canvas: `#0b0c0f` (`var(--term-bg-outer)`) | Open main surface: `#12141a` (`var(--term-bg)`) — **omit the macOS window chrome (`*.arch` + 3 dots)** on new infographics so the header stays compact (`<= 15%` height / `y <= 150px`), diagram area is **`>= 60%`**, and box nesting never exceeds **`1–2` levels**.
- Pane / node surface: `#161922` / `#1b1f2a` | Borders: `#252a36` / `#323949`
- Primary ink: `#f8fafc` | Muted ink: `#94a3b8` | Inactive rails: `#64748b`
- **Brand & Semantic Accents:** Ember `#f97316` (`var(--term-ember)`) + Amber `#f59e0b` (`var(--term-accent)`) with warm dark tints `#1a1516` / `#1e1615` / `#191612`. For **Error/Blocked vs. OK/Healthy** comparisons, **never** rely on Ember vs. Amber alone: pair `--term-ok` (`#22c55e`) or crisp neutral `#f8fafc` against `--term-ember`/`--term-danger` (`#f97316`/`#ef4444`) plus an unmistakable physical shape difference.
- **Typography:** `Geist` (`400–800`) for headings/nodes + `Geist Mono` (`500–700`) for short tags/badges only (**`<= 35%`** of `<text>` elements in the SVG).
- **Mobile 390px Floor:** tags `>= 14px`, node/flow labels `>= 15.5–18px`, block titles `22–25px`, headline `36–40px`, **`<= 10` words per `<text>`**, **`<= 120` visible SVG tokens** (target `<= 95`).

## 2. Seven Approved Layout Families (Pick 1 per Post)
Every service stays **visually isolated** with an unmistakable **`Origem → o que faz → Destino`** flow:
- **T1 — 3 Colunas Verticais:** side-by-side comparison of 3 services + bottom synthesis bar.
- **T2 — Painéis Horizontais:** 3 distinct left-to-right flows + bottom statusline.
- **T3 — Split 2+1 + Ponte Viva:** 2 top panes joined by a live bridge (`A → B`) + 1 full-width bottom pane.
- **T7 — Canvas Aberto (`01/02/03`):** zero nested boxes; hairline dividers only for maximum mobile breathing room.
- **T8 — Coluna de Serviço + Raia com Abas:** left identity column + right pure flow lane + synced top tabs.
- **T9 — Escala `1→1 · 1→N · N→N`:** bold cardinality badge anchoring each isolated flow.
- **T10 — Mapa / Grade por Camadas (`2×2`, `2×3`, `2×4`):** numbered architectural layers (`01`, `02`...) with 2–3 guide words, real icons, 1 short human phrase (`3–5` words, `Verbo + Objeto`) per card, and a **distinct mechanical micro-diagram + custom animation** inside each card showing how that concept actually works (never generic cloned `[chip] ──•──> [chip]` bars).

## 3. Mechanical Micro-Diagram Vocabulary (Zero Generic Clones)
Every card/panel in `T10` or multi-block GIFs must depict **the real mechanism of its topic** using a distinct physical silhouette and matching motion (cover all text — every card must still look different):
- **Converge / Filter (`N → 1`):** multiple noisy/generic inputs merge through a central lens/role block into 1 focused output (e.g., Persona, Load Balancer, Aggregation).
- **Reference / Mirror (`2 fixed → 3rd copies`):** 2 stable reference pairs anchor a 3rd live row that lights up in the exact same shape (e.g., Few-Shot, Cache Hit, Schema Reuse).
- **Mold / Slots (`free lines → { fields }`):** irregular loose lines enter a structured frame and fill aligned slots sequentially (e.g., Template, Parser, Serialization).
- **Split & Merge (`1 → N → 1`):** 1 heavy block branches orthogonally into `N` simultaneous sub-steps and converges into the result (e.g., Decomposition, Fan-out/Fan-in, MapReduce).
- **Strict Chain (`1 → 2 → 3 → ✓`):** ordered nodes light up strictly one after another before unlocking the final output (e.g., Chain-of-Thought, Pipeline, Middleware).
- **Refinement Loop (`v1 → ↻ → v2`):** draft enters a central review node, travels an orthogonal feedback loop, then exits upgraded (e.g., Critique, Retry/Backoff, CI/CD).
- **Safe Split (`shield → OK vs. Fallback`):** alternating waves route valid items to `--term-ok` and uncertain/invalid items to a safe fallback (e.g., Guardrail, Circuit Breaker).
- **Hard Wall (`open lane vs. blocked ×`):** in-scope items pass cleanly to `--term-ok`; out-of-scope items collide with a solid `--term-danger` wall + `×` (e.g., Boundary, Rate Limit, WAF).

## 4. Hard Anti-Patterns (Never Ship)
- Never substitute a static AI raster image (`baoyu-infographic`) when the deliverable is an animated GIF.
- Never use macOS titlebars or fake filenames/jargon (`*.arch · state machine`, `json-rpc 2.0`), Dracula purple/neon glows, curved spaghetti Bezier lines, or giant circular ripples over text/boxes.
- Never leak wire-format/RPC internals (`JSON-RPC 2.0`, `Stdio`, `Streamable HTTP`, `tools/call`, `resources/read`, `prompts/get`, `URI`, `JSON Schema`) into the SVG unless the post is specifically about that wire detail.
- Never use Ember (`#f97316`) vs. Amber (`#f59e0b`) as the sole contrast for Error vs. OK / Before vs. After, never clone identical 3-node panels at the exact same coordinates across strips, and never repeat the same text 3× per panel (header + pill + footer).
- Never replace direct flows with abstract decision questions (`T4`), mix services into one tangled cross-graph (`T5`), or duplicate a table + mini-flows on the same screen (`T6`).
- Never clone the same generic `[chip] ──•──> [chip]` pill-and-dot bar across cards in a grid — each concept must have a mechanism-specific micro-diagram and motion.
- Never put `->` or `>` inside HTML comments (`<!-- ... -->`): the SVG token linter strips `<[^>]+>`, so `->` inside comments leaks comment words into `visibleWords` and falsely trips the density gate.
- Never use em-dashes (`—`) or volatile prices (`$`/`R$`).

## 5. Fluid Animation Contract (`window.renderAt(t)`)
- Reference [terminal-theme.css](../../../templates/terminal-theme.css) and [editorial-kit.js](../../../templates/editorial-kit.js) (`<g id="editorial-footer" data-theme="terminal" data-tag="...">`).
- Render at **25 fps × 4.8s = 120 frames** (exact `40 ms` / `4cs` GIF frame delay = zero stutter, divisible by 2, 3, and 4 waves).
- Use `EditorialKit.easeInOutCubic` on packet travel along exact `<path>` rails (`EditorialKit.placeOnPath` / `getPointAtLength`) with smooth endpoint fade (`Math.min(1, rawU * 7, (1 - rawU) * 7)`).
- Convey real behavior through motion: continuous `<clipPath>` conveyor blocks for queues/buffers, synchronized simultaneous burst for fan-out, and sequential per-rule waves for event buses/routers.

## 6. Mandatory Verification Pipeline
1. Geometry gate: `python3 ~/.gemini/config/skills/diagram-design/scripts/verify_geometry.py <html_path>` (or `~/.agents/skills/diagram-design/scripts/verify_geometry.py`) → **must report `0 finding(s)`**.
2. Editorial & legibility gate: `node src/cli.mjs lint <html_path> --strict`.
3. Render GIF + temp previews: `node src/cli.mjs render <html_path>` (25 fps, 4.8s, scale 2).
4. Visually inspect BOTH `*-preview.png` and `*-mobile-390.png` in `$TMPDIR` (via `read_file`) and pass the **3-Second Comprehension Test** without zooming:
   - **Pain/Utility (1s):** does a junior/mid dev immediately grasp what real problem this solves?
   - **Semantic Contrast (1s):** can you tell good vs. bad / before vs. after apart just by squinting?
   - **Zero-Glossary (1s):** are all terms translated into plain Portuguese or concrete examples?
   - **Unique Mechanical Silhouette & Breathing Room:** if you cover all text with your hand, can you still tell every card apart by its diagram shape and animation pattern, with `>= 60%` usable diagram area?
