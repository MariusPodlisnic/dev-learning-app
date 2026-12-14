import type { Lesson } from "../types/lesson";

export const SQL_TRACK_KEY = "sql_databases" as const;

export function isSqlLesson(
  lesson: Pick<Lesson, "track"> | null | undefined,
): boolean {
  return lesson?.track === SQL_TRACK_KEY;
}

export interface SqlErrorDiagnosis {
  title: string;
  tip: string;
}

/**
 * Translates raw SQLite OperationalError / syntax errors into friendly,
 * actionable coaching tips inside the Studio editor.
 */
export function translateSqlError(rawText: string): SqlErrorDiagnosis | null {
  const msg = String(rawText || "");
  if (!msg) return null;

  const noTable = msg.match(/no such table:\s*([A-Za-z0-9_]+)/i);
  if (noTable) {
    return {
      title: `Table '${noTable[1]}' was not found`,
      tip: `Check the exact table name in the lesson's Schema card (spelling & pluralization matter, e.g. 'orders' vs 'order').`,
    };
  }

  const noCol = msg.match(/no such column:\s*([A-Za-z0-9_.]+)/i);
  if (noCol) {
    return {
      title: `Column '${noCol[1]}' does not exist`,
      tip: `Double-check column spelling, table alias prefixes (e.g. u.name), and use single quotes ('text') for string literals instead of double quotes.`,
    };
  }

  const ambiguous = msg.match(/ambiguous column name:\s*([A-Za-z0-9_]+)/i);
  if (ambiguous) {
    return {
      title: `Ambiguous column '${ambiguous[1]}' across joined tables`,
      tip: `Both joined tables have a column named '${ambiguous[1]}'. Prefix it with its table alias (for example, o.${ambiguous[1]} or u.${ambiguous[1]}).`,
    };
  }

  if (/misuse of aggregate/i.test(msg)) {
    return {
      title: "Aggregate function used in the wrong clause",
      tip: "Aggregates like COUNT(), SUM(), or AVG() cannot be placed inside WHERE — filter aggregated groups with HAVING instead!",
    };
  }

  const nearMatch = msg.match(/near\s+"([^"]+)":\s*syntax error/i);
  if (nearMatch) {
    return {
      title: `SQL syntax error near "${nearMatch[1]}"`,
      tip: "Check clause order: SELECT -> FROM -> JOIN -> WHERE -> GROUP BY -> HAVING -> ORDER BY -> LIMIT, and check for missing/extra commas.",
    };
  }

  if (/incomplete input/i.test(msg)) {
    return {
      title: "Incomplete SQL statement",
      tip: "Check for an unclosed parenthesis '(', unclosed single quote ', or a missing expression after SELECT / WHERE / ON.",
    };
  }

  if (/misuse of window function/i.test(msg)) {
    return {
      title: "Window function requires an OVER (...) clause",
      tip: "Window functions like ROW_NUMBER(), RANK(), SUM(), or LAG() cannot be used directly in WHERE — compute them in a CTE (WITH ...) and filter in the outer SELECT!",
    };
  }

  if (/OperationalError|DatabaseError|IntegrityError/i.test(msg)) {
    return {
      title: "SQLite query error",
      tip: "Verify your table names, column aliases, and SQL clause order, then press RUN to inspect the live table output.",
    };
  }

  return null;
}

/**
 * Extracts a preview SQLite seed script from a SQL lesson's `visual_data`
 * so pressing RUN (`▶ RUN`) lets learners explore tables and preview formatted
 * query results before submitting against hidden tests.
 */
export function extractSqlPreviewSeed(
  lesson: Pick<Lesson, "visual_data"> | null | undefined,
): string {
  const vd = lesson?.visual_data;
  if (vd && typeof vd === "object" && !Array.isArray(vd)) {
    if (typeof vd.seedSql === "string" && vd.seedSql.trim()) {
      return vd.seedSql;
    }
  }
  return "";
}

/**
 * Wraps raw user SQL + a lesson's Python/sqlite3 `hidden_tests` harness so
 * `__devy_sql__` is safely injected as a Python string before test execution.
 */
export function buildSqlVerificationScript(
  userSql: string,
  hiddenTests: string,
): string {
  const escapedSql = JSON.stringify(String(userSql || ""));
  return `__devy_sql__ = ${escapedSql}\n${hiddenTests}`;
}

/**
 * Builds a self-contained Python/sqlite3 runner script that seeds the lesson's
 * preview tables into `:memory:`, executes the user's pure SQL statements,
 * and prints a clean, aligned ASCII table to stdout.
 */
export function buildSqlPlaygroundScript(
  userSql: string,
  seedSql: string,
): string {
  const escapedSeed = JSON.stringify(String(seedSql || ""));
  const escapedUser = JSON.stringify(String(userSql || ""));
  return `import sqlite3

__seed_sql__ = ${escapedSeed}
__user_sql__ = ${escapedUser}

def __split_sql_statements__(sql_text):
    stmts = []
    buf = []
    in_single = False
    in_double = False
    in_line_comment = False
    i = 0
    n = len(sql_text)
    while i < n:
        ch = sql_text[i]
        nxt = sql_text[i + 1] if i + 1 < n else ""
        if in_line_comment:
            if ch == "\\n":
                in_line_comment = False
                buf.append(ch)
            i += 1
            continue
        if not in_single and not in_double and ch == "-" and nxt == "-":
            in_line_comment = True
            i += 2
            continue
        if ch == "'" and not in_double:
            in_single = not in_single
            buf.append(ch)
        elif ch == '"' and not in_single:
            in_double = not in_double
            buf.append(ch)
        elif ch == ";" and not in_single and not in_double:
            stmt = "".join(buf).strip()
            if stmt:
                stmts.append(stmt)
            buf = []
        else:
            buf.append(ch)
        i += 1
    tail = "".join(buf).strip()
    if tail:
        stmts.append(tail)
    return stmts

def __format_ascii_table__(headers, rows):
    str_rows = [[("NULL" if cell is None else str(cell)) for cell in row] for row in rows]
    widths = [len(str(h)) for h in headers]
    for row in str_rows:
        for idx, val in enumerate(row):
            if idx < len(widths) and len(val) > widths[idx]:
                widths[idx] = len(val)
    sep = "+-" + "-+-".join("-" * w for w in widths) + "-+"
    head = "| " + " | ".join(str(headers[i]).ljust(widths[i]) for i in range(len(widths))) + " |"
    lines = [sep, head, sep]
    for row in str_rows[:50]:
        lines.append("| " + " | ".join(row[i].ljust(widths[i]) for i in range(len(widths))) + " |")
    lines.append(sep)
    suffix = " (showing first 50)" if len(str_rows) > 50 else ""
    lines.append(f"({len(str_rows)} row{'s' if len(str_rows) != 1 else ''} returned{suffix})")
    return "\\n".join(lines)

con = sqlite3.connect(":memory:")
if __seed_sql__.strip():
    con.executescript(__seed_sql__)

stmts = __split_sql_statements__(__user_sql__)
if not stmts:
    print("No SQL query to execute. Write a SELECT statement and press RUN!")
else:
    last_cur = None
    for stmt in stmts:
        last_cur = con.execute(stmt)
    if last_cur is not None and last_cur.description:
        headers = [col[0] for col in last_cur.description]
        rows = last_cur.fetchall()
        print(__format_ascii_table__(headers, rows))
    else:
        print(f"Statement executed successfully ({len(stmts)} statement{'s' if len(stmts) != 1 else ''}).")
`;
}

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
