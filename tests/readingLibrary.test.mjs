import assert from "node:assert/strict";
import test from "node:test";
import { loadTsModule } from "./helpers/loadTs.mjs";

const {
  getArticlesForSubject,
  getReadingSubjectProgress,
  READING_ARTICLES,
  READING_SUBJECTS,
  searchReadingArticles,
} = loadTsModule("src/constants/readingLibrary/index.ts");

const {
  getReadingLibraryState,
  hydrateReadingLibraryState,
  mergeReadingLibraryState,
  READING_ARTICLE_XP,
  resetReadingLibraryState,
  subscribeReadingLibrary,
  toggleReadingArticleRead,
} = loadTsModule("src/utils/readingLibraryState.ts");

test("toggleReadingArticleRead awards +15 XP once and never double-awards on unmark/re-mark", () => {
  resetReadingLibraryState();
  let notified = 0;
  const unsub = subscribeReadingLibrary(() => {
    notified += 1;
  });

  const first = toggleReadingArticleRead("url-journey", 1000);
  assert.equal(first.isRead, true);
  assert.equal(first.xpAwarded, READING_ARTICLE_XP);
  assert.equal(READING_ARTICLE_XP, 15);
  assert.equal(first.state.readIds["url-journey"], true);
  assert.equal(first.state.xpAwardedIds["url-journey"], true);
  assert.equal(first.state.updatedAt, 1000);

  const unmarked = toggleReadingArticleRead("url-journey", 2000);
  assert.equal(unmarked.isRead, false);
  assert.equal(unmarked.xpAwarded, 0);
  assert.equal(unmarked.state.readIds["url-journey"], undefined);
  assert.equal(unmarked.state.xpAwardedIds["url-journey"], true);

  const remarked = toggleReadingArticleRead("url-journey", 3000);
  assert.equal(remarked.isRead, true);
  assert.equal(remarked.xpAwarded, 0);
  assert.equal(getReadingLibraryState().readIds["url-journey"], true);
  assert.equal(notified, 3);
  unsub();
});

test("mergeReadingLibraryState unions xpAwardedIds monotonically and uses latest updatedAt for readIds", () => {
  const merged = mergeReadingLibraryState(
    { readIds: {}, xpAwardedIds: { "url-journey": true }, updatedAt: 5000 },
    {
      readIds: { "url-journey": true, "btree-indexes": true },
      xpAwardedIds: { "btree-indexes": true },
      updatedAt: 3000,
    },
  );
  assert.equal(merged.xpAwardedIds["url-journey"], true);
  assert.equal(merged.xpAwardedIds["btree-indexes"], true);
  assert.equal(merged.readIds["url-journey"], undefined);
  assert.equal(merged.updatedAt, 5000);

  // Equal timestamps fall back to union for readIds
  const tied = mergeReadingLibraryState(
    { readIds: { "url-journey": true }, xpAwardedIds: { "url-journey": true }, updatedAt: 1000 },
    { readIds: { "btree-indexes": true }, xpAwardedIds: { "btree-indexes": true }, updatedAt: 1000 },
  );
  assert.equal(tied.readIds["url-journey"], true);
  assert.equal(tied.readIds["btree-indexes"], true);

  resetReadingLibraryState();
  const hydrated = hydrateReadingLibraryState(tied);
  assert.equal(hydrated.readIds["url-journey"], true);
  assert.equal(hydrated.readIds["btree-indexes"], true);
});

