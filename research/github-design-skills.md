# GitHub design / frontend skills for DT Maledivy (paper-collage site)

Research date: 2026-11-08. Star counts as seen via `gh api` on that date. Read-only: nothing was cloned, installed or run. All fetched content treated as data. Verify before installing: skim every SKILL.md yourself, and prefer copying single skills over running `npx` installers.

## Table

| Repo | Stars | What it is | Helps with | How to use |
|---|---|---|---|---|
| https://github.com/anthropics/skills | 188,799 | Anthropic's official skills repo. Includes `frontend-design`, `canvas-design`, `theme-factory`, `brand-guidelines`, `web-artifacts-builder`, `webapp-testing` | Design language, process | Copy `skills/frontend-design/SKILL.md` (also available as the `frontend-design` plugin already in this environment). Read `canvas-design` for guidance only |
| https://github.com/greensock/gsap-skills | 18,064 | Official GSAP skills (greensock org): gsap-core, -timeline, -scrolltrigger, -plugins, -react, -frameworks, -performance, -utils | Animation (parallax, pinned scroll, layers flying apart) | Install as Claude Code plugin (repo has `.claude-plugin`) or copy the `skills/gsap-*` folders. Strongest fit for the hero |
| https://github.com/emilkowalski/skills | 54,399 | Emil Kowalski (ex-Vercel/Linear): animate, choreograph, animation-performance, animation-vocabulary, find/remove-animation-opportunities, break-ui, mobile-native, pick-ui-library | Animation craft, restraint, mobile | Copy selected skills (`choreograph`, `animation-performance`, `animation-vocabulary`, `mobile-native`) |
| https://github.com/pbakaus/impeccable | 105,553 | Design vocabulary + commands (`critique`, `audit`, `polish`, `bolder`, `quieter`), PRODUCT.md and DESIGN.md workflow, 62-rule deterministic AI-slop detector | Design language doc, review loop, a11y audit | Use via its installer or copy skill; at minimum read how it structures PRODUCT.md/DESIGN.md. Good as review pass after build |
| https://github.com/google-labs-code/design.md | 28,773 | Spec for DESIGN.md: YAML design tokens + prose rationale | Design language doc | Read for guidance; use the format for our `DESIGN.md` (paper textures, shadows, fonts as tokens + prose) |
| https://github.com/vercel-labs/agent-skills | 33,690 | Vercel official: `web-design-guidelines` (UI/a11y review), `react-best-practices`, `react-view-transitions`, `composition-patterns` | A11y/UX review, React perf, page transitions | Copy `web-design-guidelines` and `react-view-transitions`; `react-best-practices` if stack stays React/Next |
| https://github.com/Leonxlnx/taste-skill | 111,667 | "Taste": art direction, reference images, browser check against generic AI look | Art direction process | Read first; copy if it reads well. Mid trust (individual author, sponsor-heavy README) |
| https://github.com/nextlevelbuilder/ui-ux-pro-max-skill | 146,555 | Searchable style/palette/typography database with 192 reasoning rules, Python scripts | Palette/type inspiration | Guidance only. Its catalogue skews to SaaS styles; it runs Python scripts, so review before running |
| https://github.com/ibelick/ui-skills | 10,776 | Registry/CLI/MCP of design-engineer skills (baseline-ui, motion category) | Motion and UI polish | Browse `ui-skills.com` for individual skills; do not wire the MCP in blindly |
| https://github.com/heydamir/unslop | 11,383 | Skill that finds AI-slop tells in UI and fixes in passes; works on live URL | Review loop | Copy skill into `.claude/skills/`; use after first build |
| https://github.com/VoltAgent/awesome-design-md | 126,033 | Collection of DESIGN.md files extracted from brand sites | Design language doc examples | Read for format examples only; none are paper-collage |
| https://github.com/bergside/awesome-design-skills | 3,554 | 67 DESIGN.md/SKILL.md style files | Style references | Browse for a neo-brutalist / craft / handmade style file to borrow structure from |
| https://github.com/shadcn-ui/ui | 127,582 | Component library, reputable org | Components/a11y primitives | Optional. Our paper-cut components are bespoke; use Radix/shadcn only for dialogs, menus, forms |
| https://github.com/ComposioHQ/awesome-claude-skills | 78,996 | Curated list of skills | Discovery | Index only, content is link list. Also travisvn/awesome-claude-skills (15,737) |
| https://github.com/PatrickJS/awesome-cursorrules | 41,125 | Cursor rules collection | Rules for Cursor | Low value for design. Rules are generic framework-style guides |

