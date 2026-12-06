import type { Lesson } from "../../types/lesson";

/**
 * Helper that builds a deterministic, self-contained Python/sqlite3 test harness
 * reading `__devy_sql__` (injected by `sqlRunner.ts` / `contentAuditCore.mjs`).
 * Supports single queries as well as multi-statement scripts (e.g. CREATE INDEX + SELECT).
 */
export function buildSqlHarness(
  cases: {
    label: string;
    seedSql: string;
    expected: unknown;
    mode?: "rows" | "explain_uses_index";
    explainQuery?: string;
  }[],
): string {
  const casesJson = JSON.stringify(cases);
  return `import json, sqlite3
__cases__ = json.loads(${JSON.stringify(casesJson)})
def __split_sql__(txt):
    stmts, buf = [], []
    in_s = in_d = in_c = False
    i, n = 0, len(txt)
    while i < n:
        ch = txt[i]
        nxt = txt[i + 1] if i + 1 < n else ""
        if in_c:
            if ch == "\\n":
                in_c = False
                buf.append(ch)
            i += 1
            continue
        if not in_s and not in_d and ch == "-" and nxt == "-":
            in_c = True
            i += 2
            continue
        if ch == "'" and not in_d:
            in_s = not in_s
            buf.append(ch)
        elif ch == '"' and not in_s:
            in_d = not in_d
            buf.append(ch)
        elif ch == ";" and not in_s and not in_d:
            st = "".join(buf).strip()
            if st:
                stmts.append(st)
            buf = []
        else:
            buf.append(ch)
        i += 1
    tail = "".join(buf).strip()
    if tail:
        stmts.append(tail)
    return stmts

results = []
try:
    stmts = __split_sql__(__devy_sql__)
    for idx, c in enumerate(__cases__, 1):
        con = sqlite3.connect(":memory:")
        con.executescript(c["seedSql"])
        if not stmts:
            results.append({"id": idx, "input": c["label"], "expected": str(c["expected"]), "actual": "(no SQL query)", "passed": False})
            continue
        try:
            last_cur = None
            for st in stmts:
                last_cur = con.execute(st)
            if c.get("mode") == "explain_uses_index":
                plan_rows = con.execute("EXPLAIN QUERY PLAN " + c["explainQuery"]).fetchall()
                plan_text = " | ".join(str(r[-1]) for r in plan_rows)
                has_idx = ("USING INDEX" in plan_text.upper() or "USING COVERING INDEX" in plan_text.upper())
                results.append({"id": idx, "input": c["label"], "expected": str(c["expected"]), "actual": plan_text, "passed": has_idx})
            else:
                rows = [list(r) for r in last_cur.fetchall()] if (last_cur and last_cur.description) else []
                results.append({"id": idx, "input": c["label"], "expected": str(c["expected"]), "actual": str(rows), "passed": rows == c["expected"]})
        except Exception as err:
            results.append({"id": idx, "input": c["label"], "expected": str(c["expected"]), "actual": f"SQLiteError: {err}", "passed": False})
    print(json.dumps({"is_test_suite": True, "all_passed": all(r["passed"] for r in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`;
}

