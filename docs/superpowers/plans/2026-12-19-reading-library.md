# Devy Reading Library Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a standalone, 100%-free **Tech Reading Library** (`ViewMode = "library"`) with 6 tech subjects, 22 visual articles, 4 cross-platform interactive diagram primitives, one-time `+15 XP` read rewards synced via `profiles.progress_state`, and seamless Header / Mobile Thumb Nav / Command Palette / Home Dock navigation.

**Architecture:** Modular typed content catalog under `src/constants/readingLibrary/` feeds a cross-platform interactive diagram engine (`ReadingDiagramCard.tsx`) and a responsive Subjects Hub + 2-pane desktop / stacked mobile reader (`ReadingLibraryScreen.tsx`), lazy-loaded in `src/app/index.tsx`. Reading progress (`readIds`, `xpAwardedIds`, `updatedAt`) persists locally via `readingLibraryState.ts` and syncs inside the existing `CloudProgressState` JSONB snapshot with zero database schema changes.

**Tech Stack:** TypeScript, React Native / Expo Router (Web + iOS + Android), `useTheme` / `useThemedStyles` (Neo-Tactile Glass tokens), `node:test`, Playwright E2E.

**Spec:** `docs/superpowers/specs/2026-12-19-reading-library-design.md`

## Global Constraints

- **100% Free:** Every subject and article is accessible to all users (guest, free, Pro) with zero paywall gating.
- **Standalone reading only:** Zero "Jump to Practice", lesson links, quizzes, or timers inside the Library.
- **Cross-platform & zero external diagram deps:** Built strictly with React Native primitives (`View`, `Text`, `Pressable`, `ScrollView`, `TextInput`) and `useTheme()` / `useThemedStyles()` tokens across all 4 Studio palettes (`arcade`, `matcha`, `amber`, `sakura`) and dark/light modes.
- **Responsive:** Zero horizontal overflow (`scrollWidth - innerWidth <= 1`) at `1440px`, `1024px`, `768px`, and `390px`.
- **No new DB tables:** Cloud persistence uses the existing `profiles.progress_state` JSONB (`CloudProgressState`).
- **Verification bar:** `npm run check` (`tsc --noEmit`, `eslint . --max-warnings=0`, `node --test tests/*.test.mjs`, `content:audit`) and `npm run test:e2e` must pass cleanly.

## Review Focus

1. **Unmark & re-mark XP guard:** Toggling an article off and back on must update `readIds` without awarding `+15 XP` or invoking `recordActiveDevSession` a second time (pinned in Task 1).
2. **Cross-device `readIds` vs `xpAwardedIds` merge:** Merging older cloud state with newer local state (where an article was unmarked) must preserve `xpAwardedIds[id] === true` monotonically while honoring the newer `updatedAt` for `readIds` (pinned in Task 1).
3. **Diagram index reset on article switch:** Navigating from a 5-step diagram article to a 3-step diagram article must reset active step/mode/layer index to `0` via key/state reset so it never renders undefined steps (pinned in Task 3).
4. **Whitespace & zero-match search queries:** Whitespace-only input must treat search as inactive (showing the 6 Subject Cards); unmatched queries must show an empty state with a `Clear search` button (pinned in Tasks 2 & 4).
5. **Narrow `390px` viewport overflow:** Adding the 6th mobile nav tab (`Read`) and rendering `ReadingLibraryScreen` + `ReadingDiagramCard` at `390px` must keep horizontal overflow `<= 1px` (pinned in Task 5).

---

### Task 1: Reading Library Types, Local Progress Store & Cloud Sync

**Files:**
- Create: `src/constants/readingLibrary/types.ts`
- Create: `src/utils/readingLibraryState.ts`
- Modify: `src/utils/supabaseSync.ts:1-45` and `mergeCloudAndLocalState`
- Modify: `src/hooks/useStudioSync.ts` (subscribe, hydrate & include `readingLibrary` in cloud snapshot)
- Test: `tests/readingLibrary.test.mjs`, `tests/supabaseSync.test.mjs`