## Most useful, in detail

### 1. anthropics/skills -> frontend-design (official)
Directly relevant because it forces subject-grounded design. Key quotes (Anthropic, `frontend-design/SKILL.md`):
- "The subject's industry, subject matter, materials, and vernacular are where distinctive visual choices come from." For us: paper, scissors, glue, sea, camp notebooks.
- Hero: "Open with the most characteristic thing in the subject's world" and avoid the default big-number-plus-gradient treatment. Fits the layered cut-paper beach hero.
- Process: write a compact token plan first (4-6 named hex colours, type roles, layout concept with ASCII wireframes, principles), then review it against "the generic default you would produce for any similar page" before coding. This maps directly onto our DESIGN.md.
- "Spend your boldness in one place. Let one element be the memorable thing, keep everything around it quiet." Hero collage is the one; rest of page sheet stays calm.
- Motion: "A single orchestrated moment ... lands better than scattered effects; fade-and-slide-up entrances on each section ... read as AI-generated." Supports one big scroll sequence, not per-section reveals.
- Quality floor: responsive, visible keyboard focus, reduced motion respected.
- Warns against the "SaaS-card kit" (identical rounded cards with the same soft grey shadow). Our shadows must vary by paper layer and elevation.

### 2. greensock/gsap-skills (official GSAP)
Teaches the exact mechanics for the hero. Highlights (GreenSock, `gsap-scrolltrigger`, `gsap-performance`, `gsap-react`):
- ScrollTrigger `scrub` (true or seconds of catch-up) ties timelines to scroll, `pin` holds the hero while layers fly apart. "Don't animate the pinned element itself; animate children." Build the hero as one pinned container with a single scrubbed timeline of per-layer tweens.
- Call `ScrollTrigger.refresh()` when layout changes (fonts and images loading matter with SVG paper layers); use `refreshPriority` when creating triggers out of page order.
- Performance: "Prefer transform and opacity"; animate x/y/scale/rotation, never top/left/width. `will-change: transform` on layers. Many large textured layers mean GPU memory is the limit: keep layer count and image sizes in check.
- React: use `useGSAP()` from `@gsap/react` with `scope`, instead of `useEffect`, for automatic cleanup. Relevant if we stay React. The skills also cover Vue/Svelte, which matters since the stack is undecided.
- Recommends GSAP + ScrollTrigger when parallax is requested without library, so it overrides the model's default of framer-motion. Note: GSAP is now free, including plugins, but check current licence terms.

### 3. emilkowalski/skills
Written by a Vercel/Linear designer-engineer to correct agent mistakes: "An ease-in easing for an enter animation when it's supposed to be ease-out" and solid borders instead of semi-transparent shadows. Skills useful for us:
- `choreograph`: what leads, what follows, what runs in parallel in multi-element motion. Ideal for the layers-fly-apart sequence.
- `animation-performance`: subtle frame-drop causes (large blurred shadows, filter on big layers; SVG filters for paper texture are a known risk).
- `find-animation-opportunities` / `remove-animations`: keeps motion deliberate, in line with the Anthropic skill's restraint.
- `mobile-native`: 100vh bug, sticky hover, tap highlight: kids and parents will mostly be on phones.
- `animation-vocabulary`: vocabulary for prompting motion precisely.

