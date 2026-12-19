import type { ReadingArticle } from "./types";

export const INTERNET_AND_COMPUTERS_ARTICLES: readonly ReadingArticle[] = [
  // ── SUBJECT 1: HOW THE INTERNET ACTUALLY WORKS (4) ──
  {
    id: "url-journey",
    subjectId: "internet",
    icon: "lib_url_journey",
    title: "What Happens When You Type a URL",
    readMinutes: 4,
    tldr: "When you type a website name and hit Enter, your browser looks up the server's number address, opens a private connection, asks for the page files, and draws what you see — all in a fraction of a second.",
    sections: [
      {
        heading: "1. The Internet's Phone Book (DNS)",
        body: "People like easy names such as devy.dev, but computers on the internet locate each other with number addresses called IP addresses (like 104.21.45.12). First, your browser checks a giant digital phone book called DNS (Domain Name System) to turn the friendly name into that exact number.",
        bullets: [
          "If you visited the site recently, your browser or computer already remembers the number.",
          "If not, your internet provider asks a chain of phone-book servers until it finds the right address.",
        ],
      },
      {
        heading: "2. Saying Hello & Locking the Line",
        body: "Once your browser has the address, it knocks on the server's door and waits for a reply so both sides know messages won't get lost. If the address starts with https://, they also lock the connection right away using encryption so nobody on the same Wi-Fi can read your messages.",
      },
      {
        heading: "3. Fetching the Blueprint & Drawing the Page",
        body: "Now your browser sends a polite request saying 'Please send me the home page.' The server replies with HTML (the text and structure), CSS (colors and layout), and JavaScript (interactive buttons). Your browser reads those instructions and paints the page onto your screen.",
      },
    ],
    diagram: {
      kind: "pipeline_steps",
      title: "How a Website Name Becomes a Page",
      subtitle: "Click each step to follow what happens right after you press Enter.",
      steps: [
        {
          label: "Look Up Address",
          badge: "STEP 01",
          detail:
            "DNS acts like a phone book, turning devy.dev into a numeric server address like 104.21.45.12.",
          metric: "~15 ms",
        },
        {
          label: "Open Safe Line",
          badge: "STEP 02",
          detail:
            "Your device and the server confirm they can hear each other and turn on HTTPS privacy locks.",
          metric: "~35 ms",
        },
        {
          label: "Ask for the Page",
          badge: "STEP 03",
          detail:
            "Your browser sends a web request (HTTP) asking for the page, and the server sends back the HTML files.",
          metric: "~60 ms",
        },
        {
          label: "Draw on Screen",
          badge: "STEP 04",
          detail:
            "The browser reads the structure, applies colors and fonts, and paints the finished pixels on your screen.",
          metric: "~40 ms",
        },
      ],
    },
    whyItMatters:
      "Whenever a website feels slow, knowing these 4 steps helps you tell whether the delay is finding the server, waiting for the server to reply, or downloading huge files.",
    commonMyth:
      "Your browser does NOT wait for every single file to finish downloading before starting — it begins reading the page and fetching images piece by piece as soon as the first data arrives.",
    keywords: ["dns", "tcp", "tls", "http", "browser", "dom", "url", "networking"],
  },
  {
    id: "api-protocols",
    subjectId: "internet",
    icon: "lib_api_protocols",
    title: "How Apps Talk: REST, GraphQL, WebSockets & gRPC",
    readMinutes: 4,
    tldr: "Apps talk to servers through agreed-upon rules called APIs. Different styles fit different jobs — from simple web requests, to picking exact fields, to live chat lines, to ultra-fast server-to-server links.",
    sections: [
      {
        heading: "Think of an API Like a Restaurant Waiter",
        body: "When you tap 'Like' or open your profile, your phone doesn't touch the database directly. Instead, it talks to an API — a waiter that takes your order to the server kitchen and brings back the result. Because apps do very different jobs, engineers created four popular styles of waiters.",
      },
      {
        heading: "Picking the Right Style for the Job",
        body: "Loading a news article is a quick question-and-answer trip, while a live multiplayer game needs instant updates flowing both ways without constantly asking 'anything new yet?'. Matching the style to the app keeps everything fast and simple.",
        bullets: [
          "REST: Simple web addresses for standard requests — the everyday default.",
          "GraphQL: Ask for only the exact pieces of data you want in one trip.",
          "WebSockets: Keep one live phone call open for instant two-way messages.",
          "gRPC: Compact machine-to-machine language built for speed between backend servers.",
        ],
      },
    ],
    diagram: {
      kind: "matrix_grid",
      title: "Four Ways Apps Talk to Servers",
      subtitle: "Click each style to see when beginners and teams choose it.",
      options: [
        {
          id: "rest",
          title: "REST (Web Standard)",
          badge: "MOST COMMON",
          bestFor: "Everyday web & mobile apps, public APIs, fetching profiles or posts",
          tradeoff: "Sometimes sends extra fields you didn't need, or takes 2–3 separate requests",
          highlight: "Start here! Easy to learn, easy to test, and works everywhere.",
        },
        {
          id: "graphql",
          title: "GraphQL",
          badge: "CUSTOM ORDER",
          bestFor: "Screens that need data from several places (user + posts + comments) at once",
          tradeoff: "More setup on the server, and harder to reuse standard web caching",
          highlight: "Great when a mobile app wants exact fields to save battery and data.",
        },
        {
          id: "ws",
          title: "WebSockets",
          badge: "LIVE TWO-WAY",
          bestFor: "Chat apps, live sports scores, multiplayer games, shared whiteboards",
          tradeoff: "Keeping thousands of open connections alive takes extra server care",
          highlight: "Best whenever the server must push updates the instant they happen.",
        },
        {
          id: "grpc",
          title: "gRPC",
          badge: "HIGH SPEED",
          bestFor: "Private backend servers talking rapidly to each other inside a company",
          tradeoff: "Uses compact binary data that humans can't easily read like plain text",
          highlight: "Built for speed and strict rules between internal services.",
        },
      ],
    },
    whyItMatters:
      "Real apps often mix these — for example, using simple REST for loading your profile while opening a WebSocket just for live chat notifications.",
    commonMyth:
      "GraphQL does not automatically make a slow backend fast — if the server still does lots of messy database lookups behind the scenes, the response will still be slow.",
    keywords: ["rest", "graphql", "websockets", "grpc", "protobuf", "http", "api"],
  },
  {
    id: "https-tls-crypto",
    subjectId: "internet",
    icon: "lib_https_tls",
    title: "HTTPS & How Websites Keep Your Data Private",
    readMinutes: 5,
    tldr: "When you see the padlock icon (HTTPS), your browser and the website secretly agree on a scrambled code — even over public coffee-shop Wi-Fi — so nobody listening in can read your messages.",
    sections: [
      {
        heading: "The Coffee-Shop Secret Problem",
        body: "Imagine sitting in a crowded cafe and wanting to pass a secret note to a friend across the room while everyone can hear you. If you scramble your note with a secret password, it's safe — but how do you tell your friend the password without everyone else hearing it first?",
      },
      {
        heading: "A Digital ID Card + A Clever Padlock Trick",
        body: "HTTPS solves this in two steps using a protocol called TLS. First, the website shows a digital ID card (a Certificate) signed by a trusted authority proving it isn't an imposter. Second, the website hands out an open padlock anyone can snap shut (its Public Key), while keeping the only unlocking key private (its Private Key).",
        bullets: [
          "Public + Private keys let two strangers safely agree on a brand-new secret code.",
          "Once both sides share that secret code, they switch to a super-fast everyday scrambler.",
          "Modern HTTPS finishes this whole setup in a single quick back-and-forth.",
        ],
      },
    ],
    diagram: {
      kind: "pipeline_steps",
      title: "How the Padlock Connection Turns On",
      subtitle: "Step through how your browser and a website create a private tunnel in milliseconds.",
      steps: [
        {
          label: "Say Hello",
          badge: "STEP 01",
          detail:
            "Your browser says hello to the server and lists which modern scrambling methods it understands.",
          metric: "First message",
        },
        {
          label: "Show ID Card",
          badge: "STEP 02",
          detail:
            "The server sends back its digital certificate proving it really is the website you typed.",
          metric: "Server reply",
        },
        {
          label: "Check Trust",
          badge: "STEP 03",
          detail:
            "Your browser checks that the ID card is real, not expired, and signed by a trusted authority.",
          metric: "Verified locally",
        },
        {
          label: "Scrambled Tunnel",
          badge: "STEP 04",
          detail:
            "Both sides now share a private session key and scramble every password, cookie, and page sent.",
          metric: "Fast & private",
        },
      ],
    },
    whyItMatters:
      "HTTPS protects your passwords, credit cards, and messages on public Wi-Fi — and on modern devices it runs so fast you never notice any slowdown.",
    commonMyth:
      "HTTPS hides the exact pages you read and anything you type, but your internet provider can still usually see the main website name you connected to (like devy.dev).",
    keywords: ["https", "tls", "ssl", "encryption", "public key", "certificate", "aes"],
  },
  {
    id: "cdn-proxies",
    subjectId: "internet",
    icon: "lib_cdn_edge",
    title: "CDNs & Proxies: Why Websites Feel Fast Worldwide",
    readMinutes: 4,
    tldr: "A proxy is a helpful middleman for internet traffic. A CDN places hundreds of mini copy-servers in cities around the world so photos and pages load from down the street instead of across an ocean.",
    sections: [
      {
        heading: "Two Kinds of Middlemen (Proxies)",
        body: "Imagine sending mail through an assistant. A forward proxy acts as the user's assistant — hiding your home address from websites (like a VPN or office filter). A reverse proxy acts as the website's front desk — greeting visitors, checking security, and sending them to the right server inside.",
      },
      {
        heading: "Why Distance Still Matters on the Internet",
        body: "Even though internet cables carry light, light still needs time to cross an entire ocean and come back. A CDN (Content Delivery Network) solves this by keeping ready-to-serve copies of images, videos, and site files in hundreds of cities. When someone in Tokyo opens a US website, they get the files from a nearby Tokyo server instead.",
      },
    ],
    diagram: {
      kind: "toggle_compare",
      title: "One Main Server vs Global CDN Copies",
      subtitle: "Toggle to see why a visitor across the globe gets a much faster page with a CDN.",
      modes: [
        {
          id: "direct",
          label: "Single Main Server",
          badge: "NO CDN",
          summary:
            "Every visitor on Earth has to send requests all the way to one main building, causing long travel delays and heavy traffic jams.",
          blocks: [
            { title: "Visitor in Tokyo", value: "Data travels ~9,500 km to the US", tone: "warn" },
            { title: "Main Server", value: "Sends every single image & file itself", tone: "warn" },
            { title: "Nearby Copies", value: "None — 0% served locally", tone: "neutral" },
          ],
          metric: "~260 ms wait",
        },
        {
          id: "cdn",
          label: "With Global CDN",
          badge: "LOCAL COPIES",
          summary:
            "A nearby city server answers right away with saved copies of the site, only bothering the main server when something brand new is needed.",
          blocks: [
            { title: "Tokyo CDN Server", value: "Delivers files from ~15 km away", tone: "accent" },
            { title: "Main Server", value: "Handles less than 10% of requests", tone: "accent" },
            { title: "Traffic Spikes", value: "Spread safely across hundreds of cities", tone: "neutral" },
          ],
          metric: "~22 ms wait",
        },
      ],
    },
    whyItMatters:
      "Adding a CDN in front of a website is one of the easiest ways to make it dramatically faster and harder to crash — often without changing a single line of app code.",
    commonMyth:
      "CDNs aren't only for big photos and videos anymore — modern CDNs can also hold onto whole web pages and run quick checks right near the user.",
    keywords: ["cdn", "proxy", "reverse proxy", "nginx", "cloudflare", "latency", "edge"],
  },

  // ── SUBJECT 2: UNDER THE HOOD OF COMPUTERS (4) ──
  {
    id: "stack-vs-heap",
    subjectId: "computers",
    icon: "lib_stack_heap",
    title: "Stack vs Heap Memory & Automatic Cleanup",
    readMinutes: 4,
    tldr: "When your program runs, it uses two kinds of memory: the Stack is a neat, ultra-fast notepad for the function running right now, while the Heap is a big storage room for larger data that needs to stick around.",
    sections: [
      {
        heading: "The Stack: Like a Neat Pile of Plates",
        body: "Imagine stacking plates on a counter — you always put a new plate on top and take the top plate off first. Every time your code calls a function, the computer puts a small memory card on top of the Call Stack for that function's local variables. As soon as the function finishes, that card pops right off and the space is instantly free.",
      },
      {
        heading: "The Heap & the Garbage Collector",
        body: "What if you create a list that keeps growing, or a user profile you need in several places? That goes into the Heap — a huge, flexible storage room. Languages like Python and JavaScript include an automatic helper called a Garbage Collector that periodically sweeps the room and throws away anything your code can no longer reach.",
        bullets: [
          "If a function calls itself forever without stopping, the Stack runs out of room (a Stack Overflow error).",
          "If you accidentally keep adding items to a global list forever, the Heap fills up (a memory leak).",
        ],
      },
    ],
    diagram: {
      kind: "toggle_compare",
      title: "Stack Memory vs Heap Memory",
      subtitle: "Compare how your computer organizes quick temporary variables vs long-lived data.",
      modes: [
        {
          id: "stack",
          label: "The Stack",
          badge: "NEAT & INSTANT",
          summary:
            "Strictly ordered from top to bottom. Adding and clearing space happens automatically the moment a function starts or finishes.",
          blocks: [
            { title: "Speed", value: "Instant — just moves one bookmark", tone: "accent" },
            { title: "Holds", value: "Simple numbers, local variables, bookmarks", tone: "neutral" },
            { title: "Main Risk", value: "Stack Overflow from endless loops of calls", tone: "warn" },
          ],
          metric: "Auto-cleans fast",
        },
        {
          id: "heap",
          label: "The Heap",
          badge: "BIG & FLEXIBLE",
          summary:
            "A giant shared space for lists, text, and objects that can grow in size and live longer than a single function call.",
          blocks: [
            { title: "Speed", value: "Slightly slower to find room and clean up", tone: "neutral" },
            { title: "Holds", value: "Lists, dictionaries, long strings, objects", tone: "accent" },
            { title: "Main Risk", value: "Memory leaks if old data stays referenced", tone: "warn" },
          ],
          metric: "Gigabytes of room",
        },
      ],
    },
    whyItMatters:
      "When you pass a list into a helper function and modify it, both functions point to the exact same list sitting on the Heap — that's why changing it inside the helper changes the original too!",
    commonMyth:
      "Automatic Garbage Collection doesn't make memory leaks impossible — if a forgotten list or event listener still points to old data, the cleaner assumes you still need it and leaves it alone.",
    keywords: ["memory", "stack", "heap", "garbage collection", "pointers", "recursion", "ram"],
  },
  {
    id: "cpu-cache-hierarchy",
    subjectId: "computers",
    icon: "lib_cpu_cache",
    title: "How a CPU Runs Code & Why Caches Matter",
    readMinutes: 5,
    tldr: "Your computer's brain (the CPU) works way faster than its main memory (RAM). To keep the CPU from sitting around waiting, engineers built tiny super-fast memory pockets called caches right inside the chip.",
    sections: [
      {
        heading: "A Chef With a Giant Pantry",
        body: "Think of your CPU as a lightning-fast chef. Main memory (RAM) is a pantry down the hallway, and your SSD hard drive is a grocery store across town. If the chef had to walk down the hall for every single grain of salt, dinner would take forever — so the chef keeps the most-used ingredients right on the cutting board.",
      },
      {
        heading: "Why Keeping Data Together Makes Code Faster",
        body: "Those tiny on-chip cutting boards are called L1, L2, and L3 caches. Whenever the CPU grabs one item from a normal list (an array), it smartly grabs the next several neighbors at the same time. That's why reading items stored side-by-side in memory is much faster than jumping around randomly.",
      },
    ],
    diagram: {
      kind: "layered_stack",
      title: "The Computer Memory Speed Pyramid",
      subtitle: "Click each level from fastest (top) to biggest (bottom) to see the trade-off.",
      layers: [
        {
          label: "L1 Cache (Inside CPU)",
          badge: "TINY · INSTANT",
          scalePct: 16,
          detail:
            "Right next to the CPU's math circuits. Holds only a tiny handful of active numbers, ready immediately.",
          metric: "~1 nanosecond",
        },
        {
          label: "L2 & L3 Cache",
          badge: "SMALL · VERY FAST",
          scalePct: 38,
          detail:
            "Slightly bigger fast pockets on the CPU chip that catch data that didn't fit in L1.",
          metric: "~5–15 ns",
        },
        {
          label: "Main Memory (RAM)",
          badge: "16 – 64 GB",
          scalePct: 68,
          detail:
            "Holds all your currently open apps and data. Fast to humans, but ~100× slower than L1 cache!",
          metric: "~100 ns",
        },
        {
          label: "SSD Storage Drive",
          badge: "512 GB – 4 TB",
          scalePct: 100,
          detail:
            "Keeps your files saved even when power is off. Huge capacity, yet hundreds of times slower than RAM.",
          metric: "~50,000 ns",
        },
      ],
    },
    whyItMatters:
      "How you store your data (packed neatly in a row vs scattered everywhere) can make a program run dramatically faster without changing the math at all.",
    commonMyth:
      "A higher gigahertz (GHz) speed doesn't always double app speed — if your CPU spends most of its time waiting for slow memory or disk reads, a faster clock just waits faster.",
    keywords: ["cpu", "cache", "l1", "ram", "ssd", "latency", "hardware", "locality"],
  },
  {
    id: "threads-event-loop",
    subjectId: "computers",
    icon: "lib_event_loop",
    title: "Threads, Processes & the Event Loop",
    readMinutes: 5,
    tldr: "Programs can stay responsive in two ways: hiring extra workers (processes and threads) or having one clever worker switch tasks whenever something is waiting (an Event Loop).",
    sections: [
      {
        heading: "One Busy Chef vs Three Chefs",
        body: "Suppose you are cooking pasta, toast, and tea. One clever chef can boil water, drop in bread, and chop herbs while waiting for the kettle — that's concurrency (juggling waiting tasks smartly). Hiring three chefs to chop at the exact same second on separate CPU cores is parallelism.",
      },
      {
        heading: "Processes, Threads & Async Event Loops",
        body: "A Process is a whole separate app with its own private memory (like Chrome vs Spotify). Threads are multiple workers inside one app sharing the same memory. Meanwhile, JavaScript and Python async code use an Event Loop: when your code hits `await fetch(...)` to wait on the internet, the single worker immediately helps other users until the answer comes back.",
        bullets: [
          "Waiting on websites, files, or databases -> an Event Loop handles thousands easily.",
          "Heavy math, video editing, or AI training -> split across multiple CPU workers.",
        ],
      },
    ],
    diagram: {
      kind: "pipeline_steps",
      title: "How an Event Loop Juggles Many Users at Once",
      subtitle: "Follow how one thread serves thousands of requests without freezing.",
      steps: [
        {
          label: "Run Active Code",
          badge: "STEP 01",
          detail:
            "Runs normal lines of code until it reaches a slow waiting step like `await fetch(...)` or a database query.",
          metric: "No freezing",
        },
        {
          label: "Wait in Background",
          badge: "STEP 02",
          detail:
            "Hands the waiting network request to the operating system so the app is free to handle the next user.",
          metric: "1000s waiting",
        },
        {
          label: "Ready Line (Queue)",
          badge: "STEP 03",
          detail:
            "The moment a website replies or a timer finishes, that task steps into the 'ready to continue' line.",
          metric: "First in, first out",
        },
        {
          label: "Pick Back Up",
          badge: "STEP 04",
          detail:
            "As soon as the current task pauses, the loop grabs the next ready task and resumes right after `await`.",
          metric: "Instant switch",
        },
      ],
    },
    whyItMatters:
      "If you put a giant slow calculation directly inside an Event Loop (like looping 100 million times), the whole server or screen freezes for every user until it finishes.",
    commonMyth:
      "Writing `async` and `await` does not automatically run slow math on a second CPU core — it only stops your app from wasting time while waiting on network or disk replies.",
    keywords: ["threads", "processes", "event loop", "async", "concurrency", "parallelism", "io"],
  },
  {
    id: "binary-float-utf8",
    subjectId: "computers",
    icon: "lib_binary_utf8",
    title: "Binary, Weird Decimals (0.1 + 0.2) & Emojis (UTF-8)",
    readMinutes: 4,
    tldr: "Inside every computer, everything is stored as simple on/off switches (0s and 1s). That's why whole numbers are exact, decimals like 0.1 have tiny rounding quirks, and UTF-8 lets every language and emoji work together.",
    sections: [
      {
        heading: "Why Does 0.1 + 0.2 Equal 0.30000000000000004?",
        body: "Think about writing 1/3 as a normal decimal: 0.333333... goes on forever, so you eventually have to round it. Computers count in base-2 (binary) instead of base-10, and in binary, simple decimals like 0.1 repeat forever too! Trimming that infinite tail leaves a microscopic speck of rounding dust.",
        bullets: [
          "For prices and money, store whole cents as an integer (1999 instead of 19.99) so pennies never vanish.",
          "When checking decimals in code, check if two numbers are very close instead of strictly equal.",
        ],
      },
      {
        heading: "How 0s and 1s Turn Into Text and Emojis",
        body: "Computers don't understand letters — they only store numbers, so everyone agrees on a lookup chart (like 65 = 'A'). Modern apps use a chart called UTF-8: common English letters take just 1 tiny byte, while accented letters, Arabic, Japanese, and emojis cleanly take 2 to 4 bytes.",
      },
    ],
    diagram: {
      kind: "layered_stack",
      title: "How Raw 0s and 1s Represent Different Things",
      subtitle: "Click each row to see how computers pack numbers, decimals, letters, and emojis.",
      layers: [
        {
          label: "Whole Number (42)",
          badge: "EXACT BINARY",
          scalePct: 28,
          detail:
            "Whole numbers add up exact powers of two (32 + 8 + 2 = 42), so integer math never loses precision.",
          metric: "00101010",
        },
        {
          label: "Decimal Number (0.1)",
          badge: "FLOATING POINT",
          scalePct: 54,
          detail:
            "Splits bits into sign, size, and fraction. Handles huge and tiny numbers, with tiny rounding on 0.1.",
          metric: "0.1 + 0.2 quirk",
        },
        {
          label: "English Letter ('A')",
          badge: "1 BYTE IN UTF-8",
          scalePct: 76,
          detail:
            "Classic English letters and code symbols take just 1 byte each, keeping files small and fast.",
          metric: "Number 65",
        },
        {
          label: "Emoji Symbol (🚀)",
          badge: "4 BYTES IN UTF-8",
          scalePct: 100,
          detail:
            "UTF-8 expands smoothly to 4 bytes when needed, supporting over a million world characters and emojis.",
          metric: "4 bytes total",
        },
      ],
    },
    whyItMatters:
      "Using whole cents for money prevents embarrassing checkout bugs, and knowing UTF-8 explains why a single emoji can count as more than 1 character in some languages.",
    commonMyth:
      "Calling `len(text)` or `.length` does not always match how many symbols a human sees — complex emojis like 👨‍👩‍👧‍👦 are actually several smaller symbols glued together.",
    keywords: ["binary", "floating point", "ieee 754", "utf8", "unicode", "encoding", "bytes"],
  },
];
