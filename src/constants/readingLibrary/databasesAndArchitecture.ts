import type { ReadingArticle } from "./types";

export const DATABASES_AND_ARCHITECTURE_ARTICLES: readonly ReadingArticle[] = [
  // ── SUBJECT 3: DATABASES & STORAGE ENGINES (4) ──
  {
    id: "btree-indexes",
    subjectId: "databases",
    icon: "lib_btree_index",
    title: "How Database Indexes (B-Trees) Make Searches 1,000× Faster",
    readMinutes: 4,
    tldr: "Searching a huge database table without an index is like reading a 1,000-page textbook from page 1 to find one word. A B-Tree index works like the sorted index at the back of the book, jumping straight to the answer in 3–4 hops.",
    sections: [
      {
        heading: "Reading Every Page vs Using the Book's Index",
        body: "Imagine a table holding 10 million user accounts. Without an index on `email`, finding one user forces the database to check every single row from top to bottom — a 'full table scan' that can take whole seconds and slow down everyone else on the site.",
      },
      {
        heading: "How a B-Tree Jumps Straight to the Row",
        body: "A database index keeps a sorted map of values organized in a short, wide tree called a B-Tree. Just like flipping to the middle of a dictionary ('Is M before or after S?'), each hop skips huge chunks of the table. Even with 10 million users, it only checks 3 or 4 signposts to find the exact row!",
        bullets: [
          "Reading becomes dramatically faster, while saving new rows takes a tiny bit more work to keep the index sorted.",
          "You can check whether a query uses an index by running `EXPLAIN ANALYZE` in SQL.",
        ],
      },
    ],
    diagram: {
      kind: "toggle_compare",
      title: "Checking Every Row vs Using a B-Tree Index",
      subtitle: "Toggle to compare finding 1 user out of 10,000,000 rows.",
      modes: [
        {
          id: "scan",
          label: "No Index (Full Scan)",
          badge: "SLOW AT SCALE",
          summary:
            "The database reads every page on disk one by one, inspecting millions of unrelated users just to find one email.",
          blocks: [
            { title: "Disk Pages Read", value: "~125,000 pages", tone: "warn" },
            { title: "Rows Checked", value: "All 10,000,000 rows", tone: "warn" },
            { title: "Adding New Rows", value: "Fast (no index to update)", tone: "neutral" },
          ],
          metric: "~1,800 ms",
        },
        {
          id: "btree",
          label: "With B-Tree Index",
          badge: "1,000× FASTER",
          summary:
            "Follows 4 sorted signposts straight to the matching user, skipping 99.999% of the table completely.",
          blocks: [
            { title: "Disk Pages Read", value: "Only 4 pages", tone: "accent" },
            { title: "Rows Checked", value: "1 exact match", tone: "accent" },
            { title: "Sorted Searches", value: "Handles ranges & sorting smoothly", tone: "neutral" },
          ],
          metric: "~0.4 ms",
        },
      ],
    },
    whyItMatters:
      "Adding one missing index is often the difference between a sluggish app that times out and one that feels instant — and checking `EXPLAIN ANALYZE` shows you right away.",
    commonMyth:
      "Adding an index to EVERY column is not a free speed boost — each extra index takes extra storage space and makes adding or editing rows slightly slower.",
    keywords: ["btree", "b-tree", "database", "index", "sql", "postgres", "sqlite", "performance"],
  },
  {
    id: "sql-vs-nosql",
    subjectId: "databases",
    icon: "lib_sql_nosql",
    title: "SQL vs NoSQL (and When to Pick Each)",
    readMinutes: 4,
    tldr: "SQL databases store data in neat, connected spreadsheets (tables) with strict rules. NoSQL is a family of specialized databases built for flexible documents, super-fast lookups, or giant streams of logs.",
    sections: [
      {
        heading: "Neat Spreadsheets (SQL)",
        body: "Think of a SQL database (like PostgreSQL or SQLite) as a workbook of connected spreadsheets: one sheet for Users, one for Orders, one for Products. Because each piece of information lives in one tidy place, updating a user's email automatically stays consistent everywhere.",
      },
      {
        heading: "Specialized Storage Shapes (NoSQL)",
        body: "NoSQL isn't just one database — it's an umbrella name for alternatives when tables aren't the best fit. Key-Value stores (like Redis) work like an ultra-fast sticky-note wall in memory, while Document stores (like MongoDB) save whole nested folders of JSON data together in one piece.",
      },
    ],
    diagram: {
      kind: "matrix_grid",
      title: "Choosing the Right Kind of Database",
      subtitle: "Click each style to see what it shines at and where it struggles.",
      options: [
        {
          id: "sql",
          title: "Relational (SQL)",
          badge: "BEST DEFAULT",
          bestFor: "Users, orders, payments, lessons — anything where data connects together",
          tradeoff: "You plan your table columns upfront, and splitting across many servers takes care",
          highlight: "Start with SQL (Postgres or SQLite) for almost every new app!",
        },
        {
          id: "kv",
          title: "Key-Value (Redis)",
          badge: "ULTRA FAST",
          bestFor: "Quick caches, live leaderboards, login sessions, simple counters",
          tradeoff: "Lives in RAM (more expensive) and only searches by exact key names",
          highlight: "Pair alongside SQL to make frequent reads feel instantaneous.",
        },
        {
          id: "doc",
          title: "Document (MongoDB)",
          badge: "FLEXIBLE SHAPE",
          bestFor: "Blog posts, product catalogs, or data whose fields change constantly",
          tradeoff: "Connecting and updating shared data across many documents gets messy",
          highlight: "Handy when every item is read and saved as one self-contained bundle.",
        },
        {
          id: "wide",
          title: "Log / Wide-Column",
          badge: "HUGE VOLUME",
          bestFor: "Millions of sensor readings, chat history, or app event logs per minute",
          tradeoff: "You can only search in the exact ways you designed ahead of time",
          highlight: "Used when write traffic is far too huge for a single normal server.",
        },
      ],
    },
    whyItMatters:
      "Most beginners overthink this choice — starting with a solid SQL database keeps your data clean and bug-free, and you can easily add Redis later if you need extra speed.",
    commonMyth:
      "SQL databases are NOT outdated or 'too slow to scale' — modern PostgreSQL comfortably handles huge apps with millions of users and thousands of requests every second.",
    keywords: ["sql", "nosql", "postgres", "redis", "mongodb", "database", "schema"],
  },
  {
    id: "acid-transactions",
    subjectId: "databases",
    icon: "lib_acid_tx",
    title: "Transactions & Keeping Money Transfers Safe (ACID)",
    readMinutes: 5,
    tldr: "A database transaction groups several steps into one all-or-nothing bundle. Even if the power cuts out halfway through a bank transfer, money can never vanish into thin air.",
    sections: [
      {
        heading: "Why Two Steps Need to Act Like One",
        body: "Imagine Alice sends $50 to Bob. That takes two database edits: subtract $50 from Alice, then add $50 to Bob. What if the server crashes right between step 1 and step 2? Without a transaction, Alice loses $50 and Bob gets nothing! Transactions promise: either BOTH steps finish, or NEITHER happens.",
      },
      {
        heading: "What the Four Letters of ACID Mean",
        body: "Engineers call this safety checklist ACID, and databases also use tiny row locks so two shoppers clicking 'Buy Last Ticket' at the exact same millisecond can't both buy the same seat.",
        bullets: [
          "Atomicity (All-or-Nothing): Half-finished work is automatically undone.",
          "Consistency (Follow the Rules): Balances can never break your rules (like going below zero).",
          "Isolation (Don't Peek Mid-Edit): Other users don't see half-done changes.",
          "Durability (Saved for Good): Once confirmed, a power outage won't erase it.",
        ],
      },
    ],
    diagram: {
      kind: "pipeline_steps",
      title: "Inside a Safe $50 Bank Transfer",
      subtitle: "Click each step to see how a transaction protects money from crashes.",
      steps: [
        {
          label: "Start Bundle",
          badge: "STEP 01",
          detail:
            "The app says `BEGIN` to tell the database: treat the next steps as one inseparable group.",
          metric: "Safety box open",
        },
        {
          label: "Check & Take $50",
          badge: "STEP 02",
          detail:
            "Locks Alice's row briefly, checks she has at least $50, and subtracts it privately inside the bundle.",
          metric: "Protected row",
        },
        {
          label: "Give Bob $50",
          badge: "STEP 03",
          detail:
            "Adds $50 to Bob. If anything fails or the server loses power here, Alice's $50 is automatically restored!",
          metric: "All-or-nothing",
        },
        {
          label: "Save & Confirm",
          badge: "STEP 04",
          detail:
            "The database writes the final receipt safely to disk (`COMMIT`) and makes the new balances visible to everyone.",
          metric: "Crash-safe",
        },
      ],
    },
    whyItMatters:
      "Every online checkout, concert ticket, gift card, and game currency relies on transactions so busy traffic never creates duplicate purchases or missing money.",
    commonMyth:
      "Simply wrapping code in a transaction doesn't magically stop two people from checking '1 item left' at the exact same instant — you still ask the database to lock the row or check `WHERE stock > 0` during the update.",
    keywords: ["acid", "transactions", "locks", "wal", "isolation", "race condition", "database"],
  },
  {
    id: "caching-strategies",
    subjectId: "databases",
    icon: "lib_cache_layers",
    title: "Caching: Keeping Popular Answers Ready in Memory",
    readMinutes: 4,
    tldr: "A cache is a sticky note of ready-made answers kept in fast memory so your database doesn't have to answer the exact same question 10,000 times a minute.",
    sections: [
      {
        heading: "Why Ask the Same Question Over and Over?",
        body: "Imagine running a coffee shop where 500 customers ask 'What is the Wi-Fi password?' every morning. Instead of walking to the back office to check the router every single time, you write it on a sticky note by the register. In software, that sticky note is a fast memory cache like Redis.",
      },
      {
        heading: "Two Tricky Parts: Stale Notes & Full Desks",
        body: "Caches are small and fast, so you have to manage two things. First, every cached item gets an expiration timer (called a TTL, or Time-To-Live) so old data doesn't stick around forever. Second, when the cache gets full, it makes room by tossing out the item nobody has asked for in the longest time (called LRU — Least Recently Used).",
        bullets: [
          "Cache Hit: The answer is already on the sticky note — instant reply!",
          "Cache Miss: Not on the note yet — ask the database once, then jot it down for next time.",
        ],
      },
    ],
    diagram: {
      kind: "toggle_compare",
      title: "Cache Hit vs Cache Miss",
      subtitle: "Switch between finding an answer in fast memory vs fetching it from the database.",
      modes: [
        {
          id: "hit",
          label: "Cache Hit",
          badge: "INSTANT REPLY",
          summary:
            "The user's profile is already saved in fast memory and hasn't expired, so the app responds right away without bothering the database.",
          blocks: [
            { title: "Memory Check", value: "Found profile #42 right away!", tone: "accent" },
            { title: "Database Work", value: "0 queries — stays calm & fast", tone: "accent" },
            { title: "Freshness", value: "Marked as recently used (kept warm)", tone: "neutral" },
          ],
          metric: "~1 ms",
        },
        {
          id: "miss",
          label: "Cache Miss",
          badge: "FETCH & SAVE",
          summary:
            "Not in memory yet (or the timer expired). The app fetches the fresh answer from the database once and saves a copy with a fresh timer.",
          blocks: [
            { title: "Memory Check", value: "Not found — needs fresh data", tone: "warn" },
            { title: "Database Work", value: "Runs 1 normal lookup query", tone: "neutral" },
            { title: "Save for Later", value: "Stored in cache for ~5 minutes", tone: "accent" },
          ],
          metric: "~18 ms once",
        },
      ],
    },
    whyItMatters:
      "A smart cache can cut database costs dramatically and keep your app feeling snappy even if a post suddenly goes viral.",
    commonMyth:
      "Caching cannot magically fix a broken, super-slow database query — whenever the cache expires or restarts, that slow query still has to run.",
    keywords: ["cache", "redis", "lru", "ttl", "invalidation", "performance"],
  },

  // ── SUBJECT 4: SOFTWARE ENGINEERING & ARCHITECTURE (4) ──
  {
    id: "git-internals",
    subjectId: "architecture",
    icon: "lib_git_graph",
    title: "How Git Works Under the Hood (Snapshots & Branches)",
    readMinutes: 4,
    tldr: "Git works like a photo album of your entire project, not just a list of tiny text edits. Every commit is a full snapshot, and a branch is simply a tiny movable bookmark pointing to one snapshot.",
    sections: [
      {
        heading: "A Smart Photo Album Inside `.git`",
        body: "When you run `git commit`, Git takes a snapshot of your project using three simple pieces: a Blob stores a file's contents, a Tree lists which files belong in each folder, and a Commit ties that folder snapshot together with your message, name, and a link to the previous commit. If a file didn't change, Git simply reuses the old copy instead of saving it twice!",
      },
      {
        heading: "Why Branches Are Instant (and Why Undo Is Easy)",
        body: "A branch isn't a whole copy of your project folder — it's literally one tiny text file storing the ID of the latest commit. That's why creating a branch takes a millisecond! Merging joins two branch histories together, while Rebasing picks up your commits and replays them neatly on top of newer work.",
        bullets: [
          "Avoid rebasing commits you already pushed to a branch teammates are sharing.",
          "Think you deleted a commit by mistake? `git reflog` keeps a safety history of everywhere you moved for weeks.",
        ],
      },
    ],
    diagram: {
      kind: "layered_stack",
      title: "The 4 Layers Inside a Git Snapshot",
      subtitle: "Click from top (your branch bookmark) down to the raw saved file bytes.",
      layers: [
        {
          label: "Branch Bookmark (main)",
          badge: "TINY POINTER",
          scalePct: 24,
          detail:
            "Just a tiny sticky note holding one commit ID. Switching branches simply moves your bookmark.",
          metric: "Instant switch",
        },
        {
          label: "Commit Snapshot",
          badge: "MESSAGE + PARENT",
          scalePct: 50,
          detail:
            "Saves who made the change, when, your commit note, the root folder, and which commit came before it.",
          metric: "Unique ID hash",
        },
        {
          label: "Tree (Folder List)",
          badge: "FILE MAP",
          scalePct: 76,
          detail:
            "Lists every filename and points to its saved file content. Unchanged folders are reused automatically!",
          metric: "No wasted copies",
        },
        {
          label: "Blob (File Content)",
          badge: "SAVED FILE",
          scalePct: 100,
          detail:
            "The actual compressed contents of a file. Even if 20 commits don't edit it, Git stores it just once.",
          metric: "Space-efficient",
        },
      ],
    },
    whyItMatters:
      "Once you picture branches as movable sticky notes on a chain of snapshots, commands like `merge`, `rebase`, and `reflog` stop feeling mysterious or scary.",
    commonMyth:
      "Git does NOT rebuild your project by replaying thousands of line-by-line edits from day one — every commit already points directly to a complete, ready-to-open snapshot.",
    keywords: ["git", "commit", "branch", "rebase", "merge", "reflog", "sha", "version control"],
  },
  {
    id: "monolith-microservices-queues",
    subjectId: "architecture",
    icon: "lib_arch_services",
    title: "Monoliths vs Microservices vs Background Queues",
    readMinutes: 4,
    tldr: "Keeping your app in one tidy codebase (a monolith) is the fastest way to build and learn. Splitting into many mini-servers (microservices) helps giant companies with dozens of teams, while queues handle slow background chores for both.",
    sections: [
      {
        heading: "One Kitchen vs a Food Court",
        body: "A Modular Monolith is like one well-organized restaurant kitchen: the grill, bakery, and salad stations have clear roles, but they live under one roof and share ingredients effortlessly. Microservices are like a whole food court where every stall has its own building, manager, and delivery trucks — great when 100 chefs need independence, but way too much work for a small team.",
      },
      {
        heading: "Background Queues Keep Apps Snappy",
        body: "Suppose a user signs up and your app needs to send a welcome email, resize their avatar, and create a PDF receipt. Don't make the user stare at a loading spinner while all that happens! Drop those chores into a to-do list called a Queue so background workers handle them quietly while the user gets an instant 'Welcome!' screen.",
      },
    ],
    diagram: {
      kind: "matrix_grid",
      title: "Three Ways to Organize a Backend",
      subtitle: "Click each style to see when it makes life easier — and when it adds extra work.",
      options: [
        {
          id: "monolith",
          title: "Modular Monolith",
          badge: "BEST START",
          bestFor: "Solo builders, startups, and small-to-medium teams moving fast",
          tradeoff: "Everything ships together, so keep folders cleanly separated",
          highlight: "Start here! Easy to run on your laptop, debug, and change quickly.",
        },
        {
          id: "microservices",
          title: "Microservices",
          badge: "LARGE TEAMS",
          bestFor: "Big companies where dozens of teams deploy features independently",
          tradeoff: "Network delays, harder debugging, and much more server setup",
          highlight: "Only split up when team coordination — not hype — demands it.",
        },
        {
          id: "queues",
          title: "Background Queues",
          badge: "SMOOTH UX",
          bestFor: "Sending emails, resizing videos, billing receipts, sudden traffic bursts",
          tradeoff: "Work finishes a few seconds later instead of right away",
          highlight: "Add to any app so slow chores never freeze the user's screen.",
        },
      ],
    },
    whyItMatters:
      "One of the most common mistakes in software is splitting an app into 10 servers way too early — a clean monolith plus a background queue can carry an app surprisingly far.",
    commonMyth:
      "Microservices are NOT automatically cleaner or faster than a monolith — messy code split across 10 servers just becomes 10 times harder to fix.",
    keywords: ["monolith", "microservices", "queues", "architecture", "backend", "events"],
  },
  {
    id: "clean-code-composition",
    subjectId: "architecture",
    icon: "lib_clean_blocks",
    title: "Writing Clean Code: Lego Bricks vs Tall Family Trees",
    readMinutes: 4,
    tldr: "Good code isn't about clever tricks — it's about making code easy for your future self to read and change. Snapping small pieces together (composition) almost always beats tall class hierarchies (inheritance).",
    sections: [
      {
        heading: "Why Tall Family Trees (Inheritance) Get Tangled",
        body: "When people first learn classes, they often build tall family trees like `Animal -> Bird -> Duck`. That feels neat until you need a `RobotDrone` that flies like a Bird, swims like a Duck, and isn't an Animal at all! Worse, editing the top parent class can accidentally break grandchildren you forgot existed.",
      },
      {
        heading: "Snap Pieces Together Like Lego (Composition)",
        body: "Instead of rigid family trees, build tiny, focused helpers that each do ONE job well — like `canFly`, `saveToCache`, or `retryOnError` — and snap them together only where needed. Passing helpers in as inputs also makes testing a breeze because you can swap in a fake helper during tests.",
        bullets: [
          "One job per function or file makes bugs way easier to spot.",
          "Write code for the tired human who will read it 6 months from now.",
        ],
      },
    ],
    diagram: {
      kind: "toggle_compare",
      title: "Tall Class Trees vs Lego-Brick Composition",
      subtitle: "Toggle to see what happens when you need to mix and match features later.",
      modes: [
        {
          id: "inheritance",
          label: "Deep Inheritance",
          badge: "RIGID TREE",
          summary:
            "Child classes automatically inherit everything from their parents — even stuff they don't want — making edits risky.",
          blocks: [
            { title: "Structure", value: "Base -> User -> CachedUser -> Admin", tone: "warn" },
            { title: "New Combo", value: "Need Cached + Guest? Awkward copy-paste", tone: "warn" },
            { title: "Testing", value: "Hard to test without loading every parent", tone: "neutral" },
          ],
          metric: "Fragile to edit",
        },
        {
          id: "composition",
          label: "Composition",
          badge: "LEGO BRICKS",
          summary:
            "Small, independent building blocks combine cleanly in any order, and changing one block doesn't surprise unrelated code.",
          blocks: [
            { title: "Structure", value: "fetchUser + withCache + withRetry", tone: "accent" },
            { title: "New Combo", value: "Snap any pieces together in 1 line", tone: "accent" },
            { title: "Testing", value: "Test each tiny helper by itself", tone: "accent" },
          ],
          metric: "Easy to evolve",
        },
      ],
    },
    whyItMatters:
      "Programmers spend way more time reading and updating existing code than writing brand-new files — clean, Lego-style building blocks keep projects fun to work on as they grow.",
    commonMyth:
      "The rule 'Don't Repeat Yourself' (DRY) doesn't mean forcing two unrelated pieces of code into one confusing shared helper — a tiny bit of clear repetition is better than a bad abstraction.",
    keywords: ["clean code", "solid", "composition", "inheritance", "refactoring", "oop"],
  },
  {
    id: "cicd-containers-docker",
    subjectId: "architecture",
    icon: "lib_docker_ship",
    title: "Docker Containers & Automated Releases (CI/CD)",
    readMinutes: 4,
    tldr: "Containers pack your app together with everything it needs to run so 'it worked on my laptop!' stops happening. CI/CD is an automated assembly line that checks your code and ships updates safely.",
    sections: [
      {
        heading: "Shipping Containers for Code (Docker)",
        body: "Have you ever shared code with a friend and heard 'Weird, it crashes on my computer'? Maybe they have a different Python version or a missing library. A Docker container wraps your code plus its exact tools into one sealed shipping box that runs identically on your laptop, a teammate's Mac, and a cloud server — and starts in under a second.",
      },
      {
        heading: "Your Automated Safety Checklist (CI/CD)",
        body: "Instead of manually uploading files and crossing your fingers, teams set up CI/CD pipelines. Every time you push code, robots automatically run your tests (Continuous Integration — CI). If every light turns green, they package the container and roll it out smoothly to users (Continuous Deployment — CD).",
      },
    ],
    diagram: {
      kind: "pipeline_steps",
      title: "From `git push` to Live Users",
      subtitle: "Click each automated safety gate that protects your app during a release.",
      steps: [
        {
          label: "Auto Checks (CI)",
          badge: "STAGE 01",
          detail:
            "On every code push, an automated runner checks types, code style, and tests so bugs get caught early.",
          metric: "~2 minutes",
        },
        {
          label: "Pack Container",
          badge: "STAGE 02",
          detail:
            "Seals your app and its exact runtime version into one repeatable Docker box ready for any server.",
          metric: "Same everywhere",
        },
        {
          label: "Small Test Rollout",
          badge: "STAGE 03",
          detail:
            "Sends just 5% of visitors to the new version first (a 'canary') to watch for any surprise errors.",
          metric: "Low risk",
        },
        {
          label: "Full Launch",
          badge: "STAGE 04",
          detail:
            "Once healthy, rolls out to 100% of users — keeping the old box ready for a 1-click undo if needed.",
          metric: "Zero downtime",
        },
      ],
    },
    whyItMatters:
      "Automated checks and containers turn stressful, risky deployments into calm, repeatable routines you can trust every single day.",
    commonMyth:
      "A Docker container is lighter than a full Virtual Machine because it shares the main server's operating system — which makes it fast, though teams still follow security best practices inside it.",
    keywords: ["docker", "containers", "cicd", "deploy", "devops", "canary", "pipeline"],
  },
];