**Interfaces:**
- Produces (`src/constants/readingLibrary/types.ts`):
  - `export type ReadingSubjectId = "internet" | "computers" | "databases" | "architecture" | "security" | "ai_modern";`
  - `export interface ReadingDiagramStep { label: string; badge: string; detail: string; metric?: string; }`
  - `export interface ReadingToggleMode { id: string; label: string; badge: string; summary: string; blocks: readonly { title: string; value: string; tone?: "accent" | "neutral" | "warn" }[]; metric: string; }`
  - `export interface ReadingStackLayer { label: string; badge: string; scalePct: number; detail: string; metric: string; }`
  - `export interface ReadingMatrixOption { id: string; title: string; badge: string; bestFor: string; tradeoff: string; highlight: string; }`
  - `export type ReadingDiagramSpec = { kind: "pipeline_steps"; title: string; subtitle: string; steps: readonly ReadingDiagramStep[] } | { kind: "toggle_compare"; title: string; subtitle: string; modes: readonly ReadingToggleMode[] } | { kind: "layered_stack"; title: string; subtitle: string; layers: readonly ReadingStackLayer[] } | { kind: "matrix_grid"; title: string; subtitle: string; options: readonly ReadingMatrixOption[] };`
  - `export interface ReadingArticleSection { heading: string; body: string; bullets?: readonly string[]; }`
  - `export interface ReadingArticle { id: string; subjectId: ReadingSubjectId; title: string; readMinutes: number; tldr: string; sections: readonly ReadingArticleSection[]; diagram: ReadingDiagramSpec; whyItMatters: string; commonMyth: string; keywords: readonly string[]; }`
  - `export interface ReadingSubject { id: ReadingSubjectId; title: string; shortTitle: string; tagline: string; accent: string; badge: string; icon: StudioIconName; }`
- Produces (`src/utils/readingLibraryState.ts`):
  - `export const STORAGE_READING_LIBRARY_KEY = "devlearn_library_read_v1";`
  - `export const READING_ARTICLE_XP = 15;`
  - `export interface ReadingLibraryProgressState { readIds: Record<string, boolean>; xpAwardedIds: Record<string, boolean>; updatedAt: number; }`
  - `export function getReadingLibraryState(): ReadingLibraryProgressState`
  - `export function toggleReadingArticleRead(articleId: string, nowMs?: number): { state: ReadingLibraryProgressState; isRead: boolean; xpAwarded: number }`
  - `export function mergeReadingLibraryState(local: ReadingLibraryProgressState | undefined, remote: ReadingLibraryProgressState | undefined): ReadingLibraryProgressState`
  - `export function hydrateReadingLibraryState(incoming: ReadingLibraryProgressState | undefined): ReadingLibraryProgressState`
  - `export function subscribeReadingLibrary(listener: (state: ReadingLibraryProgressState) => void): () => void`
  - `export function resetReadingLibraryState(): void`

- [ ] **Step 1: Write failing tests in `tests/readingLibrary.test.mjs` and `tests/supabaseSync.test.mjs`**

Add state tests in `tests/readingLibrary.test.mjs`:
```js
test("toggleReadingArticleRead awards +15 XP once and never double-awards on unmark/re-mark", () => {
  resetReadingLibraryState();
  const first = toggleReadingArticleRead("url-journey", 1000);
  assert.equal(first.isRead, true);
  assert.equal(first.xpAwarded, 15);
  assert.equal(first.state.readIds["url-journey"], true);
  assert.equal(first.state.xpAwardedIds["url-journey"], true);

  const unmarked = toggleReadingArticleRead("url-journey", 2000);
  assert.equal(unmarked.isRead, false);
  assert.equal(unmarked.xpAwarded, 0);
  assert.equal(unmarked.state.readIds["url-journey"], undefined);
  assert.equal(unmarked.state.xpAwardedIds["url-journey"], true);

  const remarked = toggleReadingArticleRead("url-journey", 3000);
  assert.equal(remarked.isRead, true);
  assert.equal(remarked.xpAwarded, 0);
});

test("mergeReadingLibraryState unions xpAwardedIds monotonically and uses latest updatedAt for readIds", () => {
  const merged = mergeReadingLibraryState(
    { readIds: {}, xpAwardedIds: { "url-journey": true }, updatedAt: 5000 },
    { readIds: { "url-journey": true, "btree-indexes": true }, xpAwardedIds: { "btree-indexes": true }, updatedAt: 3000 },
  );
  assert.equal(merged.xpAwardedIds["url-journey"], true);
  assert.equal(merged.xpAwardedIds["btree-indexes"], true);
  assert.equal(merged.readIds["url-journey"], undefined);
  assert.equal(merged.updatedAt, 5000);
});
```
And add a test in `tests/supabaseSync.test.mjs` asserting `mergeCloudAndLocalState` merges `readingLibrary` via `mergeReadingLibraryState`.

