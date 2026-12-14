import type { Lesson, PracticeChallenge } from "../../types/lesson";
import { buildSqlHarness } from "../../utils/sqlRunner";
import type { EnrichedLessonData } from "./types";

/**
 * Chapters I–II (Lessons 1–8) for the `sql_databases` track.
 * Strict one-concept-per-lesson progression from zero before advanced filtering & JOINs:
 *
 *   Ch. I  (1–4): Tables & PK (SELECT *) -> Specific columns -> WHERE (=, >) -> AND / OR
 *   Ch. II (5–8): ORDER BY -> LIMIT -> Basic aggregates (COUNT/SUM/AVG) -> GROUP BY
 */
export const SQL_BEGINNER_LESSONS: Lesson[] = [
  // =========================================================================
  // CHAPTER I: TABLES, READING & FILTERING (Lessons 1–4)
  // =========================================================================
  {
    id: "exp-sql-17",
    title: "Database Tables: Rows, Columns & SELECT *",
    track: "sql_databases",
    category: "TABLES & BASICS",
    difficulty: "Easy",
    tree_row: 1,
    lesson_order: 1,
    is_free: true,
    description:
      "Understand how a database table stores rows, columns, and primary keys, and read every row with SELECT *.",
    content:
      "A **database table** looks just like a spreadsheet. Each **column** is a named field (like `name` or `species`), each **row** is one record, and the **primary key (`id`)** gives every row a unique ID.\n\n```sql\n-- Sibling example: read every column and row from the books table\nSELECT *\nFROM books;\n```\n\nLine-by-line walkthrough:\n- **`SELECT *`** asks the database for *all* columns (`*` is a wildcard meaning \"everything\").\n- **`FROM books`** names which table to read.\n- A semicolon `;` cleanly marks the end of your SQL statement.",
    assignment:
      "Write a SQL query using `SELECT *` to return every column and every row from the `pets` table (`id`, `name`, `species`).",
    constraints: [
      "Use `SELECT *` to read every column in table order",
      "Specify `FROM pets` as the source table",
    ],
    examples: [
      {
        input: "pets: (1,'Mochi','Cat'), (2,'Biscuit','Dog')",
        output: "[[1, 'Mochi', 'Cat'], [2, 'Biscuit', 'Dog']]",
        explanation: "SELECT * FROM pets returns all 3 columns for every row.",
      },
    ],
    complexities: { time: "O(n)", space: "O(n)" },
    initial_code: "-- Read all columns and rows from the pets table\n",
    expected_output: "[[1, 'Mochi', 'Cat'], [2, 'Biscuit', 'Dog']]",
    hidden_tests: buildSqlHarness([
      {
        label: "two pets with unique primary keys",
        seedSql: `CREATE TABLE pets (id INTEGER PRIMARY KEY, name TEXT, species TEXT);
INSERT INTO pets VALUES (1, 'Mochi', 'Cat'), (2, 'Biscuit', 'Dog');`,
        expected: [
          [1, "Mochi", "Cat"],
          [2, "Biscuit", "Dog"],
        ],
      },
      {
        label: "single pet row",
        seedSql: `CREATE TABLE pets (id INTEGER PRIMARY KEY, name TEXT, species TEXT);
INSERT INTO pets VALUES (10, 'Pip', 'Bird');`,
        expected: [[10, "Pip", "Bird"]],
      },
      {
        label: "empty table returns zero rows",
        seedSql: `CREATE TABLE pets (id INTEGER PRIMARY KEY, name TEXT, species TEXT);`,
        expected: [],
      },
    ]),
    visual_type: "sql_schema",
    visual_data: {
      tables: [
        {
          name: "pets",
          columns: [
            { name: "id", type: "INTEGER", key: "PK" },
            { name: "name", type: "TEXT" },
            { name: "species", type: "TEXT" },
          ],
          sampleRows: [
            [1, "Mochi", "Cat"],
            [2, "Biscuit", "Dog"],
          ],
        },
      ],
      seedSql: `CREATE TABLE pets (id INTEGER PRIMARY KEY, name TEXT, species TEXT);
INSERT INTO pets VALUES (1, 'Mochi', 'Cat'), (2, 'Biscuit', 'Dog');`,
    },
    hints: [
      "Start with `SELECT *` on line 1.",
      "Add `FROM pets;` on line 2.",
    ],
  },
  {
    id: "exp-sql-18",
    title: "Picking Specific Columns (SELECT col1, col2)",
    track: "sql_databases",
    category: "TABLES & BASICS",
    difficulty: "Easy",
    tree_row: 2,
    lesson_order: 2,
    is_free: false,
    description:
      "List exact column names after SELECT so queries return only the fields your app actually needs.",
    content:
      "Real tables often hold sensitive or unneeded columns like `password_hash` or `email`. Instead of `SELECT *`, list the exact columns you want, separated by commas.\n\n```sql\n-- Sibling example: return only title and author from books\nSELECT title, author\nFROM books;\n```\n\nLine-by-line walkthrough:\n- Columns appear in the **exact order** you list them (`title` first, `author` second).\n- Separate column names with commas—and never put a trailing comma before `FROM`!",
    assignment:
      "Query the `members` table (`id`, `name`, `email`, `city`) to return only `name` and `city` (in that exact order) for every row.",
    constraints: [
      "Select exactly two columns in order: `name, city`",
      "Do not include `id` or `email` in the result",
    ],
    examples: [
      {
        input: "members: (1,'Aria','a@devy.io','Tokyo'), (2,'Kai','k@devy.io','Paris')",
        output: "[['Aria', 'Tokyo'], ['Kai', 'Paris']]",
        explanation: "Only the name and city columns are projected for each row.",
      },
    ],
    complexities: { time: "O(n)", space: "O(n)" },
    initial_code: "-- Select only name and city from the members table\n",
    expected_output: "[['Aria', 'Tokyo'], ['Kai', 'Paris']]",
    hidden_tests: buildSqlHarness([
      {
        label: "returns only name and city columns",
        seedSql: `CREATE TABLE members (id INTEGER PRIMARY KEY, name TEXT, email TEXT, city TEXT);
INSERT INTO members VALUES
  (1, 'Aria', 'aria@devy.io', 'Tokyo'),
  (2, 'Kai', 'kai@devy.io', 'Paris');`,
        expected: [
          ["Aria", "Tokyo"],
          ["Kai", "Paris"],
        ],
      },
      {
        label: "single member projection",
        seedSql: `CREATE TABLE members (id INTEGER PRIMARY KEY, name TEXT, email TEXT, city TEXT);
INSERT INTO members VALUES (7, 'Nova', 'nova@devy.io', 'Berlin');`,
        expected: [["Nova", "Berlin"]],
      },
      {
        label: "empty members table",
        seedSql: `CREATE TABLE members (id INTEGER PRIMARY KEY, name TEXT, email TEXT, city TEXT);`,
        expected: [],
      },
    ]),
    visual_type: "sql_schema",
    visual_data: {
      tables: [
        {
          name: "members",
          columns: [
            { name: "id", type: "INTEGER", key: "PK" },
            { name: "name", type: "TEXT" },
            { name: "email", type: "TEXT" },
            { name: "city", type: "TEXT" },
          ],
          sampleRows: [
            [1, "Aria", "aria@devy.io", "Tokyo"],
            [2, "Kai", "kai@devy.io", "Paris"],
          ],
        },
      ],
      seedSql: `CREATE TABLE members (id INTEGER PRIMARY KEY, name TEXT, email TEXT, city TEXT);
INSERT INTO members VALUES (1, 'Aria', 'aria@devy.io', 'Tokyo'), (2, 'Kai', 'kai@devy.io', 'Paris');`,
    },
    hints: [
      "Replace `*` with `name, city`.",
      "Write `SELECT name, city FROM members;`.",
    ],
  },
  {
    id: "exp-sql-19",
    title: "Basic Filtering with WHERE (= and >)",
    track: "sql_databases",
    category: "FILTERING",
    difficulty: "Easy",
    tree_row: 3,
    lesson_order: 3,
    is_free: false,
    description:
      "Keep only the rows that match a single condition using WHERE with comparison operators (=, >, <).",
    content:
      "Most tables hold thousands of rows, and you only want the ones that match a rule. Add a **`WHERE`** clause after `FROM` to test each row and keep only matches.\n\n```sql\n-- Sibling example: find movies longer than 120 minutes\nSELECT title, minutes\nFROM movies\nWHERE minutes > 120;\n```\n\nLine-by-line walkthrough:\n- SQL checks every row against `minutes > 120`.\n- Use a single **`=`** for exact equality (not `==`), and wrap text values in **single quotes** (`'Paid'`).",
    assignment:
      "Query `products(id, name, price)` to return `name` and `price` for every product whose `price > 20`.",
    constraints: [
      "Return columns `name, price` from `products`",
      "Filter rows with `WHERE price > 20` (strictly greater than 20)",
    ],
    examples: [
      {
        input: "products: (1,'Mouse',25), (2,'Cable',10), (3,'Keyboard',60), (4,'Pad',20)",
        output: "[['Mouse', 25], ['Keyboard', 60]]",
        explanation: "Only Mouse (25) and Keyboard (60) have price strictly > 20; Pad (20) is excluded.",
      },
    ],
    complexities: { time: "O(n)", space: "O(k)" },
    initial_code: "-- Return name and price for products with price > 20\n",
    expected_output: "[['Mouse', 25], ['Keyboard', 60]]",
    hidden_tests: buildSqlHarness([
      {
        label: "filters products with price > 20 and excludes 20",
        seedSql: `CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, price INTEGER);
INSERT INTO products VALUES
  (1, 'Mouse', 25),
  (2, 'Cable', 10),
  (3, 'Keyboard', 60),
  (4, 'Pad', 20);`,
        expected: [
          ["Mouse", 25],
          ["Keyboard", 60],
        ],
      },
      {
        label: "all products under or equal to 20 returns empty",
        seedSql: `CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, price INTEGER);
INSERT INTO products VALUES (1, 'Sticker', 5), (2, 'Notebook', 20);`,
        expected: [],
      },
      {
        label: "single matching product",
        seedSql: `CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, price INTEGER);
INSERT INTO products VALUES (1, 'Monitor', 250);`,
        expected: [["Monitor", 250]],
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
            [1, "Mouse", 25],
            [2, "Cable", 10],
            [3, "Keyboard", 60],
            [4, "Pad", 20],
          ],
        },
      ],
      seedSql: `CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, price INTEGER);
INSERT INTO products VALUES (1, 'Mouse', 25), (2, 'Cable', 10), (3, 'Keyboard', 60), (4, 'Pad', 20);`,
    },
    hints: [
      "Start with `SELECT name, price FROM products`.",
      "Add `WHERE price > 20;` on the third line.",
    ],
  },
  {
    id: "exp-sql-20",
    title: "Combining Filters with AND & OR",
    track: "sql_databases",
    category: "FILTERING",
    difficulty: "Easy",
    tree_row: 4,
    lesson_order: 4,
    is_free: false,
    description:
      "Combine multiple conditions inside WHERE using AND (both must match) and OR (either may match).",
    content:
      "Need to test two rules at once? Join conditions inside `WHERE` with **`AND`** when *both* rules must be true, or **`OR`** when *either* rule is enough.\n\n```sql\n-- Sibling example: open cafes with rating >= 4\nSELECT name\nFROM cafes\nWHERE is_open = 1 AND rating >= 4;\n```\n\nLine-by-line walkthrough:\n- `is_open = 1 AND rating >= 4` keeps only rows where both checks succeed.\n- Text comparisons use single quotes like `role = 'mage'`.",
    assignment:
      "Query `heroes(id, name, role, level)` to return `name` and `level` for heroes where `role = 'mage'` AND `level >= 10`.",
    constraints: [
      "Select `name, level` from `heroes`",
      "Use `WHERE role = 'mage' AND level >= 10`",
    ],
    examples: [
      {
        input: "heroes: (1,'Lyra','mage',12), (2,'Bram','tank',15), (3,'Zed','mage',6)",
        output: "[['Lyra', 12]]",
        explanation: "Lyra is both a 'mage' and level >= 10; Bram fails role and Zed fails level.",
      },
    ],
    complexities: { time: "O(n)", space: "O(k)" },
    initial_code: "-- Return name and level for heroes with role = 'mage' AND level >= 10\n",
    expected_output: "[['Lyra', 12]]",
    hidden_tests: buildSqlHarness([
      {
        label: "both AND conditions required",
        seedSql: `CREATE TABLE heroes (id INTEGER PRIMARY KEY, name TEXT, role TEXT, level INTEGER);
INSERT INTO heroes VALUES
  (1, 'Lyra', 'mage', 12),
  (2, 'Bram', 'tank', 15),
  (3, 'Zed', 'mage', 6);`,
        expected: [["Lyra", 12]],
      },
      {
        label: "boundary level = 10 included",
        seedSql: `CREATE TABLE heroes (id INTEGER PRIMARY KEY, name TEXT, role TEXT, level INTEGER);
INSERT INTO heroes VALUES
  (1, 'Nora', 'mage', 10),
  (2, 'Eli', 'mage', 9);`,
        expected: [["Nora", 10]],
      },
      {
        label: "no matching heroes returns empty",
        seedSql: `CREATE TABLE heroes (id INTEGER PRIMARY KEY, name TEXT, role TEXT, level INTEGER);
INSERT INTO heroes VALUES (1, 'Bram', 'tank', 20);`,
        expected: [],
      },
    ]),
    visual_type: "sql_schema",
    visual_data: {
      tables: [
        {
          name: "heroes",
          columns: [
            { name: "id", type: "INTEGER", key: "PK" },
            { name: "name", type: "TEXT" },
            { name: "role", type: "TEXT" },
            { name: "level", type: "INTEGER" },
          ],
          sampleRows: [
            [1, "Lyra", "mage", 12],
            [2, "Bram", "tank", 15],
            [3, "Zed", "mage", 6],
          ],
        },
      ],
      seedSql: `CREATE TABLE heroes (id INTEGER PRIMARY KEY, name TEXT, role TEXT, level INTEGER);
INSERT INTO heroes VALUES (1, 'Lyra', 'mage', 12), (2, 'Bram', 'tank', 15), (3, 'Zed', 'mage', 6);`,
    },
    hints: [
      "Remember single quotes around text: `role = 'mage'`.",
      "Combine both rules with `WHERE role = 'mage' AND level >= 10;`.",
    ],
  },

  // =========================================================================
  // CHAPTER II: SORTING, LIMITING & FIRST SUMMARIES (Lessons 5–8)
  // =========================================================================
  {
    id: "exp-sql-21",
    title: "Sorting Results with ORDER BY",
    track: "sql_databases",
    category: "SORTING & LIMITS",
    difficulty: "Easy",
    tree_row: 5,
    lesson_order: 5,
    is_free: false,
    description:
      "Arrange query results from smallest to largest (ASC) or largest to smallest (DESC) using ORDER BY.",
    content:
      "Databases do not promise row order unless you ask for one. Add **`ORDER BY`** at the end of your query to sort rows cleanly:\n\n```sql\n-- Sibling example: list tracks from longest to shortest\nSELECT song, seconds\nFROM playlist\nORDER BY seconds DESC;\n```\n\nLine-by-line walkthrough:\n- **`ASC`** sorts ascending (A→Z, 1→9) and is the default.\n- **`DESC`** sorts descending (Z→A, highest score first).",
    assignment:
      "Query `scores(id, player, points)` to return `player` and `points` for every row, ordered from highest `points` to lowest (`ORDER BY points DESC`).",
    constraints: [
      "Select `player, points` from `scores`",
      "Sort descending with `ORDER BY points DESC`",
    ],
    examples: [
      {
        input: "scores: (1,'Kai',40), (2,'Aria',95), (3,'Sam',70)",
        output: "[['Aria', 95], ['Sam', 70], ['Kai', 40]]",
        explanation: "ORDER BY points DESC places 95 first, then 70, then 40.",
      },
    ],
    complexities: { time: "O(n log n)", space: "O(n)" },
    initial_code: "-- Return player and points ordered from highest points to lowest\n",
    expected_output: "[['Aria', 95], ['Sam', 70], ['Kai', 40]]",
    hidden_tests: buildSqlHarness([
      {
        label: "orders scores highest to lowest",
        seedSql: `CREATE TABLE scores (id INTEGER PRIMARY KEY, player TEXT, points INTEGER);
INSERT INTO scores VALUES (1, 'Kai', 40), (2, 'Aria', 95), (3, 'Sam', 70);`,
        expected: [
          ["Aria", 95],
          ["Sam", 70],
          ["Kai", 40],
        ],
      },
      {
        label: "two rows swapped into descending order",
        seedSql: `CREATE TABLE scores (id INTEGER PRIMARY KEY, player TEXT, points INTEGER);
INSERT INTO scores VALUES (1, 'Low', 10), (2, 'High', 50);`,
        expected: [
          ["High", 50],
          ["Low", 10],
        ],
      },
      {
        label: "empty table returns empty",
        seedSql: `CREATE TABLE scores (id INTEGER PRIMARY KEY, player TEXT, points INTEGER);`,
        expected: [],
      },
    ]),
    visual_type: "sql_schema",
    visual_data: {
      tables: [
        {
          name: "scores",
          columns: [
            { name: "id", type: "INTEGER", key: "PK" },
            { name: "player", type: "TEXT" },
            { name: "points", type: "INTEGER" },
          ],
          sampleRows: [
            [1, "Kai", 40],
            [2, "Aria", 95],
            [3, "Sam", 70],
          ],
        },
      ],
      seedSql: `CREATE TABLE scores (id INTEGER PRIMARY KEY, player TEXT, points INTEGER);
INSERT INTO scores VALUES (1, 'Kai', 40), (2, 'Aria', 95), (3, 'Sam', 70);`,
    },
    hints: [
      "Write `SELECT player, points FROM scores` first.",
      "Add `ORDER BY points DESC;` at the end.",
    ],
  },
  {
    id: "exp-sql-22",
    title: "Capping Rows with LIMIT (Top-N)",
    track: "sql_databases",
    category: "SORTING & LIMITS",
    difficulty: "Easy",
    tree_row: 6,
    lesson_order: 6,
    is_free: false,
    description:
      "Pair ORDER BY with LIMIT to return only the top N rows from a table.",
    content:
      "Want only the top 3 winners or the 5 newest posts instead of the entire table? Add **`LIMIT N`** right after `ORDER BY` to keep only the first `N` rows.\n\n```sql\n-- Sibling example: return the 3 cheapest flights\nSELECT city, fare\nFROM flights\nORDER BY fare ASC\nLIMIT 3;\n```\n\nLine-by-line walkthrough:\n- SQL sorts the rows **first** (`ORDER BY`), then slices off the top `3` (`LIMIT 3`).\n- `LIMIT` always goes at the very end of the query.",
    assignment:
      "Query `scores(id, player, points)` to return `player` and `points` for only the **top 2** players by `points DESC`.",
    constraints: [
      "Select `player, points` from `scores`",
      "Order by `points DESC` and cap with `LIMIT 2`",
    ],
    examples: [
      {
        input: "scores: (1,'Kai',40), (2,'Aria',95), (3,'Sam',70), (4,'Leo',55)",
        output: "[['Aria', 95], ['Sam', 70]]",
        explanation: "Sorting DESC puts Aria (95) and Sam (70) first, and LIMIT 2 stops there.",
      },
    ],
    complexities: { time: "O(n log n)", space: "O(k)" },
    initial_code: "-- Return the top 2 players (player, points) by points DESC\n",
    expected_output: "[['Aria', 95], ['Sam', 70]]",
    hidden_tests: buildSqlHarness([
      {
        label: "returns top 2 out of 4 players",
        seedSql: `CREATE TABLE scores (id INTEGER PRIMARY KEY, player TEXT, points INTEGER);
INSERT INTO scores VALUES (1, 'Kai', 40), (2, 'Aria', 95), (3, 'Sam', 70), (4, 'Leo', 55);`,
        expected: [
          ["Aria", 95],
          ["Sam", 70],
        ],
      },
      {
        label: "table with only 1 row returns 1 row safely",
        seedSql: `CREATE TABLE scores (id INTEGER PRIMARY KEY, player TEXT, points INTEGER);
INSERT INTO scores VALUES (1, 'Solo', 80);`,
        expected: [["Solo", 80]],
      },
      {
        label: "returns top 2 out of 3 players",
        seedSql: `CREATE TABLE scores (id INTEGER PRIMARY KEY, player TEXT, points INTEGER);
INSERT INTO scores VALUES (1, 'A', 10), (2, 'B', 30), (3, 'C', 20);`,
        expected: [
          ["B", 30],
          ["C", 20],
        ],
      },
    ]),
    visual_type: "sql_schema",
    visual_data: {
      tables: [
        {
          name: "scores",
          columns: [
            { name: "id", type: "INTEGER", key: "PK" },
            { name: "player", type: "TEXT" },
            { name: "points", type: "INTEGER" },
          ],
          sampleRows: [
            [1, "Kai", 40],
            [2, "Aria", 95],
            [3, "Sam", 70],
            [4, "Leo", 55],
          ],
        },
      ],
      seedSql: `CREATE TABLE scores (id INTEGER PRIMARY KEY, player TEXT, points INTEGER);
INSERT INTO scores VALUES (1, 'Kai', 40), (2, 'Aria', 95), (3, 'Sam', 70), (4, 'Leo', 55);`,
    },
    hints: [
      "Sort first with `ORDER BY points DESC`.",
      "Add `LIMIT 2;` on the final line.",
    ],
  },
  {
    id: "exp-sql-23",
    title: "Basic Aggregates: COUNT, SUM & AVG",
    track: "sql_databases",
    category: "AGGREGATION BASICS",
    difficulty: "Easy",
    tree_row: 7,
    lesson_order: 7,
    is_free: false,
    description:
      "Collapse many rows into one summary row using COUNT(*), SUM(), and AVG().",
    content:
      "Sometimes you do not want individual rows—you want a single summary number! **Aggregate functions** squash an entire table down into one answer row:\n\n```sql\n-- Sibling example: summarize all race times\nSELECT COUNT(*) AS race_count,\n       SUM(seconds) AS total_sec,\n       AVG(seconds) AS avg_sec\nFROM races;\n```\n\nLine-by-line walkthrough:\n- **`COUNT(*)`** counts how many rows exist.\n- **`SUM(col)`** adds up all values in a numeric column; **`AVG(col)`** computes their average.\n- **`AS alias`** gives each summary column a clean name.",
    assignment:
      "Query `donations(id, amount)` to return one summary row with `COUNT(*) AS total_gifts`, `SUM(amount) AS total_amount`, and `AVG(amount) AS avg_amount`.",
    constraints: [
      "Return three columns in order: `COUNT(*)`, `SUM(amount)`, `AVG(amount)`",
      "Read from the `donations` table",
    ],
    examples: [
      {
        input: "donations: (1, 10), (2, 20), (3, 30)",
        output: "[[3, 60, 20.0]]",
        explanation: "3 rows total, sum = 10 + 20 + 30 = 60, average = 60 / 3 = 20.0.",
      },
    ],
    complexities: { time: "O(n)", space: "O(1)" },
    initial_code: "-- Return COUNT(*), SUM(amount), and AVG(amount) from donations\n",
    expected_output: "[[3, 60, 20.0]]",
    hidden_tests: buildSqlHarness([
      {
        label: "3 donations -> count 3, sum 60, avg 20.0",
        seedSql: `CREATE TABLE donations (id INTEGER PRIMARY KEY, amount INTEGER);
INSERT INTO donations VALUES (1, 10), (2, 20), (3, 30);`,
        expected: [[3, 60, 20.0]],
      },
      {
        label: "2 donations -> count 2, sum 50, avg 25.0",
        seedSql: `CREATE TABLE donations (id INTEGER PRIMARY KEY, amount INTEGER);
INSERT INTO donations VALUES (1, 15), (2, 35);`,
        expected: [[2, 50, 25.0]],
      },
      {
        label: "single donation -> count 1, sum 40, avg 40.0",
        seedSql: `CREATE TABLE donations (id INTEGER PRIMARY KEY, amount INTEGER);
INSERT INTO donations VALUES (1, 40);`,
        expected: [[1, 40, 40.0]],
      },
    ]),
    visual_type: "sql_schema",
    visual_data: {
      tables: [
        {
          name: "donations",
          columns: [
            { name: "id", type: "INTEGER", key: "PK" },
            { name: "amount", type: "INTEGER" },
          ],
          sampleRows: [
            [1, 10],
            [2, 20],
            [3, 30],
          ],
        },
      ],
      seedSql: `CREATE TABLE donations (id INTEGER PRIMARY KEY, amount INTEGER);
INSERT INTO donations VALUES (1, 10), (2, 20), (3, 30);`,
    },
    hints: [
      "Use `SELECT COUNT(*) AS total_gifts, SUM(amount) AS total_amount, AVG(amount) AS avg_amount`.",
      "Add `FROM donations;` on the next line.",
    ],
  },
  {
    id: "exp-sql-24",
    title: "Grouping Basics with GROUP BY",
    track: "sql_databases",
    category: "AGGREGATION BASICS",
    difficulty: "Medium",
    tree_row: 8,
    lesson_order: 8,
    is_free: false,
    description:
      "Split rows into buckets with GROUP BY so COUNT() or SUM() calculates one summary per category.",
    content:
      "In Lesson 7, `COUNT(*)` gave one total for the whole table. Adding **`GROUP BY`** sorts rows into labeled buckets first, then runs `COUNT(*)` or `SUM()` separately inside each bucket!\n\n```sql\n-- Sibling example: count pets per species alphabetically\nSELECT species, COUNT(*) AS pet_count\nFROM pets\nGROUP BY species\nORDER BY species ASC;\n```\n\nLine-by-line walkthrough:\n- Every non-aggregated column in `SELECT` (`species`) must appear in `GROUP BY`.\n- Adding `ORDER BY species ASC` keeps the bucket rows in clean alphabetical order.",
    assignment:
      "Query `books(id, title, genre)` to return `genre` and `COUNT(*) AS book_count`, grouped by `genre` and ordered by `genre ASC`.",
    constraints: [
      "Select `genre, COUNT(*) AS book_count` from `books`",
      "Group rows with `GROUP BY genre`",
      "Sort output with `ORDER BY genre ASC`",
    ],
    examples: [
      {
        input: "books: (1,'Dune','SciFi'), (2,'Hobbit','Fantasy'), (3,'Ender','SciFi')",
        output: "[['Fantasy', 1], ['SciFi', 2]]",
        explanation: "Fantasy has 1 book and SciFi has 2 books, sorted A->Z.",
      },
    ],
    complexities: { time: "O(n log k)", space: "O(k)" },
    initial_code: "-- Count books per genre using GROUP BY genre, ordered by genre ASC\n",
    expected_output: "[['Fantasy', 1], ['SciFi', 2]]",
    hidden_tests: buildSqlHarness([
      {
        label: "groups books by genre sorted A->Z",
        seedSql: `CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT, genre TEXT);
INSERT INTO books VALUES
  (1, 'Dune', 'SciFi'),
  (2, 'Hobbit', 'Fantasy'),
  (3, 'Ender', 'SciFi');`,
        expected: [
          ["Fantasy", 1],
          ["SciFi", 2],
        ],
      },
      {
        label: "three distinct genres",
        seedSql: `CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT, genre TEXT);
INSERT INTO books VALUES
  (1, 'A', 'Mystery'),
  (2, 'B', 'Art'),
  (3, 'C', 'Art'),
  (4, 'D', 'History');`,
        expected: [
          ["Art", 2],
          ["History", 1],
          ["Mystery", 1],
        ],
      },
      {
        label: "empty books table returns empty",
        seedSql: `CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT, genre TEXT);`,
        expected: [],
      },
    ]),
    visual_type: "sql_schema",
    visual_data: {
      tables: [
        {
          name: "books",
          columns: [
            { name: "id", type: "INTEGER", key: "PK" },
            { name: "title", type: "TEXT" },
            { name: "genre", type: "TEXT" },
          ],
          sampleRows: [
            [1, "Dune", "SciFi"],
            [2, "Hobbit", "Fantasy"],
            [3, "Ender", "SciFi"],
          ],
        },
      ],
      seedSql: `CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT, genre TEXT);
INSERT INTO books VALUES (1, 'Dune', 'SciFi'), (2, 'Hobbit', 'Fantasy'), (3, 'Ender', 'SciFi');`,
    },
    hints: [
      "Start with `SELECT genre, COUNT(*) AS book_count FROM books`.",
      "Finish with `GROUP BY genre ORDER BY genre ASC;`.",
    ],
  },
];