export const SQL_EXPANSION_LESSONS: Lesson[] = [
  // =========================================================================
  // CHAPTER I: QUERY — FOUNDATIONS (Modules 1-4)
  // =========================================================================
  {
    id: "exp-sql-01",
    title: "SELECT, WHERE & ORDER BY: High-Reward Quests",
    track: "sql_databases",
    category: "QUERY FOUNDATIONS",
    difficulty: "Easy",
    tree_row: 1,
    lesson_order: 1,
    is_free: true,
    description:
      "Project specific columns, filter rows with WHERE, and sort deterministically using ORDER BY.",
    content:
      "Every analytical SQL query starts with three core clauses in strict order: **`SELECT`** (columns to return), **`FROM`** (source table), **`WHERE`** (row filter), and **`ORDER BY`** (sort order):\n\n```sql\n-- Sibling example: active spells with power >= 50, strongest first\nSELECT spell_name, power\nFROM spells\nWHERE power >= 50\nORDER BY power DESC, spell_name ASC;\n```",
    assignment:
      "Query the `quests` table (`id`, `title`, `xp`, `active`) to return `title` and `xp` for all rows where `active = 1` and `xp >= 100`, ordered by `xp DESC, title ASC`.",
    constraints: [
      "Return exactly two columns in order: `title, xp`",
      "Filter with `WHERE active = 1 AND xp >= 100`",
      "Break ties alphabetically with `ORDER BY xp DESC, title ASC`",
    ],
    examples: [
      {
        input:
          "quests: (1,'Daily Bug',150,1), (2,'Old Raid',300,0), (3,'Syntax Sprint',150,1), (4,'Warmup',50,1)",
        output: "[['Daily Bug', 150], ['Syntax Sprint', 150]]",
        explanation:
          "Old Raid is inactive (active=0) and Warmup has xp < 100; remaining ties sort A→Z.",
      },
    ],
    complexities: { time: "O(n log n)", space: "O(k)" },
    initial_code: `-- Select title and xp for active quests with xp >= 100\n`,
    expected_output: "[['Boss Raid', 300], ['Daily Bug', 150], ['Syntax Sprint', 150]]",
    hidden_tests: buildSqlHarness([
      {
        label: "standard active quests with tie-breaker",
        seedSql: `CREATE TABLE quests (id INTEGER, title TEXT, xp INTEGER, active INTEGER);
INSERT INTO quests VALUES
  (1, 'Syntax Sprint', 150, 1),
  (2, 'Archived Boss', 500, 0),
  (3, 'Daily Bug', 150, 1),
  (4, 'Boss Raid', 300, 1),
  (5, 'Warmup', 60, 1);`,
        expected: [
          ["Boss Raid", 300],
          ["Daily Bug", 150],
          ["Syntax Sprint", 150],
        ],
      },
      {
        label: "exact boundary xp = 100 included",
        seedSql: `CREATE TABLE quests (id INTEGER, title TEXT, xp INTEGER, active INTEGER);
INSERT INTO quests VALUES
  (1, 'Boundary Quest', 100, 1),
  (2, 'Just Below', 99, 1);`,
        expected: [["Boundary Quest", 100]],
      },
      {
        label: "no matching active quests returns empty",
        seedSql: `CREATE TABLE quests (id INTEGER, title TEXT, xp INTEGER, active INTEGER);
INSERT INTO quests VALUES (1, 'Sleeping Dragon', 400, 0);`,
        expected: [],
      },
    ]),
    visual_type: "sql_schema",
    visual_data: {
      tables: [
        {
          name: "quests",
          columns: [
            { name: "id", type: "INTEGER", key: "PK" },
            { name: "title", type: "TEXT" },
            { name: "xp", type: "INTEGER" },
            { name: "active", type: "INTEGER" },
          ],
          sampleRows: [
            [1, "Syntax Sprint", 150, 1],
            [2, "Archived Boss", 500, 0],
            [3, "Daily Bug", 150, 1],
            [4, "Boss Raid", 300, 1],
            [5, "Warmup", 60, 1],
          ],
        },
      ],
      seedSql: `CREATE TABLE quests (id INTEGER, title TEXT, xp INTEGER, active INTEGER);
INSERT INTO quests VALUES
  (1, 'Syntax Sprint', 150, 1),
  (2, 'Archived Boss', 500, 0),
  (3, 'Daily Bug', 150, 1),
  (4, 'Boss Raid', 300, 1),
  (5, 'Warmup', 60, 1);`,
    },
    hints: [
      "Start with `SELECT title, xp FROM quests WHERE active = 1 AND xp >= 100`.",
      "Finish with `ORDER BY xp DESC, title ASC;` to sort highest XP first and break ties alphabetically.",
    ],
  },
  {
    id: "exp-sql-02",
    title: "DISTINCT, LIMIT & OFFSET: Leaderboard Pagination",
    track: "sql_databases",
    category: "QUERY FOUNDATIONS",
    difficulty: "Easy",
    tree_row: 2,
    lesson_order: 2,
    is_free: false,
    description:
      "Deduplicate rows with DISTINCT and slice exact pages of sorted results with LIMIT and OFFSET.",
    content:
      "Use **`LIMIT n OFFSET k`** after `ORDER BY` to fetch page 2, page 3, etc. of a sorted leaderboard without transferring the whole table:\n\n```sql\n-- Sibling example: ranks #3 and #4 from tracks table\nSELECT track_name, stars\nFROM tracks\nORDER BY stars DESC, track_name ASC\nLIMIT 2 OFFSET 2;\n```",
    assignment:
      "Query `players(handle, score)` to return page 2 of the leaderboard (2 players per page — skipping the top 2 and returning ranks #3 and #4): select `handle, score` ordered by `score DESC, handle ASC` with `LIMIT 2 OFFSET 2`.",
    constraints: [
      "Sort deterministically by `score DESC, handle ASC` before slicing",
      "Use `LIMIT 2 OFFSET 2` to skip the first 2 rows and return the next 2",
    ],
    examples: [
      {
        input: "scores: nova(900), aria(820), kai(780), zed(700), leo(650)",
        output: "[['kai', 780], ['zed', 700]]",
        explanation: "OFFSET 2 skips nova and aria; LIMIT 2 returns kai and zed.",
      },
    ],
    complexities: { time: "O(n log n)", space: "O(k)" },
    initial_code: `-- Return ranks #3 and #4 (handle, score) ordered by score DESC, handle ASC\n`,
    expected_output: "[['kai', 780], ['zed', 700]]",
    hidden_tests: buildSqlHarness([
      {
        label: "page 2 of 5-player leaderboard",
        seedSql: `CREATE TABLE players (handle TEXT, score INTEGER);
INSERT INTO players VALUES
  ('nova', 900), ('aria', 820), ('kai', 780), ('zed', 700), ('leo', 650);`,
        expected: [
          ["kai", 780],
          ["zed", 700],
        ],
      },
      {
        label: "tie-breaking across page boundary",
        seedSql: `CREATE TABLE players (handle TEXT, score INTEGER);
INSERT INTO players VALUES
  ('zoe', 500), ('amy', 500), ('ben', 500), ('cal', 500);`,
        expected: [
          ["cal", 500],
          ["zoe", 500],
        ],
      },
      {
        label: "partial page 2 when only 3 rows exist",
        seedSql: `CREATE TABLE players (handle TEXT, score INTEGER);
INSERT INTO players VALUES ('p1', 100), ('p2', 90), ('p3', 80);`,
        expected: [["p3", 80]],
      },
    ]),
    visual_type: "sql_schema",
    visual_data: {
      tables: [
        {
          name: "players",
          columns: [
            { name: "handle", type: "TEXT", key: "PK" },
            { name: "score", type: "INTEGER" },
          ],
          sampleRows: [
            ["nova", 900],
            ["aria", 820],
            ["kai", 780],
            ["zed", 700],
            ["leo", 650],
          ],
        },
      ],
      seedSql: `CREATE TABLE players (handle TEXT, score INTEGER);
INSERT INTO players VALUES
  ('nova', 900), ('aria', 820), ('kai', 780), ('zed', 700), ('leo', 650);`,
    },
    hints: [
      "Always place `ORDER BY score DESC, handle ASC` BEFORE `LIMIT` and `OFFSET`.",
      "Write `SELECT handle, score FROM players ORDER BY score DESC, handle ASC LIMIT 2 OFFSET 2;`.",
    ],
  },
  {
    id: "exp-sql-03",
    title: "LIKE, IN & BETWEEN: Log & Telemetry Filtering",
    track: "sql_databases",
    category: "QUERY FOUNDATIONS",
    difficulty: "Easy",
    tree_row: 3,
    lesson_order: 3,
    is_free: false,
    description:
      "Combine wildcard text patterns (LIKE), set membership (IN), and inclusive ranges (BETWEEN).",
    content:
      "SQL gives you three expressive filter operators that stay far cleaner than chained `OR` statements:\n- **`LIKE 'ERR-%'`** (`%` matches any sequence of characters)\n- **`IN ('api', 'auth')`** (matches any value in the list)\n- **`BETWEEN 500 AND 599`** (inclusive on BOTH ends!)\n\n```sql\n-- Sibling example: billing/worker warnings with latency 200..800ms\nSELECT id, message\nFROM events\nWHERE service IN ('billing', 'worker')\n  AND message LIKE 'WARN:%'\n  AND latency_ms BETWEEN 200 AND 800\nORDER BY id ASC;\n```",
    assignment:
      "Query `logs(id, service, status_code, message)` to return `id, service, status_code` for rows where `service` is in `('auth', 'payments')`, `status_code` is between `500` and `599` inclusive, and `message` starts with `'TIMEOUT'` (`LIKE 'TIMEOUT%'`), ordered by `id ASC`.",
    constraints: [
      "Use `service IN ('auth', 'payments')`",
      "Use `status_code BETWEEN 500 AND 599`",
      "Use `message LIKE 'TIMEOUT%'` and order by `id ASC`",
    ],
    examples: [
      {
        input: "log(1,'auth',504,'TIMEOUT db'), log(2,'web',502,'TIMEOUT edge')",
        output: "[[1, 'auth', 504]]",
        explanation: "Row 2 is from 'web', not in ('auth', 'payments').",
      },
    ],
    complexities: { time: "O(n log n)", space: "O(k)" },
    initial_code: `-- Filter logs by service IN (...), status_code BETWEEN 500 AND 599, and message LIKE 'TIMEOUT%'\n`,
    expected_output: "[[1, 'auth', 504], [4, 'payments', 500]]",
    hidden_tests: buildSqlHarness([
      {
        label: "mixed services, codes, and prefixes",
        seedSql: `CREATE TABLE logs (id INTEGER, service TEXT, status_code INTEGER, message TEXT);
INSERT INTO logs VALUES
  (1, 'auth', 504, 'TIMEOUT token store'),
  (2, 'web', 504, 'TIMEOUT cdn'),
  (3, 'auth', 401, 'TIMEOUT expired'),
  (4, 'payments', 500, 'TIMEOUT stripe webhook'),
  (5, 'payments', 503, 'OVERLOAD queue full');`,
        expected: [
          [1, "auth", 504],
          [4, "payments", 500],
        ],
      },
      {
        label: "inclusive 500 and 599 boundaries",
        seedSql: `CREATE TABLE logs (id INTEGER, service TEXT, status_code INTEGER, message TEXT);
INSERT INTO logs VALUES
  (10, 'auth', 500, 'TIMEOUT low'),
  (11, 'payments', 599, 'TIMEOUT high'),
  (12, 'auth', 499, 'TIMEOUT below'),
  (13, 'auth', 600, 'TIMEOUT above');`,
        expected: [
          [10, "auth", 500],
          [11, "payments", 599],
        ],
      },
      {
        label: "no matching logs",
        seedSql: `CREATE TABLE logs (id INTEGER, service TEXT, status_code INTEGER, message TEXT);
INSERT INTO logs VALUES (1, 'auth', 200, 'OK');`,
        expected: [],
      },
    ]),
    visual_type: "sql_schema",
    visual_data: {
      tables: [
        {
          name: "logs",
          columns: [
            { name: "id", type: "INTEGER", key: "PK" },
            { name: "service", type: "TEXT" },
            { name: "status_code", type: "INTEGER" },
            { name: "message", type: "TEXT" },
          ],
          sampleRows: [
            [1, "auth", 504, "TIMEOUT token store"],
            [2, "web", 504, "TIMEOUT cdn"],
            [3, "auth", 401, "TIMEOUT expired"],
            [4, "payments", 500, "TIMEOUT stripe webhook"],
            [5, "payments", 503, "OVERLOAD queue full"],
          ],
        },
      ],
      seedSql: `CREATE TABLE logs (id INTEGER, service TEXT, status_code INTEGER, message TEXT);
INSERT INTO logs VALUES
  (1, 'auth', 504, 'TIMEOUT token store'),
  (2, 'web', 504, 'TIMEOUT cdn'),
  (3, 'auth', 401, 'TIMEOUT expired'),
  (4, 'payments', 500, 'TIMEOUT stripe webhook'),
  (5, 'payments', 503, 'OVERLOAD queue full');`,
    },
    hints: [
      "Combine all three predicates with `AND` inside your `WHERE` clause.",
      "Remember `'TIMEOUT%'` uses `%` after the prefix so any trailing text matches.",
    ],
  },
  {
    id: "exp-sql-04",
    title: "NULL Logic & COALESCE: Safe Profile Defaults",
    track: "sql_databases",
    category: "QUERY FOUNDATIONS",
    difficulty: "Medium",
    tree_row: 4,
    lesson_order: 4,
    is_free: false,
    description:
      "Handle SQL three-valued NULL logic properly using IS NULL, IS NOT NULL, and COALESCE().",
    content:
      "In SQL, **`NULL` means unknown**, so `nickname = NULL` is NEVER true — you MUST write **`IS NULL`** or **`IS NOT NULL`**. To replace a missing value with a fallback, use **`COALESCE(col, fallback)`**:\n\n```sql\n-- Sibling example: fallback display title for active items with an owner\nSELECT id, COALESCE(custom_label, 'Untitled') AS label\nFROM items\nWHERE owner_id IS NOT NULL\nORDER BY id ASC;\n```",
    assignment:
      "Query `profiles(id, email, nickname, deleted_at)` for all non-deleted accounts (`deleted_at IS NULL`). Return `id` and `COALESCE(nickname, 'Anonymous') AS display_name`, ordered by `id ASC`.",
    constraints: [
      "Filter active profiles with `WHERE deleted_at IS NULL` (never `= NULL`)",
      "Replace NULL nicknames using `COALESCE(nickname, 'Anonymous')`",
      "Return `id, display_name` ordered by `id ASC`",
    ],
    examples: [
      {
        input: "(1,'a@x',NULL,NULL), (2,'b@x','Nova',NULL), (3,'c@x','Old','2026-01-01')",
        output: "[[1, 'Anonymous'], [2, 'Nova']]",
        explanation: "Row 3 is soft-deleted; row 1's NULL nickname falls back to 'Anonymous'.",
      },
    ],
    complexities: { time: "O(n log n)", space: "O(k)" },
    initial_code: `-- Return id and safe display_name for profiles where deleted_at IS NULL\n`,
    expected_output: "[[1, 'Anonymous'], [2, 'Nova'], [4, 'Kai']]",
    hidden_tests: buildSqlHarness([
      {
        label: "filters soft-deleted rows and coalesces NULL nicknames",
        seedSql: `CREATE TABLE profiles (id INTEGER, email TEXT, nickname TEXT, deleted_at TEXT);
INSERT INTO profiles VALUES
  (1, 'a@devy.io', NULL, NULL),
  (2, 'b@devy.io', 'Nova', NULL),
  (3, 'c@devy.io', 'Ghost', '2026-01-10'),
  (4, 'd@devy.io', 'Kai', NULL);`,
        expected: [
          [1, "Anonymous"],
          [2, "Nova"],
          [4, "Kai"],
        ],
      },
      {
        label: "all nicknames NULL",
        seedSql: `CREATE TABLE profiles (id INTEGER, email TEXT, nickname TEXT, deleted_at TEXT);
INSERT INTO profiles VALUES (10, 'x@y', NULL, NULL), (11, 'z@y', NULL, NULL);`,
        expected: [
          [10, "Anonymous"],
          [11, "Anonymous"],
        ],
      },
      {
        label: "all accounts soft-deleted",
        seedSql: `CREATE TABLE profiles (id INTEGER, email TEXT, nickname TEXT, deleted_at TEXT);
INSERT INTO profiles VALUES (1, 'old@y', 'Old', '2025-12-31');`,
        expected: [],
      },
    ]),
    visual_type: "sql_schema",
    visual_data: {
      tables: [
        {
          name: "profiles",
          columns: [
            { name: "id", type: "INTEGER", key: "PK" },
            { name: "email", type: "TEXT" },
            { name: "nickname", type: "TEXT" },
            { name: "deleted_at", type: "TEXT" },
          ],
          sampleRows: [
            [1, "a@devy.io", null, null],
            [2, "b@devy.io", "Nova", null],
            [3, "c@devy.io", "Ghost", "2026-01-10"],
            [4, "d@devy.io", "Kai", null],
          ],
        },
      ],
      seedSql: `CREATE TABLE profiles (id INTEGER, email TEXT, nickname TEXT, deleted_at TEXT);
INSERT INTO profiles VALUES
  (1, 'a@devy.io', NULL, NULL),
  (2, 'b@devy.io', 'Nova', NULL),
  (3, 'c@devy.io', 'Ghost', '2026-01-10'),
  (4, 'd@devy.io', 'Kai', NULL);`,
    },
    hints: [
      "Use `COALESCE(nickname, 'Anonymous') AS display_name` in your `SELECT` list.",
      "Filter out soft-deleted accounts with `WHERE deleted_at IS NULL`.",
    ],
  },

  // =========================================================================
  // CHAPTER II: AGGREGATIO — GROUPING & ANALYTICS (Modules 5-8)
  // =========================================================================
  {
    id: "exp-sql-05",
    title: "Aggregates: COUNT, SUM, AVG & ROUND KPI Summary",
    track: "sql_databases",
    category: "AGGREGATION",
    difficulty: "Easy",
    tree_row: 5,
    lesson_order: 5,
    is_free: false,
    description:
      "Collapse an entire filtered table into crisp executive KPIs with COUNT, SUM, AVG, and ROUND.",
    content:
      "Aggregate functions summarize many rows into a single metric row. Always wrap `AVG(...)` with **`ROUND(AVG(col), 2)`** for clean decimal reporting:\n\n```sql\n-- Sibling example: completed trip summary metrics\nSELECT COUNT(*) AS trip_count, SUM(fare) AS total_fare, ROUND(AVG(fare), 2) AS avg_fare\nFROM trips\nWHERE status = 'completed';\n```",
    assignment:
      "Query `sales(id, amount, status)` for rows where `status = 'paid'`. Return a single summary row with 3 columns: `COUNT(*) AS paid_count`, `SUM(amount) AS total_revenue`, and `ROUND(AVG(amount), 2) AS avg_order`.",
    constraints: [
      "Filter with `WHERE status = 'paid'` BEFORE aggregating",
      "Return 3 columns in exact order: count, sum, rounded 2-decimal average",
    ],
    examples: [
      {
        input: "paid amounts: [100, 50, 75], refunded: [200]",
        output: "[[3, 225, 75.0]]",
        explanation: "Refunded rows are excluded before COUNT/SUM/AVG run.",
      },
    ],
    complexities: { time: "O(n)", space: "O(1)" },
    initial_code: `-- Return paid_count, total_revenue, and avg_order (rounded to 2 decimals) for status = 'paid'\n`,
    expected_output: "[[3, 225, 75.0]]",
    hidden_tests: buildSqlHarness([
      {
        label: "excludes refunded rows and computes exact KPIs",
        seedSql: `CREATE TABLE sales (id INTEGER, amount REAL, status TEXT);
INSERT INTO sales VALUES
  (1, 100.0, 'paid'),
  (2, 200.0, 'refunded'),
  (3, 50.0, 'paid'),
  (4, 75.0, 'paid');`,
        expected: [[3, 225.0, 75.0]],
      },
      {
        label: "rounds non-terminating average to 2 decimals",
        seedSql: `CREATE TABLE sales (id INTEGER, amount REAL, status TEXT);
INSERT INTO sales VALUES
  (1, 10.0, 'paid'),
  (2, 20.0, 'paid'),
  (3, 20.0, 'paid');`,
        expected: [[3, 50.0, 16.67]],
      },
      {
        label: "single paid order",
        seedSql: `CREATE TABLE sales (id INTEGER, amount REAL, status TEXT);
INSERT INTO sales VALUES (1, 49.5, 'paid'), (2, 99.0, 'pending');`,
        expected: [[1, 49.5, 49.5]],
      },
    ]),
    visual_type: "sql_schema",
    visual_data: {
      tables: [
        {
          name: "sales",
          columns: [
            { name: "id", type: "INTEGER", key: "PK" },
            { name: "amount", type: "REAL" },
            { name: "status", type: "TEXT" },
          ],
          sampleRows: [
            [1, 100.0, "paid"],
            [2, 200.0, "refunded"],
            [3, 50.0, "paid"],
            [4, 75.0, "paid"],
          ],
        },
      ],
      seedSql: `CREATE TABLE sales (id INTEGER, amount REAL, status TEXT);
INSERT INTO sales VALUES
  (1, 100.0, 'paid'),
  (2, 200.0, 'refunded'),
  (3, 50.0, 'paid'),
  (4, 75.0, 'paid');`,
    },
    hints: [
      "Use `SELECT COUNT(*) AS paid_count, SUM(amount) AS total_revenue, ROUND(AVG(amount), 2) AS avg_order`.",
      "Add `FROM sales WHERE status = 'paid';` so refunded or pending rows are ignored.",
    ],
  },
  {
    id: "exp-sql-06",
    title: "GROUP BY: Revenue & Order Count by Category",
    track: "sql_databases",
    category: "AGGREGATION",
    difficulty: "Medium",
    tree_row: 6,
    lesson_order: 6,
    is_free: false,
    description:
      "Bucket rows with GROUP BY to compute per-category counts and revenue totals.",
    content:
      "**`GROUP BY`** splits your table into buckets (one per unique key) and runs aggregate functions independently inside every bucket:\n\n```sql\n-- Sibling example: total hours logged per project\nSELECT project, COUNT(*) AS sessions, SUM(hours) AS total_hours\nFROM time_logs\nGROUP BY project\nORDER BY total_hours DESC, project ASC;\n```",
    assignment:
      "Query `orders(id, category, amount)` to return `category`, `COUNT(*) AS order_count`, and `SUM(amount) AS revenue` grouped by `category`, ordered by `revenue DESC, category ASC`.",
    constraints: [
      "Group by `category`",
      "Return 3 columns: `category, order_count, revenue`",
      "Order by `revenue DESC, category ASC`",
    ],
    examples: [
      {
        input: "books(30), books(20), hardware(120)",
        output: "[['hardware', 1, 120], ['books', 2, 50]]",
        explanation: "Each category collapses into 1 summary row sorted by highest revenue.",
      },
    ],
    complexities: { time: "O(n log k)", space: "O(k)" },
    initial_code: `-- Return category, order_count, and revenue grouped by category\n`,
    expected_output: "[['hardware', 2, 200], ['courses', 2, 90], ['books', 1, 40]]",
    hidden_tests: buildSqlHarness([
      {
        label: "groups multiple categories and sorts by revenue DESC",
        seedSql: `CREATE TABLE orders (id INTEGER, category TEXT, amount INTEGER);
INSERT INTO orders VALUES
  (1, 'books', 40),
  (2, 'hardware', 120),
  (3, 'courses', 50),
  (4, 'hardware', 80),
  (5, 'courses', 40);`,
        expected: [
          ["hardware", 2, 200],
          ["courses", 2, 90],
          ["books", 1, 40],
        ],
      },
      {
        label: "revenue tie broken alphabetically by category ASC",
        seedSql: `CREATE TABLE orders (id INTEGER, category TEXT, amount INTEGER);
INSERT INTO orders VALUES
  (1, 'stickers', 50),
  (2, 'audio', 25),
  (3, 'audio', 25);`,
        expected: [
          ["audio", 2, 50],
          ["stickers", 1, 50],
        ],
      },
      {
        label: "empty orders table",
        seedSql: `CREATE TABLE orders (id INTEGER, category TEXT, amount INTEGER);`,
        expected: [],
      },
    ]),
    visual_type: "sql_schema",
    visual_data: {
      tables: [
        {
          name: "orders",
          columns: [
            { name: "id", type: "INTEGER", key: "PK" },
            { name: "category", type: "TEXT" },
            { name: "amount", type: "INTEGER" },
          ],
          sampleRows: [
            [1, "books", 40],
            [2, "hardware", 120],
            [3, "courses", 50],
            [4, "hardware", 80],
            [5, "courses", 40],
          ],
        },
      ],
      seedSql: `CREATE TABLE orders (id INTEGER, category TEXT, amount INTEGER);
INSERT INTO orders VALUES
  (1, 'books', 40),
  (2, 'hardware', 120),
  (3, 'courses', 50),
  (4, 'hardware', 80),
  (5, 'courses', 40);`,
    },
    hints: [
      "Every non-aggregated column in `SELECT` (`category`) must appear in `GROUP BY category`.",
      "Order by `revenue DESC, category ASC;` (or `SUM(amount) DESC, category ASC`).",
    ],
  },
  {
    id: "exp-sql-07",
    title: "HAVING: Filtering Aggregated VIP Customers",
    track: "sql_databases",
    category: "AGGREGATION",
    difficulty: "Medium",
    tree_row: 7,
    lesson_order: 7,
    is_free: false,
    description:
      "Distinguish WHERE (pre-group row filtering) from HAVING (post-group aggregate filtering).",
    content:
      "**`WHERE`** filters individual rows BEFORE `GROUP BY`; **`HAVING`** filters entire groups AFTER `COUNT()` / `SUM()` are computed:\n\n```sql\n-- Sibling example: authors with at least 2 published posts and 1000+ total views\nSELECT author_id, COUNT(*) AS posts, SUM(views) AS total_views\nFROM articles\nWHERE published = 1\nGROUP BY author_id\nHAVING COUNT(*) >= 2 AND SUM(views) >= 1000\nORDER BY total_views DESC;\n```",
    assignment:
      "Query `purchases(id, customer_id, amount, status)` for `status = 'paid'` rows only. Group by `customer_id` and keep ONLY VIP customers with **at least 2 paid purchases AND total spend >= 200**. Return `customer_id, COUNT(*) AS order_count, SUM(amount) AS total_spend` ordered by `total_spend DESC, customer_id ASC`.",
    constraints: [
      "Filter `WHERE status = 'paid'` before grouping",
      "Filter groups with `HAVING COUNT(*) >= 2 AND SUM(amount) >= 200`",
      "Order by `total_spend DESC, customer_id ASC`",
    ],
    examples: [
      {
        input: "cust 1: paid(120)+paid(100)=220 (2); cust 2: paid(300) (only 1 order)",
        output: "[[1, 2, 220]]",
        explanation: "Customer 2 spent 300 but only placed 1 order, failing COUNT(*) >= 2.",
      },
    ],
    complexities: { time: "O(n log k)", space: "O(k)" },
    initial_code: `-- Find VIP customers: paid rows only, >= 2 orders AND >= 200 total spend\n`,
    expected_output: "[[10, 3, 350], [20, 2, 210]]",
    hidden_tests: buildSqlHarness([
      {
        label: "filters refunded rows in WHERE and enforces both HAVING thresholds",
        seedSql: `CREATE TABLE purchases (id INTEGER, customer_id INTEGER, amount INTEGER, status TEXT);
INSERT INTO purchases VALUES
  (1, 10, 150, 'paid'),
  (2, 10, 100, 'paid'),
  (3, 10, 100, 'paid'),
  (4, 20, 110, 'paid'),
  (5, 20, 100, 'paid'),
  (6, 30, 500, 'paid'),
  (7, 30, 50, 'refunded'),
  (8, 40, 80, 'paid'),
  (9, 40, 90, 'paid');`,
        expected: [
          [10, 3, 350],
          [20, 2, 210],
        ],
      },
      {
        label: "exact boundary 2 orders and 200 spend included",
        seedSql: `CREATE TABLE purchases (id INTEGER, customer_id INTEGER, amount INTEGER, status TEXT);
INSERT INTO purchases VALUES (1, 7, 100, 'paid'), (2, 7, 100, 'paid');`,
        expected: [[7, 2, 200]],
      },
      {
        label: "no qualifying VIPs",
        seedSql: `CREATE TABLE purchases (id INTEGER, customer_id INTEGER, amount INTEGER, status TEXT);
INSERT INTO purchases VALUES (1, 1, 50, 'paid'), (2, 1, 50, 'paid');`,
        expected: [],
      },
    ]),
    visual_type: "sql_schema",
    visual_data: {
      tables: [
        {
          name: "purchases",
          columns: [
            { name: "id", type: "INTEGER", key: "PK" },
            { name: "customer_id", type: "INTEGER" },
            { name: "amount", type: "INTEGER" },
            { name: "status", type: "TEXT" },
          ],
          sampleRows: [
            [1, 10, 150, "paid"],
            [2, 10, 100, "paid"],
            [3, 10, 100, "paid"],
            [4, 20, 110, "paid"],
            [5, 20, 100, "paid"],
            [6, 30, 500, "paid"],
            [7, 30, 50, "refunded"],
          ],
        },
      ],
      seedSql: `CREATE TABLE purchases (id INTEGER, customer_id INTEGER, amount INTEGER, status TEXT);
INSERT INTO purchases VALUES
  (1, 10, 150, 'paid'),
  (2, 10, 100, 'paid'),
  (3, 10, 100, 'paid'),
  (4, 20, 110, 'paid'),
  (5, 20, 100, 'paid'),
  (6, 30, 500, 'paid'),
  (7, 30, 50, 'refunded'),
  (8, 40, 80, 'paid'),
  (9, 40, 90, 'paid');`,
    },
    hints: [
      "Remember the exact clause order: `FROM purchases WHERE status = 'paid' GROUP BY customer_id HAVING ... ORDER BY ...`.",
      "Inside `HAVING`, write `COUNT(*) >= 2 AND SUM(amount) >= 200`.",
    ],
  },
  {
    id: "exp-sql-08",
    title: "CASE WHEN: Conditional Buckets & Pivot Counts",
    track: "sql_databases",
    category: "AGGREGATION",
    difficulty: "Medium",
    tree_row: 8,
    lesson_order: 8,
    is_free: false,
    description:
      "Compute multi-column conditional counts in a single table pass using SUM(CASE WHEN ... THEN 1 ELSE 0 END).",
    content:
      "Combining **`SUM(CASE WHEN condition THEN 1 ELSE 0 END)`** with `GROUP BY` creates instant pivot tables in a single scan:\n\n```sql\n-- Sibling example: passed vs failed builds per repo\nSELECT repo,\n       SUM(CASE WHEN ok = 1 THEN 1 ELSE 0 END) AS passed,\n       SUM(CASE WHEN ok = 0 THEN 1 ELSE 0 END) AS failed\nFROM builds\nGROUP BY repo\nORDER BY repo ASC;\n```",
    assignment:
      "Query `subscriptions(plan, status)` grouped by `plan`. Return `plan`, `active_count` (count of rows with `status = 'active'`), and `churned_count` (count of rows with `status = 'canceled'`), ordered by `plan ASC`.",
    constraints: [
      "Use `SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END)` and `SUM(CASE WHEN status = 'canceled' THEN 1 ELSE 0 END)`",
      "Group by `plan` and order by `plan ASC`",
    ],
    examples: [
      {
        input: "pro: 2 active, 1 canceled; team: 1 active, 0 canceled",
        output: "[['pro', 2, 1], ['team', 1, 0]]",
        explanation: "Conditional SUM cleanly outputs 0 (not NULL) when a status has zero rows.",
      },
    ],
    complexities: { time: "O(n log k)", space: "O(k)" },
    initial_code: `-- Pivot active_count and churned_count per plan using SUM(CASE WHEN ...)\n`,
    expected_output: "[['pro', 2, 1], ['starter', 1, 2], ['team', 1, 0]]",
    hidden_tests: buildSqlHarness([
      {
        label: "pivots active and canceled counts across 3 plans",
        seedSql: `CREATE TABLE subscriptions (plan TEXT, status TEXT);
INSERT INTO subscriptions VALUES
  ('pro', 'active'), ('pro', 'active'), ('pro', 'canceled'),
  ('starter', 'active'), ('starter', 'canceled'), ('starter', 'canceled'),
  ('team', 'active'), ('team', 'trial');`,
        expected: [
          ["pro", 2, 1],
          ["starter", 1, 2],
          ["team", 1, 0],
        ],
      },
      {
        label: "handles plan with zero active subscriptions",
        seedSql: `CREATE TABLE subscriptions (plan TEXT, status TEXT);
INSERT INTO subscriptions VALUES ('legacy', 'canceled'), ('legacy', 'canceled');`,
        expected: [["legacy", 0, 2]],
      },
      {
        label: "empty subscriptions table",
        seedSql: `CREATE TABLE subscriptions (plan TEXT, status TEXT);`,
        expected: [],
      },
    ]),
    visual_type: "sql_schema",
    visual_data: {
      tables: [
        {
          name: "subscriptions",
          columns: [
            { name: "plan", type: "TEXT" },
            { name: "status", type: "TEXT" },
          ],
          sampleRows: [
            ["pro", "active"],
            ["pro", "active"],
            ["pro", "canceled"],
            ["starter", "active"],
            ["starter", "canceled"],
            ["team", "active"],
            ["team", "trial"],
          ],
        },
      ],
      seedSql: `CREATE TABLE subscriptions (plan TEXT, status TEXT);
INSERT INTO subscriptions VALUES
  ('pro', 'active'), ('pro', 'active'), ('pro', 'canceled'),
  ('starter', 'active'), ('starter', 'canceled'), ('starter', 'canceled'),
  ('team', 'active'), ('team', 'trial');`,
    },
    hints: [
      "Remember to end every `CASE WHEN ... THEN 1 ELSE 0` with `END` inside `SUM(...)`.",
      "Rows with `status = 'trial'` add `0` to both `active_count` and `churned_count`.",
    ],
  },

  // =========================================================================
  // CHAPTER III: NEXUS — RELATIONAL JOINS & SUBQUERIES (Modules 9-12)
  // =========================================================================
  {
    id: "exp-sql-09",
    title: "INNER JOIN: Linking Orders & Customers",
    track: "sql_databases",
    category: "RELATIONAL JOINS",
    difficulty: "Medium",
    tree_row: 9,
    lesson_order: 9,
    is_free: false,
    description:
      "Combine normalized tables with INNER JOIN ... ON and short table aliases.",
    content:
      "Normalized databases avoid duplicating customer names in every order row. **`INNER JOIN`** stitches matching rows together using a foreign key:\n\n```sql\n-- Sibling example: join tickets with agents\nSELECT t.id, a.full_name, t.priority\nFROM tickets AS t\nINNER JOIN agents AS a ON t.agent_id = a.id\nWHERE t.priority = 'high'\nORDER BY t.id ASC;\n```",
    assignment:
      "Join `orders(id, customer_id, total)` with `customers(id, name, tier)` on `orders.customer_id = customers.id`. Return `orders.id, customers.name, orders.total` for rows where `customers.tier = 'pro'`, ordered by `orders.total DESC, orders.id ASC`.",
    constraints: [
      "Use `INNER JOIN customers` matching `customer_id = customers.id`",
      "Prefix ambiguous columns like `id` with their table alias (`o.id`)",
      "Filter `c.tier = 'pro'` and order by `o.total DESC, o.id ASC`",
    ],
    examples: [
      {
        input: "customers: (1,'Nova','pro'), (2,'Kai','free'); orders: (101,1,120), (102,2,500)",
        output: "[[101, 'Nova', 120]]",
        explanation: "Only Nova has tier = 'pro'.",
      },
    ],
    complexities: { time: "O(n + m)", space: "O(k)" },
    initial_code: `-- Join orders (o) with customers (c) and return o.id, c.name, o.total for pro customers\n`,
    expected_output: "[[103, 'Aria', 240], [101, 'Nova', 120]]",
    hidden_tests: buildSqlHarness([
      {
        label: "joins orders and customers filtering pro tier",
        seedSql: `CREATE TABLE customers (id INTEGER, name TEXT, tier TEXT);
CREATE TABLE orders (id INTEGER, customer_id INTEGER, total INTEGER);
INSERT INTO customers VALUES (1, 'Nova', 'pro'), (2, 'Kai', 'free'), (3, 'Aria', 'pro');
INSERT INTO orders VALUES (101, 1, 120), (102, 2, 500), (103, 3, 240);`,
        expected: [
          [103, "Aria", 240],
          [101, "Nova", 120],
        ],
      },
      {
        label: "tie-breaker on o.id ASC when totals match",
        seedSql: `CREATE TABLE customers (id INTEGER, name TEXT, tier TEXT);
CREATE TABLE orders (id INTEGER, customer_id INTEGER, total INTEGER);
INSERT INTO customers VALUES (1, 'Zed', 'pro'), (2, 'Amy', 'pro');
INSERT INTO orders VALUES (20, 1, 100), (10, 2, 100);`,
        expected: [
          [10, "Amy", 100],
          [20, "Zed", 100],
        ],
      },
      {
        label: "pro customer with no orders excluded by INNER JOIN",
        seedSql: `CREATE TABLE customers (id INTEGER, name TEXT, tier TEXT);
CREATE TABLE orders (id INTEGER, customer_id INTEGER, total INTEGER);
INSERT INTO customers VALUES (1, 'Lonely Pro', 'pro');`,
        expected: [],
      },
    ]),
    visual_type: "sql_schema",
    visual_data: {
      tables: [
        {
          name: "customers",
          columns: [
            { name: "id", type: "INTEGER", key: "PK" },
            { name: "name", type: "TEXT" },
            { name: "tier", type: "TEXT" },
          ],
          sampleRows: [
            [1, "Nova", "pro"],
            [2, "Kai", "free"],
            [3, "Aria", "pro"],
          ],
        },
        {
          name: "orders",
          columns: [
            { name: "id", type: "INTEGER", key: "PK" },
            { name: "customer_id", type: "INTEGER", key: "FK" },
            { name: "total", type: "INTEGER" },
          ],
          sampleRows: [
            [101, 1, 120],
            [102, 2, 500],
            [103, 3, 240],
          ],
        },
      ],
      seedSql: `CREATE TABLE customers (id INTEGER, name TEXT, tier TEXT);
CREATE TABLE orders (id INTEGER, customer_id INTEGER, total INTEGER);
INSERT INTO customers VALUES (1, 'Nova', 'pro'), (2, 'Kai', 'free'), (3, 'Aria', 'pro');
INSERT INTO orders VALUES (101, 1, 120), (102, 2, 500), (103, 3, 240);`,
    },
    hints: [
      "Alias the tables as `FROM orders o INNER JOIN customers c ON o.customer_id = c.id`.",
      "Select `o.id, c.name, o.total` and filter `WHERE c.tier = 'pro'`.",
    ],
  },
  {
    id: "exp-sql-10",
    title: "LEFT JOIN & Anti-Joins: All Users + Zero Spend",
    track: "sql_databases",
    category: "RELATIONAL JOINS",
    difficulty: "Medium",
    tree_row: 10,
    lesson_order: 10,
    is_free: false,
    description:
      "Preserve unmatched rows with LEFT JOIN and coalesce missing aggregates to 0.",
    content:
      "An `INNER JOIN` drops users who have zero orders. **`LEFT JOIN`** keeps EVERY row from the left table, filling unmatched right-side columns with `NULL` — pair it with **`COALESCE(SUM(...), 0)`**:\n\n```sql\n-- Sibling example: every student and their total quiz points (0 if none)\nSELECT s.name, COALESCE(SUM(q.points), 0) AS total_points\nFROM students s\nLEFT JOIN quiz_runs q ON q.student_id = s.id\nGROUP BY s.id, s.name\nORDER BY total_points DESC, s.name ASC;\n```",
    assignment:
      "Query EVERY customer in `customers(id, name)` using a `LEFT JOIN` to `orders(id, customer_id, total)`. Return `c.name` and `COALESCE(SUM(o.total), 0) AS lifetime_spend` grouped by `c.id, c.name`, ordered by `lifetime_spend DESC, c.name ASC`.",
    constraints: [
      "Use `LEFT JOIN orders o ON o.customer_id = c.id` so customers with 0 orders still appear",
      "Wrap `SUM(o.total)` with `COALESCE(..., 0)` so zero-order customers report `0` instead of `NULL`",
      "Group by `c.id, c.name` and order by `lifetime_spend DESC, c.name ASC`",
    ],
    examples: [
      {
        input: "customers: Nova(1), Kai(2); orders: (101, 1, 80)",
        output: "[['Nova', 80], ['Kai', 0]]",
        explanation: "Kai has no orders, so LEFT JOIN + COALESCE produces 0.",
      },
    ],
    complexities: { time: "O(n + m)", space: "O(n)" },
    initial_code: `-- Return every customer's name and lifetime_spend (0 if they have no orders)\n`,
    expected_output: "[['Nova', 180], ['Aria', 50], ['Kai', 0]]",
    hidden_tests: buildSqlHarness([
      {
        label: "includes customers with 0 orders as 0 spend",
        seedSql: `CREATE TABLE customers (id INTEGER, name TEXT);
CREATE TABLE orders (id INTEGER, customer_id INTEGER, total INTEGER);
INSERT INTO customers VALUES (1, 'Nova'), (2, 'Kai'), (3, 'Aria');
INSERT INTO orders VALUES (10, 1, 100), (11, 1, 80), (12, 3, 50);`,
        expected: [
          ["Nova", 180],
          ["Aria", 50],
          ["Kai", 0],
        ],
      },
      {
        label: "empty orders table still lists all customers with 0",
        seedSql: `CREATE TABLE customers (id INTEGER, name TEXT);
CREATE TABLE orders (id INTEGER, customer_id INTEGER, total INTEGER);
INSERT INTO customers VALUES (1, 'Zed'), (2, 'Amy');`,
        expected: [
          ["Amy", 0],
          ["Zed", 0],
        ],
      },
      {
        label: "two customers with same name distinguished by c.id in GROUP BY",
        seedSql: `CREATE TABLE customers (id INTEGER, name TEXT);
CREATE TABLE orders (id INTEGER, customer_id INTEGER, total INTEGER);
INSERT INTO customers VALUES (1, 'Sam'), (2, 'Sam');
INSERT INTO orders VALUES (10, 1, 40);`,
        expected: [
          ["Sam", 40],
          ["Sam", 0],
        ],
      },
    ]),
    visual_type: "sql_schema",
    visual_data: {
      tables: [
        {
          name: "customers",
          columns: [
            { name: "id", type: "INTEGER", key: "PK" },
            { name: "name", type: "TEXT" },
          ],
          sampleRows: [
            [1, "Nova"],
            [2, "Kai"],
            [3, "Aria"],
          ],
        },
        {
          name: "orders",
          columns: [
            { name: "id", type: "INTEGER", key: "PK" },
            { name: "customer_id", type: "INTEGER", key: "FK" },
            { name: "total", type: "INTEGER" },
          ],
          sampleRows: [
            [10, 1, 100],
            [11, 1, 80],
            [12, 3, 50],
          ],
        },
      ],
      seedSql: `CREATE TABLE customers (id INTEGER, name TEXT);
CREATE TABLE orders (id INTEGER, customer_id INTEGER, total INTEGER);
INSERT INTO customers VALUES (1, 'Nova'), (2, 'Kai'), (3, 'Aria');
INSERT INTO orders VALUES (10, 1, 100), (11, 1, 80), (12, 3, 50);`,
    },
    hints: [
      "Put `customers c` on the LEFT side of `LEFT JOIN orders o ON o.customer_id = c.id`.",
      "Always include `c.id` in `GROUP BY c.id, c.name` so two users with the same name don't merge!",
    ],
  },
  {
    id: "exp-sql-11",
    title: "3-Way Joins & Self-Joins: Org Hierarchy & Line Items",
    track: "sql_databases",
    category: "RELATIONAL JOINS",
    difficulty: "Hard",
    tree_row: 11,
    lesson_order: 11,
    is_free: false,
    description:
      "Join a table to itself using two distinct aliases to traverse parent-child org hierarchies.",
    content:
      "A **Self-Join** joins a table to itself using two different aliases (`e` for employee, `m` for manager) so each row can look up its parent record:\n\n```sql\n-- Sibling example: list every folder with its parent folder name (or 'ROOT')\nSELECT f.name AS folder, COALESCE(p.name, 'ROOT') AS parent_folder\nFROM folders f\nLEFT JOIN folders p ON f.parent_id = p.id\nORDER BY f.name ASC;\n```",
    assignment:
      "Query `employees(id, name, manager_id)` using a `LEFT JOIN` self-join (`employees e LEFT JOIN employees m ON e.manager_id = m.id`). Return `e.name AS employee` and `COALESCE(m.name, 'CEO') AS manager`, ordered by `e.name ASC`.",
    constraints: [
      "Self-join `employees` twice with distinct aliases (`e` and `m`)",
      "Use `LEFT JOIN` so the top-level executive (`manager_id IS NULL`) is kept with manager `'CEO'`",
      "Order alphabetically by `e.name ASC`",
    ],
    examples: [
      {
        input: "(1,'Ada',NULL), (2,'Linus',1), (3,'Grace',2)",
        output: "[['Ada', 'CEO'], ['Grace', 'Linus'], ['Linus', 'Ada']]",
        explanation: "Ada has manager_id NULL -> 'CEO'; Linus reports to Ada; Grace reports to Linus.",
      },
    ],
    complexities: { time: "O(n log n)", space: "O(n)" },
    initial_code: `-- Self-join employees (e) with managers (m) to return employee and manager ('CEO' if NULL)\n`,
    expected_output: "[['Ada', 'CEO'], ['Grace', 'Linus'], ['Linus', 'Ada']]",
    hidden_tests: buildSqlHarness([
      {
        label: "3-level org chart with CEO root",
        seedSql: `CREATE TABLE employees (id INTEGER, name TEXT, manager_id INTEGER);
INSERT INTO employees VALUES (1, 'Ada', NULL), (2, 'Linus', 1), (3, 'Grace', 2);`,
        expected: [
          ["Ada", "CEO"],
          ["Grace", "Linus"],
          ["Linus", "Ada"],
        ],
      },
      {
        label: "multiple direct reports under same manager",
        seedSql: `CREATE TABLE employees (id INTEGER, name TEXT, manager_id INTEGER);
INSERT INTO employees VALUES (1, 'Boss', NULL), (2, 'Kai', 1), (3, 'Nova', 1);`,
        expected: [
          ["Boss", "CEO"],
          ["Kai", "Boss"],
          ["Nova", "Boss"],
        ],
      },
      {
        label: "single founder only",
        seedSql: `CREATE TABLE employees (id INTEGER, name TEXT, manager_id INTEGER);
INSERT INTO employees VALUES (1, 'Solo', NULL);`,
        expected: [["Solo", "CEO"]],
      },
    ]),
    visual_type: "sql_schema",
    visual_data: {
      tables: [
        {
          name: "employees",
          columns: [
            { name: "id", type: "INTEGER", key: "PK" },
            { name: "name", type: "TEXT" },
            { name: "manager_id", type: "INTEGER", key: "FK" },
          ],
          sampleRows: [
            [1, "Ada", null],
            [2, "Linus", 1],
            [3, "Grace", 2],
          ],
        },
      ],
      seedSql: `CREATE TABLE employees (id INTEGER, name TEXT, manager_id INTEGER);
INSERT INTO employees VALUES (1, 'Ada', NULL), (2, 'Linus', 1), (3, 'Grace', 2);`,
    },
    hints: [
      "Write `FROM employees e LEFT JOIN employees m ON e.manager_id = m.id`.",
      "Select `e.name AS employee, COALESCE(m.name, 'CEO') AS manager ORDER BY e.name ASC;`.",
    ],
  },
  {
    id: "exp-sql-12",
    title: "Subqueries: Above-Average Filtering & EXISTS",
    track: "sql_databases",
    category: "RELATIONAL JOINS",
    difficulty: "Hard",
    tree_row: 12,
    lesson_order: 12,
    is_free: false,
    description:
      "Compare rows against dynamic scalar subqueries and check existence across tables without duplicating rows.",
    content:
      "A **scalar subquery** inside `WHERE` computes a single value dynamically (like a table-wide average), while **`EXISTS (...)`** tests whether at least one matching row exists in another table:\n\n```sql\n-- Sibling example: books priced strictly above the catalog average\nSELECT title, price\nFROM books\nWHERE price > (SELECT AVG(price) FROM books)\nORDER BY price DESC, title ASC;\n```",
    assignment:
      "Query `products(id, name, price)` to return `name, price` for all products whose `price` is **strictly greater than the average price** of all products AND that appear in at least one row of `order_items(order_id, product_id)` (using `EXISTS` or `IN`). Order by `price DESC, name ASC`.",
    constraints: [
      "Use a scalar subquery `(SELECT AVG(price) FROM products)` to filter above-average prices",
      "Check order existence via `EXISTS (SELECT 1 FROM order_items oi WHERE oi.product_id = p.id)` or `p.id IN (...)`",
      "Order by `price DESC, name ASC` with no duplicate product rows",
    ],
    examples: [
      {
        input: "avg=100; Keycap(40), Monitor(200, ordered), Chair(160, never ordered)",
        output: "[['Monitor', 200]]",
        explanation: "Chair is above average (160 > 100) but has zero order_items.",
      },
    ],
    complexities: { time: "O(n + m)", space: "O(k)" },
    initial_code: `-- Return name, price for products priced > AVG(price) that have at least one order_item\n`,
    expected_output: "[['Ultrawide Monitor', 300], ['Mech Keyboard', 150]]",
    hidden_tests: buildSqlHarness([
      {
        label: "above average AND ordered (no duplicates on multiple order_items)",
        seedSql: `CREATE TABLE products (id INTEGER, name TEXT, price INTEGER);
CREATE TABLE order_items (order_id INTEGER, product_id INTEGER);
INSERT INTO products VALUES
  (1, 'USB Cable', 20),
  (2, 'Desk Mat', 30),
  (3, 'Mech Keyboard', 150),
  (4, 'Ultrawide Monitor', 300),
  (5, 'Gold Mouse', 200);
INSERT INTO order_items VALUES (1, 3), (2, 3), (3, 4), (4, 1);`,
        expected: [
          ["Ultrawide Monitor", 300],
          ["Mech Keyboard", 150],
        ],
      },
      {
        label: "item equal to average is excluded (strictly greater)",
        seedSql: `CREATE TABLE products (id INTEGER, name TEXT, price INTEGER);
CREATE TABLE order_items (order_id INTEGER, product_id INTEGER);
INSERT INTO products VALUES (1, 'A', 100), (2, 'B', 100);
INSERT INTO order_items VALUES (1, 1), (2, 2);`,
        expected: [],
      },
      {
        label: "empty order_items returns empty",
        seedSql: `CREATE TABLE products (id INTEGER, name TEXT, price INTEGER);
CREATE TABLE order_items (order_id INTEGER, product_id INTEGER);
INSERT INTO products VALUES (1, 'Cheap', 10), (2, 'Expensive', 500);`,
        expected: [],
      },
    ]),
    visual_type: "sql_schema",
    visual_data: {
      tables: [
        {
          name: "products",
          columns: [
            { name: "id", type: "INTEGER", key: "PK" },
            { name: "name", type: "TEXT" },
            { name: "price", type: "INTEGER" },
          ],
          sampleRows: [
            [1, "USB Cable", 20],
            [2, "Desk Mat", 30],
            [3, "Mech Keyboard", 150],
            [4, "Ultrawide Monitor", 300],
            [5, "Gold Mouse", 200],
          ],
        },
        {
          name: "order_items",
          columns: [
            { name: "order_id", type: "INTEGER" },
            { name: "product_id", type: "INTEGER", key: "FK" },
          ],
          sampleRows: [
            [1, 3],
            [2, 3],
            [3, 4],
            [4, 1],
          ],
        },
      ],
      seedSql: `CREATE TABLE products (id INTEGER, name TEXT, price INTEGER);
CREATE TABLE order_items (order_id INTEGER, product_id INTEGER);
INSERT INTO products VALUES
  (1, 'USB Cable', 20),
  (2, 'Desk Mat', 30),
  (3, 'Mech Keyboard', 150),
  (4, 'Ultrawide Monitor', 300),
  (5, 'Gold Mouse', 200);
INSERT INTO order_items VALUES (1, 3), (2, 3), (3, 4), (4, 1);`,
    },
    hints: [
      "Using `EXISTS (SELECT 1 FROM order_items oi WHERE oi.product_id = p.id)` automatically avoids duplicate rows even when a product was ordered multiple times!",
      "Combine `p.price > (SELECT AVG(price) FROM products) AND EXISTS (...)`.",
    ],
  },

  // =========================================================================
  // CHAPTER IV: FENESTRA — ADVANCED PRO SQL (Modules 13-16)
  // =========================================================================
  {
    id: "exp-sql-13",
    title: "CTEs (WITH): Multi-Step Revenue Pipelines",
    track: "sql_databases",
    category: "ADVANCED PRO SQL",
    difficulty: "Medium",
    tree_row: 13,
    lesson_order: 13,
    is_free: false,
    description:
      "Break multi-stage analytics queries into clean, readable named steps using WITH Common Table Expressions.",
    content:
      "A **Common Table Expression (`WITH cte_name AS (...)`)** names an intermediate query so your outer `SELECT` can filter, join, or compute averages over it cleanly:\n\n```sql\n-- Sibling example: find teams whose total points beat the average team total\nWITH team_totals AS (\n    SELECT team_id, SUM(points) AS total_pts\n    FROM matches\n    GROUP BY team_id\n)\nSELECT team_id, total_pts\nFROM team_totals\nWHERE total_pts > (SELECT AVG(total_pts) FROM team_totals)\nORDER BY total_pts DESC;\n```",
    assignment:
      "Using a CTE (`WITH store_totals AS (...)`), sum `amount` per `store` from `sales(store, amount)`. Then select `store, total_sales` for all stores whose `total_sales` is **strictly above the average store total**, ordered by `total_sales DESC, store ASC`.",
    constraints: [
      "Compute `store` and `SUM(amount) AS total_sales` inside a `WITH` CTE",
      "In the outer query, filter `WHERE total_sales > (SELECT AVG(total_sales) FROM ...)`",
      "Order by `total_sales DESC, store ASC`",
    ],
    examples: [
      {
        input: "totals: Tokyo=300, Berlin=200, Austin=100 (avg store total = 200)",
        output: "[['Tokyo', 300]]",
        explanation: "Only Tokyo (300) is strictly above the store-level average (200).",
      },
    ],
    complexities: { time: "O(n log k)", space: "O(k)" },
    initial_code: `-- Use a WITH CTE to aggregate total_sales per store, then keep stores above the average store total\n`,
    expected_output: "[['Tokyo', 300]]",
    hidden_tests: buildSqlHarness([
      {
        label: "filters stores strictly above average store total",
        seedSql: `CREATE TABLE sales (store TEXT, amount INTEGER);
INSERT INTO sales VALUES
  ('Tokyo', 180), ('Tokyo', 120),
  ('Berlin', 100), ('Berlin', 100),
  ('Austin', 60), ('Austin', 40);`,
        expected: [["Tokyo", 300]],
      },
      {
        label: "multiple stores beat average",
        seedSql: `CREATE TABLE sales (store TEXT, amount INTEGER);
INSERT INTO sales VALUES
  ('NYC', 400), ('London', 350), ('Rome', 50);`,
        expected: [
          ["NYC", 400],
          ["London", 350],
        ],
      },
      {
        label: "all equal totals returns empty",
        seedSql: `CREATE TABLE sales (store TEXT, amount INTEGER);
INSERT INTO sales VALUES ('A', 100), ('B', 100);`,
        expected: [],
      },
    ]),
    visual_type: "sql_schema",
    visual_data: {
      tables: [
        {
          name: "sales",
          columns: [
            { name: "store", type: "TEXT" },
            { name: "amount", type: "INTEGER" },
          ],
          sampleRows: [
            ["Tokyo", 180],
            ["Tokyo", 120],
            ["Berlin", 100],
            ["Berlin", 100],
            ["Austin", 60],
            ["Austin", 40],
          ],
        },
      ],
      seedSql: `CREATE TABLE sales (store TEXT, amount INTEGER);
INSERT INTO sales VALUES
  ('Tokyo', 180), ('Tokyo', 120),
  ('Berlin', 100), ('Berlin', 100),
  ('Austin', 60), ('Austin', 40);`,
    },
    hints: [
      "Define `WITH store_totals AS (SELECT store, SUM(amount) AS total_sales FROM sales GROUP BY store)`.",
      "Follow with `SELECT store, total_sales FROM store_totals WHERE total_sales > (SELECT AVG(total_sales) FROM store_totals) ORDER BY total_sales DESC, store ASC;`.",
    ],
  },
  {
    id: "exp-sql-14",
    title: "Window Ranking: Top-N Per Group with ROW_NUMBER & DENSE_RANK",
    track: "sql_databases",
    category: "ADVANCED PRO SQL",
    difficulty: "Hard",
    tree_row: 14,
    lesson_order: 14,
    is_free: false,
    description:
      "Solve the classic senior SQL interview pattern: Top-N rows per category using OVER (PARTITION BY ... ORDER BY ...).",
    content:
      "Window functions rank rows **inside each partition without collapsing rows**. Because SQL cannot filter window functions directly in `WHERE`, wrap the window calculation inside a **`WITH` CTE** and filter in the outer query:\n\n```sql\n-- Sibling example: top 2 fastest runners per league\nWITH ranked AS (\n    SELECT league, runner, sec,\n           ROW_NUMBER() OVER (PARTITION BY league ORDER BY sec ASC, runner ASC) AS rn\n    FROM times\n)\nSELECT league, runner, sec, rn\nFROM ranked\nWHERE rn <= 2\nORDER BY league ASC, rn ASC;\n```",
    assignment:
      "Query `salaries(department, employee, salary)` using a CTE and `ROW_NUMBER() OVER (PARTITION BY department ORDER BY salary DESC, employee ASC) AS rnk`. Return `department, employee, salary, rnk` for ONLY the **top 2 highest-paid employees per department** (`rnk <= 2`), ordered by `department ASC, rnk ASC`.",
    constraints: [
      "Use `ROW_NUMBER() OVER (PARTITION BY department ORDER BY salary DESC, employee ASC)` inside a CTE",
      "Filter `WHERE rnk <= 2` in the outer query",
      "Order final output by `department ASC, rnk ASC`",
    ],
    examples: [
      {
        input: "Eng: Ada(180), Kai(160), Zed(140); Design: Nova(150)",
        output: "[['Design', 'Nova', 150, 1], ['Eng', 'Ada', 180, 1], ['Eng', 'Kai', 160, 2]]",
        explanation: "Zed is rank #3 in Eng and is filtered out; Design keeps its 1 member.",
      },
    ],
    complexities: { time: "O(n log n)", space: "O(n)" },
    initial_code: `-- Use WITH + ROW_NUMBER() OVER (PARTITION BY department ORDER BY salary DESC, employee ASC) to keep top 2 per department\n`,
    expected_output:
      "[['Design', 'Nova', 150, 1], ['Design', 'Mia', 130, 2], ['Eng', 'Ada', 180, 1], ['Eng', 'Kai', 160, 2]]",
    hidden_tests: buildSqlHarness([
      {
        label: "top 2 earners across 2 departments",
        seedSql: `CREATE TABLE salaries (department TEXT, employee TEXT, salary INTEGER);
INSERT INTO salaries VALUES
  ('Eng', 'Ada', 180), ('Eng', 'Kai', 160), ('Eng', 'Zed', 140),
  ('Design', 'Nova', 150), ('Design', 'Mia', 130), ('Design', 'Leo', 110);`,
        expected: [
          ["Design", "Nova", 150, 1],
          ["Design", "Mia", 130, 2],
          ["Eng", "Ada", 180, 1],
          ["Eng", "Kai", 160, 2],
        ],
      },
      {
        label: "department with only 1 employee + tie-breaker A-Z",
        seedSql: `CREATE TABLE salaries (department TEXT, employee TEXT, salary INTEGER);
INSERT INTO salaries VALUES
  ('Ops', 'Zoe', 120), ('Ops', 'Amy', 120), ('Ops', 'Ben', 120),
  ('Solo', 'Max', 95);`,
        expected: [
          ["Ops", "Amy", 120, 1],
          ["Ops", "Ben", 120, 2],
          ["Solo", "Max", 95, 1],
        ],
      },
      {
        label: "empty salaries table",
        seedSql: `CREATE TABLE salaries (department TEXT, employee TEXT, salary INTEGER);`,
        expected: [],
      },
    ]),
    visual_type: "sql_schema",
    visual_data: {
      tables: [
        {
          name: "salaries",
          columns: [
            { name: "department", type: "TEXT" },
            { name: "employee", type: "TEXT" },
            { name: "salary", type: "INTEGER" },
          ],
          sampleRows: [
            ["Eng", "Ada", 180],
            ["Eng", "Kai", 160],
            ["Eng", "Zed", 140],
            ["Design", "Nova", 150],
            ["Design", "Mia", 130],
            ["Design", "Leo", 110],
          ],
        },
      ],
      seedSql: `CREATE TABLE salaries (department TEXT, employee TEXT, salary INTEGER);
INSERT INTO salaries VALUES
  ('Eng', 'Ada', 180), ('Eng', 'Kai', 160), ('Eng', 'Zed', 140),
  ('Design', 'Nova', 150), ('Design', 'Mia', 130), ('Design', 'Leo', 110);`,
    },
    hints: [
      "Compute `ROW_NUMBER() OVER (PARTITION BY department ORDER BY salary DESC, employee ASC) AS rnk` inside `WITH ranked AS (...)`.",
      "Outside the CTE, select `department, employee, salary, rnk FROM ranked WHERE rnk <= 2 ORDER BY department ASC, rnk ASC;`.",
    ],
  },
  {
    id: "exp-sql-15",
    title: "Running Totals & LAG: Time-Series Revenue Analytics",
    track: "sql_databases",
    category: "ADVANCED PRO SQL",
    difficulty: "Hard",
    tree_row: 15,
    lesson_order: 15,
    is_free: false,
    description:
      "Compute cumulative running sums with SUM() OVER (ORDER BY ...) and day-over-day deltas with LAG().",
    content:
      "Window frames power financial dashboards and SaaS MRR charts in a single pass:\n- **`SUM(val) OVER (ORDER BY day)`** computes the running cumulative total\n- **`LAG(val) OVER (ORDER BY day)`** peeks at the previous row's value (`NULL` on the first day)\n\n```sql\n-- Sibling example: cumulative signups & daily change\nSELECT day,\n       signups,\n       SUM(signups) OVER (ORDER BY day) AS cum_signups,\n       signups - COALESCE(LAG(signups) OVER (ORDER BY day), signups) AS delta\nFROM daily_signups\nORDER BY day ASC;\n```",
    assignment:
      "Query `daily_revenue(day, revenue)` ordered by `day ASC`. Return 4 columns: `day`, `revenue`, `running_total` (`SUM(revenue) OVER (ORDER BY day)`), and `delta_prev` (`revenue - LAG(revenue) OVER (ORDER BY day)`, or `0` on the first day using `COALESCE(..., 0)`).",
    constraints: [
      "Compute `SUM(revenue) OVER (ORDER BY day)` for `running_total`",
      "Compute `COALESCE(revenue - LAG(revenue) OVER (ORDER BY day), 0)` for `delta_prev`",
      "Order by `day ASC`",
    ],
    examples: [
      {
        input: "Day 1: 100, Day 2: 140, Day 3: 110",
        output: "[['2026-05-01', 100, 100, 0], ['2026-05-02', 140, 240, 40], ['2026-05-03', 110, 350, -30]]",
        explanation: "Running totals accumulate (100 -> 240 -> 350) while deltas track +40 then -30.",
      },
    ],
    complexities: { time: "O(n log n)", space: "O(n)" },
    initial_code: `-- Return day, revenue, running_total, and delta_prev (0 on first day) ordered by day ASC\n`,
    expected_output:
      "[['2026-05-01', 100, 100, 0], ['2026-05-02', 140, 240, 40], ['2026-05-03', 110, 350, -30]]",
    hidden_tests: buildSqlHarness([
      {
        label: "3-day time series with rise and dip",
        seedSql: `CREATE TABLE daily_revenue (day TEXT, revenue INTEGER);
INSERT INTO daily_revenue VALUES
  ('2026-05-03', 110),
  ('2026-05-01', 100),
  ('2026-05-02', 140);`,
        expected: [
          ["2026-05-01", 100, 100, 0],
          ["2026-05-02", 140, 240, 40],
          ["2026-05-03", 110, 350, -30],
        ],
      },
      {
        label: "single day returns running_total=revenue and delta_prev=0",
        seedSql: `CREATE TABLE daily_revenue (day TEXT, revenue INTEGER);
INSERT INTO daily_revenue VALUES ('2026-06-01', 250);`,
        expected: [["2026-06-01", 250, 250, 0]],
      },
      {
        label: "empty daily_revenue table",
        seedSql: `CREATE TABLE daily_revenue (day TEXT, revenue INTEGER);`,
        expected: [],
      },
    ]),
    visual_type: "sql_schema",
    visual_data: {
      tables: [
        {
          name: "daily_revenue",
          columns: [
            { name: "day", type: "TEXT", key: "PK" },
            { name: "revenue", type: "INTEGER" },
          ],
          sampleRows: [
            ["2026-05-01", 100],
            ["2026-05-02", 140],
            ["2026-05-03", 110],
          ],
        },
      ],
      seedSql: `CREATE TABLE daily_revenue (day TEXT, revenue INTEGER);
INSERT INTO daily_revenue VALUES
  ('2026-05-01', 100),
  ('2026-05-02', 140),
  ('2026-05-03', 110);`,
    },
    hints: [
      "On the first row, `LAG(revenue) OVER (ORDER BY day)` returns `NULL`, so `revenue - NULL` is also `NULL`.",
      "Wrap the subtraction in `COALESCE(revenue - LAG(revenue) OVER (ORDER BY day), 0) AS delta_prev`.",
    ],
  },
  {
    id: "exp-sql-16",
    title: "Indexes & EXPLAIN QUERY PLAN: Eliminating Full Table Scans",
    track: "sql_databases",
    category: "ADVANCED PRO SQL",
    difficulty: "Hard",
    tree_row: 16,
    lesson_order: 16,
    is_free: false,
    description:
      "Design a composite B-Tree index with leftmost-prefix column order so SQLite uses an O(log n) index seek instead of a full SCAN.",
    content:
      "Without an index, `WHERE tenant_id = ? AND created_at >= ?` forces an O(n) **`SCAN`** across every row. Creating a **composite B-Tree index** with equality columns FIRST and range/sort columns SECOND turns it into an O(log n) **`SEARCH ... USING INDEX`**:\n\n```sql\n-- Sibling example: optimize audit lookups by org_id (equality) + ts (range)\nCREATE INDEX idx_audit_org_ts ON audit_logs (org_id, ts);\nEXPLAIN QUERY PLAN\nSELECT id, action FROM audit_logs WHERE org_id = 7 AND ts >= '2026-01-01';\n```",
    assignment:
      "The `events(id, user_id, event_type, created_at)` table is queried hot with:\n`SELECT id, created_at FROM events WHERE user_id = 42 AND event_type = 'purchase' ORDER BY created_at DESC;`\nWrite a **`CREATE INDEX`** statement on `events` with the optimal composite column order `(user_id, event_type, created_at)` so SQLite's `EXPLAIN QUERY PLAN` uses `SEARCH ... USING INDEX` (or `USING COVERING INDEX`)!",
    constraints: [
      "Place equality filter columns (`user_id`, `event_type`) BEFORE the sort/range column (`created_at`)",
      "Run `CREATE INDEX idx_events_user_type_created ON events (user_id, event_type, created_at);`",
      "Verified live against SQLite's `EXPLAIN QUERY PLAN` optimizer",
    ],
    examples: [
      {
        input: "EXPLAIN QUERY PLAN SELECT id, created_at FROM events WHERE user_id = 42 AND event_type = 'purchase' ORDER BY created_at DESC",
        output: "SEARCH events USING INDEX idx_events_user_type_created (user_id=? AND event_type=?)",
        explanation: "The composite B-Tree index satisfies both WHERE filters and ORDER BY without a full SCAN.",
      },
    ],
    complexities: { time: "O(log n)", space: "O(n)" },
    initial_code: `-- Create a composite index on events(user_id, event_type, created_at)\n`,
    expected_output: "SEARCH events USING INDEX",
    hidden_tests: buildSqlHarness([
      {
        label: "equality + order query uses B-Tree index seek",
        seedSql: `CREATE TABLE events (id INTEGER PRIMARY KEY, user_id INTEGER, event_type TEXT, created_at TEXT);
INSERT INTO events VALUES (1, 42, 'purchase', '2026-05-01'), (2, 42, 'click', '2026-05-02'), (3, 99, 'purchase', '2026-05-03');`,
        mode: "explain_uses_index",
        explainQuery:
          "SELECT id, created_at FROM events WHERE user_id = 42 AND event_type = 'purchase' ORDER BY created_at DESC",
        expected: "SEARCH events USING INDEX ...",
      },
      {
        label: "leftmost prefix (user_id only) also uses index",
        seedSql: `CREATE TABLE events (id INTEGER PRIMARY KEY, user_id INTEGER, event_type TEXT, created_at TEXT);
INSERT INTO events VALUES (1, 42, 'purchase', '2026-05-01');`,
        mode: "explain_uses_index",
        explainQuery: "SELECT id FROM events WHERE user_id = 42",
        expected: "SEARCH events USING INDEX ...",
      },
      {
        label: "user_id + event_type range on created_at uses index",
        seedSql: `CREATE TABLE events (id INTEGER PRIMARY KEY, user_id INTEGER, event_type TEXT, created_at TEXT);
INSERT INTO events VALUES (1, 42, 'purchase', '2026-05-01');`,
        mode: "explain_uses_index",
        explainQuery:
          "SELECT id FROM events WHERE user_id = 42 AND event_type = 'purchase' AND created_at >= '2026-01-01'",
        expected: "SEARCH events USING INDEX ...",
      },
    ]),
    visual_type: "sql_schema",
    visual_data: {
      tables: [
        {
          name: "events",
          columns: [
            { name: "id", type: "INTEGER", key: "PK" },
            { name: "user_id", type: "INTEGER" },
            { name: "event_type", type: "TEXT" },
            { name: "created_at", type: "TEXT" },
          ],
          sampleRows: [
            [1, 42, "purchase", "2026-05-01"],
            [2, 42, "click", "2026-05-02"],
            [3, 99, "purchase", "2026-05-03"],
          ],
        },
      ],
      seedSql: `CREATE TABLE events (id INTEGER PRIMARY KEY, user_id INTEGER, event_type TEXT, created_at TEXT);
INSERT INTO events VALUES (1, 42, 'purchase', '2026-05-01'), (2, 42, 'click', '2026-05-02'), (3, 99, 'purchase', '2026-05-03');`,
    },
    hints: [
      "Syntax: `CREATE INDEX idx_name ON table_name (col1, col2, col3);`.",
      "Write `CREATE INDEX idx_events_user_type_created ON events (user_id, event_type, created_at);` — you can also add `EXPLAIN QUERY PLAN SELECT ...;` underneath to inspect the plan with RUN SQL!",
    ],
  },
];
