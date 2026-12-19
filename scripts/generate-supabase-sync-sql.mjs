#!/usr/bin/env node
/**
 * Generates `supabase_sync_all.sql` directly from the TypeScript curriculum
 * source files (`pythonBasicsLessons.ts`, `pythonBasicsPracticeDrills.ts`,
 * `algorithmsLessons.ts`, `systemDesignLessons.ts`).
 *
 * Usage:
 *   npm run db:sync-sql
 *
 * Re-run this command any time you add or update lessons or practice challenges,
 * then execute `supabase_sync_all.sql` in the Supabase SQL Editor.
 */

import { Buffer } from "node:buffer";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ts = require("typescript");

const ROOT_DIR = path.resolve(
  path.dirname(new URL(import.meta.url).pathname),
  "..",
);
const DATA_DIR = path.join(ROOT_DIR, "src", "constants", "curriculumData");
const OUT_FILE = path.join(ROOT_DIR, "supabase_sync_all.sql");

function loadTsModule(filePath) {
  const source = fs.readFileSync(filePath, "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
  });
  const mod = { exports: {} };
  const fn = new Function(
    "exports",
    "require",
    "module",
    "__filename",
    "__dirname",
    outputText,
  );
  fn(
    mod.exports,
    (id) => {
      if (id.startsWith(".")) {
        const resolved = path.resolve(path.dirname(filePath), id);
        if (fs.existsSync(resolved + ".ts")) return loadTsModule(resolved + ".ts");
        if (fs.existsSync(resolved)) return loadTsModule(resolved);
      }
      return require(id);
    },
    mod,
    filePath,
    path.dirname(filePath),
  );
  return mod.exports;
}

function sqlDollar(str) {
  const text = String(str ?? "");
  let tag = "dl";
  let n = 0;
  while (text.includes(`$${tag}$`)) {
    n += 1;
    tag = `dl_${n}`;
  }
  return `$${tag}$${text}$${tag}$`;
}

function sqlJsonb(value, fallback = null) {
  if (value === undefined || value === null) {
    return fallback === null ? "NULL" : sqlJsonb(fallback);
  }
  return `${sqlDollar(JSON.stringify(value))}::jsonb`;
}

const pyMod = loadTsModule(path.join(DATA_DIR, "pythonBasicsLessons.ts"));
const pyDrillsMod = loadTsModule(
  path.join(DATA_DIR, "pythonBasicsPracticeDrills.ts"),
);
const algMod = loadTsModule(path.join(DATA_DIR, "algorithmsLessons.ts"));
const algDrillsMod = loadTsModule(
  path.join(DATA_DIR, "algorithmsPracticeDrills.ts"),
);
const sysMod = loadTsModule(path.join(DATA_DIR, "systemDesignLessons.ts"));
const sysDrillsMod = loadTsModule(
  path.join(DATA_DIR, "systemDesignPracticeDrills.ts"),
);
const sqlMod = loadTsModule(path.join(DATA_DIR, "sqlLessons.ts"));
const sqlDrillsMod = loadTsModule(path.join(DATA_DIR, "sqlPracticeDrills.ts"));
const apiMod = loadTsModule(path.join(DATA_DIR, "backendApiLessons.ts"));
const apiDrillsMod = loadTsModule(
  path.join(DATA_DIR, "backendApiPracticeDrills.ts"),
);
const recapMod = loadTsModule(path.join(DATA_DIR, "chapterRecapLessons.ts"));

const pyLessons = (pyMod.PYTHON_BASICS_EXPANSION_LESSONS || []).map((l) => ({
  ...l,
  slug: l.id,
  practice_challenges:
    (pyDrillsMod.PYTHON_BASICS_PRACTICE_DRILLS || {})[l.lesson_order] || [],
}));

const algLessons = (algMod.ALGORITHMS_EXPANSION_LESSONS || []).map((l) => ({
  ...l,
  slug: l.id,
  practice_challenges:
    l.practiceChallenges ||
    (algDrillsMod.ALGORITHMS_PRACTICE_DRILLS || {})[l.lesson_order] ||
    [],
}));

const sysLessons = (sysMod.SYSTEM_DESIGN_EXPANSION_LESSONS || []).map((l) => ({
  ...l,
  slug: l.id,
  practice_challenges:
    l.practiceChallenges ||
    (sysDrillsMod.SYSTEM_DESIGN_PRACTICE_DRILLS || {})[l.lesson_order] ||
    [],
}));

