# Devy Reading Library — Design Specification

**Date:** 2026-12-19
**Branch:** `feat/reading-library`
**Status:** Draft for approval

---

## 1. Intent & Why

Devy excels at hands-on coding drills (Code Studio, Arcade, Visual Algo Lab), and its **Constellation Codex** serves as a compact quick-reference modal of track-specific code snippets. What is missing is a calm, standalone **Reading Library** where learners can build mental models of broad programming concepts and "how modern tech actually works" through crisp prose and interactive visual diagrams — without pressure, paywalls, or being pulled back into coding exercises.

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- Provide a dedicated **`LIBRARY`** section (`ViewMode = "library"`) organized into **6 curated tech subjects** totaling **22 visual articles**.
- Make every article **100% free** for all users (guests, free accounts, and Pro accounts alike).
- Pair clear, scannable prose (TL;DR, concise sections, *Why It Matters*, *Common Myth*) with a **clickable, interactive visual diagram** tailored to each article's concept.
- Track reading progress per article and per subject (`X / 22 read`), awarding a one-time **+15 XP** reward when marking an article as read for the first time.
- Support instant client-side search across subjects, article titles, summaries, and keywords.
- Match Devy's **Neo-Tactile Glass** design language across all **4 Studio palettes** (`arcade`, `matcha`, `amber`, `sakura`) and both **dark and light** modes on **Web, iOS, and Android**.

### Non-Goals
- **No "Jump to Practice" or lesson deep-links** inside articles — this is strictly a standalone reading experience (explicit user requirement).
- **No quizzes, timers, or gating** inside the Library.
- **No external runtime/CDN diagram dependencies** (no Mermaid.js, no WebView-only diagrams, no image assets that break offline or mismatch themes).
- **No backend CMS or database table** — all subjects and articles live as typed TypeScript modules bundled with the app (matching `curriculumData/` and `constellationCodex.ts`).

### Anti-Goals (Failure Modes to Avoid)
- Textbook walls of text without visual breathing room or diagrams.
- Static ASCII-art boxes that break on narrow 390px viewports or ignore theme colors.
- Cramped modal UX that competes with the Constellation Codex.
- XP farming via toggling "Mark as Read" off and back on.

---

## 3. Constraints

- **Cross-platform:** Must render cleanly on React Native Web (`1440px`, `1024px`, `768px`, `390px` with zero horizontal overflow) and iOS/Android native using standard React Native primitives (`View`, `Text`, `Pressable`, `ScrollView`, `TextInput`).
- **Theme-aware:** Use `useTheme()` / `useThemedStyles()` and semantic tokens from `src/constants/theme.ts` (`GlassSurface`, `DisplayFont`, `MonoFont`, `StudioColors`, palette accents).
- **Lazy-loaded on web:** Lazy-load `ReadingLibraryScreen` in `src/app/index.tsx` (matching `ArcadeHub`, `AlgorithmVisualizerLab`, etc.) so initial bundle size stays lean.
- **Sound & accessibility:** Trigger `playKeyClick()` / `playSuccessChime()` via existing sound utils; every interactive element uses `Pressable` with `accessibilityRole` and `accessibilityLabel`.

---

## 4. Approaches Considered

| Approach | Description | Trade-offs | Decision |
|---|---|---|---|
| **A. Dedicated `LIBRARY` screen + Interactive Cross-Platform Diagram Engine** | New `ViewMode = "library"` in Header, Mobile Thumb Nav, and `⌘K` Command Palette; 2-level flow (Subjects Hub → 2-pane desktop / stacked mobile Reader) with 4 reusable interactive diagram primitives. | Higher upfront content & diagram authoring (~22 articles), cleanly isolated in modular files for easy expansion. | **Selected** — delivers a true calm reading experience with interactive diagrams across all platforms and themes. |
| **B. New tab inside existing `ConstellationCodexModal`** | Add a "Concepts" tab to the existing `CODEX` modal. | Zero header changes, but a modal feels cramped for long-form reading and interactive diagrams. | Rejected. |
| **C. Plain text articles with static ASCII diagrams** | Markdown-style text articles with monospace ASCII art. | Fastest to author, but breaks visual clarity on mobile and loses the interactive "aha!" moments. | Rejected. |

---

## 5. Information Architecture & Content Catalog

### 6 Subjects · 22 Articles (All Free)

