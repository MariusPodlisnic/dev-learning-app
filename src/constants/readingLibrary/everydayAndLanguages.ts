import type { ReadingArticle } from "./types";

export const EVERYDAY_AND_LANGUAGES_ARTICLES: readonly ReadingArticle[] = [
  // ── SUBJECT 11: EVERYDAY TECH MAGIC (4) ──
  {
    id: "how-gps-works",
    subjectId: "everyday_tech",
    icon: "lib_gps_satellites",
    title: "How GPS Pinpoints Your Location From Space",
    readMinutes: 4,
    tldr: "Your phone doesn't send any signal up to space! Instead, ~30 satellites orbiting Earth constantly broadcast the exact time — and your phone measures tiny nanosecond delays from 4 satellites to calculate where you stand.",
    sections: [
      {
        heading: "Measuring Distance Using Lightning and Thunder",
        body: "Ever counted seconds between seeing lightning and hearing thunder to guess how far away a storm is? GPS works the exact same way — just with radio waves traveling at the speed of light! Each GPS satellite carries ultra-precise atomic clocks and broadcasts a tiny radio message saying: 'I am Satellite #12, here is my exact orbit spot, and the time right now is 12:00:00.000000.'",
      },
      {
        heading: "Why You Need 4 Satellites (Not Just 1)",
        body: "Hearing from 1 satellite tells your phone how far away you are — narrowing you down to a giant sphere. A 2nd satellite shrinks that to a circle, a 3rd narrows it to two spots (only one of which is on Earth!), and a **4th satellite** fixes any tiny clock error inside your phone down to a few meters!",
        bullets: [
          "Because GPS is listen-only, billions of phones can use it at once without ever overloading the satellites.",
          "Fun fact: satellites orbit so fast and high that Einstein's relativity makes their clocks tick slightly faster — GPS math actually corrects for Einstein every single second!",
        ],
      },
    ],
    diagram: {
      kind: "pipeline_steps",
      title: "How Your Phone Finds Your Blue Dot on a Map",
      subtitle: "Follow how silent radio signals from space turn into street-level accuracy.",
      steps: [
        {
          label: "Satellites Broadcast",
          badge: "STEP 01",
          detail:
            "GPS satellites 20,000 km above Earth beam down their exact position and atomic clock timestamp nonstop.",
          metric: "Speed of light",
        },
        {
          label: "Measure Delay",
          badge: "STEP 02",
          detail:
            "Your phone compares when a signal left space vs when it arrived (~67 milliseconds later) to compute distance.",
          metric: "Nanosecond math",
        },
        {
          label: "Intersect 4 Signals",
          badge: "STEP 03",
          detail:
            "Combines distances from at least 4 satellites to lock in your exact latitude, longitude, height, and true clock.",
          metric: "3D + clock fix",
        },
        {
          label: "Blue Dot Ready",
          badge: "STEP 04",
          detail:
            "Places your position within ~3–5 meters — working offline even with zero cell signal or mobile data!",
          metric: "~3m accuracy",
        },
      ],
    },
    whyItMatters:
      "GPS powers maps, rideshares, delivery tracking, aviation, and even global financial clock synchronization — all from clever math and timing.",
    commonMyth:
      "GPS does NOT need Wi-Fi or cellular data to know your coordinates — your phone only uses internet to download the visual street map tiles to draw underneath your blue dot!",
    keywords: ["gps", "satellites", "location", "maps", "relativity", "everyday tech"],
  },
  {
    id: "wifi-bluetooth-5g",
    subjectId: "everyday_tech",
    icon: "lib_wireless_waves",
    title: "How Wi-Fi, Bluetooth & 5G Send Data Through Thin Air",
    readMinutes: 4,
    tldr: "Wi-Fi, Bluetooth, and 5G are all invisible flavors of light (radio waves) pulsing at different rhythms. They trade off three things — speed, distance, and battery life — so headphones, laptops, and cell towers each shine at their own job.",
    sections: [
      {
        heading: "Invisible Flashlight Blinks Packed With 0s and 1s",
        body: "Imagine signaling a friend across a dark yard by flicking a flashlight on and off in Morse code. Wireless chips do the exact same thing using invisible radio waves — subtly changing the wave's height, speed, or timing millions of times a second to encode streams of 0s and 1s.",
      },
      {
        heading: "Why We Still Need All Three Instead of Just One",
        body: "Physics forces a classic trade-off: higher-frequency waves carry huge amounts of data super fast, yet get blocked easily by brick walls and drain tiny batteries quickly. That's why Bluetooth whispers gently across your room to save earbud battery, Wi-Fi blankets your home at gigabit speed, and 5G switches towers smoothly while you ride in a car.",
      },
    ],
    diagram: {
      kind: "matrix_grid",
      title: "Bluetooth vs Wi-Fi vs 5G Cellular",
      subtitle: "Click each wireless tech to compare its range, speed, and battery trade-offs.",
      options: [
        {
          id: "bluetooth",
          title: "Bluetooth",
          badge: "TINY BATTERY",
          bestFor: "Wireless earbuds, keyboards, smartwatches, nearby speakers (~10m)",
          tradeoff: "Short range and slower speeds — not meant for downloading big games",
          highlight: "Sips tiny amounts of power so earbuds last all day.",
        },
        {
          id: "wifi",
          title: "Wi-Fi (2.4 / 5 / 6 GHz)",
          badge: "HOME SPEED",
          bestFor: "Fast home & cafe internet for laptops, TVs, and phones (~30–50m)",
          tradeoff: "Drops when you walk down the street; thick walls weaken 5/6 GHz",
          highlight: "Best balance of blazing speed and free local bandwidth.",
        },
        {
          id: "5g",
          title: "4G / 5G Cellular",
          badge: "CITY-WIDE",
          bestFor: "Staying online across miles while walking, driving, or riding trains",
          tradeoff: "Uses more battery and relies on carrier cell towers & data plans",
          highlight: "Seamlessly hands your call or video from one tower to the next.",
        },
      ],
    },
    whyItMatters:
      "Understanding wireless trade-offs immediately explains why your 2.4 GHz Wi-Fi reaches the backyard better than 5 GHz, and why Bluetooth devices hop frequencies 1,600 times a second to avoid microwave interference!",
    commonMyth:
      "A full Wi-Fi signal icon only proves your phone has a strong connection to the router in your hallway — it doesn't guarantee the router itself has a working internet line to the outside world.",
    keywords: ["wifi", "bluetooth", "5g", "wireless", "radio", "networking", "everyday tech"],
  },
  {
    id: "how-qr-codes-work",
    subjectId: "everyday_tech",
    icon: "lib_qr_matrix",
    title: "How QR Codes Still Scan Even When Half-Scratched",
    readMinutes: 4,
    tldr: "A QR code is a tiny 2D grid of black and white bits with three built-in target squares so your camera knows which way is up — plus clever backup math that lets it rebuild up to 30% missing or smudged squares!",
    sections: [
      {
        heading: "Why Every QR Code Has Three Big Corner Squares",
        body: "Ever noticed you can scan a restaurant menu QR code upside-down, sideways, or from an awkward angle and it still pops open instantly? Look at the corners: **three** corners have big bullseye squares, and the fourth corner does NOT. That missing fourth bullseye tells your camera immediately which way is right-side up and how tilted the paper is.",
      },
      {
        heading: "Built-In Self-Healing Math (Error Correction)",
        body: "The remaining tiny dots spell out a URL or text in binary — followed by extra backup dots calculated using clever error-correction math (called Reed-Solomon, the same math NASA used on Voyager spacecraft!). Even if coffee spills over a corner or a company puts its logo right in the middle, your phone mathematically reconstructs the hidden bits!",
      },
    ],
    diagram: {
      kind: "layered_stack",
      title: "Anatomy of a QR Code",
      subtitle: "Click each part hidden inside those black and white squares.",
      layers: [
        {
          label: "3 Corner Bullseyes",
          badge: "ORIENTATION",
          scalePct: 26,
          detail:
            "Lets your phone lock onto the code in milliseconds — even upside down, sideways, or printed on a curved cup.",
          metric: "Any angle",
        },
        {
          label: "Timing & Format Strips",
          badge: "GRID RULER",
          scalePct: 50,
          detail:
            "Alternating black/white dots act like a tiny ruler telling the camera how big each data square is.",
          metric: "Exact grid size",
        },
        {
          label: "Your Data Bits",
          badge: "THE MESSAGE",
          scalePct: 76,
          detail:
            "Black = 1, White = 0. Zig-zags across the grid storing a website link, Wi-Fi password, or ticket code.",
          metric: "Up to ~4k chars",
        },
        {
          label: "Backup Recovery Bits",
          badge: "SELF-HEALING",
          scalePct: 100,
          detail:
            "Extra mathematical parity blocks let the camera repair scratches, dirt, or a center brand logo automatically.",
          metric: "Up to 30% damage",
        },
      ],
    },
    whyItMatters:
      "Error-correcting codes aren't just for QR menus — the exact same mathematical idea protects scratched Blu-rays, Wi-Fi packets, SSD drives, and deep-space satellite photos.",
    commonMyth:
      "A QR code doesn't secretly connect to a special 'QR server' — it simply holds plain text (usually a normal web link) directly inside the dots, which means you should still check the preview URL before tapping unfamiliar stickers!",
    keywords: ["qr code", "barcodes", "error correction", "binary", "camera", "everyday tech"],
  },
  {
    id: "how-tap-to-pay-works",
    subjectId: "everyday_tech",
    icon: "lib_tap_payment",
    title: "What Happens in 2 Seconds When You Tap Your Card or Phone",
    readMinutes: 4,
    tldr: "Tap-to-pay uses tiny short-range radio power (NFC) to wake up your card's chip, generate a one-time cryptographic signature, zip across card networks to your bank for a fraud check, and beam back 'Approved' in under 2 seconds.",
    sections: [
      {
        heading: "How Your Plastic Card Runs a Tiny Computer With No Battery",
        body: "Your contactless bank card has a real microchip inside it — yet no battery! When you hold it within 4 centimeters of the payment reader, the reader's tiny magnetic field wirelessly powers the card's chip for a split second (called NFC, Near Field Communication), just long enough to compute a one-time security code.",
      },
      {
        heading: "Why Apple Pay & Google Pay Are Even Safer Than Swiping",
        body: "Old magnetic stripes sent your exact real card number every single time, making skimming easy. Modern chips and phone wallets create a **brand-new one-time cryptographic token** for every purchase. Even if a hacker recorded the wireless signal at the coffee shop, that one-time code is completely useless anywhere else!",
      },
    ],
    diagram: {
      kind: "pipeline_steps",
      title: "The 2-Second Journey of a Contactless Tap",
      subtitle: "Click each step from tapping the terminal to hearing the 'Approved' beep.",
      steps: [
        {
          label: "NFC Wake-Up",
          badge: "STEP 01",
          detail:
            "Reader powers your card chip (or wakes your phone wallet after Face ID) within ~4 cm and receives a one-time token.",
          metric: "~0.2 sec",
        },
        {
          label: "Store -> Network",
          badge: "STEP 02",
          detail:
            "Terminal sends the encrypted amount and token through the store's payment processor to Visa/Mastercard.",
          metric: "~0.4 sec",
        },
        {
          label: "Bank Fraud Check",
          badge: "STEP 03",
          detail:
            "Your bank verifies the cryptographic proof, checks your balance, and scores fraud signals in milliseconds.",
          metric: "~0.6 sec",
        },
        {
          label: "Approved Beep!",
          badge: "STEP 04",
          detail:
            "Your bank reserves the funds and sends an 'Approved' message back — actual bank settlement happens quietly overnight.",
          metric: "<2 sec total",
        },
      ],
    },
    whyItMatters:
      "Seeing how tokenization and one-time cryptographic proofs work explains why tapping your phone is actually one of the safest ways to pay — far safer than handing someone your physical card number.",
    commonMyth:
      "Money does NOT physically arrive in the coffee shop's bank account the second it beeps — the 2-second tap is only an *authorization hold*, while banks settle the real money in batches later.",
    keywords: ["nfc", "payments", "apple pay", "credit card", "tokenization", "everyday tech"],
  },

  // ── SUBJECT 12: PROGRAMMING LANGUAGES & COMPILERS (4) ──
  {
    id: "compiled-vs-interpreted",
    subjectId: "languages",
    icon: "lib_compiled_interp",
    title: "Compiled vs Interpreted Languages (Python vs C++ vs JS)",
    readMinutes: 4,
    tldr: "Computers only understand raw machine 0s and 1s. Compiled languages translate your whole program upfront for maximum speed (like C++ or Rust), while interpreted languages translate line-by-line on the fly for quick experimenting (like Python).",
    sections: [
      {
        heading: "Translating a Whole Book vs a Live Interpreter",
        body: "Imagine you wrote a cookbook in English and want a chef who only speaks Japanese to cook it. **Compiling** is hiring a translator to translate the entire book into Japanese ahead of time: it takes a moment upfront, yet once done the chef cooks at lightning speed! **Interpreting** is having a live translator stand beside the chef reading one line at a time: you can tweak recipes immediately with zero waiting, though cooking runs a little slower.",
      },
      {
        heading: "The Best of Both Worlds (JIT Compilers)",
        body: "Modern languages blur the line cleverly! JavaScript (in Chrome's V8 engine) and Java start running immediately like an interpreter, watch which loops run thousands of times, and secretly compile just those hot spots into super-fast machine code on the fly — called **JIT (Just-In-Time) compilation**.",
      },
    ],
    diagram: {
      kind: "matrix_grid",
      title: "Three Ways Languages Turn Code Into Action",
      subtitle: "Click each style to compare startup speed, raw performance, and popular examples.",
      options: [
        {
          id: "compiled",
          title: "Compiled Ahead (C++, Rust, Go)",
          badge: "BLAZING FAST",
          bestFor: "Game engines, operating systems, browsers, high-speed servers",
          tradeoff: "Wait for a build step before running; compiles per OS/CPU type",
          highlight: "Produces a standalone native file that runs straight on the CPU.",
        },
        {
          id: "interpreted",
          title: "Interpreted (Python, Ruby)",
          badge: "FAST TO WRITE",
          bestFor: "Learning to code, AI/data scripts, quick prototypes, automation",
          tradeoff: "Runs slower on raw loops (though Python calls fast C libraries under the hood!)",
          highlight: "Edit a line and run instantly — super friendly feedback loop.",
        },
        {
          id: "jit",
          title: "Hybrid / JIT (JS, Java, C#)",
          badge: "SMART HYBRID",
          bestFor: "Web apps, mobile apps, big enterprise backends, Unity games",
          tradeoff: "Uses extra memory to profile and optimize code while running",
          highlight: "Starts quickly AND speeds up hot loops automatically at runtime.",
        },
      ],
    },
    whyItMatters:
      "Knowing how languages execute helps you pick the right tool for a project — and explains why Python is unbeatable for AI even though pure Python loops are slower than C++ (its heavy math libraries are written in C/C++!).",
    commonMyth:
      "Python isn't strictly 'purely interpreted' without any compilation — behind the scenes Python first compiles your `.py` file into compact intermediate instructions (bytecode) before running it.",
    keywords: ["compiler", "interpreter", "jit", "python", "cpp", "rust", "javascript", "languages"],
  },
  {
    id: "how-code-becomes-binary",
    subjectId: "languages",
    icon: "lib_ast_compiler",
    title: "How Human Code Turns Into 0s and 1s",
    readMinutes: 4,
    tldr: "A compiler doesn't magically understand English in one leap. It runs a clean 4-stage assembly line: chopping text into words (tokens), building a grammar tree, optimizing shortcuts, and outputting raw CPU instructions.",
    sections: [
      {
        heading: "Step 1 & 2: Words and Grammar Trees",
        body: "When you write `score = 10 + 5 * 2`, a compiler first breaks the raw characters into meaningful pieces called **tokens** (`score`, `=`, `10`, `+`, `5`, `*`, `2`). Next, a **parser** builds a family tree of grammar called an **AST (Abstract Syntax Tree)** so it knows `5 * 2` must happen BEFORE adding `10` — just like order of operations in school math!",
      },
      {
        heading: "Step 3 & 4: Smart Shortcuts & Machine Code",
        body: "Before creating raw binary, the **optimizer** spots easy wins — for example, noticing `10 + 5 * 2` is always `20` and replacing the whole calculation with `20` ahead of time! Finally, the code generator writes exact numeric instructions your CPU chip can run directly.",
      },
    ],
    diagram: {
      kind: "pipeline_steps",
      title: "Inside a Compiler's 4-Stage Assembly Line",
      subtitle: "Trace `score = 10 + 5 * 2` transforming into raw CPU instructions.",
      steps: [
        {
          label: "1. Lexer (Tokens)",
          badge: "CHOP TEXT",
          detail:
            "Strips spaces and comments, turning text into a clean list of labeled pieces: `[ID:score, =, 10, +, 5, *, 2]`.",
          metric: "Clean word list",
        },
        {
          label: "2. Parser (Tree)",
          badge: "GRAMMAR TREE",
          detail:
            "Builds an Abstract Syntax Tree (AST) grouping `5 * 2` under `+ 10`, catching missing parentheses right away.",
          metric: "Syntax checked",
        },
        {
          label: "3. Optimizer",
          badge: "SMART SHORTCUT",
          detail:
            "Pre-calculates constant math (`10 + 5 * 2` -> `20`) and removes unused dead code so the program flies.",
          metric: "Faster code",
        },
        {
          label: "4. Machine Code",
          badge: "0s AND 1s",
          detail:
            "Outputs tiny native CPU commands (`MOV score, 20`) encoded in pure binary ready for silicon hardware.",
          metric: "CPU-ready",
        },
      ],
    },
    whyItMatters:
      "Even if you never build a compiler yourself, understanding tokens and syntax trees explains how code editors highlight colors, auto-format code, and catch syntax errors before you even press Run.",
    commonMyth:
      "You don't need to write ugly, cryptic code to make a compiled program faster — modern optimizers are astonishingly smart and usually optimize clean, readable code better than manual micro-tricks!",
    keywords: ["compiler", "ast", "lexer", "parser", "binary", "machine code", "languages"],
  },
  {
    id: "static-vs-dynamic-types",
    subjectId: "languages",
    icon: "lib_static_types",
    title: "Static vs Dynamic Types (Why TypeScript Exists)",
    readMinutes: 4,
    tldr: "Every variable holds a kind of data — like a number, text, or list. Dynamic languages check types only while running (fast to sketch), while Static languages check types BEFORE you run (catching typos and silly bugs early).",
    sections: [
      {
        heading: "Labeled Moving Boxes vs Mystery Boxes",
        body: "Imagine packing for a move. **Dynamic typing** (like plain JavaScript or Python) lets you toss anything into any box without labeling it — super quick to pack! The catch: you won't discover you accidentally packed a bowling ball in the 'Fragile Glasses' box until you drop it at runtime. **Static typing** (like TypeScript, Rust, or Java) labels every box upfront and warns you immediately if you try putting text where a number belongs.",
      },
      {
        heading: "Why Teams Add TypeScript & Python Type Hints",
        body: "For a 30-line weekend script, dynamic types feel effortless. Once an app grows to 50 files and multiple teammates, static types act like a built-in safety net AND give your editor superpowers — autocompleting exact property names and catching broken renames across the whole project in one second!",
      },
    ],
    diagram: {
      kind: "toggle_compare",
      title: "Dynamic Types vs Static Types",
      subtitle: "Compare how plain JavaScript vs TypeScript catches a typo in `user.emial`.",
      modes: [
        {
          id: "dynamic",
          label: "Dynamic (JS / Python)",
          badge: "CHECK AT RUNTIME",
          summary:
            "Zero extra annotations needed to start — lets you experiment rapidly, though typos hide until that exact line executes.",
          blocks: [
            { title: "Writing Speed", value: "Super fast for small scripts", tone: "accent" },
            { title: "Typo (`user.emial`)", value: "No warning until a user hits that bug!", tone: "warn" },
            { title: "Big Refactors", value: "Easy to miss 1 file during renames", tone: "warn" },
          ],
          metric: "Flexible & quick",
        },
        {
          id: "static",
          label: "Static (TypeScript / Rust)",
          badge: "CHECK BEFORE RUN",
          summary:
            "Your editor underlines mismatched types and typos in red the instant you type them — before users ever see the code.",
          blocks: [
            { title: "Writing Speed", value: "Slight upfront setup, instant autocomplete", tone: "neutral" },
            { title: "Typo (`user.emial`)", value: "Caught immediately with red squiggle!", tone: "accent" },
            { title: "Big Refactors", value: "Compiler lists every spot to update", tone: "accent" },
          ],
          metric: "Fewer live bugs",
        },
      ],
    },
    whyItMatters:
      "Type safety doesn't replace tests, yet it eliminates an entire huge category of annoying 'Cannot read property of undefined' crashes before your code ever ships.",
    commonMyth:
      "Static typing does NOT mean you have to write long type labels on every single variable — modern languages like TypeScript and Rust automatically *infer* most types for you!",
    keywords: ["typescript", "types", "static typing", "dynamic typing", "python", "javascript", "languages"],
  },
  {
    id: "open-source-package-managers",
    subjectId: "languages",
    icon: "lib_package_deps",
    title: "Open Source & Package Managers (`npm`, `pip` & Dependencies)",
    readMinutes: 4,
    tldr: "Nobody builds modern apps from scratch! Open-source libraries let developers share ready-made building blocks freely, and package managers like `npm` and `pip` automatically download, version, and lock them together.",
    sections: [
      {
        heading: "Standing on the Shoulders of Millions of Builders",
        body: "Imagine wanting to bake a cake and having to grow your own wheat, mill flour, and mine salt first. Software used to be a bit like that! Today, **open-source software** means developers around the world publish tested building blocks — for dates, charts, encryption, or web servers — with licenses letting anyone reuse and improve them.",
      },
      {
        heading: "How Package Managers & Lockfiles Keep Projects From Breaking",
        body: "Tools like `npm` (for JavaScript) and `pip` (for Python) read your project's shopping list (`package.json` or `requirements.txt`) and fetch every library you need — plus any helper libraries *those* libraries need (your dependency tree). A **lockfile** (`package-lock.json`) freezes the exact version numbers so your teammate's laptop installs the exact same code as yours!",
        bullets: [
          "Version numbers like `2.4.1` mean `MAJOR.MINOR.PATCH` (2 = breaking change, 4 = new feature, 1 = tiny bugfix).",
          "Keep dependencies tidy — every extra package is code someone else wrote that you now trust.",
        ],
      },
    ],
    diagram: {
      kind: "pipeline_steps",
      title: "What Happens When You Run `npm install`",
      subtitle: "Click each step to see how one command stitches together your project's libraries.",
      steps: [
        {
          label: "Read Shopping List",
          badge: "STEP 01",
          detail:
            "Opens `package.json` to see which libraries and compatible version ranges your project asks for.",
          metric: "Direct deps",
        },
        {
          label: "Resolve Tree",
          badge: "STEP 02",
          detail:
            "Checks the public registry to find exact matching versions for your libraries AND their nested helper packages.",
          metric: "Full dep tree",
        },
        {
          label: "Verify & Download",
          badge: "STEP 03",
          detail:
            "Downloads compressed bundles and checks cryptographic checksums against your lockfile to ensure zero tampering.",
          metric: "Hash-verified",
        },
        {
          label: "Ready to Import",
          badge: "STEP 04",
          detail:
            "Unpacks everything into `node_modules/` so `import ...` works cleanly across your whole app.",
          metric: "Reproducible",
        },
      ],
    },
    whyItMatters:
      "Almost every website, phone, and rocket today runs on open-source building blocks — knowing Semantic Versioning (`MAJOR.MINOR.PATCH`) and lockfiles saves you from mysterious 'worked yesterday, broke today' bugs.",
    commonMyth:
      "Open-source does NOT always mean 'do literally anything with zero rules' — licenses like MIT are super permissive, while others (like GPL) require sharing your own changes if you distribute them.",
    keywords: ["open source", "npm", "pip", "package manager", "dependencies", "semver", "languages"],
  },
];