const sqlLessons = (sqlMod.SQL_EXPANSION_LESSONS || []).map((l) => ({
  ...l,
  slug: l.id,
  practice_challenges:
    l.practiceChallenges ||
    (sqlDrillsMod.SQL_PRACTICE_DRILLS || {})[l.lesson_order] ||
    [],
}));

const apiLessons = (apiMod.BACKEND_API_EXPANSION_LESSONS || []).map((l) => ({
  ...l,
  slug: l.id,
  practice_challenges:
    l.practiceChallenges ||
    (apiDrillsMod.BACKEND_API_PRACTICE_DRILLS || {})[l.lesson_order] ||
    [],
}));

const recapLessons = (recapMod.CHAPTER_RECAP_LESSONS || []).map((l) => ({
  ...l,
  slug: l.id,
  practice_challenges: l.practiceChallenges || [],
}));

const allExportedLessons = [
  ...pyLessons,
  ...algLessons,
  ...sysLessons,
  ...sqlLessons,
  ...apiLessons,
  ...recapLessons,
];

const slugSyncMappings = allExportedLessons.map((l) => {
  return `  UPDATE public.lessons
    SET slug = ${sqlDollar(l.slug)}
    WHERE id = (
      SELECT id FROM public.lessons
      WHERE track = ${sqlDollar(l.track)}
        AND lesson_order = ${Number(l.lesson_order)}
        AND (slug IS NULL OR slug = '')
      ORDER BY id
      LIMIT 1
    )
    AND NOT EXISTS (SELECT 1 FROM public.lessons WHERE slug = ${sqlDollar(l.slug)});`;
});

function buildLessonRowSql(l) {
  return `(
  ${sqlDollar(l.slug)},
  ${sqlDollar(l.title)},
  ${sqlDollar(l.track)},
  ${sqlDollar(l.category || "")},
  ${sqlDollar(l.difficulty || "Easy")},
  ${Number(l.tree_row || l.lesson_order || 1)},
  ${sqlDollar(l.description || "")},
  ${sqlDollar(l.content || "")},
  ${sqlDollar(l.assignment || "")},
  ${sqlDollar((l.initial_code || "").replace(/\\n/g, "\n"))},
  ${sqlDollar(l.expected_output || "")},
  ${sqlDollar(l.hidden_tests || "")},
  ${sqlJsonb(l.examples || [], [])},
  ${sqlJsonb(l.constraints || [], [])},
  ${sqlJsonb(l.complexities || {}, {})},
  ${Boolean(l.is_free)},
  ${Number(l.lesson_order)},
  ${sqlDollar(l.visual_type || "memory")},
  ${sqlJsonb(l.visual_data || [], [])},
  ${sqlJsonb(l.hints || [], [])},
  ${sqlJsonb(l.practice_challenges || [], [])},
  ${Boolean(l.is_recap)},
  ${l.recap_chapter ? Number(l.recap_chapter) : "NULL"},
  ${sqlJsonb(l.recap_topics || [], [])}
)`;
}

function buildLessonsUpsertSql(rowSqlList, commentLabel) {
  return `-- ${commentLabel}
INSERT INTO public.lessons (
  slug,
  title,
  track,
  category,
  difficulty,
  tree_row,
  description,
  content,
  assignment,
  initial_code,
  expected_output,
  hidden_tests,
  examples,
  constraints,
  complexities,
  is_free,
  lesson_order,
  visual_type,
  visual_data,
  hints,
  practice_challenges,
  is_recap,
  recap_chapter,
  recap_topics
) VALUES
${rowSqlList.join(",\n")}
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  track = EXCLUDED.track,
  category = EXCLUDED.category,
  difficulty = EXCLUDED.difficulty,
  tree_row = EXCLUDED.tree_row,
  description = EXCLUDED.description,
  content = EXCLUDED.content,
  assignment = EXCLUDED.assignment,
  initial_code = EXCLUDED.initial_code,
  expected_output = EXCLUDED.expected_output,
  hidden_tests = EXCLUDED.hidden_tests,
  examples = EXCLUDED.examples,
  constraints = EXCLUDED.constraints,
  complexities = EXCLUDED.complexities,
  is_free = EXCLUDED.is_free,
  lesson_order = EXCLUDED.lesson_order,
  visual_type = EXCLUDED.visual_type,
  visual_data = EXCLUDED.visual_data,
  hints = EXCLUDED.hints,
  practice_challenges = EXCLUDED.practice_challenges,
  is_recap = EXCLUDED.is_recap,
  recap_chapter = EXCLUDED.recap_chapter,
  recap_topics = EXCLUDED.recap_topics;
`;
}