| # | Subject ID | Subject Title | Accent | Articles & Interactive Diagram Primitive |
|---|---|---|---|---|
| 1 | `internet` | **How the Internet Actually Works** | `#38BDF8` | 1. *What Happens When You Type a URL* (`pipeline_steps`)<br>2. *REST vs GraphQL vs WebSockets vs gRPC* (`matrix_grid`)<br>3. *HTTPS, TLS Handshakes & Public-Key Crypto* (`pipeline_steps`)<br>4. *CDNs, Proxies & Reverse Proxies* (`toggle_compare`) |
| 2 | `computers` | **Under the Hood of Computers** | `#B8FF3B` | 5. *Stack vs Heap Memory & Garbage Collection* (`toggle_compare`)<br>6. *How a CPU Executes Code & Cache Hierarchy* (`layered_stack`)<br>7. *Threads, Processes & the Event Loop* (`pipeline_steps`)<br>8. *Binary, Floating-Point (`0.1 + 0.2`) & UTF-8* (`layered_stack`) |
| 3 | `databases` | **Databases & Storage Engines** | `#FFDE59` | 9. *How B-Tree Indexes Make Queries 1,000× Faster* (`toggle_compare`)<br>10. *SQL vs NoSQL (and When to Pick Each)* (`matrix_grid`)<br>11. *ACID Transactions, Locks & Isolation Levels* (`pipeline_steps`)<br>12. *Caching Strategies & Eviction Policies* (`toggle_compare`) |
| 4 | `architecture` | **Software Engineering & Architecture** | `#C4B5FD` | 13. *Git Internals: Commits, Trees, Blobs & Rebase* (`layered_stack`)<br>14. *Monoliths vs Microservices vs Queues* (`matrix_grid`)<br>15. *Clean Code, SOLID & Composition vs Inheritance* (`toggle_compare`)<br>16. *CI/CD, Containers (Docker) & Shipping Code* (`pipeline_steps`) |
| 5 | `security` | **Security & Auth Essentials** | `#FF90E8` | 17. *Sessions vs JWTs vs OAuth 2.0* (`matrix_grid`)<br>18. *Password Hashing, Salting & Why Encryption ≠ Hashing* (`pipeline_steps`)<br>19. *CORS, CSRF, XSS & SQL Injection Visually* (`toggle_compare`) |
| 6 | `ai_modern` | **AI & Modern Tech** | `#6EE7B7` | 20. *How LLMs Work: Tokens, Embeddings & Attention* (`pipeline_steps`)<br>21. *Vector Databases & RAG in 5 Minutes* (`pipeline_steps`)<br>22. *How Video Streaming (HLS) & Compression Work* (`layered_stack`) |

---

## 6. Interactive Diagram Engine (4 Cross-Platform Primitives)

Every article defines a typed `diagram: ReadingDiagramSpec` discriminated union rendered by `ReadingDiagramCard.tsx`:

1. **`pipeline_steps`** — Interactive step-through flow (e.g., DNS → TCP/TLS → HTTP → Render; Tokenize → Embed → Attention → Next Token).
   - Displays clickable numbered nodes connected by directional arrows (horizontal wrap on desktop, clean vertical/compact flow on phone) + `Prev` / `Next` controls + live detail callout card explaining what happens at the active step (inputs, outputs, latency/key insight).
2. **`toggle_compare`** — Interactive 2-mode or 3-mode visual toggle (e.g., *Full Table Scan O(n)* vs *B-Tree Index O(log n)*; *Stack* vs *Heap*; *Vulnerable Flow* vs *Defended Flow*).
   - Segmented mode pills switch live visual blocks, highlighted state badges, and key metric chips so learners see the difference instantly.
3. **`layered_stack`** — Interactive vertical/nested layer inspector (e.g., L1/L2/L3 Cache → RAM → SSD with latency bars; Git Commit → Tree → Blob; Video Raw → Segments → Bitrate Ladder).
   - Clicking any layer expands its active highlight, quantitative scale bar, and plain-English explanation.
4. **`matrix_grid`** — Interactive architecture/protocol comparison card selector (e.g., REST / GraphQL / WebSockets / gRPC; Sessions / JWT / OAuth 2.0).
   - Filterable/clickable cards showing protocol/pattern badges, best-fit scenarios, trade-offs, and a live "Pick when..." highlight panel.

---

## 7. Screen Layouts & User Flows

### A. Subjects Hub (Initial View of `LIBRARY`)
- **Header bar:** Title (`Tech Reading Library`), overall progress pill (`X / 22 READ`), and a compact search input (`Search topics, e.g. JWT, B-Tree, LLM...`).
- **When search is empty:** Responsive grid of the **6 Subject Cards** (3 columns desktop, 2 columns tablet, 1 column phone). Each card shows subject icon, accent strip, title, 1-line hook, article count, and read progress bar (`2 / 4 read`).
- **When search is active:** Filtered list of matching articles across all subjects with subject badge, read time, read checkmark, and 1-line TL;DR preview — clicking opens that article directly.

