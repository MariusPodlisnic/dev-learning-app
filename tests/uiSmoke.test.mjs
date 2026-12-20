import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { loadTsModule } from "./helpers/loadTs.mjs";

const require = createRequire(import.meta.url);
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");

const { ThemeProvider } = loadTsModule("src/constants/themeContext.tsx");
const { default: MobileThumbNav } = loadTsModule("src/components/MobileThumbNav.tsx");
const { default: ArcadeHub, ArcadeSubNavBar } = loadTsModule("src/components/ArcadeHub.tsx");
const { default: AppHeader } = loadTsModule("src/components/AppHeader.tsx");
const { default: BlitzMistakeReviewCard } = loadTsModule(
  "src/components/BlitzMistakeReviewCard.tsx",
);
const { createSyntaxBlitzStyles } = loadTsModule(
  "src/components/syntaxBlitzStyles.ts",
);
const { default: SyntaxBlitzArena } = loadTsModule(
  "src/components/SyntaxBlitzArena.tsx",
);
const { default: AlgorithmVisualizerLab } = loadTsModule(
  "src/components/AlgorithmVisualizerLab.tsx",
);
const { default: StudioCodeEditor } = loadTsModule(
  "src/components/StudioCodeEditor.tsx",
);
const { default: BugHuntArena } = loadTsModule(
  "src/components/BugHuntArena.tsx",
);
const { default: LessonProblemPanel } = loadTsModule(
  "src/components/LessonProblemPanel.tsx",
);
const { default: VisualLessonPanel } = loadTsModule(
  "src/components/VisualLessonPanel.tsx",
);
const { default: RoadmapReviewCard } = loadTsModule(
  "src/components/RoadmapReviewCard.tsx",
);
const { default: SystemDesignLabPanel } = loadTsModule(
  "src/components/SystemDesignLabPanel.tsx",
);
const { getLessonEnrichment, mergeCurriculumLessons } = loadTsModule(
  "src/constants/curriculum.ts",
);
const { renderHighlightedPython } = loadTsModule(
  "src/components/FormattedText.tsx",
);
const { getDeveloperRank, MAX_DEVELOPER_LEVEL, default: ProfileStatsModal } = loadTsModule(
  "src/components/ProfileStatsModal.tsx",
);
const { default: StudioSettingsModal } = loadTsModule(
  "src/components/StudioSettingsModal.tsx",
);
const { default: RoadmapWelcomeCard } = loadTsModule(
  "src/components/RoadmapWelcomeCard.tsx",
);
const { default: RoadmapRetroTv, RETRO_TV_CHANNELS } = loadTsModule(
  "src/components/RoadmapRetroTv.tsx",
);
const { default: FlashcardsArena } = loadTsModule(
  "src/components/FlashcardsArena.tsx",
);
const { default: OutputDetectiveArena } = loadTsModule(
  "src/components/OutputDetectiveArena.tsx",
);
const { default: MiniBuildsArena } = loadTsModule(
  "src/components/MiniBuildsArena.tsx",
);
const { default: PythonScratchpad } = loadTsModule(
  "src/components/PythonScratchpad.tsx",
);
const { default: CommandPaletteModal } = loadTsModule(
  "src/components/CommandPaletteModal.tsx",
);
const { default: HomeMenuScreen } = loadTsModule(
  "src/components/HomeMenuScreen.tsx",
);
const { default: HomeWisdomFlapBoard } = loadTsModule(
  "src/components/HomeWisdomFlapBoard.tsx",
);
const { default: ShowcaseLandingScreen } = loadTsModule(
  "src/components/ShowcaseLandingScreen.tsx",
);
const { default: WeeklyLeaguePanel } = loadTsModule(
  "src/components/WeeklyLeaguePanel.tsx",
);
const {
  completeOnboarding,
  resetOnboardingForTesting,
} = loadTsModule("src/utils/userOnboarding.ts");
const { default: SuccessModal } = loadTsModule(
  "src/components/SuccessModal.tsx",
);
const { default: StreakMilestoneModal } = loadTsModule(
  "src/components/StreakMilestoneModal.tsx",
);
const { default: StudioErrorBoundary } = loadTsModule(
  "src/components/StudioErrorBoundary.tsx",
);
const { default: Auth } = loadTsModule("src/components/Auth.tsx");
const { StudioIcon } = loadTsModule("src/components/StudioIcon.tsx");
loadTsModule("src/hooks/useArenaRewards.ts");
loadTsModule("src/hooks/useLessonExecution.ts");
const { StudioColors } = loadTsModule("src/constants/theme.ts");

function renderThemed(element) {
  return renderToStaticMarkup(
    React.createElement(ThemeProvider, null, element),
  );
}

