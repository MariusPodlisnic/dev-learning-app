import assert from "node:assert/strict";
import test from "node:test";
import { openAppInBrowser } from "./helpers/playwrightHarness.mjs";

async function measureAccountHeaderBoxes(page) {
  return page.evaluate(() => {
    function findBoxContainer(startNode) {
      let cur = startNode;
      while (cur && cur !== document.body) {
        const cs = window.getComputedStyle(cur);
        const bw = parseFloat(cs.borderTopWidth || "0");
        const rect = cur.getBoundingClientRect();
        if (bw >= 1.5 && rect.height >= 26 && rect.height <= 48 && rect.width >= 32) {
          return {
            x: rect.x,
            y: rect.y,
            width: rect.width,
            height: rect.height,
            right: rect.right,
            bottom: rect.bottom,
          };
        }
        cur = cur.parentElement;
      }
      return null;
    }

    const brandEl = document.querySelector('[aria-label="Go to Devy Home Menu"]');
    let headerEl = brandEl?.parentElement;
    while (headerEl && headerEl.parentElement && headerEl.getBoundingClientRect().width < window.innerWidth - 20) {
      headerEl = headerEl.parentElement;
    }
    const headerHeight = headerEl ? headerEl.getBoundingClientRect().height : 0;

    function boxForSelector(selector) {
      const el = document.querySelector(selector);
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      return {
        x: rect.x,
        y: rect.y,
        width: rect.width,
        height: rect.height,
        right: rect.right,
        bottom: rect.bottom,
      };
    }

    const profBtn = document.querySelector('[aria-label="Open Profile and Stats"]');
    const boxes = {
      profile: profBtn?.children?.[0] ? findBoxContainer(profBtn.children[0]) : null,
      streak: profBtn?.children?.[1] ? findBoxContainer(profBtn.children[1]) : null,
      achievements: boxForSelector('[aria-label="Open Achievements Trophy Hall"]'),
      leaderboard: boxForSelector('[aria-label="Open Weekly League Leaderboard"]'),
      pro: boxForSelector('[aria-label="Upgrade to Devy Pro"]'),
      save: boxForSelector('[aria-label="Save progress and sign in"]'),
    };
    const trays = {
      coding: boxForSelector('[data-testid="header-tray-coding"]'),
      settings: boxForSelector('[data-testid="header-tray-settings"]'),
      account: boxForSelector('[data-testid="header-tray-account"]'),
    };

    return {
      boxes,
      trays,
      headerHeight,
      overflowX: document.documentElement.scrollWidth - window.innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    };
  });
}