### B. Subject Reader View (Clicking a Subject)
- **Desktop (`>= 920px`) — 2-Pane Reader:**
  - **Left rail (`280px`):** `← All Subjects` back button, subject header + progress bar, and the vertical list of articles in that subject (active highlight, read checkmark, read time).
  - **Right reading canvas (`maxWidth: 760px` centered inside scroll area):**
    1. Breadcrumb (`SUBJECT NAME · 4 MIN READ`) + Article Title (`DisplayFont`).
    2. **TL;DR** callout box (accent-tinted glass surface).
    3. **Short, scannable prose sections** (2–3 focused subsections, ~60–100 words each, optional concise key-point bullets — no walls of text).
    4. **Interactive Diagram Card** (`ReadingDiagramCard`) placed right after the core explanation.
    5. **Side-by-side / stacked callouts:** `WHY IT MATTERS` + `COMMON MYTH`.
    6. **Footer bar:** `Mark as Read (+15 XP)` (or `✓ Read` toggleable button; XP awarded once per article ID) + `Next Article →` button within the subject.
- **Mobile / Compact (`< 920px`) — Stacked 2-Step Flow:**
  - Tapping a subject shows the Subject's article list with `← All Subjects`.
  - Tapping an article opens the full-width reading page with `← <Subject Name>` at the top and `Next Article →` at the bottom.

---

## 8. Navigation, Persistence & XP Integration

- **`ViewMode` (`src/types/lesson.ts`):** Add `"library"` to `ViewMode`.
- **Top Header (`src/components/AppHeader.tsx`):** Add `LIBRARY` tab next to `ALGO LAB` with its own clean accent (mint/cyan `#6EE7B7`), plus SEO title `"Tech Reading Library | Devy"` in `src/app/index.tsx`.
- **Mobile Thumb Nav (`src/utils/mobileLayout.ts` & `src/components/MobileThumbNav.tsx`):** Add compact `Read` (`key: "library"`) tab with icon `nav_library` (book icon in `StudioIcon.tsx`).
- **Command Palette (`src/utils/commandPalette.ts`):** Add navigation entry to open Reading Library (`Open Tech Reading Library`).
- **Home Compass Dock (`src/components/HomeRadialCompass.tsx`):** Keep the 7-slice wheel unchanged; add a clean `Library` shortcut pill beside `Skill Map ↗` in the bottom glass dock (builder call: keep dock uncluttered and responsive with horizontal scroll).
- **Persistence & Cloud Sync (`src/utils/readingLibraryState.ts`, `src/utils/supabaseSync.ts`, `src/hooks/useStudioSync.ts`):**
  - Local storage key: `STORAGE_READING_LIBRARY_KEY = "devlearn_library_read_v1"`.
  - Persists `{ readIds: Record<string, boolean>, xpAwardedIds: Record<string, boolean>, updatedAt: number }` via `readLocalJson` / `writeLocalJson` with pub/sub listeners (same pattern as `arcadeRecords.ts` and `miniBuilds.ts`).
  - **Cloud Sync (no new DB table):** Include `readingLibrary` inside the existing `profiles.progress_state` JSONB snapshot (`CloudProgressState`) and subscribe in `useStudioSync.ts` so signed-in users keep their `X / 22 read` progress across devices and cannot re-claim XP on a second device.
    - Merge rule in `mergeCloudAndLocalState`: `xpAwardedIds` is always a monotonic union (true stays true); `readIds` uses last-write-wins via `updatedAt` (falling back to union when timestamps are equal or absent).
  - **XP, Streak & Pixel Garden reward (one-time per article):** When an article is marked as read for the first time (`!xpAwardedIds[articleId]`), mark it in `xpAwardedIds` and invoke `recordActiveDevSession(15)` (the shared `useArenaRewards` pipeline used by Flashcards, Pomodoro, and Arcade), which awards **+15 XP**, logs `recordCodingActivity(1)` on the Pixel Garden heatmap, maintains the daily streak, and pushes to Supabase. Unmarking and re-marking an already-awarded article toggles `readIds` only — it never re-awards XP, heatmap wins, or streak credit.

---

## 9. Left to the Builder

- Exact SVG/icon glyph path for `nav_library` in `StudioIcon.tsx` (matching existing icon stroke weight and palette style).
- File-splitting boundaries inside `src/constants/readingLibrary/` (recommended: `types.ts`, one data file per 2 subjects or per subject, and barrel `index.ts`).
- Scroll-to-top reset when switching between articles inside the 2-pane reader.
- Unit test structure (`tests/readingLibrary.test.mjs`) + smoke test in `tests/uiSmoke.test.mjs` + E2E check in `tests/e2e/browserLayout.e2e.mjs`.