const lessonRowEntries = allExportedLessons.map((l) => ({
  lesson: l,
  sql: buildLessonRowSql(l),
}));

const generatedAtIso = new Date().toISOString();

const schemaAndSlugSql = `-- 1. Upgrade profiles table with full JSONB cloud progress snapshot
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS progress_state jsonb NOT NULL DEFAULT '{}'::jsonb;

-- 2. Upgrade lessons table with canonical slug + multi-stage practice_challenges
ALTER TABLE public.lessons
  ADD COLUMN IF NOT EXISTS slug text,
  ADD COLUMN IF NOT EXISTS category text,
  ADD COLUMN IF NOT EXISTS difficulty text,
  ADD COLUMN IF NOT EXISTS tree_row integer,
  ADD COLUMN IF NOT EXISTS assignment text,
  ADD COLUMN IF NOT EXISTS hidden_tests text,
  ADD COLUMN IF NOT EXISTS examples jsonb,
  ADD COLUMN IF NOT EXISTS constraints jsonb,
  ADD COLUMN IF NOT EXISTS complexities jsonb,
  ADD COLUMN IF NOT EXISTS visual_type text,
  ADD COLUMN IF NOT EXISTS visual_data jsonb,
  ADD COLUMN IF NOT EXISTS hints jsonb,
  ADD COLUMN IF NOT EXISTS practice_challenges jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS is_recap boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS recap_chapter integer,
  ADD COLUMN IF NOT EXISTS recap_topics jsonb NOT NULL DEFAULT '[]'::jsonb;

CREATE UNIQUE INDEX IF NOT EXISTS lessons_slug_uidx
  ON public.lessons (slug);

-- 3. Create unified relational progress table (works for UUID, exp-*, stage, bug, chapter keys)
CREATE TABLE IF NOT EXISTS public.user_curriculum_progress (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  item_key text NOT NULL,
  item_type text NOT NULL CHECK (item_type IN ('lesson', 'stage', 'bug_incident', 'chapter')),
  lesson_id text,
  completed boolean NOT NULL DEFAULT false,
  peeked_solution boolean NOT NULL DEFAULT false,
  stars smallint,
  next_review_at timestamptz,
  review_interval_days integer,
  review_reps integer NOT NULL DEFAULT 0,
  weak_signal_count integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, item_key)
);

ALTER TABLE public.user_curriculum_progress
  ADD COLUMN IF NOT EXISTS next_review_at timestamptz,
  ADD COLUMN IF NOT EXISTS review_interval_days integer,
  ADD COLUMN IF NOT EXISTS review_reps integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS weak_signal_count integer NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS idx_user_curriculum_progress_user_type
  ON public.user_curriculum_progress (user_id, item_type);

CREATE INDEX IF NOT EXISTS idx_user_curriculum_progress_review
  ON public.user_curriculum_progress (user_id, next_review_at)
  WHERE next_review_at IS NOT NULL;

ALTER TABLE public.user_curriculum_progress ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users read own curriculum progress" ON public.user_curriculum_progress;
CREATE POLICY "Users read own curriculum progress"
  ON public.user_curriculum_progress
  FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users insert own curriculum progress" ON public.user_curriculum_progress;
CREATE POLICY "Users insert own curriculum progress"
  ON public.user_curriculum_progress
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users update own curriculum progress" ON public.user_curriculum_progress;
CREATE POLICY "Users update own curriculum progress"
  ON public.user_curriculum_progress
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users delete own curriculum progress" ON public.user_curriculum_progress;
CREATE POLICY "Users delete own curriculum progress"
  ON public.user_curriculum_progress
  FOR DELETE
  USING (auth.uid() = user_id);

-- 3b. Opt-in Weekly League Leaderboard (stores public nickname & weekly XP, never emails)
CREATE TABLE IF NOT EXISTS public.weekly_league_entries (
  week_key text NOT NULL,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL,
  avatar_level smallint NOT NULL DEFAULT 1,
  weekly_xp integer NOT NULL DEFAULT 0,
  streak_count integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (week_key, user_id)
);

CREATE INDEX IF NOT EXISTS idx_weekly_league_week_xp
  ON public.weekly_league_entries (week_key, weekly_xp DESC);

ALTER TABLE public.weekly_league_entries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read weekly league leaderboard" ON public.weekly_league_entries;
CREATE POLICY "Anyone can read weekly league leaderboard"
  ON public.weekly_league_entries
  FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Users insert own weekly league row" ON public.weekly_league_entries;
CREATE POLICY "Users insert own weekly league row"
  ON public.weekly_league_entries
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users update own weekly league row" ON public.weekly_league_entries;
CREATE POLICY "Users update own weekly league row"
  ON public.weekly_league_entries
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users delete own weekly league row" ON public.weekly_league_entries;
CREATE POLICY "Users delete own weekly league row"
  ON public.weekly_league_entries
  FOR DELETE
  USING (auth.uid() = user_id);

-- 4. Tag existing DB rows with canonical slugs
DO $$
BEGIN
${slugSyncMappings.join("\n")}
END $$;
`;

