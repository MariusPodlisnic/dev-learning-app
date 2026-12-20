import {
  LIBRARY_EXPANSION_ICON_INNER_SVG,
  type LibraryExpansionIconName,
} from "./libraryExpansionSvgs";

export type CoreLibraryIconName =
  | "lib_subj_internet"
  | "lib_subj_computers"
  | "lib_subj_databases"
  | "lib_subj_architecture"
  | "lib_subj_security"
  | "lib_subj_ai_modern"
  | "lib_url_journey"
  | "lib_api_protocols"
  | "lib_https_tls"
  | "lib_cdn_edge"
  | "lib_stack_heap"
  | "lib_cpu_cache"
  | "lib_event_loop"
  | "lib_binary_utf8"
  | "lib_btree_index"
  | "lib_sql_nosql"
  | "lib_acid_tx"
  | "lib_cache_layers"
  | "lib_git_graph"
  | "lib_arch_services"
  | "lib_clean_blocks"
  | "lib_docker_ship"
  | "lib_auth_keycard"
  | "lib_hash_vault"
  | "lib_web_shield"
  | "lib_llm_spark"
  | "lib_vector_rag"
  | "lib_video_stream";

export type LibraryIconName = CoreLibraryIconName | LibraryExpansionIconName;

const CORE_LIBRARY_ICON_INNER_SVG: Record<CoreLibraryIconName, string> = {
  // ── SUBJECT ICONS (6) ──
  // Subject 1: How the Internet Actually Works — Satellite dish + signal waves
  lib_subj_internet: `
    <path d="M8 22 A10 10 0 0 1 20 8" fill="none" stroke="#111111" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M18.5 7.5 A8 8 0 0 1 26.5 15.5" fill="none" stroke="#111111" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M19.2 11.2 A4.2 4.2 0 0 1 23.2 15.2" fill="none" stroke="#FFDE59" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M6.5 14.5 C6.5 21 11 25.5 17.5 25.5 L12 20 Z" fill="#111111" transform="translate(1.3,1.3)"/>
    <path d="M6.5 14.5 C6.5 21 11 25.5 17.5 25.5 L17.5 14.5 Z" fill="#FFFFFF" stroke="#111111" stroke-width="2" stroke-linejoin="round"/>
    <line x1="12.5" y1="19.5" x2="18.5" y2="13.5" stroke="#111111" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="19" cy="13" r="2.6" fill="#FFDE59" stroke="#111111" stroke-width="1.7"/>
    <path d="M9 26.5 H19" stroke="#111111" stroke-width="2.3" stroke-linecap="round"/>
  `,
  // Subject 2: Under the Hood of Computers — Circuit motherboard with dual traces
  lib_subj_computers: `
    <rect x="4.5" y="5" width="23" height="22" rx="4" fill="#111111" transform="translate(1.4,1.4)"/>
    <rect x="4.5" y="5" width="23" height="22" rx="4" fill="#181B24" stroke="#111111" stroke-width="2"/>
    <path d="M9 11 H14 V16 H22" fill="none" stroke="#B8FF3B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M9 21 H17 V16" fill="none" stroke="#38BDF8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="7.5" y="8.5" width="4.5" height="4.5" rx="1.2" fill="#FFDE59" stroke="#111111" stroke-width="1.4"/>
    <rect x="19.5" y="13.5" width="5" height="5" rx="1.2" fill="#B8FF3B" stroke="#111111" stroke-width="1.4"/>
    <circle cx="9.5" cy="21" r="2.2" fill="#38BDF8" stroke="#111111" stroke-width="1.3"/>
    <circle cx="22.5" cy="21.5" r="2" fill="#FF90E8"/>
  `,
  // Subject 3: Databases & Storage Engines — 3-tier stacked vault cylinders
  lib_subj_databases: `
    <rect x="5.5" y="6" width="21" height="6" rx="2.5" fill="#111111" transform="translate(1.3,1.3)"/>
    <rect x="5.5" y="13.5" width="21" height="6" rx="2.5" fill="#111111" transform="translate(1.3,1.3)"/>
    <rect x="5.5" y="21" width="21" height="6" rx="2.5" fill="#111111" transform="translate(1.3,1.3)"/>
    <rect x="5.5" y="6" width="21" height="6" rx="2.5" fill="#FFFFFF" stroke="#111111" stroke-width="1.9"/>
    <rect x="5.5" y="13.5" width="21" height="6" rx="2.5" fill="#38BDF8" stroke="#111111" stroke-width="1.9"/>
    <rect x="5.5" y="21" width="21" height="6" rx="2.5" fill="#6EE7B7" stroke="#111111" stroke-width="1.9"/>
    <circle cx="9.5" cy="9" r="1.4" fill="#111111"/>
    <circle cx="9.5" cy="16.5" r="1.4" fill="#111111"/>
    <circle cx="9.5" cy="24" r="1.4" fill="#111111"/>
    <line x1="14" y1="9" x2="23" y2="9" stroke="#111111" stroke-width="1.7" stroke-linecap="round"/>
    <line x1="14" y1="16.5" x2="23" y2="16.5" stroke="#111111" stroke-width="1.7" stroke-linecap="round"/>
    <line x1="14" y1="24" x2="23" y2="24" stroke="#111111" stroke-width="1.7" stroke-linecap="round"/>
  `,
  // Subject 4: Software Engineering & Architecture — Blueprint drafting square + nodes
  lib_subj_architecture: `
    <rect x="4.5" y="5" width="23" height="22" rx="4" fill="#111111" transform="translate(1.4,1.4)"/>
    <rect x="4.5" y="5" width="23" height="22" rx="4" fill="#181B24" stroke="#111111" stroke-width="2"/>
    <line x1="10.5" y1="10.5" x2="21.5" y2="10.5" stroke="#C4B5FD" stroke-width="1.8"/>
    <line x1="10.5" y1="10.5" x2="10.5" y2="21.5" stroke="#C4B5FD" stroke-width="1.8"/>
    <line x1="21.5" y1="10.5" x2="21.5" y2="21.5" stroke="#38BDF8" stroke-width="1.8"/>
    <line x1="10.5" y1="21.5" x2="21.5" y2="21.5" stroke="#38BDF8" stroke-width="1.8"/>
    <line x1="10.5" y1="21.5" x2="21.5" y2="10.5" stroke="#FFDE59" stroke-width="1.7" stroke-dasharray="2.2 2"/>
    <circle cx="10.5" cy="10.5" r="2.8" fill="#FFDE59" stroke="#111111" stroke-width="1.5"/>
    <circle cx="21.5" cy="10.5" r="2.8" fill="#6EE7B7" stroke="#111111" stroke-width="1.5"/>
    <circle cx="10.5" cy="21.5" r="2.8" fill="#38BDF8" stroke="#111111" stroke-width="1.5"/>
    <circle cx="21.5" cy="21.5" r="2.8" fill="#FF90E8" stroke="#111111" stroke-width="1.5"/>
  `,
  // Subject 5: Security & Auth Essentials — Vault emblem with golden keyhole
  lib_subj_security: `
    <circle cx="16" cy="16" r="11.5" fill="#111111" transform="translate(1.4,1.4)"/>
    <circle cx="16" cy="16" r="11.5" fill="#181B24" stroke="#111111" stroke-width="2.1"/>
    <circle cx="16" cy="16" r="7.5" fill="#FFFFFF" stroke="#111111" stroke-width="1.8"/>
    <circle cx="16" cy="14.5" r="2.6" fill="#FFDE59" stroke="#111111" stroke-width="1.6"/>
    <path d="M14.7 16.5 L14 20.8 H18 L17.3 16.5 Z" fill="#111111"/>
    <circle cx="16" cy="6.6" r="1.3" fill="#FF90E8"/>
    <circle cx="25.4" cy="16" r="1.3" fill="#FF90E8"/>
    <circle cx="16" cy="25.4" r="1.3" fill="#FF90E8"/>
    <circle cx="6.6" cy="16" r="1.3" fill="#FF90E8"/>
  `,
  // Subject 6: AI & Modern Tech — 3-node neural constellation + prism core
  lib_subj_ai_modern: `
    <line x1="16" y1="7.5" x2="8.5" y2="21.5" stroke="#111111" stroke-width="2.2"/>
    <line x1="16" y1="7.5" x2="23.5" y2="21.5" stroke="#111111" stroke-width="2.2"/>
    <line x1="8.5" y1="21.5" x2="23.5" y2="21.5" stroke="#111111" stroke-width="2.2"/>
    <circle cx="16" cy="7.5" r="3.6" fill="#FFDE59" stroke="#111111" stroke-width="1.9"/>
    <circle cx="8.5" cy="21.5" r="3.6" fill="#38BDF8" stroke="#111111" stroke-width="1.9"/>
    <circle cx="23.5" cy="21.5" r="3.6" fill="#C4B5FD" stroke="#111111" stroke-width="1.9"/>
    <polygon points="16,12.5 19.8,17.2 16,21.5 12.2,17.2" fill="#FFFFFF" stroke="#111111" stroke-width="1.7" stroke-linejoin="round"/>
    <circle cx="16" cy="17" r="1.5" fill="#111111"/>
  `,

  // ── ARTICLE ICONS (22) ──
  // 1. URL Journey: Globe + browser address bar arrow
  lib_url_journey: `
    <circle cx="16" cy="16" r="11.5" fill="#111111" transform="translate(1.5,1.5)"/>
    <circle cx="16" cy="16" r="11.5" fill="#38BDF8" stroke="#111111" stroke-width="2.1"/>
    <ellipse cx="16" cy="16" rx="5.2" ry="11.2" fill="none" stroke="#111111" stroke-width="1.6"/>
    <line x1="5" y1="16" x2="27" y2="16" stroke="#111111" stroke-width="1.6"/>
    <circle cx="22.5" cy="9.5" r="4" fill="#FFDE59" stroke="#111111" stroke-width="1.6"/>
    <path d="M21 9.5 L24 9.5 M22.7 8.1 L24.2 9.5 L22.7 10.9" fill="none" stroke="#111111" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
  `,
  // 2. API Protocols: Two-way plug connectors
  lib_api_protocols: `
    <rect x="4" y="6" width="10" height="8.5" rx="2.5" fill="#111111" transform="translate(1.2,1.2)"/>
    <rect x="18" y="17.5" width="10" height="8.5" rx="2.5" fill="#111111" transform="translate(1.2,1.2)"/>
    <path d="M14 10.2 H21 Q23 10.2 23 12.2 V17.5" fill="none" stroke="#FFDE59" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M18 21.8 H11 Q9 21.8 9 19.8 V14.5" fill="none" stroke="#6EE7B7" stroke-width="2.6" stroke-linecap="round"/>
    <rect x="4" y="6" width="10" height="8.5" rx="2.5" fill="#38BDF8" stroke="#111111" stroke-width="2"/>
    <rect x="18" y="17.5" width="10" height="8.5" rx="2.5" fill="#C4B5FD" stroke="#111111" stroke-width="2"/>
    <circle cx="9" cy="10.2" r="1.6" fill="#111111"/>
    <circle cx="23" cy="21.8" r="1.6" fill="#111111"/>
  `,
  // 3. HTTPS & TLS: Padlock with golden key shimmer
  lib_https_tls: `
    <path d="M10.5 14 V10.5 A5.5 5.5 0 0 1 21.5 10.5 V14" fill="none" stroke="#111111" stroke-width="3" stroke-linecap="round"/>
    <path d="M10.5 14 V10.5 A5.5 5.5 0 0 1 21.5 10.5 V14" fill="none" stroke="#6EE7B7" stroke-width="1.6" stroke-linecap="round"/>
    <rect x="7" y="13.5" width="18" height="14" rx="4" fill="#111111" transform="translate(1.5,1.5)"/>
    <rect x="7" y="13.5" width="18" height="14" rx="4" fill="#FFDE59" stroke="#111111" stroke-width="2.1"/>
    <circle cx="16" cy="19.5" r="2.3" fill="#111111"/>
    <rect x="14.9" y="20.5" width="2.2" height="3.8" rx="1" fill="#111111"/>
  `,
  // 4. CDN & Proxies: Central hub radiating to global edge nodes
  lib_cdn_edge: `
    <line x1="16" y1="16" x2="7.5" y2="8.5" stroke="#111111" stroke-width="2.2"/>
    <line x1="16" y1="16" x2="24.5" y2="8.5" stroke="#111111" stroke-width="2.2"/>
    <line x1="16" y1="16" x2="7.5" y2="23.5" stroke="#111111" stroke-width="2.2"/>
    <line x1="16" y1="16" x2="24.5" y2="23.5" stroke="#111111" stroke-width="2.2"/>
    <circle cx="16" cy="16" r="5.5" fill="#38BDF8" stroke="#111111" stroke-width="2"/>
    <circle cx="7.5" cy="8.5" r="3.4" fill="#B8FF3B" stroke="#111111" stroke-width="1.8"/>
    <circle cx="24.5" cy="8.5" r="3.4" fill="#FFDE59" stroke="#111111" stroke-width="1.8"/>
    <circle cx="7.5" cy="23.5" r="3.4" fill="#FF90E8" stroke="#111111" stroke-width="1.8"/>
    <circle cx="24.5" cy="23.5" r="3.4" fill="#6EE7B7" stroke="#111111" stroke-width="1.8"/>
  `,
  // 5. Stack vs Heap: Neat stack bars vs scattered heap blocks
  lib_stack_heap: `
    <rect x="4.5" y="21" width="9.5" height="5" rx="1.5" fill="#B8FF3B" stroke="#111111" stroke-width="1.8"/>
    <rect x="4.5" y="14.5" width="9.5" height="5" rx="1.5" fill="#6EE7B7" stroke="#111111" stroke-width="1.8"/>
    <rect x="4.5" y="8" width="9.5" height="5" rx="1.5" fill="#38BDF8" stroke="#111111" stroke-width="1.8"/>
    <circle cx="21" cy="10" r="3.4" fill="#FFDE59" stroke="#111111" stroke-width="1.8"/>
    <rect x="20.5" y="16" width="6.5" height="5" rx="1.5" fill="#FF90E8" stroke="#111111" stroke-width="1.8"/>
    <circle cx="19.5" cy="24.2" r="2.6" fill="#C4B5FD" stroke="#111111" stroke-width="1.7"/>
  `,
  // 6. CPU & Cache: Microchip with pins & glowing core
  lib_cpu_cache: `
    <line x1="11" y1="4.5" x2="11" y2="8.5" stroke="#111111" stroke-width="2" stroke-linecap="round"/>
    <line x1="16" y1="4.5" x2="16" y2="8.5" stroke="#111111" stroke-width="2" stroke-linecap="round"/>
    <line x1="21" y1="4.5" x2="21" y2="8.5" stroke="#111111" stroke-width="2" stroke-linecap="round"/>
    <line x1="11" y1="23.5" x2="11" y2="27.5" stroke="#111111" stroke-width="2" stroke-linecap="round"/>
    <line x1="16" y1="23.5" x2="16" y2="27.5" stroke="#111111" stroke-width="2" stroke-linecap="round"/>
    <line x1="21" y1="23.5" x2="21" y2="27.5" stroke="#111111" stroke-width="2" stroke-linecap="round"/>
    <line x1="4.5" y1="12" x2="8.5" y2="12" stroke="#111111" stroke-width="2" stroke-linecap="round"/>
    <line x1="4.5" y1="20" x2="8.5" y2="20" stroke="#111111" stroke-width="2" stroke-linecap="round"/>
    <line x1="23.5" y1="12" x2="27.5" y2="12" stroke="#111111" stroke-width="2" stroke-linecap="round"/>
    <line x1="23.5" y1="20" x2="27.5" y2="20" stroke="#111111" stroke-width="2" stroke-linecap="round"/>
    <rect x="8" y="8" width="16" height="16" rx="3.2" fill="#111111" transform="translate(1.3,1.3)"/>
    <rect x="8" y="8" width="16" height="16" rx="3.2" fill="#B8FF3B" stroke="#111111" stroke-width="2"/>
    <rect x="12" y="12" width="8" height="8" rx="1.6" fill="#111111"/>
    <circle cx="16" cy="16" r="2.1" fill="#FFDE59"/>
  `,
  // 7. Threads & Event Loop: Circular async cycle arrows
  lib_event_loop: `
    <circle cx="16" cy="16" r="10.5" fill="#181B24" stroke="#111111" stroke-width="2"/>
    <path d="M16 8 A8 8 0 0 1 23.6 18.5" fill="none" stroke="#B8FF3B" stroke-width="2.8" stroke-linecap="round"/>
    <path d="M16 24 A8 8 0 0 1 8.4 13.5" fill="none" stroke="#38BDF8" stroke-width="2.8" stroke-linecap="round"/>
    <polygon points="24.8,19.8 21.2,18.2 24.4,15.8" fill="#B8FF3B"/>
    <polygon points="7.2,12.2 10.8,13.8 7.6,16.2" fill="#38BDF8"/>
    <circle cx="16" cy="16" r="2.6" fill="#FFDE59"/>
  `,
  // 8. Binary, Floats & UTF-8: 0/1 pixel tile
  lib_binary_utf8: `
    <rect x="4.5" y="5" width="23" height="22" rx="4.5" fill="#111111" transform="translate(1.5,1.5)"/>
    <rect x="4.5" y="5" width="23" height="22" rx="4.5" fill="#181B24" stroke="#111111" stroke-width="2.1"/>
    <rect x="8" y="9" width="6.2" height="6.2" rx="3.1" fill="none" stroke="#B8FF3B" stroke-width="2.2"/>
    <line x1="20.5" y1="9" x2="20.5" y2="15.2" stroke="#38BDF8" stroke-width="2.4" stroke-linecap="round"/>
    <line x1="11.1" y1="18" x2="11.1" y2="23.5" stroke="#FFDE59" stroke-width="2.4" stroke-linecap="round"/>
    <rect x="17.4" y="17.8" width="6.2" height="5.8" rx="2.9" fill="none" stroke="#FF90E8" stroke-width="2.2"/>
  `,
  // 9. B-Tree Indexes: Balanced 3-level tree
  lib_btree_index: `
    <line x1="16" y1="9.5" x2="9" y2="16.5" stroke="#111111" stroke-width="2"/>
    <line x1="16" y1="9.5" x2="23" y2="16.5" stroke="#111111" stroke-width="2"/>
    <line x1="9" y1="18.5" x2="6" y2="24" stroke="#111111" stroke-width="1.8"/>
    <line x1="9" y1="18.5" x2="12.5" y2="24" stroke="#111111" stroke-width="1.8"/>
    <line x1="23" y1="18.5" x2="19.5" y2="24" stroke="#111111" stroke-width="1.8"/>
    <line x1="23" y1="18.5" x2="26" y2="24" stroke="#111111" stroke-width="1.8"/>
    <rect x="11.5" y="5" width="9" height="5.5" rx="2" fill="#FFDE59" stroke="#111111" stroke-width="1.8"/>
    <rect x="5" y="14.5" width="8" height="5" rx="1.8" fill="#38BDF8" stroke="#111111" stroke-width="1.8"/>
    <rect x="19" y="14.5" width="8" height="5" rx="1.8" fill="#38BDF8" stroke="#111111" stroke-width="1.8"/>
    <circle cx="6" cy="24.8" r="2.6" fill="#6EE7B7" stroke="#111111" stroke-width="1.6"/>
    <circle cx="12.5" cy="24.8" r="2.6" fill="#6EE7B7" stroke="#111111" stroke-width="1.6"/>
    <circle cx="19.5" cy="24.8" r="2.6" fill="#6EE7B7" stroke="#111111" stroke-width="1.6"/>
    <circle cx="26" cy="24.8" r="2.6" fill="#B8FF3B" stroke="#111111" stroke-width="1.6"/>
  `,
  // 10. SQL vs NoSQL: Database cylinder + JSON brace badge
  lib_sql_nosql: `
    <path d="M5 10 V22 A7 3 0 0 0 19 22 V10 Z" fill="#111111" transform="translate(1.3,1.3)"/>
    <path d="M5 10 V22 A7 3 0 0 0 19 22 V10 Z" fill="#38BDF8" stroke="#111111" stroke-width="2"/>
    <ellipse cx="12" cy="10" rx="7" ry="3" fill="#FFDE59" stroke="#111111" stroke-width="2"/>
    <path d="M5 16 A7 3 0 0 0 19 16" fill="none" stroke="#111111" stroke-width="1.7"/>
    <rect x="17.5" y="15.5" width="10" height="11" rx="2.5" fill="#FF90E8" stroke="#111111" stroke-width="1.9"/>
    <path d="M21.2 18.5 Q19.8 18.5 19.8 20 Q19.8 21 19 21 Q19.8 21 19.8 22 Q19.8 23.5 21.2 23.5 M23.8 18.5 Q25.2 18.5 25.2 20 Q25.2 21 26 21 Q25.2 21 25.2 22 Q25.2 23.5 23.8 23.5" fill="none" stroke="#111111" stroke-width="1.5" stroke-linecap="round"/>
  `,
  // 11. ACID Transactions: Atomic check-lock transfer
  lib_acid_tx: `
    <rect x="4.5" y="6" width="23" height="20" rx="4.5" fill="#111111" transform="translate(1.5,1.5)"/>
    <rect x="4.5" y="6" width="23" height="20" rx="4.5" fill="#FFDE59" stroke="#111111" stroke-width="2.1"/>
    <path d="M9 12.5 H22 M19 9.5 L22.5 12.5 L19 15.5" fill="none" stroke="#111111" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M23 19.5 H10 M13 16.5 L9.5 19.5 L13 22.5" fill="none" stroke="#111111" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
  `,
  // 12. Caching Strategies: High-speed lightning chip
  lib_cache_layers: `
    <rect x="5" y="5" width="22" height="22" rx="5" fill="#111111" transform="translate(1.5,1.5)"/>
    <rect x="5" y="5" width="22" height="22" rx="5" fill="#6EE7B7" stroke="#111111" stroke-width="2.1"/>
    <polygon points="17.5,8 10.5,17 15.8,17 14.2,24 21.5,14.8 16.2,14.8" fill="#FFDE59" stroke="#111111" stroke-width="1.8" stroke-linejoin="round"/>
  `,
  // 13. Git Internals: Branching commit graph
  lib_git_graph: `
    <line x1="10" y1="8" x2="10" y2="24" stroke="#111111" stroke-width="2.6"/>
    <path d="M10 18 C10 12 22 16 22 10" fill="none" stroke="#111111" stroke-width="2.6"/>
    <circle cx="10" cy="8" r="3.8" fill="#B8FF3B" stroke="#111111" stroke-width="2"/>
    <circle cx="10" cy="23.5" r="3.8" fill="#C4B5FD" stroke="#111111" stroke-width="2"/>
    <circle cx="22" cy="10" r="3.8" fill="#FF90E8" stroke="#111111" stroke-width="2"/>
  `,
  // 14. Monolith vs Microservices: Modular building cubes
  lib_arch_services: `
    <rect x="5" y="5.5" width="9.5" height="9.5" rx="2.5" fill="#C4B5FD" stroke="#111111" stroke-width="2"/>
    <rect x="17.5" y="5.5" width="9.5" height="9.5" rx="2.5" fill="#38BDF8" stroke="#111111" stroke-width="2"/>
    <rect x="5" y="17.5" width="9.5" height="9.5" rx="2.5" fill="#FFDE59" stroke="#111111" stroke-width="2"/>
    <rect x="17.5" y="17.5" width="9.5" height="9.5" rx="2.5" fill="#6EE7B7" stroke="#111111" stroke-width="2"/>
  `,
  // 15. Clean Code & Composition: Snapping Lego bricks
  lib_clean_blocks: `
    <rect x="6" y="16" width="20" height="10" rx="2.5" fill="#111111" transform="translate(1.4,1.4)"/>
    <rect x="6" y="16" width="20" height="10" rx="2.5" fill="#C4B5FD" stroke="#111111" stroke-width="2"/>
    <rect x="9" y="13" width="4.5" height="3" rx="1" fill="#C4B5FD" stroke="#111111" stroke-width="1.6"/>
    <rect x="18.5" y="13" width="4.5" height="3" rx="1" fill="#C4B5FD" stroke="#111111" stroke-width="1.6"/>
    <rect x="10.5" y="6.5" width="11" height="7.5" rx="2" fill="#FFDE59" stroke="#111111" stroke-width="2"/>
    <rect x="14" y="4.2" width="4" height="2.4" rx="0.8" fill="#FFDE59" stroke="#111111" stroke-width="1.5"/>
  `,
  // 16. CI/CD & Containers: Shipping container box with check
  lib_docker_ship: `
    <rect x="4.5" y="8" width="23" height="16" rx="3.2" fill="#111111" transform="translate(1.5,1.5)"/>
    <rect x="4.5" y="8" width="23" height="16" rx="3.2" fill="#38BDF8" stroke="#111111" stroke-width="2.1"/>
    <line x1="10" y1="11.5" x2="10" y2="20.5" stroke="#111111" stroke-width="1.9" stroke-linecap="round"/>
    <line x1="16" y1="11.5" x2="16" y2="20.5" stroke="#111111" stroke-width="1.9" stroke-linecap="round"/>
    <line x1="22" y1="11.5" x2="22" y2="20.5" stroke="#111111" stroke-width="1.9" stroke-linecap="round"/>
    <circle cx="24" cy="9.5" r="4.2" fill="#B8FF3B" stroke="#111111" stroke-width="1.7"/>
    <path d="M22.2 9.5 L23.5 10.8 L25.8 8.3" fill="none" stroke="#111111" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
  `,
  // 17. Sessions vs JWT vs OAuth: Access keycard badge
  lib_auth_keycard: `
    <rect x="4" y="7.5" width="24" height="17" rx="3.5" fill="#111111" transform="translate(1.5,1.5)"/>
    <rect x="4" y="7.5" width="24" height="17" rx="3.5" fill="#FF90E8" stroke="#111111" stroke-width="2.1"/>
    <circle cx="11" cy="14.2" r="2.7" fill="#FFDE59" stroke="#111111" stroke-width="1.7"/>
    <path d="M7.5 21 C8.2 18.2 13.8 18.2 14.5 21" fill="none" stroke="#111111" stroke-width="1.8" stroke-linecap="round"/>
    <line x1="17.5" y1="13" x2="24.5" y2="13" stroke="#111111" stroke-width="2" stroke-linecap="round"/>
    <line x1="17.5" y1="17.5" x2="23" y2="17.5" stroke="#111111" stroke-width="2" stroke-linecap="round"/>
  `,
  // 18. Password Hashing & Salting: Blender / cryptographic hash stamp
  lib_hash_vault: `
    <rect x="5" y="5" width="22" height="22" rx="5" fill="#111111" transform="translate(1.5,1.5)"/>
    <rect x="5" y="5" width="22" height="22" rx="5" fill="#181B24" stroke="#111111" stroke-width="2.1"/>
    <line x1="12.5" y1="9" x2="10.5" y2="23" stroke="#FF90E8" stroke-width="2.5" stroke-linecap="round"/>
    <line x1="21.5" y1="9" x2="19.5" y2="23" stroke="#FF90E8" stroke-width="2.5" stroke-linecap="round"/>
    <line x1="8.5" y1="13" x2="23.5" y2="13" stroke="#FFDE59" stroke-width="2.5" stroke-linecap="round"/>
    <line x1="8" y1="19" x2="23" y2="19" stroke="#6EE7B7" stroke-width="2.5" stroke-linecap="round"/>
  `,
  // 19. Web Attacks (CORS/XSS/SQLi): Armor shield with check
  lib_web_shield: `
    <path d="M16 4 L26 8 V16.5 C26 22.2 21.5 26 16 28 C10.5 26 6 22.2 6 16.5 V8 Z" fill="#111111" transform="translate(1.4,1.5)"/>
    <path d="M16 4 L26 8 V16.5 C26 22.2 21.5 26 16 28 C10.5 26 6 22.2 6 16.5 V8 Z" fill="#FF90E8" stroke="#111111" stroke-width="2.1" stroke-linejoin="round"/>
    <path d="M11.5 16.2 L14.8 19.5 L21 12.8" fill="none" stroke="#111111" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
  `,
  // 20. How LLMs Work: Glowing neural star + token dots
  lib_llm_spark: `
    <circle cx="16" cy="16" r="11" fill="#111111" transform="translate(1.4,1.4)"/>
    <circle cx="16" cy="16" r="11" fill="#181B24" stroke="#111111" stroke-width="2"/>
    <path d="M16 7.5 L18.2 13.8 L24.5 16 L18.2 18.2 L16 24.5 L13.8 18.2 L7.5 16 L13.8 13.8 Z" fill="#6EE7B7" stroke="#111111" stroke-width="1.4" stroke-linejoin="round"/>
    <circle cx="16" cy="16" r="2.2" fill="#FFDE59"/>
  `,
  // 21. Vector Databases & RAG: Magnifying lens over vector points
  lib_vector_rag: `
    <circle cx="13.5" cy="13.5" r="8.2" fill="#111111" transform="translate(1.3,1.3)"/>
    <line x1="19.5" y1="19.5" x2="26.5" y2="26.5" stroke="#111111" stroke-width="4" stroke-linecap="round"/>
    <line x1="19.5" y1="19.5" x2="26.5" y2="26.5" stroke="#FFDE59" stroke-width="2" stroke-linecap="round"/>
    <circle cx="13.5" cy="13.5" r="8.2" fill="#6EE7B7" stroke="#111111" stroke-width="2.1"/>
    <circle cx="11" cy="11.5" r="1.7" fill="#111111"/>
    <circle cx="16.2" cy="11.2" r="1.7" fill="#38BDF8" stroke="#111111" stroke-width="1.1"/>
    <circle cx="13.8" cy="16.2" r="1.7" fill="#FFDE59" stroke="#111111" stroke-width="1.1"/>
  `,
  // 22. Video Streaming & HLS: Play screen with adaptive signal bars
  lib_video_stream: `
    <rect x="4" y="6.5" width="24" height="19" rx="4" fill="#111111" transform="translate(1.5,1.5)"/>
    <rect x="4" y="6.5" width="24" height="19" rx="4" fill="#38BDF8" stroke="#111111" stroke-width="2.1"/>
    <polygon points="12.5,11.2 21.2,16 12.5,20.8" fill="#FFDE59" stroke="#111111" stroke-width="1.9" stroke-linejoin="round"/>
    <rect x="7" y="21.2" width="18" height="2" rx="1" fill="#111111"/>
    <rect x="7" y="21.2" width="10" height="2" rx="1" fill="#B8FF3B"/>
  `,
};

export const LIBRARY_ICON_INNER_SVG: Record<LibraryIconName, string> = {
  ...CORE_LIBRARY_ICON_INNER_SVG,
  ...LIBRARY_EXPANSION_ICON_INNER_SVG,
};
