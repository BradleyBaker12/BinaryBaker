# Binary Baker

## Design & Frontend — Always Read First

Before **any** frontend, design, image-generation, branding, or full-code-output task,
open `.claude/SKILLS.md` and apply the most relevant skill section to the task.

Project-specific requirements below override the skills file where they conflict.

### Skill quick-guide

| Task type | Skill to use |
|---|---|
| Redesign or polish existing UI | `redesign-existing-projects` (§05) |
| New premium section or component | `high-end-visual-design` (§04) + `design-taste-frontend` (§03) |
| UI polish, micro-interactions, animation | `impeccable` (§02) |
| Design reference images for the site | `imagegen-frontend-web` (§09) |
| Full file / multi-file generation with no placeholders | `full-output-enforcement` (§06) |
| Brand identity, logo boards | `brandkit` (§13) |

---

## Brand

| Token | Value |
|---|---|
| `ink` | `#010205` — near-black background |
| `cream` | `#F8F5EF` — primary text / light |
| `blue` | `#1D99F2` — primary accent |
| `deep-blue` | `#1932BB` — CTA buttons |
| `violet` | `#5336EF` — secondary accent / eyebrow labels |

**Fonts:** Space Grotesk (sans, body) · Fraunces (serif, headlines) · IBM Plex Mono (mono, labels/code) · Comfortaa (brand/logo)

**Style:** Dark-first UI; ink background; grain texture overlay; glass/blur nav; subtle blue + violet radial glows; editorial typography.

---

## Stack

- React 18 + Vite
- TailwindCSS v3 (`tailwind.config.js`)
- Firebase — Auth, Firestore, Functions, Hosting
- React Router v6 — pages live in `src/pages/`

## Conventions

- Marketing pages → wrap in `<MarketingLayout>`
- Admin pages → wrap in `<AdminLayout>`
- Scroll reveal → add `reveal` class to sections; `useRevealOnScroll()` handles it in the layout
- Hero animations → `fade-up`, `fade-up-delay-1/2/3` CSS utilities
- SEO → call `useSeoPage("page-key")` at the top of each page
- Section eyebrows → `font-mono text-[0.6rem] uppercase tracking-[0.35em] text-violet/75`
- Section headlines → `font-serif text-3xl sm:text-4xl font-bold text-cream`
- Buttons (primary) → `rounded-full bg-deep-blue px-6 py-3 text-sm font-semibold text-cream shadow-[0_2px_16px_rgba(25,50,187,0.28)]`

## Anti-patterns — never do these

- Uniform card grids where every card is identical weight and size
- Conservative typography — headlines should dominate their section
- Same hover state on every interactive element
- Generic placeholder icons or stock imagery as primary visuals
- Truncated output with `// ... rest of code` comments
