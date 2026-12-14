# Sidebar Unified Scroll & Tactile Arcade Scroll Rail Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the entire left `StudioSidebar` menu scroll as one unified list and pair it with a custom, interactive, theme-reactive Tactile Arcade Scroll Rail along its right edge.

**Architecture:** Extract pure scroll-rail geometry and drag/click math into `src/utils/scrollRail.ts`, build a cross-platform `ArcadeScrollRail` React Native component in `src/components/ArcadeScrollRail.tsx` (track-colored neon thumb with ink border, tactile grip notches, hover/drag emphasis, click-to-jump, and drag-to-scrub on Web and Native), and refactor `src/components/StudioSidebar.tsx` to wrap the full menu in one `ScrollView` with hidden native scrollbars and subtle top/bottom edge cues.

**Tech Stack:** Expo SDK 58, React 19, React Native 0.88 / React Native Web, TypeScript, Node built-in test runner (`node --test`).

**Spec:** `docs/superpowers/specs/2026-12-14-sidebar-arcade-scroll-rail-design.md`

## Global Constraints

- Cross-platform Expo (Web + iOS/Android native): build with React Native primitives (`ScrollView`, `Animated`, `PanResponder` + Web pointer/mouse handling), no web-only scrollbar reliance.
- Theme-reactive via `useTheme()` / `useThemedStyles()` and `TrackThemes[activeTrack].stickerBg` across all 4 studio palettes (`arcade`, `matcha`, `amber`, `sakura`) and both light and dark modes.
- No double scrollbars: native OS vertical scroll indicator must remain hidden on Web (Chrome, Safari, Firefox) and iOS/Android.
- Reserve clean right-side gutter spacing so sidebar cards and hover-lift animations never clip into or overlap the rail.
- Keep the mobile drawer header (`Curriculum Modules` + `✕`) pinned above the unified scroll area.
- Pure scroll-rail math unit-tested via `npm test`, and full `npm run check` (`typecheck`, `lint:ci`, `test`, `content:audit`) passes.

## Review Focus

- **Global CSS `*::-webkit-scrollbar` override on Web:** `src/global.css` sets global scrollbar styles; the unified `ScrollView` must explicitly suppress native scrollbars via a dedicated attribute/rule so no double scrollbar appears.
- **Overscroll / rubber-band offsets (`scrollOffset < 0` or `> maxScrollOffset`):** `computeScrollRailMetrics` must clamp `progress` to `[0, 1]` and `thumbOffset` to `[0, maxThumbOffset]` so the thumb never leaves the rail bounds.
- **Zero, negative, NaN, or non-overflowing dimensions (`contentHeight <= viewportHeight`):** Metrics must safely return `canScroll: false`, `maxScrollOffset: 0`, and zero `NaN` values, and `ArcadeScrollRail` must render `null`.
- **Track switch or loading state shrinking content while scrolled deep:** When `activeTrack` changes or `maxScrollOffset` shrinks below current `scrollOffset`, the sidebar must clamp/reset scroll cleanly without stale thumb offsets.
- **Web drag cursor drifting horizontally off the narrow rail:** Dragging the thumb on Web must attach `window` `mousemove`/`mouseup` listeners (cleaned up on release and unmount) so scrubbing stays locked until release.

---

### Task 1: Scroll Rail Geometry Utilities

**Files:**
- Create: `src/utils/scrollRail.ts`
- Test: `tests/scrollRail.test.mjs`

**Interfaces:**
- Consumes: none (pure TypeScript module).
- Produces:
  - `DEFAULT_MIN_THUMB_HEIGHT: number` (`36`)
  - `DEFAULT_EDGE_THRESHOLD: number` (`6`)
  - `ScrollRailInput`: `{ viewportHeight: number; contentHeight: number; scrollOffset: number; trackHeight: number; minThumbHeight?: number; edgeThreshold?: number }`
  - `ScrollRailMetrics`: `{ canScroll: boolean; maxScrollOffset: number; progress: number; thumbHeight: number; thumbOffset: number; maxThumbOffset: number; showTopFade: boolean; showBottomFade: boolean }`
  - `computeScrollRailMetrics(input: ScrollRailInput): ScrollRailMetrics`
  - `railPointToScrollOffset(params: { pointY: number; trackHeight: number; thumbHeight: number; maxScrollOffset: number }): number`
  - `dragDeltaToScrollOffset(params: { startScrollOffset: number; deltaY: number; maxScrollOffset: number; maxThumbOffset: number }): number`

