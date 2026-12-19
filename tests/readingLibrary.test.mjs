import assert from "node:assert/strict";
import test from "node:test";
import { loadTsModule } from "./helpers/loadTs.mjs";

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
