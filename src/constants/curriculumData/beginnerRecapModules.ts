import type { Lesson } from "../../types/lesson";
import { buildPythonScriptHarness } from "../../utils/pythonScriptRunner";
import { buildSqlHarness } from "../../utils/sqlRunner";
import type { EnrichedLessonData } from "./types";

/**
 * 11 Beginner Chapter Boss Recaps + Enrichments across all 5 tracks:
 * - Python Basics Ch. I–III (pure script mode, zero `def`)
 * - Algorithms Ch. I–II
 * - SQL Databases Ch. I–II
 * - Backend APIs Ch. I–II
 * - System Design Ch. I–II
 */
export const BEGINNER_RECAP_LESSONS: Lesson[] = [
  // =========================================================================
  // PYTHON BASICS — BEGINNER CHAPTER RECAPS I, II, III (FREE, SCRIPT MODE)
  // =========================================================================
  {
    id: "py-recap-ch1",
    title: "Chapter I Recap: Coffee Shop Receipt Printer",
    track: "python_basics",
    category: "🏆 CHAPTER I RECAP",
    difficulty: "Easy",
    tree_row: 1001,
    lesson_order: 101,
    is_free: true,
    is_recap: true,
    recap_chapter: 1,
    recap_topics: [
      "print()",
      "Strings & Numbers",
      "Variables",
      "Math & Concatenation",
    ],
    description:
      "Combine Chapter I skills—variables, strings, integers, arithmetic, concatenation, and print()—to print a clean two-line shop receipt.",
    content:
      "Put all four Chapter I building blocks together without any functions or loops! Store a customer name and numbers in variables, multiply for the total, glue a welcome line, and print both lines cleanly.\n\n```python\n# Sibling example: bakery receipt\nshop = \"Sunny Bakery\"\nlabel = \"Shop: \" + shop\nloaves = 3\ncost = loaves * 5\nprint(label)\nprint(cost)\n```",
    assignment:
      'Set `customer = "Aria"`, `cups = 4`, and `price = 3`. Build `header = "Order for " + customer`, calculate `total = cups * price`, and print `header` on line 1 and `total` on line 2.',
    constraints: [
      'Create `customer = "Aria"`, `cups = 4`, and `price = 3`',
      'Build `header = "Order for " + customer` and `total = cups * price`',
      "Print `header` on line 1 and `total` on line 2",
    ],
    examples: [
      {
        input: 'customer="Aria", cups=4, price=3',
        output: "Order for Aria\n12",
        explanation: "'Order for ' + 'Aria' prints first, followed by 4 * 3 = 12.",
      },
    ],
    complexities: { time: "O(1)", space: "O(1)" },
    initial_code: "# Chapter I Recap: build header and total, then print both lines",
    expected_output: "Order for Aria\n12",
    hidden_tests: buildPythonScriptHarness([
      {
        label: "Prints receipt header and total",
        expectedStdout: "Order for Aria\n12",
        requiredConstructs: ["assign", "binop", "print"],
      },
      {
        label: "Stores header string accurately",
        expectedVars: { header: "Order for Aria", customer: "Aria" },
      },
      {
        label: "Stores total = 12 as an int",
        expectedVars: { total: 12, cups: 4, price: 3 },
        expectedVarTypes: { total: "int", header: "str" },
      },
    ]),
    visual_type: "memory",
    visual_data: [
      { label: "header", value: '"Order for Aria"', type: "str", address: "concat" },
      { label: "total", value: "4 * 3 = 12", type: "int", address: "math" },
    ],
    hints: [
      'Set `customer = "Aria"`, `cups = 4`, `price = 3`.',
      'Compute `header = "Order for " + customer` and `total = cups * price`, then `print(header)` and `print(total)`.',
    ],
  },
  {
    id: "py-recap-ch2-intro",
    title: "Chapter II Recap: Arcade Ticket Gate",
    track: "python_basics",
    category: "🏆 CHAPTER II RECAP",
    difficulty: "Easy",
    tree_row: 1002,
    lesson_order: 102,
    is_free: true,
    is_recap: true,
    recap_chapter: 2,
    recap_topics: ["input() & int()", "Booleans", "if / else", "elif"],
    description:
      "Read a visitor's age with int(input()) and print the right ticket price tier using if, elif, and else.",
    content:
      "Combine Chapter II's `int(input())`, comparisons, and `if / elif / else` into a real ticket gate! Check the youngest age band first, then the middle band, and catch everyone else in `else`.\n\n```python\n# Sibling example: museum entry tier\nyears = int(input())\nif years < 6:\n    print(\"Free\")\nelif years < 18:\n    print(\"Youth\")\nelse:\n    print(\"Standard\")\n```",
    assignment:
      'Read `age = int(input())`. Print `Kid` if `age < 12`, `Teen` if `age < 18`, and `Adult` otherwise.',
    constraints: [
      "Read `age = int(input())`",
      "Use `if age < 12:`, `elif age < 18:`, and `else:`",
      'Print `"Kid"`, `"Teen"`, or `"Adult"`',
    ],
    examples: [
      {
        input: 'Input: "10"',
        output: "Kid",
        explanation: "10 < 12 matches the first branch and prints Kid.",
      },
      {
        input: 'Input: "15"',
        output: "Teen",
        explanation: "15 is not < 12, matches elif 15 < 18, and prints Teen.",
      },
    ],
    complexities: { time: "O(1)", space: "O(1)" },
    initial_code: "# Chapter II Recap: read age and print Kid (<12), Teen (<18), or Adult",
    expected_output: "Kid",
    hidden_tests: buildPythonScriptHarness([
      {
        label: "age = 10 -> Kid",
        inputs: ["10"],
        expectedStdout: "Kid",
        requiredConstructs: ["input", "int", "if", "elif", "else", "print"],
      },
      {
        label: "age = 12 -> Teen (boundary)",
        inputs: ["12"],
        expectedStdout: "Teen",
      },
      {
        label: "age = 21 -> Adult",
        inputs: ["21"],
        expectedStdout: "Adult",
      },
    ]),
    visual_type: "memory",
    visual_data: [
      { label: "age = 10", value: "10 < 12 -> Kid", type: "if", address: "tier 1" },
      { label: "age = 12", value: "12 < 18 -> Teen", type: "elif", address: "tier 2" },
      { label: "age = 21", value: "else -> Adult", type: "else", address: "tier 3" },
    ],
    hints: [
      "Start with `age = int(input())`.",
      'Write `if age < 12: print("Kid")`, `elif age < 18: print("Teen")`, `else: print("Adult")`.',
    ],
  },
  {
    id: "py-recap-ch3-intro",
    title: "Chapter III Recap: Backpack Inventory Tally",
    track: "python_basics",
    category: "🏆 CHAPTER III RECAP",
    difficulty: "Medium",
    tree_row: 1003,
    lesson_order: 103,
    is_free: true,
    is_recap: true,
    recap_chapter: 3,
    recap_topics: ["for Loops", "Lists", "Dictionaries", "Accumulators"],
    description:
      "Read a new item into a backpack list, look up every item's coin value in a price dictionary with a for loop, and print the total value.",
    content:
      "Bring Chapter III's lists, dictionaries, and `for` loops together—still with zero `def` boilerplate! Append the new pickup to your list, then loop over the list and add each item's dictionary value to `total`.\n\n```python\n# Sibling example: sum snack calories from a list + dict\nmenu = {\"Apple\": 80, \"Bar\": 200, \"Nut\": 120}\nbag = [\"Apple\", \"Nut\"]\ncals = 0\nfor snack in bag:\n    cals = cals + menu[snack]\nprint(cals)\n```",
    assignment:
      'Create `prices = {"Map": 10, "Potion": 25, "Key": 15}` and `pack = ["Map"]`. Read `loot = input()`, append `loot` to `pack`, loop over `pack` to sum each item\'s price into `total`, and print `total`.',
    constraints: [
      'Create `prices = {"Map": 10, "Potion": 25, "Key": 15}` and `pack = ["Map"]`',
      "Read `loot = input()` and call `pack.append(loot)`",
      "Loop `for item in pack:` adding `prices[item]` into `total`, then `print(total)`",
    ],
    examples: [
      {
        input: 'Input: "Potion"',
        output: "35",
        explanation: 'pack becomes ["Map", "Potion"], so total = 10 + 25 = 35.',
      },
    ],
    complexities: { time: "O(n)", space: "O(n)" },
    initial_code: "# Chapter III Recap: append input() to pack, sum prices via dict + for loop, print total",
    expected_output: "35",
    hidden_tests: buildPythonScriptHarness([
      {
        label: "loot = 'Potion' -> 35 (10 + 25)",
        inputs: ["Potion"],
        expectedStdout: "35",
        expectedVars: { total: 35, pack: ["Map", "Potion"] },
        requiredConstructs: ["dict", "list", "for", "print"],
      },
      {
        label: "loot = 'Key' -> 25 (10 + 15)",
        inputs: ["Key"],
        expectedStdout: "25",
        expectedVars: { total: 25, pack: ["Map", "Key"] },
      },
      {
        label: "loot = 'Map' -> 20 (10 + 10)",
        inputs: ["Map"],
        expectedStdout: "20",
        expectedVars: { total: 20, pack: ["Map", "Map"] },
      },
    ]),
    visual_type: "hashmap",
    visual_data: [
      { label: "pack.append('Potion')", value: '["Map", "Potion"]', address: "list" },
      { label: "Loop sum", value: "prices['Map'](10) + prices['Potion'](25) = 35", address: "dict" },
    ],
    hints: [
      'Define `prices = {"Map": 10, "Potion": 25, "Key": 15}`, `pack = ["Map"]`, and `pack.append(input())`.',
      "Start `total = 0`, run `for item in pack: total = total + prices[item]`, and `print(total)`.",
    ],
  },

  // =========================================================================
  // ALGORITHMS — BEGINNER CHAPTER RECAPS I & II
  // =========================================================================
  {
    id: "alg-recap-ch1-intro",
    title: "Chapter I Algo Recap: Scoreboard Scan & Search",
    track: "algorithms",
    category: "🏆 CHAPTER I RECAP",
    difficulty: "Easy",
    tree_row: 1001,
    lesson_order: 101,
    is_free: false,
    is_recap: true,
    recap_chapter: 1,
    recap_topics: [
      "Step-by-Step Recipe",
      "Manual Max Scan",
      "Linear Search",
      "Sorting Intuition",
    ],
    description:
      "Combine Chapter I basics: manually scan a scoreboard to find the top score and linearly locate a target score's index.",
    content:
      "Unite Chapter I's manual scanning and linear search into one crisp report function!\n1. Return `(None, -1)` immediately if `scores` is empty.\n2. Scan `scores` once to track `highest` AND record the first index `target_idx` where `scores[i] == target`.\n\n```python\n# Sibling example: find lowest value and index of goal in one pass\ndef scan_metrics(vals, goal):\n    if not vals:\n        return (None, -1)\n    lowest, pos = vals[0], -1\n    for i in range(len(vals)):\n        if vals[i] < lowest:\n            lowest = vals[i]\n        if pos == -1 and vals[i] == goal:\n            pos = i\n    return (lowest, pos)\n```",
    assignment:
      "Complete `audit_scoreboard(scores, target)`: return `(None, -1)` if `scores` is empty; otherwise return `(highest_score, first_index_of_target)` where `first_index_of_target` is `-1` if `target` is absent.",
    constraints: [
      "Handle empty list `[]` -> `(None, -1)`",
      "Find `highest` manually starting from `scores[0]`",
      "Find the first index of `target` (or `-1` if not found) and return `(highest, target_idx)`",
    ],
    examples: [
      {
        input: "scores = [15, 42, 30, 42], target = 30",
        output: "(42, 2)",
        explanation: "Highest score is 42 and 30 first appears at index 2.",
      },
    ],
    complexities: { time: "O(n)", space: "O(1)" },
    initial_code: `def audit_scoreboard(scores, target):
    pass`,
    expected_output: "(42, 2)",
    hidden_tests: `import json
def __run_tests__():
    results = []
    cases = [(([15, 42, 30, 42], 30), (42, 2)), (([-5, -2, -9], -2), (-2, 1)), (([10, 20], 99), (20, -1)), (([], 5), (None, -1))]
    for idx, ((s, t), exp) in enumerate(cases, 1):
        actual = audit_scoreboard(s[:], t)
        results.append({"id": idx, "input": f"scores={s}, target={t}", "expected": str(exp), "actual": str(actual), "passed": actual == exp})
    return json.dumps({"is_test_suite": True, "all_passed": all(r["passed"] for r in results), "results": results})
__run_tests__()`,
    visual_type: "memory",
    visual_data: [
      { label: "highest", value: "15 -> 42", address: "max scan" },
      { label: "target=30", value: "found at index 2 -> (42, 2)", address: "linear" },
    ],
    hints: [
      "Return `(None, -1)` if `not scores`.",
      "Initialize `highest = scores[0]` and `pos = -1`, then loop `for i in range(len(scores)):` updating both.",
    ],
  },
  {
    id: "alg-recap-ch2-intro",
    title: "Chapter II Algo Recap: Binary Lookup & Recursive Sum",
    track: "algorithms",
    category: "🏆 CHAPTER II RECAP",
    difficulty: "Medium",
    tree_row: 1002,
    lesson_order: 102,
    is_free: false,
    is_recap: true,
    recap_chapter: 2,
    recap_topics: [
      "Nested Loops",
      "Big-O Intuition",
      "Binary Search",
      "Basic Recursion",
    ],
    description:
      "Use Binary Search on a sorted list to locate a level index, then compute the recursive bonus sum 1..level.",
    content:
      "Combine Chapter II's two signature tools—**Binary Search** (`O(log n)`) and **Basic Recursion**!\n1. Locate `target` in sorted `levels` using binary search (`low`, `mid`, `high`). If missing, return `(-1, 0)`.\n2. Compute the recursive bonus `1 + 2 + ... + (idx + 1)` using a helper recursive function or base-case call.\n\n```python\n# Sibling example: recursive triangular count\ndef tri_sum(k):\n    if k <= 0:\n        return 0\n    return k + tri_sum(k - 1)\n```",
    assignment:
      "Complete `find_level_bonus(sorted_levels, target)`: binary search for `target` in `sorted_levels`. If not found, return `(-1, 0)`. If found at index `idx`, return `(idx, bonus)` where `bonus` is `1 + 2 + ... + (idx + 1)`.",
    constraints: [
      "Find `target` in `sorted_levels` using binary search (`O(log n)`)",
      "Return `(-1, 0)` when `target` is absent",
      "Compute `bonus = 1 + 2 + ... + (idx + 1)` and return `(idx, bonus)`",
    ],
    examples: [
      {
        input: "sorted_levels = [10, 20, 30, 40], target = 30",
        output: "(2, 6)",
        explanation: "30 is at index 2, and 1 + 2 + 3 = 6.",
      },
    ],
    complexities: { time: "O(log n + idx)", space: "O(idx)" },
    initial_code: `def find_level_bonus(sorted_levels, target):
    pass`,
    expected_output: "(2, 6)",
    hidden_tests: `import json
def __run_tests__():
    results = []
    cases = [(([10, 20, 30, 40], 30), (2, 6)), (([10, 20, 30, 40], 10), (0, 1)), (([10, 20, 30], 25), (-1, 0)), (([], 10), (-1, 0))]
    for idx, ((arr, t), exp) in enumerate(cases, 1):
        actual = find_level_bonus(arr[:], t)
        results.append({"id": idx, "input": f"levels={arr}, target={t}", "expected": str(exp), "actual": str(actual), "passed": actual == exp})
    return json.dumps({"is_test_suite": True, "all_passed": all(r["passed"] for r in results), "results": results})
__run_tests__()`,
    visual_type: "memory",
    visual_data: [
      { label: "Binary Search", value: "target=30 -> idx=2", address: "O(log n)" },
      { label: "Recursive Sum(3)", value: "3 + 2 + 1 + 0 = 6 -> (2, 6)", address: "recursion" },
    ],
    hints: [
      "Define a small inner recursive helper `def rec_sum(k): return 0 if k <= 0 else k + rec_sum(k - 1)`.",
      "Run binary search (`while low <= high:`) and on match return `(mid, rec_sum(mid + 1))`.",
    ],
  },

  // =========================================================================
  // SQL DATABASES — BEGINNER CHAPTER RECAPS I & II
  // =========================================================================
  {
    id: "sql-recap-ch1-intro",
    title: "Chapter I SQL Recap: Active Guild Roster",
    track: "sql_databases",
    category: "🏆 CHAPTER I RECAP",
    difficulty: "Easy",
    tree_row: 1001,
    lesson_order: 101,
    is_free: false,
    is_recap: true,
    recap_chapter: 1,
    recap_topics: ["Tables & PK", "Specific Columns", "WHERE (=, >)", "AND / OR"],
    description:
      "Combine Chapter I SQL fundamentals: pick specific columns and filter active high-level members with WHERE and AND.",
    content:
      "Pull together everything from Chapter I in one clean query:\n- Select only `name` and `xp` (not `*`).\n- Filter with `WHERE active = 1 AND xp > 100`.\n\n```sql\n-- Sibling example: active verified sellers with sales > 50\nSELECT shop_name, sales\nFROM sellers\nWHERE verified = 1 AND sales > 50;\n```",
    assignment:
      "Query `guild_members(id, name, xp, active)` to return `name` and `xp` for rows where `active = 1` AND `xp > 100`.",
    constraints: [
      "Return columns `name, xp` in exact order",
      "Filter with `WHERE active = 1 AND xp > 100`",
    ],
    examples: [
      {
        input: "(1,'Aria',180,1), (2,'Kai',100,1), (3,'Zed',250,0)",
        output: "[['Aria', 180]]",
        explanation: "Kai has xp = 100 (not > 100) and Zed is inactive; only Aria matches.",
      },
    ],
    complexities: { time: "O(n)", space: "O(k)" },
    initial_code: "-- Chapter I SQL Recap: return name, xp where active = 1 AND xp > 100\n",
    expected_output: "[['Aria', 180]]",
    hidden_tests: buildSqlHarness([
      {
        label: "filters active members strictly above 100 xp",
        seedSql: `CREATE TABLE guild_members (id INTEGER PRIMARY KEY, name TEXT, xp INTEGER, active INTEGER);
INSERT INTO guild_members VALUES
  (1, 'Aria', 180, 1),
  (2, 'Kai', 100, 1),
  (3, 'Zed', 250, 0),
  (4, 'Nova', 320, 1);`,
        expected: [
          ["Aria", 180],
          ["Nova", 320],
        ],
      },
      {
        label: "no matching members returns empty",
        seedSql: `CREATE TABLE guild_members (id INTEGER PRIMARY KEY, name TEXT, xp INTEGER, active INTEGER);
INSERT INTO guild_members VALUES (1, 'Sleepy', 500, 0);`,
        expected: [],
      },
      {
        label: "single match",
        seedSql: `CREATE TABLE guild_members (id INTEGER PRIMARY KEY, name TEXT, xp INTEGER, active INTEGER);
INSERT INTO guild_members VALUES (1, 'Solo', 101, 1);`,
        expected: [["Solo", 101]],
      },
    ]),
    visual_type: "sql_schema",
    visual_data: {
      tables: [
        {
          name: "guild_members",
          columns: [
            { name: "id", type: "INTEGER", key: "PK" },
            { name: "name", type: "TEXT" },
            { name: "xp", type: "INTEGER" },
            { name: "active", type: "INTEGER" },
          ],
          sampleRows: [
            [1, "Aria", 180, 1],
            [2, "Kai", 100, 1],
            [3, "Zed", 250, 0],
            [4, "Nova", 320, 1],
          ],
        },
      ],
      seedSql: `CREATE TABLE guild_members (id INTEGER PRIMARY KEY, name TEXT, xp INTEGER, active INTEGER);
INSERT INTO guild_members VALUES (1, 'Aria', 180, 1), (2, 'Kai', 100, 1), (3, 'Zed', 250, 0), (4, 'Nova', 320, 1);`,
    },
    hints: [
      "Write `SELECT name, xp FROM guild_members`.",
      "Add `WHERE active = 1 AND xp > 100;`.",
    ],
  },
  {
    id: "sql-recap-ch2-intro",
    title: "Chapter II SQL Recap: Top 2 Sales Categories",
    track: "sql_databases",
    category: "🏆 CHAPTER II RECAP",
    difficulty: "Medium",
    tree_row: 1002,
    lesson_order: 102,
    is_free: false,
    is_recap: true,
    recap_chapter: 2,
    recap_topics: ["ORDER BY", "LIMIT", "SUM()", "GROUP BY"],
    description:
      "Group sales by category, sum total revenue per category, sort highest-first, and return only the top 2 categories.",
    content:
      "Unite Chapter II's `GROUP BY`, `SUM()`, `ORDER BY DESC`, and `LIMIT` into a classic business top-category report!\n\n```sql\n-- Sibling example: top 2 regions by total signups\nSELECT region, SUM(signups) AS total_signups\nFROM daily_metrics\nGROUP BY region\nORDER BY total_signups DESC, region ASC\nLIMIT 2;\n```",
    assignment:
      "Query `sales(id, category, amount)` to return `category` and `SUM(amount) AS total_sales`, grouped by `category`, ordered by `total_sales DESC, category ASC`, capped to `LIMIT 2`.",
    constraints: [
      "Select `category, SUM(amount) AS total_sales` from `sales`",
      "Group by `category`, sort `ORDER BY total_sales DESC, category ASC`, and add `LIMIT 2`",
    ],
    examples: [
      {
        input: "('Books',40), ('Games',90), ('Books',30), ('Music',20)",
        output: "[['Games', 90], ['Books', 70]]",
        explanation: "Games (90) and Books (70) beat Music (20), and LIMIT 2 keeps the top 2.",
      },
    ],
    complexities: { time: "O(n log k)", space: "O(k)" },
    initial_code: "-- Chapter II SQL Recap: top 2 categories by SUM(amount)\n",
    expected_output: "[['Games', 90], ['Books', 70]]",
    hidden_tests: buildSqlHarness([
      {
        label: "top 2 categories by summed revenue",
        seedSql: `CREATE TABLE sales (id INTEGER PRIMARY KEY, category TEXT, amount INTEGER);
INSERT INTO sales VALUES
  (1, 'Books', 40),
  (2, 'Games', 90),
  (3, 'Books', 30),
  (4, 'Music', 20);`,
        expected: [
          ["Games", 90],
          ["Books", 70],
        ],
      },
      {
        label: "tie broken alphabetically by category ASC",
        seedSql: `CREATE TABLE sales (id INTEGER PRIMARY KEY, category TEXT, amount INTEGER);
INSERT INTO sales VALUES
  (1, 'Toys', 50),
  (2, 'Art', 50),
  (3, 'Food', 10);`,
        expected: [
          ["Art", 50],
          ["Toys", 50],
        ],
      },
      {
        label: "single category returns 1 row cleanly",
        seedSql: `CREATE TABLE sales (id INTEGER PRIMARY KEY, category TEXT, amount INTEGER);
INSERT INTO sales VALUES (1, 'Tools', 15), (2, 'Tools', 25);`,
        expected: [["Tools", 40]],
      },
    ]),
    visual_type: "sql_schema",
    visual_data: {
      tables: [
        {
          name: "sales",
          columns: [
            { name: "id", type: "INTEGER", key: "PK" },
            { name: "category", type: "TEXT" },
            { name: "amount", type: "INTEGER" },
          ],
          sampleRows: [
            [1, "Books", 40],
            [2, "Games", 90],
            [3, "Books", 30],
            [4, "Music", 20],
          ],
        },
      ],
      seedSql: `CREATE TABLE sales (id INTEGER PRIMARY KEY, category TEXT, amount INTEGER);
INSERT INTO sales VALUES (1, 'Books', 40), (2, 'Games', 90), (3, 'Books', 30), (4, 'Music', 20);`,
    },
    hints: [
      "Use `SELECT category, SUM(amount) AS total_sales FROM sales GROUP BY category`.",
      "Finish with `ORDER BY total_sales DESC, category ASC LIMIT 2;`.",
    ],
  },

  // =========================================================================
  // BACKEND APIS — BEGINNER CHAPTER RECAPS I & II
  // =========================================================================
  {
    id: "api-recap-ch1-intro",
    title: "Chapter I API Recap: Simple HTTP JSON Responder",
    track: "backend_apis",
    category: "🏆 CHAPTER I RECAP",
    difficulty: "Easy",
    tree_row: 1001,
    lesson_order: 101,
    is_free: false,
    is_recap: true,
    recap_chapter: 1,
    recap_topics: [
      "Client/Server",
      "HTTP Methods",
      "Status Codes",
      "JSON Basics",
    ],
    description:
      "Combine Chapter I API fundamentals: inspect method & path, pick status 200/404/405, and return a JSON string body.",
    content:
      "Bring client/server routing, HTTP methods, status codes, and `json.dumps()` together in one tiny server function:\n- Unknown path → `404`\n- Wrong method → `405`\n- `GET /status` → `200` with JSON body `{\"service\": \"devy\", \"ok\": true}`.\n\n```python\nimport json\n\n# Sibling example: return (status, json_text) for /info\ndef info_handler(method, path):\n    if path != \"/info\":\n        return (404, json.dumps({\"error\": \"not found\"}))\n    return (200, json.dumps({\"app\": \"demo\"}))\n```",
    assignment:
      'Complete `respond_status_api(method, path)`: return `(404, json.dumps({"error": "not found"}))` if `path != "/status"`, `(405, json.dumps({"error": "method not allowed"}))` if `method.upper() != "GET"`, and `(200, json.dumps({"service": "devy", "ok": True}))` otherwise.',
    constraints: [
      "Return a `(status_code, json_string)` tuple",
      "Check `path != '/status'` (404) before `method.upper() != 'GET'` (405)",
      "Serialize every response body using `json.dumps(...)`",
    ],
    examples: [
      {
        input: 'method="GET", path="/status"',
        output: '(200, \'{"service": "devy", "ok": true}\')',
        explanation: "GET /status succeeds with 200 and JSON text.",
      },
    ],
    complexities: { time: "O(1)", space: "O(1)" },
    initial_code: `def respond_status_api(method, path):
    pass`,
    expected_output: '(200, \'{"service": "devy", "ok": true}\')',
    hidden_tests: `import json
results = []
try:
    def _check(res, exp_code, exp_obj):
        if not (isinstance(res, tuple) and len(res) == 2 and isinstance(res[1], str)):
            return False
        try:
            return res[0] == exp_code and json.loads(res[1]) == exp_obj
        except Exception:
            return False
    r1 = respond_status_api("GET", "/status")
    results.append({"id": 1, "input": "GET /status -> 200 JSON", "expected": "(200, {'service': 'devy', 'ok': True})", "actual": str(r1), "passed": _check(r1, 200, {"service": "devy", "ok": True})})
    r2 = respond_status_api("POST", "/status")
    results.append({"id": 2, "input": "POST /status -> 405", "expected": "(405, {'error': 'method not allowed'})", "actual": str(r2), "passed": _check(r2, 405, {"error": "method not allowed"})})
    r3 = respond_status_api("GET", "/nope")
    results.append({"id": 3, "input": "GET /nope -> 404", "expected": "(404, {'error': 'not found'})", "actual": str(r3), "passed": _check(r3, 404, {"error": "not found"})})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
    visual_type: "http_inspector",
    visual_data: {
      method: "GET",
      path: "/status",
      headers: { Accept: "application/json" },
      body: "(no body)",
      status: 200,
      response: '{ "service": "devy", "ok": true }',
      securityNote: "Chapter I Capstone: Path -> Method -> Status Code -> JSON Body.",
    },
    hints: [
      "`import json` and check `if path != '/status':` first, then `if method.upper() != 'GET':`.",
      'Return `(200, json.dumps({"service": "devy", "ok": True}))`.',
    ],
  },
  {
    id: "api-recap-ch2-intro",
    title: "Chapter II API Recap: Starter Notes Endpoint",
    track: "backend_apis",
    category: "🏆 CHAPTER II RECAP",
    difficulty: "Medium",
    tree_row: 1002,
    lesson_order: 102,
    is_free: false,
    is_recap: true,
    recap_chapter: 2,
    recap_topics: [
      "GET Endpoints",
      "Path Params",
      "POST Bodies",
      "Basic 400 Validation",
    ],
    description:
      "Handle both GET /notes/<id> and POST /notes with basic 400 validation in one mini REST endpoint.",
    content:
      "Unite Chapter II into your first real multi-method REST endpoint backed by a `notes` dict:\n- **`GET /notes/<id>`:** return `200` with the note if found, else `404`.\n- **`POST /notes`:** strip `body.get('title', '')`; reject empty with `400`, else save under `str(len(notes) + 1)` and return `201`!\n\n```python\n# Sibling example: tiny in-memory lookup + create\ndef handle_items(method, path, store, body=None):\n    if method == \"GET\" and path.startswith(\"/items/\"):\n        item_id = path.split(\"/\")[-1]\n        if item_id in store:\n            return {\"status\": 200, \"body\": store[item_id]}\n        return {\"status\": 404, \"error\": \"not found\"}\n```",
    assignment:
      'Complete `notes_api(method, path, store, body=None)`: for `GET /notes/<id>`, return `{"status": 200, "body": store[note_id]}` or `{"status": 404, "error": "not found"}`. For `POST /notes`, validate trimmed `title` (`400` `"title is required"` if blank), save `note = {"id": str(len(store) + 1), "title": title}` in `store`, and return `{"status": 201, "body": note}`. Other routes return `404`.',
    constraints: [
      'Support `GET /notes/<id>` -> `200` if present in `store`, else `404`',
      'Support `POST /notes` -> validate trimmed `title`, return `400` if blank, else save & return `201`',
      "Return `404` for unrecognized paths",
    ],
    examples: [
      {
        input: 'method = "POST", path = "/notes", store = {}, body = {"title": " Ship "}',
        output: "{'status': 201, 'body': {'id': '1', 'title': 'Ship'}}",
        explanation: "Trims title, stores under '1', and replies 201 Created.",
      },
    ],
    complexities: { time: "O(1)", space: "O(1)" },
    initial_code: `def notes_api(method, path, store, body=None):
    pass`,
    expected_output: "{'status': 201, 'body': {'id': '1', 'title': 'Ship'}}",
    hidden_tests: `import json
results = []
try:
    store = {}
    r1 = notes_api("POST", "/notes", store, {"title": " Ship "})
    results.append({"id": 1, "input": "POST /notes creates id '1'", "expected": "{'status': 201, 'body': {'id': '1', 'title': 'Ship'}}", "actual": str(r1), "passed": r1 == {"status": 201, "body": {"id": "1", "title": "Ship"}}})
    r2 = notes_api("GET", "/notes/1", store)
    results.append({"id": 2, "input": "GET /notes/1 reads saved note", "expected": "{'status': 200, 'body': {'id': '1', 'title': 'Ship'}}", "actual": str(r2), "passed": r2 == {"status": 200, "body": {"id": "1", "title": "Ship"}}})
    r3 = notes_api("POST", "/notes", store, {"title": "   "})
    results.append({"id": 3, "input": "POST blank title -> 400", "expected": "{'status': 400, 'error': 'title is required'}", "actual": str(r3), "passed": r3 == {"status": 400, "error": "title is required"}})
    r4 = notes_api("GET", "/notes/99", store)
    results.append({"id": 4, "input": "GET missing note -> 404", "expected": "{'status': 404, 'error': 'not found'}", "actual": str(r4), "passed": r4 == {"status": 404, "error": "not found"}})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
    visual_type: "http_inspector",
    visual_data: {
      method: "POST",
      path: "/notes",
      headers: { "Content-Type": "application/json" },
      body: '{ "title": "Ship" }',
      status: 201,
      response: '{ "id": "1", "title": "Ship" }',
      securityNote: "Chapter II Capstone: GET by path ID + POST with trimmed validation.",
    },
    hints: [
      'Normalize `m = method.upper()` and split `parts = path.strip("/").split("/")`.',
      'For `m == "GET" and len(parts) == 2 and parts[0] == "notes"`, look up `parts[1]` in `store`; for `m == "POST" and parts == ["notes"]`, validate `title = str((body or {}).get("title", "")).strip()`.',
    ],
  },

  // =========================================================================
  // SYSTEM DESIGN — BEGINNER CHAPTER RECAPS I & II
  // =========================================================================
  {
    id: "sys-recap-ch1-intro",
    title: "Chapter I Systems Recap: Launch Day Capacity Planner",
    track: "system_design",
    category: "🏆 CHAPTER I RECAP",
    difficulty: "Easy",
    tree_row: 1001,
    lesson_order: 101,
    is_free: false,
    is_recap: true,
    recap_chapter: 1,
    recap_topics: [
      "DNS & URLs",
      "Single Server",
      "Horizontal Scaling",
      "DB Bottlenecks",
    ],
    description:
      "Plan a real app launch: check DNS registration, compute how many app servers are needed, and flag whether the database will bottleneck.",
    content:
      "Unite Chapter I's four fundamentals into one launch-readiness check:\n1. Verify `domain` exists in `dns_table` (if not, return `{\"ok\": False, \"reason\": \"DNS_NOT_FOUND\"}`).\n2. Compute `needed_servers = (target_rps + rps_per_server - 1) // rps_per_server`.\n3. Flag `db_bottleneck = db_max_rps < target_rps`.\n\n```python\n# Sibling example: quick warehouse readiness check\ndef warehouse_check(target_orders, per_crew, dock_max):\n    crews = (target_orders + per_crew - 1) // per_crew\n    return {\"crews\": crews, \"dock_bottleneck\": dock_max < target_orders}\n```",
    assignment:
      'Complete `plan_launch(domain, dns_table, target_rps, rps_per_server, db_max_rps)`: if `domain` is not in `dns_table`, return `{"ok": False, "reason": "DNS_NOT_FOUND"}`. Otherwise return `{"ok": True, "ip": dns_table[domain], "servers": needed_servers, "db_bottleneck": db_max_rps < target_rps}`.',
    constraints: [
      'Guard missing DNS first -> `{"ok": False, "reason": "DNS_NOT_FOUND"}`',
      "Round `servers` UP using ceiling integer division (0 if `target_rps <= 0`)",
      "Set `db_bottleneck` to `db_max_rps < target_rps`",
    ],
    examples: [
      {
        input: 'domain="app.io", dns={"app.io":"10.0.0.1"}, target=250, per_srv=100, db=200',
        output: "{'ok': True, 'ip': '10.0.0.1', 'servers': 3, 'db_bottleneck': True}",
        explanation: "Needs 3 app servers for 250 RPS, and DB (200) < 250 so db_bottleneck is True.",
      },
    ],
    complexities: { time: "O(1)", space: "O(1)" },
    initial_code: `def plan_launch(domain, dns_table, target_rps, rps_per_server, db_max_rps):
    pass`,
    expected_output: "{'ok': True, 'ip': '10.0.0.1', 'servers': 3, 'db_bottleneck': True}",
    hidden_tests: `import json
def __run_tests__():
    results = []
    dns = {"app.io": "10.0.0.1"}
    r1 = plan_launch("app.io", dns, 250, 100, 200)
    exp1 = {"ok": True, "ip": "10.0.0.1", "servers": 3, "db_bottleneck": True}
    results.append({"id": 1, "input": "DNS hit + DB bottleneck", "expected": str(exp1), "actual": str(r1), "passed": r1 == exp1})
    r2 = plan_launch("app.io", dns, 200, 100, 500)
    exp2 = {"ok": True, "ip": "10.0.0.1", "servers": 2, "db_bottleneck": False}
    results.append({"id": 2, "input": "DNS hit + healthy DB", "expected": str(exp2), "actual": str(r2), "passed": r2 == exp2})
    r3 = plan_launch("missing.io", dns, 100, 100, 500)
    exp3 = {"ok": False, "reason": "DNS_NOT_FOUND"}
    results.append({"id": 3, "input": "DNS miss", "expected": str(exp3), "actual": str(r3), "passed": r3 == exp3})
    return json.dumps({"is_test_suite": True, "all_passed": all(r["passed"] for r in results), "results": results})
__run_tests__()`,
    visual_type: "memory",
    visual_data: [
      { label: "1. DNS", value: "app.io -> 10.0.0.1", address: "resolve" },
      { label: "2. Horizontal", value: "ceil(250/100) = 3 servers", address: "scale out" },
      { label: "3. DB Check", value: "200 < 250 -> bottleneck True", address: "limit" },
    ],
    hints: [
      'Check `if domain not in dns_table: return {"ok": False, "reason": "DNS_NOT_FOUND"}`.',
      "Compute `servers = 0 if target_rps <= 0 else (target_rps + rps_per_server - 1) // rps_per_server`.",
    ],
  },
  {
    id: "sys-recap-ch2-intro",
    title: "Chapter II Systems Recap: Starter Scalable App",
    track: "system_design",
    category: "🏆 CHAPTER II RECAP",
    difficulty: "Medium",
    tree_row: 1002,
    lesson_order: 102,
    is_free: false,
    is_recap: true,
    recap_chapter: 2,
    recap_topics: [
      "Rate Limit",
      "Load Balancer",
      "Cache Hit/Miss",
      "Message Queue",
    ],
    description:
      "Connect all four Chapter II building blocks: check rate limit, pick a server via load balancer, serve from cache or DB, and enqueue an analytics event.",
    content:
      "Trace one complete scalable request through all four Chapter II components in order:\n1. **Rate Limit:** if `counts.get(user_id, 0) >= limit`, return `{\"status\": 429}`.\n2. **Load Balancer:** pick `server = servers[req_num % len(servers)]`.\n3. **Cache / DB:** check `cache` first (`HIT`), else load from `db` (`MISS`) and populate `cache`.\n4. **Queue:** append `(user_id, key)` to `analytics_queue` so tracking runs asynchronously!\n\n```python\n# Sibling example: rate-checked cached read with async log\ndef serve_mini(counts, uid, cap, cache, db, k, q):\n    if counts.get(uid, 0) >= cap:\n        return {\"status\": 429}\n    counts[uid] = counts.get(uid, 0) + 1\n    q.append(k)\n    return {\"status\": 200, \"value\": cache.get(k, db.get(k))}\n```",
    assignment:
      'Complete `handle_scalable_read(counts, user_id, limit, servers, req_num, cache, db, key, queue)`: block with `{"status": 429}` if `counts.get(user_id, 0) >= limit`. Otherwise increment `counts[user_id]`, pick `server = servers[req_num % len(servers)]`, resolve `(source, value)` via cache-aside (`"HIT"` or `"MISS"`), append `(user_id, key)` to `queue`, and return `{"status": 200, "server": server, "source": source, "value": value}`.',
    constraints: [
      'Return `{"status": 429}` without mutating `queue` or `cache` when rate-limited',
      "Pick `server = servers[req_num % len(servers)]`",
      'Set `source = "HIT"` if `key in cache`, else `"MISS"` (saving `cache[key] = value` if not `None`) and append `(user_id, key)` to `queue`',
    ],
    examples: [
      {
        input: 'counts = {}, user_id = "u1", limit = 2, servers = ["w1", "w2"], req_num = 1, cache = {}, db = {"p1": "Hi"}, key = "p1", queue = []',
        output: "{'status': 200, 'server': 'w2', 'source': 'MISS', 'value': 'Hi'}",
        explanation: "Allowed, routed to w2, missed cache -> populated from DB, queued ('u1', 'p1').",
      },
    ],
    complexities: { time: "O(1)", space: "O(1)" },
    initial_code: `def handle_scalable_read(counts, user_id, limit, servers, req_num, cache, db, key, queue):
    pass`,
    expected_output: "{'status': 200, 'server': 'w2', 'source': 'MISS', 'value': 'Hi'}",
    hidden_tests: `import json
def __run_tests__():
    results = []
    counts, cache, db, q = {}, {}, {"p1": "Hi"}, []
    r1 = handle_scalable_read(counts, "u1", 2, ["w1", "w2"], 1, cache, db, "p1", q)
    exp1 = {"status": 200, "server": "w2", "source": "MISS", "value": "Hi"}
    results.append({"id": 1, "input": "1st read -> MISS, populates cache & queue", "expected": str(exp1), "actual": str(r1), "passed": r1 == exp1 and cache.get("p1") == "Hi" and q == [("u1", "p1")]})
    r2 = handle_scalable_read(counts, "u1", 2, ["w1", "w2"], 2, cache, db, "p1", q)
    exp2 = {"status": 200, "server": "w1", "source": "HIT", "value": "Hi"}
    results.append({"id": 2, "input": "2nd read -> HIT on w1", "expected": str(exp2), "actual": str(r2), "passed": r2 == exp2 and len(q) == 2})
    r3 = handle_scalable_read(counts, "u1", 2, ["w1", "w2"], 3, cache, db, "p1", q)
    results.append({"id": 3, "input": "3rd read -> 429 rate limited", "expected": "{'status': 429}", "actual": str(r3), "passed": r3 == {"status": 429} and len(q) == 2})
    return json.dumps({"is_test_suite": True, "all_passed": all(r["passed"] for r in results), "results": results})
__run_tests__()`,
    visual_type: "hashmap",
    visual_data: [
      { label: "1. Rate Limit", value: "counts['u1'] < 2 -> allow", address: "guard" },
      { label: "2. Load Balancer", value: "req 1 % 2 -> w2", address: "route" },
      { label: "3. Cache + Queue", value: "MISS->cache + enqueue('u1','p1')", address: "async" },
    ],
    hints: [
      'Check `if counts.get(user_id, 0) >= limit: return {"status": 429}` first.',
      "Increment `counts[user_id]`, pick `server`, resolve `source`/`value` from `cache`/`db`, `queue.append((user_id, key))`, and return the 200 dict.",
    ],
  },
];

export const BEGINNER_RECAP_ENRICHMENTS: EnrichedLessonData[] = [
  {
    matchTrack: "python_basics",
    matchOrder: 101,
    matchKeywords: ["chapter i recap", "receipt printer"],
    realWorldUse:
      "Stores, kiosks, and scripts assemble receipts and status summaries from text labels and calculated totals.",
    analogyTitle: "Four Chapter I Blocks Working Together",
    analogyText:
      "Save values in clear variables, glue the text header with `+`, multiply the numbers with `*`, and print each line cleanly.",
    cheatSheet: `buyer = "Kai"
qty = 2
unit = 6
line = "Order for " + buyer
amount = qty * unit
print(line)
print(amount)`,
    commonPitfall: {
      title: "Trying to print header + total without str()",
      wrongCode: "print(header + total)  # TypeError!",
      rightCode: "print(header)\nprint(total)",
      explanation:
        "Print `header` on line 1 and `total` on line 2 using two separate `print()` calls.",
    },
    solutionCode: `customer = "Aria"
cups = 4
price = 3
header = "Order for " + customer
total = cups * price
print(header)
print(total)`,
    proInsights: {
      timeComplexity: "O(1)",
      spaceComplexity: "O(1)",
      tradeoff:
        "Keeping intermediate results in named variables (`header`, `total`) makes scripts easy to read and debug.",
    },
    quiz: {
      question: 'Why does `"Order for " + customer` include a space after `for`?',
      options: [
        "So it prints `Order for Aria` instead of `Order forAria`",
        "Python requires spaces before every `+` inside quotes",
        "To convert `customer` to an integer",
      ],
      correctIndex: 0,
      explanation:
        "String concatenation joins text directly with zero automatic spacing.",
    },
  },
  {
    matchTrack: "python_basics",
    matchOrder: 102,
    matchKeywords: ["chapter ii recap", "ticket gate"],
    realWorldUse:
      "Ticket pricing, age verification, and shipping tiers all convert input to a number and route through `if / elif / else`.",
    analogyTitle: "Checking Age Bands in Ascending Order",
    analogyText:
      "Checking `< 12` first catches kids, `< 18` next catches teens (12–17), and `else:` catches every adult 18+!",
    cheatSheet: `lvl = int(input())
if lvl < 5:
    print("Starter")
elif lvl < 15:
    print("Mid")
else:
    print("Veteran")`,
    commonPitfall: {
      title: "Forgetting `int(...)` around `input()` before comparing `< 12`",
      wrongCode: "age = input()\nif age < 12:  # TypeError comparing str and int!",
      rightCode: "age = int(input())\nif age < 12:",
      explanation:
        "Always convert numeric input with `int(input())` before comparing against numbers.",
    },
    solutionCode: `age = int(input())
if age < 12:
    print("Kid")
elif age < 18:
    print("Teen")
else:
    print("Adult")`,
    proInsights: {
      timeComplexity: "O(1)",
      spaceComplexity: "O(1)",
      tradeoff:
        "Ordering thresholds strictly ascending (`< 12`, then `< 18`, then `else`) eliminates overlapping range bugs.",
    },
    quiz: {
      question: "When `age` is `12`, which branch prints in `if age < 12: ... elif age < 18: ... else:`?",
      options: ["Kid", "Teen", "Adult"],
      correctIndex: 1,
      explanation:
        "`12 < 12` is `False`, so Python checks `elif 12 < 18` (`True`) and prints `Teen`.",
    },
  },
  {
    matchTrack: "python_basics",
    matchOrder: 103,
    matchKeywords: ["chapter iii recap", "backpack", "inventory tally"],
    realWorldUse:
      "Shopping carts store item names in a list and look up each item's price in a catalog dictionary inside a loop.",
    analogyTitle: "Shopping List + Price Tag Dictionary",
    analogyText:
      "The **list** (`pack`) tracks what you carry, the **dictionary** (`prices`) holds each item's cost, and the **`for` loop** rings them up one by one!",
    cheatSheet: `catalog = {"Tea": 3, "Cake": 5}
cart = ["Tea"]
cart.append(input())
bill = 0
for x in cart:
    bill = bill + catalog[x]
print(bill)`,
    commonPitfall: {
      title: "Looking up `pack[item]` instead of `prices[item]`",
      wrongCode: "total = total + pack[item]  # TypeError: list indices must be integers!",
      rightCode: "total = total + prices[item]",
      explanation:
        "`prices` is the dictionary that maps item names to numbers; `pack` is the list of item names.",
    },
    solutionCode: `prices = {"Map": 10, "Potion": 25, "Key": 15}
pack = ["Map"]
loot = input()
pack.append(loot)
total = 0
for item in pack:
    total = total + prices[item]
print(total)`,
    proInsights: {
      timeComplexity: "O(n)",
      spaceComplexity: "O(n)",
      tradeoff:
        "Pairing a list of selected items with an O(1) dictionary price table is one of the most common patterns in real Python scripts.",
    },
    quiz: {
      question: "Why use BOTH a list (`pack`) and a dictionary (`prices`) here?",
      options: [
        "The list stores the ordered items you picked up (allowing duplicates), while the dictionary stores each item's price by name",
        "Lists cannot store strings in Python",
        "Dictionaries cannot store integers",
      ],
      correctIndex: 0,
      explanation:
        "Lists hold ordered collections (even duplicate items like two Maps), while dictionaries map each name to its value.",
    },
  },
  {
    matchTrack: "algorithms",
    matchOrder: 101,
    matchKeywords: ["chapter i algo recap", "audit_scoreboard"],
    realWorldUse:
      "Single-pass analytics compute multiple stats (max, min, target index) simultaneously without scanning twice.",
    analogyTitle: "Two Clipboards in One Walk",
    analogyText:
      "As you walk past each score once, clipboard 1 tracks the highest score seen so far, and clipboard 2 records the very first slot matching `target`.",
    cheatSheet: `def scan_pair(arr, wanted):
    if not arr:
        return (None, -1)
    top, idx = arr[0], -1
    for i in range(len(arr)):
        if arr[i] > top:
            top = arr[i]
        if idx == -1 and arr[i] == wanted:
            idx = i
    return (top, idx)`,
    commonPitfall: {
      title: "Overwriting `pos` on later duplicates instead of keeping the first match",
      wrongCode: "if scores[i] == target: pos = i  # Returns LAST index instead of FIRST!",
      rightCode: "if pos == -1 and scores[i] == target: pos = i",
      explanation:
        "Guarding with `pos == -1` locks in the very first matching index while still letting the loop finish finding `highest`.",
    },
    solutionCode: `def audit_scoreboard(scores, target):
    if not scores:
        return (None, -1)
    highest = scores[0]
    pos = -1
    for i in range(len(scores)):
        if scores[i] > highest:
            highest = scores[i]
        if pos == -1 and scores[i] == target:
            pos = i
    return (highest, pos)`,
    proInsights: {
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      tradeoff:
        "Combining two simple scans into one pass visits each element only once in O(1) extra memory.",
    },
    quiz: {
      question: "Why check `if pos == -1 and scores[i] == target:` instead of returning immediately on match?",
      options: [
        "Because we still need to finish scanning the rest of the list to be sure we found the true `highest` score",
        "Because `return` is forbidden inside `for` loops",
        "Because lists are always sorted",
      ],
      correctIndex: 0,
      explanation:
        "Returning early when finding `target` would stop before checking higher scores later in the list.",
    },
  },
  {
    matchTrack: "algorithms",
    matchOrder: 102,
    matchKeywords: ["chapter ii algo recap", "find_level_bonus"],
    realWorldUse:
      "Combining fast logarithmic lookup with clean recursive helpers appears throughout search engines and tree algorithms.",
    analogyTitle: "Find Fast First, Then Sum Recursively",
    analogyText:
      "Binary search finds the exact level index in `O(log n)` halving steps, then a tiny recursive helper adds `1..idx+1`.",
    cheatSheet: `def sum_to(k):
    if k <= 0:
        return 0
    return k + sum_to(k - 1)`,
    commonPitfall: {
      title: "Passing `mid` instead of `mid + 1` to the recursive bonus sum",
      wrongCode: "return (mid, rec_sum(mid))      # Gives 0 instead of 1 for index 0!",
      rightCode: "return (mid, rec_sum(mid + 1))  # Index 0 -> level 1 -> bonus 1",
      explanation:
        "Because indices are 0-based, index `mid` corresponds to `mid + 1` levels (`1 + ... + (mid + 1)`).",
    },
    solutionCode: `def find_level_bonus(sorted_levels, target):
    def rec_sum(k):
        if k <= 0:
            return 0
        return k + rec_sum(k - 1)

    low, high = 0, len(sorted_levels) - 1
    while low <= high:
        mid = (low + high) // 2
        if sorted_levels[mid] == target:
            return (mid, rec_sum(mid + 1))
        elif sorted_levels[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return (-1, 0)`,
    proInsights: {
      timeComplexity: "O(log n + idx)",
      spaceComplexity: "O(idx)",
      tradeoff:
        "Binary search stays O(log n) even on huge sorted tables; for very large `idx`, the closed-form formula `(k * (k + 1)) // 2` avoids deep recursion.",
    },
    quiz: {
      question: "If `target` is not in `sorted_levels`, what does `find_level_bonus` return?",
      options: ["(0, 0)", "(-1, 0)", "None"],
      correctIndex: 1,
      explanation:
        "When binary search finishes without finding `target`, it cleanly returns `(-1, 0)`.",
    },
  },
  {
    matchTrack: "sql_databases",
    matchOrder: 101,
    matchKeywords: ["chapter i sql recap", "guild_members"],
    realWorldUse:
      "Building filtered roster views that expose only safe public columns for active users above a threshold.",
    analogyTitle: "Pick the Columns, Filter with AND",
    analogyText:
      "`FROM guild_members` opens the table, `WHERE active = 1 AND xp > 100` filters out inactive and low-XP rows, and `SELECT name, xp` keeps only those two columns.",
    cheatSheet: `SELECT name, points
FROM players
WHERE active = 1 AND points > 50;`,
    commonPitfall: {
      title: "Using `xp >= 100` instead of strictly `xp > 100`",
      wrongCode: "WHERE active = 1 AND xp >= 100",
      rightCode: "WHERE active = 1 AND xp > 100",
      explanation:
        "Read inequalities carefully: strictly greater than 100 (`>`) excludes `100` itself.",
    },
    solutionCode: `SELECT name, xp
FROM guild_members
WHERE active = 1 AND xp > 100;`,
    proInsights: {
      timeComplexity: "O(n)",
      spaceComplexity: "O(k)",
      tradeoff:
        "Combining selective predicates in `WHERE` shrinks the result set right inside the database engine.",
    },
    quiz: {
      question: "In `WHERE active = 1 AND xp > 100`, does a member with `active = 1` and `xp = 100` appear?",
      options: ["Yes", "No, because `100 > 100` is False", "Only if ordered by xp"],
      correctIndex: 1,
      explanation:
        "Strict `>` requires `xp` to be at least `101`; `100` does not pass `xp > 100`.",
    },
  },
  {
    matchTrack: "sql_databases",
    matchOrder: 102,
    matchKeywords: ["chapter ii sql recap", "top 2 sales categories"],
    realWorldUse:
      "Executive dashboards highlight the top-performing product lines by grouping sales, summing revenue, and capping with `LIMIT`.",
    analogyTitle: "Bucket -> Sum -> Rank -> Top 2",
    analogyText:
      "`GROUP BY category` buckets rows, `SUM(amount)` totals each bucket, `ORDER BY total_sales DESC` ranks winners first, and `LIMIT 2` keeps only the top 2.",
    cheatSheet: `SELECT dept, SUM(spend) AS total_spend
FROM expenses
GROUP BY dept
ORDER BY total_spend DESC, dept ASC
LIMIT 2;`,
    commonPitfall: {
      title: "Forgetting tie-breaker `category ASC` in `ORDER BY`",
      wrongCode: "ORDER BY total_sales DESC LIMIT 2;",
      rightCode: "ORDER BY total_sales DESC, category ASC LIMIT 2;",
      explanation:
        "Adding a secondary alphabetical sort guarantees predictable ordering when two categories tie.",
    },
    solutionCode: `SELECT category, SUM(amount) AS total_sales
FROM sales
GROUP BY category
ORDER BY total_sales DESC, category ASC
LIMIT 2;`,
    proInsights: {
      timeComplexity: "O(n + k log k)",
      spaceComplexity: "O(k)",
      tradeoff:
        "Always follow SQL's clause order: `SELECT -> FROM -> WHERE -> GROUP BY -> ORDER BY -> LIMIT`.",
    },
    quiz: {
      question: "What is the correct clause order for a grouped top-N SQL query?",
      options: [
        "SELECT -> FROM -> GROUP BY -> ORDER BY -> LIMIT",
        "SELECT -> LIMIT -> FROM -> GROUP BY -> ORDER BY",
        "FROM -> SELECT -> ORDER BY -> GROUP BY -> LIMIT",
      ],
      correctIndex: 0,
      explanation:
        "SQL requires `SELECT`, `FROM`, `GROUP BY`, `ORDER BY`, and finally `LIMIT`.",
    },
  },
  {
    matchTrack: "backend_apis",
    matchOrder: 101,
    matchKeywords: ["chapter i api recap", "respond_status_api"],
    realWorldUse:
      "Every microservice exposes a `/status` or `/health` JSON endpoint for uptime monitors and load balancers.",
    analogyTitle: "Path Gate -> Method Gate -> JSON Reply",
    analogyText:
      "Check the path first (`404`), check the HTTP verb second (`405`), and serialize a clean JSON response string with `json.dumps()`.",
    cheatSheet: `import json
def ping_json(method, path):
    if path != "/ping":
        return (404, json.dumps({"error": "not found"}))
    if method.upper() != "GET":
        return (405, json.dumps({"error": "method not allowed"}))
    return (200, json.dumps({"ok": True}))`,
    commonPitfall: {
      title: "Returning a raw Python dict instead of a `json.dumps(...)` string",
      wrongCode: 'return (200, {"service": "devy", "ok": True})',
      rightCode: 'return (200, json.dumps({"service": "devy", "ok": True}))',
      explanation:
        "HTTP bodies travel as text—serialize dicts to JSON strings with `json.dumps()`.",
    },
    solutionCode: `import json

def respond_status_api(method, path):
    if path != "/status":
        return (404, json.dumps({"error": "not found"}))
    if method.upper() != "GET":
        return (405, json.dumps({"error": "method not allowed"}))
    return (200, json.dumps({"service": "devy", "ok": True}))`,
    proInsights: {
      timeComplexity: "O(1)",
      spaceComplexity: "O(1)",
      tradeoff:
        "Notice how JSON converts Python `True` into lowercase `true` automatically via `json.dumps`.",
    },
    quiz: {
      question: 'How does `json.dumps({"ok": True})` format Python\'s `True`?',
      options: ['"True"', "true (lowercase JSON boolean)", "1"],
      correctIndex: 1,
      explanation:
        "JSON booleans are always lowercase `true` and `false`; `json.dumps` handles the conversion automatically.",
    },
  },
  {
    matchTrack: "backend_apis",
    matchOrder: 102,
    matchKeywords: ["chapter ii api recap", "notes_api"],
    realWorldUse:
      "The exact GET-by-ID + POST-with-validation cycle powers every CRUD resource in REST backends.",
    analogyTitle: "One Mini REST Controller",
    analogyText:
      "`POST /notes` validates and saves a new note with a fresh server ID (`201`), while `GET /notes/<id>` fetches it back (`200`) or reports `404`.",
    cheatSheet: `def tasks_api(method, path, db, body=None):
    m = method.upper()
    parts = path.strip("/").split("/")
    if m == "GET" and len(parts) == 2 and parts[0] == "tasks":
        if parts[1] in db:
            return {"status": 200, "body": db[parts[1]]}
    return {"status": 404, "error": "not found"}`,
    commonPitfall: {
      title: "Forgetting to guard `body` being `None` on `POST`",
      wrongCode: 'title = body.get("title")  # AttributeError if body is None!',
      rightCode: 'title = str((body or {}).get("title", "")).strip()',
      explanation:
        "Using `(body or {})` prevents crashes when a client sends a `POST` with no body.",
    },
    solutionCode: `def notes_api(method, path, store, body=None):
    m = method.upper()
    parts = path.strip("/").split("/")
    if m == "GET" and len(parts) == 2 and parts[0] == "notes":
        note_id = parts[1]
        if note_id in store:
            return {"status": 200, "body": store[note_id]}
        return {"status": 404, "error": "not found"}
    if m == "POST" and parts == ["notes"]:
        title = str((body or {}).get("title", "")).strip()
        if not title:
            return {"status": 400, "error": "title is required"}
        note_id = str(len(store) + 1)
        note = {"id": note_id, "title": title}
        store[note_id] = note
        return {"status": 201, "body": note}
    return {"status": 404, "error": "not found"}`,
    proInsights: {
      timeComplexity: "O(1)",
      spaceComplexity: "O(1)",
      tradeoff:
        "Keeping read (`GET`) and validated write (`POST`) handlers cleanly separated sets the stage for Chapter III's router & middleware.",
    },
    quiz: {
      question: "When `POST /notes` receives `{'title': '   '}`, which status code should it return?",
      options: ["201 Created", "400 Bad Request", "404 Not Found"],
      correctIndex: 1,
      explanation:
        "Blank whitespace fails input validation, so the server rejects it with `400 Bad Request` without saving.",
    },
  },
  {
    matchTrack: "system_design",
    matchOrder: 101,
    matchKeywords: ["chapter i systems recap", "plan_launch"],
    realWorldUse:
      "Pre-launch readiness reviews verify DNS records, server fleet sizing, and database ceilings before marketing sends traffic.",
    analogyTitle: "Three-Point Launch Checklist",
    analogyText:
      "1. Can browsers find our IP in **DNS**? 2. How many **servers** cover peak RPS? 3. Will the **database** choke first?",
    cheatSheet: `def check_launch(domain, dns, rps, per_box, db_cap):
    if domain not in dns:
        return {"ok": False, "reason": "DNS_NOT_FOUND"}
    boxes = 0 if rps <= 0 else (rps + per_box - 1) // per_box
    return {"ok": True, "ip": dns[domain], "servers": boxes, "db_bottleneck": db_cap < rps}`,
    commonPitfall: {
      title: "Checking `db_max_rps <= target_rps` instead of strictly `<`",
      wrongCode: "db_bottleneck = db_max_rps <= target_rps  # Flags exact capacity match as bottleneck!",
      rightCode: "db_bottleneck = db_max_rps < target_rps",
      explanation:
        "A database with 200 RPS capacity can handle 200 RPS; it only bottlenecks when `db_max_rps < target_rps`.",
    },
    solutionCode: `def plan_launch(domain, dns_table, target_rps, rps_per_server, db_max_rps):
    if domain not in dns_table:
        return {"ok": False, "reason": "DNS_NOT_FOUND"}
    servers = 0 if target_rps <= 0 else (target_rps + rps_per_server - 1) // rps_per_server
    return {
        "ok": True,
        "ip": dns_table[domain],
        "servers": servers,
        "db_bottleneck": db_max_rps < target_rps,
    }`,
    proInsights: {
      timeComplexity: "O(1)",
      spaceComplexity: "O(1)",
      tradeoff:
        "Running quick back-of-the-envelope capacity math before launch catches database bottlenecks before users ever feel them.",
    },
    quiz: {
      question: "If DNS is missing a domain record, does adding more web servers fix the outage?",
      options: [
        "No—browsers cannot even discover the IP address to connect until DNS is configured",
        "Yes—more servers automatically fix DNS",
        "Only if the database has extra capacity",
      ],
      correctIndex: 0,
      explanation:
        "DNS is step 1 of opening a URL; without a valid DNS record, traffic never reaches your servers.",
    },
  },
  {
    matchTrack: "system_design",
    matchOrder: 102,
    matchKeywords: ["chapter ii systems recap", "handle_scalable_read"],
    realWorldUse:
      "Every high-scale web request passes through a rate limiter, load balancer, cache layer, and async analytics queue.",
    analogyTitle: "The Four-Stage Cloud Assembly Line",
    analogyText:
      "**Guard** (429 rate limit) → **Route** (load balancer) → **Fast Read** (cache-aside) → **Offload** (enqueue analytics).",
    cheatSheet: `if counts.get(uid, 0) >= limit:
    return {"status": 429}
counts[uid] = counts.get(uid, 0) + 1
server = servers[req_num % len(servers)]`,
    commonPitfall: {
      title: "Appending to `queue` even when the request was blocked with 429",
      wrongCode: 'queue.append((user_id, key))\nif counts.get(user_id, 0) >= limit: return {"status": 429}',
      rightCode: 'if counts.get(user_id, 0) >= limit: return {"status": 429}\n# Only enqueue allowed requests!',
      explanation:
        "Rate limiting must run at the very front gate so rejected traffic never wastes cache, DB, or queue resources.",
    },
    solutionCode: `def handle_scalable_read(counts, user_id, limit, servers, req_num, cache, db, key, queue):
    used = counts.get(user_id, 0)
    if used >= limit:
        return {"status": 429}
    counts[user_id] = used + 1
    server = servers[req_num % len(servers)]
    if key in cache:
        source, value = "HIT", cache[key]
    else:
        source, value = "MISS", db.get(key)
        if value is not None:
            cache[key] = value
    queue.append((user_id, key))
    return {"status": 200, "server": server, "source": source, "value": value}`,
    proInsights: {
      timeComplexity: "O(1)",
      spaceComplexity: "O(1)",
      tradeoff:
        "Placing the rate limiter first and caching before the database protects every downstream tier simultaneously.",
    },
    quiz: {
      question: "Why should the rate limiter run BEFORE the cache, database, and message queue?",
      options: [
        "To drop abusive traffic cheaply at the edge before it consumes downstream server or queue capacity",
        "Because caches cannot store rate-limited keys",
        "Because load balancers only work after HTTP 429",
      ],
      correctIndex: 0,
      explanation:
        "Rejecting over-limit requests upfront protects every layer behind the edge gateway.",
    },
  },
];
