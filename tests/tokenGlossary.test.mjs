import assert from "node:assert/strict";
import test from "node:test";
import { loadTsModule } from "./helpers/loadTs.mjs";

const { mergeCurriculumLessons } = loadTsModule("src/constants/curriculum.ts");
const { buildLessonWordBank } = loadTsModule("src/utils/lessonWordBank.ts");
const {
  TOKEN_GLOSSARY,
  lookupTokenGlossary,
  extractGlossaryTokensFromCode,
} = loadTsModule("src/utils/tokenGlossary.ts");

test("lookupTokenGlossary resolves exact aliases and relaxed tokens across Python, Security, and SQL", () => {
  assert.ok(TOKEN_GLOSSARY.length >= 45);

  const hmac = lookupTokenGlossary("hmac.compare_digest");
  assert.ok(hmac);
  assert.equal(hmac.category, "SECURITY");
  assert.ok(hmac.plainEnglish.toLowerCase().includes("constant time"));

  const enumTok = lookupTokenGlossary("enumerate");
  assert.ok(enumTok);
  assert.equal(enumTok.label, "enumerate()");

  const coalesce = lookupTokenGlossary("COALESCE");
  assert.ok(coalesce);
  assert.equal(coalesce.category, "SQL");

  const rowNum = lookupTokenGlossary("ROW_NUMBER() OVER ()");
  assert.ok(rowNum);
  assert.equal(rowNum.category, "SQL WINDOW");

  assert.equal(lookupTokenGlossary(""), null);
  assert.equal(lookupTokenGlossary("not_a_real_keyword_xyz"), null);
});

test("extractGlossaryTokensFromCode extracts deduplicated plain-English cards for Python, SQL, and Backend Security snippets", () => {
  const secTokens = extractGlossaryTokensFromCode(
    `import hmac, hashlib
def verify(sig, expected):
    digest = hashlib.sha256(b"payload").hexdigest()
    return hmac.compare_digest(sig, expected)`,
    6,
  );
  const secIds = secTokens.map((t) => t.id);
  assert.ok(secIds.includes("hmac_compare_digest"));
  assert.ok(secIds.includes("hashlib_sha256"));
  assert.equal(new Set(secIds).size, secIds.length);

  const sqlTokens = extractGlossaryTokensFromCode(
    `SELECT user_id, COALESCE(SUM(amount), 0) AS total
FROM orders
LEFT JOIN refunds ON refunds.order_id = orders.id
GROUP BY user_id
HAVING COUNT(*) > 1
ORDER BY total DESC;`,
    6,
  );
  const sqlLabels = sqlTokens.map((t) => t.label);
  assert.ok(sqlLabels.includes("LEFT JOIN"));
  assert.ok(sqlLabels.includes("GROUP BY"));
  assert.ok(sqlLabels.includes("COALESCE()"));
  assert.ok(sqlTokens.length <= 6);
});

test("every idiom chip produced by buildLessonWordBank across all 150 modules has a plain-English glossary card", () => {
  const lessons = mergeCurriculumLessons([]);
  assert.equal(lessons.length, 150);

  const missing = [];
  for (const lesson of lessons) {
    const chips = buildLessonWordBank(lesson, lesson.track === "sql_databases");
    for (const chip of chips) {
      if (chip.kind !== "idiom") continue;
      if (!lookupTokenGlossary(chip.label)) {
        missing.push(`${lesson.id}: ${chip.label}`);
      }
    }
  }
  assert.deepEqual(
    missing,
    [],
    `Found Word Bank idiom chips missing plain-English glossary entries: ${missing.join(", ")}`,
  );
});