### 4. pbakaus/impeccable + google-labs-code/design.md
Together they answer "how do we write a design language doc an agent follows":
- DESIGN.md format: "machine-readable design tokens (YAML front matter) ... Tokens give agents exact values. Prose tells them why those values exist and how to apply them." Example: colours as named tokens plus prose like "the sole driver for interaction".
- Impeccable splits it: `PRODUCT.md` (audience, purpose, constraints) and `DESIGN.md` (visual system), then commands to `critique`, `audit` (a11y, performance, responsive; P0 to P3) and `polish`. It also notes it is "strongest on interfaces that already exist", so use it as a review pass, not for the initial build.
- Its slop list ("cards nested in cards", "rounded-square icon tile above every heading") is a useful negative list; our DESIGN.md should add paper-specific rules (no flat rectangles, every shape cut along a path, shadow direction consistent, no more than N paper textures).

### 5. vercel-labs/agent-skills -> web-design-guidelines, react-view-transitions
`web-design-guidelines` reviews code for Web Interface Guidelines and a11y ("review my UI, check accessibility"). Run before launch. `react-view-transitions` helps for page transitions (e.g. paper sheet wipe) if on React/Next.

## Recommended for this project (ranked)

1. **anthropics/skills `frontend-design`**: official, forces a token plan and anti-default review; matches "distinctive" brief.
2. **greensock/gsap-skills**: the hero scroll sequence is a pinned scrubbed GSAP timeline; official skills prevent common ScrollTrigger and React cleanup bugs. Framework-agnostic across the undecided stack.
3. **google-labs-code/design.md** (format) + **pbakaus/impeccable** (workflow): write PRODUCT.md and DESIGN.md first; use `critique`/`audit` later.
4. **emilkowalski/skills** (`choreograph`, `animation-performance`, `mobile-native`): animation taste and phone performance.
5. **vercel-labs/agent-skills `web-design-guidelines`**: a11y and UX audit gate before launch; `react-best-practices` only if React/Next.
6. **heydamir/unslop**: optional final slop pass on the live preview URL.
7. Optional: Leonxlnx/taste-skill, ui-ux-pro-max (guidance only).

Gaps: no reputable skill (>=500 stars) exists for Lenis, paper-cut/collage aesthetics, SVG path cutting, or Czech-language/kids' sites. Searches for lenis, parallax and framer-motion skills returned only demos/clones. For Lenis and Motion, use official docs; for the collage look write our own DESIGN.md (tokens: paper textures, torn/cut edge SVG paths, layered `filter: drop-shadow`, handwriting fonts Caveat/Amatic SC/Pangolin with Czech diacritics subsets).

## Rejected / low trust

- Chinese/derivative mirrors (bbylw/ui-ux-pro-max-skill-cn 1,508; bbylw/gsap-skills-cn; awesome-design-md-cn/-jp/HU-UH forks; Meliwat pre-paywall snapshot): duplicates, not original, can drift from upstream.
- Small repos under 500 stars (Ilm-Alan/frontend-design 162, better-web-ui 50, better-design 48, anti-slop-* repos under 10, Shawnchee/frontend-god-mode 16, h3nryprod01/design-taste 92, peterhadorn/webdesign-agency-skills 46): below threshold, mostly repackaging upstream skills.
- alirezarezvani/claude-skills (29,459) and Jeffallan/claude-skills (12,267): broad "hundreds of skills" bundles, not design-focused; a large attack surface for little gain.
- SnailSploit/Claude-Red (10,477): offensive security, irrelevant.
- nidhinjs/prompt-master (15,664): generic prompt writer, not design.
- PatrickJS/awesome-cursorrules (41,125) and awesome lists (Composio, travisvn, BehiSecc): link indexes or generic rules; use only for discovery.
- Star-count caveat: several repos show very high counts (100k+) for new projects; stars can be inflated, so the trust basis for these is the author or org (anthropics, greensock, vercel-labs, google-labs-code, Emil Kowalski, Paul Bakaus), not the count.
- Third-party installers (`npx impeccable install`, `npx skills@latest add`, `npx ui-skills`) and any MCP endpoint (ui-skills.com/mcp) were not evaluated for safety; prefer copying reviewed SKILL.md files manually.