- [ ] **Step 1: Write the failing unit tests in `tests/scrollRail.test.mjs`**

```javascript
import assert from "node:assert/strict";
import test from "node:test";
import { loadTsModule } from "./helpers/loadTs.mjs";

const {
  DEFAULT_EDGE_THRESHOLD,
  DEFAULT_MIN_THUMB_HEIGHT,
  computeScrollRailMetrics,
  dragDeltaToScrollOffset,
  railPointToScrollOffset,
} = loadTsModule("src/utils/scrollRail.ts");

test("computeScrollRailMetrics returns canScroll=false when content fits or dimensions are invalid", () => {
  const fits = computeScrollRailMetrics({
    viewportHeight: 500,
    contentHeight: 480,
    scrollOffset: 0,
    trackHeight: 488,
  });
  assert.equal(fits.canScroll, false);
  assert.equal(fits.maxScrollOffset, 0);
  assert.equal(fits.showTopFade, false);
  assert.equal(fits.showBottomFade, false);

  const invalid = computeScrollRailMetrics({
    viewportHeight: 0,
    contentHeight: Number.NaN,
    scrollOffset: -20,
    trackHeight: 0,
  });
  assert.equal(invalid.canScroll, false);
  assert.equal(invalid.thumbHeight, 0);
  assert.equal(invalid.thumbOffset, 0);
});

test("computeScrollRailMetrics calculates proportional thumb size, clamps min thumb height, and sets edge fades", () => {
  const mid = computeScrollRailMetrics({
    viewportHeight: 400,
    contentHeight: 1600,
    scrollOffset: 600,
    trackHeight: 380,
  });
  assert.equal(mid.canScroll, true);
  assert.equal(mid.maxScrollOffset, 1200);
  assert.equal(mid.progress, 0.5);
  assert.equal(mid.thumbHeight, 95);
  assert.equal(mid.maxThumbOffset, 285);
  assert.equal(mid.thumbOffset, 142.5);
  assert.equal(mid.showTopFade, true);
  assert.equal(mid.showBottomFade, true);

  const veryTall = computeScrollRailMetrics({
    viewportHeight: 300,
    contentHeight: 9000,
    scrollOffset: 0,
    trackHeight: 280,
  });
  assert.equal(veryTall.thumbHeight, DEFAULT_MIN_THUMB_HEIGHT);
  assert.equal(veryTall.showTopFade, false);
  assert.equal(veryTall.showBottomFade, true);
});

test("computeScrollRailMetrics clamps negative and past-max overscroll offsets", () => {
  const topBounce = computeScrollRailMetrics({
    viewportHeight: 400,
    contentHeight: 1200,
    scrollOffset: -45,
    trackHeight: 360,
  });
  assert.equal(topBounce.progress, 0);
  assert.equal(topBounce.thumbOffset, 0);
  assert.equal(topBounce.showTopFade, false);
  assert.equal(topBounce.showBottomFade, true);

  const bottomBounce = computeScrollRailMetrics({
    viewportHeight: 400,
    contentHeight: 1200,
    scrollOffset: 950,
    trackHeight: 360,
  });
  assert.equal(bottomBounce.progress, 1);
  assert.equal(bottomBounce.thumbOffset, bottomBounce.maxThumbOffset);
  assert.equal(bottomBounce.showTopFade, true);
  assert.equal(bottomBounce.showBottomFade, false);

  assert.equal(DEFAULT_EDGE_THRESHOLD, 6);
});

test("railPointToScrollOffset centers the thumb on click point and clamps to scroll bounds", () => {
  assert.equal(
    railPointToScrollOffset({
      pointY: 0,
      trackHeight: 300,
      thumbHeight: 60,
      maxScrollOffset: 1000,
    }),
    0,
  );
  assert.equal(
    railPointToScrollOffset({
      pointY: 150,
      trackHeight: 300,
      thumbHeight: 60,
      maxScrollOffset: 1000,
    }),
    500,
  );
  assert.equal(
    railPointToScrollOffset({
      pointY: 320,
      trackHeight: 300,
      thumbHeight: 60,
      maxScrollOffset: 1000,
    }),
    1000,
  );
});

test("dragDeltaToScrollOffset converts vertical thumb drag into clamped scroll offset", () => {
  assert.equal(
    dragDeltaToScrollOffset({
      startScrollOffset: 200,
      deltaY: 60,
      maxScrollOffset: 1000,
      maxThumbOffset: 240,
    }),
    450,
  );
  assert.equal(
    dragDeltaToScrollOffset({
      startScrollOffset: 50,
      deltaY: -100,
      maxScrollOffset: 1000,
      maxThumbOffset: 240,
    }),
    0,
  );
  assert.equal(
    dragDeltaToScrollOffset({
      startScrollOffset: 900,
      deltaY: 120,
      maxScrollOffset: 1000,
      maxThumbOffset: 240,
    }),
    1000,
  );
  assert.equal(
    dragDeltaToScrollOffset({
      startScrollOffset: 100,
      deltaY: 20,
      maxScrollOffset: 0,
      maxThumbOffset: 0,
    }),
    0,
  );
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/scrollRail.test.mjs`
Expected: FAIL because `src/utils/scrollRail.ts` does not exist yet.

