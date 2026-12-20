import type { ReadingArticle } from "./types";

export const FRONTEND_AND_OS_ARTICLES: readonly ReadingArticle[] = [
  // ── SUBJECT 7: HOW BROWSERS & FRONTEND WORK (4) ──
  {
    id: "browser-paint-60fps",
    subjectId: "frontend",
    icon: "lib_browser_paint",
    title: "How a Browser Paints a Page at 60 FPS",
    readMinutes: 4,
    tldr: "To make scrolling and animations feel silky smooth, your browser acts like a flipbook artist drawing 60 brand-new pictures every single second — leaving just 16 milliseconds to measure and paint each frame.",
    sections: [
      {
        heading: "A Flipbook Artist Working Against a Tiny Clock",
        body: "Movies and smooth apps trick your eyes by flashing 60 still pictures per second (60 FPS). That means your browser has only about 16 milliseconds — less than a blink — to figure out where every box sits, apply colors and shadows, and display the next picture. If one frame takes too long, you see a stutter called 'jank'.",
      },
      {
        heading: "Why Moving Things Cheaply Keeps Animations Smooth",
        body: "Changing an element's width or height forces the browser to re-measure the whole page like rearranging furniture in a tight room (called Layout). By contrast, sliding or fading a card with `transform` or `opacity` simply slides a pre-painted sticker on your graphics chip — skipping the expensive re-measuring step completely!",
        bullets: [
          "Animate `transform` (slide, scale, rotate) and `opacity` for buttery 60 FPS motion.",
          "Avoid animating `width`, `height`, or `top` every frame on busy pages.",
        ],
      },
    ],
    diagram: {
      kind: "pipeline_steps",
      title: "Inside One 16-Millisecond Browser Frame",
      subtitle: "Click each step to see how code becomes crisp pixels on your screen.",
      steps: [
        {
          label: "Read Structure",
          badge: "STEP 01",
          detail:
            "Reads your HTML elements and CSS rules to decide which boxes exist and what styles apply to each.",
          metric: "Build page map",
        },
        {
          label: "Measure Boxes",
          badge: "STEP 02",
          detail:
            "Calculates the exact width, height, and x/y coordinates of every card, button, and line of text (Layout).",
          metric: "Slow if repeated",
        },
        {
          label: "Paint Pixels",
          badge: "STEP 03",
          detail:
            "Fills in backgrounds, borders, crisp fonts, gradients, and shadows onto separate visual layers.",
          metric: "Color & text",
        },
        {
          label: "Stack Layers",
          badge: "STEP 04",
          detail:
            "Your graphics chip (GPU) blends the finished layers together smoothly — like stacking transparent glass sheets.",
          metric: "<16 ms total",
        },
      ],
    },
    whyItMatters:
      "Knowing the difference between re-measuring a page and sliding a painted layer immediately explains why some animations feel silky smooth on cheap phones while others feel laggy.",
    commonMyth:
      "Smooth animations don't require a faster internet connection — once a page loads, choppy scrolling almost always happens because the browser is doing too much measuring or heavy JavaScript per frame.",
    keywords: ["browser", "fps", "animation", "css", "layout", "paint", "frontend", "dom"],
  },
  {
    id: "react-virtual-dom",
    subjectId: "frontend",
    icon: "lib_react_vdom",
    title: "Why Frameworks Like React Exist (and the Virtual DOM)",
    readMinutes: 4,
    tldr: "Updating dozens of buttons, counters, and notifications by hand gets messy fast. Frameworks like React let you describe what the screen SHOULD look like for any data, then automatically update only the tiny parts that actually changed.",
    sections: [
      {
        heading: "Describing the Result Instead of Micromanaging Steps",
        body: "Imagine updating a scoreboard by hand: every time someone scores, you have to remember to erase the old number, change the leader badge, turn on a confetti banner, and update the streak text. Miss one spot and the screen lies! With React, you simply write a recipe: 'Given the current score, here is what the screen looks like.' Whenever the score changes, React keeps everything in sync automatically.",
      },
      {
        heading: "The Blueprint Sketchpad (Virtual DOM)",
        body: "Rebuilding the real web page from scratch on every single keystroke would be slow. Instead, React first draws a super-fast lightweight sketch in memory (the Virtual DOM), compares the new sketch against the previous sketch (called 'diffing'), and only touches the exact text or button on the real page that changed.",
      },
    ],
    diagram: {
      kind: "toggle_compare",
      title: "Manual Page Edits vs Component Frameworks",
      subtitle: "Compare updating a live shopping cart by hand versus letting React sync it.",
      modes: [
        {
          id: "manual",
          label: "Manual Edits",
          badge: "STEP-BY-STEP",
          summary:
            "Your code manually hunts down every badge, subtotal, and button on the page whenever an item is added or removed.",
          blocks: [
            { title: "When Cart Changes", value: "Update 5 separate HTML spots by hand", tone: "warn" },
            { title: "Bug Risk", value: "Easy for total & badge to go out of sync", tone: "warn" },
            { title: "Best Fit", value: "Tiny static pages with 1 or 2 buttons", tone: "neutral" },
          ],
          metric: "Hard to maintain",
        },
        {
          id: "react",
          label: "React Components",
          badge: "AUTO-SYNCED",
          summary:
            "Change one `cartItems` list, and React compares its quick memory sketch to update only the changed numbers cleanly.",
          blocks: [
            { title: "When Cart Changes", value: "Update 1 piece of state — UI follows", tone: "accent" },
            { title: "Screen Edits", value: "Touches only the exact changed text", tone: "accent" },
            { title: "Reuse", value: "Snap reusable cards & buttons anywhere", tone: "accent" },
          ],
          metric: "Always in sync",
        },
      ],
    },
    whyItMatters:
      "Modern apps have hundreds of moving parts — notifications, filters, dark mode, live forms — and component frameworks keep large screens predictable and fun to build.",
    commonMyth:
      "React isn't always 'faster than plain JavaScript' for one single button — its real superpower is keeping complex interactive screens fast *enough* while making them vastly easier to build without bugs.",
    keywords: ["react", "virtual dom", "components", "frontend", "state", "ui", "javascript"],
  },
  {
    id: "browser-storage-explained",
    subjectId: "frontend",
    icon: "lib_browser_storage",
    title: "Cookies vs Local Storage vs Browser Cache",
    readMinutes: 4,
    tldr: "Your browser has several different pockets for remembering things: Cookies are tiny ID badges mailed back to the server, Local Storage is a personal notebook on your device, and the Browser Cache saves big files like logos so pages load fast.",
    sections: [
      {
        heading: "Three Different Pockets for Three Different Jobs",
        body: "Ever wonder how a website remembers your dark mode theme, keeps you logged in, and loads its logo instantly the second time you visit? Your browser doesn't dump all of that into one junk drawer — it uses separate pockets designed for privacy, speed, and size.",
      },
      {
        heading: "What Belongs in Which Pocket?",
        body: "Because Cookies get attached automatically to every request you send to that website, they stay tiny (~4 KB) and are ideal for secure login passes that JavaScript can't touch (`HttpOnly`). Local Storage stays strictly on your device (up to ~5 MB), making it perfect for cozy preferences like your selected theme or unsaved form drafts.",
        bullets: [
          "Session Storage works just like Local Storage, except it wipes clean the moment you close the tab.",
          "Never store secret passwords or raw credit card numbers in Local Storage!",
        ],
      },
    ],
    diagram: {
      kind: "matrix_grid",
      title: "Inside Your Browser's Storage Pockets",
      subtitle: "Click each storage pocket to see what it holds and whether the server sees it.",
      options: [
        {
          id: "cookies",
          title: "Cookies (~4 KB)",
          badge: "SENT TO SERVER",
          bestFor: "Login session passes & security checks the backend needs on every request",
          tradeoff: "Very tiny space limit, and rides along on network requests",
          highlight: "Best for secure `HttpOnly` login sessions managed by the server.",
        },
        {
          id: "local",
          title: "Local Storage (~5 MB)",
          badge: "STAYS ON DEVICE",
          bestFor: "Dark mode toggle, sound volume, draft text, offline app settings",
          tradeoff: "Any script on the page can read it — never store secrets here",
          highlight: "Simple key-value notebook that survives closing the browser.",
        },
        {
          id: "session",
          title: "Session Storage (~5 MB)",
          badge: "ONE TAB ONLY",
          bestFor: "Multi-step checkout forms or wizard state for a single open tab",
          tradeoff: "Vanishes automatically the moment you close that browser tab",
          highlight: "Great for temporary work you don't want leaking across tabs.",
        },
        {
          id: "cache",
          title: "HTTP Cache (100s of MB)",
          badge: "SPEED BOOST",
          bestFor: "Images, fonts, icons, and JavaScript bundles saved for instant reloads",
          tradeoff: "Browser can clear it automatically when disk space runs low",
          highlight: "Makes repeat visits feel instant without re-downloading big assets.",
        },
      ],
    },
    whyItMatters:
      "Choosing the right pocket keeps logins secure (HttpOnly cookies), preferences snappy (Local Storage), and repeat page loads blazing fast (Cache).",
    commonMyth:
      "Clearing cookies does NOT delete everything a website saved — themes and offline drafts in Local Storage or IndexedDB often stay until you clear full 'Site Data'.",
    keywords: ["cookies", "local storage", "session storage", "cache", "browser", "frontend", "web"],
  },
  {
    id: "responsive-accessibility",
    subjectId: "frontend",
    icon: "lib_responsive_a11y",
    title: "Responsive Design & Accessibility (Building for Everyone)",
    readMinutes: 4,
    tldr: "People open websites on tiny phones, giant monitors, keyboards without mice, and screen readers. Responsive design makes layouts flow like water, while accessibility makes sure every single person can actually use them.",
    sections: [
      {
        heading: "Design Like Water, Not Concrete",
        body: "Years ago, developers built fixed-width websites that looked like shrunken newspapers on phones. Responsive design uses flexible rows (`flexbox` and `grid`) plus breakpoints so three side-by-side cards on a laptop naturally stack into one thumb-friendly column on a phone.",
      },
      {
        heading: "Accessibility Makes Apps Better for Everybody",
        body: "Accessibility (often shortened to `a11y` because there are 11 letters between 'a' and 'y') means building interfaces that work with keyboards, screen readers, and bright sunlight. Good habits — like using real `<button>` tags, clear text contrast, and descriptive labels — don't just help blind or motor-impaired users; they also make apps faster for keyboard power users and clearer outdoors!",
        bullets: [
          "Use real buttons and links instead of clickable `<div>` boxes so keyboard `Tab` and `Enter` work for free.",
          "Check color contrast so light gray text never disappears on bright screens.",
        ],
      },
    ],
    diagram: {
      kind: "layered_stack",
      title: "The 4 Pillars of a Great UI for Every Device",
      subtitle: "Click each layer from structural foundation up to fine visual polish.",
      layers: [
        {
          label: "Semantic Controls",
          badge: "FOUNDATION",
          scalePct: 28,
          detail:
            "Real headings, buttons, inputs, and clear labels let screen readers and keyboards understand your page automatically.",
          metric: "Keyboard-ready",
        },
        {
          label: "Flexible Grid & Flow",
          badge: "RESPONSIVE",
          scalePct: 54,
          detail:
            "Cards wrap and resize cleanly from 360px phones to 2,560px ultrawide monitors with zero horizontal scrolling.",
          metric: "Any screen size",
        },
        {
          label: "Touch Targets & Spacing",
          badge: "ERGONOMICS",
          scalePct: 76,
          detail:
            "Buttons are at least ~44×44px tall so thumbs never mis-tap tiny crowded links on mobile screens.",
          metric: "44px+ tap area",
        },
        {
          label: "Contrast & Reduced Motion",
          badge: "COMFORT",
          scalePct: 100,
          detail:
            "Crisp readable text in both Dark and Light mode, plus respecting users who turn off dizzying animations.",
          metric: "Comfortable UX",
        },
      ],
    },
    whyItMatters:
      "Over half of all web traffic happens on phones, and accessible, well-structured pages also rank better in search engines and break far less often.",
    commonMyth:
      "Accessibility doesn't mean making websites boring or plain — colorful, playful apps can be 100% accessible just by pairing high contrast with proper labels and keyboard support.",
    keywords: ["responsive", "accessibility", "a11y", "css", "flexbox", "mobile", "frontend", "ux"],
  },

  // ── SUBJECT 8: LINUX, TERMINALS & OPERATING SYSTEMS (4) ──
  {
    id: "what-an-os-does",
    subjectId: "os_linux",
    icon: "lib_os_kernel",
    title: "What an Operating System Actually Does",
    readMinutes: 4,
    tldr: "Your Operating System (Windows, macOS, Linux, iOS, Android) is the invisible traffic cop sitting between your apps and your physical hardware — sharing the CPU, protecting memory, and talking to screens and Wi-Fi chips.",
    sections: [
      {
        heading: "Imagine 20 Apps Fighting Over One Keyboard",
        body: "Right now your computer might be playing music, downloading a file, and running a browser at the same time. Without a referee, one buggy app could overwrite another app's memory or hog the speaker forever. The core of the OS — called the Kernel — acts as that strict, fair referee.",
      },
      {
        heading: "The Three Big Jobs of the Kernel",
        body: "First, the OS rapidly gives every open app tiny turns on the CPU (scheduling) so everything feels simultaneous. Second, it gives each app its own private fenced-off memory so a crash in one app can't crash the whole computer. Third, it handles messy hardware drivers so your Python script can simply say 'save file' without knowing which brand of SSD you own.",
      },
    ],
    diagram: {
      kind: "layered_stack",
      title: "From Your Apps Down to Physical Hardware",
      subtitle: "Click each layer to see how the Operating System translates requests safely.",
      layers: [
        {
          label: "Your Everyday Apps",
          badge: "USER SPACE",
          scalePct: 26,
          detail:
            "Browsers, games, and code editors. They cannot touch raw hardware directly — they politely ask the OS.",
          metric: "Safe sandbox",
        },
        {
          label: "System Calls (Front Desk)",
          badge: "PERMISSION GATE",
          scalePct: 50,
          detail:
            "Apps pass official requests like 'open file' or 'send network packet' across a secure boundary to the OS.",
          metric: "Checked rules",
        },
        {
          label: "The OS Kernel",
          badge: "TRAFFIC COP",
          scalePct: 76,
          detail:
            "Schedules CPU turns, isolates RAM per app, manages filesystems, and talks to device drivers.",
          metric: "Always running",
        },
        {
          label: "Physical Hardware",
          badge: "CPU · RAM · SSD",
          scalePct: 100,
          detail:
            "Your actual silicon processor, memory chips, screen, keyboard, and Wi-Fi antenna doing the physical work.",
          metric: "Raw electronics",
        },
      ],
    },
    whyItMatters:
      "Understanding the OS explains why closing a frozen app works, why Linux powers almost every cloud server, and what 'permission denied' or 'out of memory' really mean.",
    commonMyth:
      "The OS isn't just the desktop icons and Start Menu — those are just visual shells sitting on top of the real Operating System kernel working invisibly underneath.",
    keywords: ["os", "operating system", "linux", "kernel", "macos", "windows", "hardware"],
  },
  {
    id: "terminal-shells-pipes",
    subjectId: "os_linux",
    icon: "lib_terminal_pipes",
    title: "Inside the Terminal: Shells, Pipes & Tiny Tools",
    readMinutes: 4,
    tldr: "The terminal isn't an outdated relic — it's a fast text remote control for your computer where tiny single-purpose tools snap together with pipes (`|`) to automate work in seconds.",
    sections: [
      {
        heading: "Why Developers Love a Plain Text Window",
        body: "Clicking through 50 folders to rename photos takes twenty minutes and hurts your wrist. Typing one short command in a Shell (like `zsh` or `bash`) finishes the exact same task in a split second — and you can save that command in a script to repeat it effortlessly next week.",
      },
      {
        heading: "The Magic of Pipes (`|`) and Exit Codes",
        body: "Unix and Linux follow a brilliant philosophy: build tiny tools that each do ONE job well, then connect them like garden hoses using the pipe symbol `|`. The text output of command 1 flows straight into command 2! Every command also quietly reports an exit code when it finishes: `0` means 'all good!', while any other number signals an error.",
        bullets: [
          "`cat logs.txt | grep ERROR | wc -l` reads a file, filters only ERROR lines, and counts them in one line!",
          "Standard Input (keyboard/pipe), Standard Output (normal text), and Standard Error (error messages) keep streams tidy.",
        ],
      },
    ],
    diagram: {
      kind: "pipeline_steps",
      title: "How a Terminal Pipe Chains Tiny Tools Together",
      subtitle: "Trace `cat logs.txt | grep ERROR | sort | head -5` step by step.",
      steps: [
        {
          label: "Read File (`cat`)",
          badge: "TOOL 01",
          detail:
            "Streams every line of `logs.txt` out into the pipe — like turning on a faucet of text.",
          metric: "10,000 lines",
        },
        {
          label: "Filter (`grep`)",
          badge: "TOOL 02",
          detail:
            "Catches only the lines containing the word `ERROR` and drops all the noisy normal lines.",
          metric: "42 lines left",
        },
        {
          label: "Sort (`sort`)",
          badge: "TOOL 03",
          detail:
            "Arranges those matching error lines neatly in alphabetical or timestamp order.",
          metric: "Cleanly grouped",
        },
        {
          label: "Top 5 (`head`)",
          badge: "TOOL 04",
          detail:
            "Prints just the first 5 lines to your screen and returns exit code `0` (success).",
          metric: "5 lines shown",
        },
      ],
    },
    whyItMatters:
      "Even learning just 10 basic terminal commands (`ls`, `cd`, `grep`, `cat`, `git`, `curl`) makes debugging, running servers, and automating chores dramatically faster.",
    commonMyth:
      "You don't need to memorize hundreds of cryptic flags to be great at the terminal — real engineers look up flags all the time and rely on autocomplete (`Tab`) and search history (`Ctrl+R`).",
    keywords: ["terminal", "shell", "bash", "zsh", "pipes", "cli", "linux", "grep"],
  },
  {
    id: "files-permissions-rwx",
    subjectId: "os_linux",
    icon: "lib_file_perms",
    title: "Files, Folders & Permissions (`rwx`) Made Simple",
    readMinutes: 4,
    tldr: "Every file on Mac and Linux carries a simple 3-part permission tag saying who is allowed to Read (`r`), Write (`w`), or Run (`x`) it — stopping random apps or users from messing with important system files.",
    sections: [
      {
        heading: "One Giant Family Tree of Folders",
        body: "On Mac and Linux, every file and drive lives inside one giant upside-down tree starting at `/` (called 'root'). Your personal files sit inside `/Users/you` or `/home/you`, and a path like `~/notes/todo.txt` is simply turn-by-turn directions from the trunk down to one leaf.",
      },
      {
        heading: "Decoding `rwx` Without the Headache",
        body: "Ever seen scary-looking text like `-rwxr-xr--` or `chmod 755`? It's actually super simple! Every file checks permissions for three groups: the **Owner** (you), your **Group** (teammates), and **Everyone Else**. Each group gets three simple checkboxes: `r` (can read), `w` (can edit), and `x` (can run as a program).",
        bullets: [
          "`r` = Read (open and view contents).",
          "`w` = Write (edit or delete the file).",
          "`x` = Execute (run a script or open a folder).",
        ],
      },
    ],
    diagram: {
      kind: "matrix_grid",
      title: "The Three Permission Groups on Every File",
      subtitle: "Click each group to see what typical file permissions like `rwxr-xr--` allow.",
      options: [
        {
          id: "owner",
          title: "Owner (`rwx`)",
          badge: "YOU · FULL ACCESS",
          bestFor: "The user who created the file — can read, edit, and run scripts freely",
          tradeoff: "If you accidentally remove `w`, even you will get warned before editing",
          highlight: "In numbers, `r(4) + w(2) + x(1) = 7` (full control).",
        },
        {
          id: "group",
          title: "Group (`r-x`)",
          badge: "TEAMMATES",
          bestFor: "Shared team members who should read or run a tool without overwriting it",
          tradeoff: "Can't edit the file unless `w` is explicitly granted",
          highlight: "In numbers, `r(4) + x(1) = 5` (look & run, don't break).",
        },
        {
          id: "others",
          title: "Others (`r--`)",
          badge: "EVERYONE ELSE",
          bestFor: "Public files other accounts on the machine are only allowed to view",
          tradeoff: "Private SSH keys and secrets should ALWAYS give Others `---` (0)!",
          highlight: "Secret files use `600` (`rw-------`) so nobody else can peek.",
        },
      ],
    },
    whyItMatters:
      "The next time a script says `Permission denied` or SSH refuses a key file for being 'too open', you'll know in 5 seconds exactly why and how to fix it safely.",
    commonMyth:
      "Running `chmod 777` (giving everyone on Earth full edit access) is NOT a good fix for permission errors — it's like leaving your front door wide open because your key jammed.",
    keywords: ["linux", "permissions", "chmod", "rwx", "filesystem", "paths", "terminal"],
  },
  {
    id: "vm-vs-container-dualboot",
    subjectId: "os_linux",
    icon: "lib_vm_container",
    title: "Virtual Machines vs Containers vs Dual-Booting",
    readMinutes: 4,
    tldr: "Want to run Linux on a Mac or test an app cleanly? Dual-booting gives each OS the whole machine, Virtual Machines run a full pretend computer inside a window, and Containers share the host OS for instant speed.",
    sections: [
      {
        heading: "House vs Apartment vs Private Room",
        body: "Imagine three ways to give guests a place to stay. **Dual-booting** is owning two separate houses — you restart your computer to move from Windows to Linux, getting 100% of the hardware speed. A **Virtual Machine (VM)** builds a whole self-contained guest house inside your yard with its own plumbing and electricity (its own full OS kernel). A **Container** (like Docker) gives each guest a locked private bedroom inside your existing house — sharing the same OS kernel so it boots in under a second!",
      },
      {
        heading: "Picking the Right Isolation Level",
        body: "Because VMs boot a whole separate operating system, they use gigabytes of RAM and take 20–60 seconds to start — making them awesome for running Windows on a Mac or isolating untrusted code. Containers stay super lightweight (megabytes, instant startup), which is why cloud servers run dozens of containers side-by-side.",
      },
    ],
    diagram: {
      kind: "matrix_grid",
      title: "Comparing Dual-Boot, Virtual Machines & Containers",
      subtitle: "Click each option to compare speed, startup time, and isolation.",
      options: [
        {
          id: "dualboot",
          title: "Dual-Booting",
          badge: "RAW HARDWARE",
          bestFor: "Gaming on Windows and coding on Linux with 100% full GPU & CPU speed",
          tradeoff: "Must reboot your whole computer to switch between systems",
          highlight: "Zero overhead, since only one OS runs at a time.",
        },
        {
          id: "vm",
          title: "Virtual Machine (VM)",
          badge: "FULL GUEST OS",
          bestFor: "Running a completely different OS safely inside a window (e.g. Linux on Mac)",
          tradeoff: "Uses several GB of RAM and takes ~30 seconds to boot up",
          highlight: "Strongest isolation — great for testing risky or different OS setups.",
        },
        {
          id: "container",
          title: "Container (Docker)",
          badge: "LIGHTWEIGHT",
          bestFor: "Packaging apps, databases, and backend services identically everywhere",
          tradeoff: "Shares the host Linux kernel (lighter walls than a full VM)",
          highlight: "Starts in <1 second and uses tiny memory — the modern cloud standard.",
        },
      ],
    },
    whyItMatters:
      "Knowing the difference saves you from spinning up a heavy 8 GB Virtual Machine when a 50 MB container would start in one second — or knowing when you genuinely need a full VM.",
    commonMyth:
      "Docker on macOS or Windows actually runs a tiny hidden Linux Virtual Machine under the hood so your Linux containers have a real Linux kernel to share!",
    keywords: ["vm", "virtual machine", "containers", "docker", "dual boot", "linux", "os"],
  },
];
