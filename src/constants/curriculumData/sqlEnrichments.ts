import { SQL_BEGINNER_ENRICHMENTS } from "./sqlBeginnerModules";
import type { EnrichedLessonData } from "./types";

const LEGACY_SQL_ENRICHMENTS: EnrichedLessonData[] = [
  {
    matchTrack: "sql_databases",
    matchOrder: 1,
    matchKeywords: ["select", "where", "order by", "high-reward quests"],
    realWorldUse:
      "Every backend API list endpoint (`GET /items?min_price=10&sort=desc`) translates directly into a SELECT + WHERE + ORDER BY query.",
    analogyTitle: "Filtering & Sorting a Deck of Quest Cards",
    analogyText:
      "SQL processes your query like sorting physical cards on a desk:\n1. **`FROM`** picks the deck (`quests`).\n2. **`WHERE`** discards cards that don't match.\n3. **`SELECT`** keeps only the fields you want to read.\n4. **`ORDER BY`** arranges the remaining cards from highest XP down.",
    cheatSheet: `-- Sibling pattern: filter active items and sort with tie-breaker
SELECT name, rating
FROM books
WHERE in_stock = 1 AND rating >= 4
ORDER BY rating DESC, name ASC;`,
    commonPitfall: {
      title: "Using '==' instead of '=' for equality in SQL",
      wrongCode: "WHERE active == 1",
      rightCode: "WHERE active = 1",
      explanation:
        "Standard SQL uses a single `=` for equality comparisons (unlike Python's `==`).",
    },
    quiz: {
      question: "In what order must WHERE and ORDER BY appear in a SQL query?",
      options: [
        "WHERE comes before ORDER BY",
        "ORDER BY comes before WHERE",
        "Either order works in SQL",
      ],
      correctIndex: 0,
      explanation:
        "SQL requires strict clause syntax: SELECT -> FROM -> WHERE -> ORDER BY -> LIMIT.",
    },
    solutionCode: `SELECT title, xp
FROM quests
WHERE active = 1 AND xp >= 100
ORDER BY xp DESC, title ASC;`,
  },
  {
    matchTrack: "sql_databases",
    matchOrder: 2,
    matchKeywords: ["distinct", "limit", "offset", "pagination"],
    realWorldUse:
      "Powers search pagination, top-10 leaderboards, and dropdown filter lists (`SELECT DISTINCT`) in every web dashboard.",
    analogyTitle: "Flipping to Page 2 of a Ranked Catalog",
    analogyText:
      "`ORDER BY` sorts the entire catalog first, `OFFSET 2` flips past page 1's two entries, and `LIMIT 2` displays only the two entries on page 2.",
    cheatSheet: `-- Sibling pattern: fetch page 2 (size 5) of sorted tracks
SELECT slug, stars
FROM repos
ORDER BY stars DESC, slug ASC
LIMIT 5 OFFSET 5;`,
    commonPitfall: {
      title: "Using LIMIT/OFFSET without a deterministic tie-breaker in ORDER BY",
      wrongCode: "ORDER BY score DESC LIMIT 2 OFFSET 2",
      rightCode: "ORDER BY score DESC, handle ASC LIMIT 2 OFFSET 2",
      explanation:
        "Without a tie-breaker column, rows with equal scores can jump unpredictably across pages!",
    },
    quiz: {
      question: "What does `LIMIT 2 OFFSET 2` return from a 5-row sorted table?",
      options: [
        "Rows #3 and #4 (skips the first 2, returns the next 2)",
        "Rows #1 and #2",
        "Rows #2 and #3",
      ],
      correctIndex: 0,
      explanation:
        "OFFSET 2 skips the first 2 rows (positions 1 and 2), and LIMIT 2 returns the following 2 rows (positions 3 and 4).",
    },
    solutionCode: `SELECT handle, score
FROM players
ORDER BY score DESC, handle ASC
LIMIT 2 OFFSET 2;`,
  },
  {
    matchTrack: "sql_databases",
    matchOrder: 3,
    matchKeywords: ["like", "in", "between", "telemetry"],
    realWorldUse:
      "Log search engines, e-commerce facet filters, and monitoring dashboards rely heavily on IN, BETWEEN, and LIKE prefix matching.",
    analogyTitle: "Three Precision Sieves in One Pass",
    analogyText:
      "Instead of chaining five messy `OR` conditions, `IN` checks a whitelist, `BETWEEN` checks a numeric window (inclusive!), and `LIKE 'PREFIX%'` checks string starts cleanly.",
    cheatSheet: `-- Sibling pattern: filter tickets by queue, priority range, and prefix
SELECT id, subject
FROM tickets
WHERE queue IN ('ops', 'sec')
  AND severity BETWEEN 3 AND 5
  AND subject LIKE 'ALERT%'
ORDER BY id ASC;`,
    commonPitfall: {
      title: "Using '*' instead of '%' as a SQL LIKE wildcard",
      wrongCode: "WHERE message LIKE 'TIMEOUT*'",
      rightCode: "WHERE message LIKE 'TIMEOUT%'",
      explanation:
        "In SQL `LIKE`, `%` matches zero or more characters and `_` matches exactly one character.",
    },
    quiz: {
      question: "Does `status_code BETWEEN 500 AND 599` include 500 and 599?",
      options: [
        "Yes — BETWEEN is inclusive on both endpoints",
        "No — it excludes both 500 and 599",
        "It includes 500 but excludes 599",
      ],
      correctIndex: 0,
      explanation:
        "`BETWEEN a AND b` is equivalent to `>= a AND <= b` — both boundaries are included!",
    },
    solutionCode: `SELECT id, service, status_code
FROM logs
WHERE service IN ('auth', 'payments')
  AND status_code BETWEEN 500 AND 599
  AND message LIKE 'TIMEOUT%'
ORDER BY id ASC;`,
  },
  {
    matchTrack: "sql_databases",
    matchOrder: 4,
    matchKeywords: ["null", "coalesce", "profile defaults"],
    realWorldUse:
      "Soft-delete filters (`deleted_at IS NULL`) and UI display fallbacks (`COALESCE(display_name, username)`) appear in nearly every SaaS database.",
    analogyTitle: "Why Unknown Never Equals Unknown",
    analogyText:
      "Think of `NULL` as a sealed envelope whose contents are unknown. Asking if two sealed envelopes hold the same number (`NULL = NULL`) is UNKNOWN, not TRUE — so SQL uses `IS NULL` to check whether an envelope is empty, and `COALESCE` to hand you a backup value when it is.",
    cheatSheet: `-- Sibling pattern: active records with fallback label
SELECT id, COALESCE(alias, 'Guest') AS label
FROM visitors
WHERE archived_at IS NULL
ORDER BY id ASC;`,
    commonPitfall: {
      title: "Writing '= NULL' instead of 'IS NULL'",
      wrongCode: "WHERE deleted_at = NULL",
      rightCode: "WHERE deleted_at IS NULL",
      explanation:
        "`= NULL` always evaluates to UNKNOWN, returning 0 rows even when NULLs exist!",
    },
    quiz: {
      question: "What does `COALESCE(NULL, 'Fallback', 'Backup')` return?",
      options: ["'Fallback'", "NULL", "'Backup'"],
      correctIndex: 0,
      explanation:
        "`COALESCE` scans its arguments left-to-right and returns the very first non-NULL value.",
    },
    solutionCode: `SELECT id, COALESCE(nickname, 'Anonymous') AS display_name
FROM profiles
WHERE deleted_at IS NULL
ORDER BY id ASC;`,
  },
  {
    matchTrack: "sql_databases",
    matchOrder: 5,
    matchKeywords: ["aggregates", "count", "sum", "avg", "round"],
    realWorldUse:
      "Powers top-line Stripe/SaaS dashboard KPI cards (total orders, GMV, average order value) directly inside the database.",
    analogyTitle: "Squashing a Spreadsheet Into One Summary Row",
    analogyText:
      "Aggregate functions (`COUNT`, `SUM`, `AVG`) read every row that survived `WHERE` and fold them down into a single executive summary row.",
    cheatSheet: `-- Sibling pattern: single-row KPI rollup
SELECT COUNT(*) AS jobs_done, SUM(ms) AS total_ms, ROUND(AVG(ms), 2) AS avg_ms
FROM builds
WHERE state = 'ok';`,
    commonPitfall: {
      title: "Forgetting WHERE before aggregating",
      wrongCode: "SELECT SUM(amount) FROM sales; -- includes refunded rows!",
      rightCode: "SELECT SUM(amount) FROM sales WHERE status = 'paid';",
      explanation:
        "Always filter out canceled/refunded rows in `WHERE` before computing revenue totals or averages.",
    },
    quiz: {
      question: "How does `COUNT(column_name)` differ from `COUNT(*)`?",
      options: [
        "`COUNT(column_name)` skips NULL values in that column, while `COUNT(*)` counts all rows",
        "They are always 100% identical",
        "`COUNT(*)` skips NULL rows automatically",
      ],
      correctIndex: 0,
      explanation:
        "`COUNT(*)` counts every row in the group; `COUNT(col)` counts only rows where `col IS NOT NULL`.",
    },
    solutionCode: `SELECT COUNT(*) AS paid_count,
       SUM(amount) AS total_revenue,
       ROUND(AVG(amount), 2) AS avg_order
FROM sales
WHERE status = 'paid';`,
  },
  {
    matchTrack: "sql_databases",
    matchOrder: 6,
    matchKeywords: ["group by", "category", "rollups"],
    realWorldUse:
      "Used in every analytics chart — revenue by product line, errors by service, and signups by country.",
    analogyTitle: "Sorting Receipts Into Labeled Buckets",
    analogyText:
      "`GROUP BY category` places every receipt into its category bucket, then runs `COUNT(*)` and `SUM(amount)` inside each bucket separately.",
    cheatSheet: `-- Sibling pattern: rollup clicks per channel
SELECT channel, COUNT(*) AS hits, SUM(cost) AS spend
FROM ad_clicks
GROUP BY channel
ORDER BY spend DESC, channel ASC;`,
    commonPitfall: {
      title: "Selecting ungrouped columns alongside aggregates",
      wrongCode: "SELECT id, category, SUM(amount) FROM orders GROUP BY category;",
      rightCode: "SELECT category, COUNT(*), SUM(amount) FROM orders GROUP BY category;",
      explanation:
        "Every column in `SELECT` must either appear in `GROUP BY` or be wrapped inside an aggregate function.",
    },
    quiz: {
      question: "If `orders` has 1,000 rows spanning 4 unique categories, how many rows does `GROUP BY category` return?",
      options: ["At most 4 rows (one per unique category)", "1,000 rows", "1 row"],
      correctIndex: 0,
      explanation:
        "`GROUP BY` collapses all rows sharing the same group key into a single summary row.",
    },
    solutionCode: `SELECT category, COUNT(*) AS order_count, SUM(amount) AS revenue
FROM orders
GROUP BY category
ORDER BY revenue DESC, category ASC;`,
  },
  {
    matchTrack: "sql_databases",
    matchOrder: 7,
    matchKeywords: ["having", "vip", "filtered groups"],
    realWorldUse:
      "Detects abuse/duplicate accounts (`HAVING COUNT(*) > 1`), high-LTV VIP cohorts, and noisy microservices breaching alert thresholds.",
    analogyTitle: "Bouncer at the Door (WHERE) vs Judge After Scoring (HAVING)",
    analogyText:
      "`WHERE` checks each individual receipt BEFORE bucketing (throwing away refunds). `HAVING` inspects each customer's finished bucket AFTER summing their totals.",
    cheatSheet: `-- Sibling pattern: active writers with >= 3 posts and >= 500 likes
SELECT writer_id, COUNT(*) AS post_cnt, SUM(likes) AS total_likes
FROM posts
WHERE draft = 0
GROUP BY writer_id
HAVING COUNT(*) >= 3 AND SUM(likes) >= 500
ORDER BY total_likes DESC;`,
    commonPitfall: {
      title: "Putting COUNT() or SUM() inside WHERE",
      wrongCode: "WHERE status = 'paid' AND SUM(amount) >= 200",
      rightCode: "WHERE status = 'paid' GROUP BY customer_id HAVING SUM(amount) >= 200",
      explanation:
        "Aggregates don't exist yet during `WHERE` — always filter aggregated metrics in `HAVING`!",
    },
    quiz: {
      question: "Why should `status = 'paid'` be placed in `WHERE` instead of `HAVING`?",
      options: [
        "Because `status` is a per-row filter that must exclude refunded rows BEFORE `COUNT(*)` and `SUM()` run",
        "Because `HAVING` cannot filter text columns",
        "They produce identical results either way",
      ],
      correctIndex: 0,
      explanation:
        "Filtering individual rows in `WHERE` ensures refunded orders never inflate `COUNT(*)` or `SUM(amount)`.",
    },
    solutionCode: `SELECT customer_id, COUNT(*) AS order_count, SUM(amount) AS total_spend
FROM purchases
WHERE status = 'paid'
GROUP BY customer_id
HAVING COUNT(*) >= 2 AND SUM(amount) >= 200
ORDER BY total_spend DESC, customer_id ASC;`,
  },
  {
    matchTrack: "sql_databases",
    matchOrder: 8,
    matchKeywords: ["case when", "pivot", "conditional"],
    realWorldUse:
      "Computes conversion funnels, active vs. churned SaaS cohorts, and error-rate ratios in a single fast table pass.",
    analogyTitle: "Two Tally Counters in One Hand",
    analogyText:
      "Instead of running two separate queries (one for active, one for canceled), `SUM(CASE WHEN ... THEN 1 ELSE 0 END)` increments the active counter or canceled counter as SQL scans each row once.",
    cheatSheet: `-- Sibling pattern: count open vs closed bugs per team
SELECT team,
       SUM(CASE WHEN state = 'open' THEN 1 ELSE 0 END) AS open_cnt,
       SUM(CASE WHEN state = 'closed' THEN 1 ELSE 0 END) AS closed_cnt
FROM bugs
GROUP BY team
ORDER BY team ASC;`,
    commonPitfall: {
      title: "Using COUNT(CASE WHEN ... THEN 1 ELSE 0 END) instead of SUM(...)",
      wrongCode: "COUNT(CASE WHEN status = 'active' THEN 1 ELSE 0 END)",
      rightCode: "SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END)",
      explanation:
        "`COUNT()` counts `0` as a non-NULL value! Use `SUM(... THEN 1 ELSE 0 END)` or `COUNT(... THEN 1 END)` without `ELSE 0`.",
    },
    quiz: {
      question: "Why does `COUNT(CASE WHEN status = 'active' THEN 1 ELSE 0 END)` give the wrong answer?",
      options: [
        "`COUNT()` counts every non-NULL value — including `0` — so it counts ALL rows!",
        "`COUNT()` cannot wrap a `CASE` expression",
        "`ELSE 0` throws a syntax error",
      ],
      correctIndex: 0,
      explanation:
        "`0` is NOT NULL, so `COUNT` counts both 1s and 0s! Use `SUM(CASE WHEN ... THEN 1 ELSE 0 END)` to add only the 1s.",
    },
    solutionCode: `SELECT plan,
       SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) AS active_count,
       SUM(CASE WHEN status = 'canceled' THEN 1 ELSE 0 END) AS churned_count
FROM subscriptions
GROUP BY plan
ORDER BY plan ASC;`,
  },
  {
    matchTrack: "sql_databases",
    matchOrder: 9,
    matchKeywords: ["inner join", "normalized", "customers"],
    realWorldUse:
      "Relational databases store users, orders, and invoices in separate tables; INNER JOIN links them cleanly on foreign keys.",
    analogyTitle: "Matching Coat-Check Tickets to Coats",
    analogyText:
      "Each order carries a `customer_id` ticket stub. `INNER JOIN customers c ON o.customer_id = c.id` looks up the matching customer card and pairs both rows side by side.",
    cheatSheet: `-- Sibling pattern: join deployments with services
SELECT d.id, s.name, d.sha
FROM deploys d
INNER JOIN services s ON d.service_id = s.id
WHERE s.env = 'prod'
ORDER BY d.id DESC;`,
    commonPitfall: {
      title: "Selecting an unprefixed column name shared by both tables",
      wrongCode: "SELECT id, name FROM orders o INNER JOIN customers c ON o.customer_id = c.id",
      rightCode: "SELECT o.id, c.name FROM orders o INNER JOIN customers c ON o.customer_id = c.id",
      explanation:
        "When both tables have an `id` column, writing bare `id` triggers `ambiguous column name: id`.",
    },
    quiz: {
      question: "What happens in an `INNER JOIN` when a customer has zero matching rows in `orders`?",
      options: [
        "That customer is excluded from the result set",
        "That customer appears with NULL order columns",
        "SQLite throws an error",
      ],
      correctIndex: 0,
      explanation:
        "`INNER JOIN` returns only pairs that match on BOTH sides; use `LEFT JOIN` to retain unmatched rows.",
    },
    solutionCode: `SELECT o.id, c.name, o.total
FROM orders o
INNER JOIN customers c ON o.customer_id = c.id
WHERE c.tier = 'pro'
ORDER BY o.total DESC, o.id ASC;`,
  },
  {
    matchTrack: "sql_databases",
    matchOrder: 10,
    matchKeywords: ["left join", "anti-join", "zero spend"],
    realWorldUse:
      "Essential for retention reports, billing dashboards showing $0 accounts, and anti-joins finding inactive users or orphan records.",
    analogyTitle: "Attendance Sheet That Keeps Absent Students",
    analogyText:
      "`LEFT JOIN` starts with the full roster of customers on the left and attaches any matching orders on the right. If someone has no orders, their row stays in the list with `NULL` on the right — which `COALESCE(..., 0)` turns into a clean `0`.",
    cheatSheet: `-- Sibling pattern: all channels with total messages (0 if quiet)
SELECT ch.name, COALESCE(SUM(m.bytes), 0) AS volume
FROM channels ch
LEFT JOIN messages m ON m.channel_id = ch.id
GROUP BY ch.id, ch.name
ORDER BY volume DESC, ch.name ASC;`,
    commonPitfall: {
      title: "Filtering a RIGHT-table column in WHERE (accidentally turning LEFT JOIN into INNER JOIN)",
      wrongCode: "LEFT JOIN orders o ON o.customer_id = c.id WHERE o.status = 'paid'",
      rightCode: "LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'paid'",
      explanation:
        "Checking `o.status = 'paid'` in `WHERE` discards the NULL-padded unmatched rows! Put right-table match filters inside `ON`.",
    },
    quiz: {
      question: "Why wrap `SUM(o.total)` with `COALESCE(SUM(o.total), 0)` after a `LEFT JOIN`?",
      options: [
        "Because `SUM()` over NULL unmatched rows returns `NULL` instead of `0`",
        "Because `SUM()` crashes on NULL values",
        "Because SQLite requires COALESCE on every aggregate",
      ],
      correctIndex: 0,
      explanation:
        "SQL's `SUM` ignores NULLs, and summing zero non-NULL values produces `NULL` — `COALESCE(..., 0)` cleanly converts it to `0`.",
    },
    solutionCode: `SELECT c.name, COALESCE(SUM(o.total), 0) AS lifetime_spend
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.id, c.name
ORDER BY lifetime_spend DESC, c.name ASC;`,
  },
  {
    matchTrack: "sql_databases",
    matchOrder: 11,
    matchKeywords: ["self-join", "3-way", "hierarchy", "manager"],
    realWorldUse:
      "Models org charts, nested category trees, comment replies, and multi-hop e-commerce line-item joins (`orders -> items -> products`).",
    analogyTitle: "Putting Two Photocopies of the Same Directory Side by Side",
    analogyText:
      "In a self-join, you open two copies of `employees`: copy `e` (the employee) and copy `m` (their manager). Matching `e.manager_id = m.id` looks up each employee's boss right in the same table!",
    cheatSheet: `-- Sibling pattern: map each category to its parent category name
SELECT c.title AS child, COALESCE(p.title, 'TOP') AS parent
FROM categories c
LEFT JOIN categories p ON c.parent_id = p.id
ORDER BY c.title ASC;`,
    commonPitfall: {
      title: "Using INNER JOIN instead of LEFT JOIN on a hierarchy root",
      wrongCode: "FROM employees e INNER JOIN employees m ON e.manager_id = m.id",
      rightCode: "FROM employees e LEFT JOIN employees m ON e.manager_id = m.id",
      explanation:
        "The CEO has `manager_id IS NULL`, so an `INNER JOIN` drops the CEO completely!",
    },
    quiz: {
      question: "What makes a SQL self-join work without causing ambiguous column errors?",
      options: [
        "Assigning two distinct table aliases (like `e` and `m`) to the same table",
        "Duplicating the table physically on disk first",
        "Using `GROUP BY` on the primary key",
      ],
      correctIndex: 0,
      explanation:
        "Distinct aliases (`employees e` and `employees m`) let SQL treat the two logical copies independently.",
    },
    solutionCode: `SELECT e.name AS employee, COALESCE(m.name, 'CEO') AS manager
FROM employees e
LEFT JOIN employees m ON e.manager_id = m.id
ORDER BY e.name ASC;`,
  },
  {
    matchTrack: "sql_databases",
    matchOrder: 12,
    matchKeywords: ["subqueries", "scalar", "exists", "above-average"],
    realWorldUse:
      "Filters items above dynamic benchmarks (avg/max) and performs NULL-safe semi-joins (`EXISTS` / `NOT EXISTS`) without multiplying rows.",
    analogyTitle: "Asking a Quick Helper Question Inside WHERE",
    analogyText:
      "A scalar subquery `(SELECT AVG(price) FROM products)` computes the benchmark number on the fly, while `EXISTS (...)` asks a simple yes/no question ('was this product ever ordered?') and stops scanning as soon as it finds 1 match!",
    cheatSheet: `-- Sibling pattern: above-average courses that have >= 1 review
SELECT c.title, c.rating
FROM courses c
WHERE c.rating > (SELECT AVG(rating) FROM courses)
  AND EXISTS (SELECT 1 FROM reviews r WHERE r.course_id = c.id)
ORDER BY c.rating DESC;`,
    commonPitfall: {
      title: "Using INNER JOIN instead of EXISTS and accidentally duplicating rows",
      wrongCode: "SELECT p.name, p.price FROM products p JOIN order_items oi ON oi.product_id = p.id",
      rightCode: "SELECT p.name, p.price FROM products p WHERE EXISTS (SELECT 1 FROM order_items oi WHERE oi.product_id = p.id)",
      explanation:
        "Joining to `order_items` repeats a product once per order line; `EXISTS` returns each matching product at most once!",
    },
    quiz: {
      question: "Why is `EXISTS` often safer than `INNER JOIN` when you only want to check whether related rows exist?",
      options: [
        "`EXISTS` never duplicates parent rows even if multiple child rows match",
        "`EXISTS` automatically sorts the output",
        "`INNER JOIN` cannot filter on numeric columns",
      ],
      correctIndex: 0,
      explanation:
        "`EXISTS` is a semi-join: it evaluates to TRUE on the first match without multiplying rows.",
    },
    solutionCode: `SELECT p.name, p.price
FROM products p
WHERE p.price > (SELECT AVG(price) FROM products)
  AND EXISTS (
    SELECT 1
    FROM order_items oi
    WHERE oi.product_id = p.id
  )
ORDER BY p.price DESC, p.name ASC;`,
  },
  {
    matchTrack: "sql_databases",
    matchOrder: 13,
    matchKeywords: ["cte", "with", "pipelines", "store_totals"],
    realWorldUse:
      "CTEs are the standard way analytics engineers (dbt, BigQuery, Postgres, Snowflake) structure complex multi-stage data pipelines cleanly.",
    analogyTitle: "Named Prep Bowls Before Plating the Dish",
    analogyText:
      "Instead of cramming subqueries inside subqueries, `WITH store_totals AS (...)` creates a clean, named prep bowl that the final `SELECT` reads as if it were a real table!",
    cheatSheet: `-- Sibling pattern: users whose total XP beats the average user's total XP
WITH user_xp AS (
    SELECT user_id, SUM(xp) AS total_xp
    FROM runs
    GROUP BY user_id
)
SELECT user_id, total_xp
FROM user_xp
WHERE total_xp > (SELECT AVG(total_xp) FROM user_xp)
ORDER BY total_xp DESC;`,
    commonPitfall: {
      title: "Adding a semicolon between the CTE definition and the main SELECT",
      wrongCode: "WITH t AS (SELECT 1); SELECT * FROM t;",
      rightCode: "WITH t AS (SELECT 1) SELECT * FROM t;",
      explanation:
        "A `WITH` CTE belongs to the single `SELECT` statement immediately following it — never put `;` before the outer `SELECT`!",
    },
    quiz: {
      question: "What is the main advantage of computing `store_totals` in a CTE before filtering above-average stores?",
      options: [
        "You can reference `store_totals` both in `FROM` and in the `AVG(total_sales)` subquery cleanly without repeating the aggregation",
        "CTEs permanently save a new table to disk",
        "CTEs bypass `WHERE` clause syntax rules",
      ],
      correctIndex: 0,
      explanation:
        "A CTE lets you define the grouped intermediate result once and reuse it cleanly in the outer query.",
    },
    solutionCode: `WITH store_totals AS (
    SELECT store, SUM(amount) AS total_sales
    FROM sales
    GROUP BY store
)
SELECT store, total_sales
FROM store_totals
WHERE total_sales > (SELECT AVG(total_sales) FROM store_totals)
ORDER BY total_sales DESC, store ASC;`,
  },
  {
    matchTrack: "sql_databases",
    matchOrder: 14,
    matchKeywords: ["window", "row_number", "rank", "dense_rank", "top-n"],
    realWorldUse:
      "The #1 senior SQL interview pattern: top-K products per category, highest salaries per department, and latest-event deduplication.",
    analogyTitle: "Handing Out Trophy Numbers Inside Each Room",
    analogyText:
      "`PARTITION BY department` splits everyone into separate rooms, and `ORDER BY salary DESC` hands out `#1, #2, #3...` ribbons inside each room WITHOUT merging anyone together. Then the outer `WHERE rnk <= 2` invites only `#1` and `#2` from every room onto the podium!",
    cheatSheet: `-- Sibling pattern: top 3 posts per tag
WITH ranked_posts AS (
    SELECT tag, title, votes,
           ROW_NUMBER() OVER (PARTITION BY tag ORDER BY votes DESC, title ASC) AS rn
    FROM posts
)
SELECT tag, title, votes, rn
FROM ranked_posts
WHERE rn <= 3
ORDER BY tag ASC, rn ASC;`,
    commonPitfall: {
      title: "Trying to filter ROW_NUMBER() directly inside WHERE",
      wrongCode: "SELECT * FROM salaries WHERE ROW_NUMBER() OVER (...) <= 2;",
      rightCode: "WITH ranked AS (SELECT ..., ROW_NUMBER() OVER (...) AS rnk FROM salaries) SELECT * FROM ranked WHERE rnk <= 2;",
      explanation:
        "SQL evaluates `WHERE` BEFORE window functions! Always compute the window rank in a CTE and filter in the outer `SELECT`.",
    },
    quiz: {
      question: "For values `[100, 100, 90]`, what do `ROW_NUMBER()`, `RANK()`, and `DENSE_RANK()` output respectively?",
      options: [
        "ROW_NUMBER: 1,2,3 | RANK: 1,1,3 | DENSE_RANK: 1,1,2",
        "All three output 1,1,2",
        "ROW_NUMBER: 1,1,2 | RANK: 1,2,3 | DENSE_RANK: 1,1,3",
      ],
      correctIndex: 0,
      explanation:
        "`ROW_NUMBER` assigns unique sequential numbers; `RANK` ties then skips; `DENSE_RANK` ties with no gaps!",
    },
    solutionCode: `WITH ranked AS (
    SELECT department,
           employee,
           salary,
           ROW_NUMBER() OVER (
               PARTITION BY department
               ORDER BY salary DESC, employee ASC
           ) AS rnk
    FROM salaries
)
SELECT department, employee, salary, rnk
FROM ranked
WHERE rnk <= 2
ORDER BY department ASC, rnk ASC;`,
  },
  {
    matchTrack: "sql_databases",
    matchOrder: 15,
    matchKeywords: ["running total", "lag", "lead", "time-series"],
    realWorldUse:
      "Drives Stripe MRR cumulative curves, bank ledger running balances, and day-over-day growth/retention deltas in production analytics.",
    analogyTitle: "Odometer (SUM OVER) + Rearview Mirror (LAG)",
    analogyText:
      "`SUM(revenue) OVER (ORDER BY day)` acts like a car's cumulative odometer as it drives forward through time, while `LAG(revenue) OVER (ORDER BY day)` looks in the rearview mirror at yesterday's row to compute today's change!",
    cheatSheet: `-- Sibling pattern: cumulative downloads & daily delta
SELECT dt,
       downloads,
       SUM(downloads) OVER (ORDER BY dt) AS cum_downloads,
       COALESCE(downloads - LAG(downloads) OVER (ORDER BY dt), 0) AS diff
FROM app_metrics
ORDER BY dt ASC;`,
    commonPitfall: {
      title: "Leaving NULL on the first row's LAG() subtraction",
      wrongCode: "revenue - LAG(revenue) OVER (ORDER BY day) AS delta_prev",
      rightCode: "COALESCE(revenue - LAG(revenue) OVER (ORDER BY day), 0) AS delta_prev",
      explanation:
        "Row 1 has no previous row, so `LAG(...)` is `NULL` and `revenue - NULL` evaluates to `NULL` unless wrapped in `COALESCE(..., 0)`.",
    },
    quiz: {
      question: "What does `LAG(revenue) OVER (ORDER BY day)` return on the very first day?",
      options: ["NULL (unless you provide a default or wrap with COALESCE)", "0 automatically", "The last day's revenue"],
      correctIndex: 0,
      explanation:
        "With no preceding row, `LAG(col)` defaults to `NULL` (you can also pass a 3rd arg `LAG(col, 1, col)` or wrap in `COALESCE`).",
    },
    solutionCode: `SELECT day,
       revenue,
       SUM(revenue) OVER (ORDER BY day) AS running_total,
       COALESCE(revenue - LAG(revenue) OVER (ORDER BY day), 0) AS delta_prev
FROM daily_revenue
ORDER BY day ASC;`,
  },
  {
    matchTrack: "sql_databases",
    matchOrder: 16,
    matchKeywords: ["index", "explain query plan", "b-tree", "optimization"],
    realWorldUse:
      "Composite B-Tree indexing is the single highest-leverage backend performance skill — often turning 4-second table scans into < 2ms seeks.",
    analogyTitle: "Phone Book Sorted by Last Name, Then First Name",
    analogyText:
      "A composite index `(user_id, event_type, created_at)` works like a phone book sorted by `(last_name, first_name)`. You can jump straight to `user_id = 42`, then narrow to `'purchase'`, and read rows already sorted by `created_at` — zero full scan!",
    cheatSheet: `-- Sibling pattern: composite B-Tree index (equality cols first, range/sort col last)
CREATE INDEX idx_logs_tenant_level_ts ON logs (tenant_id, level, ts);`,
    commonPitfall: {
      title: "Putting the range/timestamp column FIRST in a composite index",
      wrongCode: "CREATE INDEX idx_bad ON events (created_at, user_id, event_type);",
      rightCode: "CREATE INDEX idx_good ON events (user_id, event_type, created_at);",
      explanation:
        "Follow the **Equality -> Range/Sort (ERS)** rule: put `=` columns first so the B-Tree narrows directly to one user's sorted timeline!",
    },
    quiz: {
      question: "For `WHERE user_id = 42 AND event_type = 'purchase' ORDER BY created_at DESC`, which index column order follows the Equality-first rule?",
      options: [
        "(user_id, event_type, created_at)",
        "(created_at, event_type, user_id)",
        "(created_at, user_id, event_type)",
      ],
      correctIndex: 0,
      explanation:
        "Putting equality predicates (`user_id`, `event_type`) first lets the B-Tree seek directly into the contiguous slice already ordered by `created_at`!",
    },
    solutionCode: `CREATE INDEX idx_events_user_type_created
ON events (user_id, event_type, created_at);`,
  },

  // =========================================================================
  // 4 SQL CHAPTER BOSS RECAP ENRICHMENTS (#101..#104)
  // =========================================================================
  {
    matchTrack: "sql_databases",
    matchOrder: 101,
    matchKeywords: ["chapter i sql recap", "query mastery"],
    realWorldUse:
      "Combines production filtering, NULL safety, pattern matching, and deterministic pagination into one real-world API query.",
    analogyTitle: "Full Query Foundations Pipeline",
    analogyText:
      "Stack `WHERE` (NULL check + `IN` + `LIKE`), `COALESCE` display fallback, `ORDER BY` tie-breaking, and `LIMIT` in strict SQL clause order.",
    cheatSheet: `-- Sibling recap pattern: clean active filtered page
SELECT id, COALESCE(alias, 'Unknown') AS label, priority
FROM alerts
WHERE resolved_at IS NULL AND team IN ('core', 'edge') AND code LIKE 'ERR%'
ORDER BY priority DESC, id ASC
LIMIT 3;`,
    quiz: {
      question: "Which clause runs LAST when SQL builds the final output rows?",
      options: ["LIMIT / OFFSET", "WHERE", "FROM"],
      correctIndex: 0,
      explanation:
        "SQL filters (`WHERE`), projects (`SELECT`), sorts (`ORDER BY`), and finally slices with `LIMIT / OFFSET`.",
    },
    solutionCode: `SELECT id, COALESCE(nickname, 'Player') AS display_name, xp
FROM players
WHERE banned_at IS NULL
  AND region IN ('US', 'EU')
  AND handle LIKE 'dev_%'
ORDER BY xp DESC, id ASC
LIMIT 3;`,
  },
  {
    matchTrack: "sql_databases",
    matchOrder: 102,
    matchKeywords: ["chapter ii sql recap", "analytics rollup"],
    realWorldUse:
      "Mirrors executive SaaS cohort and conversion dashboards built with GROUP BY, HAVING, and conditional CASE pivots.",
    analogyTitle: "One-Pass Executive Dashboard",
    analogyText:
      "Filter valid rows in `WHERE`, group by segment, pivot wins vs. failures with `SUM(CASE WHEN ...)`, and filter small segments with `HAVING`.",
    cheatSheet: `-- Sibling recap pattern: qualified regional conversion rollup
SELECT country,
       COUNT(*) AS total,
       SUM(CASE WHEN converted = 1 THEN 1 ELSE 0 END) AS wins
FROM leads
WHERE spam = 0
GROUP BY country
HAVING COUNT(*) >= 2
ORDER BY wins DESC, country ASC;`,
    quiz: {
      question: "When combining `WHERE`, `GROUP BY`, and `HAVING`, which runs first?",
      options: [
        "`WHERE` filters raw rows -> `GROUP BY` buckets them -> `HAVING` filters buckets",
        "`HAVING` runs before `WHERE`",
        "`GROUP BY` runs before `WHERE`",
      ],
      correctIndex: 0,
      explanation:
        "`WHERE` always removes unwanted raw rows before groups and aggregates are formed.",
    },
    solutionCode: `SELECT channel,
       COUNT(*) AS total_orders,
       SUM(CASE WHEN status = 'paid' THEN amount ELSE 0 END) AS paid_revenue
FROM checkout_events
WHERE is_test = 0
GROUP BY channel
HAVING COUNT(*) >= 2 AND SUM(CASE WHEN status = 'paid' THEN amount ELSE 0 END) >= 100
ORDER BY paid_revenue DESC, channel ASC;`,
  },
  {
    matchTrack: "sql_databases",
    matchOrder: 103,
    matchKeywords: ["chapter iii sql recap", "relational report"],
    realWorldUse:
      "Joins normalized customer, order, and line-item tables while safely preserving zero-order accounts via LEFT JOIN + COALESCE.",
    analogyTitle: "Stitching Normalized Tables Without Losing Quiet Users",
    analogyText:
      "Anchor your `FROM` clause on the primary entity (`customers`), `LEFT JOIN` to `orders` (keeping paid status inside `ON`!), and aggregate with `COALESCE`.",
    cheatSheet: `-- Sibling recap pattern: every org with paid invoice totals
SELECT o.name, COUNT(i.id) AS paid_cnt, COALESCE(SUM(i.total), 0) AS paid_sum
FROM orgs o
LEFT JOIN invoices i ON i.org_id = o.id AND i.paid = 1
GROUP BY o.id, o.name
ORDER BY paid_sum DESC, o.name ASC;`,
    quiz: {
      question: "To keep customers with 0 paid orders in a `LEFT JOIN orders o`, where MUST `o.status = 'paid'` go?",
      options: [
        "Inside the `ON` clause (`ON o.customer_id = c.id AND o.status = 'paid'`)",
        "Inside the `WHERE` clause (`WHERE o.status = 'paid'`)",
        "Inside `ORDER BY`",
      ],
      correctIndex: 0,
      explanation:
        "Putting `o.status = 'paid'` in `WHERE` rejects `o.status IS NULL` rows and secretly converts your LEFT JOIN into an INNER JOIN!",
    },
    solutionCode: `SELECT c.name,
       COUNT(o.id) AS paid_orders,
       COALESCE(SUM(o.total), 0) AS paid_spend
FROM customers c
LEFT JOIN orders o
  ON o.customer_id = c.id AND o.status = 'paid'
GROUP BY c.id, c.name
ORDER BY paid_spend DESC, c.name ASC;`,
  },
  {
    matchTrack: "sql_databases",
    matchOrder: 104,
    matchKeywords: ["chapter iv sql recap", "principal sql", "capstone"],
    realWorldUse:
      "Combines multi-step CTEs, JOINs, and Window Ranking — the exact blueprint of Staff Data / Backend Engineering SQL take-homes.",
    analogyTitle: "Two-Stage CTE + Window Podium",
    analogyText:
      "Stage 1 (`customer_spend` CTE) joins & sums each customer's paid spend per region. Stage 2 (`ranked` CTE) assigns `ROW_NUMBER() OVER (PARTITION BY region ORDER BY spend DESC, name ASC)`. The outer query crowns the #1 spender in every region!",
    cheatSheet: `-- Sibling recap pattern: #1 top scorer per guild via 2 CTEs
WITH guild_totals AS (
    SELECT g.name AS guild, m.handle, SUM(r.pts) AS pts
    FROM guilds g
    JOIN members m ON m.guild_id = g.id
    JOIN runs r ON r.member_id = m.id
    GROUP BY g.name, m.handle
),
ranked AS (
    SELECT guild, handle, pts,
           ROW_NUMBER() OVER (PARTITION BY guild ORDER BY pts DESC, handle ASC) AS rn
    FROM guild_totals
)
SELECT guild, handle, pts
FROM ranked
WHERE rn = 1
ORDER BY guild ASC;`,
    quiz: {
      question: "Why use TWO chained CTEs (`customer_spend` then `ranked`) for 'Top spender per region'?",
      options: [
        "CTE 1 aggregates spend per customer (`GROUP BY`), CTE 2 ranks within each region (`ROW_NUMBER() OVER`), and the outer SELECT filters `rn = 1` cleanly",
        "SQLite forbids `JOIN` and `GROUP BY` in the same query",
        "Because `ORDER BY` only works inside CTEs",
      ],
      correctIndex: 0,
      explanation:
        "Separating aggregation, window ranking, and top-N filtering into chained CTEs keeps complex production SQL crystal-clear and bug-free!",
    },
    solutionCode: `WITH customer_spend AS (
    SELECT c.region, c.name, SUM(o.amount) AS total_spend
    FROM customers c
    INNER JOIN orders o ON o.customer_id = c.id
    WHERE o.status = 'paid'
    GROUP BY c.region, c.id, c.name
),
ranked AS (
    SELECT region,
           name,
           total_spend,
           ROW_NUMBER() OVER (
               PARTITION BY region
               ORDER BY total_spend DESC, name ASC
           ) AS rn
    FROM customer_spend
)
SELECT region, name, total_spend
FROM ranked
WHERE rn = 1
ORDER BY region ASC;`,
  },
];

export const SQL_ENRICHMENTS: EnrichedLessonData[] = [
  ...SQL_BEGINNER_ENRICHMENTS,
  ...LEGACY_SQL_ENRICHMENTS.map((item) => ({
    ...item,
    matchOrder:
      item.matchOrder === undefined
        ? undefined
        : item.matchOrder >= 100
          ? item.matchOrder + 2
          : item.matchOrder + 8,
  })),
];