- [ ] **Step 2: Run tests to verify failure**

Run: `node --test tests/readingLibrary.test.mjs tests/supabaseSync.test.mjs`
Expected: FAIL (module not found / `readingLibrary` missing).

- [ ] **Step 3: Create `src/constants/readingLibrary/types.ts` and `src/utils/readingLibraryState.ts`**

Implement the exact interfaces above using `readLocalJson` / `writeLocalJson` and a `Set` of subscribers matching `src/utils/arcadeRecords.ts`. When `updatedAt` values are equal (or both `0`), union `readIds`.

- [ ] **Step 4: Wire `readingLibrary?: ReadingLibraryProgressState` into `src/utils/supabaseSync.ts` and `src/hooks/useStudioSync.ts`**

Add `readingLibrary` to `CloudProgressState`, merge it in `mergeCloudAndLocalState`, include `getReadingLibraryState()` when building the cloud snapshot, hydrate via `hydrateReadingLibraryState(merged.readingLibrary)` on cloud sync, and subscribe to `subscribeReadingLibrary` alongside `subscribeArcadeRecords` so edits trigger background cloud sync.

- [ ] **Step 5: Run tests to verify pass**

Run: `node --test tests/readingLibrary.test.mjs tests/supabaseSync.test.mjs`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/constants/readingLibrary/types.ts src/utils/readingLibraryState.ts src/utils/supabaseSync.ts src/hooks/useStudioSync.ts tests/readingLibrary.test.mjs tests/supabaseSync.test.mjs
git commit -m "feat(library): add Reading Library types, progress store, and cloud sync"
```

---

### Task 2: Curated Content Catalog — 6 Subjects & 22 Visual Articles

**Files:**
- Create: `src/constants/readingLibrary/internetAndComputers.ts` (Subjects `internet` & `computers`, 8 articles)
- Create: `src/constants/readingLibrary/databasesAndArchitecture.ts` (Subjects `databases` & `architecture`, 8 articles)
- Create: `src/constants/readingLibrary/securityAndAi.ts` (Subjects `security` & `ai_modern`, 6 articles)
- Create: `src/constants/readingLibrary/index.ts`
- Test: `tests/readingLibrary.test.mjs`

**Interfaces:**
- Consumes: types from `src/constants/readingLibrary/types.ts`
- Produces (`src/constants/readingLibrary/index.ts`):
  - `export const READING_SUBJECTS: readonly ReadingSubject[]` (exact 6 subjects from Spec Section 5)
  - `export const READING_ARTICLES: readonly ReadingArticle[]` (exact 22 articles from Spec Section 5)
  - `export function getArticlesForSubject(subjectId: ReadingSubjectId): ReadingArticle[]`
  - `export function getReadingSubjectProgress(subjectId: ReadingSubjectId, readIds: Record<string, boolean>): { readCount: number; totalCount: number; ratio: number }`
  - `export function searchReadingArticles(query: string): ReadingArticle[]` (returns `[]` for empty/whitespace-only query; matches case-insensitively across title, tldr, keywords, and subject title)

- [ ] **Step 1: Write failing catalog & search tests in `tests/readingLibrary.test.mjs`**

```js
test("READING_SUBJECTS and READING_ARTICLES define 6 subjects and 22 well-formed interactive articles", () => {
  assert.equal(READING_SUBJECTS.length, 6);
  assert.equal(READING_ARTICLES.length, 22);
  const subjectIds = new Set(READING_SUBJECTS.map((s) => s.id));
  const articleIds = new Set();
  for (const article of READING_ARTICLES) {
    assert.ok(subjectIds.has(article.subjectId));
    assert.equal(articleIds.has(article.id), false, `Duplicate article id: ${article.id}`);
    articleIds.add(article.id);
    assert.ok(article.readMinutes >= 2 && article.readMinutes <= 8);
    assert.ok(article.tldr.length >= 25);
    assert.ok(article.sections.length >= 2 && article.sections.length <= 4);
    assert.ok(article.whyItMatters.length >= 20);
    assert.ok(article.commonMyth.length >= 20);
    assert.ok(article.keywords.length >= 3);
    // Validate diagram structure per kind
    const d = article.diagram;
    if (d.kind === "pipeline_steps") assert.ok(d.steps.length >= 3);
    else if (d.kind === "toggle_compare") assert.ok(d.modes.length >= 2);
    else if (d.kind === "layered_stack") assert.ok(d.layers.length >= 3);
    else if (d.kind === "matrix_grid") assert.ok(d.options.length >= 3);
    else assert.fail(`Unknown diagram kind: ${d.kind}`);
  }
  assert.deepEqual(searchReadingArticles("   "), []);
  assert.ok(searchReadingArticles("B-Tree").some((a) => a.subjectId === "databases"));
  assert.ok(searchReadingArticles("JWT").some((a) => a.subjectId === "security"));
});
```

- [ ] **Step 2: Run test to verify failure**

Run: `node --test tests/readingLibrary.test.mjs`
Expected: FAIL (catalog modules not found).

- [ ] **Step 3: Author the 3 modular content files and `src/constants/readingLibrary/index.ts`**

Author all 6 subjects and all 22 articles listed in Spec Section 5 with crisp, jargon-free explanations (2–3 focused sections per article, ~60–100 words each), memorable *TL;DR*, *Why It Matters*, *Common Myth*, and rich, domain-accurate interactive diagram specs (`pipeline_steps`, `toggle_compare`, `layered_stack`, `matrix_grid`). Include zero practice/lesson links.

- [ ] **Step 4: Run tests to verify pass**

Run: `node --test tests/readingLibrary.test.mjs`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/constants/readingLibrary/ tests/readingLibrary.test.mjs
git commit -m "feat(library): add 6 tech subjects and 22 illustrated reading articles"
```