test("Desktop browser layout: header boxes align uniformly, themes toggle, and lazy arenas render cleanly", async () => {
  const session = await openAppInBrowser({
    viewport: { width: 1280, height: 800 },
    pathName: "/",
  });

  try {
    const { page, pageErrors } = session;
    // Root URL (/) lands on the Lo-Fi Arcade Orbit Showcase first, then teleports to HOME on Begin Your Adventure
    await page.waitForSelector("text=Begin Your Adventure", { timeout: 15000 });
    const landingOverflowX = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    assert.ok(landingOverflowX <= 1, `Expected no overflow on default Showcase landing, got ${landingOverflowX}`);
    await page.getByLabel("Begin Your Adventure", { exact: true }).click();

    await page.waitForSelector("text=UPGRADE TO PRO", { timeout: 10000 });
    await page.waitForSelector("text=LEADERBOARD", { timeout: 10000 });

    const metrics = await measureAccountHeaderBoxes(page);
    assert.ok(
      metrics.overflowX <= 1,
      `Expected no desktop horizontal overflow, got scrollWidth=${metrics.scrollWidth}, innerWidth=${metrics.innerWidth}`,
    );
    assert.ok(
      metrics.headerHeight > 0 && metrics.headerHeight <= 130,
      `Expected slim 2-row tray desktop header <= 130px tall, got ${metrics.headerHeight}px`,
    );

    // Row 1 holds nav + settings trays side-by-side; Row 2 holds account tray cleanly below
    assert.ok(
      metrics.trays.coding && metrics.trays.settings && metrics.trays.account,
      `Expected all 3 categorized trays to render, got ${JSON.stringify(metrics.trays)}`,
    );
    assert.ok(
      Math.abs(metrics.trays.coding.y - metrics.trays.settings.y) <= 6,
      `Expected nav and settings trays to share Row 1, got y=${metrics.trays.coding.y} vs ${metrics.trays.settings.y}`,
    );
    assert.ok(
      metrics.trays.coding.right < metrics.trays.settings.x,
      `Expected SETTINGS tray to sit to the right of nav tray on Row 1`,
    );
    assert.ok(
      metrics.trays.account.y > metrics.trays.coding.y + 30,
      `Expected account tray to sit cleanly on Row 2 below Row 1`,
    );

    for (const key of [
      "profile",
      "streak",
      "achievements",
      "leaderboard",
      "pro",
      "save",
    ]) {
      assert.ok(metrics.boxes[key], `Expected bounding box for ${key}`);
      assert.ok(
        metrics.boxes[key].height >= 34,
        `Expected comfy clickable button height >= 34px for ${key}, got ${metrics.boxes[key].height}px`,
      );
    }

    // All 6 Account & Rank telemetry cards align cleanly on Row 2 with matched heights and strict horizontal order
    const accountTops = [
      metrics.boxes.profile.y,
      metrics.boxes.streak.y,
      metrics.boxes.achievements.y,
      metrics.boxes.leaderboard.y,
      metrics.boxes.pro.y,
      metrics.boxes.save.y,
    ];
    assert.ok(
      Math.max(...accountTops) - Math.min(...accountTops) <= 4,
      `All Account & Rank boxes should align on Row 2, got y=${JSON.stringify(accountTops)}`,
    );
    assert.ok(metrics.boxes.profile.x < metrics.boxes.streak.x);
    assert.ok(metrics.boxes.streak.x < metrics.boxes.achievements.x);
    assert.ok(metrics.boxes.achievements.x < metrics.boxes.leaderboard.x);
    assert.ok(metrics.boxes.leaderboard.x < metrics.boxes.pro.x);
    assert.ok(metrics.boxes.pro.x < metrics.boxes.save.x);

    // HOME Main Menu showcases the full-bleed edge-to-edge 7-Slice Studio Compass centerpiece (no visible background)
    await page.getByTestId("home-radial-compass").waitFor({ timeout: 10000 });
    const compassRect = await page
      .getByTestId("home-radial-compass")
      .boundingBox();
    assert.ok(compassRect, "Expected full-bleed compass bounding box");
    assert.ok(
      compassRect.x <= 1 && compassRect.x + compassRect.width >= 1279,
      `Expected edge-to-edge desktop compass width, got x=${compassRect.x}, width=${compassRect.width}`,
    );
    assert.ok(
      compassRect.y + compassRect.height >= 798,
      `Expected full-height desktop compass filling to bottom edge, got bottom=${compassRect.y + compassRect.height}`,
    );
    await page.getByLabel("Open Skill Map Roadmap").waitFor({ timeout: 5000 });
    await page.getByLabel("Select Mini-Game Arcade").click();
    await page.waitForSelector("text=INSERT COIN", { timeout: 5000 });
    await page.getByLabel("Select SQL & Databases").click();
    await page.waitForSelector("text=QUERY SQL", { timeout: 5000 });
    // Clicking the center hub title deselects back to idle Devy Home
    await page.getByLabel("Deselect compass section").click();
    await page.getByTestId("compass-hub-title").waitFor({ timeout: 5000 });
    const resetHubTitle = await page.getByTestId("compass-hub-title").innerText();
    assert.equal(resetHubTitle.trim(), "Devy");

    // Selecting a track section and clicking it again teleports directly to the Skill Map Roadmap on that track's next lesson
    await page.getByLabel("Select System Architecture").click();
    await page.waitForSelector("text=EXPLORE SYSTEMS", { timeout: 5000 });
    await page.getByLabel("Select System Architecture").click();
    await page.getByTestId("roadmap-astral-chart").waitFor({ timeout: 5000 });
    await page.getByText("HOME").first().click();
    await page.getByTestId("home-radial-compass").waitFor({ timeout: 5000 });

    const homeCompassText = await page.getByTestId("home-radial-compass").innerText();
    assert.equal(homeCompassText.includes("DEV LOFT"), false);
    assert.equal(homeCompassText.includes("SPIN"), false);
    assert.equal(homeCompassText.includes("SHIELD"), false);

    // Switch to Skill Map to verify full-bleed Astral Star Chart + dark/light/palette theme response
    await page.getByText("SKILL MAP").first().click();
    await page.getByTestId("roadmap-astral-chart").waitFor({ timeout: 5000 });
    const roadmapRect = await page
      .getByTestId("roadmap-astral-chart")
      .boundingBox();
    assert.ok(roadmapRect, "Expected full-bleed roadmap bounding box");
    assert.ok(
      roadmapRect.x <= 1 && roadmapRect.x + roadmapRect.width >= 1279,
      `Expected edge-to-edge desktop roadmap width, got x=${roadmapRect.x}, width=${roadmapRect.width}`,
    );
    assert.ok(
      roadmapRect.y + roadmapRect.height >= 798,
      `Expected full-height desktop roadmap filling to bottom edge, got bottom=${roadmapRect.y + roadmapRect.height}`,
    );
    const roadmapText = await page.getByTestId("roadmap-astral-chart").innerText();
    assert.equal(roadmapText.includes("ASTRAL STAR CHART"), false);
    assert.equal(roadmapText.includes("Drag sky or hover to trace"), false);

    const darkMapBg = await page
      .getByTestId("roadmap-astral-chart")
      .evaluate((el) => window.getComputedStyle(el).backgroundColor);
    await page.getByLabel("Open Studio Settings and Themes").click();
    await page.waitForSelector("text=STUDIO SETTINGS", { timeout: 5000 });
    await page.waitForSelector("text=DISPLAY MODE", { timeout: 5000 });
    await page.waitForSelector("text=STUDIO THEME PALETTE", { timeout: 5000 });
    await page.getByLabel("Switch to Light Mode").click();
    await page.waitForTimeout(150);
    const lightMapBg = await page
      .getByTestId("roadmap-astral-chart")
      .evaluate((el) => window.getComputedStyle(el).backgroundColor);
    assert.notEqual(
      lightMapBg,
      darkMapBg,
      `Expected Astral Star Chart background to update between dark (${darkMapBg}) and light (${lightMapBg}) mode`,
    );

    // Switch palette to Matcha Cozy and verify Audio + Studio tabs inside Settings
    await page.getByText("Matcha Cozy").first().click();
    await page.waitForTimeout(100);
    await page.getByLabel("Settings tab: 🎧 AUDIO").click();
    await page.waitForSelector("text=LO-FI FOCUS RADIO", { timeout: 5000 });
    await page.waitForSelector("text=AMBIENT DESK MIXER", { timeout: 5000 });
    await page.waitForSelector("text=Soft Rain", { timeout: 5000 });
    await page.getByText("▶ PLAY RADIO").click();
    await page.getByLabel("Apply ambient preset 🌧️ Rainy Night").click();
    await page.waitForSelector("text=❚❚ MUTE MIX (3)", { timeout: 5000 });
    await page.waitForSelector("text=MECHANICAL KEYCAP TYPING", { timeout: 5000 });
    await page.getByLabel("Settings tab: ⚙️ STUDIO").click();
    await page.waitForSelector("text=DEVELOPER DISPLAY NAME", { timeout: 5000 });
    await page.waitForSelector("text=PYTHON ENGINE RUNTIME", { timeout: 5000 });
    await page.getByLabel("Close settings modal").click();

    // When both Lo-Fi + Ambient are playing, header shows ONE unified pause pill and never clips SETTINGS
    await page.waitForSelector("text=LO-FI + 3 MIX", { timeout: 5000 });
    const settingsBtnBox = await page
      .getByLabel("Open Studio Settings and Themes")
      .boundingBox();
    assert.ok(settingsBtnBox, "Expected SETTINGS button bounding box");
    assert.ok(
      settingsBtnBox.x + settingsBtnBox.width <= 1280,
      `Expected SETTINGS button not to clip off-screen when audio is playing, got right=${settingsBtnBox.x + settingsBtnBox.width}`,
    );
    await page.getByLabel("Pause active studio audio").click();
    await page.waitForTimeout(100);

    const matchaMapBg = await page
      .getByTestId("roadmap-astral-chart")
      .evaluate((el) => window.getComputedStyle(el).backgroundColor);
    assert.notEqual(
      matchaMapBg,
      lightMapBg,
      `Expected Astral Star Chart to update when switching to Matcha Cozy (${matchaMapBg} vs ${lightMapBg})`,
    );

    // Return to HOME Main Menu for Welcome, Daily Wisdom Board, and Compass checks
    await page.getByLabel("Open Devy Home Menu").click();
    await page.getByTestId("home-radial-compass").waitFor({ timeout: 5000 });

    const lightMetrics = await measureAccountHeaderBoxes(page);
    assert.ok(lightMetrics.overflowX <= 1);
    assert.ok(
      lightMetrics.boxes.achievements.x < lightMetrics.boxes.leaderboard.x &&
        lightMetrics.boxes.pro.x < lightMetrics.boxes.save.x,
      "Order should stay intact after switching theme and palette",
    );

    // Profile modal opens with Astral Dev Passport, Level 1 avatar, no excluded rank tagline, and working PNG card download
    await page.getByLabel("Open Profile and Stats").click();
    await page.waitForSelector("text=ASTRAL DEV PASSPORT", { timeout: 5000 });
    await page.waitForSelector("text=ILLUMINATED STAR CHART", { timeout: 5000 });
    await page.waitForSelector("text=VISA STAMPS", { timeout: 5000 });
    await page.waitForSelector("text=LVL 1", { timeout: 5000 });
    await page.waitForSelector("text=COZY PIXEL GARDEN · 12 WEEKS", { timeout: 5000 });
    await page.waitForSelector("text=SAVE PNG CARD", { timeout: 5000 });
    await page.getByTestId("astral-passport-tilt-stage").hover();
    const modalText = await page.locator("body").innerText();
    assert.ok(
      !modalText.includes("Professional StackOverflow archaeologist"),
      "Profile modal should exclude rank taglines",
    );
    const [pngDownload] = await Promise.all([
      page.waitForEvent("download", { timeout: 5000 }),
      page.getByLabel("Save visual PNG developer card").click(),
    ]);
    assert.ok(
      pngDownload.suggestedFilename().endsWith(".png"),
      `Expected PNG share card download, got ${pngDownload.suggestedFilename()}`,
    );
    await page.getByLabel("Close profile modal").click();

    // Switch to SKILL MAP and verify full-screen Interactive Astral Star Chart track switching, zoom, recenter, and chapter jump
    await page.getByText("SKILL MAP").first().click();
    await page.getByTestId("roadmap-astral-chart").waitFor({ timeout: 5000 });
    await page.getByLabel("Switch skill map to Algorithmic Mastery").click();
    await page.getByLabel("Switch skill map to Python Foundations").click();
    await page.getByLabel("Zoom in star chart").click();
    await page.waitForSelector("text=115%", { timeout: 5000 });
    await page.getByLabel("Center star chart on active mission").click();
    await page.waitForSelector("text=100%", { timeout: 5000 });
    await page.getByLabel(/^Jump star chart to Chapter II:/).click();
    await page.getByTestId("astral-star-inspector").waitFor({ timeout: 5000 });

    // Auth modal exposes OAuth buttons & Forgot Password reset flow
    await page.getByLabel("Save progress and sign in").click();
    await page.waitForSelector("text=GitHub", { timeout: 5000 });
    await page.waitForSelector("text=Google", { timeout: 5000 });
    await page.getByText("Forgot password?").first().click();
    await page.waitForSelector("text=Reset Your Password", { timeout: 5000 });
    await page.getByText("Send Reset Link", { exact: false }).waitFor({ timeout: 5000 });
    await page.getByLabel("Close authentication modal").click();

    // Secondary lazy-loaded arenas hydrate cleanly via React.lazy + Suspense
    await page.getByLabel("Open Achievements Trophy Hall").click();
    await page.waitForSelector("text=TROPHY HALL", { timeout: 10000 });

    // Dedicated top-level Leaderboard menu button opens Weekly League directly
    await page.getByLabel("Open Weekly League Leaderboard").click();
    await page.waitForSelector("text=TOP 3 WEEKLY PROMOTION ZONE", { timeout: 10000 });
    await page.waitForSelector("text=COZY GHOST RIVALS", { timeout: 5000 });

    // Dedicated Cozy Arcade Hub organizes all mini-games cleanly with 1-tap cartridge switching
    await page.getByLabel("Open Devy Mini-Game Arcade").click();
    await page.waitForSelector("text=Devy Mini-Game Arcade", { timeout: 10000 });
    const arcadeAlign = await page.evaluate(() => {
      const filterLabels = [
        "ALL GAMES (8)",
        "QUICK SPRINTS (3)",
        "MEMORY & RECALL (2)",
        "SANDBOX & BUILDS (3)",
      ];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const ys = {};
      let n;
      while ((n = walker.nextNode())) {
        const t = (n.nodeValue || "").trim();
        if (filterLabels.includes(t) && !ys[t] && n.parentElement) {
          ys[t] = Math.round(n.parentElement.getBoundingClientRect().y * 10) / 10;
        }
      }
      return ys;
    });
    const arcadeYVals = Object.values(arcadeAlign);
    assert.equal(arcadeYVals.length, 4, `Expected all 4 Arcade filter tabs, got ${JSON.stringify(arcadeAlign)}`);
    assert.ok(
      Math.max(...arcadeYVals) - Math.min(...arcadeYVals) <= 2,
      `Expected Arcade filter tab labels to align identically, got ${JSON.stringify(arcadeAlign)}`,
    );

    // Launch Cozy Mini-Builds (CART-05) and verify both quick tools AND 3-Stage Blueprints switch cleanly
    await page.getByLabel("Launch Cozy Mini-Builds").click();
    await page.waitForSelector("text=Password Strength Meter", { timeout: 10000 });
    await page.waitForSelector("text=LIVE PREVIEW WIDGET", { timeout: 5000 });
    await page.getByLabel("Select mini-build Mini URL Shortener").click();
    await page.waitForSelector("text=Mini URL Shortener", { timeout: 5000 });
    await page.getByLabel("Switch to 3-Stage Build-a-Tool Blueprints").click();
    await page.waitForSelector("text=Autocomplete Search Engine", { timeout: 5000 });
    await page.getByLabel("Select 3-stage blueprint Token-Bucket Rate Limiter").click();
    await page.waitForSelector("text=Stage 1: Token Refill Engine", { timeout: 5000 });
    await page.getByLabel("Select blueprint stage 3: Stage 3: Burst Traffic Simulator").click();
    await page.waitForSelector("text=Stage 3: Burst Traffic Simulator", { timeout: 5000 });

    // Switch to Python Playground (CART-06) directly via ArcadeSubNavBar and test template + saved snippet flow
    await page.getByLabel("Switch to Python Playground").click();
    await page.waitForSelector("text=PLAYGROUND.PY · FREE PYTHON 3.11 SCRATCHPAD", { timeout: 10000 });
    await page.waitForSelector("text=RUN PLAYGROUND", { timeout: 5000 });
    await page.getByLabel("Load ASCII Banner template").click();
    await page.getByLabel("Snippet name input").fill("Studio Banner");
    await page.getByLabel("Save current playground snippet").click();
    await page.waitForSelector("text=Studio Banner", { timeout: 5000 });

    // Switch to Code Refactor Golf (CART-07) and verify live Big-O Par updates when loading optimal solution
    await page.getByLabel("Switch to Code Refactor Golf").click();
    await page.waitForSelector("text=CART-07 · CODE REFACTOR & BIG-O GOLF", { timeout: 10000 });
    await page.waitForSelector("text=Hole 01: Two-Sum Hash Lookup", { timeout: 5000 });
    await page.getByLabel("Load optimal reference refactor").click();
    await page.waitForSelector("text=LIVE PAR: 8/8 LINES · O(n)", { timeout: 5000 });

    // Switch to Mock Tech Interview (CART-08), start Junior Loop, and inspect live 2-round workspace + rubric scorecard
    await page.getByLabel("Switch to Mock Tech Interview").click();
    await page.waitForSelector("text=CART-08 · MOCK TECHNICAL INTERVIEW SIMULATOR", { timeout: 10000 });
    await page.getByLabel("Start Junior Backend Loop: Stacks & Dedupe").click();
    await page.waitForSelector("text=Balanced Delimiter Validator", { timeout: 5000 });
    await page.getByLabel("Submit interview packet for grading").click();
    await page.waitForSelector("text=HIRING COMMITTEE PACKET", { timeout: 5000 });
    await page.getByLabel("Return to Interview Lobby").click();
    await page.waitForSelector("text=25-Minute Engineering Interview Loops", { timeout: 5000 });

    // Switch to Output Detective (CART-04), answer case 1, inspect trace breakdown, advance to case 2
    await page.getByLabel("Switch to Output Detective").click();
    await page.waitForSelector("text=CASE 1 OF 6", { timeout: 10000 });
    await page.getByLabel(/^Predict option A:/).first().click();
    await page.getByLabel("Next detective case").waitFor({ timeout: 5000 });
    await page.getByLabel("Next detective case").click();
    await page.waitForSelector("text=CASE 2 OF 6", { timeout: 5000 });

    await page.getByLabel("Switch to 60s Speed Blitz").click();
    await page.waitForSelector("text=60s", { timeout: 10000 });

    await page.getByLabel("Switch to Flashcards Concept Deck").click();
    await page.waitForSelector("text=Flashcards Deck", { timeout: 10000 });
    await page.waitForSelector("text=CARD 1 OF 8", { timeout: 5000 });
    await page.getByLabel("Flip flashcard to reveal answer").click();
    await page.waitForSelector("text=KEY ANSWER", { timeout: 5000 });
    await page.getByLabel("Mark card as mastered").click();
    await page.waitForSelector("text=CARD 2 OF 8", { timeout: 5000 });

    await page.getByLabel("Switch to Production Bug Hunt").click();
    await page.waitForSelector("text=BUG HUNT", { timeout: 10000 });
    await page.getByLabel("Back to Cozy Arcade Lobby").click();
    await page.waitForSelector("text=Devy Mini-Game Arcade", { timeout: 5000 });

    // Entering Code Studio from Skill Map works cleanly (focused Studio bar without full AppHeader clutter)
    await page.getByText("SKILL MAP").first().click();
    await page.getByTestId("roadmap-astral-chart").waitFor({ timeout: 5000 });
    await page.getByText("CODE STUDIO").first().click();
    await page.waitForSelector("text=SUBMIT CODE", { timeout: 10000 });
    await page.waitForSelector("text=▶ RUN", { timeout: 5000 });
    await page.waitForSelector("text=TRACE", { timeout: 5000 });

    // Studio Focus / Zen Mode toggles header & sidebar chrome cleanly
    await page.getByLabel("Enter Studio Focus Zen Mode").click();
    await page.waitForSelector("text=✕ EXIT ZEN", { timeout: 5000 });
    await page.getByLabel("Exit Studio Focus Zen Mode").click();
    await page.waitForSelector("text=⛶ ZEN", { timeout: 5000 });

    // Verify Code Studio workspace scrolls vertically (not static/locked)
    const studioScrollCheck = await page.evaluate(() => {
      const scrollEl = [...document.querySelectorAll("div")].find((d) => {
        const cs = window.getComputedStyle(d);
        return (
          (cs.overflowY === "auto" || cs.overflowY === "scroll") &&
          d.innerText.includes("SUBMIT CODE") &&
          d.scrollHeight > d.clientHeight
        );
      });
      if (!scrollEl) return { found: false, moved: false };
      scrollEl.scrollTop = 180;
      return { found: true, moved: scrollEl.scrollTop > 0 };
    });
    assert.ok(
      studioScrollCheck.found && studioScrollCheck.moved,
      `Expected Code Studio workspace to scroll vertically, got ${JSON.stringify(studioScrollCheck)}`,
    );

    // Keyboard Command Palette opens with Ctrl+K, filters commands, and jumps cleanly to Playground
    await page.keyboard.press("Control+k");
    await page.getByLabel("Quick command palette search").waitFor({ timeout: 5000 });
    await page.getByLabel("Quick command palette search").fill("playground");
    await page.getByLabel("Run command: Python Playground (playground.py)").click();
    await page.waitForSelector("text=PLAYGROUND.PY · FREE PYTHON 3.11 SCRATCHPAD", { timeout: 5000 });

    // Tech Reading Library opens from Header, renders 6 subjects, opens 2-pane reader + custom article icon + interactive diagram, marks article as read, and clicking LIBRARY again resets back to the main hub
    await page.getByLabel("Open Tech Reading Library").first().click();
    await page.getByTestId("reading-library-screen").waitFor({ timeout: 10000 });
    await page.waitForSelector("text=Tech Reading Library", { timeout: 5000 });
    await page.getByTestId("library-subject-internet").click();
    await page.waitForSelector("text=What Happens When You Type a URL", { timeout: 5000 });
    await page.getByTestId("article-hero-icon-lib_url_journey").waitFor({ timeout: 5000 });
    await page.getByTestId("reading-diagram-pipeline_steps").waitFor({ timeout: 5000 });
    await page.getByTestId("library-mark-read-btn").click();
    await page.waitForSelector("text=✓ Marked as Read", { timeout: 5000 });
    const libraryOverflowX = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    assert.ok(
      libraryOverflowX <= 1,
      `Expected no horizontal overflow in Reading Library, got ${libraryOverflowX}`,
    );
    await page.getByLabel("Open Tech Reading Library").first().click();
    await page.getByTestId("library-subject-internet").waitFor({ timeout: 5000 });
    await page.getByTestId("library-subject-everyday_tech").click();
    await page.waitForSelector("text=How GPS Pinpoints Your Location From Space", { timeout: 5000 });
    await page.getByTestId("article-hero-icon-lib_gps_satellites").waitFor({ timeout: 5000 });
    await page.getByLabel("Open Tech Reading Library").first().click();
    await page.waitForSelector("text=Tech Reading Library", { timeout: 5000 });

    assert.deepEqual(pageErrors, [], `Unexpected page errors: ${pageErrors.join("; ")}`);
  } finally {
    await session.close();
  }
});

