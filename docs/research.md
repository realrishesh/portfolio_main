# Phase 0 Design Research — Rishesh Shukla Portfolio

## Benchmarks Studied
We analyzed four benchmarks via live desktop (`1440×900`) and mobile (`390×844`) inspection plus architectural review:
1. **Brittany Chiang** (`brittanychiang.com`) — Engineering-precision benchmark. Strong semantic HTML, crisp hierarchy (`Inter`), sticky navigation, subtle cursor spotlight, zero WebGL overhead. Minor flaw: slight horizontal overflow at `390px`.
2. **Dennis Snellenberg** (`dennissnellenberg.com`) — Editorial motion benchmark. Bold fluid typography (`clamp`), magnetic CTAs, polished dark/light transitions. Pitfalls: scroll-jacking/virtualization hides offscreen DOM text, duplicate `<h1>` for marquee loops, low-contrast text on mid-gray surfaces, and mobile edge clipping.
3. **Bruno Simon** (`bruno-simon.com`) — Interactive 3D benchmark (`three.js`). Unmatched WebGL atmosphere and interactivity, but 3–8s shader warmup, high GPU load on mobile, empty semantic DOM (`body.innerText` empty), and unlabeled icon triggers.
4. **Awwwards Developer Directory** (`awwwards.com/websites/developer`) — Current winner trends: bento grids, dark-first high-contrast surfaces, command palettes (`⌘K`), micro-badges, and responsive 2→1 column reflow. Pitfall: excessive chrome/overlays crowding mobile viewports.

## Patterns That Work vs. Mistakes to Avoid

| Patterns That Work | Mistakes to Avoid |
| :--- | :--- |
| **Bento grids + clear typographic hierarchy** for scannable metrics, projects, and skills | **Heavy blocking 3D** that delays LCP (>2.5s), drains mobile battery, or replaces semantic HTML |
| **Lazy-loaded 3D hero** behind an SSR-rendered text/gradient shell with static fallbacks | **Scroll-jacking / DOM culling** that breaks native scroll, accessibility, and browser Find |
| **Restrained motion** (scroll reveals, 3D tilt/glare cards, magnetic CTAs, animated counters) | **Low-contrast overlays** (white on mid-gray) and clipped edge labels at `360–390px` |
| **Command palette (`Ctrl/Cmd+K`)** & dark-first theme with high-contrast light mode toggle | **Hardcoded content** or duplicate headings (`<h1>`) that hurt SEO and screen readers |

## Chosen Design Direction: **Precision Neural Editorial**
We will combine **Brittany Chiang's semantic speed and structural clarity** with **a lightweight, lazy-loaded React Three Fiber neural-network constellation hero** and **editorial micro-interactions** (tilt/glare project cards, magnetic buttons, bento metrics, scroll progress bar, and `Ctrl/Cmd+K` command palette):

1. **Why it fits Rishesh Shukla:** Rishesh's profile spans AI/ML systems (Fraud Detection, Stock Predictor, LLM TA), data engineering, and high-scale student leadership. An interactive glowing neural-network constellation directly mirrors AI/ML while keeping semantic hero copy, CTAs, and navigation immediately visible in HTML for sub-2.5s LCP and 95+ SEO/Accessibility.
2. **Visual tokens:** Near-black navy base (`#070913`) with electric violet (`#7C3AED`) to cyan (`#06B6D4`) accents, subtle 1px hairline grids/noise, glass bento cards, and a crisp WCAG AA light mode toggle. Self-hosted `Space Grotesk` (headings), `Inter` (body), and `JetBrains Mono` (metrics/tags).
3. **Mobile & resilience:** Desktop renders up to ~70 neural nodes with pointer parallax; mobile (`<768px`) cuts node count by ~55% and caps `dpr` at `1.5`. Browsers with `prefers-reduced-motion`, `Save-Data`, low device memory (`<=2GB`), or missing WebGL automatically fall back to a zero-JS CSS aurora mesh. Lenis smooth scroll is enabled only when `prefers-reduced-motion` is off and never hijacks native DOM visibility.
