import type { PracticeChallenge } from "../../types/lesson";
import { SQL_BEGINNER_PRACTICE_DRILLS } from "./sqlBeginnerModules";
import { buildSqlHarness } from "./sqlLessons";

const LEGACY_SQL_PRACTICE_DRILLS: Record<number, PracticeChallenge[]> = {
  1: [
    {
      id: "exp-sql-01-d1",
      title: "Practice Drill: Low-Stock Inventory Alert",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Query `inventory(sku, name, qty)` to return `sku, name` for items with `qty <= 5`, ordered by `qty ASC, sku ASC`.",
      constraints: ["Filter `WHERE qty <= 5`", "Order by `qty ASC, sku ASC`"],
      examples: [
        { input: "('K1','Keycap',2), ('M1','Mat',12), ('C1','Cable',2)", output: "[['C1', 'Cable'], ['K1', 'Keycap']]" },
      ],
      initial_code: "-- Return sku, name for inventory rows with qty <= 5\n",
      expected_output: "[['C1', 'Cable'], ['K1', 'Keycap']]",
      hidden_tests: buildSqlHarness([
        {
          label: "low stock items sorted qty ASC, sku ASC",
          seedSql: `CREATE TABLE inventory (sku TEXT, name TEXT, qty INTEGER);
INSERT INTO inventory VALUES ('K1', 'Keycap', 2), ('M1', 'Mat', 12), ('C1', 'Cable', 2), ('S1', 'Switch', 5);`,
          expected: [["C1", "Cable"], ["K1", "Keycap"], ["S1", "Switch"]],
        },
        {
          label: "all items well-stocked",
          seedSql: `CREATE TABLE inventory (sku TEXT, name TEXT, qty INTEGER);
INSERT INTO inventory VALUES ('A1', 'Desk', 20);`,
          expected: [],
        },
      ]),
      hints: ["Write `SELECT sku, name FROM inventory WHERE qty <= 5 ORDER BY qty ASC, sku ASC;`."],
      xpReward: 30,
    },
    {
      id: "exp-sql-01-d2",
      title: "Applied Challenge: High-Value Active Deals",
      difficultyLabel: "APPLIED CHALLENGE",
      assignment:
        "Query `deals(id, client, value, stage)` to return `client, value` where `stage = 'open'` and `value > 1000`, ordered by `value DESC, client ASC`.",
      constraints: ["Use `stage = 'open' AND value > 1000`", "Order by `value DESC, client ASC`"],
      examples: [
        { input: "open(2500, 'Acme'), won(5000, 'Beta'), open(1000, 'Tiny')", output: "[['Acme', 2500]]" },
      ],
      initial_code: "-- Return client, value for open deals strictly over 1000\n",
      expected_output: "[['Acme', 2500]]",
      hidden_tests: buildSqlHarness([
        {
          label: "strictly > 1000 open deals",
          seedSql: `CREATE TABLE deals (id INTEGER, client TEXT, value INTEGER, stage TEXT);
INSERT INTO deals VALUES (1, 'Acme', 2500, 'open'), (2, 'Beta', 5000, 'won'), (3, 'Tiny', 1000, 'open'), (4, 'Apex', 2500, 'open');`,
          expected: [["Acme", 2500], ["Apex", 2500]],
        },
        {
          label: "no open deals > 1000",
          seedSql: `CREATE TABLE deals (id INTEGER, client TEXT, value INTEGER, stage TEXT);
INSERT INTO deals VALUES (1, 'Mini', 500, 'open');`,
          expected: [],
        },
      ]),
      hints: ["Remember `value > 1000` is strict (1000 itself is excluded)."],
      xpReward: 40,
    },
  ],
  2: [
    {
      id: "exp-sql-02-d1",
      title: "Practice Drill: Unique Active Countries",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Query `users(id, country, active)` to return each **unique** `country` (using `SELECT DISTINCT`) for users where `active = 1`, ordered alphabetically `country ASC`.",
      constraints: ["Use `SELECT DISTINCT country`", "Filter `WHERE active = 1` and sort `country ASC`"],
      examples: [
        { input: "('JP',1), ('US',1), ('JP',1), ('FR',0)", output: "[['JP'], ['US']]" },
      ],
      initial_code: "-- Return unique countries for active users sorted A-Z\n",
      expected_output: "[['JP'], ['US']]",
      hidden_tests: buildSqlHarness([
        {
          label: "deduplicates active countries",
          seedSql: `CREATE TABLE users (id INTEGER, country TEXT, active INTEGER);
INSERT INTO users VALUES (1, 'JP', 1), (2, 'US', 1), (3, 'JP', 1), (4, 'FR', 0), (5, 'DE', 1);`,
          expected: [["DE"], ["JP"], ["US"]],
        },
        {
          label: "no active users",
          seedSql: `CREATE TABLE users (id INTEGER, country TEXT, active INTEGER);
INSERT INTO users VALUES (1, 'JP', 0);`,
          expected: [],
        },
      ]),
      hints: ["Write `SELECT DISTINCT country FROM users WHERE active = 1 ORDER BY country ASC;`."],
      xpReward: 30,
    },
    {
      id: "exp-sql-02-d2",
      title: "Applied Challenge: Top-3 Newest Releases",
      difficultyLabel: "APPLIED CHALLENGE",
      assignment:
        "Query `releases(version, released_at)` to return the 3 most recent `version` strings ordered by `released_at DESC, version DESC` using `LIMIT 3`.",
      constraints: ["Select only `version`", "Order by `released_at DESC, version DESC` and `LIMIT 3`"],
      examples: [
        { input: "v1(2026-01), v2(2026-02), v3(2026-03), v4(2026-04)", output: "[['v4'], ['v3'], ['v2']]" },
      ],
      initial_code: "-- Return the 3 latest version strings\n",
      expected_output: "[['v4'], ['v3'], ['v2']]",
      hidden_tests: buildSqlHarness([
        {
          label: "top 3 latest releases",
          seedSql: `CREATE TABLE releases (version TEXT, released_at TEXT);
INSERT INTO releases VALUES ('v1', '2026-01-01'), ('v2', '2026-02-01'), ('v3', '2026-03-01'), ('v4', '2026-04-01');`,
          expected: [["v4"], ["v3"], ["v2"]],
        },
        {
          label: "fewer than 3 rows returns all available",
          seedSql: `CREATE TABLE releases (version TEXT, released_at TEXT);
INSERT INTO releases VALUES ('v1', '2026-01-01'), ('v2', '2026-02-01');`,
          expected: [["v2"], ["v1"]],
        },
      ]),
      hints: ["Order descending on `released_at` first, then apply `LIMIT 3`."],
      xpReward: 40,
    },
  ],
  3: [
    {
      id: "exp-sql-03-d1",
      title: "Practice Drill: Corporate Email Domain Filter",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Query `contacts(name, email)` to return `name, email` for everyone whose email ends with `'@devy.io'` (`LIKE '%@devy.io'`), ordered by `name ASC`.",
      constraints: ["Use `email LIKE '%@devy.io'`", "Order by `name ASC`"],
      examples: [
        { input: "('Nova','nova@devy.io'), ('Kai','kai@gmail.com')", output: "[['Nova', 'nova@devy.io']]" },
      ],
      initial_code: "-- Select name, email for @devy.io addresses\n",
      expected_output: "[['Nova', 'nova@devy.io']]",
      hidden_tests: buildSqlHarness([
        {
          label: "suffix wildcard matches @devy.io only",
          seedSql: `CREATE TABLE contacts (name TEXT, email TEXT);
INSERT INTO contacts VALUES ('Nova', 'nova@devy.io'), ('Kai', 'kai@gmail.com'), ('Ada', 'ada@devy.io');`,
          expected: [["Ada", "ada@devy.io"], ["Nova", "nova@devy.io"]],
        },
        {
          label: "no matching domains",
          seedSql: `CREATE TABLE contacts (name TEXT, email TEXT);
INSERT INTO contacts VALUES ('Bob', 'bob@example.org');`,
          expected: [],
        },
      ]),
      hints: ["Put `%` at the start of the pattern: `WHERE email LIKE '%@devy.io'`."],
      xpReward: 30,
    },
    {
      id: "exp-sql-03-d2",
      title: "Applied Challenge: Mid-Tier Price Window",
      difficultyLabel: "APPLIED CHALLENGE",
      assignment:
        "Query `items(title, category, price)` to return `title, price` where `category IN ('books', 'courses')` and `price BETWEEN 20 AND 60`, ordered by `price ASC, title ASC`.",
      constraints: ["Use `IN` and `BETWEEN 20 AND 60`", "Order by `price ASC, title ASC`"],
      examples: [
        { input: "('SQL Guide','books',35), ('Mouse','hardware',40)", output: "[['SQL Guide', 35]]" },
      ],
      initial_code: "-- Return title, price for books/courses priced 20..60\n",
      expected_output: "[['SQL Guide', 35]]",
      hidden_tests: buildSqlHarness([
        {
          label: "filters category set and inclusive price range",
          seedSql: `CREATE TABLE items (title TEXT, category TEXT, price INTEGER);
INSERT INTO items VALUES
  ('SQL Guide', 'books', 35),
  ('Mouse', 'hardware', 40),
  ('Algo Pack', 'courses', 60),
  ('Free Zine', 'books', 10);`,
          expected: [["SQL Guide", 35], ["Algo Pack", 60]],
        },
        {
          label: "exact 20 lower bound included",
          seedSql: `CREATE TABLE items (title TEXT, category TEXT, price INTEGER);
INSERT INTO items VALUES ('Intro', 'books', 20), ('Too High', 'courses', 61);`,
          expected: [["Intro", 20]],
        },
      ]),
      hints: ["`BETWEEN 20 AND 60` includes both 20 and 60."],
      xpReward: 40,
    },
  ],
  4: [
    {
      id: "exp-sql-04-d1",
      title: "Practice Drill: Unassigned Support Tickets",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Query `tickets(id, subject, assignee_id)` to return `id, subject` for all tickets that have NO assignee yet (`assignee_id IS NULL`), ordered by `id ASC`.",
      constraints: ["Use `WHERE assignee_id IS NULL`", "Order by `id ASC`"],
      examples: [
        { input: "(1,'Login bug',NULL), (2,'Billing',4)", output: "[[1, 'Login bug']]" },
      ],
      initial_code: "-- Return id, subject for unassigned tickets\n",
      expected_output: "[[1, 'Login bug']]",
      hidden_tests: buildSqlHarness([
        {
          label: "finds NULL assignee rows",
          seedSql: `CREATE TABLE tickets (id INTEGER, subject TEXT, assignee_id INTEGER);
INSERT INTO tickets VALUES (1, 'Login bug', NULL), (2, 'Billing', 4), (3, 'Crash', NULL);`,
          expected: [[1, "Login bug"], [3, "Crash"]],
        },
        {
          label: "all tickets assigned",
          seedSql: `CREATE TABLE tickets (id INTEGER, subject TEXT, assignee_id INTEGER);
INSERT INTO tickets VALUES (1, 'Done', 9);`,
          expected: [],
        },
      ]),
      hints: ["Never use `assignee_id = NULL` — always write `assignee_id IS NULL`."],
      xpReward: 30,
    },
    {
      id: "exp-sql-04-d2",
      title: "Applied Challenge: Multi-Fallback Contact Method",
      difficultyLabel: "APPLIED CHALLENGE",
      assignment:
        "Query `members(id, slack_handle, phone, email)` and return `id` and `COALESCE(slack_handle, phone, email) AS primary_contact`, ordered by `id ASC`.",
      constraints: ["Pass 3 arguments to `COALESCE(slack_handle, phone, email)`", "Order by `id ASC`"],
      examples: [
        { input: "(1,NULL,NULL,'a@b'), (2,'@nova','555','n@b')", output: "[[1, 'a@b'], [2, '@nova']]" },
      ],
      initial_code: "-- Return id and first non-NULL contact from slack_handle, phone, email\n",
      expected_output: "[[1, 'a@b'], [2, '@nova']]",
      hidden_tests: buildSqlHarness([
        {
          label: "cascades through 3 fallback columns",
          seedSql: `CREATE TABLE members (id INTEGER, slack_handle TEXT, phone TEXT, email TEXT);
INSERT INTO members VALUES (1, NULL, NULL, 'a@b'), (2, '@nova', '555', 'n@b'), (3, NULL, '555-0199', 'k@b');`,
          expected: [[1, "a@b"], [2, "@nova"], [3, "555-0199"]],
        },
        {
          label: "all slack handles present",
          seedSql: `CREATE TABLE members (id INTEGER, slack_handle TEXT, phone TEXT, email TEXT);
INSERT INTO members VALUES (7, '@ada', NULL, 'ada@b');`,
          expected: [[7, "@ada"]],
        },
      ]),
      hints: ["`COALESCE(a, b, c)` evaluates left-to-right and returns the very first non-NULL argument."],
      xpReward: 40,
    },
  ],
  5: [
    {
      id: "exp-sql-05-d1",
      title: "Practice Drill: Latency Min, Max & Average",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Query `pings(ms)` to return one row with `MIN(ms) AS best_ms`, `MAX(ms) AS worst_ms`, and `ROUND(AVG(ms), 1) AS avg_ms`.",
      constraints: ["Return 3 columns: MIN, MAX, ROUND(AVG, 1)"],
      examples: [{ input: "ms: [10, 20, 35]", output: "[[10, 35, 21.7]]" }],
      initial_code: "-- Return MIN(ms), MAX(ms), and ROUND(AVG(ms), 1) from pings\n",
      expected_output: "[[10, 35, 21.7]]",
      hidden_tests: buildSqlHarness([
        {
          label: "computes min, max, and 1-decimal avg",
          seedSql: `CREATE TABLE pings (ms INTEGER);
INSERT INTO pings VALUES (10), (20), (35);`,
          expected: [[10, 35, 21.7]],
        },
        {
          label: "single ping row",
          seedSql: `CREATE TABLE pings (ms INTEGER);
INSERT INTO pings VALUES (42);`,
          expected: [[42, 42, 42.0]],
        },
      ]),
      hints: ["Write `SELECT MIN(ms) AS best_ms, MAX(ms) AS worst_ms, ROUND(AVG(ms), 1) AS avg_ms FROM pings;`."],
      xpReward: 30,
    },
    {
      id: "exp-sql-05-d2",
      title: "Applied Challenge: Distinct Paying Customers Count",
      difficultyLabel: "APPLIED CHALLENGE",
      assignment:
        "Query `invoices(customer_id, status)` for `status = 'paid'` and return 2 columns: `COUNT(*) AS total_invoices` and `COUNT(DISTINCT customer_id) AS unique_buyers`.",
      constraints: ["Filter `WHERE status = 'paid'`", "Use `COUNT(DISTINCT customer_id)`"],
      examples: [{ input: "paid by cust 1, cust 1, cust 2", output: "[[3, 2]]" }],
      initial_code: "-- Return total_invoices and unique_buyers for paid invoices\n",
      expected_output: "[[3, 2]]",
      hidden_tests: buildSqlHarness([
        {
          label: "counts total paid invoices vs unique buyers",
          seedSql: `CREATE TABLE invoices (customer_id INTEGER, status TEXT);
INSERT INTO invoices VALUES (1, 'paid'), (1, 'paid'), (2, 'paid'), (3, 'void');`,
          expected: [[3, 2]],
        },
        {
          label: "all invoices from same buyer",
          seedSql: `CREATE TABLE invoices (customer_id INTEGER, status TEXT);
INSERT INTO invoices VALUES (9, 'paid'), (9, 'paid');`,
          expected: [[2, 1]],
        },
      ]),
      hints: ["`COUNT(DISTINCT customer_id)` counts each unique buyer only once."],
      xpReward: 40,
    },
  ],
  6: [
    {
      id: "exp-sql-06-d1",
      title: "Practice Drill: Average Score Per Track",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Query `attempts(track, score)` grouped by `track`. Return `track` and `ROUND(AVG(score), 1) AS avg_score`, ordered by `avg_score DESC, track ASC`.",
      constraints: ["Group by `track`", "Round average to 1 decimal place"],
      examples: [{ input: "sql: 90, 80; py: 100", output: "[['py', 100.0], ['sql', 85.0]]" }],
      initial_code: "-- Return track and rounded average score per track\n",
      expected_output: "[['py', 100.0], ['sql', 85.0]]",
      hidden_tests: buildSqlHarness([
        {
          label: "averages per track sorted highest first",
          seedSql: `CREATE TABLE attempts (track TEXT, score INTEGER);
INSERT INTO attempts VALUES ('sql', 90), ('sql', 80), ('py', 100), ('algo', 75), ('algo', 80);`,
          expected: [["py", 100.0], ["sql", 85.0], ["algo", 77.5]],
        },
        {
          label: "empty attempts table",
          seedSql: `CREATE TABLE attempts (track TEXT, score INTEGER);`,
          expected: [],
        },
      ]),
      hints: ["Use `GROUP BY track ORDER BY avg_score DESC, track ASC;`."],
      xpReward: 30,
    },
    {
      id: "exp-sql-06-d2",
      title: "Applied Challenge: Multi-Column Region & Tier Breakdown",
      difficultyLabel: "APPLIED CHALLENGE",
      assignment:
        "Query `accounts(region, tier, mrr)` grouped by BOTH `region, tier`. Return `region, tier, SUM(mrr) AS total_mrr` ordered by `region ASC, total_mrr DESC`.",
      constraints: ["Use `GROUP BY region, tier`", "Order by `region ASC, total_mrr DESC`"],
      examples: [{ input: "EU pro(50+50), EU free(0), US pro(80)", output: "[['EU','pro',100], ['EU','free',0], ['US','pro',80]]" }],
      initial_code: "-- Group by region and tier to compute total_mrr\n",
      expected_output: "[['EU', 'pro', 100], ['EU', 'free', 0], ['US', 'pro', 80]]",
      hidden_tests: buildSqlHarness([
        {
          label: "groups by composite (region, tier)",
          seedSql: `CREATE TABLE accounts (region TEXT, tier TEXT, mrr INTEGER);
INSERT INTO accounts VALUES ('EU', 'pro', 50), ('EU', 'pro', 50), ('EU', 'free', 0), ('US', 'pro', 80);`,
          expected: [["EU", "pro", 100], ["EU", "free", 0], ["US", "pro", 80]],
        },
        {
          label: "single region multiple tiers",
          seedSql: `CREATE TABLE accounts (region TEXT, tier TEXT, mrr INTEGER);
INSERT INTO accounts VALUES ('APAC', 'team', 200), ('APAC', 'pro', 40);`,
          expected: [["APAC", "team", 200], ["APAC", "pro", 40]],
        },
      ]),
      hints: ["List both `region, tier` in both `SELECT` and `GROUP BY`."],
      xpReward: 40,
    },
  ],
  7: [
    {
      id: "exp-sql-07-d1",
      title: "Practice Drill: Duplicate Email Detector",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Query `signups(id, email)` to find every duplicate `email` that appears **more than once** (`HAVING COUNT(*) > 1`). Return `email, COUNT(*) AS occurrences` ordered by `occurrences DESC, email ASC`.",
      constraints: ["Group by `email`", "Filter `HAVING COUNT(*) > 1`"],
      examples: [{ input: "a@x, b@x, a@x", output: "[['a@x', 2]]" }],
      initial_code: "-- Find duplicate emails and their occurrence counts\n",
      expected_output: "[['a@x', 2]]",
      hidden_tests: buildSqlHarness([
        {
          label: "detects emails appearing 2+ times",
          seedSql: `CREATE TABLE signups (id INTEGER, email TEXT);
INSERT INTO signups VALUES (1, 'a@x'), (2, 'b@x'), (3, 'a@x'), (4, 'c@x'), (5, 'c@x'), (6, 'c@x');`,
          expected: [["c@x", 3], ["a@x", 2]],
        },
        {
          label: "all unique emails returns empty",
          seedSql: `CREATE TABLE signups (id INTEGER, email TEXT);
INSERT INTO signups VALUES (1, 'u1@x'), (2, 'u2@x');`,
          expected: [],
        },
      ]),
      hints: ["This is a classic SQL interview question: `GROUP BY email HAVING COUNT(*) > 1`."],
      xpReward: 30,
    },
    {
      id: "exp-sql-07-d2",
      title: "Applied Challenge: High-Rated Active Courses",
      difficultyLabel: "APPLIED CHALLENGE",
      assignment:
        "Query `reviews(course_id, rating, verified)` using ONLY `verified = 1` rows. Group by `course_id` and keep courses with `COUNT(*) >= 3` AND `AVG(rating) >= 4.5`. Return `course_id, ROUND(AVG(rating), 2) AS avg_rating` ordered by `avg_rating DESC, course_id ASC`.",
      constraints: ["Filter `WHERE verified = 1` first", "Use `HAVING COUNT(*) >= 3 AND AVG(rating) >= 4.5`"],
      examples: [{ input: "course 1: [5, 5, 4] -> 4.67", output: "[[1, 4.67]]" }],
      initial_code: "-- Keep verified courses with >= 3 reviews and avg rating >= 4.5\n",
      expected_output: "[[1, 4.67]]",
      hidden_tests: buildSqlHarness([
        {
          label: "filters unverified reviews before checking HAVING",
          seedSql: `CREATE TABLE reviews (course_id INTEGER, rating REAL, verified INTEGER);
INSERT INTO reviews VALUES
  (1, 5, 1), (1, 5, 1), (1, 4, 1),
  (2, 5, 1), (2, 5, 1), (2, 5, 0),
  (3, 4, 1), (3, 4, 1), (3, 4, 1);`,
          expected: [[1, 4.67]],
        },
        {
          label: "exact 4.5 boundary included",
          seedSql: `CREATE TABLE reviews (course_id INTEGER, rating REAL, verified INTEGER);
INSERT INTO reviews VALUES (9, 5, 1), (9, 4.5, 1), (9, 4, 1);`,
          expected: [[9, 4.5]],
        },
      ]),
      hints: ["Course 2 only has 2 verified reviews because the third has `verified = 0`."],
      xpReward: 40,
    },
  ],
  8: [
    {
      id: "exp-sql-08-d1",
      title: "Practice Drill: Score Tier Classifier",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Query `exams(student, score)` and classify each student using `CASE`: `>= 90` -> `'A'`, `>= 75` -> `'B'`, else `'C'`. Return `student, grade` ordered by `student ASC`.",
      constraints: ["Use `CASE WHEN score >= 90 THEN 'A' WHEN score >= 75 THEN 'B' ELSE 'C' END`", "Order by `student ASC`"],
      examples: [{ input: "Ada(95), Kai(80), Zed(60)", output: "[['Ada','A'], ['Kai','B'], ['Zed','C']]" }],
      initial_code: "-- Classify each student into grade 'A', 'B', or 'C'\n",
      expected_output: "[['Ada', 'A'], ['Kai', 'B'], ['Zed', 'C']]",
      hidden_tests: buildSqlHarness([
        {
          label: "classifies A/B/C tiers cleanly",
          seedSql: `CREATE TABLE exams (student TEXT, score INTEGER);
INSERT INTO exams VALUES ('Zed', 60), ('Ada', 95), ('Kai', 75);`,
          expected: [["Ada", "A"], ["Kai", "B"], ["Zed", "C"]],
        },
        {
          label: "exact 90 boundary gets A",
          seedSql: `CREATE TABLE exams (student TEXT, score INTEGER);
INSERT INTO exams VALUES ('Nova', 90), ('Leo', 74);`,
          expected: [["Leo", "C"], ["Nova", "A"]],
        },
      ]),
      hints: ["Always check the highest threshold (`>= 90`) BEFORE the lower threshold (`>= 75`)."],
      xpReward: 30,
    },
    {
      id: "exp-sql-08-d2",
      title: "Applied Challenge: Conditional Revenue Split",
      difficultyLabel: "APPLIED CHALLENGE",
      assignment:
        "Query `txns(kind, amount)` (where `kind` is `'credit'` or `'debit'`) and return a single row with `net_balance` = `SUM(CASE WHEN kind = 'credit' THEN amount ELSE -amount END)`.",
      constraints: ["Use `SUM(CASE WHEN kind = 'credit' THEN amount ELSE -amount END)`"],
      examples: [{ input: "credit 200, debit 50, credit 30", output: "[[180]]" }],
      initial_code: "-- Compute net_balance (credits positive, debits negative)\n",
      expected_output: "[[180]]",
      hidden_tests: buildSqlHarness([
        {
          label: "credits minus debits",
          seedSql: `CREATE TABLE txns (kind TEXT, amount INTEGER);
INSERT INTO txns VALUES ('credit', 200), ('debit', 50), ('credit', 30);`,
          expected: [[180]],
        },
        {
          label: "negative net balance",
          seedSql: `CREATE TABLE txns (kind TEXT, amount INTEGER);
INSERT INTO txns VALUES ('credit', 40), ('debit', 100);`,
          expected: [[-60]],
        },
      ]),
      hints: ["Inside `SUM(...)`, return `amount` for credits and `-amount` for debits."],
      xpReward: 40,
    },
  ],
  9: [
    {
      id: "exp-sql-09-d1",
      title: "Practice Drill: Enrolled Course Roster",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Join `enrollments(student_id, course_name)` with `students(id, full_name)` on `enrollments.student_id = students.id`. Return `students.full_name, enrollments.course_name` ordered by `students.full_name ASC, enrollments.course_name ASC`.",
      constraints: ["Use `INNER JOIN students`", "Order by `full_name ASC, course_name ASC`"],
      examples: [{ input: "Nova -> SQL, Python", output: "[['Nova','Python'], ['Nova','SQL']]" }],
      initial_code: "-- Join enrollments with students to list full_name and course_name\n",
      expected_output: "[['Nova', 'Python'], ['Nova', 'SQL']]",
      hidden_tests: buildSqlHarness([
        {
          label: "matches enrollments to student names",
          seedSql: `CREATE TABLE students (id INTEGER, full_name TEXT);
CREATE TABLE enrollments (student_id INTEGER, course_name TEXT);
INSERT INTO students VALUES (1, 'Nova'), (2, 'Kai');
INSERT INTO enrollments VALUES (1, 'SQL'), (1, 'Python'), (2, 'Algorithms');`,
          expected: [["Kai", "Algorithms"], ["Nova", "Python"], ["Nova", "SQL"]],
        },
        {
          label: "unmatched student excluded by INNER JOIN",
          seedSql: `CREATE TABLE students (id INTEGER, full_name TEXT);
CREATE TABLE enrollments (student_id INTEGER, course_name TEXT);
INSERT INTO students VALUES (1, 'Ghost');`,
          expected: [],
        },
      ]),
      hints: ["Write `SELECT s.full_name, e.course_name FROM enrollments e INNER JOIN students s ON e.student_id = s.id ORDER BY s.full_name ASC, e.course_name ASC;`."],
      xpReward: 30,
    },
    {
      id: "exp-sql-09-d2",
      title: "Applied Challenge: Department Payroll Totals",
      difficultyLabel: "APPLIED CHALLENGE",
      assignment:
        "Join `staff(id, dept_id, salary)` with `departments(id, dept_name)`. Return `d.dept_name` and `SUM(s.salary) AS payroll` grouped by `d.id, d.dept_name`, ordered by `payroll DESC, d.dept_name ASC`.",
      constraints: ["Join `staff` and `departments` on `s.dept_id = d.id`", "Group by `d.id, d.dept_name`"],
      examples: [{ input: "Eng: 150+170=320, Ops: 110", output: "[['Eng', 320], ['Ops', 110]]" }],
      initial_code: "-- Return dept_name and total payroll per department\n",
      expected_output: "[['Eng', 320], ['Ops', 110]]",
      hidden_tests: buildSqlHarness([
        {
          label: "sums salaries per department",
          seedSql: `CREATE TABLE departments (id INTEGER, dept_name TEXT);
CREATE TABLE staff (id INTEGER, dept_id INTEGER, salary INTEGER);
INSERT INTO departments VALUES (1, 'Eng'), (2, 'Ops');
INSERT INTO staff VALUES (1, 1, 150), (2, 1, 170), (3, 2, 110);`,
          expected: [["Eng", 320], ["Ops", 110]],
        },
        {
          label: "tie broken alphabetically",
          seedSql: `CREATE TABLE departments (id INTEGER, dept_name TEXT);
CREATE TABLE staff (id INTEGER, dept_id INTEGER, salary INTEGER);
INSERT INTO departments VALUES (1, 'Sales'), (2, 'Art');
INSERT INTO staff VALUES (1, 1, 100), (2, 2, 100);`,
          expected: [["Art", 100], ["Sales", 100]],
        },
      ]),
      hints: ["Combine `INNER JOIN` with `GROUP BY d.id, d.dept_name`."],
      xpReward: 40,
    },
  ],
  10: [
    {
      id: "exp-sql-10-d1",
      title: "Practice Drill: Anti-Join (Users With Zero Orders)",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Use a `LEFT JOIN` anti-join (`WHERE o.id IS NULL`) between `users(id, handle)` and `orders(id, user_id)` to return `u.handle` for users who have **never** placed an order, ordered by `u.handle ASC`.",
      constraints: ["Use `LEFT JOIN orders o ON o.user_id = u.id`", "Filter `WHERE o.id IS NULL`"],
      examples: [{ input: "users: Nova(1), Kai(2); orders: (10,1)", output: "[['Kai']]" }],
      initial_code: "-- Return handle for users with zero matching rows in orders\n",
      expected_output: "[['Kai']]",
      hidden_tests: buildSqlHarness([
        {
          label: "anti-join returns only zero-order users",
          seedSql: `CREATE TABLE users (id INTEGER, handle TEXT);
CREATE TABLE orders (id INTEGER, user_id INTEGER);
INSERT INTO users VALUES (1, 'Nova'), (2, 'Kai'), (3, 'Aria');
INSERT INTO orders VALUES (10, 1);`,
          expected: [["Aria"], ["Kai"]],
        },
        {
          label: "every user has an order returns empty",
          seedSql: `CREATE TABLE users (id INTEGER, handle TEXT);
CREATE TABLE orders (id INTEGER, user_id INTEGER);
INSERT INTO users VALUES (1, 'Nova');
INSERT INTO orders VALUES (10, 1);`,
          expected: [],
        },
      ]),
      hints: ["After `LEFT JOIN`, unmatched rows have `o.id IS NULL` — filter on that in `WHERE`!"],
      xpReward: 30,
    },
    {
      id: "exp-sql-10-d2",
      title: "Applied Challenge: Course Lesson Count (Including Empty)",
      difficultyLabel: "APPLIED CHALLENGE",
      assignment:
        "LEFT JOIN `tracks(id, title)` with `lessons(id, track_id)`. Return `t.title` and `COUNT(l.id) AS lesson_count` (note: `COUNT(l.id)` ignores NULLs, unlike `COUNT(*)`!) grouped by `t.id, t.title`, ordered by `lesson_count DESC, t.title ASC`.",
      constraints: ["Use `COUNT(l.id)` — NOT `COUNT(*)` — so tracks with 0 lessons show `0` instead of `1`"],
      examples: [{ input: "SQL(2 lessons), Rust(0 lessons)", output: "[['SQL', 2], ['Rust', 0]]" }],
      initial_code: "-- Count lessons per track (0 for empty tracks) using COUNT(l.id)\n",
      expected_output: "[['SQL', 2], ['Rust', 0]]",
      hidden_tests: buildSqlHarness([
        {
          label: "COUNT(l.id) returns 0 for tracks with no lessons",
          seedSql: `CREATE TABLE tracks (id INTEGER, title TEXT);
CREATE TABLE lessons (id INTEGER, track_id INTEGER);
INSERT INTO tracks VALUES (1, 'SQL'), (2, 'Rust');
INSERT INTO lessons VALUES (10, 1), (11, 1);`,
          expected: [["SQL", 2], ["Rust", 0]],
        },
        {
          label: "all tracks empty",
          seedSql: `CREATE TABLE tracks (id INTEGER, title TEXT);
CREATE TABLE lessons (id INTEGER, track_id INTEGER);
INSERT INTO tracks VALUES (1, 'Beta'), (2, 'Alpha');`,
          expected: [["Alpha", 0], ["Beta", 0]],
        },
      ]),
      hints: ["`COUNT(*)` counts the NULL-padded LEFT JOIN row as 1; `COUNT(l.id)` skips NULLs and returns 0!"],
      xpReward: 40,
    },
  ],
  11: [
    {
      id: "exp-sql-11-d1",
      title: "Practice Drill: 3-Way Order Line-Item Revenue",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Join 3 tables: `orders(id, customer)` -> `order_items(order_id, product_id, qty)` -> `products(id, unit_price)`. Return `o.customer` and `SUM(oi.qty * p.unit_price) AS spent` grouped by `o.customer`, ordered by `spent DESC, o.customer ASC`.",
      constraints: ["Chain two `INNER JOIN` clauses across 3 tables", "Multiply `oi.qty * p.unit_price` inside `SUM(...)`"],
      examples: [{ input: "Nova bought 2×$25 + 1×$40 = 90", output: "[['Nova', 90]]" }],
      initial_code: "-- Join orders -> order_items -> products to compute total spent per customer\n",
      expected_output: "[['Nova', 90], ['Kai', 40]]",
      hidden_tests: buildSqlHarness([
        {
          label: "3-way join sums qty * unit_price per customer",
          seedSql: `CREATE TABLE orders (id INTEGER, customer TEXT);
CREATE TABLE products (id INTEGER, unit_price INTEGER);
CREATE TABLE order_items (order_id INTEGER, product_id INTEGER, qty INTEGER);
INSERT INTO orders VALUES (1, 'Nova'), (2, 'Kai');
INSERT INTO products VALUES (10, 25), (20, 40);
INSERT INTO order_items VALUES (1, 10, 2), (1, 20, 1), (2, 20, 1);`,
          expected: [["Nova", 90], ["Kai", 40]],
        },
        {
          label: "customer with multiple orders merges by customer",
          seedSql: `CREATE TABLE orders (id INTEGER, customer TEXT);
CREATE TABLE products (id INTEGER, unit_price INTEGER);
CREATE TABLE order_items (order_id INTEGER, product_id INTEGER, qty INTEGER);
INSERT INTO orders VALUES (1, 'Ada'), (2, 'Ada');
INSERT INTO products VALUES (5, 10);
INSERT INTO order_items VALUES (1, 5, 3), (2, 5, 2);`,
          expected: [["Ada", 50]],
        },
      ]),
      hints: ["Chain `FROM orders o JOIN order_items oi ON oi.order_id = o.id JOIN products p ON p.id = oi.product_id`."],
      xpReward: 35,
    },
    {
      id: "exp-sql-11-d2",
      title: "Applied Challenge: Employees Earning More Than Their Manager",
      difficultyLabel: "APPLIED CHALLENGE",
      assignment:
        "Self-join `employees(id, name, salary, manager_id)` (`e` joined to `m` on `e.manager_id = m.id`) to return `e.name` for every employee whose `e.salary > m.salary`, ordered by `e.name ASC`.",
      constraints: ["Use `INNER JOIN employees m ON e.manager_id = m.id`", "Filter `WHERE e.salary > m.salary`"],
      examples: [{ input: "Boss(120), Star(150, mgr=Boss)", output: "[['Star']]" }],
      initial_code: "-- Classic SQL interview self-join: employees earning strictly more than their manager\n",
      expected_output: "[['Star']]",
      hidden_tests: buildSqlHarness([
        {
          label: "finds employees out-earning their direct manager",
          seedSql: `CREATE TABLE employees (id INTEGER, name TEXT, salary INTEGER, manager_id INTEGER);
INSERT INTO employees VALUES (1, 'Boss', 120, NULL), (2, 'Star', 150, 1), (3, 'Junior', 90, 1), (4, 'Ace', 160, 2);`,
          expected: [["Ace"], ["Star"]],
        },
        {
          label: "no employee earns more than manager",
          seedSql: `CREATE TABLE employees (id INTEGER, name TEXT, salary INTEGER, manager_id INTEGER);
INSERT INTO employees VALUES (1, 'Boss', 200, NULL), (2, 'Dev', 150, 1);`,
          expected: [],
        },
      ]),
      hints: ["`INNER JOIN employees m ON e.manager_id = m.id WHERE e.salary > m.salary ORDER BY e.name ASC;`."],
      xpReward: 45,
    },
  ],
  12: [
    {
      id: "exp-sql-12-d1",
      title: "Practice Drill: Unordered Products with NOT EXISTS",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Query `products(id, name)` to return `name` for products that NEVER appear in `order_items(product_id)` using `WHERE NOT EXISTS (...)`, ordered by `name ASC`.",
      constraints: ["Use `NOT EXISTS (SELECT 1 FROM order_items oi WHERE oi.product_id = p.id)`"],
      examples: [{ input: "Keycap(ordered), Sticker(unordered)", output: "[['Sticker']]" }],
      initial_code: "-- Return names of products that have zero matching rows in order_items\n",
      expected_output: "[['Sticker']]",
      hidden_tests: buildSqlHarness([
        {
          label: "returns only products absent from order_items",
          seedSql: `CREATE TABLE products (id INTEGER, name TEXT);
CREATE TABLE order_items (product_id INTEGER);
INSERT INTO products VALUES (1, 'Keycap'), (2, 'Sticker'), (3, 'Poster');
INSERT INTO order_items VALUES (1), (1);`,
          expected: [["Poster"], ["Sticker"]],
        },
        {
          label: "all products ordered",
          seedSql: `CREATE TABLE products (id INTEGER, name TEXT);
CREATE TABLE order_items (product_id INTEGER);
INSERT INTO products VALUES (1, 'Keycap');
INSERT INTO order_items VALUES (1);`,
          expected: [],
        },
      ]),
      hints: ["`NOT EXISTS` is NULL-safe (unlike `NOT IN`, which breaks if a subquery contains any `NULL`!)."],
      xpReward: 35,
    },
    {
      id: "exp-sql-12-d2",
      title: "Applied Challenge: Highest-Paid Employee(s) via Scalar MAX",
      difficultyLabel: "APPLIED CHALLENGE",
      assignment:
        "Query `staff(name, salary)` to return `name, salary` for ALL employees tied for the maximum salary using `WHERE salary = (SELECT MAX(salary) FROM staff)`, ordered by `name ASC`.",
      constraints: ["Handles multiple ties cleanly via scalar MAX subquery (unlike LIMIT 1)"],
      examples: [{ input: "Ada(190), Kai(190), Leo(140)", output: "[['Ada', 190], ['Kai', 190]]" }],
      initial_code: "-- Return all staff tied for the highest salary\n",
      expected_output: "[['Ada', 190], ['Kai', 190]]",
      hidden_tests: buildSqlHarness([
        {
          label: "returns all employees tied at max salary",
          seedSql: `CREATE TABLE staff (name TEXT, salary INTEGER);
INSERT INTO staff VALUES ('Kai', 190), ('Leo', 140), ('Ada', 190);`,
          expected: [["Ada", 190], ["Kai", 190]],
        },
        {
          label: "single highest earner",
          seedSql: `CREATE TABLE staff (name TEXT, salary INTEGER);
INSERT INTO staff VALUES ('Nova', 220), ('Zed', 180);`,
          expected: [["Nova", 220]],
        },
      ]),
      hints: ["`WHERE salary = (SELECT MAX(salary) FROM staff) ORDER BY name ASC;`."],
      xpReward: 45,
    },
  ],
  13: [
    {
      id: "exp-sql-13-d1",
      title: "Practice Drill: Two-Stage CTE High-Margin Categories",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Using a CTE `cat_margin`, compute `category` and `SUM(revenue - cost) AS profit` from `items(category, revenue, cost)`. Then select `category, profit` where `profit >= 100`, ordered by `profit DESC, category ASC`.",
      constraints: ["Define a `WITH` CTE computing `SUM(revenue - cost) AS profit`"],
      examples: [{ input: "pro: (200-50)=150, merch: (60-40)=20", output: "[['pro', 150]]" }],
      initial_code: "-- Use WITH to compute per-category profit and keep profit >= 100\n",
      expected_output: "[['pro', 150]]",
      hidden_tests: buildSqlHarness([
        {
          label: "keeps categories with profit >= 100",
          seedSql: `CREATE TABLE items (category TEXT, revenue INTEGER, cost INTEGER);
INSERT INTO items VALUES ('pro', 200, 50), ('merch', 60, 40), ('labs', 140, 40);`,
          expected: [["pro", 150], ["labs", 100]],
        },
        {
          label: "no category reaches 100 profit",
          seedSql: `CREATE TABLE items (category TEXT, revenue INTEGER, cost INTEGER);
INSERT INTO items VALUES ('merch', 50, 45);`,
          expected: [],
        },
      ]),
      hints: ["`WITH cat_margin AS (SELECT category, SUM(revenue - cost) AS profit FROM items GROUP BY category)`."],
      xpReward: 35,
    },
    {
      id: "exp-sql-13-d2",
      title: "Applied Challenge: Chained CTEs — Share of Total Revenue (%)",
      difficultyLabel: "APPLIED CHALLENGE",
      assignment:
        "Chain two CTEs: `cat_rev` (`category, SUM(amount) AS rev`) and `grand` (`SUM(amount) AS total`). Return `category` and `ROUND(rev * 100.0 / total, 1) AS pct` ordered by `pct DESC, category ASC`.",
      constraints: ["Multiply by `100.0` (float) to avoid integer division truncation in SQLite!"],
      examples: [{ input: "sql: 75, py: 25 -> 75.0%, 25.0%", output: "[['sql', 75.0], ['py', 25.0]]" }],
      initial_code: "-- Chain two CTEs to compute each category's percentage of total revenue\n",
      expected_output: "[['sql', 75.0], ['py', 25.0]]",
      hidden_tests: buildSqlHarness([
        {
          label: "computes accurate floating-point revenue shares",
          seedSql: `CREATE TABLE orders (category TEXT, amount INTEGER);
INSERT INTO orders VALUES ('sql', 50), ('sql', 25), ('py', 25);`,
          expected: [["sql", 75.0], ["py", 25.0]],
        },
        {
          label: "3-way split rounds to 1 decimal",
          seedSql: `CREATE TABLE orders (category TEXT, amount INTEGER);
INSERT INTO orders VALUES ('a', 10), ('b', 10), ('c', 10);`,
          expected: [["a", 33.3], ["b", 33.3], ["c", 33.3]],
        },
      ]),
      hints: ["Use `100.0 * rev / total` (with `.0`) so SQLite performs float division instead of integer `0`!"],
      xpReward: 45,
    },
  ],
  14: [
    {
      id: "exp-sql-14-d1",
      title: "Practice Drill: Dense Ranking With Ties",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Query `scores(player, pts)` and assign dense ranks (`DENSE_RANK() OVER (ORDER BY pts DESC)`) so tied scores share the exact same rank without gaps (`1, 1, 2`). Return `player, pts, rnk` ordered by `rnk ASC, player ASC`.",
      constraints: ["Use `DENSE_RANK() OVER (ORDER BY pts DESC) AS rnk`"],
      examples: [{ input: "Ada(100), Kai(100), Leo(90)", output: "[['Ada',100,1], ['Kai',100,1], ['Leo',90,2]]" }],
      initial_code: "-- Assign gap-free DENSE_RANK() ordered by pts DESC\n",
      expected_output: "[['Ada', 100, 1], ['Kai', 100, 1], ['Leo', 90, 2]]",
      hidden_tests: buildSqlHarness([
        {
          label: "tied leaders both get rank 1 and next player gets rank 2",
          seedSql: `CREATE TABLE scores (player TEXT, pts INTEGER);
INSERT INTO scores VALUES ('Leo', 90), ('Kai', 100), ('Ada', 100);`,
          expected: [["Ada", 100, 1], ["Kai", 100, 1], ["Leo", 90, 2]],
        },
        {
          label: "strictly distinct scores",
          seedSql: `CREATE TABLE scores (player TEXT, pts INTEGER);
INSERT INTO scores VALUES ('A', 50), ('B', 80);`,
          expected: [["B", 80, 1], ["A", 50, 2]],
        },
      ]),
      hints: ["Unlike `RANK()` (which gives `1, 1, 3`), `DENSE_RANK()` gives `1, 1, 2`."],
      xpReward: 35,
    },
    {
      id: "exp-sql-14-d2",
      title: "Applied Challenge: Latest Event Per User (Deduplication)",
      difficultyLabel: "APPLIED CHALLENGE",
      assignment:
        "Using `WITH` + `ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at DESC) AS rn`, return `user_id, action, created_at` for ONLY the **single most recent** row per `user_id` (`rn = 1`), ordered by `user_id ASC`.",
      constraints: ["Partition by `user_id` and order by `created_at DESC`", "Filter `WHERE rn = 1`"],
      examples: [{ input: "user 1: login(09:00), buy(10:00)", output: "[[1, 'buy', '2026-05-01 10:00']]" }],
      initial_code: "-- Keep only the single latest event per user_id using ROW_NUMBER()\n",
      expected_output: "[[1, 'buy', '2026-05-01 10:00'], [2, 'signup', '2026-05-01 08:00']]",
      hidden_tests: buildSqlHarness([
        {
          label: "picks newest event per user",
          seedSql: `CREATE TABLE user_events (user_id INTEGER, action TEXT, created_at TEXT);
INSERT INTO user_events VALUES
  (1, 'login', '2026-05-01 09:00'),
  (1, 'buy', '2026-05-01 10:00'),
  (2, 'signup', '2026-05-01 08:00');`,
          expected: [
            [1, "buy", "2026-05-01 10:00"],
            [2, "signup", "2026-05-01 08:00"],
          ],
        },
        {
          label: "empty user_events",
          seedSql: `CREATE TABLE user_events (user_id INTEGER, action TEXT, created_at TEXT);`,
          expected: [],
        },
      ]),
      hints: ["This deduplication idiom (`PARTITION BY user_id ORDER BY created_at DESC` -> `WHERE rn = 1`) is used everywhere in data engineering."],
      xpReward: 45,
    },
  ],
  15: [
    {
      id: "exp-sql-15-d1",
      title: "Practice Drill: Partitioned Running Balance Per Account",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Query `ledger(account_id, seq, delta)` and return `account_id, seq, SUM(delta) OVER (PARTITION BY account_id ORDER BY seq) AS balance` ordered by `account_id ASC, seq ASC`.",
      constraints: ["Reset cumulative sum per `account_id` via `PARTITION BY account_id ORDER BY seq`"],
      examples: [{ input: "acct 1: +100, -30 -> 100, 70; acct 2: +50 -> 50", output: "[[1,1,100],[1,2,70],[2,1,50]]" }],
      initial_code: "-- Compute running balance per account_id ordered by seq\n",
      expected_output: "[[1, 1, 100], [1, 2, 70], [2, 1, 50]]",
      hidden_tests: buildSqlHarness([
        {
          label: "independent running totals per account",
          seedSql: `CREATE TABLE ledger (account_id INTEGER, seq INTEGER, delta INTEGER);
INSERT INTO ledger VALUES (1, 1, 100), (1, 2, -30), (2, 1, 50), (2, 2, 25);`,
          expected: [
            [1, 1, 100],
            [1, 2, 70],
            [2, 1, 50],
            [2, 2, 75],
          ],
        },
        {
          label: "single entry",
          seedSql: `CREATE TABLE ledger (account_id INTEGER, seq INTEGER, delta INTEGER);
INSERT INTO ledger VALUES (5, 1, 40);`,
          expected: [[5, 1, 40]],
        },
      ]),
      hints: ["Add `PARTITION BY account_id` inside `OVER (...)` so account 2 starts fresh from 0!"],
      xpReward: 35,
    },
    {
      id: "exp-sql-15-d2",
      title: "Applied Challenge: Detect Consecutive Price Drops with LAG",
      difficultyLabel: "APPLIED CHALLENGE",
      assignment:
        "Using `WITH` + `LAG(price) OVER (ORDER BY day) AS prev_price` on `stock(day, price)`, return `day, price` for days where `price < prev_price`, ordered by `day ASC`.",
      constraints: ["Compute `LAG(price)` in a CTE, then filter `WHERE price < prev_price`"],
      examples: [{ input: "d1:100, d2:110, d3:95, d4:90", output: "[['d3', 95], ['d4', 90]]" }],
      initial_code: "-- Find days where price dropped strictly below the previous day\n",
      expected_output: "[['d3', 95], ['d4', 90]]",
      hidden_tests: buildSqlHarness([
        {
          label: "detects strictly falling price days",
          seedSql: `CREATE TABLE stock (day TEXT, price INTEGER);
INSERT INTO stock VALUES ('d1', 100), ('d2', 110), ('d3', 95), ('d4', 90);`,
          expected: [["d3", 95], ["d4", 90]],
        },
        {
          label: "monotonically rising returns empty",
          seedSql: `CREATE TABLE stock (day TEXT, price INTEGER);
INSERT INTO stock VALUES ('d1', 10), ('d2', 20), ('d3', 20);`,
          expected: [],
        },
      ]),
      hints: ["On day 1, `prev_price` is `NULL`, and `price < NULL` is UNKNOWN (automatically filtered out by `WHERE`)."],
      xpReward: 45,
    },
  ],
  16: [
    {
      id: "exp-sql-16-d1",
      title: "Practice Drill: Unique Email Lookup Index",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Create a `UNIQUE INDEX` on `users(email)` so exact email lookups (`WHERE email = 'nova@devy.io'`) execute via `SEARCH users USING INDEX`.",
      constraints: ["Write `CREATE UNIQUE INDEX idx_users_email ON users (email);`"],
      examples: [{ input: "WHERE email = 'nova@devy.io'", output: "SEARCH users USING INDEX idx_users_email (email=?)" }],
      initial_code: "-- Create a UNIQUE INDEX on users(email)\n",
      expected_output: "SEARCH users USING INDEX",
      hidden_tests: buildSqlHarness([
        {
          label: "email lookup uses index seek",
          seedSql: `CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT, tier TEXT);
INSERT INTO users VALUES (1, 'nova@devy.io', 'pro'), (2, 'kai@devy.io', 'free');`,
          mode: "explain_uses_index",
          explainQuery: "SELECT id, tier FROM users WHERE email = 'nova@devy.io'",
          expected: "SEARCH users USING INDEX ...",
        },
      ]),
      hints: ["Write `CREATE UNIQUE INDEX idx_users_email ON users (email);`."],
      xpReward: 35,
    },
    {
      id: "exp-sql-16-d2",
      title: "Applied Challenge: Covering Index for Status + Created At",
      difficultyLabel: "APPLIED CHALLENGE",
      assignment:
        "Create a composite index on `jobs(status, created_at)` so the worker queue query `SELECT id FROM jobs WHERE status = 'queued' ORDER BY created_at ASC` uses `USING INDEX` / `USING COVERING INDEX`.",
      constraints: ["Put equality column `status` BEFORE sort column `created_at`"],
      examples: [{ input: "WHERE status = 'queued' ORDER BY created_at ASC", output: "SEARCH jobs USING COVERING INDEX ..." }],
      initial_code: "-- Create a composite index on jobs(status, created_at)\n",
      expected_output: "SEARCH jobs USING COVERING INDEX",
      hidden_tests: buildSqlHarness([
        {
          label: "queue poll query uses index without table scan",
          seedSql: `CREATE TABLE jobs (id INTEGER PRIMARY KEY, status TEXT, created_at TEXT, payload TEXT);
INSERT INTO jobs VALUES (1, 'queued', '2026-05-01', '{}'), (2, 'done', '2026-05-02', '{}');`,
          mode: "explain_uses_index",
          explainQuery: "SELECT id FROM jobs WHERE status = 'queued' ORDER BY created_at ASC",
          expected: "SEARCH jobs USING COVERING INDEX ...",
        },
      ]),
      hints: ["Write `CREATE INDEX idx_jobs_status_created ON jobs (status, created_at);`."],
      xpReward: 45,
    },
  ],
};

const SHIFTED_LEGACY_SQL_DRILLS: Record<number, PracticeChallenge[]> = {};
for (const [rawKey, drills] of Object.entries(LEGACY_SQL_PRACTICE_DRILLS)) {
  SHIFTED_LEGACY_SQL_DRILLS[Number(rawKey) + 8] = drills;
}

export const SQL_PRACTICE_DRILLS: Record<number, PracticeChallenge[]> = {
  ...SQL_BEGINNER_PRACTICE_DRILLS,
  ...SHIFTED_LEGACY_SQL_DRILLS,
};