- [ ] **Step 3: Implement `src/utils/scrollRail.ts`**

Create `src/utils/scrollRail.ts` exporting `DEFAULT_MIN_THUMB_HEIGHT = 36`, `DEFAULT_EDGE_THRESHOLD = 6`, `ScrollRailInput`, `ScrollRailMetrics`, `computeScrollRailMetrics`, `railPointToScrollOffset`, and `dragDeltaToScrollOffset`. Sanitize non-finite/negative inputs via a small internal `safePositive` helper; compute `maxScrollOffset = Math.max(0, contentHeight - viewportHeight)`, `canScroll = maxScrollOffset > 1 && trackHeight > 0`, `thumbHeight = Math.min(trackHeight, Math.max(Math.min(minThumbHeight, trackHeight), (viewportHeight / contentHeight) * trackHeight))`, `maxThumbOffset = Math.max(0, trackHeight - thumbHeight)`, clamped `progress` in `[0, 1]`, and `showTopFade = clampedOffset > edgeThreshold` / `showBottomFade = maxScrollOffset - clampedOffset > edgeThreshold`.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/scrollRail.test.mjs`
Expected: PASS (all 5 tests pass).

- [ ] **Step 5: Commit**

```bash
git add src/utils/scrollRail.ts tests/scrollRail.test.mjs
git commit -m "feat: add scroll rail geometry math utilities"
```

---

### Task 2: Reusable `ArcadeScrollRail` Component

**Files:**
- Create: `src/components/ArcadeScrollRail.tsx`
- Modify: `tests/scrollRail.test.mjs`

**Interfaces:**
- Consumes:
  - `computeScrollRailMetrics`, `railPointToScrollOffset`, `dragDeltaToScrollOffset` from `../utils/scrollRail`
  - `useTheme`, `useThemedStyles` from `../constants/themeContext`
  - `HardShadowSm`, `StudioThemeColors` from `../constants/theme`
- Produces:
  - Default export `ArcadeScrollRail(props: ArcadeScrollRailProps): React.ReactElement | null`
  - `ArcadeScrollRailProps`:
    ```ts
    export interface ArcadeScrollRailProps {
      viewportHeight: number;
      contentHeight: number;
      scrollOffset: number;
      accentColor: string;
      onRequestScrollTo: (offsetY: number) => void;
      topInset?: number;
      bottomInset?: number;
      testID?: string;
    }
    ```

- [ ] **Step 1: Add failing component smoke tests to `tests/scrollRail.test.mjs`**

Append tests using `react` and `react-dom/server` (`renderToStaticMarkup` wrapped in `ThemeProvider`) matching `tests/uiSmoke.test.mjs`:
- Renders empty markup when `contentHeight <= viewportHeight`.
- Renders rail and thumb with `accentColor` (`#FFDE59`) and `data-testid="arcade-scroll-rail"` when `contentHeight > viewportHeight`.