export const SQL_BEGINNER_ENRICHMENTS: EnrichedLessonData[] = [
  {
    matchTrack: "sql_databases",
    matchOrder: 1,
    matchKeywords: ["table", "rows", "columns", "primary key", "select *"],
    realWorldUse:
      "Every SQL database—from banking ledgers to social apps—organizes information into tables with unique primary keys.",
    analogyTitle: "A Database Table Is a Strict Spreadsheet",
    analogyText:
      "Columns define what every row must store, rows are individual entries, and the **Primary Key (`id`)** guarantees two rows never get mixed up.",
    cheatSheet: `SELECT *
FROM songs;`,
    commonPitfall: {
      title: "Misspelling the table name or forgetting FROM",
      wrongCode: "SELECT * pets;",
      rightCode: "SELECT * FROM pets;",
      explanation:
        "SQL always needs the keyword `FROM` right before the table name.",
    },
    solutionCode: `SELECT *
FROM pets;`,
    proInsights: {
      timeComplexity: "O(n) full table read",
      spaceComplexity: "O(n)",
      tradeoff:
        "`SELECT *` is great while exploring a small table, though production queries usually name exact columns (Lesson 2).",
    },
    quiz: {
      question: "What is the role of a Primary Key (`id`) column in a database table?",
      options: [
        "It sorts text alphabetically",
        "It uniquely identifies every single row in the table",
        "It hides rows from SELECT *",
      ],
      correctIndex: 1,
      explanation:
        "A Primary Key ensures every row has a unique identifier so no two records can be confused.",
    },
  },
  {
    matchTrack: "sql_databases",
    matchOrder: 2,
    matchKeywords: ["specific columns", "select col", "projection"],
    realWorldUse:
      "APIs select only public fields like `name` and `city` so private columns like `email` or `password_hash` are never fetched.",
    analogyTitle: "Picking Only the Columns You Need",
    analogyText:
      "Instead of carrying the whole filing cabinet (`*`), listing `name, city` pulls out only those two columns cleanly.",
    cheatSheet: `SELECT name, role
FROM staff;`,
    commonPitfall: {
      title: "Adding an extra comma after the last column name",
      wrongCode: "SELECT name, city, FROM members;",
      rightCode: "SELECT name, city FROM members;",
      explanation:
        "Commas go *between* column names—never put a trailing comma before `FROM`.",
    },
    solutionCode: `SELECT name, city
FROM members;`,
    proInsights: {
      timeComplexity: "O(n)",
      spaceComplexity: "O(n)",
      tradeoff:
        "Selecting explicit columns reduces network traffic and prevents breaking apps when new columns are added to the table.",
    },
    quiz: {
      question: "Which query returns ONLY `name` and `city` from `members`?",
      options: [
        "SELECT * FROM members;",
        "SELECT name, city FROM members;",
        "SELECT name AND city FROM members;",
      ],
      correctIndex: 1,
      explanation:
        "Separate requested column names with commas right after `SELECT`.",
    },
  },
  {
    matchTrack: "sql_databases",
    matchOrder: 3,
    matchKeywords: ["where", "filtering", "greater"],
    realWorldUse:
      "Powering search filters like 'Price > $20', 'In Stock Only', or 'Status = Paid'.",
    analogyTitle: "WHERE Is a Bouncer Checking Every Row",
    analogyText:
      "Each row walks up to the `WHERE` clause. If the condition is true (`price > 20`), the row enters your result; otherwise it is dropped.",
    cheatSheet: `SELECT title, rating
FROM games
WHERE rating > 8;`,
    commonPitfall: {
      title: "Using `>=` when the requirement asks for strictly greater (`>`)",
      wrongCode: "WHERE price >= 20   -- Includes $20 items!",
      rightCode: "WHERE price > 20    -- Strictly above $20",
      explanation:
        "`>` excludes the exact boundary (`20`), while `>=` includes it.",
    },
    solutionCode: `SELECT name, price
FROM products
WHERE price > 20;`,
    proInsights: {
      timeComplexity: "O(n) scan (O(log n) with an index)",
      spaceComplexity: "O(k)",
      tradeoff:
        "Filtering early inside the database with `WHERE` avoids transferring unwanted rows over the network.",
    },
    quiz: {
      question: "Which row passes `WHERE price > 20`?",
      options: ["price = 15", "price = 20", "price = 25"],
      correctIndex: 2,
      explanation:
        "Strict `>` matches only values larger than `20`, so `25` passes while `20` does not.",
    },
  },
  {
    matchTrack: "sql_databases",
    matchOrder: 4,
    matchKeywords: ["and", "or", "multiple conditions"],
    realWorldUse:
      "Combining storefront filters like `category = 'shoes' AND price <= 100` or alerts like `status = 'error' OR status = 'timeout'`.",
    analogyTitle: "AND Needs Both Locks; OR Needs Either Key",
    analogyText:
      "`AND` keeps a row only when **both** checks pass. `OR` keeps a row whenever **at least one** check passes.",
    cheatSheet: `SELECT name, tier
FROM players
WHERE tier = 'pro' AND wins >= 5;`,
    commonPitfall: {
      title: "Wrapping text values in double quotes or omitting quotes",
      wrongCode: "WHERE role = mage   -- SQL looks for a column named mage!",
      rightCode: "WHERE role = 'mage' -- Single quotes mark text literals",
      explanation:
        "Always wrap string values in single quotes (`'mage'`) inside SQL `WHERE` clauses.",
    },
    solutionCode: `SELECT name, level
FROM heroes
WHERE role = 'mage' AND level >= 10;`,
    proInsights: {
      timeComplexity: "O(n)",
      spaceComplexity: "O(k)",
      tradeoff:
        "When mixing `AND` and `OR` in the same `WHERE`, always wrap `OR` groups in parentheses so precedence stays crystal-clear.",
    },
    quiz: {
      question: "When does `WHERE role = 'mage' AND level >= 10` include a row?",
      options: [
        "When either condition is true",
        "Only when BOTH role is 'mage' AND level is at least 10",
        "Whenever level is at least 10 regardless of role",
      ],
      correctIndex: 1,
      explanation:
        "`AND` requires every connected condition to be true for the row to be included.",
    },
  },
  {
    matchTrack: "sql_databases",
    matchOrder: 5,
    matchKeywords: ["order by", "sorting", "desc", "asc"],
    realWorldUse:
      "Sorting leaderboards highest-first, product lists lowest-price-first, or emails newest-first.",
    analogyTitle: "Sorting a Stack of Cards Before Showing Them",
    analogyText:
      "`ORDER BY col ASC` puts smallest values at the top; `ORDER BY col DESC` puts the biggest winners at the top!",
    cheatSheet: `SELECT title, views
FROM videos
ORDER BY views DESC;`,
    commonPitfall: {
      title: "Forgetting DESC when you want highest values first",
      wrongCode: "ORDER BY points;       -- Defaults to ASC (lowest first!)",
      rightCode: "ORDER BY points DESC;  -- Highest points first",
      explanation:
        "`ORDER BY` defaults to ascending (`ASC`), so always write `DESC` for highest-to-lowest.",
    },
    solutionCode: `SELECT player, points
FROM scores
ORDER BY points DESC;`,
    proInsights: {
      timeComplexity: "O(n log n)",
      spaceComplexity: "O(n)",
      tradeoff:
        "Explicit `ORDER BY` guarantees deterministic output regardless of how rows were inserted on disk.",
    },
    quiz: {
      question: "What sort direction does `ORDER BY points` use if you leave out `ASC` and `DESC`?",
      options: [
        "ASC (smallest to largest)",
        "DESC (largest to smallest)",
        "Random order",
      ],
      correctIndex: 0,
      explanation:
        "SQL defaults to `ASC` (ascending) whenever no direction keyword is written.",
    },
  },
  {
    matchTrack: "sql_databases",
    matchOrder: 6,
    matchKeywords: ["limit", "top-n", "cap"],
    realWorldUse:
      "Displaying Top-3 leaderboards, '5 Most Recent Orders', and preview cards without loading millions of rows.",
    analogyTitle: "Sort the Race, Then Hand Out Top Medals",
    analogyText:
      "`ORDER BY` ranks everyone from first to last; `LIMIT 2` hands medals only to the top 2 rows and ignores the rest.",
    cheatSheet: `SELECT name, rating
FROM games
ORDER BY rating DESC
LIMIT 3;`,
    commonPitfall: {
      title: "Putting LIMIT before ORDER BY",
      wrongCode: "SELECT player, points FROM scores LIMIT 2 ORDER BY points DESC;",
      rightCode: "SELECT player, points FROM scores ORDER BY points DESC LIMIT 2;",
      explanation:
        "SQL clause order is strict: `ORDER BY` must come before `LIMIT`.",
    },
    solutionCode: `SELECT player, points
FROM scores
ORDER BY points DESC
LIMIT 2;`,
    proInsights: {
      timeComplexity: "O(n log k) with top-K heap",
      spaceComplexity: "O(k)",
      tradeoff:
        "Pairing `ORDER BY` with `LIMIT` lets the database stop early instead of sending every row to your app.",
    },
    quiz: {
      question: "Why should `LIMIT 2` almost always be paired with `ORDER BY`?",
      options: [
        "SQL forbids `LIMIT` without `ORDER BY`",
        "Without `ORDER BY`, which 2 rows come back is arbitrary rather than the true top 2",
        "`ORDER BY` doubles the limit to 4",
      ],
      correctIndex: 1,
      explanation:
        "`ORDER BY` defines what 'top' means; `LIMIT` simply slices off the first N rows after sorting.",
    },
  },
  {
    matchTrack: "sql_databases",
    matchOrder: 7,
    matchKeywords: ["aggregate", "count", "sum", "avg"],
    realWorldUse:
      "Analytics dashboards: total signups (`COUNT`), total sales (`SUM`), and average order size (`AVG`).",
    analogyTitle: "Compressing a Column Into One Headline Stat",
    analogyText:
      "Instead of listing 100 receipts, `COUNT(*)`, `SUM(amount)`, and `AVG(amount)` print the one-line executive summary.",
    cheatSheet: `SELECT COUNT(*) AS n,
       SUM(price) AS total,
       AVG(price) AS average
FROM sales;`,
    commonPitfall: {
      title: "Writing `COUNT(amount)` vs `COUNT(*)` or forgetting table name",
      wrongCode: "SELECT COUNT, SUM(amount) FROM donations;",
      rightCode: "SELECT COUNT(*), SUM(amount), AVG(amount) FROM donations;",
      explanation:
        "Aggregate functions always need parentheses—`COUNT(*)` counts every row cleanly.",
    },
    solutionCode: `SELECT COUNT(*) AS total_gifts,
       SUM(amount) AS total_amount,
       AVG(amount) AS avg_amount
FROM donations;`,
    proInsights: {
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      tradeoff:
        "Computing summaries in SQL avoids streaming raw rows into application memory just to add them up.",
    },
    quiz: {
      question: "For three rows with amounts `10`, `20`, and `30`, what does `SELECT COUNT(*), SUM(amount), AVG(amount)` return?",
      options: ["3, 60, 20.0", "3, 30, 10.0", "60, 3, 20.0"],
      correctIndex: 0,
      explanation:
        "3 rows (`COUNT`), total `60` (`SUM`), and `60 / 3 = 20.0` (`AVG`).",
    },
  },
  {
    matchTrack: "sql_databases",
    matchOrder: 8,
    matchKeywords: ["group by", "buckets", "per category"],
    realWorldUse:
      "Counting orders per country, books per genre, or support tickets per priority level.",
    analogyTitle: "Sorting Laundry Into Baskets Before Counting",
    analogyText:
      "`GROUP BY genre` puts all `SciFi` books in one basket and all `Fantasy` books in another, then `COUNT(*)` counts each basket separately!",
    cheatSheet: `SELECT department, COUNT(*) AS staff_count
FROM employees
GROUP BY department
ORDER BY department ASC;`,
    commonPitfall: {
      title: "Selecting a column without including it in GROUP BY",
      wrongCode: "SELECT genre, COUNT(*) FROM books;  -- Missing GROUP BY genre!",
      rightCode: "SELECT genre, COUNT(*) FROM books GROUP BY genre;",
      explanation:
        "Whenever you mix a regular column (`genre`) with an aggregate (`COUNT(*)`), group by that column with `GROUP BY genre`.",
    },
    solutionCode: `SELECT genre, COUNT(*) AS book_count
FROM books
GROUP BY genre
ORDER BY genre ASC;`,
    proInsights: {
      timeComplexity: "O(n log k) or O(n) hash aggregation",
      spaceComplexity: "O(k) distinct groups",
      tradeoff:
        "`GROUP BY` shrinks `n` raw rows down to `k` category summaries inside the database engine.",
    },
    quiz: {
      question: "How many rows does `SELECT genre, COUNT(*) FROM books GROUP BY genre` return if there are 10 books across 3 genres?",
      options: ["10 rows", "3 rows (one per distinct genre)", "1 row"],
      correctIndex: 1,
      explanation:
        "`GROUP BY genre` produces exactly one summary row for each unique value of `genre`.",
    },
  },
];