---

### Task 3: Interactive Cross-Platform Diagram Engine (`ReadingDiagramCard.tsx`)

**Files:**
- Create: `src/components/ReadingDiagramCard.tsx`
- Test: `tests/uiSmoke.test.mjs`

**Interfaces:**
- Consumes: `ReadingDiagramSpec` from `src/constants/readingLibrary/types.ts`, `useThemedStyles` / `useTheme` from `src/constants/themeContext.tsx`, `playKeyClick` from `src/utils/soundEffects.ts`
- Produces (`src/components/ReadingDiagramCard.tsx`):
  - `export interface ReadingDiagramCardProps { diagram: ReadingDiagramSpec; accent: string; articleId: string; isCompact?: boolean; }`
  - `export default function ReadingDiagramCard(props: ReadingDiagramCardProps): React.ReactElement`
  - Resets internal `activeIdx` to `0` whenever `articleId` changes (and safely clamps index against current array length).

- [ ] **Step 1: Write failing smoke test in `tests/uiSmoke.test.mjs`**

Render `ReadingDiagramCard` for one sample article of each of the 4 diagram kinds (`pipeline_steps`, `toggle_compare`, `layered_stack`, `matrix_grid`) across both dark and light modes, asserting titles, step/mode/layer labels, and detail callouts render cleanly with zero exceptions.

- [ ] **Step 2: Run test to verify failure**

Run: `node --test tests/uiSmoke.test.mjs`
Expected: FAIL (`ReadingDiagramCard.tsx` not found).

- [ ] **Step 3: Implement `src/components/ReadingDiagramCard.tsx`**