- [ ] **Step 2: Run test to verify the new smoke tests fail**

Run: `node --test tests/scrollRail.test.mjs`
Expected: FAIL because `src/components/ArcadeScrollRail.tsx` does not exist yet.

- [ ] **Step 3: Implement `src/components/ArcadeScrollRail.tsx`**

Build `ArcadeScrollRail` with:
- Track height derived from `Math.max(0, viewportHeight - topInset - bottomInset)` and metrics from `computeScrollRailMetrics`. Returns `null` when `!metrics.canScroll`.
- Tactile Arcade visuals:
  - Hit target rail container (`width: 18`, positioned `right: 4`, `top: topInset`, `bottom: bottomInset`) so grabbing/clicking feels effortless without crowding sidebar cards.
  - Recessed inner track groove (`width: 9`, centered in hit container, `borderRadius: 6`, `backgroundColor: colors.bg`, `borderWidth: 1.5`, `borderColor: colors.borderSubtle`).
  - Track-colored neon thumb (`backgroundColor: accentColor`, `borderWidth: 1.5`, `borderColor: colors.ink`, `borderRadius: 5`, `HardShadowSm`, and 3 crisp `1.5px` ink tactile grip ridges centered inside the thumb).
  - Hover & active drag spring animation (`Animated.spring` on `emphasisAnim`) gently scaling thumb width slightly (`scaleX: 1 -> 1.18`), brightening border/shadow, and switching web cursor between `grab` and `grabbing` (with a soft accent glow shadow on web while hovered/dragging).
- Pointer & touch scrubbing:
  - **Web:** Track `onMouseDown` computes local Y relative to the rail's `getBoundingClientRect().top`: if click lands on the thumb, start thumb drag (`startClientY`, `startScrollOffset`); if click lands on the empty track groove, jump immediately via `railPointToScrollOffset` and start dragging from the jumped offset. While dragging, attach `window` `mousemove` and `mouseup` listeners (and disable text selection on `document.body` only while active, restoring in `mouseup` and unmount cleanup) so horizontal cursor drift never drops the drag.
  - **Native (iOS/Android):** `PanResponder` handles tap-to-jump on grant and drag-to-scrub on move using `dragDeltaToScrollOffset`.
- Keep latest metrics/callback in a ref so active drag listeners never capture stale closures.

- [ ] **Step 4: Run tests and typecheck to verify Task 2 passes**

Run: `node --test tests/scrollRail.test.mjs && npm run typecheck`
Expected: PASS with 0 errors.

- [ ] **Step 5: Commit**

```bash
git add src/components/ArcadeScrollRail.tsx tests/scrollRail.test.mjs
git commit -m "feat: add interactive ArcadeScrollRail component"
```

---

### Task 3: Unified Sidebar Scroll & Edge Cues in `StudioSidebar`

**Files:**
- Modify: `src/global.css:29-51`
- Modify: `src/components/StudioSidebar.tsx:409-695`
- Modify: `tests/scrollRail.test.mjs`

**Interfaces:**
- Consumes:
  - `ArcadeScrollRail` from `./ArcadeScrollRail`
  - `computeScrollRailMetrics` from `../utils/scrollRail`
- Produces:
  - Updated `StudioSidebar` keeping identical `StudioSidebarProps` (zero caller changes required in `src/app/index.tsx`).

- [ ] **Step 1: Add failing `StudioSidebar` unified-scroll smoke tests to `tests/scrollRail.test.mjs`**

Add two render tests (wrapped in `ThemeProvider` via `renderToStaticMarkup`):
- Desktop sidebar (`isCompactStudio: false, sidebarCollapsed: false`): renders `BACK TO SKILL MAP`, `SWITCH TRACK`, `CHAPTERS & MODULES`, and the unified scroll container attribute `data-arcade-scroll-hidden="true"` inside a single outer scroll wrapper.
- Mobile drawer (`isCompactStudio: true, mobileDrawerOpen: true`): renders `Curriculum Modules` and `✕` outside/above the `data-arcade-scroll-hidden="true"` scroll container while `BACK TO SKILL MAP` and `CHAPTERS & MODULES` render inside it.

