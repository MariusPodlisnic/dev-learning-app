import type { ReadingArticle } from "./types";

export const DATABASES_AND_ARCHITECTURE_ARTICLES: readonly ReadingArticle[] = [
  // ── SUBJECT 3: DATABASES & STORAGE ENGINES (4) ──
  {
    id: "btree-indexes",
    subjectId: "databases",
    title: "How B-Tree Indexes Make Queries 1,000× Faster",
    readMinutes: 4,
    tldr: "Without an index, a database reads every single row on disk (O(n)). A B-Tree index keeps keys sorted in a shallow, wide tree so finding 1 row out of 10 million takes just 3–4 disk hops (O(log n)).",
    sections: [
      {
        heading: "Why Table Scans Collapse at Scale",
        body: "When a table has 100 rows, scanning every row takes microseconds. At 10 million rows, a full table scan reads gigabytes off disk on every query, pinning CPU and disk I/O at 100%.",
      },
      {
        heading: "Wide, Shallow Trees Designed for Disks",
        body: "Unlike binary trees (2 children per node), B-Tree nodes pack hundreds of sorted keys into one 8 KB disk page. That keeps the tree only 3 or 4 levels tall even for millions of rows — and linked leaf pages make range queries (`BETWEEN`, `ORDER BY`) instant too.",
        bullets: [
          "Reads get dramatically faster, while INSERT/UPDATE pay a tiny cost to keep the index sorted.",
          "Composite index `(user_id, created_at)` works for `user_id` alone, but not `created_at` alone (leftmost prefix rule).",
        ],
      },
    ],
    diagram: {
      kind: "toggle_compare",
      title: "Full Table Scan vs B-Tree Index Lookup",
      subtitle: "Toggle between unindexed and indexed lookups on a 10,000,000-row users table.",
      modes: [
        {
          id: "scan",
          label: "Full Table Scan",
          badge: "O(n) · SLOW",
          summary:
            "Database loads page after page from disk, inspecting every single row until it checks all 10 million.",
          blocks: [
            { title: "Pages Read", value: "~125,000 disk pages", tone: "warn" },
            { title: "Rows Checked", value: "10,000,000 rows", tone: "warn" },
            { title: "Write Cost", value: "Lowest (append only)", tone: "neutral" },
          ],
          metric: "~1,800 ms",
        },
        {
          id: "btree",
          label: "B-Tree Index",
          badge: "O(log n) · FAST",
          summary:
            "Root -> Branch -> Leaf -> Row pointer. Eliminates 99.999% of the table in 4 tiny page reads.",
          blocks: [
            { title: "Pages Read", value: "4 disk pages (often cached)", tone: "accent" },
            { title: "Rows Checked", value: "1 exact match", tone: "accent" },
            { title: "Range Queries", value: "Walks linked leaf nodes cleanly", tone: "neutral" },
          ],
          metric: "~0.4 ms",
        },
      ],
    },
    whyItMatters:
      "Adding the right index (and checking `EXPLAIN ANALYZE`) turns sluggish production dashboards into sub-millisecond experiences.",
    commonMyth:
      "Indexing every column is NOT free — every extra index slows down writes, consumes RAM/disk, and can even confuse the query planner.",
    keywords: ["btree", "database", "index", "sql", "postgres", "sqlite", "performance"],
  },
  {
    id: "sql-vs-nosql",
    subjectId: "databases",
    title: "SQL vs NoSQL (and When to Pick Each)",
    readMinutes: 4,
    tldr: "Relational SQL databases enforce clean schemas, joins, and transactions; NoSQL stores trade strict relations for specialized shapes like documents, key-value caches, or wide-column logs.",
    sections: [
      {
        heading: "Start With Your Access Patterns",
        body: "Most apps have deeply connected data: users own orders, orders contain items, items belong to categories. Relational databases (PostgreSQL, SQLite, MySQL) shine here because you store each fact once and join it cleanly in any direction.",
      },
      {
        heading: "Where Specialized NoSQL Wins",
        body: "NoSQL isn't one thing — it's an umbrella covering Key-Value stores (Redis), Document stores (MongoDB), Wide-Column engines (Cassandra), and Graph DBs (Neo4j). Each trades relational joins for extreme speed or horizontal scale on one specific shape of data.",
      },
    ],
    diagram: {
      kind: "matrix_grid",
      title: "Database Paradigm Picker",
      subtitle: "Click a storage model to inspect its sweet spot and trade-offs.",
      options: [
        {
          id: "sql",
          title: "Relational (SQL)",
          badge: "DEFAULT PICK",
          bestFor: "Core app data, billing, auth, analytics, complex joins",
          tradeoff: "Horizontal write sharding takes extra architectural work",
          highlight: "Pick Postgres/SQLite by default — it even handles JSONB cleanly.",
        },
        {
          id: "kv",
          title: "Key-Value (Redis)",
          badge: "IN-MEMORY",
          bestFor: "Session caches, rate limiters, leaderboards, pub/sub",
          tradeoff: "RAM-bound and limited to key-based lookups",
          highlight: "Pick alongside SQL for sub-millisecond hot reads & counters.",
        },
        {
          id: "doc",
          title: "Document (Mongo)",
          badge: "FLEXIBLE JSON",
          bestFor: "Self-contained catalogs, CMS pages, rapidly evolving schemas",
          tradeoff: "Cross-document joins and denormalized updates get messy",
          highlight: "Pick when records are read/written together as one nested tree.",
        },
        {
          id: "wide",
          title: "Wide-Column",
          badge: "MASSIVE WRITES",
          bestFor: "IoT telemetry, time-series logs, petabyte event ingestion",
          tradeoff: "Queries must match pre-designed partition keys",
          highlight: "Pick when write volume exceeds what a single primary can absorb.",
        },
      ],
    },
    whyItMatters:
      "Choosing a boring, rock-solid SQL database early avoids painful data-integrity bugs — and you can always pair it with Redis or a search index later.",
    commonMyth:
      "SQL databases don't 'fail to scale' — modern Postgres handles terabytes and tens of thousands of queries per second on a single well-tuned box with read replicas.",
    keywords: ["sql", "nosql", "postgres", "redis", "mongodb", "database", "schema"],
  },
  {
    id: "acid-transactions",
    subjectId: "databases",
    title: "ACID Transactions, Locks & Isolation Levels",
    readMinutes: 5,
    tldr: "ACID transactions bundle multiple reads and writes into one all-or-nothing unit so crashes and simultaneous users never leave half-finished money transfers or oversold tickets.",
    sections: [
      {
        heading: "What ACID Guarantees",
        body: "When Alice sends $50 to Bob, subtracting $50 from Alice and adding $50 to Bob must succeed together or fail together. Atomicity rolls back partial work, Consistency enforces constraints, Isolation hides half-baked writes from other users, and Durability writes to a Write-Ahead Log (WAL) on disk before replying OK.",
      },
      {
        heading: "Isolation Levels & Race Conditions",
        body: "Two checkout requests reading '1 seat left' at the exact same millisecond can both think they won. Databases use row locks (`SELECT ... FOR UPDATE`), optimistic version checks, or MVCC snapshots to prevent lost updates without freezing the whole table.",
      },
    ],
    diagram: {
      kind: "pipeline_steps",
      title: "Anatomy of a Safe Bank Transfer Transaction",
      subtitle: "Step through how ACID protects a $50 transfer even if the server crashes mid-way.",
      steps: [
        {
          label: "BEGIN",
          badge: "STEP 01",
          detail:
            "Starts an atomic transaction block and captures a consistent MVCC snapshot for this session.",
          metric: "Isolated view",
        },
        {
          label: "Lock & Debit",
          badge: "STEP 02",
          detail:
            "Locks Alice's row, verifies balance >= $50, and deducts $50. Other readers still see the old balance.",
          metric: "Row lock",
        },
        {
          label: "Credit Bob",
          badge: "STEP 03",
          detail:
            "Adds $50 to Bob's row. If any constraint fails or power cuts here, both changes cleanly ROLLBACK.",
          metric: "All-or-nothing",
        },
        {
          label: "WAL Commit",
          badge: "STEP 04",
          detail:
            "Appends the commit record to the durable Write-Ahead Log on disk, releases locks, and exposes the new state.",
          metric: "Crash-safe",
        },
      ],
    },
    whyItMatters:
      "Every payment, inventory counter, coupon redemption, and streak shield relies on transactions to stay accurate under concurrent traffic.",
    commonMyth:
      "Default SQL isolation (`Read Committed`) does NOT automatically prevent check-then-act race conditions — you still need atomic `UPDATE ... WHERE stock > 0` or `SELECT FOR UPDATE`.",
    keywords: ["acid", "transactions", "locks", "mvcc", "wal", "isolation", "race condition"],
  },
  {
    id: "caching-strategies",
    subjectId: "databases",
    title: "Caching Strategies & Eviction Policies",
    readMinutes: 4,
    tldr: "Caching keeps hot answers in RAM so your database breathes easy — but the real craft is choosing TTLs, invalidation rules, and eviction policies (like LRU) so data never goes dangerously stale.",
    sections: [
      {
        heading: "Cache-Aside vs Write-Through",
        body: "In Cache-Aside (the most common pattern), your app checks Redis first; on a miss, it queries the DB and fills the cache with a TTL. In Write-Through, every DB write immediately updates the cache too, trading slightly slower writes for always-fresh reads.",
      },
      {
        heading: "Eviction & Thundering Herds",
        body: "RAM is finite, so caches evict entries using policies like LRU (Least Recently Used) or LFU (Least Frequently Used). Watch out for cache stampedes: when a viral key expires, thousands of simultaneous misses can slam the DB unless you add jittered TTLs or single-flight request coalescing.",
      },
    ],
    diagram: {
      kind: "toggle_compare",
      title: "Cache-Aside Hit vs Cache Miss + Stampede Guard",
      subtitle: "Switch between a hot cache hit and a safe miss backfill flow.",
      modes: [
        {
          id: "hit",
          label: "Cache Hit",
          badge: "95%+ TRAFFIC",
          summary:
            "Key exists in in-memory Redis and hasn't expired — app returns JSON immediately without touching the primary database.",
          blocks: [
            { title: "Redis Lookup", value: "GET profile:42 -> HIT", tone: "accent" },
            { title: "Database Load", value: "0 queries executed", tone: "accent" },
            { title: "Eviction Rule", value: "LRU promotes key to MRU head", tone: "neutral" },
          ],
          metric: "~1.2 ms",
        },
        {
          id: "miss",
          label: "Miss + Backfill",
          badge: "TTL + JITTER",
          summary:
            "Single-flight lock fetches once from Postgres, stores result with randomized TTL jitter, and unblocks waiting readers.",
          blocks: [
            { title: "Redis Lookup", value: "GET profile:42 -> MISS", tone: "warn" },
            { title: "DB Query", value: "1 coalesced SELECT query", tone: "neutral" },
            { title: "Cache Fill", value: "SETEX 300s + rand(0..30s)", tone: "accent" },
          ],
          metric: "~18 ms once",
        },
      ],
    },
    whyItMatters:
      "A single well-placed cache layer can cut database bills by 80% and keep response times silky smooth during traffic spikes.",
    commonMyth:
      "Caching does not fix bad queries — if a cold miss takes 10 seconds, a cache restart or stampede can still bring your service down.",
    keywords: ["cache", "redis", "lru", "ttl", "invalidation", "stampede", "performance"],
  },

  // ── SUBJECT 4: SOFTWARE ENGINEERING & ARCHITECTURE (4) ──
  {
    id: "git-internals",
    subjectId: "architecture",
    title: "Git Internals: Commits, Trees, Blobs & Rebase",
    readMinutes: 4,
    tldr: "Git isn't a pile of diffs — it's a content-addressed graph of immutable snapshots. Branches are just tiny 41-byte sticky notes pointing at a commit SHA.",
    sections: [
      {
        heading: "Three Objects Rule Everything",
        body: "Inside `.git/objects`, Git stores three simple building blocks keyed by their SHA hash: a Blob holds raw file bytes, a Tree maps filenames to Blob/Tree hashes (like a folder), and a Commit wraps a root Tree plus author metadata and a pointer to its parent commit(s).",
      },
      {
        heading: "Why Branching Is Instant & Rebase Rewrites History",
        body: "Creating a branch only writes one 40-character hash into `.git/refs/heads/`. Merging ties two parent histories together with a merge commit; Rebasing replays your commits onto a new base, producing brand-new commit hashes and a clean linear timeline.",
        bullets: [
          "Never rebase commits you've already pushed to a shared team branch.",
          "Accidentally reset something? `git reflog` remembers where HEAD pointed for 30+ days.",
        ],
      },
    ],
    diagram: {
      kind: "layered_stack",
      title: "Inside a Git Snapshot Graph",
      subtitle: "Click each layer from branch pointer down to raw file content.",
      layers: [
        {
          label: "Branch Ref (HEAD -> main)",
          badge: "41 BYTES",
          scalePct: 24,
          detail:
            "A plain text file containing the latest commit's SHA hash. Switching branches simply moves HEAD.",
          metric: "Instant O(1)",
        },
        {
          label: "Commit Object",
          badge: "SNAPSHOT + PARENT",
          scalePct: 50,
          detail:
            "Stores root Tree SHA, parent commit SHA(s), author, timestamp, and your commit message.",
          metric: "Immutable SHA",
        },
        {
          label: "Tree Object",
          badge: "DIRECTORY MAP",
          scalePct: 76,
          detail:
            "Lists filenames, file permissions, and hashes of Blobs or nested sub-Trees. Unchanged folders are reused!",
          metric: "Deduplicated",
        },
        {
          label: "Blob Object",
          badge: "COMPRESSED BYTES",
          scalePct: 100,
          detail:
            "Zlib-compressed file contents hashed by content — identical files across commits share one single Blob.",
          metric: "Content-addressed",
        },
      ],
    },
    whyItMatters:
      "Once you see branches as movable pointers on an immutable commit graph, `merge`, `rebase`, `cherry-pick`, and `reflog` stop feeling scary forever.",
    commonMyth:
      "Git does NOT store only line-by-line diffs per commit — every commit logically points to a full snapshot of the project (deduplicating unchanged files automatically).",
    keywords: ["git", "commit", "branch", "rebase", "merge", "reflog", "sha", "version control"],
  },
  {
    id: "monolith-microservices-queues",
    subjectId: "architecture",
    title: "Monoliths vs Microservices vs Event Queues",
    readMinutes: 4,
    tldr: "A clean modular monolith is the fastest way to ship and refactor; microservices solve organizational scale (many independent teams) at the cost of network complexity, while queues decouple slow background work.",
    sections: [
      {
        heading: "Start Modular, Split Only When It Hurts",
        body: "In a modular monolith, billing, auth, and lessons live in clean code boundaries inside one deployable unit. Function calls stay in-memory (nanoseconds, type-checked, single DB transaction) instead of crossing unreliable networks.",
      },
      {
        heading: "Queues: The Secret Weapon of Both",
        body: "Whether you run a monolith or 50 services, slow jobs like sending welcome emails, generating PDFs, or resizing videos shouldn't block an HTTP request. Dropping a message onto a durable queue lets workers retry safely in the background.",
      },
    ],
    diagram: {
      kind: "matrix_grid",
      title: "Backend Architecture Trade-Off Map",
      subtitle: "Click an architecture style to compare operational cost and ideal team size.",
      options: [
        {
          id: "monolith",
          title: "Modular Monolith",
          badge: "FASTEST START",
          bestFor: "Startups & small-to-mid teams shipping rapidly with 1 codebase",
          tradeoff: "All modules deploy together; requires discipline to keep clean boundaries",
          highlight: "Pick first — easy debugging, atomic DB transactions, low infra cost.",
        },
        {
          id: "microservices",
          title: "Microservices",
          badge: "ORG SCALE",
          bestFor: "Large orgs needing independent deploys, languages, and scaling per domain",
          tradeoff: "Network latency, distributed tracing, partial failures, DevOps overhead",
          highlight: "Pick when independent team velocity outweighs distributed complexity.",
        },
        {
          id: "queues",
          title: "Event / Queue Driven",
          badge: "ASYNC RESILIENCE",
          bestFor: "Emails, webhooks, video processing, bursty traffic smoothing",
          tradeoff: "Eventual consistency; requires idempotent consumers & dead-letter queues",
          highlight: "Pick to keep user-facing APIs snappy while background workers scale.",
        },
      ],
    },
    whyItMatters:
      "Most engineering outages at small companies come from splitting into microservices too early — knowing when a modular monolith + queue is enough saves years of pain.",
    commonMyth:
      "Microservices are NOT automatically more scalable or cleaner than a monolith — a tangled codebase split across 10 servers just becomes a 'distributed monolith'.",
    keywords: ["monolith", "microservices", "queues", "architecture", "backend", "events"],
  },
  {
    id: "clean-code-composition",
    subjectId: "architecture",
    title: "Clean Code, SOLID & Composition vs Inheritance",
    readMinutes: 4,
    tldr: "Great code optimizes for the next human reading it: small focused modules, explicit dependencies, and composing tiny behaviors instead of building brittle 5-level class inheritance trees.",
    sections: [
      {
        heading: "Why Deep Inheritance Breaks Down",
        body: "Inheritance starts clean (`Animal -> Bird -> Penguin`), then collapses the moment a new requirement cuts sideways (`FlyingRobot` flies like a Bird but isn't an Animal). Changing a base class silently breaks distant subclasses.",
      },
      {
        heading: "Composition + Dependency Injection",
        body: "Composition snaps small, single-purpose capabilities together like Lego bricks (`withRetry`, `withCache`, `EmailSender`). Passing dependencies in as arguments makes every module effortless to test without spinning up real databases.",
        bullets: [
          "Single Responsibility: a module should have one clear reason to change.",
          "Prefer pure functions for logic and thin shells for I/O.",
        ],
      },
    ],
    diagram: {
      kind: "toggle_compare",
      title: "Rigid Inheritance vs Flexible Composition",
      subtitle: "Toggle to see how adding a new behavior behaves under both designs.",
      modes: [
        {
          id: "inheritance",
          label: "Deep Inheritance",
          badge: "TIGHTLY COUPLED",
          summary:
            "Child classes inherit parent internals you may not want; changing a base method risks breaking unrelated subclasses.",
          blocks: [
            { title: "Hierarchy", value: "BaseService -> AuthService -> CachedAuth", tone: "warn" },
            { title: "New Combo", value: "Need Cached + Non-Auth? Duplicate code", tone: "warn" },
            { title: "Unit Testing", value: "Must mock entire parent chain", tone: "neutral" },
          ],
          metric: "High ripple risk",
        },
        {
          id: "composition",
          label: "Composition",
          badge: "PLUG-AND-PLAY",
          summary:
            "Small focused functions/interfaces snap together in any combination with explicit inputs and easy testing.",
          blocks: [
            { title: "Building Blocks", value: "fetchUser + withCache + withRetry", tone: "accent" },
            { title: "New Combo", value: "Mix & match blocks in 1 line", tone: "accent" },
            { title: "Unit Testing", value: "Test each block independently", tone: "accent" },
          ],
          metric: "Low coupling",
        },
      ],
    },
    whyItMatters:
      "You spend 10× more time reading and modifying existing code than writing brand-new files — clean composition keeps features cheap to change months later.",
    commonMyth:
      "DRY ('Don't Repeat Yourself') does not mean merging two unrelated functions just because they look similar today — the wrong abstraction is far costlier than small duplication.",
    keywords: ["clean code", "solid", "composition", "inheritance", "refactoring", "oop"],
  },
  {
    id: "cicd-containers-docker",
    subjectId: "architecture",
    title: "CI/CD, Containers (Docker) & Shipping Code",
    readMinutes: 4,
    tldr: "Containers package your app plus its exact runtime so 'it works on my machine' disappears, while CI/CD pipelines automatically test, build, and safely roll out every commit.",
    sections: [
      {
        heading: "Containers vs Virtual Machines",
        body: "A Virtual Machine boots an entire guest operating system (gigabytes of RAM, minutes to start). A Docker container shares the host's Linux kernel while isolating filesystems, processes, and ports via namespaces — starting in under a second with tiny overhead.",
      },
      {
        heading: "Automated CI/CD Safety Nets",
        body: "Continuous Integration (CI) runs typechecks, linters, and automated tests on every pull request. Continuous Deployment (CD) builds an immutable artifact and rolls it out progressively (canary or blue-green) so broken builds roll back in seconds.",
      },
    ],
    diagram: {
      kind: "pipeline_steps",
      title: "From Git Push to Live Production",
      subtitle: "Click each pipeline gate that protects users on every deploy.",
      steps: [
        {
          label: "PR & CI Gate",
          badge: "STAGE 01",
          detail:
            "Automated runner executes typecheck, lint, unit tests, and security scans on every commit.",
          metric: "~2 min",
        },
        {
          label: "Build Image",
          badge: "STAGE 02",
          detail:
            "Packages app + pinned runtime into an immutable, hash-tagged container image with cached layers.",
          metric: "Reproducible",
        },
        {
          label: "Canary Rollout",
          badge: "STAGE 03",
          detail:
            "Routes 5% of live traffic to the new release while watching error rates and p95 latency.",
          metric: "Low blast radius",
        },
        {
          label: "100% Live",
          badge: "STAGE 04",
          detail:
            "Promotes healthy release to all instances; previous immutable image stays ready for instant rollback.",
          metric: "Zero downtime",
        },
      ],
    },
    whyItMatters:
      "Automated pipelines turn scary Friday deployments into boring, repeatable 5-minute routines.",
    commonMyth:
      "Docker containers are NOT full security sandboxes like VMs — because they share the host OS kernel, you still drop root privileges and keep base images patched.",
    keywords: ["docker", "containers", "cicd", "deploy", "devops", "canary", "pipeline"],
  },
];