const fullHeaderSql = `-- ============================================================================
-- Devy — Full Schema & Curriculum Sync (Generated)
-- Generated at: ${generatedAtIso}
-- Total synced curriculum modules: ${allExportedLessons.length}
--
-- Direct DB CLI (psql): run this single file.
-- Supabase Web SQL Editor (1 MB query limit): run supabase_sync_part1..N.sql in order!
-- ============================================================================

`;

const sqlOutput =
  fullHeaderSql +
  schemaAndSlugSql +
  "\n" +
  buildLessonsUpsertSql(
    lessonRowEntries.map((e) => e.sql),
    `5. Idempotently upsert all ${allExportedLessons.length} curriculum modules & multi-stage practice drills`,
  );

fs.writeFileSync(OUT_FILE, sqlOutput, "utf8");

// Remove stale chunk files before emitting fresh Supabase SQL Editor-safe chunks (<= 400 KB each)
for (const name of fs.readdirSync(ROOT_DIR)) {
  if (/^supabase_sync_part\d+\.sql$/.test(name)) {
    fs.unlinkSync(path.join(ROOT_DIR, name));
  }
}

const MAX_CHUNK_BYTES = 380 * 1024;
const chunks = [];
let currentRows = [];
let currentBytes = Buffer.byteLength(schemaAndSlugSql, "utf8") + 4096;

for (const entry of lessonRowEntries) {
  const rowBytes = Buffer.byteLength(entry.sql, "utf8") + 2;
  if (currentRows.length > 0 && currentBytes + rowBytes > MAX_CHUNK_BYTES) {
    chunks.push(currentRows);
    currentRows = [];
    currentBytes = 4096;
  }
  currentRows.push(entry);
  currentBytes += rowBytes;
}
if (currentRows.length > 0) {
  chunks.push(currentRows);
}

const chunkSummaries = [];
chunks.forEach((rows, idx) => {
  const partNum = idx + 1;
  const partFile = path.join(ROOT_DIR, `supabase_sync_part${partNum}.sql`);
  const tracksInPart = [...new Set(rows.map((r) => r.lesson.track))].join(", ");
  const header = `-- ============================================================================
-- Devy — Supabase SQL Editor Sync (Part ${partNum} of ${chunks.length})
-- Generated at: ${generatedAtIso}
-- Contains: ${partNum === 1 ? "Schema DDL + slug tags + " : ""}${rows.length} curriculum modules (${tracksInPart})
-- Run Part 1 through Part ${chunks.length} in Supabase Dashboard -> SQL Editor
-- ============================================================================

`;
  const body =
    (partNum === 1 ? `${schemaAndSlugSql}\n` : "") +
    buildLessonsUpsertSql(
      rows.map((r) => r.sql),
      `Upsert ${rows.length} curriculum modules (Part ${partNum}/${chunks.length})`,
    );
  const content = header + body;
  fs.writeFileSync(partFile, content, "utf8");
  const kb = Math.round(Buffer.byteLength(content, "utf8") / 1024);
  chunkSummaries.push(`supabase_sync_part${partNum}.sql (${kb} KB, ${rows.length} modules)`);
});

console.log(
  `Generated ${path.relative(ROOT_DIR, OUT_FILE)} with ${allExportedLessons.length} curriculum modules (${pyLessons.length} python_basics, ${algLessons.length} algorithms, ${sysLessons.length} system_design, ${sqlLessons.length} sql_databases, ${apiLessons.length} backend_apis, ${recapLessons.length} chapter_recaps).`,
);
console.log(
  `Generated ${chunks.length} SQL Editor chunks (all < 400 KB):\n  - ${chunkSummaries.join("\n  - ")}`,
);