export const SQL_BEGINNER_PRACTICE_DRILLS: Record<number, PracticeChallenge[]> = {
  1: [
    {
      id: "exp-sql-17-d1",
      title: "Practice Drill: Read Every Planet Row",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Use `SELECT *` to return every column and row from the `planets` table (`id`, `name`, `moons`).",
      constraints: ["Use `SELECT * FROM planets;`"],
      examples: [
        { input: "planets: (1,'Earth',1), (2,'Mars',2)", output: "[[1, 'Earth', 1], [2, 'Mars', 2]]" },
      ],
      initial_code: "-- Read all columns and rows from planets\n",
      expected_output: "[[1, 'Earth', 1], [2, 'Mars', 2]]",
      hidden_tests: buildSqlHarness([
        {
          label: "reads all planet rows",
          seedSql: `CREATE TABLE planets (id INTEGER PRIMARY KEY, name TEXT, moons INTEGER);
INSERT INTO planets VALUES (1, 'Earth', 1), (2, 'Mars', 2);`,
          expected: [[1, "Earth", 1], [2, "Mars", 2]],
        },
        {
          label: "empty planets table",
          seedSql: `CREATE TABLE planets (id INTEGER PRIMARY KEY, name TEXT, moons INTEGER);`,
          expected: [],
        },
      ]),
      hints: ["Write `SELECT * FROM planets;`."],
      xpReward: 25,
    },
  ],
  2: [
    {
      id: "exp-sql-18-d1",
      title: "Practice Drill: Public Song List",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Query `tracks(id, title, artist, plays)` to return only `title` and `artist`.",
      constraints: ["Select `title, artist` in exact order"],
      examples: [
        { input: "tracks: (1,'Orbit','Nova',500)", output: "[['Orbit', 'Nova']]" },
      ],
      initial_code: "-- Return only title and artist from tracks\n",
      expected_output: "[['Orbit', 'Nova']]",
      hidden_tests: buildSqlHarness([
        {
          label: "returns only title and artist",
          seedSql: `CREATE TABLE tracks (id INTEGER PRIMARY KEY, title TEXT, artist TEXT, plays INTEGER);
INSERT INTO tracks VALUES (1, 'Orbit', 'Nova', 500), (2, 'Pulse', 'Kai', 200);`,
          expected: [["Orbit", "Nova"], ["Pulse", "Kai"]],
        },
      ]),
      hints: ["Write `SELECT title, artist FROM tracks;`."],
      xpReward: 25,
    },
  ],
  3: [
    {
      id: "exp-sql-19-d1",
      title: "Practice Drill: Exact Match with WHERE =",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Query `orders(id, customer, status)` to return `id` and `customer` where `status = 'shipped'`.",
      constraints: ["Filter with `WHERE status = 'shipped'`"],
      examples: [
        { input: "orders: (1,'Aria','shipped'), (2,'Kai','pending')", output: "[[1, 'Aria']]" },
      ],
      initial_code: "-- Return id and customer where status = 'shipped'\n",
      expected_output: "[[1, 'Aria']]",
      hidden_tests: buildSqlHarness([
        {
          label: "only shipped orders returned",
          seedSql: `CREATE TABLE orders (id INTEGER PRIMARY KEY, customer TEXT, status TEXT);
INSERT INTO orders VALUES (1, 'Aria', 'shipped'), (2, 'Kai', 'pending'), (3, 'Sam', 'shipped');`,
          expected: [[1, "Aria"], [3, "Sam"]],
        },
      ]),
      hints: ["Write `SELECT id, customer FROM orders WHERE status = 'shipped';`."],
      xpReward: 25,
    },
  ],
  4: [
    {
      id: "exp-sql-20-d1",
      title: "Practice Drill: Either Priority with OR",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Query `tickets(id, title, priority)` to return `title` for rows where `priority = 'high' OR priority = 'urgent'`.",
      constraints: ["Use `OR` in the `WHERE` clause"],
      examples: [
        { input: "tickets: (1,'Crash','urgent'), (2,'Typo','low'), (3,'Auth','high')", output: "[['Crash'], ['Auth']]" },
      ],
      initial_code: "-- Return title where priority = 'high' OR priority = 'urgent'\n",
      expected_output: "[['Crash'], ['Auth']]",
      hidden_tests: buildSqlHarness([
        {
          label: "matches high or urgent priorities",
          seedSql: `CREATE TABLE tickets (id INTEGER PRIMARY KEY, title TEXT, priority TEXT);
INSERT INTO tickets VALUES (1, 'Crash', 'urgent'), (2, 'Typo', 'low'), (3, 'Auth', 'high');`,
          expected: [["Crash"], ["Auth"]],
        },
      ]),
      hints: ["Write `SELECT title FROM tickets WHERE priority = 'high' OR priority = 'urgent';`."],
      xpReward: 25,
    },
  ],
  5: [
    {
      id: "exp-sql-21-d1",
      title: "Practice Drill: Cheapest Items First (ASC)",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Query `items(id, name, price)` to return `name` and `price` ordered from cheapest to most expensive (`ORDER BY price ASC`).",
      constraints: ["Use `ORDER BY price ASC`"],
      examples: [
        { input: "items: (1,'Lamp',35), (2,'Pen',3), (3,'Mug',12)", output: "[['Pen', 3], ['Mug', 12], ['Lamp', 35]]" },
      ],
      initial_code: "-- Return name and price ordered by price ASC\n",
      expected_output: "[['Pen', 3], ['Mug', 12], ['Lamp', 35]]",
      hidden_tests: buildSqlHarness([
        {
          label: "cheapest items first",
          seedSql: `CREATE TABLE items (id INTEGER PRIMARY KEY, name TEXT, price INTEGER);
INSERT INTO items VALUES (1, 'Lamp', 35), (2, 'Pen', 3), (3, 'Mug', 12);`,
          expected: [["Pen", 3], ["Mug", 12], ["Lamp", 35]],
        },
      ]),
      hints: ["Write `SELECT name, price FROM items ORDER BY price ASC;`."],
      xpReward: 25,
    },
  ],
  6: [
    {
      id: "exp-sql-22-d1",
      title: "Practice Drill: Latest 3 Posts",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Query `posts(id, title)` to return `id` and `title` for the 3 newest posts (`ORDER BY id DESC LIMIT 3`).",
      constraints: ["Order by `id DESC` and add `LIMIT 3`"],
      examples: [
        { input: "posts ids 1..4", output: "[[4, 'Fourth'], [3, 'Third'], [2, 'Second']]" },
      ],
      initial_code: "-- Return id and title for the 3 newest posts (id DESC, LIMIT 3)\n",
      expected_output: "[[4, 'Fourth'], [3, 'Third'], [2, 'Second']]",
      hidden_tests: buildSqlHarness([
        {
          label: "newest 3 posts returned",
          seedSql: `CREATE TABLE posts (id INTEGER PRIMARY KEY, title TEXT);
INSERT INTO posts VALUES (1, 'First'), (2, 'Second'), (3, 'Third'), (4, 'Fourth');`,
          expected: [[4, "Fourth"], [3, "Third"], [2, "Second"]],
        },
      ]),
      hints: ["Write `SELECT id, title FROM posts ORDER BY id DESC LIMIT 3;`."],
      xpReward: 25,
    },
  ],
  7: [
    {
      id: "exp-sql-23-d1",
      title: "Practice Drill: Total Pages Read",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Query `reading_log(id, pages)` to return `COUNT(*) AS sessions` and `SUM(pages) AS total_pages`.",
      constraints: ["Return `COUNT(*)` and `SUM(pages)`"],
      examples: [
        { input: "reading_log: (1, 15), (2, 25)", output: "[[2, 40]]" },
      ],
      initial_code: "-- Return COUNT(*) and SUM(pages) from reading_log\n",
      expected_output: "[[2, 40]]",
      hidden_tests: buildSqlHarness([
        {
          label: "counts sessions and sums pages",
          seedSql: `CREATE TABLE reading_log (id INTEGER PRIMARY KEY, pages INTEGER);
INSERT INTO reading_log VALUES (1, 15), (2, 25), (3, 10);`,
          expected: [[3, 50]],
        },
      ]),
      hints: ["Write `SELECT COUNT(*) AS sessions, SUM(pages) AS total_pages FROM reading_log;`."],
      xpReward: 25,
    },
  ],
  8: [
    {
      id: "exp-sql-24-d1",
      title: "Practice Drill: Total Coins Spent Per Player",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Query `purchases(id, player, coins)` to return `player` and `SUM(coins) AS total_coins`, grouped by `player` and ordered by `player ASC`.",
      constraints: ["Group by `player` and order by `player ASC`"],
      examples: [
        { input: "('Aria',20), ('Kai',15), ('Aria',30)", output: "[['Aria', 50], ['Kai', 15]]" },
      ],
      initial_code: "-- Return player and SUM(coins) grouped by player, ordered by player ASC\n",
      expected_output: "[['Aria', 50], ['Kai', 15]]",
      hidden_tests: buildSqlHarness([
        {
          label: "sums coins per player alphabetically",
          seedSql: `CREATE TABLE purchases (id INTEGER PRIMARY KEY, player TEXT, coins INTEGER);
INSERT INTO purchases VALUES (1, 'Aria', 20), (2, 'Kai', 15), (3, 'Aria', 30);`,
          expected: [["Aria", 50], ["Kai", 15]],
        },
      ]),
      hints: ["Write `SELECT player, SUM(coins) AS total_coins FROM purchases GROUP BY player ORDER BY player ASC;`."],
      xpReward: 30,
    },
  ],
};
