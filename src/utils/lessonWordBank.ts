import type { Lesson } from "../types/lesson";

export type WordBankChipKind = "param" | "idiom" | "sql_col";

export interface WordBankChip {
  id: string;
  label: string;
  insertText: string;
  /** Optional cursor offset from end of insertText (e.g. -1 places cursor inside `()`). */
  cursorBack?: number;
  kind: WordBankChipKind;
}

const PYTHON_IDIOM_MATCHERS: readonly {
  pattern: RegExp;
  label: string;
  insertText: string;
  cursorBack?: number;
}[] = [
  {
    pattern: /\bhmac\.compare_digest\b/i,
    label: "hmac.compare_digest()",
    insertText: "hmac.compare_digest()",
    cursorBack: 1,
  },
  {
    pattern: /\bpbkdf2_hmac\b/i,
    label: "hashlib.pbkdf2_hmac()",
    insertText: "hashlib.pbkdf2_hmac()",
    cursorBack: 1,
  },
  {
    pattern: /\bsha256\b/i,
    label: "hashlib.sha256()",
    insertText: "hashlib.sha256()",
    cursorBack: 1,
  },
  {
    pattern: /\burlsafe_b64/i,
    label: "base64.urlsafe_b64decode()",
    insertText: "base64.urlsafe_b64decode()",
    cursorBack: 1,
  },
  {
    pattern: /\bhtml\.escape\b/i,
    label: "html.escape()",
    insertText: "html.escape()",
    cursorBack: 1,
  },
  {
    pattern: /\bposixpath\.normpath\b|\bnormpath\b/i,
    label: "posixpath.normpath()",
    insertText: "posixpath.normpath()",
    cursorBack: 1,
  },
  {
    pattern: /\burlparse\b/i,
    label: "urlparse()",
    insertText: "urlparse()",
    cursorBack: 1,
  },
  {
    pattern: /\bipaddress\b|\bis_global\b/i,
    label: "ipaddress.ip_address()",
    insertText: "ipaddress.ip_address()",
    cursorBack: 1,
  },
  {
    pattern: /\bdeque\b|\bbfs\b/i,
    label: "deque()",
    insertText: "deque()",
    cursorBack: 1,
  },
  {
    pattern: /\bheapq\b|\bmin[- ]?heap\b/i,
    label: "heapq.heappush()",
    insertText: "heapq.heappush()",
    cursorBack: 1,
  },
  {
    pattern: /\bOrderedDict\b|\blru\b/i,
    label: "OrderedDict()",
    insertText: "OrderedDict()",
    cursorBack: 1,
  },
  {
    pattern: /\bisinstance\b|\bbool\b/i,
    label: "isinstance()",
    insertText: "isinstance()",
    cursorBack: 1,
  },
  {
    pattern: /\.get\(/i,
    label: ".get()",
    insertText: ".get()",
    cursorBack: 1,
  },
  {
    pattern: /\.lower\(\)|case[- ]insensitive/i,
    label: ".lower()",
    insertText: ".lower()",
  },
  {
    pattern: /\.strip\(/i,
    label: ".strip()",
    insertText: ".strip()",
    cursorBack: 1,
  },
  {
    pattern: /\.split\(/i,
    label: ".split()",
    insertText: ".split()",
    cursorBack: 1,
  },
  {
    pattern: /\bstartswith\b/i,
    label: ".startswith()",
    insertText: ".startswith()",
    cursorBack: 1,
  },
  {
    pattern: /\bset\(|unique|dedup|duplicate/i,
    label: "set()",
    insertText: "set()",
    cursorBack: 1,
  },
  {
    pattern: /\bsorted\(|sort\b|order\b/i,
    label: "sorted()",
    insertText: "sorted()",
    cursorBack: 1,
  },
  {
    pattern: /\benumerate\b|index|indices/i,
    label: "enumerate()",
    insertText: "enumerate()",
    cursorBack: 1,
  },
  {
    pattern: /\blen\(|length|count|size/i,
    label: "len()",
    insertText: "len()",
    cursorBack: 1,
  },
  {
    pattern: /\bsum\(|total/i,
    label: "sum()",
    insertText: "sum()",
    cursorBack: 1,
  },
  {
    pattern: /\bmin\(|\bmax\(|clamp/i,
    label: "max()",
    insertText: "max()",
    cursorBack: 1,
  },
  {
    pattern: /\btry\b|\bexcept\b|ValueError/i,
    label: "try / except",
    insertText: "try:\n    \nexcept ValueError:\n    ",
  },
  {
    pattern: /\bfor\b|loop|iterate|each/i,
    label: "for x in",
    insertText: "for x in ",
  },
  {
    pattern: /\bif\b|check|guard|when|reject/i,
    label: "if :",
    insertText: "if :",
    cursorBack: 1,
  },
];

const SQL_IDIOM_MATCHERS: readonly {
  pattern: RegExp;
  label: string;
  insertText: string;
  cursorBack?: number;
}[] = [
  { pattern: /\bWITH\b|\bCTE\b/i, label: "WITH cte AS ()", insertText: "WITH cte AS (\n  \n)", cursorBack: 2 },
  { pattern: /\bROW_NUMBER\b/i, label: "ROW_NUMBER() OVER ()", insertText: "ROW_NUMBER() OVER ()", cursorBack: 1 },
  { pattern: /\bDENSE_RANK\b|\bRANK\b/i, label: "RANK() OVER ()", insertText: "RANK() OVER ()", cursorBack: 1 },
  { pattern: /\bLAG\b/i, label: "LAG() OVER ()", insertText: "LAG() OVER ()", cursorBack: 1 },
  { pattern: /\bLEFT\s+JOIN\b/i, label: "LEFT JOIN", insertText: "LEFT JOIN " },
  { pattern: /\bINNER\s+JOIN\b|\bJOIN\b/i, label: "JOIN ... ON", insertText: "JOIN  ON ", cursorBack: 4 },
  { pattern: /\bEXISTS\b/i, label: "EXISTS ()", insertText: "EXISTS ()", cursorBack: 1 },
  { pattern: /\bCOALESCE\b/i, label: "COALESCE()", insertText: "COALESCE()", cursorBack: 1 },
  { pattern: /\bCASE\b/i, label: "CASE WHEN ... END", insertText: "CASE WHEN  THEN  ELSE 0 END", cursorBack: 17 },
  { pattern: /\bIS\s+NULL\b|\bNULL\b/i, label: "IS NULL", insertText: "IS NULL" },
  { pattern: /\bGROUP\s+BY\b/i, label: "GROUP BY", insertText: "GROUP BY " },
  { pattern: /\bHAVING\b/i, label: "HAVING", insertText: "HAVING " },
  { pattern: /\bDISTINCT\b/i, label: "DISTINCT", insertText: "DISTINCT " },
  { pattern: /\bBETWEEN\b/i, label: "BETWEEN", insertText: "BETWEEN " },
  { pattern: /\bLIKE\b/i, label: "LIKE ''", insertText: "LIKE ''", cursorBack: 1 },
  { pattern: /\bORDER\s+BY\b/i, label: "ORDER BY", insertText: "ORDER BY " },
  { pattern: /\bLIMIT\b|\bOFFSET\b/i, label: "LIMIT", insertText: "LIMIT " },
  { pattern: /\bCREATE\s+INDEX\b/i, label: "CREATE INDEX", insertText: "CREATE INDEX idx_ ON ();", cursorBack: 2 },
];

function extractPythonParams(initialCode: string): string[] {
  const fnMatch = (initialCode || "").match(/def\s+[a-zA-Z_]\w*\s*\(([^)]*)\)/);
  if (!fnMatch) return [];
  return fnMatch[1]
    .split(",")
    .map((raw) => raw.split("=")[0].split(":")[0].replace(/^\*+/, "").trim())
    .filter((name) => Boolean(name) && name !== "self" && name !== "cls");
}

function extractSqlTablesAndCols(lesson: Lesson): {
  tables: string[];
  columns: string[];
} {
  const tables: string[] = [];
  const columns: string[] = [];
  const rawTables = lesson.visual_data?.tables;
  if (Array.isArray(rawTables)) {
    for (const tbl of rawTables) {
      if (tbl?.name && typeof tbl.name === "string") {
        tables.push(tbl.name);
      }
      if (Array.isArray(tbl?.columns)) {
        for (const col of tbl.columns) {
          if (col?.name && typeof col.name === "string" && !columns.includes(col.name)) {
            columns.push(col.name);
          }
        }
      }
    }
  }
  return { tables, columns };
}

/**
 * Generates up to 8 context-aware, zero-spoiler tap-to-insert Word Bank chips
 * tailored to the active lesson's parameters/schema and prompt idioms.
 */
export function buildLessonWordBank(
  lesson: Lesson | null | undefined,
  isSqlMode: boolean,
  maxChips: number = 8,
): WordBankChip[] {
  if (!lesson) return [];

  const promptBlob = [
    lesson.title || "",
    lesson.assignment || "",
    lesson.description || "",
    ...(lesson.constraints || []),
  ].join(" ");

  const chips: WordBankChip[] = [];
  const seen = new Set<string>();

  function pushChip(chip: WordBankChip) {
    if (chips.length >= maxChips) return;
    const key = chip.label.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    chips.push(chip);
  }

  if (isSqlMode) {
    const { tables, columns } = extractSqlTablesAndCols(lesson);
    for (const tbl of tables.slice(0, 2)) {
      pushChip({
        id: `tbl-${tbl}`,
        label: tbl,
        insertText: tbl,
        kind: "param",
      });
    }
    for (const col of columns.slice(0, 3)) {
      pushChip({
        id: `col-${col}`,
        label: col,
        insertText: col,
        kind: "sql_col",
      });
    }
    for (const matcher of SQL_IDIOM_MATCHERS) {
      if (chips.length >= maxChips) break;
      if (matcher.pattern.test(promptBlob)) {
        pushChip({
          id: `sql-${matcher.label}`,
          label: matcher.label,
          insertText: matcher.insertText,
          cursorBack: matcher.cursorBack,
          kind: "idiom",
        });
      }
    }
    // Always ensure core SQL clauses exist if slots remain
    for (const fallback of [
      { label: "SELECT", insertText: "SELECT " },
      { label: "FROM", insertText: "FROM " },
      { label: "WHERE", insertText: "WHERE " },
      { label: "ORDER BY", insertText: "ORDER BY " },
    ]) {
      pushChip({
        id: `sql-fb-${fallback.label}`,
        label: fallback.label,
        insertText: fallback.insertText,
        kind: "idiom",
      });
    }
    return chips;
  }

  // Python / Algo / System Design / Backend APIs
  const params = extractPythonParams(lesson.initial_code || "");
  for (const param of params.slice(0, 3)) {
    pushChip({
      id: `param-${param}`,
      label: param,
      insertText: param,
      kind: "param",
    });
  }

  for (const matcher of PYTHON_IDIOM_MATCHERS) {
    if (chips.length >= maxChips) break;
    if (matcher.pattern.test(promptBlob)) {
      pushChip({
        id: `py-${matcher.label}`,
        label: matcher.label,
        insertText: matcher.insertText,
        cursorBack: matcher.cursorBack,
        kind: "idiom",
      });
    }
  }

  // Ensure universally useful Python building blocks if slots remain
  for (const fallback of [
    { label: "return", insertText: "return " },
    { label: "None", insertText: "None" },
    { label: "True", insertText: "True" },
    { label: "False", insertText: "False" },
  ]) {
    pushChip({
      id: `py-fb-${fallback.label}`,
      label: fallback.label,
      insertText: fallback.insertText,
      kind: "idiom",
    });
  }

  return chips;
}
