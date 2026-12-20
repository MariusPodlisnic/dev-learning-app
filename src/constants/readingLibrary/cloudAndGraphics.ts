import type { ReadingArticle } from "./types";

export const CLOUD_AND_GRAPHICS_ARTICLES: readonly ReadingArticle[] = [
  // ── SUBJECT 9: CLOUD COMPUTING & SCALING APPS (4) ──
  {
    id: "what-the-cloud-is",
    subjectId: "cloud",
    icon: "lib_cloud_datacenter",
    title: "What 'The Cloud' Actually Is",
    readMinutes: 4,
    tldr: "There is no magical sky storage — 'the cloud' is simply giant air-conditioned warehouses filled with hundreds of thousands of real computers (data centers) that anyone can rent over the internet by the second.",
    sections: [
      {
        heading: "Electricity From the Wall Instead of Buying a Generator",
        body: "Twenty years ago, launching a popular website meant buying $50,000 of loud server racks, plugging them into a closet, and praying the air conditioner didn't break. Today, cloud providers (like AWS, Google Cloud, and Cloudflare) run huge football-field-sized data centers worldwide so you can rent one tiny server for $5 a month — or 500 servers for one busy hour — with a single click.",
      },
      {
        heading: "Regions & Availability Zones Explained",
        body: "Cloud providers organize their warehouses into **Regions** (like 'US-East', 'Frankfurt', or 'Tokyo') so your app lives physically close to your users. Inside each region are multiple separate buildings called **Availability Zones** with their own power grids and backup generators — so if a storm knocks out building A, building B keeps your app online.",
      },
    ],
    diagram: {
      kind: "layered_stack",
      title: "Zooming In on 'The Cloud'",
      subtitle: "Click each level from global geography down to the single server running your code.",
      layers: [
        {
          label: "Global Regions",
          badge: "CONTINENTS",
          scalePct: 26,
          detail:
            "Clusters of data centers placed near major cities worldwide (Virginia, London, Singapore) to cut travel delay.",
          metric: "30+ regions",
        },
        {
          label: "Availability Zones",
          badge: "SEPARATE BUILDINGS",
          scalePct: 52,
          detail:
            "Independent nearby buildings with separate power and fiber lines so a single outage never takes you down.",
          metric: "Storm-proof",
        },
        {
          label: "Server Racks",
          badge: "REAL HARDWARE",
          scalePct: 76,
          detail:
            "Rows of real CPUs, GPUs, and fast SSD drives stacked floor-to-ceiling inside cool, guarded halls.",
          metric: "100k+ machines",
        },
        {
          label: "Your Rented Slice",
          badge: "RENT BY SECOND",
          scalePct: 100,
          detail:
            "A virtual server, database, or storage bucket you spin up in seconds and pay only for what you use.",
          metric: "Instant scale",
        },
      ],
    },
    whyItMatters:
      "Understanding cloud basics lets a solo student launch an app to millions of people worldwide for a few dollars — using the exact same infrastructure giant companies rely on.",
    commonMyth:
      "Moving to the cloud doesn't automatically make your bills cheap — leaving oversized test servers or databases running 24/7 by mistake is one of the fastest ways to get a surprise bill!",
    keywords: ["cloud", "aws", "data center", "servers", "regions", "hosting", "infrastructure"],
  },
  {
    id: "load-balancers-autoscaling",
    subjectId: "cloud",
    icon: "lib_load_balancer",
    title: "Load Balancers & Auto-Scaling (Surviving Viral Spikes)",
    readMinutes: 4,
    tldr: "When an app suddenly gets 100× more visitors, one server melts. A Load Balancer acts like a restaurant host directing guests across multiple servers, while Auto-Scaling automatically hires extra servers during rush hour.",
    sections: [
      {
        heading: "The Grocery Store Checkout Problem",
        body: "Imagine a supermarket with 1 checkout lane on a quiet Tuesday morning — everything moves fast. Suddenly a bus full of 200 shoppers arrives! Instead of asking one cashier to scan 200× faster (making one computer giant, called **vertical scaling**), the store opens 10 checkout lanes side by side (adding more computers, called **horizontal scaling**).",
      },
      {
        heading: "Smart Traffic Directing + Health Checks",
        body: "A **Load Balancer** sits in front of your servers and hands each incoming visitor to whichever server is least busy. Even better, it constantly pings every server asking 'Are you healthy?'. If Server #3 freezes or crashes, the Load Balancer quietly stops sending traffic to it so users never see an error page!",
        bullets: [
          "Auto-Scaling watches CPU and traffic: opens new servers when busy, shuts them down at 3 AM to save money.",
          "Servers stay 'stateless' (saving user data in a shared database) so any server can answer any user.",
        ],
      },
    ],
    diagram: {
      kind: "toggle_compare",
      title: "One Lone Server vs Load Balancer + Auto-Scale",
      subtitle: "Toggle to see what happens when a post goes viral and traffic jumps 50×.",
      modes: [
        {
          id: "single",
          label: "Single Server",
          badge: "MELTS ON SPIKE",
          summary:
            "Every single visitor hits one machine. Once CPU hits 100%, pages spin forever and if that server crashes, the whole site dies.",
          blocks: [
            { title: "Traffic Rush", value: "All 50,000 users stuck in 1 line", tone: "warn" },
            { title: "If Server Crashes", value: "100% outage for everyone", tone: "warn" },
            { title: "Nighttime Cost", value: "Must pay for peak size 24/7", tone: "neutral" },
          ],
          metric: "Site crashes",
        },
        {
          id: "balanced",
          label: "Load Balanced Pool",
          badge: "AUTO-SCALES",
          summary:
            "A Load Balancer spreads visitors evenly across healthy servers and spins up extra copies automatically during traffic surges.",
          blocks: [
            { title: "Traffic Rush", value: "Split smoothly across 12 servers", tone: "accent" },
            { title: "If 1 Server Crashes", value: "Traffic reroutes away in seconds", tone: "accent" },
            { title: "Nighttime Cost", value: "Shrinks back to 2 servers overnight", tone: "accent" },
          ],
          metric: "Stays snappy",
        },
      ],
    },
    whyItMatters:
      "Load balancing and horizontal scaling are the core reason apps like Instagram, Spotify, and Netflix stay fast during massive launches and live events.",
    commonMyth:
      "Auto-scaling isn't instantaneous — starting a fresh server can take 30 to 90 seconds, so big launches (like concert ticket drops) still 'pre-warm' extra servers ahead of time.",
    keywords: ["load balancer", "scaling", "autoscaling", "horizontal", "vertical", "cloud", "traffic"],
  },
  {
    id: "serverless-vs-servers",
    subjectId: "cloud",
    icon: "lib_serverless_fn",
    title: "Serverless Functions vs Always-On Servers",
    readMinutes: 4,
    tldr: "Always-on servers are like renting an apartment 24/7 even when you're on vacation. Serverless functions are like calling a taxi — the cloud still uses real servers, but your code only wakes up for the milliseconds someone calls it.",
    sections: [
      {
        heading: "Wait — Are There Actually No Servers in 'Serverless'?",
        body: "Nope! There are definitely real computers running your code. 'Serverless' simply means YOU don't rent, patch, or babysit a server. You upload one small function (like 'process Stripe payment' or 'resize uploaded photo'), and the cloud provider automatically wakes it up when a request arrives and puts it right back to sleep afterward.",
      },
      {
        heading: "The Trade-Off: Zero Idle Cost vs Cold Starts",
        body: "If your side project only gets 50 visitors a day, serverless often costs literally $0 because you don't pay while nobody is visiting. The catch? If a function has been asleep for a while, the very first visitor might wait an extra fraction of a second while it wakes up — called a **cold start**.",
      },
    ],
    diagram: {
      kind: "toggle_compare",
      title: "Always-On Server vs Serverless Function",
      subtitle: "Compare how each handles quiet nights, sudden bursts, and startup speed.",
      modes: [
        {
          id: "server",
          label: "Always-On Server",
          badge: "24/7 READY",
          summary:
            "Your app stays awake around the clock in memory — zero wake-up delay, ideal for steady traffic and live WebSockets.",
          blocks: [
            { title: "First Request", value: "Instant — already warm in RAM", tone: "accent" },
            { title: "Idle at 3 AM", value: "Still paying hourly rent", tone: "warn" },
            { title: "Best Fit", value: "Steady traffic, chat, long background jobs", tone: "neutral" },
          ],
          metric: "0 ms cold start",
        },
        {
          id: "serverless",
          label: "Serverless Function",
          badge: "PAY PER CALL",
          summary:
            "Sleeps at zero cost when idle, then instantly clones itself across hundreds of machines when requests suddenly spike.",
          blocks: [
            { title: "First Request", value: "Tiny wake-up pause (cold start)", tone: "warn" },
            { title: "Idle at 3 AM", value: "$0 — scales all the way to zero", tone: "accent" },
            { title: "Best Fit", value: "Webhooks, APIs, sporadic or bursty traffic", tone: "accent" },
          ],
          metric: "$0 when idle",
        },
      ],
    },
    whyItMatters:
      "Most modern apps mix both: serverless functions for occasional webhooks and API routes, and steady servers for databases or always-connected live features.",
    commonMyth:
      "Serverless isn't always cheaper at huge scale — if your app receives heavy, nonstop traffic 24 hours a day, renting regular always-on servers often costs noticeably less.",
    keywords: ["serverless", "lambda", "edge functions", "cloud", "cold start", "backend"],
  },
  {
    id: "backups-uptime-nines",
    subjectId: "cloud",
    icon: "lib_uptime_nines",
    title: "Backups, Uptime & What '99.99% Reliable' Really Means",
    readMinutes: 4,
    tldr: "Computers fail, cables get cut, and bugs slip through. Reliable apps survive by keeping live backups in separate places — and every extra '9' in uptime (99.9% vs 99.99%) shrinks allowed downtime by 10×.",
    sections: [
      {
        heading: "Why 'The Nine Game' Matters So Much",
        body: "Hearing that a service is '99% reliable' sounds pretty good, right? In reality, 99% uptime means the app can be completely broken for **3.65 full days** every year! That's why cloud teams talk in 'nines': going from 99.9% to 99.99% cuts allowed yearly downtime from nearly 9 hours down to just 52 minutes.",
      },
      {
        heading: "A Backup You Never Tested Isn't a Backup",
        body: "To stay online when hardware breaks, teams use **redundancy** (running at least two copies of everything so there's no single point of failure) and automated database snapshots saved in a different city. Smart teams even practice restoring their backups regularly so they know it actually works during an emergency!",
      },
    ],
    diagram: {
      kind: "layered_stack",
      title: "How Much Downtime Each '9' Allows Per Year",
      subtitle: "Click each reliability tier to see the real-world downtime budget.",
      layers: [
        {
          label: "99.99% ('Four Nines')",
          badge: "BANK / CLOUD TIER",
          scalePct: 20,
          detail:
            "Needs automatic failover across multiple buildings and instant rollbacks. Very costly, ultra-reliable.",
          metric: "~52 min / year",
        },
        {
          label: "99.9% ('Three Nines')",
          badge: "GREAT SAAS",
          scalePct: 45,
          detail:
            "The sweet spot for most serious apps — allows ~43 minutes of surprise trouble per month.",
          metric: "~8.7 hrs / year",
        },
        {
          label: "99.5% Uptime",
          badge: "HOBBY / INTERNAL",
          scalePct: 72,
          detail:
            "Fine for side projects or internal tools that can pause briefly for manual updates.",
          metric: "~43 hrs / year",
        },
        {
          label: "99.0% ('Two Nines')",
          badge: "FREQUENT OUTAGES",
          scalePct: 100,
          detail:
            "Sounds high on paper, yet allows over three and a half full days of total downtime each year!",
          metric: "~3.65 days / year",
        },
      ],
    },
    whyItMatters:
      "You don't need expensive 'five nines' engineering for a school project, but knowing automated backups and avoiding single points of failure protects real users from losing work.",
    commonMyth:
      "Having a live replica copy of your database is NOT the same as a backup — if someone accidentally runs `DELETE FROM users`, that mistake copies straight to the replica in milliseconds! You need time-stamped snapshots too.",
    keywords: ["uptime", "reliability", "backups", "sla", "failover", "cloud", "redundancy"],
  },

  // ── SUBJECT 10: GAME DEV, 3D GRAPHICS & GPUS (4) ──
  {
    id: "why-gpus-beat-cpus",
    subjectId: "graphics_games",
    icon: "lib_gpu_cores",
    title: "Why GPUs Crush CPUs for Games & AI",
    readMinutes: 4,
    tldr: "A CPU is like 8 genius chefs who can cook any complicated recipe fast. A GPU is like 5,000 tiny helpers who only chop vegetables — but they all chop at the exact same instant, making them unbeatable for pixels and AI math.",
    sections: [
      {
        heading: "8 Geniuses vs 5,000 Coordinated Helpers",
        body: "Your main processor (CPU) is brilliant at tricky, unpredictable tasks with lots of `if/else` decisions — like opening apps, checking permissions, or running game rules. A Graphics Processing Unit (GPU) trades away fancy decision-making to pack **thousands of tiny math cores** onto one chip.",
      },
      {
        heading: "Why Both 3D Games and AI Love GPUs",
        body: "A 4K screen has over **8 million pixels** that all need their color calculated 60 times a second! Calculating pixel #1 doesn't depend on pixel #2, so a GPU assigns thousands of tiny helpers to paint huge chunks of the screen simultaneously. Turns out, training and running AI models is ALSO millions of simple, independent multiplications — which is why gaming chips accidentally became the engines of modern AI!",
      },
    ],
    diagram: {
      kind: "toggle_compare",
      title: "CPU vs GPU Architecture",
      subtitle: "Toggle to compare a few super-fast smart cores against thousands of parallel workers.",
      modes: [
        {
          id: "cpu",
          label: "CPU (The Brain)",
          badge: "4–16 FAST CORES",
          summary:
            "Optimized to finish one complicated, twisty sequence of steps as fast as humanly possible.",
          blocks: [
            { title: "Core Style", value: "Few huge, super-smart cores", tone: "accent" },
            { title: "Superpower", value: "Complex logic, OS, databases, branching", tone: "accent" },
            { title: "Weak Spot", value: "Slow at repeating the same math 8 million times", tone: "warn" },
          ],
          metric: "Low latency",
        },
        {
          id: "gpu",
          label: "GPU (The Army)",
          badge: "1,000s OF CORES",
          summary:
            "Optimized to apply the exact same simple math formula across millions of pixels or AI numbers all at once.",
          blocks: [
            { title: "Core Style", value: "Thousands of tiny simple math cores", tone: "accent" },
            { title: "Superpower", value: "3D graphics, video effects, AI models", tone: "accent" },
            { title: "Weak Spot", value: "Terrible at unpredictable `if/else` logic", tone: "warn" },
          ],
          metric: "Massive parallel",
        },
      ],
    },
    whyItMatters:
      "Understanding CPUs vs GPUs explains why laptops have two chips, why AI training requires GPU clusters, and why browsers hand smooth animations over to the GPU.",
    commonMyth:
      "A GPU cannot replace your CPU — without a CPU running the operating system and feeding organized batches of work to the GPU, those thousands of tiny helpers would have no idea what to do.",
    keywords: ["gpu", "cpu", "graphics", "parallel", "ai", "games", "hardware", "pixels"],
  },
  {
    id: "how-3d-becomes-2d",
    subjectId: "graphics_games",
    icon: "lib_3d_pipeline",
    title: "How 3D Game Worlds Flatten Onto Your 2D Screen",
    readMinutes: 4,
    tldr: "Every 3D character, mountain, and spaceship in a video game is actually made of thousands of flat triangles. Your GPU positions those triangles in front of a virtual camera, figures out which pixels they cover, and shades them with light.",
    sections: [
      {
        heading: "Why Everything in 3D Games Is Made of Triangles",
        body: "Why triangles instead of squares or circles? Because any 3 points in 3D space ALWAYS form one perfectly flat surface — a triangle can never bend or wobble! Glue 50,000 tiny triangles together like origami and your eyes see a smooth hero character or sleek sports car.",
      },
      {
        heading: "Flattening Depth & Painting Light (Shaders)",
        body: "To show a 3D world on your flat monitor, the GPU looks through a virtual camera (making far-away objects shrink naturally), turns each triangle into flat screen pixels (called **rasterization**), checks which object is closest so distant walls stay hidden behind closer characters, and runs tiny paint programs called **shaders** to calculate sunlight, shadows, and shiny reflections.",
      },
    ],
    diagram: {
      kind: "pipeline_steps",
      title: "The 3D-to-2D Graphics Pipeline",
      subtitle: "Click each step to watch a 3D triangle mesh turn into a lit frame on screen.",
      steps: [
        {
          label: "Triangle Mesh",
          badge: "STEP 01",
          detail:
            "Loads 3D corner points (vertices) for characters, trees, and buildings in the game world.",
          metric: "100k+ triangles",
        },
        {
          label: "Camera Projection",
          badge: "STEP 02",
          detail:
            "Moves the world relative to the player's camera and shrinks far objects for realistic 3D perspective.",
          metric: "3D -> 2D view",
        },
        {
          label: "Cover Pixels",
          badge: "STEP 03",
          detail:
            "Figures out exactly which tiny screen squares each triangle covers, skipping hidden surfaces behind closer objects.",
          metric: "Depth check",
        },
        {
          label: "Light & Shaders",
          badge: "STEP 04",
          detail:
            "Tiny GPU shader programs mix textures, shadows, fog, and shiny reflections to choose each pixel's final color.",
          metric: "Final frame!",
        },
      ],
    },
    whyItMatters:
      "Once you picture 3D graphics as triangles + camera math + shaders, settings like 'Shadow Quality', 'Texture Detail', and 'Ray Tracing' in every game menu instantly make sense.",
    commonMyth:
      "3D game objects are completely hollow inside like paper shells — if the camera accidentally clips inside a rock or character, you see straight through the empty backside!",
    keywords: ["3d", "graphics", "triangles", "shaders", "gpu", "rasterization", "games"],
  },
  {
    id: "game-loop-fps",
    subjectId: "graphics_games",
    icon: "lib_game_loop",
    title: "Inside the Game Loop & Frame Rates (FPS)",
    readMinutes: 4,
    tldr: "Unlike a normal website that sits still waiting for you to click, a video game runs a nonstop heartbeat loop — reading your controller, moving physics, and drawing a brand-new picture 60 to 120 times every second.",
    sections: [
      {
        heading: "A Nonstop 3-Step Heartbeat",
        body: "From the moment a game opens until you quit, one giant `while (running)` loop spins relentlessly. Each spin does three jobs in order: **1. Input** (did you press Jump?), **2. Update** (pull the hero down with gravity and check if they hit a coin), and **3. Render** (draw the whole updated scene).",
      },
      {
        heading: "Why Delta Time Stops Fast PCs From Playing in Fast-Forward",
        body: "Back in the 1990s, some games moved characters '5 pixels per frame'. On a computer twice as fast, the character ran at double speed! Modern games fix this with **delta time** (`dt` — the tiny fraction of a second elapsed since the last frame) and multiply `speed * dt` so your character walks at the exact same real-world speed at 30 FPS or 144 FPS.",
      },
    ],
    diagram: {
      kind: "pipeline_steps",
      title: "One Tick of a 60 FPS Game Loop",
      subtitle: "Follow the 4-stage heartbeat that repeats every 16.6 milliseconds.",
      steps: [
        {
          label: "Read Controls",
          badge: "PHASE 01",
          detail:
            "Checks which keyboard keys, mouse movements, or controller sticks are held down right now.",
          metric: "Instant input",
        },
        {
          label: "Measure Delta (`dt`)",
          badge: "PHASE 02",
          detail:
            "Checks how many milliseconds passed since the previous frame so movement stays fair on every device.",
          metric: "~0.016 sec",
        },
        {
          label: "Physics & AI",
          badge: "PHASE 03",
          detail:
            "Moves characters, applies gravity, checks collisions, and updates enemy decisions for this tick.",
          metric: "World updates",
        },
        {
          label: "Draw & Swap",
          badge: "PHASE 04",
          detail:
            "Draws the new frame onto a hidden back buffer, then flips it onto your screen cleanly with zero flicker.",
          metric: "60+ times/sec",
        },
      ],
    },
    whyItMatters:
      "The game loop pattern isn't just for video games — interactive simulations, canvas visualizers, and smooth animations all use this exact heartbeat!",
    commonMyth:
      "A 120 FPS screen doesn't just look prettier — it also cuts the wait between pressing a button and seeing your character react in half compared to 60 FPS.",
    keywords: ["game loop", "fps", "delta time", "physics", "rendering", "gamedev", "games"],
  },
  {
    id: "multiplayer-netcode-ping",
    subjectId: "graphics_games",
    icon: "lib_netcode_ping",
    title: "Multiplayer Netcode: Ping, Lag & Clever Illusions",
    readMinutes: 4,
    tldr: "Even light takes 50+ milliseconds to travel between players and a game server. Online games feel instant anyway thanks to clever illusions — predicting your movement locally and rewinding time slightly when checking hits.",
    sections: [
      {
        heading: "Why You Can't Wait for the Server Before Moving",
        body: "Suppose your ping (round-trip message time to the server) is 80 milliseconds. If pressing 'Walk Forward' waited for your message to reach the server and come back before moving your character, the controls would feel like walking through thick mud! Instead, your computer moves your character **immediately** (called Client-Side Prediction) and checks with the server a moment later to make sure they agree.",
      },
      {
        heading: "How 'Lag Compensation' & Rollback Make Hits Feel Fair",
        body: "Because messages take time to arrive, you are always seeing other players a tiny fraction of a second in the past. In shooters, the server briefly rewinds its clock by your ping to check if your crosshair really was on the target when you clicked. In fighting games, **Rollback Netcode** guesses your opponent kept pressing their last button — and if a late packet proves they actually blocked, it silently rewinds and replays the last 2 frames!",
      },
    ],
    diagram: {
      kind: "matrix_grid",
      title: "Three Tricks Online Games Use to Hide Lag",
      subtitle: "Click each netcode technique to see how it creates smooth multiplayer.",
      options: [
        {
          id: "prediction",
          title: "Client Prediction",
          badge: "SNAPPY CONTROLS",
          bestFor: "Moving your own character with zero input delay in shooters & RPGs",
          tradeoff: "If your Wi-Fi drops, your character may suddenly 'rubber-band' back",
          highlight: "Your device acts first and reconciles quietly with the server.",
        },
        {
          id: "interpolation",
          title: "Smooth Blending",
          badge: "NO TELEPORTING",
          bestFor: "Gliding other players smoothly between server updates (20–60 updates/sec)",
          tradeoff: "Shows other players ~50 ms in the past to guarantee smooth motion",
          highlight: "Turns choppy network snapshots into fluid character animation.",
        },
        {
          id: "rollback",
          title: "Rollback Netcode",
          badge: "FIGHTING GAMES",
          bestFor: "Frame-exact 1v1 games where freezing for lag would ruin timing",
          tradeoff: "Needs fast game logic that can save & replay recent frames invisibly",
          highlight: "Guesses inputs locally and rewinds a few milliseconds if wrong.",
        },
      ],
    },
    whyItMatters:
      "Multiplayer netcode is one of the coolest applied distributed-systems problems in computer science — balancing physics, fairness, anti-cheat, and the speed of light all at once.",
    commonMyth:
      "Having a super-fast 1 Gbps download speed does NOT guarantee low ping — ping measures travel distance and Wi-Fi stability (latency), not how wide your internet pipe is (bandwidth).",
    keywords: ["netcode", "ping", "lag", "multiplayer", "rollback", "games", "latency"],
  },
];
