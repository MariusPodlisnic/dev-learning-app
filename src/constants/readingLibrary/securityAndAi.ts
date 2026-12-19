import type { ReadingArticle } from "./types";

export const SECURITY_AND_AI_ARTICLES: readonly ReadingArticle[] = [
  // ── SUBJECT 5: SECURITY & AUTH ESSENTIALS (3) ──
  {
    id: "sessions-jwt-oauth",
    subjectId: "security",
    icon: "lib_auth_keycard",
    title: "How Logins Work: Sessions, JWTs & 'Sign in with Google'",
    readMinutes: 5,
    tldr: "Websites forget who you are after every click unless you show a pass. Sessions are coat-check tickets looked up on the server, JWTs are tamper-proof ID badges you carry around, and OAuth lets Google or GitHub vouch for you.",
    sections: [
      {
        heading: "Who Are You vs What Can You Do?",
        body: "Security starts with two simple questions. Authentication checks 'Who are you?' (showing your ID at the front desk). Authorization checks 'What are you allowed to touch?' (your hotel keycard opens your room, not everyone else's). Always checking both prevents huge security bugs.",
      },
      {
        heading: "Coat-Check Tickets vs Signed Badges",
        body: "With Server Sessions, logging in gives your browser a random ticket number stored in a safe cookie; on every visit, the server checks its list to see who holds that ticket (super easy to log someone out instantly). With a JWT (JSON Web Token), the server hands you a digitally signed badge containing your user ID — any server can verify the signature without checking the database, though badges are kept short-lived for safety.",
      },
    ],
    diagram: {
      kind: "matrix_grid",
      title: "Three Ways Apps Remember Who You Are",
      subtitle: "Click each login approach to see how it works and when to pick it.",
      options: [
        {
          id: "sessions",
          title: "Server Sessions",
          badge: "COAT-CHECK TICKET",
          bestFor: "Websites & dashboards using secure browser cookies",
          tradeoff: "Server checks its session list (usually in fast memory) on each visit",
          highlight: "Easiest way to log someone out instantly if a device is lost.",
        },
        {
          id: "jwt",
          title: "Signed JWT Badges",
          badge: "SELF-CONTAINED",
          bestFor: "Mobile apps and systems with several separate API servers",
          tradeoff: "Harder to cancel early, so access badges expire quickly (5–15 min)",
          highlight: "Great across multiple servers — never put private secrets inside!",
        },
        {
          id: "oauth",
          title: "OAuth 2.0",
          badge: "TRUSTED VOUCH",
          bestFor: "'Continue with Google / GitHub' and connecting third-party apps safely",
          tradeoff: "Involves a few back-and-forth redirect steps to set up cleanly",
          highlight: "Lets users sign in without ever giving your app their password.",
        },
      ],
    },
    whyItMatters:
      "Login is the front door of every app — understanding cookies, signed badges, and 'Sign in with Google' keeps user accounts safe without annoying users.",
    commonMyth:
      "A JWT badge is signed so nobody can forge it, NOT secretly hidden — anyone holding the token can decode and read the text inside it, so never store passwords or secrets in a JWT!",
    keywords: ["jwt", "oauth", "sessions", "auth", "cookies", "login", "security"],
  },
  {
    id: "password-hashing-salting",
    subjectId: "security",
    icon: "lib_hash_vault",
    title: "How Passwords Stay Safe: Hashing & Salting",
    readMinutes: 4,
    tldr: "Apps should NEVER save your real password. Instead, they mix it with random seasoning (a salt) and run it through a one-way blender (a slow hash) that can't be reversed back into the original word.",
    sections: [
      {
        heading: "Encryption Is a Locked Box; Hashing Is a Blender",
        body: "Encryption is two-way: lock a message with a key, and unlock it later to read the original. Hashing is one-way, like blending strawberries into a smoothie — you can't un-blend a smoothie back into whole fruit! When you log in later, the server blends what you typed and checks if the two smoothies match.",
      },
      {
        heading: "Why We Add Random Salt & Make It Intentionally Slow",
        body: "Two people often pick the same common password. Adding a unique random 'salt' string to each user's password makes their blended results look totally different. We also use deliberately slow password hashers like Argon2id or bcrypt (taking ~0.1 seconds per check): a human never notices a tenth of a second, while a hacker guessing millions of passwords gets stopped cold.",
      },
    ],
    diagram: {
      kind: "pipeline_steps",
      title: "What Happens When You Create a Password",
      subtitle: "Follow how a safe app checks your login without ever saving your real password.",
      steps: [
        {
          label: "Add Random Salt",
          badge: "STEP 01",
          detail:
            "Generates a unique random code for this user and mixes it with the password so identical passwords look completely different.",
          metric: "Unique per user",
        },
        {
          label: "Slow One-Way Hash",
          badge: "STEP 02",
          detail:
            "Runs password + salt through a slow password hasher (like Argon2id or bcrypt) so mass guessing crawls to a halt.",
          metric: "~100 ms / try",
        },
        {
          label: "Save Only Result",
          badge: "STEP 03",
          detail:
            "Saves the salt and scrambled result in the database, then throws away the original plain-text password immediately.",
          metric: "Cannot reverse",
        },
        {
          label: "Match on Login",
          badge: "STEP 04",
          detail:
            "Next time you log in, the server mixes your typed password with your saved salt and checks if the outputs match.",
          metric: "Safe login",
        },
      ],
    },
    whyItMatters:
      "Even if a database backup is ever stolen, properly salted slow hashes (like Argon2id, which uses extra memory to slow down cracking hardware) buy users crucial protection.",
    commonMyth:
      "Encrypting passwords with a secret key is much riskier than hashing — if an attacker steals both the database and the server's key, every single user's real password is exposed immediately.",
    keywords: ["hashing", "salting", "argon2", "bcrypt", "pbkdf2", "encryption", "passwords"],
  },
  {
    id: "web-attacks-visually",
    subjectId: "security",
    icon: "lib_web_shield",
    title: "Stopping Common Web Attacks: XSS, SQL Injection, CSRF & CORS",
    readMinutes: 5,
    tldr: "Most famous web hacks come from one simple mistake: letting untrusted text typed by a stranger get treated like runnable code instead of harmless plain text.",
    sections: [
      {
        heading: "Keep User Text Separate From Code (XSS & SQL Injection)",
        body: "Imagine a form asking for your name, and a prankster types runnable code instead of 'Alex'. If your page pastes that text straight into HTML, the browser accidentally runs their script — that's XSS (Cross-Site Scripting). If your backend glues it straight into a database command, the database runs their command — that's SQL Injection! Both vanish when you treat user input strictly as plain data.",
      },
      {
        heading: "Browser Safety Fences (CORS & CSRF)",
        body: "Imagine having your bank open in tab 1 and a sketchy site open in tab 2. Browsers put a fence between tabs so tab 2 can't read your bank's data unless the bank explicitly permits it (that permission system is CORS). Meanwhile, CSRF tricks your browser into sending your saved bank cookie from tab 2 — blocked easily with modern `SameSite` cookies.",
      },
    ],
    diagram: {
      kind: "toggle_compare",
      title: "Unsafe Shortcut vs Safe Habit",
      subtitle: "Toggle between the risky beginner mistake and the simple, safe way to write it.",
      modes: [
        {
          id: "vuln",
          label: "Risky Shortcut",
          badge: "VULNERABLE",
          summary:
            "User text gets glued directly into database commands or web pages, letting sneaky input run as real code.",
          blocks: [
            { title: "SQL Injection", value: `"WHERE email = '" + userInput + "'"`, tone: "warn" },
            { title: "XSS Script Risk", value: "Pasting raw user text as HTML", tone: "warn" },
            { title: "Cookie Trick (CSRF)", value: "Any outside site triggers your cookie", tone: "warn" },
          ],
          metric: "Easy to exploit",
        },
        {
          id: "safe",
          label: "Safe Habit",
          badge: "PROTECTED",
          summary:
            "User input stays strictly labeled as harmless text, and browser cookies are fenced to your own site.",
          blocks: [
            { title: "Safe SQL Slots", value: "WHERE email = $1  (kept as data)", tone: "accent" },
            { title: "Plain Text UI", value: "Render as escaped text, never raw HTML", tone: "accent" },
            { title: "Locked Cookies", value: "SameSite=Lax + explicit CORS list", tone: "accent" },
          ],
          metric: "Protected by design",
        },
      ],
    },
    whyItMatters:
      "Learning these four everyday habits protects you against the vast majority of real-world website vulnerabilities — and they come up in almost every developer interview.",
    commonMyth:
      "CORS is NOT a lock that stops people from calling your API from a terminal or script — it's specifically a browser safety fence that stops sneaky websites from reading another site's private data.",
    keywords: ["cors", "csrf", "xss", "sql injection", "owasp", "csp", "security"],
  },

  // ── SUBJECT 6: AI & MODERN TECH (3) ──
  {
    id: "llm-internals",
    subjectId: "ai_modern",
    icon: "lib_llm_spark",
    title: "How AI Chatbots (LLMs) Actually Generate Answers",
    readMinutes: 5,
    tldr: "An AI chatbot like ChatGPT or Gemini works like ultra-advanced autocomplete: it chops your prompt into word pieces (tokens), connects clues across the whole message, and predicts the best next piece one step at a time.",
    sections: [
      {
        heading: "Chopping Words Into Pieces & Mapping Meaning",
        body: "AI models don't read letters the way humans do. First, they break your sentence into common chunks called tokens (like turning 'unbelievable' into 'un', 'believ', 'able'). Then each piece gets mapped onto a giant invisible map of meaning where similar ideas — like 'puppy' and 'dog' — sit right next to each other.",
      },
      {
        heading: "Paying Attention & Guessing One Piece at a Time",
        body: "Next comes the secret sauce called Attention: every word checks all the other words around it to understand context (like realizing 'bank' means money when 'deposit' is nearby, or a river when 'water' is nearby). Finally, the model picks the most likely next word piece, adds it to the reply, and repeats the whole loop!",
        bullets: [
          "The 'context window' is the AI's short-term desk — anything pushed off the desk is forgotten.",
          "Lower 'temperature' makes answers steady and focused; higher temperature makes them more creative.",
        ],
      },
    ],
    diagram: {
      kind: "pipeline_steps",
      title: "How an AI Generates One Single Word Piece",
      subtitle: "Click each step to follow your prompt turning into the next word of a reply.",
      steps: [
        {
          label: "Split Into Tokens",
          badge: "STEP 01",
          detail:
            "Chops your text into numbered word chunks (for example, 'unbelievable' becomes 3 smaller tokens).",
          metric: "~3–4 letters each",
        },
        {
          label: "Map Meaning",
          badge: "STEP 02",
          detail:
            "Turns each token into a list of numbers (an embedding) representing its meaning and position in the sentence.",
          metric: "Meaning coordinates",
        },
        {
          label: "Connect Clues",
          badge: "STEP 03",
          detail:
            "Attention layers compare every word with every other word so pronouns, code variables, and instructions link up.",
          metric: "Context awareness",
        },
        {
          label: "Pick Next Piece",
          badge: "STEP 04",
          detail:
            "Scores every possible next piece, picks one, prints it on your screen, and loops again for the next piece.",
          metric: "1 piece per loop",
        },
      ],
    },
    whyItMatters:
      "Once you know AI predicts one piece at a time inside a limited context desk, it immediately makes sense why clear prompts help — and why AI can sometimes sound super confident while inventing a fake fact.",
    commonMyth:
      "AI chatbots don't copy-paste answers from a hidden folder of saved sentences — they generate every single word fresh on the fly from patterns learned during training.",
    keywords: ["llm", "ai", "tokens", "embeddings", "transformer", "attention", "context window"],
  },
  {
    id: "vector-db-rag",
    subjectId: "ai_modern",
    icon: "lib_vector_rag",
    title: "Giving AI an Open-Book Exam: Vector Search & RAG",
    readMinutes: 4,
    tldr: "AI models don't know your private notes or today's news. RAG fixes that by searching your own documents first and handing the best matching paragraphs to the AI right inside the prompt — like an open-book test.",
    sections: [
      {
        heading: "Searching by Meaning Instead of Exact Words",
        body: "Regular search looks for exact letters: if you search 'forgot login', it might miss a help page titled 'how to recover your password'. A Vector Database saves the *meaning* of each paragraph as coordinates on a map, so searching 'forgot login' instantly finds 'recover password' sitting right next door!",
      },
      {
        heading: "How the Open-Book Trick (RAG) Works",
        body: "RAG stands for Retrieval-Augmented Generation — a fancy name for a simple 2-step move. First, retrieve the 3 to 5 most relevant snippets from your own files. Second, paste those snippets into the prompt and tell the AI: 'Answer the user's question using ONLY these notes.' Update a file, and the AI knows it immediately!",
      },
    ],
    diagram: {
      kind: "pipeline_steps",
      title: "Inside an Open-Book AI Assistant (RAG)",
      subtitle: "Trace how an AI answers questions accurately using your own up-to-date notes.",
      steps: [
        {
          label: "Save Note Snippets",
          badge: "PREP STEP",
          detail:
            "Break your docs into bite-sized paragraphs, map each one's meaning as numbers, and save them in a vector database.",
          metric: "Done once upfront",
        },
        {
          label: "Find Best Matches",
          badge: "STEP 01",
          detail:
            "When a user asks a question, search the meaning map to grab the top 3–5 matching paragraphs.",
          metric: "Top snippets",
        },
        {
          label: "Attach to Prompt",
          badge: "STEP 02",
          detail:
            "Paste those real snippets right alongside the user's question like an open-book cheat sheet.",
          metric: "Real facts added",
        },
        {
          label: "Grounded Answer",
          badge: "STEP 03",
          detail:
            "The AI writes a clear answer based on your actual notes and can even point back to the exact source page.",
          metric: "Far fewer guesses",
        },
      ],
    },
    whyItMatters:
      "RAG is the secret behind almost every helpful AI assistant that can answer questions about company handbooks, study notes, or customer support docs without retraining a huge model.",
    commonMyth:
      "Meaning-based vector search isn't always enough on its own — combining it with classic exact-word search works much better when users search for exact order numbers, filenames, or error codes.",
    keywords: ["rag", "vector database", "embeddings", "semantic search", "ai", "pgvector"],
  },
  {
    id: "video-streaming-compression",
    subjectId: "ai_modern",
    icon: "lib_video_stream",
    title: "How Netflix & YouTube Stream Smooth Video on Any Wi-Fi",
    readMinutes: 4,
    tldr: "Raw video files are impossibly huge for the internet. Streaming apps shrink them 500× by only saving what moves from frame to frame, then chop videos into tiny 4-second clips so quality adjusts smoothly when your signal drops.",
    sections: [
      {
        heading: "Don't Redraw the Whole Room Every Frame!",
        body: "A video shows 30 to 60 pictures every second. If someone is talking in a living room, 95% of the background wall never moves! Smart video compressors (called codecs, like H.264 or AV1) save one full picture every few seconds, and for all the frames in between they only store tiny notes like 'the mouth moved slightly to the left'.",
      },
      {
        heading: "Tiny 4-Second Clips That Adapt to Your Wi-Fi",
        body: "Instead of downloading one giant movie file, streaming services slice the movie into hundreds of tiny 2-to-6-second pieces in multiple qualities (360p, 720p, 1080p, 4K). Your video player checks your internet speed after every clip — if you walk into an elevator, it quietly grabs the next 4 seconds in 720p so playback never freezes.",
      },
    ],
    diagram: {
      kind: "layered_stack",
      title: "How Huge Camera Video Becomes Smooth Streaming",
      subtitle: "Click each layer from raw studio footage down to your phone's smooth player.",
      layers: [
        {
          label: "Raw Camera Video (4K)",
          badge: "WAY TOO HUGE",
          scalePct: 100,
          detail:
            "Saves every single pixel's full color 60 times a second — hundreds of times bigger than home Wi-Fi can handle.",
          metric: "~12,000 Mbps",
        },
        {
          label: "Smart Compression",
          badge: "SAVE ONLY CHANGES",
          scalePct: 58,
          detail:
            "Keeps one full snapshot every few seconds and stores only movement changes in between, shrinking size by ~99.8%.",
          metric: "~15–25 Mbps",
        },
        {
          label: "4-Second Web Clips",
          badge: "HLS / DASH",
          scalePct: 36,
          detail:
            "Chops the video into tiny regular web files stored on nearby CDN servers for instant loading and seeking.",
          metric: "Fast nearby clips",
        },
        {
          label: "Auto-Quality Player",
          badge: "NO FREEZING",
          scalePct: 18,
          detail:
            "Measures speed on each clip — drops to lower resolution on weak signal and jumps back to crisp 4K on strong Wi-Fi.",
          metric: "Smooth playback",
        },
      ],
    },
    whyItMatters:
      "Video makes up more than half of all traffic on the internet — understanding smart compression and chunked clips explains how streaming apps, live broadcasts, and video calls feel effortless.",
    commonMyth:
      "YouTube and Netflix don't rely on a mysterious secret internet protocol for normal streaming — those tiny 4-second video clips travel over regular everyday HTTP web requests!",
    keywords: ["video", "hls", "dash", "streaming", "compression", "av1", "h264", "codec"],
  },
];