test("READING_SUBJECTS and READING_ARTICLES define 12 subjects and 46 well-formed interactive articles", () => {
  assert.equal(READING_SUBJECTS.length, 12);
  assert.equal(READING_ARTICLES.length, 46);
  const subjectIds = new Set(READING_SUBJECTS.map((s) => s.id));
  const subjectIcons = new Set();
  for (const subject of READING_SUBJECTS) {
    assert.ok(
      typeof subject.icon === "string" && subject.icon.startsWith("lib_subj_"),
      `Expected custom lib_subj_* icon for subject ${subject.id}, got ${subject.icon}`,
    );
    assert.equal(
      subjectIcons.has(subject.icon),
      false,
      `Duplicate subject icon: ${subject.icon}`,
    );
    subjectIcons.add(subject.icon);
  }
  const articleIds = new Set();
  const articleIcons = new Set();
  for (const article of READING_ARTICLES) {
    assert.ok(subjectIds.has(article.subjectId));
    assert.equal(
      articleIds.has(article.id),
      false,
      `Duplicate article id: ${article.id}`,
    );
    articleIds.add(article.id);
    assert.ok(
      typeof article.icon === "string" && article.icon.startsWith("lib_"),
      `Expected custom lib_* icon for ${article.id}, got ${article.icon}`,
    );
    assert.equal(
      articleIcons.has(article.icon),
      false,
      `Duplicate article icon: ${article.icon}`,
    );
    articleIcons.add(article.icon);
    assert.ok(article.readMinutes >= 2 && article.readMinutes <= 8);
    assert.ok(article.tldr.length >= 25);
    assert.ok(article.sections.length >= 2 && article.sections.length <= 4);
    assert.ok(article.whyItMatters.length >= 20);
    assert.ok(article.commonMyth.length >= 20);
    assert.ok(article.keywords.length >= 3);
    const d = article.diagram;
    if (d.kind === "pipeline_steps") assert.ok(d.steps.length >= 3);
    else if (d.kind === "toggle_compare") assert.ok(d.modes.length >= 2);
    else if (d.kind === "layered_stack") assert.ok(d.layers.length >= 3);
    else if (d.kind === "matrix_grid") assert.ok(d.options.length >= 3);
    else assert.fail(`Unknown diagram kind: ${d.kind}`);
  }

  assert.equal(getArticlesForSubject("internet").length, 4);
  assert.equal(getArticlesForSubject("computers").length, 4);
  assert.equal(getArticlesForSubject("databases").length, 4);
  assert.equal(getArticlesForSubject("architecture").length, 4);
  assert.equal(getArticlesForSubject("security").length, 3);
  assert.equal(getArticlesForSubject("ai_modern").length, 3);
  assert.equal(getArticlesForSubject("frontend").length, 4);
  assert.equal(getArticlesForSubject("os_linux").length, 4);
  assert.equal(getArticlesForSubject("cloud").length, 4);
  assert.equal(getArticlesForSubject("graphics_games").length, 4);
  assert.equal(getArticlesForSubject("everyday_tech").length, 4);
  assert.equal(getArticlesForSubject("languages").length, 4);

  const prog = getReadingSubjectProgress("internet", {
    [getArticlesForSubject("internet")[0].id]: true,
  });
  assert.equal(prog.readCount, 1);
  assert.equal(prog.totalCount, 4);
  assert.equal(prog.ratio, 0.25);

  assert.deepEqual(searchReadingArticles("   "), []);
  assert.ok(
    searchReadingArticles("B-Tree").some((a) => a.subjectId === "databases"),
  );
  assert.ok(searchReadingArticles("JWT").some((a) => a.subjectId === "security"));
  assert.ok(searchReadingArticles("LLM").some((a) => a.subjectId === "ai_modern"));
  assert.ok(searchReadingArticles("React").some((a) => a.subjectId === "frontend"));
  assert.ok(searchReadingArticles("Linux").some((a) => a.subjectId === "os_linux"));
  assert.ok(searchReadingArticles("Serverless").some((a) => a.subjectId === "cloud"));
  assert.ok(searchReadingArticles("GPU").some((a) => a.subjectId === "graphics_games"));
  assert.ok(searchReadingArticles("GPS").some((a) => a.subjectId === "everyday_tech"));
  assert.ok(searchReadingArticles("TypeScript").some((a) => a.subjectId === "languages"));
});

test("useStudioSync hydrates STORAGE_READING_LIBRARY_KEY on native and resolves deferred cloud sync from latest ref state", () => {
  const { STORAGE_READING_LIBRARY_KEY } = loadTsModule(
    "src/utils/readingLibraryState.ts",
  );
  const {
    buildDeferredCloudSyncSnapshot,
    STUDIO_HYDRATE_STORAGE_KEYS,
  } = loadTsModule("src/hooks/useStudioSync.ts");

  // Critical #2: native AsyncStorage hydration must include reading library key
  assert.ok(
    Array.isArray(STUDIO_HYDRATE_STORAGE_KEYS) &&
      STUDIO_HYDRATE_STORAGE_KEYS.includes(STORAGE_READING_LIBRARY_KEY),
    "Expected STUDIO_HYDRATE_STORAGE_KEYS to include STORAGE_READING_LIBRARY_KEY",
  );

  // Critical #1: deferred timer flush must read latest ref XP/streak rather than stale closed-over values
  const latestRef = {
    current: {
      xpPoints: 115,
      streakCount: 2,
      lastActiveDate: "2026-12-19",
      completedLessons: {},
      completedChallenges: {},
      peekedSolutions: {},
      solvedIncidents: {},
      claimedChapters: {},
      claimedStreakMilestones: {},
      streakShields: 0,
      dailyCompletedDate: null,
      activeTrack: "python_basics",
      codeDrafts: {},
      updatedAt: "2026-12-19T12:00:01.000Z",
    },
  };
  const flushed = buildDeferredCloudSyncSnapshot(latestRef.current, {
    readingLibrary: {
      readIds: { "url-journey": true },
      xpAwardedIds: { "url-journey": true },
      updatedAt: 5000,
    },
  });
  assert.equal(flushed.xpPoints, 115);
  assert.equal(flushed.streakCount, 2);
  assert.equal(flushed.lastActiveDate, "2026-12-19");
  assert.equal(flushed.readingLibrary?.readIds["url-journey"], true);
});
