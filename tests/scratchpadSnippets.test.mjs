import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import test from "node:test";
import { loadTsModule } from "./helpers/loadTs.mjs";

const {
  MAX_SHARED_SNIPPET_CHARS,
  SCRATCHPAD_TEMPLATES,
  buildPlaygroundShareUrl,
  decodePlaygroundShareToken,
  deleteScratchpadSnippet,
  encodePlaygroundShareToken,
  readSavedSnippets,
  readScratchpadDraft,
  resetScratchpadForTesting,
  saveScratchpadSnippet,
  writeScratchpadDraft,
} = loadTsModule("src/utils/scratchpadSnippets.ts");

test("scratchpadSnippets templates all execute cleanly in real python3 with non-empty output", () => {
  assert.equal(SCRATCHPAD_TEMPLATES.length, 6);
  const ids = new Set();

  for (const tpl of SCRATCHPAD_TEMPLATES) {
    assert.ok(!ids.has(tpl.id), `Duplicate template id: ${tpl.id}`);
    ids.add(tpl.id);
    const out = execFileSync("python3", ["-c", tpl.code], {
      encoding: "utf8",
      timeout: 3000,
    }).trim();
    assert.ok(out.length > 0, `Template ${tpl.id} should print non-empty output`);
  }
});

test("scratchpadSnippets persists live draft and manages saved snippets cleanly", () => {
  resetScratchpadForTesting();

  // Default draft loads the Cozy Starter template
  assert.ok(readScratchpadDraft().includes("playground.py"));

  writeScratchpadDraft("print('hello devy')");
  assert.equal(readScratchpadDraft(), "print('hello devy')");

  assert.deepEqual(readSavedSnippets(), []);
  const afterSave = saveScratchpadSnippet({
    title: "My Test Script",
    code: "print(42)",
  });
  assert.equal(afterSave.length, 1);
  assert.equal(afterSave[0].title, "My Test Script");

  // Updating same title overwrites rather than duplicating
  const afterUpdate = saveScratchpadSnippet({
    title: "my test script",
    code: "print(99)",
  });
  assert.equal(afterUpdate.length, 1);
  assert.equal(afterUpdate[0].code, "print(99)");

  // Deleting removes cleanly
  const afterDelete = deleteScratchpadSnippet(afterUpdate[0].id);
  assert.deepEqual(afterDelete, []);

  resetScratchpadForTesting();
});

test("playground share link tokens round-trip UTF-8/emoji Python scripts safely and reject malformed inputs", () => {
  const sample = {
    title: "Cozy FizzBuzz 🐍",
    code: 'for i in range(1, 6):\n    print("🔥", i * i)\n',
  };
  const token = encodePlaygroundShareToken(sample);
  assert.ok(token.length > 10);
  assert.equal(/[+/=]/.test(token), false, "token must be URL-safe base64url");

  const decoded = decodePlaygroundShareToken(token);
  assert.deepEqual(decoded, sample);

  const shareUrl = buildPlaygroundShareUrl(sample, "https://devy.app/");
  assert.ok(shareUrl.startsWith("https://devy.app/?mode=playground&snippet="));
  const parsedToken = new URL(shareUrl).searchParams.get("snippet");
  assert.deepEqual(decodePlaygroundShareToken(parsedToken), sample);

  // Reject invalid / empty tokens gracefully
  assert.equal(decodePlaygroundShareToken(""), null);
  assert.equal(decodePlaygroundShareToken("!!!not-base64!!!"), null);
  assert.equal(decodePlaygroundShareToken("x".repeat(9000)), null);

  // Enforces safe character limit
  const huge = encodePlaygroundShareToken({ code: "a".repeat(MAX_SHARED_SNIPPET_CHARS + 500) });
  const hugeDecoded = decodePlaygroundShareToken(huge);
  assert.equal(hugeDecoded?.code.length, MAX_SHARED_SNIPPET_CHARS);
});
