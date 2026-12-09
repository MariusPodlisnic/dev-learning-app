import assert from "node:assert/strict";
import test from "node:test";
import { loadTsModule } from "./helpers/loadTs.mjs";

const { parseFormattedBlocks, parseInlineSegments } = loadTsModule(
  "src/utils/formattedTextParser.ts",
);
const { mergeCurriculumLessons, LESSON_ENRICHMENTS } = loadTsModule(
  "src/constants/curriculum.ts",
);
const { buildOrganizedLearnView } = loadTsModule("src/utils/lessonContent.ts");

test("parseFormattedBlocks separates intro sentences from numbered and bullet lists", () => {
  const mixedNumbered =
    "**Binary Search** halves the range:\n1. Set `low = 0`.\n2. Inspect `mid`.\n3. Narrow left or right.";
  const blocks = parseFormattedBlocks(mixedNumbered);
  assert.equal(blocks.length, 2);
  assert.deepEqual(blocks[0], {
    type: "paragraph",
    text: "**Binary Search** halves the range:",
  });
  assert.deepEqual(blocks[1], {
    type: "numbered-list",
    items: [
      { marker: "1", text: "Set `low = 0`." },
      { marker: "2", text: "Inspect `mid`." },
      { marker: "3", text: "Narrow left or right." },
    ],
  });

  const mixedBullets = "Key rules:\n• First rule\n- Second rule";
  const bulletBlocks = parseFormattedBlocks(mixedBullets);
  assert.equal(bulletBlocks.length, 2);
  assert.deepEqual(bulletBlocks[0], { type: "paragraph", text: "Key rules:" });
  assert.deepEqual(bulletBlocks[1], {
    type: "bullet-list",
    items: ["First rule", "Second rule"],
  });
});

test("parseFormattedBlocks extracts fenced Python and SQL code blocks cleanly", () => {
  const raw = "Intro line.\n\n```python\nx = 1 + 2\n```\n\n```sql\nSELECT 1;\n```";
  const blocks = parseFormattedBlocks(raw);
  assert.equal(blocks.length, 3);
  assert.deepEqual(blocks[1], {
    type: "code",
    lang: "PYTHON",
    code: "x = 1 + 2",
  });
  assert.deepEqual(blocks[2], {
    type: "code",
    lang: "SQL",
    code: "SELECT 1;",
  });
});

test("parseInlineSegments renders inline code, nested bold+code, and ignores math exponents like 2**2", () => {
  const mathLine = parseInlineSegments("100 * (2**2) + 2**3 = 408");
  assert.deepEqual(mathLine, [{ type: "text", value: "100 * (2**2) + 2**3 = 408" }]);

  const mixed = parseInlineSegments(
    'Use **`hmac.compare_digest`** and **Delete `pass`** with `2**n` in **O(n)**!',
  );
  assert.deepEqual(mixed, [
    { type: "text", value: "Use " },
    { type: "code", value: "hmac.compare_digest" },
    { type: "text", value: " and " },
    { type: "bold", value: "Delete " },
    { type: "code", value: "pass" },
    { type: "text", value: " with " },
    { type: "code", value: "2**n" },
    { type: "text", value: " in " },
    { type: "bold", value: "O(n)" },
    { type: "text", value: "!" },
  ]);
});

test("all 150 core lessons parse cleanly without giant unstructured prose walls", () => {
  const lessons = mergeCurriculumLessons([]);
  assert.equal(lessons.length, 150);

  for (const lesson of lessons) {
    const enrich = LESSON_ENRICHMENTS.find(
      (e) => e.matchTrack === lesson.track && e.matchOrder === lesson.lesson_order,
    );
    const view = buildOrganizedLearnView(lesson.content, enrich);
    const blocks = parseFormattedBlocks(view.explanationText);
    assert.ok(blocks.length > 0, `${lesson.id} should produce >= 1 formatted block`);

    for (const block of blocks) {
      if (block.type === "paragraph") {
        const words = block.text.split(/\s+/).filter(Boolean).length;
        assert.ok(
          words <= 55,
          `${lesson.id} has oversized unstructured paragraph (${words} words): ${block.text.slice(0, 80)}`,
        );
      }
    }
  }
});