test("Showcase route (/explore) renders Lo-Fi Arcade Orbit showcase cleanly and teleports to Home on Begin Your Adventure", async () => {
  const session = await openAppInBrowser({
    viewport: { width: 1280, height: 800 },
    pathName: "/explore",
  });

  try {
    const { page, pageErrors } = session;
    // Cosmic word-merge intro runs on entry without a Skip Intro button or loading bar before revealing Showcase options
    await page.getByTestId("showcase-cosmic-intro").waitFor({ timeout: 5000 });
    assert.equal(
      await page.getByLabel("Skip cosmic intro animation").count(),
      0,
    );
    await page.waitForSelector("text=Begin Your Adventure", { timeout: 15000 });
    await page.waitForSelector("text=Python 3.11 Studio", { timeout: 5000 });
    await page.waitForSelector("text=Visual Algorithm Lab", { timeout: 5000 });
    await page.waitForSelector("text=FREE TRACK", { timeout: 5000 });
    await page.waitForSelector("text=DEVY PRO", { timeout: 5000 });

    // Replay intro trigger restarts the cosmic opening cleanly without a Skip Intro button
    await page.getByLabel("Replay cosmic hologram intro").click();
    await page.getByTestId("showcase-cosmic-intro").waitFor({ timeout: 5000 });
    assert.equal(
      await page.getByLabel("Skip cosmic intro animation").count(),
      0,
    );
    await page.waitForSelector("text=Begin Your Adventure", { timeout: 15000 });

    const bodyText = await page.locator("body").innerText();
    assert.equal(bodyText.includes("LO-FI CODING STUDIO"), false);
    assert.equal(bodyText.includes("Cozy retro vibes meet serious engineering"), false);
    assert.equal(bodyText.includes("Six studio modes designed for deep flow"), false);
    assert.equal(bodyText.includes("Master Python from your very first variable"), false);
    assert.equal(bodyText.includes("Unlock the complete interview and backend architecture"), false);
    assert.equal(bodyText.includes("01 // KEY FEATURES"), false);
    assert.equal(bodyText.includes("02 // FREE & PRO TRACKS"), false);

    const overflowX = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    assert.ok(overflowX <= 1, `Expected no overflow on /explore, got ${overflowX}`);

    // Verify single signature Floating Lo-Fi Dev Island 3D WebGL hologram linked and rendered cleanly
    await page.waitForSelector(
      '[data-testid="showcase-orbit-backdrop"] [data-webgl-ready="1"][data-webgl-drawn="1"]',
      { timeout: 5000 },
    );
    const backdropCanvasCount = await page
      .getByTestId("showcase-orbit-backdrop")
      .locator("canvas")
      .count();
    assert.equal(backdropCanvasCount, 2);

    // Clicking Begin Your Adventure warps and teleports directly to HOME
    await page.getByLabel("Begin Your Adventure", { exact: true }).click();
    await page.getByTestId("home-radial-compass").waitFor({ timeout: 10000 });

    // Opening a URL-seeded Ghost Duel link bypasses Showcase directly into the duel arena with live Ghost Pace Bar
    const duelPayload = btoa(
      JSON.stringify({
        v: 1,
        m: "detective",
        n: "Nova",
        s: "det-20261121",
        sc: 5,
        t: 90,
      }),
    )
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/g, "");
    const baseOrigin = new URL(page.url()).origin;
    await page.goto(`${baseOrigin}/?duel=${duelPayload}`, { waitUntil: "networkidle" });
    await page.getByTestId("ghost-duel-pace-bar").waitFor({ timeout: 10000 });
    await page.waitForSelector("text=VS @NOVA", { timeout: 5000 });
    await page.waitForSelector("text=CASE 1 OF 6", { timeout: 5000 });
    assert.deepEqual(pageErrors, []);
  } finally {
    await session.close();
  }
});

