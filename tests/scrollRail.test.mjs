import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { loadTsModule } from "./helpers/loadTs.mjs";

const require = createRequire(import.meta.url);
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");

const {
  DEFAULT_EDGE_THRESHOLD,
  DEFAULT_MIN_THUMB_HEIGHT,
  computeScrollRailMetrics,
  dragDeltaToScrollOffset,
  railPointToScrollOffset,
  reconcileScrollClamp,
} = loadTsModule("src/utils/scrollRail.ts");

const { ThemeProvider } = loadTsModule("src/constants/themeContext.tsx");
const { default: ArcadeScrollRail } = loadTsModule(
  "src/components/ArcadeScrollRail.tsx",
);
const {
  default: StudioSidebar,
  SidebarCurriculumScrollPane,
} = loadTsModule("src/components/StudioSidebar.tsx");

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

test("ArcadeScrollRail hides when content fits inside viewport", () => {
  const html = renderToStaticMarkup(
    React.createElement(
      ThemeProvider,
      null,
      React.createElement(ArcadeScrollRail, {
        viewportHeight: 500,
        contentHeight: 420,
        scrollOffset: 0,
        accentColor: "#FFDE59",
        onRequestScrollTo: () => {},
        testID: "arcade-scroll-rail",
      }),
    ),
  );
  assert.equal(html, "");
});