Build all 4 visual renderers using React Native Views + theme tokens (`GlassSurface`, `MonoFont`, `DisplayFont`):
- `pipeline_steps`: clickable numbered step pills joined by directional arrows, `← Prev` / `Next →` buttons, step counter (`STEP 1 / N`), and active detail callout card with optional metric badge.
- `toggle_compare`: segmented mode switcher pills, visual block cards with tone coloring (`accent` / `neutral` / `warn`), and summary + key metric strip.
- `layered_stack`: clickable stacked layer rows with proportional animated-feel scale bars (`scalePct%`), metric badges, and active layer deep-dive panel.
- `matrix_grid`: responsive grid of clickable option cards with badges and an active "Best For / Trade-off / Pick When" spotlight panel below.

- [ ] **Step 4: Run test to verify pass**

Run: `node --test tests/uiSmoke.test.mjs`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/ReadingDiagramCard.tsx tests/uiSmoke.test.mjs
git commit -m "feat(library): build cross-platform interactive ReadingDiagramCard engine"
```

---

### Task 4: Reading Library Screen & 2-Pane / Mobile Reader (`ReadingLibraryScreen.tsx`)

**Files:**
- Create: `src/components/ReadingLibraryScreen.tsx`
- Test: `tests/uiSmoke.test.mjs`

**Interfaces:**
- Consumes: `READING_SUBJECTS`, `READING_ARTICLES`, `getArticlesForSubject`, `getReadingSubjectProgress`, `searchReadingArticles` from `src/constants/readingLibrary`; `getReadingLibraryState`, `subscribeReadingLibrary`, `toggleReadingArticleRead`, `READING_ARTICLE_XP` from `src/utils/readingLibraryState.ts`; `ReadingDiagramCard` from `src/components/ReadingDiagramCard.tsx`.
- Produces (`src/components/ReadingLibraryScreen.tsx`):
  - `export interface ReadingLibraryScreenProps { onAwardReadXp: (xpEarned: number) => void; initialSubjectId?: ReadingSubjectId | null; initialArticleId?: string | null; }`
  - `export default function ReadingLibraryScreen(props: ReadingLibraryScreenProps): React.ReactElement`

- [ ] **Step 1: Write failing smoke test in `tests/uiSmoke.test.mjs`**

Test `ReadingLibraryScreen`:
1. Default mount renders `testID="reading-library-screen"`, `Tech Reading Library`, `0 / 22 READ`, and all 6 subject titles (`How the Internet Actually Works`, `Under the Hood of Computers`, `Databases & Storage Engines`, `Software Engineering & Architecture`, `Security & Auth Essentials`, `AI & Modern Tech`).
2. Mounting with `initialSubjectId="internet"` and `initialArticleId` of the first article renders the full Reading Page: `TL;DR`, interactive diagram, `WHY IT MATTERS`, `COMMON MYTH`, `Mark as Read (+15 XP)`, and zero practice/lesson buttons.

- [ ] **Step 2: Run test to verify failure**

Run: `node --test tests/uiSmoke.test.mjs`
Expected: FAIL (`ReadingLibraryScreen.tsx` not found).

- [ ] **Step 3: Implement `src/components/ReadingLibraryScreen.tsx`**

Implement:
- **Subjects Hub:** Top bar (`Tech Reading Library`, `X / 22 READ` pill, search `TextInput` with clear button). When `searchQuery.trim()` is empty: responsive 3/2/1-col grid of the 6 Subject Cards with accent strip, icon, title, tagline, article count, and progress bar. When searching: matching article cards across all subjects, or empty state with `Clear search` button.
- **Subject Reader (`>= 920px` 2-pane, `< 920px` stacked):**
  - Left article rail (desktop) / subject article list (mobile) with `← All Subjects`, subject progress bar, read checkmarks, and read minutes.
  - Reading canvas (`maxWidth: 760`, auto-scrolls to top on article switch): breadcrumb (`SUBJECT · X MIN READ`), `DisplayFont` title, accent-tinted `TL;DR` box, scannable prose sections + bullets, `<ReadingDiagramCard key={article.id} ... />`, `WHY IT MATTERS` + `COMMON MYTH` callout cards, and footer bar (`Mark as Read (+15 XP)` / `✓ Marked as Read` button + `Next Article →` button).
  - Calling `toggleReadingArticleRead(article.id)`: if `xpAwarded > 0`, play `playSuccessChime()` and invoke `onAwardReadXp(xpAwarded)`; otherwise play `playKeyClick()`.

- [ ] **Step 4: Run test to verify pass**

Run: `node --test tests/uiSmoke.test.mjs`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/ReadingLibraryScreen.tsx tests/uiSmoke.test.mjs
git commit -m "feat(library): implement ReadingLibraryScreen hub and 2-pane/mobile reader"
```