test("Mobile viewport (390x844): PWA manifest, compact header, Quick Jump, Pixel Garden, and Arcade screens render with zero horizontal overflow", async () => {
  const session = await openAppInBrowser({
    viewport: { width: 390, height: 844 },
    pathName: "/",
  });

  async function assertZeroMobileOverflow(page, screenName) {
    const dims = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    assert.ok(
      dims.scrollWidth <= dims.innerWidth + 1,
      `Expected no horizontal overflow on ${screenName} at 390px, got scrollWidth=${dims.scrollWidth} (innerWidth=${dims.innerWidth})`,
    );
  }

  try {
    const { page, pageErrors } = session;
    // Root URL (/) opens the Lo-Fi Arcade Orbit Showcase first with zero horizontal overflow at 390px
    await page.waitForSelector("text=Begin Your Adventure", { timeout: 15000 });
    await assertZeroMobileOverflow(page, "Default Showcase Landing");
    await page.getByLabel("Begin Your Adventure", { exact: true }).click();

    await page.waitForSelector("text=GET PRO", { timeout: 10000 });
    await page.waitForSelector("text=LVL 1", { timeout: 5000 });

    // Verify installable PWA manifest link & valid JSON payload
    const manifestInfo = await page.evaluate(async () => {
      const link = document.querySelector('link[rel="manifest"]');
      const href = link ? link.getAttribute("href") : null;
      if (!href) return { href: null, ok: false };
      const resp = await fetch(href);
      const data = resp.ok ? await resp.json() : null;
      return {
        href,
        ok: resp.ok,
        display: data?.display,
        iconsCount: Array.isArray(data?.icons) ? data.icons.length : 0,
      };
    });
    assert.equal(manifestInfo.href, "/manifest.json");
    assert.equal(manifestInfo.ok, true);
    assert.equal(manifestInfo.display, "standalone");
    assert.ok(manifestInfo.iconsCount >= 2);

    const bodyText = await page.evaluate(() => document.body.innerText);
    assert.ok(bodyText.includes("ACHIEVEMENTS"));
    assert.ok(bodyText.includes("LEAGUE"));
    assert.ok(bodyText.includes("SETTINGS"));
    assert.ok(bodyText.includes("GET PRO"));
    await page.getByTestId("home-radial-compass").waitFor({ timeout: 5000 });
    const mobileCompassRect = await page
      .getByTestId("home-radial-compass")
      .boundingBox();
    assert.ok(mobileCompassRect, "Expected mobile full-bleed compass bounding box");
    assert.ok(
      mobileCompassRect.x <= 1 && mobileCompassRect.x + mobileCompassRect.width >= 389,
      `Expected edge-to-edge mobile compass width, got x=${mobileCompassRect.x}, width=${mobileCompassRect.width}`,
    );
    await assertZeroMobileOverflow(page, "Home Main Menu");

    // Mobile bottom thumb nav -> Full-bleed Skill Map fits cleanly at 390px
    await page.getByLabel("Skill Map", { exact: true }).click();
    await page.getByTestId("roadmap-astral-chart").waitFor({ timeout: 5000 });
    const mobileRoadmapRect = await page
      .getByTestId("roadmap-astral-chart")
      .boundingBox();
    assert.ok(mobileRoadmapRect, "Expected mobile full-bleed roadmap bounding box");
    assert.ok(
      mobileRoadmapRect.x <= 1 && mobileRoadmapRect.x + mobileRoadmapRect.width >= 389,
      `Expected edge-to-edge mobile roadmap width, got x=${mobileRoadmapRect.x}, width=${mobileRoadmapRect.width}`,
    );
    await assertZeroMobileOverflow(page, "Skill Map");
    await page.getByLabel("Home Menu", { exact: true }).click();
    await page.getByTestId("home-radial-compass").waitFor({ timeout: 5000 });

    // Mobile Quick-Jump button opens Command Palette cleanly without overflow
    await page.getByLabel("Open Quick Command Palette").click();
    await page.getByLabel("Quick command palette search").waitFor({ timeout: 5000 });
    await assertZeroMobileOverflow(page, "Command Palette Modal");
    await page.getByLabel("Close command palette", { exact: true }).click();

    // Profile modal + 12-Week Cozy Pixel Garden fit cleanly inside 390px phone viewport
    await page.getByLabel("Open Profile and Stats").click();
    await page.waitForSelector("text=COZY PIXEL GARDEN · 12 WEEKS", { timeout: 5000 });
    await assertZeroMobileOverflow(page, "Profile & Pixel Garden");
    await page.getByLabel("Close profile modal").click();

    // Mobile bottom thumb nav -> Arcade Hub + Mini-Builds + Output Detective + Playground
    await page.getByLabel("Cozy Arcade Hub").click();
    await page.waitForSelector("text=Devy Mini-Game Arcade", { timeout: 10000 });
    await assertZeroMobileOverflow(page, "Arcade Hub");

    await page.getByLabel("Launch Cozy Mini-Builds").click();
    await page.waitForSelector("text=Password Strength Meter", { timeout: 10000 });
    await assertZeroMobileOverflow(page, "Cozy Mini-Builds");
    await page.getByLabel("Switch to 3-Stage Build-a-Tool Blueprints").click();
    await page.waitForSelector("text=Autocomplete Search Engine", { timeout: 5000 });
    await assertZeroMobileOverflow(page, "3-Stage Build-a-Tool Blueprints");

    await page.getByLabel("Switch to Output Detective").click();
    await page.waitForSelector("text=CASE 1 OF 6", { timeout: 10000 });
    await assertZeroMobileOverflow(page, "Output Detective");

    await page.getByLabel("Switch to Python Playground").click();
    await page.waitForSelector("text=PLAYGROUND.PY · FREE PYTHON 3.11 SCRATCHPAD", { timeout: 10000 });
    await assertZeroMobileOverflow(page, "Python Playground");

    await page.getByLabel("Switch to Code Refactor Golf").click();
    await page.waitForSelector("text=CART-07 · CODE REFACTOR & BIG-O GOLF", { timeout: 10000 });
    await assertZeroMobileOverflow(page, "Code Refactor Golf");

    // Mobile bottom thumb nav -> Tech Reading Library fits cleanly at 390px and tapping Read again resets to the main Library hub
    await page.getByLabel("Tech Reading Library", { exact: true }).first().click();
    await page.getByTestId("reading-library-screen").waitFor({ timeout: 10000 });
    await assertZeroMobileOverflow(page, "Tech Reading Library (Hub)");
    await page.getByTestId("library-subject-internet").click();
    await page.waitForSelector("text=What Happens When You Type a URL", { timeout: 5000 });
    await page.getByText("What Happens When You Type a URL").first().click();
    await page.getByTestId("article-hero-icon-lib_url_journey").waitFor({ timeout: 5000 });
    await page.getByTestId("reading-diagram-pipeline_steps").waitFor({ timeout: 5000 });
    await assertZeroMobileOverflow(page, "Tech Reading Library (Article Reader)");
    await page.getByLabel("Tech Reading Library", { exact: true }).first().click();
    await page.getByTestId("library-subject-internet").waitFor({ timeout: 5000 });

    // Mobile bottom thumb nav -> Code Studio fits cleanly at 390px
    await page.getByLabel("Code Studio", { exact: true }).click();
    await page.waitForSelector("text=CODE EDITOR", { timeout: 10000 });
    await assertZeroMobileOverflow(page, "Code Studio (Lesson Pane)");
    await page.getByText("CODE EDITOR").first().click();
    await page.waitForSelector("text=SUBMIT CODE", { timeout: 5000 });
    await assertZeroMobileOverflow(page, "Code Studio (Editor Pane)");

    assert.deepEqual(pageErrors, [], `Unexpected mobile page errors: ${pageErrors.join("; ")}`);
  } finally {
    await session.close();
  }
});