test("ArcadeScrollRail renders recessed track and track-colored neon thumb when content overflows", () => {
  const html = renderToStaticMarkup(
    React.createElement(
      ThemeProvider,
      null,
      React.createElement(ArcadeScrollRail, {
        viewportHeight: 420,
        contentHeight: 1680,
        scrollOffset: 420,
        accentColor: "#FFDE59",
        onRequestScrollTo: () => {},
        testID: "arcade-scroll-rail",
      }),
    ),
  );
  assert.match(html, /data-testid="arcade-scroll-rail"/);
  assert.match(html, /data-testid="arcade-scroll-rail-thumb"/);
  assert.match(html, /rgb\(255, 222, 89\)|#FFDE59/i);
});

const SAMPLE_LESSONS = [
  {
    id: "py-1",
    track: "python_basics",
    order_index: 1,
    title: "Variables & Print",
    difficulty: "Easy",
    description: "",
    starter_code: "",
    solution_code: "",
    test_code: "",
    xp_reward: 25,
  },
  {
    id: "py-2",
    track: "python_basics",
    order_index: 2,
    title: "Decisions with if & else",
    difficulty: "Easy",
    description: "",
    starter_code: "",
    solution_code: "",
    test_code: "",
    xp_reward: 25,
  },
];

function createSidebarProps(overrides = {}) {
  return {
    isCompactStudio: false,
    sidebarCollapsed: false,
    mobileDrawerOpen: false,
    onCloseMobileDrawer: () => {},
    onBackToMap: () => {},
    activeTrack: "python_basics",
    isPremium: true,
    onSwitchTrack: () => {},
    completedCount: 1,
    currentLessons: SAMPLE_LESSONS,
    progressPercent: 50,
    loading: false,
    completedLessons: { "py-1": true },
    selectedLesson: SAMPLE_LESSONS[1],
    onSelectLesson: () => {},
    ...overrides,
  };
}

test("StudioSidebar desktop mode wraps full menu in one unified scroll container", () => {
  const html = renderToStaticMarkup(
    React.createElement(
      ThemeProvider,
      null,
      React.createElement(StudioSidebar, createSidebarProps()),
    ),
  );
  const scrollAttrIdx = html.indexOf('data-arcade-scroll-hidden="true"');
  const backIdx = html.indexOf("BACK TO SKILL MAP");
  const switchIdx = html.indexOf("SWITCH TRACK");
  const chaptersIdx = html.indexOf("CHAPTERS &amp; MODULES");

  assert.ok(scrollAttrIdx >= 0, "expected unified scroll container attribute");
  assert.ok(backIdx > scrollAttrIdx, "BACK TO SKILL MAP should live inside unified scroll container");
  assert.ok(switchIdx > scrollAttrIdx, "SWITCH TRACK should live inside unified scroll container");
  assert.ok(chaptersIdx > scrollAttrIdx, "CHAPTERS & MODULES should live inside unified scroll container");
});

test("StudioSidebar mobile drawer keeps header pinned above unified scroll container", () => {
  const html = renderToStaticMarkup(
    React.createElement(
      ThemeProvider,
      null,
      React.createElement(
        StudioSidebar,
        createSidebarProps({
          isCompactStudio: true,
          mobileDrawerOpen: true,
        }),
      ),
    ),
  );
  const drawerHeaderIdx = html.indexOf("Curriculum Modules");
  const closeBtnIdx = html.indexOf("✕");
  const scrollAttrIdx = html.indexOf('data-arcade-scroll-hidden="true"');
  const backIdx = html.indexOf("BACK TO SKILL MAP");
  const chaptersIdx = html.indexOf("CHAPTERS &amp; MODULES");

  assert.ok(drawerHeaderIdx >= 0, "expected drawer header");
  assert.ok(closeBtnIdx > drawerHeaderIdx, "expected drawer close button");
  assert.ok(scrollAttrIdx > closeBtnIdx, "drawer header should stay pinned above unified scroll container");
  assert.ok(backIdx > scrollAttrIdx, "BACK TO SKILL MAP should scroll inside mobile drawer");
  assert.ok(chaptersIdx > scrollAttrIdx, "CHAPTERS & MODULES should scroll inside mobile drawer");
});

test("reconcileScrollClamp clamps on content shrink, ignores elastic overscroll, and zeroes unmeasured state", () => {
  // Content shrinks (e.g. switching to shorter/loading track) while scrolled deep -> clamp & sync
  const shrunk = reconcileScrollClamp({
    scrollOffset: 900,
    prevMaxScrollOffset: 1200,
    nextViewportHeight: 400,
    nextContentHeight: 700,
  });
  assert.equal(shrunk.nextMaxScrollOffset, 300);
  assert.equal(shrunk.clampedScrollOffset, 300);
  assert.equal(shrunk.shouldSyncNativeScroll, true);

  // Elastic bottom overscroll (scrollOffset > max, but max did NOT shrink) -> do NOT fight bounce
  const overscroll = reconcileScrollClamp({
    scrollOffset: 840,
    prevMaxScrollOffset: 800,
    nextViewportHeight: 400,
    nextContentHeight: 1200,
  });
  assert.equal(overscroll.nextMaxScrollOffset, 800);
  assert.equal(overscroll.clampedScrollOffset, 800);
  assert.equal(overscroll.shouldSyncNativeScroll, false);

  // Unmeasured dimensions -> fall back to 0 rather than leaking stale scrollOffset
  const unmeasured = reconcileScrollClamp({
    scrollOffset: 650,
    prevMaxScrollOffset: 800,
    nextViewportHeight: 0,
    nextContentHeight: 1200,
  });
  assert.equal(unmeasured.nextMaxScrollOffset, 0);
  assert.equal(unmeasured.clampedScrollOffset, 0);
  assert.equal(unmeasured.shouldSyncNativeScroll, false);
});

test("ArcadeScrollRail separates JS translateY positioning slot from native-driven scaleX Animated thumb", () => {
  const html = renderToStaticMarkup(
    React.createElement(
      ThemeProvider,
      null,
      React.createElement(ArcadeScrollRail, {
        viewportHeight: 420,
        contentHeight: 1680,
        scrollOffset: 420,
        accentColor: "#FFDE59",
        onRequestScrollTo: () => {},
        testID: "arcade-scroll-rail",
      }),
    ),
  );
  const slotIdx = html.indexOf('data-testid="arcade-scroll-rail-thumb-slot"');
  const thumbIdx = html.indexOf('data-testid="arcade-scroll-rail-thumb"');
  assert.ok(slotIdx >= 0, "expected dedicated outer thumb positioning slot");
  assert.ok(thumbIdx > slotIdx, "Animated thumb should be nested inside positioning slot");
});

test("StudioSidebar scopes scroll state to mounted SidebarCurriculumScrollPane", () => {
  assert.equal(typeof SidebarCurriculumScrollPane, "function");

  const collapsedDesktop = renderToStaticMarkup(
    React.createElement(
      ThemeProvider,
      null,
      React.createElement(
        StudioSidebar,
        createSidebarProps({ sidebarCollapsed: true }),
      ),
    ),
  );
  assert.equal(collapsedDesktop, "");

  const closedMobile = renderToStaticMarkup(
    React.createElement(
      ThemeProvider,
      null,
      React.createElement(
        StudioSidebar,
        createSidebarProps({ isCompactStudio: true, mobileDrawerOpen: false }),
      ),
    ),
  );
  assert.equal(closedMobile, "");
});