---

### Task 5: Navigation, Icon, Home Dock, Command Palette, App Wiring & E2E Verification

**Files:**
- Modify: `src/types/lesson.ts:67-83` (add `"library"` to `ViewMode`)
- Modify: `src/components/icons/navigationSvgs.ts` (add `"nav_library"` open-book SVG)
- Modify: `src/components/AppHeader.tsx` (add `LIBRARY` nav tab + mint accent in `getModeAccent`)
- Modify: `src/utils/mobileLayout.ts` & `src/components/MobileThumbNav.tsx` (add `Read` tab with `nav_library` icon)
- Modify: `src/utils/commandPalette.ts` (add `Tech Reading Library` navigation item)
- Modify: `src/components/HomeRadialCompass.tsx` & `src/components/HomeMenuScreen.tsx` (add `Library` pill in bottom dock)
- Modify: `src/app/index.tsx` (lazy-load `ReadingLibraryScreen`, render when `viewMode === "library"` passing `onAwardReadXp={(xp) => recordActiveDevSession(xp)}`, add SEO title/description & backdrop accent)
- Test: `tests/mobileLayout.test.mjs`, `tests/commandPalette.test.mjs`, `tests/e2e/browserLayout.e2e.mjs`

**Interfaces:**
- Consumes: `ReadingLibraryScreen` from `src/components/ReadingLibraryScreen.tsx`
- Produces: `"library"` integrated into `ViewMode`, `AppHeader`, `MobileThumbNav`, `CommandPalette`, `HomeRadialCompass` dock, and `src/app/index.tsx`.

- [ ] **Step 1: Update unit tests in `tests/mobileLayout.test.mjs` and `tests/commandPalette.test.mjs`**

Assert `MOBILE_NAV_ITEMS` includes `key: "library"` (`shortLabel: "Read"`) and `buildCommandPaletteItems` includes `id: "nav-library"` (`action: { type: "view_mode", mode: "library" }`).

- [ ] **Step 2: Run tests to verify failure**

Run: `node --test tests/mobileLayout.test.mjs tests/commandPalette.test.mjs`
Expected: FAIL.

- [ ] **Step 3: Wire `"library"` across `lesson.ts`, `navigationSvgs.ts`, `AppHeader.tsx`, `mobileLayout.ts`, `MobileThumbNav.tsx`, `commandPalette.ts`, `HomeRadialCompass.tsx`, `HomeMenuScreen.tsx`, and `src/app/index.tsx`**

Keep mobile thumb nav labels compact so all 6 tabs fit cleanly at `390px` with zero horizontal overflow. Wire `onAwardReadXp={(xp) => recordActiveDevSession(xp)}` in `src/app/index.tsx`.

- [ ] **Step 4: Add Playwright E2E assertions in `tests/e2e/browserLayout.e2e.mjs`**

Verify on desktop (`1280x800`): clicking `LIBRARY` opens `reading-library-screen`, clicking a subject opens the reader + interactive diagram, clicking `Mark as Read` updates read state, and horizontal overflow is `<= 1px`. Verify on mobile (`390x844`): opening `Read` tab renders `reading-library-screen` with zero horizontal overflow (`assertZeroMobileOverflow`).

- [ ] **Step 5: Run full verification suite (`npm run check` + `npm run test:e2e`)**

Run: `npm run check && npm run test:e2e`
Expected: `tsc --noEmit` 0 errors, `eslint . --max-warnings=0` 0 errors/warnings, all unit tests pass, `content:audit` passes, and all 3 Playwright E2E suites pass.

- [ ] **Step 6: Commit**

```bash
git add src/ tests/
git commit -m "feat(library): wire Reading Library into navigation, Home dock, command palette, and E2E"
```