function visibleText(html) {
  return html
    .replace(/<svg[\s\S]*?<\/svg>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

test("MobileThumbNav renders all 5 destinations and marks Arcade active for mini-game modes", () => {
  const freeHtml = renderThemed(
    React.createElement(MobileThumbNav, {
      viewMode: "blitz",
      isPremium: false,
      onChangeViewMode: () => {},
    }),
  );
  const freeText = visibleText(freeHtml);

  for (const label of ["Home", "Map", "Studio", "Arcade", "Lab"]) {
    assert.ok(freeText.includes(label), `Missing MobileThumbNav label: ${label}`);
  }
  assert.ok(
    freeHtml.includes('aria-label="Cozy Arcade Hub" role="button" aria-selected="true"'),
    "Arcade tab should carry aria-selected=true when inside a mini-game like Speed Blitz",
  );

  const proHtml = renderThemed(
    React.createElement(MobileThumbNav, {
      viewMode: "algolab",
      isPremium: true,
      onChangeViewMode: () => {},
    }),
  );
  assert.ok(
    proHtml.includes(
      'aria-label="Algorithm Visual Lab" role="button" aria-selected="true"',
    ),
  );
  // Locked Lab icon differs cleanly from unlocked Lab microscope icon
  assert.notEqual(
    freeHtml.match(/aria-label="Algorithm Visual Lab"[\s\S]*?<\/button>/)?.[0],
    proHtml.match(/aria-label="Algorithm Visual Lab"[\s\S]*?<\/button>/)?.[0],
  );
});

test("AppHeader toggles desktop navigation vs compact phone header cleanly", () => {
  const baseProps = {
    viewMode: "roadmap",
    onChangeViewMode: () => {},
    pyodideReady: true,
    themeMode: "light",
    onToggleTheme: () => {},
    devRank: { level: 3, title: "Script Crafter" },
    streakCount: 4,
    isPremium: false,
    session: null,
    onOpenProfile: () => {},
    onOpenPaywall: () => {},
    onOpenAuth: () => {},
    onSignOut: () => {},
  };

  const desktopHtml = renderThemed(
    React.createElement(AppHeader, { ...baseProps, isCompactHeader: false }),
  );
  const desktopText = visibleText(desktopHtml);
  assert.ok(desktopText.includes("HOME"));
  assert.ok(desktopText.includes("SKILL MAP"));
  assert.ok(desktopText.includes("CODE STUDIO"));
  assert.ok(desktopText.includes("ARCADE"));
  assert.ok(desktopText.includes("ALGO LAB"));
  assert.ok(
    !desktopText.includes("SPEED BLITZ") && !desktopText.includes("FLASH DECK"),
    "Mini-games should live inside the dedicated Arcade Hub rather than cluttering the top menu",
  );
  assert.ok(desktopText.includes("ACHIEVEMENTS"));
  assert.ok(desktopText.includes("LEADERBOARD"));
  assert.ok(desktopText.includes("UPGRADE TO PRO"));
  assert.ok(desktopText.includes("SETTINGS"));
  assert.ok(
    !desktopText.includes("ACCOUNT & RANK") &&
      !desktopText.includes("CODING & LABS"),
    "Redundant tray kicker labels should stay removed for a cleaner header",
  );
  assert.ok(
    !desktopText.includes("THEMES") && !desktopText.includes("SFX"),
    "Cluttered loose Settings pills should be consolidated into the unified Settings menu",
  );
  assert.ok(
    desktopText.indexOf("ACHIEVEMENTS") < desktopText.indexOf("LEADERBOARD") &&
      desktopText.indexOf("LEADERBOARD") < desktopText.indexOf("UPGRADE TO PRO"),
    "Achievements and Leaderboard should precede the Pro box in Free mode",
  );

  const proHeaderHtml = renderThemed(
    React.createElement(AppHeader, {
      ...baseProps,
      isCompactHeader: false,
      isPremium: true,
    }),
  );
  const proDesktopText = visibleText(proHeaderHtml);
  assert.ok(proDesktopText.includes("PRO MEMBER"));
  assert.ok(
    proDesktopText.indexOf("ACHIEVEMENTS") < proDesktopText.indexOf("LEADERBOARD") &&
      proDesktopText.indexOf("LEADERBOARD") < proDesktopText.indexOf("PRO MEMBER"),
    "Achievements, Leaderboard, and Pro boxes should keep their order when switching to Pro",
  );
  const headerSvgs = proHeaderHtml.match(/<svg[\s\S]*?<\/svg>/g) || [];
  assert.ok(
    new Set(headerSvgs).size >= 9,
    "Desktop header should render unique custom SVGs for Devy, menu buttons, Account & Rank, Leaderboard, Pro Member, and Settings",
  );

  const mobileText = visibleText(
    renderThemed(
      React.createElement(AppHeader, { ...baseProps, isCompactHeader: true }),
    ),
  );
  assert.ok(
    !mobileText.includes("CODING & LABS"),
    "Compact mobile header should hide duplicate desktop nav row",
  );
  assert.ok(mobileText.includes("LEAGUE"));
  assert.ok(mobileText.includes("SETTINGS"));
  assert.ok(mobileText.includes("GET PRO"));
  assert.ok(mobileText.includes("4 D"));
});

test("BlitzMistakeReviewCard renders explanations when populated and empty state when cleared", () => {
  const styles = createSyntaxBlitzStyles(StudioColors);
  const populatedText = visibleText(
    renderThemed(
      React.createElement(BlitzMistakeReviewCard, {
        styles,
        cards: [
          {
            id: "py-1",
            deck: "python_basics",
            tag: "VARIABLES",
            prompt: "Assign 250 to xp",
            codeTemplate: "xp [ ___ ] 250",
            options: ["=", "==", "->", ":"],
            correctIndex: 0,
            explanation: "Use single = for assignment.",
          },
        ],
        onDismissCard: () => {},
        onClearAll: () => {},
        onBackToLobby: () => {},
      }),
    ),
  );
  assert.ok(populatedText.includes("MISTAKE REVIEW & EXPLANATIONS (1)"));
  assert.ok(populatedText.includes("xp = 250"));
  assert.ok(populatedText.includes("Use single = for assignment."));
  assert.ok(populatedText.includes("I READ EVERYTHING"));

  const emptyText = visibleText(
    renderThemed(
      React.createElement(BlitzMistakeReviewCard, {
        styles,
        cards: [],
        onDismissCard: () => {},
        onClearAll: () => {},
        onBackToLobby: () => {},
      }),
    ),
  );
  assert.ok(emptyText.includes("ALL CAUGHT UP"));
  assert.ok(emptyText.includes("BACK TO 60s BLITZ LOBBY"));
});

test("SyntaxBlitzArena, BugHuntArena, and AlgorithmVisualizerLab render full trees without crashing", () => {
  const blitzText = visibleText(
    renderThemed(
      React.createElement(SyntaxBlitzArena, {
        isPremium: true,
        onRequirePro: () => {},
        onAwardBlitzXp: () => {},
      }),
    ),
  );
  assert.ok(blitzText.includes("60-SECOND SYNTAX BLITZ"));
  assert.ok(blitzText.includes("PYTHON CORE"));
  assert.ok(blitzText.includes("ALGORITHMS & BIG-O"));
  assert.ok(blitzText.includes("SYSTEM DESIGN"));
  assert.ok(blitzText.includes("INSERT COIN"));

  const labText = visibleText(
    renderThemed(
      React.createElement(AlgorithmVisualizerLab, {
        isPremium: true,
        onRequirePro: () => {},
        onBackToMap: () => {},
      }),
    ),
  );
  assert.ok(labText.includes("Binary Search"));
  assert.ok(labText.includes("Recursion & Call Stack"));
  assert.ok(labText.includes("Min-Heap Priority Queue"));
  assert.ok(labText.includes("Dynamic Programming Grid"));
  assert.ok(labText.includes("System Design Flow"));

  const bugText = visibleText(
    renderThemed(
      React.createElement(BugHuntArena, {
        pyodideReady: true,
        isPremium: true,
        onRequirePro: () => {},
        onExecutePatch: async () => ({
          allPassed: true,
          results: [],
          stdout: "",
        }),
        onAwardBugHuntXp: () => {},
        solvedIncidents: {},
        renderHighlightedPython,
      }),
    ),
  );
  assert.ok(bugText.includes("Production Bug Hunt"));
  assert.ok(bugText.includes("DAILY SEED"));
});

test("StudioCodeEditor renders editor chrome, quick inserts, trace control, and assertion diff", () => {
  const editorText = visibleText(
    renderThemed(
      React.createElement(StudioCodeEditor, {
        selectedLesson: {
          id: "test-1",
          track: "python_basics",
          lesson_order: 1,
          title: "Test Module",
          description: "Test description",
          initial_code: "def solve():\n    pass",
          is_free: true,
        },
        code: "def solve():\n    return 41",
        onChangeCode: () => {},
        hasSavedDraft: true,
        pyodideReady: true,
        isExecuting: false,
        onTraceCode: () => {},
        onRunPlaygroundOnly: () => {},
        onRunPythonCode: () => {},
        bottomTab: "tests",
        onChangeBottomTab: () => {},
        output: "",
        onClearOutput: () => {},
        testResults: [
          {
            id: 1,
            input: "solve()",
            expected: "42",
            actual: "41",
            passed: false,
          },
        ],
        selectedTestIndex: 0,
        onSelectTestIndex: () => {},
      }),
    ),
  );
  assert.ok(editorText.includes("solution.py"));
  assert.ok(editorText.includes("⋯ TOOLS"));
  assert.ok(editorText.includes("DRAFT SAVED"));
  assert.ok(editorText.includes("# Comment"));
  assert.ok(!editorText.includes("EVAL"));

  // Desktop sticky mode keeps the symbol bar tucked away by default to maximize coding space
  const desktopEditorText = visibleText(
    renderThemed(
      React.createElement(StudioCodeEditor, {
        selectedLesson: {
          id: "test-desk",
          track: "python_basics",
          lesson_order: 1,
          title: "Test Desktop",
          description: "Desc",
          initial_code: "def solve():\n    pass",
          is_free: true,
        },
        code: "def solve():\n    return 42",
        onChangeCode: () => {},
        hasSavedDraft: false,
        pyodideReady: true,
        isExecuting: false,
        onRunPlaygroundOnly: () => {},
        onRunPythonCode: () => {},
        bottomTab: "tests",
        onChangeBottomTab: () => {},
        output: "",
        onClearOutput: () => {},
        testResults: null,
        selectedTestIndex: 0,
        onSelectTestIndex: () => {},
        isStickyDesktop: true,
      }),
    ),
  );
  assert.ok(desktopEditorText.includes("⋯ TOOLS"));
  assert.equal(desktopEditorText.includes("INSERT"), false);
  assert.equal(desktopEditorText.includes("25:00"), false);

  const { shouldUseInlineDrillVictory } = loadTsModule(
    "src/hooks/useLessonExecution.ts",
  );
  assert.equal(shouldUseInlineDrillVictory(0, false), false);
  assert.equal(shouldUseInlineDrillVictory(1, false), true);
  assert.equal(shouldUseInlineDrillVictory(2, true), false);

  const drillClearedText = visibleText(
    renderThemed(
      React.createElement(StudioCodeEditor, {
        selectedLesson: {
          id: "test-drill",
          track: "python_basics",
          lesson_order: 1,
          title: "Test Drill",
          description: "Desc",
          initial_code: "def solve():\n    pass",
          is_free: true,
        },
        code: "def solve():\n    return 42",
        onChangeCode: () => {},
        hasSavedDraft: false,
        pyodideReady: true,
        isExecuting: false,
        onRunPlaygroundOnly: () => {},
        onRunPythonCode: () => {},
        bottomTab: "tests",
        onChangeBottomTab: () => {},
        output: "",
        onClearOutput: () => {},
        testResults: null,
        selectedTestIndex: 0,
        onSelectTestIndex: () => {},
        drillClearBanner: {
          stageLabel: "DRILL 2/3 CLEARED",
          xpEarned: 35,
          nextStageLabel: "STAGE 3/3 →",
        },
        onAdvanceNextStage: () => {},
      }),
    ),
  );
  assert.ok(drillClearedText.includes("✓ DRILL 2/3 CLEARED"));
  assert.ok(drillClearedText.includes("+35 XP"));
  assert.ok(drillClearedText.includes("STAGE 3/3 →"));

  const mobileGoalEditorText = visibleText(
    renderThemed(
      React.createElement(StudioCodeEditor, {
        selectedLesson: {
          id: "test-mob",
          track: "python_basics",
          lesson_order: 29,
          title: "SQL Foundations",
          description: "Desc",
          initial_code: "def query_top_players(con, min_xp):\n    pass",
          is_free: true,
        },
        code: "def query_top_players(con, min_xp):\n    pass",
        onChangeCode: () => {},
        hasSavedDraft: false,
        pyodideReady: true,
        isExecuting: false,
        onRunPlaygroundOnly: () => {},
        onRunPythonCode: () => {},
        bottomTab: "tests",
        onChangeBottomTab: () => {},
        output: "",
        onClearOutput: () => {},
        testResults: null,
        selectedTestIndex: 0,
        onSelectTestIndex: () => {},
        mobileGoalSummary: {
          signature: "query_top_players(con, min_xp)",
          targetOutput: "[nova, aria]",
          assignment: "Return handles ordered by xp DESC.",
        },
        onJumpToLessonPane: () => {},
      }),
    ),
  );
  assert.ok(mobileGoalEditorText.includes("GOAL"));
  assert.ok(
    mobileGoalEditorText.includes(
      "query_top_players(con, min_xp) → [nova, aria]",
    ),
  );
  assert.ok(editorText.includes("TRACE"));
  assert.ok(editorText.includes("RUN"));
  assert.ok(editorText.includes("SUBMIT CODE"));
  assert.ok(editorText.includes("0 OF 1 CHECKS PASSED"));
  assert.ok(editorText.includes("FIRST DIFFERENCE"));
  assert.ok(editorText.includes("OFF BY ONE"));
  assert.ok(editorText.includes("YOUR OUTPUT · MISMATCH"));
  assert.ok(
    !editorText.includes("STUDIO HINT"),
    "Stuck clue should stay hidden until 2+ failed attempts",
  );

  const stuckEditorText = visibleText(
    renderThemed(
      React.createElement(StudioCodeEditor, {
        selectedLesson: {
          id: "test-1",
          track: "python_basics",
          lesson_order: 1,
          title: "Test Module",
          description: "Test description",
          initial_code: "def solve():\n    pass",
          is_free: true,
        },
        code: "def solve():\n    return 41",
        onChangeCode: () => {},
        hasSavedDraft: true,
        pyodideReady: true,
        isExecuting: false,
        onRunPlaygroundOnly: () => {},
        onRunPythonCode: () => {},
        bottomTab: "tests",
        onChangeBottomTab: () => {},
        output: "",
        onClearOutput: () => {},
        testResults: [
          {
            id: 1,
            input: "solve()",
            expected: "42",
            actual: "41",
            passed: false,
          },
        ],
        selectedTestIndex: 0,
        onSelectTestIndex: () => {},
        failedAttemptCount: 2,
        lessonHints: ["Return 42 directly instead of 41."],
      }),
    ),
  );
  assert.ok(stuckEditorText.includes("STUDIO HINT · TRY #2"));
  assert.ok(stuckEditorText.includes("Return 42 directly instead of 41."));
  assert.ok(stuckEditorText.includes("✕ → 41"));
});

test("LessonProblemPanel renders organized Full Guide (without Toolbox clutter) and limits Concept Check to Full Guide", () => {
  const firstLesson = mergeCurriculumLessons([]).find(
    (l) => l.id === "exp-py-01",
  );
  assert.ok(firstLesson);
  const enrichment = getLessonEnrichment(firstLesson);
  const baseProps = {
    selectedLesson: firstLesson,
    activeTrack: firstLesson.track,
    completedLessons: {},
    activeTab: "problem",
    onChangeActiveTab: () => {},
    onChangeExplainStyle: () => {},
    lessonEnrichment: enrichment,
    onLoadGuidedSteps: () => {},
    testResults: null,
    isPremium: true,
    onOpenPaywall: () => {},
  };

  const fullGuideHtml = renderThemed(
    React.createElement(LessonProblemPanel, {
      ...baseProps,
      explainStyle: "guide",
    }),
  );
  const fullGuideText = visibleText(fullGuideHtml);
  assert.ok(
    fullGuideText.indexOf("Learn") < fullGuideText.indexOf("Task"),
    "Learn tab should come before Task tab for beginner flow",
  );
  assert.equal(
    fullGuideText.includes("TIME: O(1)"),
    false,
    "Python Basics lessons should hide Big-O header badges",
  );
  assert.ok(fullGuideText.includes("EXAMPLE"));
  assert.ok(fullGuideText.includes("COMMON PITFALL TO AVOID"));
  assert.ok(fullGuideText.includes("QUICK CHECK"));
  assert.equal(
    fullGuideText.includes(enrichment.quiz.question),
    false,
    "Quick Check quiz stays collapsed by default to keep Full Guide clean",
  );
  assert.equal(fullGuideText.includes("WHY THIS MATTERS"), false);
  assert.equal(
    fullGuideText.includes("MODULE MASTERY RATING"),
    false,
    "Verbose mastery rating card should be replaced by compact header star pill",
  );
  assert.equal(
    fullGuideText.includes("Core Cleared"),
    false,
    "Mastery criteria chips stay collapsed until user taps the star pill",
  );
  assert.ok(fullGuideText.includes("Core"));
  assert.ok(fullGuideText.includes("Drill 1"));

  // Single-stage recap lessons omit the stage switcher strip completely
  const recapLesson = mergeCurriculumLessons([]).find(
    (l) => l.id === "py-recap-ch1",
  );
  assert.ok(recapLesson);
  const recapText = visibleText(
    renderThemed(
      React.createElement(LessonProblemPanel, {
        ...baseProps,
        selectedLesson: recapLesson,
        explainStyle: "guide",
      }),
    ),
  );
  assert.equal(
    recapText.includes("Drill 1"),
    false,
    "Single-stage recap modules should not render a stage strip bar",
  );
  assert.equal(fullGuideText.includes("TOOLS USED IN THIS LESSON"), false);
  assert.equal(fullGuideText.includes("TOOLS NEEDED"), false);
  assert.equal(fullGuideText.includes("TOOLBOX"), false);
  assert.equal(
    fullGuideText.includes("HINTS"),
    false,
    "Hints should be hidden on the Learn tab",
  );
  assert.equal(fullGuideHtml.includes("💻"), false);

  const analogyText = visibleText(
    renderThemed(
      React.createElement(LessonProblemPanel, {
        ...baseProps,
        explainStyle: "analogy",
      }),
    ),
  );
  assert.ok(analogyText.includes(enrichment.analogyTitle));
  assert.equal(analogyText.includes("QUICK CHECK"), false);
  assert.equal(analogyText.includes("COMMON PITFALL TO AVOID"), false);

  const cheatText = visibleText(
    renderThemed(
      React.createElement(LessonProblemPanel, {
        ...baseProps,
        explainStyle: "cheatsheet",
      }),
    ),
  );
  assert.ok(cheatText.includes("PYTHON SYNTAX PATTERN"));
  assert.ok(cheatText.includes("WHAT DOES THIS DO?"));
  assert.equal(cheatText.includes("QUICK CHECK"), false);
  assert.equal(cheatText.includes("COMMON PITFALL TO AVOID"), false);

  // Full Guide upgrades the example box with Live Tinker scenarios + X-Ray syntax toggle (0 extra tabs)
  assert.ok(fullGuideText.includes("EXAMPLE"));
  assert.ok(fullGuideText.includes("X-RAY"));
  assert.ok(fullGuideText.includes("IN:"));
  assert.ok(fullGuideText.includes("Welcome to Coffee Bot!"));
  assert.ok(fullGuideText.includes("RETURNS:"));

  const missionText = visibleText(
    renderThemed(
      React.createElement(LessonProblemPanel, {
        ...baseProps,
        activeTab: "mission",
        userCode: firstLesson.initial_code,
        onApplyScaffold: () => {},
      }),
    ),
  );
  assert.ok(missionText.includes("EXAMPLE 01"));
  assert.equal(
    missionText.includes("EXPECTED OUTPUT"),
    false,
    "Redundant EXPECTED OUTPUT box should be omitted when EXAMPLE 01 is present",
  );
  assert.equal(missionText.includes("EXPECTED CONSOLE OUTPUT TARGET"), false);
  assert.ok(missionText.includes("NEW TO PYTHON? 3 QUICK RULES FOR THE EDITOR"));
  assert.ok(missionText.includes("HINTS"));
  assert.ok(missionText.includes("GUIDED SCAFFOLDING MODE"));
  assert.ok(missionText.includes("LOAD SKELETON"));
  assert.ok(
    missionText.indexOf("EXAMPLE 01") <
      missionText.indexOf("GUIDED SCAFFOLDING MODE"),
    "Core Mission Brief should show examples before Guided Scaffolding Mode",
  );

  // Fallback targetOutputTerminal renders when a lesson has no examples array
  const noExamplesMissionText = visibleText(
    renderThemed(
      React.createElement(LessonProblemPanel, {
        ...baseProps,
        selectedLesson: { ...firstLesson, examples: [] },
        activeTab: "mission",
        userCode: firstLesson.initial_code,
      }),
    ),
  );
  assert.ok(
    noExamplesMissionText.includes("EXPECTED OUTPUT"),
    "Fallback EXPECTED OUTPUT box should render when examples array is empty",
  );

  // Action plan steps should not show false-positive checkmarks when only 1 of 2 tests passes
  const partialTestMissionText = visibleText(
    renderThemed(
      React.createElement(LessonProblemPanel, {
        ...baseProps,
        activeTab: "mission",
        userCode: firstLesson.initial_code,
        testResults: [
          { id: 1, passed: true, expected: "1", actual: "1" },
          { id: 2, passed: false, expected: "2", actual: "0" },
        ],
      }),
    ),
  );
  assert.ok(
    partialTestMissionText.includes("01") && partialTestMissionText.includes("02"),
    "Step numbers should stay un-checked when any test case fails",
  );

  // Algorithms lessons with class Solution wrapper should show the class Solution & self beginner tip
  const algoSolutionText = visibleText(
    renderThemed(
      React.createElement(LessonProblemPanel, {
        ...baseProps,
        activeTrack: "algorithms",
        selectedLesson: {
          ...firstLesson,
          track: "algorithms",
          initial_code: "class Solution:\n    def twoSum(self, nums, target):\n        pass",
        },
        activeTab: "mission",
        userCode: "class Solution:\n    def twoSum(self, nums, target):\n        pass",
      }),
    ),
  );
  assert.ok(
    algoSolutionText.includes("USING CLASS SOLUTION & SELF"),
    "Algorithms lessons with class Solution should explain class Solution and self",
  );

  const practiceHtml = renderThemed(
    React.createElement(LessonProblemPanel, {
      ...baseProps,
      activeTab: "mission",
      activeChallengeIdx: 1,
      userCode: firstLesson.practiceChallenges?.[0]?.initial_code || "",
      onApplyScaffold: () => {},
    }),
  );
  const practiceText = visibleText(practiceHtml);
  assert.ok(practiceText.includes("EXAMPLE 01"));
  assert.ok(
    practiceText.includes("WHY"),
    "Practice drill EXAMPLE 01 should include a WHY explanation row",
  );
  assert.ok(
    practiceText.indexOf("EXAMPLE 01") <
      practiceText.indexOf("GUIDED SCAFFOLDING MODE"),
    "Practice stage should show examples before Guided Scaffolding Mode",
  );
  // Core Lesson + Practice stages render distinct custom inline SVG icons
  const stageSvgs = practiceHtml.match(/<svg[\s\S]*?<\/svg>/g) || [];
  assert.ok(new Set(stageSvgs).size >= 4);

  const liveTraceText = visibleText(
    renderThemed(
      React.createElement(VisualLessonPanel, {
        type: "memory",
        data: [{ label: "score", value: "100", type: "int" }],
        userCode: "x = 5\nprint(x)",
        onRunLiveTrace: () => {},
        liveTraceResult: {
          ok: true,
          totalSteps: 2,
          truncated: false,
          driverUsed: "",
          finalStdout: "5",
          frames: [
            {
              stepIndex: 0,
              line: 1,
              codeLine: "x = 5",
              event: "line",
              funcName: "<module>",
              depth: 0,
              callStack: ["<module>"],
              locals: {},
              changedVars: [],
              returnValue: null,
              exception: null,
              stdout: "",
            },
            {
              stepIndex: 1,
              line: 2,
              codeLine: "print(x)",
              event: "line",
              funcName: "<module>",
              depth: 0,
              callStack: ["<module>"],
              locals: { x: { value: "5", type: "int", changed: true } },
              changedVars: ["x"],
              returnValue: null,
              exception: null,
              stdout: "5\n",
            },
          ],
        },
      }),
    ),
  );
  assert.ok(liveTraceText.includes("LIVE EXECUTION TRACE"));
  assert.ok(liveTraceText.includes("CALL STACK"));
  assert.ok(liveTraceText.includes("VARIABLES AT STEP 1"));
});

test("RoadmapReviewCard and SystemDesignLabPanel render spaced review and architecture lab controls", () => {
  const lessons = mergeCurriculumLessons([]);
  const firstLesson = lessons[0];
  const sysLesson = lessons.find((l) => l.track === "system_design");
  assert.ok(firstLesson);
  assert.ok(sysLesson);

  const reviewHtml = renderThemed(
    React.createElement(RoadmapReviewCard, {
      dueItems: [
        {
          lesson: firstLesson,
          entry: {
            lessonId: firstLesson.id,
            intervalDays: 1,
            reps: 1,
            lastReviewedAt: "2026-11-14T00:00:00.000Z",
            nextReviewAt: "2026-11-15",
            weakSignalCount: 1,
            reason: "peeked",
          },
          overdueDays: 0,
          priorityScore: 40,
          isImplicitPeek: false,
        },
      ],
      summary: {
        dueNowCount: 1,
        scheduledCount: 2,
        masteredCount: 1,
        weakCount: 1,
        nextUpcomingDays: 7,
      },
      onStartReview: () => {},
      onFilterDue: () => {},
    }),
  );
  const reviewText = visibleText(reviewHtml);
  assert.ok(reviewText.includes("SPACED REVIEW"));
  assert.ok(reviewText.includes("PEEKED SOLUTION"));
  assert.ok(reviewText.includes("+15 XP"));

  const labText = visibleText(
    renderThemed(
      React.createElement(SystemDesignLabPanel, {
        lesson: sysLesson,
      }),
    ),
  );
  assert.ok(labText.includes("ARCHITECTURE SLA TARGET"));
  assert.ok(labText.includes("AUTO-TUNE SLA"));

  const panelWithLabText = visibleText(
    renderThemed(
      React.createElement(VisualLessonPanel, {
        type: "memory",
        data: [],
        lesson: sysLesson,
      }),
    ),
  );
  assert.ok(panelWithLabText.includes("ARCH LAB"));

  const algoLesson = lessons.find((l) => l.track === "algorithms");
  assert.ok(algoLesson);
  const panelWithBigOText = visibleText(
    renderThemed(
      React.createElement(VisualLessonPanel, {
        type: "hashmap",
        data: [],
        lesson: algoLesson,
        userCode: "for i in nums:\n    for j in nums:\n        pass",
      }),
    ),
  );
  assert.ok(panelWithBigOText.includes("BIG-O RACER"));
  assert.ok(panelWithBigOText.includes("BIG-O PERFORMANCE RACER"));
  assert.ok(panelWithBigOText.includes("YOUR DRAFT: ~O(n²)"));
  assert.ok(panelWithBigOText.includes("START COMPLEXITY RACE"));
});

test("10-level developer rank system enforces wider XP gaps, caps at Level 10, and renders unique profile avatars", () => {
  assert.equal(MAX_DEVELOPER_LEVEL, 10);

  const l1 = getDeveloperRank(0);
  assert.equal(l1.level, 1);
  assert.equal(l1.badge, "LVL 1");
  assert.equal(l1.xpRemaining, 500);
  assert.equal(l1.avatarIcon, "level_avatar_1");
  assert.equal(l1.isMaxLevel, false);

  const almostL2 = getDeveloperRank(499);
  assert.equal(almostL2.level, 1);
  assert.equal(almostL2.xpRemaining, 1);

  const l2 = getDeveloperRank(500);
  assert.equal(l2.level, 2);
  assert.equal(l2.badge, "LVL 2");
  assert.equal(l2.xpForNext, 1000);
  assert.equal(l2.avatarIcon, "level_avatar_2");

  const l8 = getDeveloperRank(21000);
  assert.equal(l8.level, 8);
  assert.equal(l8.avatarIcon, "level_avatar_8");

  const l10 = getDeveloperRank(45000);
  assert.equal(l10.level, 10);
  assert.equal(l10.badge, "LVL 10");
  assert.equal(l10.avatarIcon, "level_avatar_10");
  assert.equal(l10.isMaxLevel, true);
  assert.equal(l10.xpRemaining, 0);
  assert.equal(l10.progressPercent, 100);

  const capped = getDeveloperRank(999999);
  assert.equal(capped.level, 10);
  assert.equal(capped.isMaxLevel, true);

  // Verify ProfileStatsModal & SuccessModal render Level 10 MAX without Level 11 overflow or Roman numerals
  const profileHtml = renderThemed(
    React.createElement(ProfileStatsModal, {
      xpPoints: 52000,
      streakCount: 12,
      isPremium: true,
      lessons: [],
      completedLessons: {},
      onSelectTrack: () => {},
      onOpenAuth: () => {},
      onClose: () => {},
    }),
  );
  const profileText = visibleText(profileHtml);
  assert.ok(profileText.includes("LVL 10 · MAX"));
  assert.ok(profileText.includes("MAX LEVEL 10 REACHED"));
  assert.ok(profileText.includes("ASTRAL DEV PASSPORT"));
  assert.ok(profileText.includes("ILLUMINATED STAR CHART"));
  assert.ok(profileText.includes("VISA STAMPS"));
  assert.ok(profileText.includes("BLOOMING BONSAI"));
  assert.ok(profileText.includes("COZY PIXEL GARDEN · 12 WEEKS"));
  assert.ok(profileText.includes("12 ACTIVE DAYS"));
  assert.ok(!profileText.includes("LVL 11"));

  for (const xp of [0, 500, 1500, 3000, 5500, 9000, 14000, 21000, 30000, 45000]) {
    const rank = getDeveloperRank(xp);
    const levelProfileText = visibleText(
      renderThemed(
        React.createElement(ProfileStatsModal, {
          xpPoints: xp,
          streakCount: 1,
          isPremium: false,
          lessons: [],
          completedLessons: {},
          onSelectTrack: () => {},
          onOpenAuth: () => {},
          onClose: () => {},
        }),
      ),
    );
    assert.ok(!levelProfileText.includes(rank.tagline));
    assert.ok(!levelProfileText.includes("STUDIO THEME PALETTE"));
  }

  const successHtml = renderThemed(
    React.createElement(SuccessModal, {
      xpEarned: 50,
      totalXp: 45020,
      lessonTitle: "Two Sum",
      hasNextLesson: false,
      onNextLesson: () => {},
      onClose: () => {},
    }),
  );
  const successText = visibleText(successHtml);
  assert.ok(successText.includes("LVL 10 · MAX"));
  assert.ok(successText.includes("MAX LEVEL 10 REACHED"));
  assert.ok(successText.includes("SAVE PNG CARD"));

  const streakModalText = visibleText(
    renderThemed(
      React.createElement(StreakMilestoneModal, {
        milestone: {
          days: 7,
          badge: "7-DAY FLAME",
          title: "Unstoppable Rhythm",
          tagline: "One full week of daily code.",
          icon: "🔥",
          accent: "#FFDE59",
          bonusXp: 150,
        },
        streakCount: 7,
        xpPoints: 650,
        rankTitle: "L2 Loop Wrangler",
        onClose: () => {},
      }),
    ),
  );
  assert.ok(streakModalText.includes("7-DAY STREAK!"));
  assert.ok(streakModalText.includes("SAVE PNG CARD"));

  // Ensure all 10 levels produce unique avatar SVGs in AppHeader
  const headerAvatars = Array.from({ length: 10 }, (_, idx) => {
    const rank = { level: idx + 1, title: `Rank ${idx + 1}` };
    const html = renderThemed(
      React.createElement(AppHeader, {
        viewMode: "roadmap",
        onChangeViewMode: () => {},
        isCompactHeader: false,
        pyodideReady: true,
        themeMode: "dark",
        onToggleTheme: () => {},
        devRank: rank,
        streakCount: 1,
        isPremium: false,
        session: null,
        onOpenProfile: () => {},
        onOpenPaywall: () => {},
        onOpenAuth: () => {},
        onSignOut: () => {},
      }),
    );
    assert.ok(visibleText(html).includes(`LVL ${idx + 1}`));
    assert.ok(!visibleText(html).includes(`LVL 0${idx + 1}`));
    return html.match(/viewBox="0 0 64 64"[\s\S]*?<\/svg>/)?.[0];
  });
  assert.equal(new Set(headerAvatars.filter(Boolean)).size, 10);
});

test("StudioErrorBoundary recovers cleanly and split StudioIcon dictionaries render all icon groups", () => {
  const normalText = visibleText(
    renderThemed(
      React.createElement(
        StudioErrorBoundary,
        null,
        React.createElement("div", null, "STUDIO OK"),
      ),
    ),
  );
  assert.ok(normalText.includes("STUDIO OK"));

  const derivedState = StudioErrorBoundary.getDerivedStateFromError(
    new Error("Circuit tripped"),
  );
  assert.equal(derivedState.hasError, true);
  assert.equal(derivedState.error.message, "Circuit tripped");

  let resetCalled = false;
  const boundary = new StudioErrorBoundary({
    children: React.createElement("div", null, "OK"),
    fallbackTitle: "Arena tripped",
    onReset: () => {
      resetCalled = true;
    },
  });
  boundary.state = derivedState;
  const fallbackHtml = renderThemed(boundary.render());
  const fallbackText = visibleText(fallbackHtml);
  assert.ok(fallbackText.includes("SYSTEM INTERRUPT // RECOVERABLE"));
  assert.ok(fallbackText.includes("Arena tripped"));
  assert.ok(fallbackText.includes("Circuit tripped"));
  assert.ok(fallbackText.includes("RECOVER STUDIO"));

  boundary.setState = (next) => {
    boundary.state = { ...boundary.state, ...next };
  };
  boundary.handleRecover();
  assert.equal(boundary.state.hasError, false);
  assert.equal(boundary.state.error, null);
  assert.equal(resetCalled, true);

  for (const iconName of [
    "crown",
    "devlearn_logo",
    "crt_ch_lofi",
    "level_avatar_8",
    "daily_quest",
  ]) {
    const iconHtml = renderThemed(
      React.createElement(StudioIcon, { name: iconName, size: 24 }),
    );
    assert.ok(
      iconHtml.includes("<svg"),
      `Expected SVG output for split icon ${iconName}`,
    );
  }
});

test("Auth renders password reset, OAuth providers, recovery update, and top-right close button cleanly", () => {
  const signInText = visibleText(
    renderThemed(
      React.createElement(Auth, {
        defaultMode: "signin",
        guestXp: 350,
        guestSolvedCount: 5,
        onClose: () => {},
      }),
    ),
  );
  assert.ok(signInText.includes("Welcome Back"));
  assert.ok(signInText.includes("✕"));
  assert.ok(!signInText.includes("CLOUD SYNC ·"));
  assert.ok(!signInText.includes("higher progress is always kept"));
  assert.ok(signInText.includes("Forgot password?"));
  assert.ok(signInText.includes("GitHub"));
  assert.ok(signInText.includes("Google"));

  const forgotText = visibleText(
    renderThemed(
      React.createElement(Auth, {
        defaultMode: "forgot",
      }),
    ),
  );
  assert.ok(forgotText.includes("Reset Your Password"));
  assert.ok(forgotText.includes("Send Reset Link"));
  assert.ok(forgotText.includes("Back to Sign In"));
  assert.ok(!forgotText.includes("GitHub"));

  const recoveryText = visibleText(
    renderThemed(
      React.createElement(Auth, {
        defaultMode: "update_password",
      }),
    ),
  );
  assert.ok(recoveryText.includes("Choose a New Password"));
  assert.ok(recoveryText.includes("Update Password"));
});

test("Wisdom quotes catalog has 50 unique entries and HomeWisdomFlapBoard renders cleanly", () => {
  const { WISDOM_QUOTES } = loadTsModule("src/constants/wisdomQuotes.ts");
  assert.equal(WISDOM_QUOTES.length, 50);

  const ids = new Set();
  const normalizedQuotes = new Set();
  for (const item of WISDOM_QUOTES) {
    assert.ok(item.id > 0 && !ids.has(item.id), `Duplicate or invalid id: ${item.id}`);
    ids.add(item.id);
    const norm = item.quote.trim().toLowerCase();
    assert.ok(norm.length > 0 && !normalizedQuotes.has(norm), `Duplicate or empty quote: ${item.quote}`);
    normalizedQuotes.add(norm);
    assert.ok(item.author.trim().length > 0, `Missing author on quote ${item.id}`);
    assert.ok(item.moodBadge.trim().length > 0, `Missing moodBadge on quote ${item.id}`);
    assert.match(item.accentBg, /^#[0-9A-Fa-f]{6}$/, `Invalid accentBg on quote ${item.id}`);
  }

  const boardText = visibleText(
    renderThemed(React.createElement(HomeWisdomFlapBoard)),
  );
  assert.ok(boardText.includes(WISDOM_QUOTES[0].quote.toUpperCase()));
  assert.ok(boardText.includes(WISDOM_QUOTES[0].author.toUpperCase()));
  assert.ok(boardText.includes("ENTRY 01/50"));
});

test("RoadmapDailyQuestCard renders 3-step daily quest, claim button at 3/3, and claimed state", () => {
  const { default: RoadmapDailyQuestCard } = loadTsModule(
    "src/components/RoadmapDailyQuestCard.tsx",
  );
  const partialText = visibleText(
    renderThemed(
      React.createElement(RoadmapDailyQuestCard, {
        initialQuestState: {
          dateKey: "2026-11-19",
          steps: { lesson: true, bughunt: false, blitz: false },
          claimed: false,
        },
      }),
    ),
  );
  assert.ok(partialText.includes("5-MIN QUEST · 1/3"));
  assert.ok(partialText.includes("Clear 1 Lesson or Drill"));
  assert.ok(partialText.includes("Squash 1 Bug"));
  assert.ok(partialText.includes("Play 60s Blitz"));
  assert.ok(partialText.includes("REWARD: +75 XP"));

  const readyText = visibleText(
    renderThemed(
      React.createElement(RoadmapDailyQuestCard, {
        initialQuestState: {
          dateKey: "2026-11-19",
          steps: { lesson: true, bughunt: true, blitz: true },
          claimed: false,
        },
      }),
    ),
  );
  assert.ok(readyText.includes("CLAIM +75 XP"));

  const claimedText = visibleText(
    renderThemed(
      React.createElement(RoadmapDailyQuestCard, {
        initialQuestState: {
          dateKey: "2026-11-19",
          steps: { lesson: true, bughunt: true, blitz: true },
          claimed: true,
        },
      }),
    ),
  );
  assert.ok(claimedText.includes("DAILY QUEST CLEARED"));
  assert.ok(claimedText.includes("+75 XP CLAIMED"));
  assert.ok(claimedText.includes("STEPS"));
  assert.ok(
    !claimedText.includes("Squash 1 Bug"),
    "Claimed daily quest should auto-collapse the 3-step tile row until expanded",
  );
});

test("StudioSettingsModal renders organized 3-tab menu (Appearance, Audio, Studio)", () => {
  const appearanceText = visibleText(
    renderThemed(
      React.createElement(StudioSettingsModal, {
        level: 1,
        isPremium: false,
        initialTab: "appearance",
        onOpenPaywall: () => {},
        onClose: () => {},
      }),
    ),
  );
  assert.ok(appearanceText.includes("STUDIO SETTINGS"));
  assert.ok(appearanceText.includes("APPEARANCE"));
  assert.ok(appearanceText.includes("AUDIO"));
  assert.ok(appearanceText.includes("STUDIO"));
  assert.ok(appearanceText.includes("DISPLAY MODE"));
  assert.ok(appearanceText.includes("DARK MODE"));
  assert.ok(appearanceText.includes("LIGHT MODE"));
  assert.ok(appearanceText.includes("STUDIO THEME PALETTE"));
  assert.ok(appearanceText.includes("Midnight Arcade"));
  assert.ok(appearanceText.includes("Matcha Cozy"));
  assert.ok(appearanceText.includes("Amber CRT"));
  assert.ok(appearanceText.includes("Sakura Terminal"));
  assert.ok(appearanceText.includes("LVL 2"));

  const audioText = visibleText(
    renderThemed(
      React.createElement(StudioSettingsModal, {
        level: 1,
        isPremium: false,
        initialTab: "audio",
        onClose: () => {},
      }),
    ),
  );
  assert.ok(audioText.includes("LO-FI FOCUS RADIO"));
  assert.ok(audioText.includes("AMBIENT DESK MIXER"));
  assert.ok(audioText.includes("Soft Rain"));
  assert.ok(audioText.includes("Cafe Murmur"));
  assert.ok(audioText.includes("Fireplace"));
  assert.ok(audioText.includes("CRT Hum"));
  assert.ok(audioText.includes("Rainy Night"));
  assert.ok(audioText.includes("MECHANICAL KEYCAP TYPING"));
  assert.ok(audioText.includes("THOCK"));
  assert.ok(audioText.includes("CLICK"));
  assert.ok(audioText.includes("Master Sound Effects"));

  const studioText = visibleText(
    renderThemed(
      React.createElement(StudioSettingsModal, {
        level: 1,
        isPremium: false,
        pyodideReady: true,
        initialTab: "studio",
        onClose: () => {},
      }),
    ),
  );
  assert.ok(studioText.includes("DEVELOPER DISPLAY NAME"));
  assert.ok(studioText.includes("PYTHON ENGINE RUNTIME"));

  const proSettingsText = visibleText(
    renderThemed(
      React.createElement(StudioSettingsModal, {
        level: 1,
        isPremium: true,
        onClose: () => {},
      }),
    ),
  );
  assert.ok(proSettingsText.includes("ALL UNLOCKED ★"));
});

test("RoadmapWelcomeCard renders 5-second setup with 3 goals and HomeMenuScreen personalizes greeting", () => {
  resetOnboardingForTesting();
  const welcomeText = visibleText(
    renderThemed(
      React.createElement(RoadmapWelcomeCard, {
        initialGoalTrack: "python_basics",
        onCompleteWelcome: () => {},
      }),
    ),
  );
  assert.ok(welcomeText.includes("5-SECOND SETUP"));
  assert.ok(welcomeText.includes("Total Beginner"));
  assert.ok(welcomeText.includes("Algorithms"));
  assert.ok(welcomeText.includes("System Design"));
  assert.ok(welcomeText.includes("START TOTAL BEGINNER"));

  completeOnboarding({ displayName: "Alex", goalTrack: "python_basics" });
  const personalizedHome = visibleText(
    renderThemed(
      React.createElement(HomeMenuScreen, {
        lessons: [],
        completedLessons: {},
        isPremium: false,
        activeTrack: "python_basics",
        totalXp: 0,
        streakCount: 0,
        totalSolvedCount: 0,
        onSelectTrack: () => {},
        onSelectLesson: () => {},
        onNavigateMode: () => {},
      }),
    ),
  );
  assert.ok(
    personalizedHome.includes("Devy"),
    "HomeMenuScreen should render clean Devy centerpiece wordmark",
  );
  assert.equal(personalizedHome.includes("5-SECOND SETUP"), false);
  resetOnboardingForTesting();
});

test("RoadmapRetroTv renders Midnight Bubble CRT with VHS slot across all 5 channels", () => {
  assert.equal(RETRO_TV_CHANNELS.length, 5);
  const expectedSnippets = [
    "PYTHON_KERNEL.PY",
    "TELEMETRY.SH",
    "DEVY_OS.EXE",
    "LOFI_MIXER.SYS",
    "COZY_BREW.MD",
  ];
  for (let ch = 0; ch < 5; ch += 1) {
    const tvText = visibleText(
      renderThemed(
        React.createElement(RoadmapRetroTv, {
          activeTrack: "python_basics",
          trackIconLabel: "PY",
          completedCount: 4,
          totalCount: 20,
          progressPercent: 20,
          nextUpLessonTitle: "Variables",
          initialChannel: ch,
        }),
      ),
    );
    assert.ok(tvText.includes(expectedSnippets[ch]));
    assert.ok(tvText.includes(`CH 0${ch + 1}/05`));
    assert.ok(tvText.includes("VHS"));
    if (ch === 3) {
      assert.ok(
        !tvText.includes("COZY RAIN"),
        "CH 04 should not render COZY RAIN · FLOW subtitle",
      );
    }
  }
});

test("FlashcardsArena renders rapid-recall concept deck controls and flip card cleanly", () => {
  const flashText = visibleText(
    renderThemed(
      React.createElement(FlashcardsArena, {
        isPremium: false,
        onRequirePro: () => {},
        onAwardFlashcardXp: () => {},
        onBackToMap: () => {},
      }),
    ),
  );
  assert.ok(flashText.includes("Flashcards Deck"));
  assert.ok(flashText.includes("PYTHON BASICS"));
  assert.ok(flashText.includes("ALGORITHMS"));
  assert.ok(flashText.includes("SYSTEM DESIGN"));
  assert.ok(flashText.includes("CARD 1 OF 8"));
  assert.ok(flashText.includes("FLIP CARD"));

  const iconHtml = renderThemed(
    React.createElement(StudioIcon, { name: "nav_flashcards", size: 20 }),
  );
  assert.ok(iconHtml.includes("<svg"));
});

test("WeeklyLeaguePanel renders tier ladder, Ghost Rivals, promotion zone, and opt-in CTA", () => {
  const leagueText = visibleText(
    renderThemed(
      React.createElement(WeeklyLeaguePanel, {
        xpPoints: 150,
        streakCount: 4,
        sessionUserId: null,
        onOpenAuth: () => {},
        onNavigateMode: () => {},
      }),
    ),
  );
  assert.ok(leagueText.includes("Spark League"));
  assert.ok(leagueText.includes("TOP 3 WEEKLY PROMOTION ZONE"));
  assert.ok(leagueText.includes("GHOST"));
  assert.ok(leagueText.includes("YOU"));
  assert.ok(leagueText.includes("SIGN IN FOR LIVE BOARD"));
  const leaderboardIconHtml = renderThemed(
    React.createElement(StudioIcon, { name: "nav_leaderboard", size: 20 }),
  );
  assert.ok(leaderboardIconHtml.includes("<svg"));
});

test("ArcadeHub and ArcadeSubNavBar render cozy retro cartridge shelf and quick switcher", () => {
  const hubText = visibleText(
    renderThemed(
      React.createElement(ArcadeHub, {
        xpPoints: 450,
        streakCount: 5,
        solvedIncidents: { "bug-1": true, "bug-2": true },
        isPremium: false,
        onLaunchGame: () => {},
        onBackToMap: () => {},
      }),
    ),
  );
  assert.ok(hubText.includes("Devy Mini-Game Arcade"));
  assert.ok(hubText.includes("2/25 BUGS SQUASHED"));
  assert.ok(hubText.includes("PLAY RANDOM"));
  assert.ok(hubText.includes("Production Bug Hunt"));
  assert.ok(hubText.includes("60s Speed Blitz"));
  assert.ok(hubText.includes("Flashcards Concept Deck"));
  assert.ok(hubText.includes("Output Detective"));
  assert.ok(hubText.includes("Cozy Mini-Builds"));
  assert.ok(hubText.includes("Python Playground"));
  assert.ok(hubText.includes("Code Refactor Golf"));
  assert.ok(hubText.includes("Mock Tech Interview"));
  assert.ok(hubText.includes("SANDBOX & BUILDS (3)"));

  const subNavText = visibleText(
    renderThemed(
      React.createElement(ArcadeSubNavBar, {
        activeMode: "blitz",
        onSelectMode: () => {},
      }),
    ),
  );
  assert.ok(subNavText.includes("ARCADE LOBBY"));
  assert.ok(subNavText.includes("BUG HUNT"));
  assert.ok(subNavText.includes("SPEED BLITZ"));
  assert.ok(subNavText.includes("FLASH DECK"));
  assert.ok(subNavText.includes("DETECTIVE"));
  assert.ok(subNavText.includes("MINI-BUILDS"));
  assert.ok(subNavText.includes("PLAYGROUND"));
  assert.ok(subNavText.includes("BIG-O GOLF"));
  assert.ok(subNavText.includes("INTERVIEW"));

  const detectiveText = visibleText(
    renderThemed(
      React.createElement(OutputDetectiveArena, {
        isPremium: false,
        onRequirePro: () => {},
        onAwardDetectiveXp: () => {},
        onBackToArcade: () => {},
      }),
    ),
  );
  assert.ok(detectiveText.includes("Output Detective"));
  assert.ok(detectiveText.includes("CASE 1 OF 6"));
  assert.ok(detectiveText.includes("READ & TRACE"));

  const miniBuildsText = visibleText(
    renderThemed(
      React.createElement(MiniBuildsArena, {
        pyodideReady: true,
        isPremium: false,
        onRequirePro: () => {},
        onRunPython: async () => "",
        onVerifyBuild: async () => ({ allPassed: true, results: [], stdout: "" }),
        onAwardBuildXp: () => {},
      }),
    ),
  );
  assert.ok(miniBuildsText.includes("Cozy Mini-Builds"));
  assert.ok(miniBuildsText.includes("PASSWORD METER"));
  assert.ok(miniBuildsText.includes("URL SHORTENER"));
  assert.ok(miniBuildsText.includes("DICE RPG"));
  assert.ok(miniBuildsText.includes("LIVE PREVIEW WIDGET"));

  const arcadeIconHtml = renderThemed(
    React.createElement(StudioIcon, { name: "nav_arcade", size: 20 }),
  );
  assert.ok(arcadeIconHtml.includes("<svg"));
  const detectiveIconHtml = renderThemed(
    React.createElement(StudioIcon, { name: "nav_detective", size: 20 }),
  );
  assert.ok(detectiveIconHtml.includes("<svg"));
  const miniBuildsIconHtml = renderThemed(
    React.createElement(StudioIcon, { name: "nav_minibuilds", size: 20 }),
  );
  assert.ok(miniBuildsIconHtml.includes("<svg"));

  const scratchpadText = visibleText(
    renderThemed(
      React.createElement(PythonScratchpad, {
        pyodideReady: true,
        onRunPython: async () => "ok",
      }),
    ),
  );
  assert.ok(scratchpadText.includes("PLAYGROUND.PY"));
  assert.ok(scratchpadText.includes("ASCII BOX"));
  assert.ok(scratchpadText.includes("DICE SIM"));
  assert.ok(scratchpadText.includes("ALGO BENCH"));
  assert.ok(scratchpadText.includes("SQLITE DB"));
  assert.ok(scratchpadText.includes("RUN PLAYGROUND"));
  assert.ok(scratchpadText.includes("SAVED SNIPPETS"));
});

test("CommandPaletteModal renders quick switcher groups, search box, and keyboard hints", () => {
  const paletteText = visibleText(
    renderThemed(
      React.createElement(CommandPaletteModal, {
        lessons: [
          {
            id: "py-01",
            title: "Variables & Data Types",
            track: "python_basics",
            category: "Foundations",
            description: "Store values cleanly.",
            content: "",
            initial_code: "",
            expected_output: "",
            is_free: true,
            lesson_order: 1,
          },
        ],
        completedLessons: {},
        isPremium: false,
        onExecuteAction: () => {},
        onClose: () => {},
      }),
    ),
  );
  assert.ok(paletteText.includes("NAVIGATION"));
  assert.ok(paletteText.includes("ARCADE"));
  assert.ok(paletteText.includes("AUDIO & FOCUS"));
  assert.ok(paletteText.includes("Python Playground"));
  assert.ok(paletteText.includes("Variables & Data Types"));
  assert.ok(paletteText.includes("NAVIGATE"));
});

test("HomeMenuScreen renders full-bleed 7-Slice Studio Compass centerpiece without Daily Quest or Wisdom Board bleeding below", () => {
  const homeHtml = renderThemed(
    React.createElement(HomeMenuScreen, {
      lessons: [
        {
          id: "py-01",
          title: "Variables & Data Types",
          track: "python_basics",
          description: "Store values cleanly.",
          content: "",
          initial_code: "",
          expected_output: "",
          is_free: true,
          lesson_order: 1,
        },
      ],
      completedLessons: {},
      isPremium: false,
      activeTrack: "python_basics",
      totalXp: 120,
      streakCount: 3,
      totalSolvedCount: 1,
      onSelectTrack: () => {},
      onSelectLesson: () => {},
      onNavigateMode: () => {},
    }),
  );
  const homeText = visibleText(homeHtml);
  assert.ok(homeHtml.includes("Devy 7-Slice Studio Compass"));
  assert.ok(homeText.includes("Devy"));
  assert.equal(homeText.includes("DEVY STUDIO"), false);
  assert.equal(homeText.includes("Devy Home"), false);
  assert.equal(homeText.includes("SHIELD"), false);
  assert.equal(homeText.includes("DEV LOFT"), false);
  assert.equal(homeText.includes("SPIN"), false);
  assert.ok(homeText.includes("Python"));
  assert.ok(homeText.includes("Algorithms"));
  assert.ok(homeText.includes("Systems"));
  assert.ok(homeText.includes("SQL"));
  assert.ok(homeText.includes("APIs"));
  assert.ok(homeText.includes("Arcade"));
  assert.ok(homeText.includes("Algo Lab"));
  assert.ok(homeText.includes("Skill Map"));
  assert.equal(homeText.includes("DEVY LOFT · DAILY WISDOM BOARD"), false);
  assert.equal(homeText.includes("5-MIN DAILY QUEST"), false);
});

test("HomeWisdomFlapBoard renders unified mechanical display plate without splitting quote boxes", () => {
  const flapText = visibleText(
    renderThemed(React.createElement(HomeWisdomFlapBoard)),
  );
  assert.ok(flapText.includes("DEVY LOFT · DAILY WISDOM BOARD"));
  assert.ok(flapText.includes("FIRST, SOLVE THE PROBLEM. THEN, WRITE THE CODE."));
  assert.ok(flapText.includes("NEXT →"));
  assert.ok(flapText.includes("☆ SAVE"));
});

test("ShowcaseLandingScreen renders Lo-Fi Arcade Orbit hero, features, and Free vs Pro without numbered section kickers", () => {
  const showcaseText = visibleText(
    renderThemed(React.createElement(ShowcaseLandingScreen)),
  );
  assert.ok(showcaseText.includes("Code Like It"));
  assert.ok(showcaseText.includes("Begin Your Adventure"));
  assert.ok(showcaseText.includes("Python 3.11 Studio"));
  assert.ok(showcaseText.includes("Visual Algorithm Lab"));
  assert.ok(showcaseText.includes("SQL & API Workbenches"));
  assert.ok(showcaseText.includes("Mini-Game Arcade"));
  assert.ok(showcaseText.includes("Astral Skill Map"));
  assert.ok(showcaseText.includes("FREE TRACK"));
  assert.ok(showcaseText.includes("DEVY PRO"));
  assert.ok(showcaseText.includes("all 5 skill tracks"));
  assert.equal(showcaseText.includes("LO-FI CODING STUDIO"), false);
  assert.equal(showcaseText.includes("Cozy retro vibes meet serious engineering"), false);
  assert.equal(showcaseText.includes("Six studio modes designed for deep flow"), false);
  assert.equal(showcaseText.includes("Master Python from your very first variable"), false);
  assert.equal(showcaseText.includes("Unlock the complete interview and backend architecture"), false);
  assert.equal(showcaseText.includes("SKIP INTRO"), false);
  assert.equal(showcaseText.includes("01 // KEY FEATURES"), false);
  assert.equal(showcaseText.includes("02 // FREE & PRO TRACKS"), false);
});

test("RoadmapTree renders full-bleed Astral Star Chart observatory with floating track dock and without legend overlay", () => {
  const { default: RoadmapTree } = loadTsModule("src/components/RoadmapTree.tsx");
  const sampleLessons = mergeCurriculumLessons([]).filter(
    (l) => l.track === "python_basics",
  );
  const mapHtml = renderThemed(
    React.createElement(RoadmapTree, {
      lessons: sampleLessons,
      completedLessons: { [sampleLessons[0].id]: true },
      isPremium: false,
      activeTrack: "python_basics",
      onSelectTrack: () => {},
      onSelectLesson: () => {},
    }),
  );
  const mapText = visibleText(mapHtml);
  assert.ok(mapHtml.includes("Interactive Astral Star Chart"));
  assert.equal(mapText.includes("ASTRAL STAR CHART"), false);
  assert.equal(mapText.includes("Drag sky or hover to trace"), false);
  assert.ok(mapText.includes("Python"));
  assert.ok(mapText.includes("Algorithms"));
  assert.ok(mapText.includes("LAUNCH IN CODE STUDIO"));
  assert.ok(mapText.includes("CH. I"));
  assert.equal(mapText.includes("☰ LIST"), false);
  assert.equal(mapText.includes("+100 XP bonus at 100%"), false);
  assert.equal(mapText.includes("UNSOLVED ("), false);
});

test("AstralDriftBackground renders observatory backdrop and resolves all 4 palettes in dark & light modes", () => {
  const {
    default: AstralDriftBackground,
    getAstralDriftPalette,
  } = loadTsModule("src/components/AstralDriftBackground.tsx");
  for (const palId of ["arcade", "matcha", "amber", "sakura"]) {
    for (const mode of ["dark", "light"]) {
      const p = getAstralDriftPalette(palId, mode);
      assert.match(p.bg0, /^#[0-9A-Fa-f]{6}$/);
      assert.match(p.starHighlight, /^#[0-9A-Fa-f]{6}$/);
    }
  }
  const html = renderThemed(
    React.createElement(AstralDriftBackground, {
      themeMode: "dark",
      section: "home",
    }),
  );
  assert.ok(html.includes("Astral Observatory Drift background"));
});

test("ArcadeHub omits ROM header strip and Gauntlet, while AlgorithmRaceArena renders side-by-side race lanes and custom data bar", () => {
  const arcadeText = visibleText(
    renderThemed(
      React.createElement(ArcadeHub, {
        xpPoints: 1200,
        streakCount: 5,
        solvedIncidents: {},
        isPremium: true,
        onLaunchGame: () => {},
      }),
    ),
  );
  assert.equal(arcadeText.includes("ROM://"), false);
  assert.equal(arcadeText.includes("GAUNTLET"), false);

  const { AlgorithmRaceArena } = loadTsModule(
    "src/components/AlgorithmRaceStage.tsx",
  );
  const raceText = visibleText(
    renderThemed(React.createElement(AlgorithmRaceArena)),
  );
  assert.ok(raceText.includes("QuickSort"));
  assert.ok(raceText.includes("Bubble Sort"));
  assert.ok(raceText.includes("TRY YOUR OWN DATA:"));
  assert.ok(raceText.includes("4× TURBO"));
});

test("ConstellationCodexModal renders illumination meter, track filters, highlighted blueprint, and Studio append CTA", () => {
  const { default: ConstellationCodexModal } = loadTsModule(
    "src/components/ConstellationCodexModal.tsx",
  );
  const sampleLessons = mergeCurriculumLessons([]);
  const codexText = visibleText(
    renderThemed(
      React.createElement(ConstellationCodexModal, {
        lessons: sampleLessons,
        completedLessons: {},
        isStudioActive: true,
        onInsertSnippet: () => {},
        onJumpToLesson: () => {},
        onClose: () => {},
      }),
    ),
  );
  assert.ok(codexText.includes("Constellation Field Guide"));
  assert.ok(codexText.includes("2 / 31 ILLUMINATED"));
  assert.ok(codexText.includes("Variables, Types & F-Strings"));
  assert.ok(codexText.includes("+ APPEND TO EDITOR"));
  assert.ok(codexText.includes("KEY INVARIANT"));
  assert.ok(codexText.includes("CLASSIC PITFALL"));
});

test("StudioCodeEditor renders inline character diff spotlight and SuccessModal renders illuminated Codex blueprint callout", () => {
  const diffEditorText = visibleText(
    renderThemed(
      React.createElement(StudioCodeEditor, {
        selectedLesson: {
          id: "py-01",
          track: "python_basics",
          lesson_order: 1,
          title: "Variables",
          description: "Desc",
          initial_code: "pass",
          is_free: true,
        },
        code: "def solve():\n    return [10, 20, 30, 40]",
        onChangeCode: () => {},
        hasSavedDraft: false,
        pyodideReady: true,
        isExecuting: false,
        onRunPlaygroundOnly: () => {},
        onRunPythonCode: () => {},
        bottomTab: "tests",
        onChangeBottomTab: () => {},
        output: "",
        onClearOutput: () => {},
        testResults: [
          {
            id: 1,
            input: "solve()",
            expected: "[10, 20, 99, 40]",
            actual: "[10, 20, 30, 40]",
            passed: false,
          },
        ],
        selectedTestIndex: 0,
        onSelectTestIndex: () => {},
      }),
    ),
  );
  assert.ok(diffEditorText.includes("DIFF SPOTLIGHT:"));
  assert.ok(diffEditorText.includes("LN 1 · COL 10"));
  assert.ok(diffEditorText.includes("CLOSE"));

  const winText = visibleText(
    renderThemed(
      React.createElement(SuccessModal, {
        xpEarned: 50,
        totalXp: 150,
        streakCount: 3,
        lessonTitle: "Dictionaries",
        hasNextLesson: true,
        codexBlueprintTitle: "Functions, Slicing & Safe Dicts",
        codexConstellation: "CLAVIS",
        onOpenCodex: () => {},
        onNextLesson: () => {},
        onClose: () => {},
      }),
    ),
  );
  assert.ok(winText.includes("CLAVIS · CODEX BLUEPRINT ILLUMINATED"));
  assert.ok(winText.includes("Functions, Slicing & Safe Dicts"));
  assert.ok(winText.includes("OPEN CODEX →"));
});

test("RefactorGolfArena renders CART-07 Big-O Golf scorecard, holes, and live par telemetry", () => {
  const { default: RefactorGolfArena } = loadTsModule(
    "src/components/RefactorGolfArena.tsx",
  );
  const golfText = visibleText(
    renderThemed(
      React.createElement(RefactorGolfArena, {
        pyodideReady: true,
        isPremium: false,
        onRequirePro: () => {},
        onVerifyRefactor: async () => ({
          allPassed: true,
          results: [],
          stdout: "",
        }),
        onAwardGolfXp: () => {},
      }),
    ),
  );
  assert.ok(golfText.includes("CART-07 · CODE REFACTOR & BIG-O GOLF"));
  assert.ok(golfText.includes("Two-Sum Hash Lookup"));
  assert.ok(golfText.includes("LINE PAR"));
  assert.ok(golfText.includes("GRADE & BENCHMARK"));
});

test("GhostDuelPaceBar and GhostDuelVerdictCard render live duel pace and rematch controls", () => {
  const { GhostDuelPaceBar, GhostDuelVerdictCard } = loadTsModule(
    "src/components/GhostDuelBanner.tsx",
  );
  const duel = {
    v: 1,
    mode: "blitz",
    challenger: "Nova",
    seed: "blitz-seed-1",
    targetScore: 10,
    targetTimeSec: 60,
  };
  const paceText = visibleText(
    renderThemed(
      React.createElement(GhostDuelPaceBar, {
        challenge: duel,
        playerScore: 7,
        progressRatio: 0.5,
      }),
    ),
  );
  assert.ok(paceText.includes("GHOST DUEL"));
  assert.ok(paceText.includes("VS @NOVA"));
  assert.ok(paceText.includes("+2 AHEAD OF GHOST"));

  const verdictText = visibleText(
    renderThemed(
      React.createElement(GhostDuelVerdictCard, {
        challenge: duel,
        playerScore: 12,
        playerTimeSec: 60,
      }),
    ),
  );
  assert.ok(verdictText.includes("GHOST DEFEATED"));
  assert.ok(verdictText.includes("SEND REMATCH LINK"));
});

test("ToolBlueprintsPanel renders 3-stage Build-a-Tool blueprints and progressive live widget preview", () => {
  const { default: ToolBlueprintsPanel } = loadTsModule(
    "src/components/ToolBlueprintsPanel.tsx",
  );
  const bpText = visibleText(
    renderThemed(
      React.createElement(ToolBlueprintsPanel, {
        pyodideReady: true,
        isPremium: false,
        onRequirePro: () => {},
        onRunPython: async () => "",
        onVerifyBuild: async () => ({
          allPassed: true,
          results: [],
          stdout: "",
        }),
        onAwardBuildXp: () => {},
      }),
    ),
  );
  assert.ok(bpText.includes("Autocomplete Search Engine"));
  assert.ok(bpText.includes("Stage 1: Prefix Matcher"));
  assert.ok(bpText.includes("RATE LIMITER"));
  assert.ok(bpText.includes("RUN STAGE WIDGET"));
});

test("PaywallModal displays Polar trust copy and checkout error feedback cleanly", () => {
  const { default: PaywallModal } = loadTsModule(
    "src/components/PaywallModal.tsx",
  );
  const paywallText = visibleText(
    renderThemed(
      React.createElement(PaywallModal, {
        onClose: () => {},
        onUpgrade: () => {},
        loading: false,
        hasSession: true,
        errorMessage: "Checkout service temporarily unavailable.",
      }),
    ),
  );
  assert.ok(paywallText.includes("Polar"));
  assert.ok(paywallText.includes("$3.99"));
  assert.ok(paywallText.includes("$24 billed yearly"));
  assert.ok(paywallText.includes("$39"));
  assert.ok(paywallText.includes("200 interactive modules across 5 tracks"));
  assert.ok(paywallText.includes("SQLite & Backend APIs (60 Modules)"));
  assert.ok(paywallText.includes("Checkout service temporarily unavailable."));
});

test("MockInterviewArena renders CART-08 25-minute loops, free Junior Loop, and Pro SWE loops cleanly", () => {
  const { default: MockInterviewArena } = loadTsModule(
    "src/components/MockInterviewArena.tsx",
  );
  const lobbyText = visibleText(
    renderThemed(
      React.createElement(MockInterviewArena, {
        pyodideReady: true,
        isPremium: false,
        onRequirePro: () => {},
        onVerifyCandidateCode: async () => ({
          allPassed: true,
          results: [],
          stdout: "",
        }),
        onAwardInterviewXp: () => {},
      }),
    ),
  );
  assert.ok(lobbyText.includes("CART-08 · MOCK TECHNICAL INTERVIEW SIMULATOR"));
  assert.ok(lobbyText.includes("25-Minute Engineering Interview Loops"));
  assert.ok(lobbyText.includes("Junior Backend Loop: Stacks & Dedupe"));
  assert.ok(lobbyText.includes("FREE TRY"));
  assert.ok(lobbyText.includes("START 25:00 LOOP →"));
  assert.ok(lobbyText.includes("UNLOCK PRO →"));
});

test("VisualLessonPanel renders HTTP & Security Inspector card with Live Trace switcher for Track 05", () => {
  const { default: VisualLessonPanel } = loadTsModule(
    "src/components/VisualLessonPanel.tsx",
  );
  const text = visibleText(
    renderThemed(
      React.createElement(VisualLessonPanel, {
        type: "http_inspector",
        data: {
          method: "DELETE",
          path: "/api/v1/projects/7",
          headers: { Authorization: "Bearer <member_42>" },
          body: "actor.id=42 != owner.id=7",
          status: 403,
          response: '{ "status": 403, "error": "Forbidden" }',
          securityNote: "IDOR is #1 on the OWASP API Security Top 10.",
        },
        onRunLiveTrace: () => {},
      }),
    ),
  );
  assert.ok(text.includes("HTTP & SECURITY INSPECTOR"));
  assert.ok(text.includes("DELETE"));
  assert.ok(text.includes("/api/v1/projects/7"));
  assert.ok(text.includes("HTTP 403"));
  assert.ok(text.includes("IDOR is #1 on the OWASP API Security Top 10."));
  assert.ok(text.includes("LIVE TRACE"));
  assert.ok(text.includes("HTTP INSPECTOR"));
});

test("LessonProblemPanel renders Chapter Progress Ribbon, structured I/O example tags, and SQL Cheat Sheet header", () => {
  const allLessons = mergeCurriculumLessons([]);
  const sqlLessons = allLessons.filter((l) => l.track === "sql_databases");
  const sqlMod1 = sqlLessons.find((l) => l.lesson_order === 1 && !l.is_recap);
  assert.ok(sqlMod1);
  const sqlEnrich = getLessonEnrichment(sqlMod1);

  const cheatText = visibleText(
    renderThemed(
      React.createElement(LessonProblemPanel, {
        selectedLesson: sqlMod1,
        activeTrack: "sql_databases",
        completedLessons: { [sqlMod1.id]: true },
        activeTab: "problem",
        onChangeActiveTab: () => {},
        explainStyle: "cheatsheet",
        onChangeExplainStyle: () => {},
        lessonEnrichment: sqlEnrich,
        onLoadGuidedSteps: () => {},
        testResults: null,
        isPremium: true,
        onOpenPaywall: () => {},
        trackLessons: sqlLessons,
        onSelectLesson: () => {},
      }),
    ),
  );
  assert.ok(cheatText.includes("CH. I"));
  assert.ok(cheatText.includes("1/5"));
  assert.ok(cheatText.includes("SQL SYNTAX PATTERN"));

  const missionText = visibleText(
    renderThemed(
      React.createElement(LessonProblemPanel, {
        selectedLesson: sqlMod1,
        activeTrack: "sql_databases",
        completedLessons: {},
        activeTab: "mission",
        onChangeActiveTab: () => {},
        explainStyle: "guide",
        onChangeExplainStyle: () => {},
        lessonEnrichment: sqlEnrich,
        onLoadGuidedSteps: () => {},
        testResults: null,
        isPremium: true,
        onOpenPaywall: () => {},
        trackLessons: sqlLessons,
      }),
    ),
  );
  assert.ok(missionText.includes("INPUT"));
  assert.ok(missionText.includes("OUTPUT"));
});

test("StudioCodeEditor renders Guided Easy Mode toggle + Fill 1 Blank button, and Showcase renders 15-Sec Challenge CTA", () => {
  const editorText = visibleText(
    renderThemed(
      React.createElement(StudioCodeEditor, {
        selectedLesson: {
          id: "exp-py-01",
          track: "python_basics",
          lesson_order: 1,
          title: "Vars",
          description: "Desc",
          initial_code: "def solve(x):\n    pass",
          is_free: true,
        },
        code: "def solve(x):\n    return ___",
        onChangeCode: () => {},
        hasSavedDraft: false,
        pyodideReady: true,
        isExecuting: false,
        onRunPlaygroundOnly: () => {},
        onRunPythonCode: () => {},
        bottomTab: "console",
        onChangeBottomTab: () => {},
        output: "",
        onClearOutput: () => {},
        testResults: null,
        selectedTestIndex: 0,
        onSelectTestIndex: () => {},
        guidedAssistEnabled: true,
        onToggleGuidedAssist: () => {},
        onRevealOneBlank: () => {},
      }),
    ),
  );
  assert.ok(editorText.includes("1 BLANK (TAB)"));
  assert.ok(editorText.includes("FILL 1 BLANK"));
  assert.ok(editorText.includes("EASY MODE"));
  assert.ok(editorText.includes("WORD BANK"));
  assert.ok(editorText.includes("?"));
  assert.ok(editorText.includes("return"));

  const { default: ShowcaseLandingScreen } = loadTsModule(
    "src/components/ShowcaseLandingScreen.tsx",
  );
  const showcaseText = visibleText(
    renderThemed(React.createElement(ShowcaseLandingScreen, {})),
  );
  assert.ok(showcaseText.includes("Begin Your Adventure"));
  assert.equal(showcaseText.includes("Try a 15-Sec Challenge"), false);
  assert.equal(showcaseText.includes("8 VISUALIZER ENGINES"), false);

  const allCurr = mergeCurriculumLessons([]);
  const pyCh1 = allCurr.filter(
    (l) => l.track === "python_basics" && !l.is_recap && l.lesson_order <= 4,
  );
  const homeSpotlightText = visibleText(
    renderThemed(
      React.createElement(HomeMenuScreen, {
        lessons: allCurr,
        completedLessons: {
          [pyCh1[0].id]: true,
          [pyCh1[1].id]: true,
          [pyCh1[2].id]: true,
        },
        isPremium: false,
        activeTrack: "python_basics",
        totalXp: 150,
        streakCount: 2,
        totalSolvedCount: 3,
        onSelectTrack: () => {},
        onSelectLesson: () => {},
        onNavigateMode: () => {},
      }),
    ),
  );
  assert.ok(homeSpotlightText.includes("Skill Map"));
  assert.equal(homeSpotlightText.includes("TODAY'S NEXT STEP"), false);
  assert.equal(homeSpotlightText.includes("1 MORE TO CH. I BOSS"), false);
  assert.equal(homeSpotlightText.includes("1/2 SHIELD"), false);
  assert.equal(homeSpotlightText.includes("solved"), false);
  assert.ok(homeSpotlightText.includes("Devy"));
  assert.ok(homeSpotlightText.includes("Python"));
  assert.ok(homeSpotlightText.includes("Arcade"));

  const scratchpadText = visibleText(
    renderThemed(
      React.createElement(PythonScratchpad, {
        pyodideReady: true,
        onRunPython: async () => "ok",
        initialSharedSnippet: {
          title: "Cool Fib",
          code: "print(42)",
        },
      }),
    ),
  );
  assert.ok(scratchpadText.includes("SHARE LINK"));
  assert.ok(scratchpadText.includes("SHARED SNIPPET LOADED"));
  assert.ok(scratchpadText.includes("Cool Fib"));

  // SQL InteractiveConceptBox uses SQL labels & syntax (no stray "sql" fence line)
  const sqlLesson01 = allCurr.find(
    (l) => l.track === "sql_databases" && l.lesson_order === 1,
  );
  assert.ok(sqlLesson01);
  const sqlGuideText = visibleText(
    renderThemed(
      React.createElement(LessonProblemPanel, {
        selectedLesson: sqlLesson01,
        activeTrack: "sql_databases",
        completedLessons: {},
        activeTab: "problem",
        onChangeActiveTab: () => {},
        explainStyle: "guide",
        onChangeExplainStyle: () => {},
        lessonEnrichment: getLessonEnrichment(sqlLesson01),
        onLoadGuidedSteps: () => {},
        testResults: null,
        isPremium: true,
        onOpenPaywall: () => {},
      }),
    ),
  );
  assert.ok(sqlGuideText.includes("SQL EXAMPLE"));
  assert.ok(sqlGuideText.includes("QUERY RESULT:"));

  // Mission Brief collapses GuidedScaffoldingCard cleanly when Easy Mode blanks are already active
  const compactMissionText = visibleText(
    renderThemed(
      React.createElement(LessonProblemPanel, {
        selectedLesson: sqlLesson01,
        activeTrack: "sql_databases",
        completedLessons: {},
        activeTab: "mission",
        onChangeActiveTab: () => {},
        explainStyle: "guide",
        onChangeExplainStyle: () => {},
        lessonEnrichment: getLessonEnrichment(sqlLesson01),
        onLoadGuidedSteps: () => {},
        userCode: "SELECT ___\nFROM quests;",
        testResults: null,
        isPremium: true,
        onOpenPaywall: () => {},
      }),
    ),
  );
  assert.ok(compactMissionText.includes("EASY MODE ACTIVE · 1 BLANK"));
});

test("ReadingDiagramCard renders all 4 interactive diagram primitives cleanly across dark and light modes", () => {
  const { default: ReadingDiagramCard } = loadTsModule(
    "src/components/ReadingDiagramCard.tsx",
  );
  const { READING_ARTICLES } = loadTsModule(
    "src/constants/readingLibrary/index.ts",
  );

  const sampleKinds = [
    "pipeline_steps",
    "toggle_compare",
    "layered_stack",
    "matrix_grid",
  ];
  for (const kind of sampleKinds) {
    const article = READING_ARTICLES.find((a) => a.diagram.kind === kind);
    assert.ok(article, `Expected sample article for diagram kind ${kind}`);
    for (const mode of ["dark", "light"]) {
      const text = visibleText(
        renderThemed(
          React.createElement(ReadingDiagramCard, {
            diagram: article.diagram,
            accent: "#38BDF8",
            articleId: article.id,
          }),
          mode,
        ),
      );
      assert.ok(
        text.includes(article.diagram.title),
        `Expected diagram title for ${kind} in ${mode}`,
      );
      if (kind === "pipeline_steps") {
        assert.ok(text.includes("STEP 1 /"));
        assert.ok(text.includes(article.diagram.steps[0].label));
      } else if (kind === "toggle_compare") {
        assert.ok(text.includes(article.diagram.modes[0].label));
        assert.ok(text.includes(article.diagram.modes[0].metric));
      } else if (kind === "layered_stack") {
        assert.ok(text.includes(article.diagram.layers[0].label));
        assert.ok(text.includes(article.diagram.layers[0].metric));
      } else if (kind === "matrix_grid") {
        assert.ok(text.includes(article.diagram.options[0].title));
        assert.ok(text.includes("BEST FOR"));
      }
    }
  }
});

test("ReadingLibraryScreen renders 6-subject hub and full standalone article reader without practice links", () => {
  const { default: ReadingLibraryScreen } = loadTsModule(
    "src/components/ReadingLibraryScreen.tsx",
  );
  const { resetReadingLibraryState } = loadTsModule(
    "src/utils/readingLibraryState.ts",
  );
  resetReadingLibraryState();

  const hubHtml = renderThemed(
    React.createElement(ReadingLibraryScreen, {
      onAwardReadXp: () => {},
    }),
  );
  const hubText = visibleText(hubHtml);
  assert.ok(hubHtml.includes("reading-library-screen"));
  assert.ok(hubText.includes("Tech Reading Library"));
  assert.ok(hubText.includes("0 / 46 READ"));
  assert.ok(hubText.includes("How the Internet Actually Works"));
  assert.ok(hubText.includes("Under the Hood of Computers"));
  assert.ok(hubText.includes("Databases & Storage Engines"));
  assert.ok(hubText.includes("Software Engineering & Architecture"));
  assert.ok(hubText.includes("Security & Auth Essentials"));
  assert.ok(hubText.includes("AI & Modern Tech"));
  assert.ok(hubText.includes("How Browsers & Frontend Work"));
  assert.ok(hubText.includes("Linux, Terminals & Operating Systems"));
  assert.ok(hubText.includes("Cloud Computing & Scaling Apps"));
  assert.ok(hubText.includes("Game Dev, 3D Graphics & GPUs"));
  assert.ok(hubText.includes("Everyday Tech Magic"));
  assert.ok(hubText.includes("Programming Languages & Compilers"));

  const readerHtml = renderThemed(
    React.createElement(ReadingLibraryScreen, {
      onAwardReadXp: () => {},
      initialSubjectId: "internet",
      initialArticleId: "url-journey",
    }),
  );
  const readerText = visibleText(readerHtml);
  assert.ok(
    readerHtml.includes("article-hero-icon-lib_url_journey"),
    "Expected custom article hero icon box in reader header",
  );
  assert.ok(readerText.includes("What Happens When You Type a URL"));
  assert.ok(readerText.includes("TL;DR"));
  assert.ok(readerText.includes("INTERACTIVE DIAGRAM"));
  assert.ok(readerText.includes("WHY IT MATTERS"));
  assert.ok(readerText.includes("COMMON MYTH"));
  assert.ok(readerText.includes("Mark as Read (+15 XP)"));
  assert.equal(readerText.includes("LAUNCH IN CODE STUDIO"), false);
  assert.equal(readerText.includes("Practice in Studio"), false);

  // Verify every subject and reading page renders its own unique custom SVG icon via StudioIcon
  const { READING_ARTICLES, READING_SUBJECTS } = loadTsModule(
    "src/constants/readingLibrary/index.ts",
  );
  const { StudioIcon } = loadTsModule("src/components/StudioIcon.tsx");
  const renderedIconSvgs = new Set();
  for (const subject of READING_SUBJECTS) {
    const iconHtml = renderThemed(
      React.createElement(StudioIcon, { name: subject.icon, size: 24 }),
    );
    const svgMatch = iconHtml.match(/<svg[\s\S]*?<\/svg>/);
    assert.ok(svgMatch, `Expected SVG output for subject icon ${subject.icon}`);
    renderedIconSvgs.add(svgMatch[0]);
  }
  for (const article of READING_ARTICLES) {
    const iconHtml = renderThemed(
      React.createElement(StudioIcon, { name: article.icon, size: 24 }),
    );
    const svgMatch = iconHtml.match(/<svg[\s\S]*?<\/svg>/);
    assert.ok(svgMatch, `Expected SVG output for reading icon ${article.icon}`);
    renderedIconSvgs.add(svgMatch[0]);
  }
  assert.equal(
    renderedIconSvgs.size,
    READING_SUBJECTS.length + READING_ARTICLES.length,
    "Expected all 12 subjects and 46 reading articles to render 58 unique custom SVG icons",
  );

  // Verify every single article across all 12 subjects renders without raw markdown backticks or practice links
  for (const article of READING_ARTICLES) {
    const html = renderThemed(
      React.createElement(ReadingLibraryScreen, {
        onAwardReadXp: () => {},
        initialSubjectId: article.subjectId,
        initialArticleId: article.id,
      }),
    );
    const txt = visibleText(html);
    assert.equal(
      txt.includes("`"),
      false,
      `Expected no raw markdown backticks in ${article.id}`,
    );
    assert.equal(
      txt.includes("LAUNCH IN CODE STUDIO") || txt.includes("Practice in Studio"),
      false,
      `Expected standalone reading article ${article.id} to omit practice links`,
    );
  }

  // Important #4: inline backticks in prose and diagrams must render as styled code without literal backticks
  const btreeHtml = renderThemed(
    React.createElement(ReadingLibraryScreen, {
      onAwardReadXp: () => {},
      initialSubjectId: "databases",
      initialArticleId: "btree-indexes",
    }),
    "light",
  );
  const btreeText = visibleText(btreeHtml);
  assert.equal(
    btreeText.includes("`"),
    false,
    "Expected no raw markdown backticks in btree-indexes article reader",
  );
  assert.ok(btreeText.includes("EXPLAIN ANALYZE"));

  const eventLoopHtml = renderThemed(
    React.createElement(ReadingLibraryScreen, {
      onAwardReadXp: () => {},
      initialSubjectId: "computers",
      initialArticleId: "threads-event-loop",
    }),
    "light",
  );
  const eventLoopText = visibleText(eventLoopHtml);
  assert.equal(
    eventLoopText.includes("`"),
    false,
    "Expected no raw markdown backticks in threads-event-loop diagram or prose",
  );
  assert.ok(eventLoopText.includes("await fetch(...)"));

  // Important #3: light-mode read check badge uses high-contrast emerald, not #6EE7B7 mint
  const { toggleReadingArticleRead } = loadTsModule(
    "src/utils/readingLibraryState.ts",
  );
  toggleReadingArticleRead("url-journey", 9000);
  const lightHubHtml = renderThemed(
    React.createElement(ReadingLibraryScreen, {
      onAwardReadXp: () => {},
      initialSubjectId: "internet",
      initialArticleId: null,
    }),
    "light",
  );
  assert.equal(
    lightHubHtml.includes("color:rgb(110, 231, 183)") ||
      lightHubHtml.includes("color:#6EE7B7"),
    false,
    "Expected no low-contrast #6EE7B7 text in light mode ReadingLibraryScreen",
  );
  resetReadingLibraryState();
});