- [ ] **Step 2: Run test to verify the new `StudioSidebar` tests fail**

Run: `node --test tests/scrollRail.test.mjs`
Expected: FAIL because `StudioSidebar` does not yet render the unified `data-arcade-scroll-hidden="true"` scroll container.

- [ ] **Step 3: Suppress native Web scrollbars for opt-in containers in `src/global.css`**

Add immediately below `*::-webkit-scrollbar-thumb:hover` in `src/global.css`:
```css
[data-arcade-scroll-hidden='true'] {
  scrollbar-width: none !important;
  -ms-overflow-style: none !important;
}

[data-arcade-scroll-hidden='true']::-webkit-scrollbar {
  display: none !important;
  width: 0 !important;
  height: 0 !important;
}
```

- [ ] **Step 4: Refactor `StudioSidebar.tsx` to unified scroll + `ArcadeScrollRail` + edge fade cues**

In `src/components/StudioSidebar.tsx`:
- Add refs & state in `StudioSidebar`:
  - `scrollViewRef = useRef<ScrollView | null>(null)`
  - `scrollOffset`, `viewportHeight`, `contentHeight` state
- Add a `useEffect` that clamps `scrollOffset` (and calls `scrollViewRef.current?.scrollTo({ y: clamped, animated: false })`) when `contentHeight` or `viewportHeight` shrinks below `scrollOffset`, and smoothly resets scroll to `0` when `activeTrack` changes while scrolled past the new bounds (or keep top visible when switching tracks? Resetting `scrollOffset` to `0` on `activeTrack` change isn't needed if user is already at the top clicking a track card; clamping handles track length changes cleanly without surprising jumps!).
- Update `renderCurriculumList()` to return a `<View style={styles.sidebarScrollShell}>` (`flex: 1, position: "relative", overflow: "hidden"`) containing:
  1. One unified `<ScrollView>` (`ref={scrollViewRef}`, `showsVerticalScrollIndicator={false}`, `scrollEventThrottle={16}`, `onScroll`, `onLayout`, `onContentSizeChange`, `contentContainerStyle={styles.sidebarScrollContent}`, and on Web `dataSet={{ "arcade-scroll-hidden": "true" }}` via spread/platform prop) wrapping:
     - `← BACK TO SKILL MAP` button
     - `SWITCH TRACK` + all 5 `SidebarTrackButton`s
     - `progressCard`
     - `CHAPTERS & MODULES` section title
     - The full loading / chapter banners / `SidebarModuleItem` list (no nested inner `ScrollView`)
  2. Top and bottom non-interactive (`pointerEvents="none"`) subtle scroll-edge fade cues driven by `computeScrollRailMetrics(...).showTopFade` and `showBottomFade`, using theme-reactive `colors.surface` translucent bands (plus a crisp subtle accent hairline on the edge) so both light & dark modes across all 4 palettes look intentional.
  3. `<ArcadeScrollRail>` overlaid along the right edge (`accentColor={currentTrackTheme.stickerBg}`, `onRequestScrollTo={(y) => scrollViewRef.current?.scrollTo({ y, animated: false })}`).
- Adjust `styles.sidebar` and `styles.mobileDrawer` padding so the rail hugs the right edge cleanly and `styles.sidebarScrollContent` reserves right padding (`paddingRight: 22`, `paddingLeft: 14`, `paddingTop: 14`, `paddingBottom: 20`; and in `mobileDrawer`, `drawerHeader` keeps horizontal padding `14` pinned above `sidebarScrollShell`).

- [ ] **Step 5: Run full verification suite**

Run: `npm run check`
Expected: `typecheck`, `lint:ci`, `test` (including all new tests in `tests/scrollRail.test.mjs` and existing `uiSmoke.test.mjs`), and `content:audit` all PASS with 0 errors and 0 warnings.

- [ ] **Step 6: Commit**

```bash
git add src/global.css src/components/StudioSidebar.tsx tests/scrollRail.test.mjs
git commit -m "feat: unify StudioSidebar scrolling with Tactile Arcade Scroll Rail"
```
