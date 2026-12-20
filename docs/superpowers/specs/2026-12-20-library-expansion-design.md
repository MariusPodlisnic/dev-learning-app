# Tech Reading Library Expansion Design (6 New Subjects, 24 New Articles)

## Intent & Goal
Expand Devy's 100% free, standalone **Tech Reading Library** from 6 subjects (22 articles) to **12 subjects (46 articles)** covering core developer foundations and "how everyday tech actually works" curiosity topics — written in a warm, beginner-friendly voice with everyday analogies, interactive diagrams, and bespoke custom vector artwork for every subject and page.

## Non-Goals
- No paywall gating (every subject and article remains 100% free).
- No "Jump to Practice" / Code Studio buttons inside reading pages (strictly standalone reading).
- No extra category filter tabs on the Hub (keep the clean 3-column grid + instant search bar).

## Approaches Considered
1. **Direct expansion of the existing Library Hub & modular data files (Selected):** Keep the existing 3-column desktop grid (now 4 balanced rows of 3 cards = 12 subjects) and instant search bar. Split the 24 new articles across 3 focused data files (`frontendAndOs.ts`, `cloudAndGraphics.ts`, `everydayAndLanguages.ts`) and keep the 30 new SVG icons in a dedicated `libraryExpansionSvgs.ts` re-exported through `librarySvgs.ts`.
2. **Add category filter tabs to the Hub:** Adds extra UI chrome for only 12 cards when scrolling + instant search already locates any subject or topic in keystrokes.

## New Subjects & Articles
1. **How Browsers & Frontend Work (`frontend`, `#FB923C`)** — 4 articles: Browser 60 FPS painting, React & Virtual DOM, Cookies vs Local Storage vs Cache, Responsive & Accessible layouts.
2. **Linux, Terminals & Operating Systems (`os_linux`, `#A3E635`)** — 4 articles: What an OS does, Terminal shells & pipes, Files & `rwx` permissions, VMs vs Containers vs Dual-Boot.
3. **Cloud Computing & Scaling Apps (`cloud`, `#60A5FA`)** — 4 articles: What the Cloud actually is, Load Balancers & Auto-Scaling, Serverless vs Always-On Servers, Backups & 99.99% Uptime.
4. **Game Dev, 3D Graphics & GPUs (`graphics_games`, `#F472B6`)** — 4 articles: Why GPUs beat CPUs for graphics & AI, Turning 3D worlds into 2D screens, The Game Loop & FPS, Multiplayer Netcode & Lag.
5. **Everyday Tech Magic (`everyday_tech`, `#FACC15`)** — 4 articles: How GPS satellites pinpoint you, Wi-Fi / Bluetooth / 5G radio waves, How QR codes survive scratches, What happens in 2 seconds when you tap your card.
6. **Programming Languages & Compilers (`languages`, `#A78BFA`)** — 4 articles: Compiled vs Interpreted languages, Turning code into 0s and 1s, Static vs Dynamic types, Open Source & Package Managers.

## Verification
- `npm run check` (`typecheck`, `lint:ci`, 233+ unit tests verifying 12 subjects, 46 articles, 58 unique custom SVG icons, and `content:audit`).
- `npm run test:e2e` (desktop & mobile Playwright verification with zero overflow).
