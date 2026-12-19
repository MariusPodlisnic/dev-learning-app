import type { ReadingArticle } from "./types";

export const INTERNET_AND_COMPUTERS_ARTICLES: readonly ReadingArticle[] = [
  // ── SUBJECT 1: HOW THE INTERNET ACTUALLY WORKS (4) ──
  {
    id: "url-journey",
    subjectId: "internet",
    title: "What Happens When You Type a URL",
    readMinutes: 4,
    tldr: "Pressing Enter triggers a relay race: DNS finds the server's IP address, TCP + TLS open an encrypted tunnel, HTTP fetches the HTML, and your browser paints pixels on screen — all in ~150 milliseconds.",
    sections: [
      {
        heading: "1. Finding the Address (DNS)",
        body: "Humans remember names like devy.dev, but routers only understand numeric IP addresses like 104.21.45.12. Your browser checks its own cache first, then asks your OS, your router, and finally a recursive DNS resolver to translate the domain into an IP.",
        bullets: [
          "Browser & OS cache hits resolve in under 1 ms.",
          "Cache misses walk Root -> TLD (.dev) -> Authoritative nameserver.",
        ],
      },
      {
        heading: "2. Opening a Safe Pipe (TCP & TLS)",
        body: "Once the IP is known, your machine opens a reliable TCP connection using a 3-way handshake (SYN, SYN-ACK, ACK). For HTTPS, a TLS handshake immediately negotiates encryption keys and verifies the site's digital certificate so nobody on your Wi-Fi can eavesdrop.",
      },
      {
        heading: "3. Request, Response & Browser Paint",
        body: "Your browser sends an HTTP GET request and receives HTML. As HTML streams in, the browser parses it into a DOM tree, fetches CSS/JS, computes layout geometry, and rasterizes pixels at 60+ frames per second.",
      },
    ],
    diagram: {
      kind: "pipeline_steps",
      title: "The 150ms Journey of a URL",
      subtitle: "Click each stage to trace how a domain name turns into pixels.",
      steps: [
        {
          label: "DNS Lookup",
          badge: "STEP 01",
          detail:
            "Translates devy.dev into an IP address (e.g. 104.21.45.12) via browser cache or recursive resolver.",
          metric: "~15 ms",
        },
        {
          label: "TCP + TLS",
          badge: "STEP 02",
          detail:
            "Performs TCP 3-way handshake and TLS 1.3 key exchange so every byte sent is encrypted end-to-end.",
          metric: "~35 ms",
        },
        {
          label: "HTTP Request",
          badge: "STEP 03",
          detail:
            "Browser sends GET / HTTP/2 with headers and cookies; the server or edge CDN streams back HTML.",
          metric: "~60 ms",
        },
        {
          label: "DOM & Paint",
          badge: "STEP 04",
          detail:
            "Browser builds DOM + CSSOM trees, calculates layout boxes, and composites layers onto your GPU.",
          metric: "~40 ms",
        },
      ],
    },
    whyItMatters:
      "When a web page feels slow, knowing these 4 stages tells you instantly whether the bottleneck is DNS, server latency (TTFB), oversized bundles, or client rendering.",
    commonMyth:
      "The browser does NOT wait for the entire HTML file to finish downloading before starting work — it parses and requests critical CSS/scripts incrementally as bytes arrive.",
    keywords: ["dns", "tcp", "tls", "http", "browser", "dom", "url", "networking"],
  },
  {
    id: "api-protocols",
    subjectId: "internet",
    title: "REST vs GraphQL vs WebSockets vs gRPC",
    readMinutes: 4,
    tldr: "REST is the universal web default, GraphQL lets clients ask for exact fields, WebSockets keep a live two-way pipe open, and gRPC moves compact binary payloads at blazing speed between backend services.",
    sections: [
      {
        heading: "Why One Protocol Isn't Enough",
        body: "Every network protocol optimizes for a different shape of communication. Loading a blog post is a one-shot request/response, whereas a live chat app needs instant server push, and two microservices inside a data center care most about raw throughput and strict schemas.",
      },
      {
        heading: "Matching Shape to Protocol",
        body: "Choosing well saves months of friction. Over-engineering a simple CRUD app with gRPC adds unnecessary tooling, while polling a REST endpoint every second for live stock prices wastes bandwidth and battery.",
        bullets: [
          "Public APIs & caching -> REST over HTTP.",
          "Complex nested mobile views -> GraphQL.",
          "Live multiplayer / chat / tickers -> WebSockets.",
          "High-throughput internal microservices -> gRPC over HTTP/2.",
        ],
      },
    ],
    diagram: {
      kind: "matrix_grid",
      title: "API Protocol Selector",
      subtitle: "Click a protocol to compare transport style, strengths, and trade-offs.",
      options: [
        {
          id: "rest",
          title: "REST (JSON/HTTP)",
          badge: "UNIVERSAL",
          bestFor: "Public APIs, CRUD apps, CDN-cacheable GET endpoints",
          tradeoff: "Can over-fetch unused fields or require multiple round-trips",
          highlight: "Pick when simplicity, HTTP caching, and wide tooling matter most.",
        },
        {
          id: "graphql",
          title: "GraphQL",
          badge: "FLEXIBLE",
          bestFor: "Rich frontends fetching nested data in one round-trip",
          tradeoff: "Harder HTTP caching; needs query-depth limits to prevent abuse",
          highlight: "Pick when mobile & web clients need different slices of one graph.",
        },
        {
          id: "ws",
          title: "WebSockets",
          badge: "REAL-TIME",
          bestFor: "Chat, collaborative cursors, live dashboards, multiplayer games",
          tradeoff: "Stateful connections need sticky routing and reconnect logic",
          highlight: "Pick when the server must push updates instantly without polling.",
        },
        {
          id: "grpc",
          title: "gRPC (Protobuf)",
          badge: "HIGH SPEED",
          bestFor: "Internal microservice-to-microservice calls & streaming",
          tradeoff: "Binary payloads aren't human-readable; limited direct browser support",
          highlight: "Pick for low-latency internal services with strict typed contracts.",
        },
      ],
    },
    whyItMatters:
      "Most modern apps combine two or more of these — for example, REST or GraphQL at the browser edge, WebSockets for live notifications, and gRPC between internal services.",
    commonMyth:
      "GraphQL does not replace your database or automatically make backends faster — poorly written resolvers can trigger N+1 database queries unless batched with DataLoader.",
    keywords: ["rest", "graphql", "websockets", "grpc", "protobuf", "http", "api"],
  },
  {
    id: "https-tls-crypto",
    subjectId: "internet",
    title: "HTTPS, TLS Handshakes & Public-Key Crypto",
    readMinutes: 5,
    tldr: "HTTPS uses clever hybrid math: slow asymmetric keys safely agree on a shared secret over an untrusted network, then fast symmetric encryption scrambles all actual traffic.",
    sections: [
      {
        heading: "The Stranger-on-Wi-Fi Problem",
        body: "Imagine shouting a secret password across a crowded cafe so only one friend can understand it. Symmetric encryption (like AES) is blazingly fast, but both sides need the same key first. Sending that key in plain text lets anyone on the same Wi-Fi copy it.",
      },
      {
        heading: "Hybrid Encryption + Certificates",
        body: "TLS solves this in two strokes: first, a signed Certificate proves the server really owns the domain. Second, elliptic-curve Diffie-Hellman lets client and server derive an identical shared session key without ever transmitting the key itself.",
        bullets: [
          "Asymmetric crypto = identity verification + key agreement.",
          "Symmetric crypto (AES-GCM / ChaCha20) = bulk data speed.",
          "TLS 1.3 completes the entire handshake in just 1 round-trip.",
        ],
      },
    ],
    diagram: {
      kind: "pipeline_steps",
      title: "Inside a TLS 1.3 Handshake",
      subtitle: "Step through how two strangers establish an unbreakable tunnel in 1 round-trip.",
      steps: [
        {
          label: "ClientHello",
          badge: "MSG 01",
          detail:
            "Browser sends supported cipher suites, TLS 1.3 version, and a fresh ephemeral public key share.",
          metric: "0.5 RTT",
        },
        {
          label: "Server Cert",
          badge: "MSG 02",
          detail:
            "Server replies with its key share, signed domain certificate, and a cryptographic proof of private-key ownership.",
          metric: "1.0 RTT",
        },
        {
          label: "Verify Chain",
          badge: "MSG 03",
          detail:
            "Browser validates the certificate signature against trusted OS Certificate Authorities and domain name.",
          metric: "Local CPU",
        },
        {
          label: "AES Tunnel",
          badge: "MSG 04",
          detail:
            "Both sides independently compute the exact same symmetric key and exchange encrypted HTTP/2 frames.",
          metric: "GB/s speed",
        },
      ],
    },
    whyItMatters:
      "HTTPS protects login cookies, API tokens, and user privacy everywhere — and modern TLS 1.3 adds practically zero latency overhead.",
    commonMyth:
      "HTTPS does not hide which domain you visited from your ISP (DNS and SNI still reveal the hostname), only the URL path, headers, and body content.",
    keywords: ["https", "tls", "ssl", "encryption", "public key", "certificate", "aes"],
  },
  {
    id: "cdn-proxies",
    subjectId: "internet",
    title: "CDNs, Proxies & Reverse Proxies",
    readMinutes: 4,
    tldr: "A forward proxy hides who the client is, a reverse proxy shields and routes traffic to backend servers, and a CDN puts reverse-proxy caches in hundreds of cities close to your users.",
    sections: [
      {
        heading: "Forward vs Reverse Proxy",
        body: "Both sit in the middle of network traffic, just facing opposite directions. A forward proxy represents the user (like a corporate firewall or VPN), while a reverse proxy (like Nginx or Cloudflare) sits in front of your servers to terminate TLS, balance load, and absorb DDoS spikes.",
      },
      {
        heading: "Beating the Speed of Light with a CDN",
        body: "Even in fiber-optic glass, light takes ~140 ms to cross an ocean and return. A Content Delivery Network (CDN) caches static files, images, and even edge API responses on servers near every major city so users hit a node 20 km away instead of 8,000 km away.",
      },
    ],
    diagram: {
      kind: "toggle_compare",
      title: "Origin Direct vs Global CDN Edge",
      subtitle: "Toggle between hitting a single origin server and serving through a CDN edge.",
      modes: [
        {
          id: "direct",
          label: "Direct to Origin",
          badge: "NO CDN",
          summary:
            "Every user worldwide crosses oceans to hit one origin server, paying full round-trip latency and hammering your database.",
          blocks: [
            { title: "User in Tokyo", value: "Travels 9,500 km to US-East", tone: "warn" },
            { title: "Origin Server", value: "Handles 100% of static & API load", tone: "warn" },
            { title: "Cache Hit Rate", value: "0% at network edge", tone: "neutral" },
          ],
          metric: "~260 ms TTFB",
        },
        {
          id: "cdn",
          label: "Via Edge CDN",
          badge: "REVERSE PROXY",
          summary:
            "Requests terminate TLS at the nearest city PoP, returning cached assets instantly while only cache misses travel to origin.",
          blocks: [
            { title: "Tokyo Edge PoP", value: "Serves cached bundle 15 km away", tone: "accent" },
            { title: "Origin Shield", value: "Sees <10% of total traffic", tone: "accent" },
            { title: "DDoS & TLS", value: "Absorbed at the edge before origin", tone: "neutral" },
          ],
          metric: "~22 ms TTFB",
        },
      ],
    },
    whyItMatters:
      "Putting a CDN + reverse proxy in front of an app is the single highest-leverage performance and resilience upgrade you can make without rewriting a line of backend code.",
    commonMyth:
      "CDNs aren't just for images and static JS — modern edge networks also cache HTML with stale-while-revalidate headers and run lightweight auth/routing logic.",
    keywords: ["cdn", "proxy", "reverse proxy", "nginx", "cloudflare", "latency", "edge"],
  },

  // ── SUBJECT 2: UNDER THE HOOD OF COMPUTERS (4) ──
  {
    id: "stack-vs-heap",
    subjectId: "computers",
    title: "Stack vs Heap Memory & Garbage Collection",
    readMinutes: 4,
    tldr: "The Stack is a tiny, ultra-fast scratchpad for active function calls; the Heap is a sprawling warehouse for objects whose size or lifetime isn't known until runtime.",
    sections: [
      {
        heading: "The Stack: Instant Push & Pop",
        body: "Every time your code calls a function, the runtime pushes a fixed-size frame onto the call stack holding local variables and the return address. When the function returns, one CPU pointer shift frees the entire frame in nanoseconds.",
      },
      {
        heading: "The Heap & Garbage Collection",
        body: "Lists, dictionaries, strings, and class instances grow dynamically and often outlive the function that created them, so they live on the Heap. Languages like Python, JavaScript, and Go run a Garbage Collector (reference counting + cycle/mark-and-sweep) to automatically reclaim Heap objects nobody points to anymore.",
        bullets: [
          "Infinite recursion fills the finite Stack -> StackOverflowError / RecursionError.",
          "Forgotten global references keep Heap objects alive -> memory leak.",
        ],
      },
    ],
    diagram: {
      kind: "toggle_compare",
      title: "Stack Memory vs Heap Memory",
      subtitle: "Compare how your runtime stores function frames versus dynamic objects.",
      modes: [
        {
          id: "stack",
          label: "Call Stack",
          badge: "LIFO · FAST",
          summary:
            "Contiguous, strictly ordered frames pushed on call and popped on return — zero fragmentation and blazing cache locality.",
          blocks: [
            { title: "Allocation Cost", value: "1 pointer add (~1 ns)", tone: "accent" },
            { title: "Stores", value: "Primitives, pointers, return addresses", tone: "neutral" },
            { title: "Failure Mode", value: "Stack Overflow on deep recursion", tone: "warn" },
          ],
          metric: "O(1) auto-free",
        },
        {
          id: "heap",
          label: "Heap + GC",
          badge: "DYNAMIC · SHARED",
          summary:
            "Flexible pool for objects, arrays, and closures shared across functions; reclaimed automatically by GC or manually in C/Rust.",
          blocks: [
            { title: "Allocation Cost", value: "Allocator search + GC tracking", tone: "neutral" },
            { title: "Stores", value: "Lists, dicts, strings, class instances", tone: "accent" },
            { title: "Failure Mode", value: "Memory leak if references stay pinned", tone: "warn" },
          ],
          metric: "GBs available",
        },
      ],
    },
    whyItMatters:
      "Understanding references on the Stack pointing to shared objects on the Heap explains why mutating a list inside a helper function changes the caller's list too.",
    commonMyth:
      "Garbage-collected languages can still leak memory — if an event listener or global cache keeps holding a reference, the GC must assume you still need it.",
    keywords: ["memory", "stack", "heap", "garbage collection", "pointers", "recursion", "ram"],
  },
  {
    id: "cpu-cache-hierarchy",
    subjectId: "computers",
    title: "How a CPU Executes Code & Cache Hierarchy",
    readMinutes: 5,
    tldr: "A modern CPU executes billions of instructions per second, but RAM is ~200× slower than CPU registers — so multi-level caches (L1/L2/L3) hide memory latency by keeping nearby data close.",
    sections: [
      {
        heading: "The Fetch–Decode–Execute Loop",
        body: "At its core, a CPU repeats three steps billions of times a second: fetch the next machine instruction from memory, decode what operation it means (add, load, jump), and execute it using tiny on-chip registers.",
      },
      {
        heading: "Why Cache Locality Beats Clever Tricks",
        body: "When the CPU fetches one element of an array from RAM, it automatically pulls the surrounding 64-byte cache line into L1 cache. Iterating sequentially through a contiguous array hits L1 almost every time, while chasing scattered pointers in a linked list stalls waiting on RAM.",
      },
    ],
    diagram: {
      kind: "layered_stack",
      title: "Memory Speed Pyramid (Fastest to Largest)",
      subtitle: "Click each tier to see how latency jumps by orders of magnitude as you leave the CPU core.",
      layers: [
        {
          label: "L1 Cache (On-Core)",
          badge: "~32–64 KB",
          scalePct: 16,
          detail:
            "Lives millimeters from the execution units. Holds the hottest instructions and array lines currently in use.",
          metric: "~1 ns",
        },
        {
          label: "L2 / L3 Cache",
          badge: "512 KB – 64 MB",
          scalePct: 38,
          detail:
            "Larger on-chip SRAM shared across cores. Catches working sets that spill out of L1 before going off-chip.",
          metric: "~4–15 ns",
        },
        {
          label: "Main RAM (DRAM)",
          badge: "16 – 128 GB",
          scalePct: 68,
          detail:
            "Your app's live Heap and OS memory. Going to RAM feels like an eternity to a 4 GHz CPU core.",
          metric: "~100 ns",
        },
        {
          label: "NVMe SSD Storage",
          badge: "512 GB – 4 TB",
          scalePct: 100,
          detail:
            "Persistent disk storage. Blazing fast compared to old spinning drives, yet ~1,000× slower than RAM.",
          metric: "~50,000 ns",
        },
      ],
    },
    whyItMatters:
      "Data-layout choices (like contiguous arrays vs pointer-heavy trees) often make a bigger real-world speed difference than shaving a constant factor off an algorithm.",
    commonMyth:
      "A faster CPU clock speed alone doesn't double app speed if the CPU spends 70% of its cycles stalled waiting on RAM or disk I/O.",
    keywords: ["cpu", "cache", "l1", "ram", "ssd", "latency", "hardware", "locality"],
  },
  {
    id: "threads-event-loop",
    subjectId: "computers",
    title: "Threads, Processes & the Event Loop",
    readMinutes: 5,
    tldr: "Processes are isolated memory islands, threads share memory inside a process, and an Event Loop handles thousands of waiting I/O tasks on a single thread without blocking.",
    sections: [
      {
        heading: "Concurrency vs Parallelism",
        body: "Concurrency is juggling multiple tasks by switching whenever one waits (like one chef cooking three dishes while water boils). Parallelism is literally running tasks at the exact same instant across multiple CPU cores (three chefs chopping simultaneously).",
      },
      {
        heading: "How the Event Loop Scales I/O",
        body: "Web servers spend most of their time waiting on databases and network sockets, not crunching math. Node.js and Python asyncio hand slow I/O off to the OS kernel (epoll/kqueue) and run callbacks as soon as data arrives — scaling to tens of thousands of sockets with tiny memory overhead.",
        bullets: [
          "I/O-bound workloads (APIs, web scraping) -> async Event Loop shines.",
          "CPU-bound workloads (video encoding, ML) -> multi-process or worker threads.",
        ],
      },
    ],
    diagram: {
      kind: "pipeline_steps",
      title: "Inside One Tick of an Async Event Loop",
      subtitle: "Follow how a single thread handles thousands of concurrent network requests.",
      steps: [
        {
          label: "Call Stack",
          badge: "PHASE 01",
          detail:
            "Runs synchronous code until it hits an `await fetch(...)` or DB query, then registers a continuation.",
          metric: "Non-blocking",
        },
        {
          label: "OS Kernel I/O",
          badge: "PHASE 02",
          detail:
            "Kernel watches thousands of open sockets in the background while the app thread stays free for other users.",
          metric: "10k+ sockets",
        },
        {
          label: "Task Queue",
          badge: "PHASE 03",
          detail:
            "When a socket receives bytes or a timer fires, its callback/coroutine is queued as ready to resume.",
          metric: "FIFO ready",
        },
        {
          label: "Resume Coroutine",
          badge: "PHASE 04",
          detail:
            "Once the Call Stack empties, the loop pops the next ready task and resumes right after `await`.",
          metric: "<1 ms switch",
        },
      ],
    },
    whyItMatters:
      "Running a heavy synchronous loop (like hashing a giant file) on an async Event Loop freezes every other user's request until it finishes.",
    commonMyth:
      "`async/await` does not create background CPU threads — it only yields control during I/O waits unless you explicitly offload work to a worker pool.",
    keywords: ["threads", "processes", "event loop", "async", "concurrency", "parallelism", "io"],
  },
  {
    id: "binary-float-utf8",
    subjectId: "computers",
    title: "Binary, Floating-Point (0.1 + 0.2) & UTF-8",
    readMinutes: 4,
    tldr: "Computers store everything as bits: integers map cleanly to powers of 2, decimal fractions like 0.1 repeat forever in binary (causing 0.1 + 0.2 !== 0.3), and UTF-8 encodes every emoji and alphabet cleanly.",
    sections: [
      {
        heading: "Why 0.1 + 0.2 Equals 0.30000000000000004",
        body: "Just like 1/3 repeats forever in base-10 (0.3333...), 1/10 repeats forever in base-2 (0.0001100110011...). IEEE-754 floating-point numbers truncate that infinite pattern at 53 bits of precision, leaving tiny rounding dust.",
        bullets: [
          "Never store money as binary floats — store integer cents (e.g. 1999 for $19.99) or use Decimal.",
          "Compare scientific floats with a tolerance like abs(a - b) < 1e-9.",
        ],
      },
      {
        heading: "How UTF-8 Conquered Text",
        body: "Early ASCII used 7 bits for 128 English characters. UTF-8 brilliantly extends ASCII using variable-length bytes (1 to 4 bytes): plain English stays 1 byte per character (100% backward compatible), while accented letters, CJK scripts, and emojis fit cleanly in 2–4 bytes.",
      },
    ],
    diagram: {
      kind: "layered_stack",
      title: "How Bytes Encode Different Data Types",
      subtitle: "Click a representation to see how raw 0s and 1s map to numbers, decimals, and emoji.",
      layers: [
        {
          label: "Integer (64-bit)",
          badge: "EXACT BASE-2",
          scalePct: 28,
          detail:
            "Whole numbers sum exact powers of two. Fast hardware arithmetic with zero fractional rounding error.",
          metric: "42 -> 00101010",
        },
        {
          label: "IEEE-754 Float",
          badge: "SIGN + EXP + MANTISSA",
          scalePct: 54,
          detail:
            "Splits 64 bits into sign (1), exponent (11), and fraction (52). Huge range, tiny base-2 rounding on 0.1.",
          metric: "0.1+0.2 != 0.3",
        },
        {
          label: "UTF-8 ASCII ('A')",
          badge: "1 BYTE",
          scalePct: 76,
          detail:
            "Leading bit 0 means 1-byte classic ASCII — zero overhead for source code, JSON keys, and English text.",
          metric: "0x41 (1 byte)",
        },
        {
          label: "UTF-8 Emoji (🚀)",
          badge: "4 BYTES",
          scalePct: 100,
          detail:
            "Leading bits 11110xxx signal a 4-byte Unicode code point (U+1F680), supporting 1.1M+ symbols worldwide.",
          metric: "F0 9F 9A 80",
        },
      ],
    },
    whyItMatters:
      "Knowing integer cents vs floats prevents subtle billing bugs, and understanding UTF-8 explains why string byte length and visible character count aren't always equal.",
    commonMyth:
      "String length (`len` or `.length`) does not always equal the number of visible characters — emojis like 👨‍👩‍👧‍👦 combine multiple Unicode code points.",
    keywords: ["binary", "floating point", "ieee 754", "utf8", "unicode", "encoding", "bytes"],
  },
];
