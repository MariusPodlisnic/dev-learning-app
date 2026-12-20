export type LibraryExpansionIconName =
  // 6 new Subject icons
  | "lib_subj_frontend"
  | "lib_subj_os_linux"
  | "lib_subj_cloud"
  | "lib_subj_graphics"
  | "lib_subj_everyday"
  | "lib_subj_languages"
  // Frontend & UI (4)
  | "lib_browser_paint"
  | "lib_react_vdom"
  | "lib_browser_storage"
  | "lib_responsive_a11y"
  // Linux & OS (4)
  | "lib_os_kernel"
  | "lib_terminal_pipes"
  | "lib_file_perms"
  | "lib_vm_container"
  // Cloud & Scale (4)
  | "lib_cloud_datacenter"
  | "lib_load_balancer"
  | "lib_serverless_fn"
  | "lib_uptime_nines"
  // Graphics & Games (4)
  | "lib_gpu_cores"
  | "lib_3d_pipeline"
  | "lib_game_loop"
  | "lib_netcode_ping"
  // Everyday Tech (4)
  | "lib_gps_satellites"
  | "lib_wireless_waves"
  | "lib_qr_matrix"
  | "lib_tap_payment"
  // Languages & Compilers (4)
  | "lib_compiled_interp"
  | "lib_ast_compiler"
  | "lib_static_types"
  | "lib_package_deps";

export const LIBRARY_EXPANSION_ICON_INNER_SVG: Record<
  LibraryExpansionIconName,
  string
> = {
  // ── 6 NEW SUBJECT ICONS ──
  // Subject 7: Frontend & UI — Browser window with layout panels + brush accent
  lib_subj_frontend: `
    <rect x="4" y="5.5" width="24" height="21" rx="4" fill="#111111" transform="translate(1.4,1.4)"/>
    <rect x="4" y="5.5" width="24" height="21" rx="4" fill="#FFFFFF" stroke="#111111" stroke-width="2"/>
    <rect x="4" y="5.5" width="24" height="6" rx="3" fill="#FB923C" stroke="#111111" stroke-width="2"/>
    <circle cx="8" cy="8.5" r="1.1" fill="#111111"/>
    <circle cx="11.5" cy="8.5" r="1.1" fill="#111111"/>
    <rect x="7" y="14" width="7.5" height="9.5" rx="1.8" fill="#FFDE59" stroke="#111111" stroke-width="1.6"/>
    <rect x="16.5" y="14" width="8.5" height="4" rx="1.4" fill="#38BDF8" stroke="#111111" stroke-width="1.5"/>
    <rect x="16.5" y="19.5" width="8.5" height="4" rx="1.4" fill="#6EE7B7" stroke="#111111" stroke-width="1.5"/>
  `,
  // Subject 8: Linux & OS — Retro terminal console with prompt chevron & cursor
  lib_subj_os_linux: `
    <rect x="4" y="5.5" width="24" height="21" rx="4" fill="#111111" transform="translate(1.4,1.4)"/>
    <rect x="4" y="5.5" width="24" height="21" rx="4" fill="#181B24" stroke="#111111" stroke-width="2.1"/>
    <path d="M9 12.5 L14 16 L9 19.5" fill="none" stroke="#A3E635" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="16" y="17.5" width="7" height="2.6" rx="1.2" fill="#FFDE59"/>
    <circle cx="23.5" cy="9.5" r="1.4" fill="#FF90E8"/>
    <circle cx="19.5" cy="9.5" r="1.4" fill="#38BDF8"/>
  `,
  // Subject 9: Cloud & Scale — Layered cloud silhouette over twin server nodes
  lib_subj_cloud: `
    <path d="M9 21.5 H23.5 A4.5 4.5 0 0 0 23.8 12.6 A6.2 6.2 0 0 0 11.8 10.8 A4.8 4.8 0 0 0 9 21.5 Z" fill="#111111" transform="translate(1.3,1.3)"/>
    <path d="M9 21.5 H23.5 A4.5 4.5 0 0 0 23.8 12.6 A6.2 6.2 0 0 0 11.8 10.8 A4.8 4.8 0 0 0 9 21.5 Z" fill="#FFFFFF" stroke="#111111" stroke-width="2" stroke-linejoin="round"/>
    <line x1="12" y1="21.5" x2="12" y2="25.5" stroke="#111111" stroke-width="2"/>
    <line x1="20" y1="21.5" x2="20" y2="25.5" stroke="#111111" stroke-width="2"/>
    <circle cx="12" cy="26.2" r="2.3" fill="#FFDE59" stroke="#111111" stroke-width="1.6"/>
    <circle cx="20" cy="26.2" r="2.3" fill="#6EE7B7" stroke="#111111" stroke-width="1.6"/>
    <circle cx="16" cy="15.5" r="2" fill="#60A5FA"/>
  `,
  // Subject 10: Game Dev, 3D Graphics & GPUs — Isometric 3D wireframe prism cube
  lib_subj_graphics: `
    <polygon points="16,4.5 26.5,10.5 26.5,21.5 16,27.5 5.5,21.5 5.5,10.5" fill="#111111" transform="translate(1.3,1.3)"/>
    <polygon points="16,4.5 26.5,10.5 16,16.5 5.5,10.5" fill="#FFDE59" stroke="#111111" stroke-width="1.9" stroke-linejoin="round"/>
    <polygon points="5.5,10.5 16,16.5 16,27.5 5.5,21.5" fill="#F472B6" stroke="#111111" stroke-width="1.9" stroke-linejoin="round"/>
    <polygon points="26.5,10.5 16,16.5 16,27.5 26.5,21.5" fill="#38BDF8" stroke="#111111" stroke-width="1.9" stroke-linejoin="round"/>
  `,
  // Subject 11: Everyday Tech Magic — Radiating wireless signal tower & spark
  lib_subj_everyday: `
    <path d="M8 10 A11.5 11.5 0 0 1 24 10" fill="none" stroke="#111111" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M11 13.8 A7.2 7.2 0 0 1 21 13.8" fill="none" stroke="#111111" stroke-width="2.2" stroke-linecap="round"/>
    <polygon points="16,17 11,27 21,27" fill="#FFFFFF" stroke="#111111" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="16" cy="17.5" r="3.2" fill="#38BDF8" stroke="#111111" stroke-width="1.8"/>
    <line x1="13" y1="23" x2="19" y2="23" stroke="#111111" stroke-width="1.8"/>
  `,
  // Subject 12: Programming Languages & Compilers — Code angle brackets with gear dot
  lib_subj_languages: `
    <rect x="4.5" y="5" width="23" height="22" rx="5" fill="#111111" transform="translate(1.4,1.4)"/>
    <rect x="4.5" y="5" width="23" height="22" rx="5" fill="#181B24" stroke="#111111" stroke-width="2.1"/>
    <path d="M12.5 11.5 L8 16 L12.5 20.5" fill="none" stroke="#A78BFA" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M19.5 11.5 L24 16 L19.5 20.5" fill="none" stroke="#6EE7B7" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    <line x1="17.5" y1="10.5" x2="14.5" y2="21.5" stroke="#FFDE59" stroke-width="2.3" stroke-linecap="round"/>
  `,

  // ── FRONTEND & UI ARTICLE ICONS (4) ──
  // 23. Browser Paint 60 FPS — Paint roller brushing crisp pixel strips
  lib_browser_paint: `
    <rect x="6" y="6" width="17" height="7" rx="2.5" fill="#111111" transform="translate(1.2,1.2)"/>
    <rect x="6" y="6" width="17" height="7" rx="2.5" fill="#FB923C" stroke="#111111" stroke-width="2"/>
    <path d="M23 9.5 H26 V16 H15.5 V20" fill="none" stroke="#111111" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="13" y="19.5" width="5" height="7.5" rx="2" fill="#FFDE59" stroke="#111111" stroke-width="1.9"/>
    <line x1="6.5" y1="16.5" x2="11" y2="16.5" stroke="#38BDF8" stroke-width="2.4" stroke-linecap="round"/>
    <line x1="6.5" y1="20.5" x2="10" y2="20.5" stroke="#6EE7B7" stroke-width="2.4" stroke-linecap="round"/>
  `,
  // 24. React & Virtual DOM — Twin synced component trees
  lib_react_vdom: `
    <ellipse cx="16" cy="16" rx="11.5" ry="4.8" fill="none" stroke="#111111" stroke-width="2.1"/>
    <ellipse cx="16" cy="16" rx="11.5" ry="4.8" transform="rotate(60 16 16)" fill="none" stroke="#111111" stroke-width="2.1"/>
    <ellipse cx="16" cy="16" rx="11.5" ry="4.8" transform="rotate(120 16 16)" fill="none" stroke="#111111" stroke-width="2.1"/>
    <circle cx="16" cy="16" r="3.4" fill="#38BDF8" stroke="#111111" stroke-width="1.9"/>
    <circle cx="24" cy="11.5" r="2.1" fill="#FFDE59" stroke="#111111" stroke-width="1.4"/>
  `,
  // 25. Cookies vs Local Storage vs Cache — Cookie + storage drawer jar
  lib_browser_storage: `
    <circle cx="14.5" cy="16.5" r="9.5" fill="#111111" transform="translate(1.3,1.3)"/>
    <path d="M14.5 7 A9.5 9.5 0 1 0 24 16.5 A3.8 3.8 0 0 1 19.8 12.2 A3.5 3.5 0 0 1 14.5 7 Z" fill="#FFDE59" stroke="#111111" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="11.5" cy="14" r="1.6" fill="#111111"/>
    <circle cx="16.5" cy="18.5" r="1.6" fill="#111111"/>
    <circle cx="11" cy="20" r="1.4" fill="#111111"/>
    <rect x="19" y="6" width="8.5" height="6.5" rx="1.8" fill="#38BDF8" stroke="#111111" stroke-width="1.7"/>
    <line x1="21" y1="9.2" x2="25.5" y2="9.2" stroke="#111111" stroke-width="1.6" stroke-linecap="round"/>
  `,
  // 26. Responsive Design & Accessibility — Desktop monitor + mobile phone side-by-side
  lib_responsive_a11y: `
    <rect x="4" y="6.5" width="18" height="14" rx="2.5" fill="#FFFFFF" stroke="#111111" stroke-width="2"/>
    <line x1="9" y1="24" x2="17" y2="24" stroke="#111111" stroke-width="2.2" stroke-linecap="round"/>
    <line x1="13" y1="20.5" x2="13" y2="24" stroke="#111111" stroke-width="2.2"/>
    <rect x="18" y="11" width="10" height="15.5" rx="2.4" fill="#111111" transform="translate(1.1,1.1)"/>
    <rect x="18" y="11" width="10" height="15.5" rx="2.4" fill="#6EE7B7" stroke="#111111" stroke-width="2"/>
    <line x1="21.2" y1="23.5" x2="24.8" y2="23.5" stroke="#111111" stroke-width="1.8" stroke-linecap="round"/>
    <rect x="7" y="9.5" width="8" height="4.5" rx="1.2" fill="#FB923C"/>
  `,

  // ── LINUX & OS ARTICLE ICONS (4) ──
  // 27. What an OS Actually Does — Central kernel ring orchestrating apps
  lib_os_kernel: `
    <circle cx="16" cy="16" r="11" fill="#A3E635" stroke="#111111" stroke-width="2.1"/>
    <circle cx="16" cy="16" r="6" fill="#181B24" stroke="#111111" stroke-width="2"/>
    <circle cx="16" cy="16" r="2.2" fill="#FFDE59"/>
    <line x1="16" y1="5" x2="16" y2="10" stroke="#111111" stroke-width="2"/>
    <line x1="16" y1="22" x2="16" y2="27" stroke="#111111" stroke-width="2"/>
    <line x1="5" y1="16" x2="10" y2="16" stroke="#111111" stroke-width="2"/>
    <line x1="22" y1="16" x2="27" y2="16" stroke="#111111" stroke-width="2"/>
  `,
  // 28. Inside the Terminal: Shells & Pipes — Connected command pipeline tubes
  lib_terminal_pipes: `
    <rect x="4" y="11" width="7" height="10" rx="2" fill="#A3E635" stroke="#111111" stroke-width="2"/>
    <rect x="12.5" y="11" width="7" height="10" rx="2" fill="#38BDF8" stroke="#111111" stroke-width="2"/>
    <rect x="21" y="11" width="7" height="10" rx="2" fill="#FFDE59" stroke="#111111" stroke-width="2"/>
    <line x1="11" y1="16" x2="12.5" y2="16" stroke="#111111" stroke-width="2.4"/>
    <line x1="19.5" y1="16" x2="21" y2="16" stroke="#111111" stroke-width="2.4"/>
    <path d="M7.5 7 L16 7 L24.5 7" fill="none" stroke="#111111" stroke-width="2" stroke-dasharray="2.5 2"/>
    <circle cx="7.5" cy="16" r="1.4" fill="#111111"/>
    <circle cx="16" cy="16" r="1.4" fill="#111111"/>
    <circle cx="24.5" cy="16" r="1.4" fill="#111111"/>
  `,
  // 29. Files, Folders & Permissions — Folder with tiny rwx lock badge
  lib_file_perms: `
    <path d="M4.5 10 A2.5 2.5 0 0 1 7 7.5 H12.5 L15 10.5 H25 A2.5 2.5 0 0 1 27.5 13 V23.5 A2.5 2.5 0 0 1 25 26 H7 A2.5 2.5 0 0 1 4.5 23.5 Z" fill="#111111" transform="translate(1.3,1.3)"/>
    <path d="M4.5 10 A2.5 2.5 0 0 1 7 7.5 H12.5 L15 10.5 H25 A2.5 2.5 0 0 1 27.5 13 V23.5 A2.5 2.5 0 0 1 25 26 H7 A2.5 2.5 0 0 1 4.5 23.5 Z" fill="#FFDE59" stroke="#111111" stroke-width="2" stroke-linejoin="round"/>
    <rect x="11.5" y="15.5" width="9" height="6.8" rx="1.8" fill="#A3E635" stroke="#111111" stroke-width="1.8"/>
    <path d="M13.8 15.5 V13.8 A2.2 2.2 0 0 1 18.2 13.8 V15.5" fill="none" stroke="#111111" stroke-width="1.8"/>
  `,
  // 30. VMs vs Containers vs Dual-Boot — Nested computer boxes
  lib_vm_container: `
    <rect x="4" y="5.5" width="24" height="21" rx="4" fill="#111111" transform="translate(1.3,1.3)"/>
    <rect x="4" y="5.5" width="24" height="21" rx="4" fill="#C4B5FD" stroke="#111111" stroke-width="2"/>
    <rect x="7.5" y="9" width="17" height="14" rx="2.5" fill="#181B24" stroke="#111111" stroke-width="1.8"/>
    <rect x="10" y="11.8" width="5.2" height="8.4" rx="1.3" fill="#A3E635"/>
    <rect x="16.8" y="11.8" width="5.2" height="8.4" rx="1.3" fill="#38BDF8"/>
  `,

  // ── CLOUD & SCALE ARTICLE ICONS (4) ──
  // 31. What the Cloud Actually Is — Twin data center server racks
  lib_cloud_datacenter: `
    <rect x="5" y="5.5" width="10" height="21" rx="2.5" fill="#60A5FA" stroke="#111111" stroke-width="2"/>
    <rect x="17" y="5.5" width="10" height="21" rx="2.5" fill="#FFFFFF" stroke="#111111" stroke-width="2"/>
    <line x1="7.5" y1="10" x2="12.5" y2="10" stroke="#111111" stroke-width="1.9" stroke-linecap="round"/>
    <line x1="7.5" y1="15" x2="12.5" y2="15" stroke="#111111" stroke-width="1.9" stroke-linecap="round"/>
    <circle cx="10" cy="21.5" r="1.8" fill="#FFDE59" stroke="#111111" stroke-width="1.3"/>
    <line x1="19.5" y1="10" x2="24.5" y2="10" stroke="#111111" stroke-width="1.9" stroke-linecap="round"/>
    <line x1="19.5" y1="15" x2="24.5" y2="15" stroke="#111111" stroke-width="1.9" stroke-linecap="round"/>
    <circle cx="22" cy="21.5" r="1.8" fill="#6EE7B7" stroke="#111111" stroke-width="1.3"/>
  `,
  // 32. Load Balancers & Auto-Scaling — Traffic splitter fanning out to 3 servers
  lib_load_balancer: `
    <line x1="16" y1="10" x2="7.5" y2="23" stroke="#111111" stroke-width="2.1"/>
    <line x1="16" y1="10" x2="16" y2="23" stroke="#111111" stroke-width="2.1"/>
    <line x1="16" y1="10" x2="24.5" y2="23" stroke="#111111" stroke-width="2.1"/>
    <rect x="11" y="4.5" width="10" height="7" rx="2.5" fill="#FFDE59" stroke="#111111" stroke-width="2"/>
    <circle cx="7.5" cy="23.5" r="3.4" fill="#60A5FA" stroke="#111111" stroke-width="1.8"/>
    <circle cx="16" cy="23.5" r="3.4" fill="#6EE7B7" stroke="#111111" stroke-width="1.8"/>
    <circle cx="24.5" cy="23.5" r="3.4" fill="#FF90E8" stroke="#111111" stroke-width="1.8"/>
  `,
  // 33. Serverless Functions vs Always-On Servers — Lightning bolt inside cloud badge
  lib_serverless_fn: `
    <circle cx="16" cy="16" r="11" fill="#111111" transform="translate(1.3,1.3)"/>
    <circle cx="16" cy="16" r="11" fill="#181B24" stroke="#111111" stroke-width="2.1"/>
    <polygon points="17.5,7 10.5,17 15.8,17 14,25 21.8,14.5 16.4,14.5" fill="#60A5FA" stroke="#FFFFFF" stroke-width="1.4" stroke-linejoin="round"/>
  `,
  // 34. Backups, Uptime & 99.99% — Heartbeat pulse monitor screen
  lib_uptime_nines: `
    <rect x="4" y="6.5" width="24" height="19" rx="4" fill="#111111" transform="translate(1.4,1.4)"/>
    <rect x="4" y="6.5" width="24" height="19" rx="4" fill="#181B24" stroke="#111111" stroke-width="2.1"/>
    <path d="M7 16.5 H11.5 L13.8 11 L17.2 21.5 L19.8 15 L21.8 16.5 H25" fill="none" stroke="#6EE7B7" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
  `,

  // ── GRAPHICS & GAMES ARTICLE ICONS (4) ──
  // 35. Why GPUs Beat CPUs — Dense 3x3 parallel core grid
  lib_gpu_cores: `
    <rect x="4.5" y="4.5" width="23" height="23" rx="4" fill="#111111" transform="translate(1.4,1.4)"/>
    <rect x="4.5" y="4.5" width="23" height="23" rx="4" fill="#181B24" stroke="#111111" stroke-width="2"/>
    <rect x="7.5" y="7.5" width="4.5" height="4.5" rx="1" fill="#F472B6"/>
    <rect x="13.7" y="7.5" width="4.5" height="4.5" rx="1" fill="#FFDE59"/>
    <rect x="20" y="7.5" width="4.5" height="4.5" rx="1" fill="#38BDF8"/>
    <rect x="7.5" y="13.7" width="4.5" height="4.5" rx="1" fill="#6EE7B7"/>
    <rect x="13.7" y="13.7" width="4.5" height="4.5" rx="1" fill="#F472B6"/>
    <rect x="20" y="13.7" width="4.5" height="4.5" rx="1" fill="#FFDE59"/>
    <rect x="7.5" y="20" width="4.5" height="4.5" rx="1" fill="#38BDF8"/>
    <rect x="13.7" y="20" width="4.5" height="4.5" rx="1" fill="#6EE7B7"/>
    <rect x="20" y="20" width="4.5" height="4.5" rx="1" fill="#C4B5FD"/>
  `,
  // 36. How 3D Worlds Flatten to 2D — Shaded triangle mesh pyramid
  lib_3d_pipeline: `
    <polygon points="16,5 27,24.5 5,24.5" fill="#111111" transform="translate(1.3,1.3)"/>
    <polygon points="16,5 27,24.5 16,20" fill="#38BDF8" stroke="#111111" stroke-width="1.9" stroke-linejoin="round"/>
    <polygon points="16,5 5,24.5 16,20" fill="#F472B6" stroke="#111111" stroke-width="1.9" stroke-linejoin="round"/>
    <polygon points="5,24.5 16,20 27,24.5" fill="#FFDE59" stroke="#111111" stroke-width="1.9" stroke-linejoin="round"/>
  `,
  // 37. The Game Loop & 60 FPS — Retro gamepad controller
  lib_game_loop: `
    <rect x="4" y="9" width="24" height="14.5" rx="6.5" fill="#111111" transform="translate(1.4,1.4)"/>
    <rect x="4" y="9" width="24" height="14.5" rx="6.5" fill="#F472B6" stroke="#111111" stroke-width="2.1"/>
    <line x1="10.5" y1="13.2" x2="10.5" y2="19.2" stroke="#111111" stroke-width="2.3" stroke-linecap="round"/>
    <line x1="7.5" y1="16.2" x2="13.5" y2="16.2" stroke="#111111" stroke-width="2.3" stroke-linecap="round"/>
    <circle cx="20.5" cy="14.5" r="1.7" fill="#FFDE59" stroke="#111111" stroke-width="1.2"/>
    <circle cx="23.5" cy="17.8" r="1.7" fill="#6EE7B7" stroke="#111111" stroke-width="1.2"/>
  `,
  // 38. Multiplayer Netcode & Ping — Twin players linked by ping pulse
  lib_netcode_ping: `
    <path d="M9 14 Q16 7 23 14" fill="none" stroke="#111111" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M23 18 Q16 25 9 18" fill="none" stroke="#111111" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="8" cy="16" r="4" fill="#38BDF8" stroke="#111111" stroke-width="2"/>
    <circle cx="24" cy="16" r="4" fill="#F472B6" stroke="#111111" stroke-width="2"/>
    <circle cx="16" cy="16" r="2.2" fill="#FFDE59" stroke="#111111" stroke-width="1.4"/>
  `,

  // ── EVERYDAY TECH MAGIC ARTICLE ICONS (4) ──
  // 39. How GPS Knows Where You Are — Map pin with satellite orbit ring
  lib_gps_satellites: `
    <ellipse cx="16" cy="24" rx="9" ry="3.2" fill="none" stroke="#111111" stroke-width="1.8"/>
    <path d="M16 5 C11.2 5 8 8.5 8 13 C8 18.5 16 24.5 16 24.5 C16 24.5 24 18.5 24 13 C24 8.5 20.8 5 16 5 Z" fill="#FACC15" stroke="#111111" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="16" cy="12.8" r="3.2" fill="#FFFFFF" stroke="#111111" stroke-width="1.8"/>
  `,
  // 40. Wi-Fi, Bluetooth & 5G — Concentric radio signal arcs
  lib_wireless_waves: `
    <path d="M5.5 13 A15 15 0 0 1 26.5 13" fill="none" stroke="#111111" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M9.2 17.5 A10 10 0 0 1 22.8 17.5" fill="none" stroke="#38BDF8" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M12.6 21.8 A5.2 5.2 0 0 1 19.4 21.8" fill="none" stroke="#111111" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="16" cy="25.2" r="2.6" fill="#FACC15" stroke="#111111" stroke-width="1.8"/>
  `,
  // 41. How QR Codes Work — Crisp 3-corner finder square QR badge
  lib_qr_matrix: `
    <rect x="4.5" y="4.5" width="23" height="23" rx="3.5" fill="#111111" transform="translate(1.3,1.3)"/>
    <rect x="4.5" y="4.5" width="23" height="23" rx="3.5" fill="#FFFFFF" stroke="#111111" stroke-width="2"/>
    <rect x="7.5" y="7.5" width="6.5" height="6.5" rx="1" fill="#111111"/>
    <rect x="9.3" y="9.3" width="2.9" height="2.9" fill="#FACC15"/>
    <rect x="18" y="7.5" width="6.5" height="6.5" rx="1" fill="#111111"/>
    <rect x="19.8" y="9.3" width="2.9" height="2.9" fill="#38BDF8"/>
    <rect x="7.5" y="18" width="6.5" height="6.5" rx="1" fill="#111111"/>
    <rect x="9.3" y="19.8" width="2.9" height="2.9" fill="#6EE7B7"/>
    <rect x="18" y="18" width="3" height="3" fill="#111111"/>
    <rect x="21.5" y="21.5" width="3" height="3" fill="#111111"/>
  `,
  // 42. Tap-to-Pay Cards & NFC — Contactless payment card + NFC wave
  lib_tap_payment: `
    <rect x="4" y="8" width="24" height="16.5" rx="3.5" fill="#111111" transform="translate(1.4,1.4)"/>
    <rect x="4" y="8" width="24" height="16.5" rx="3.5" fill="#6EE7B7" stroke="#111111" stroke-width="2.1"/>
    <rect x="7.5" y="12.5" width="6" height="4.8" rx="1.2" fill="#FACC15" stroke="#111111" stroke-width="1.6"/>
    <path d="M18.5 13.2 A4.5 4.5 0 0 1 18.5 19.2" fill="none" stroke="#111111" stroke-width="2" stroke-linecap="round"/>
    <path d="M21.8 11.5 A7.2 7.2 0 0 1 21.8 20.9" fill="none" stroke="#111111" stroke-width="2" stroke-linecap="round"/>
  `,

  // ── LANGUAGES & COMPILERS ARTICLE ICONS (4) ──
  // 43. Compiled vs Interpreted — Split translator book + lightning arrow
  lib_compiled_interp: `
    <rect x="4.5" y="6.5" width="10" height="19" rx="2.5" fill="#A78BFA" stroke="#111111" stroke-width="2"/>
    <rect x="17.5" y="6.5" width="10" height="19" rx="2.5" fill="#FFDE59" stroke="#111111" stroke-width="2"/>
    <path d="M12.5 16 H19.5 M17 13.5 L19.8 16 L17 18.5" fill="none" stroke="#111111" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    <line x1="7.2" y1="11.5" x2="11.8" y2="11.5" stroke="#111111" stroke-width="1.7" stroke-linecap="round"/>
    <line x1="20.2" y1="20.5" x2="24.8" y2="20.5" stroke="#111111" stroke-width="1.7" stroke-linecap="round"/>
  `,
  // 44. How Code Becomes 0s & 1s — Syntax tree funneling down into binary
  lib_ast_compiler: `
    <line x1="16" y1="8.5" x2="9.5" y2="16.5" stroke="#111111" stroke-width="2.1"/>
    <line x1="16" y1="8.5" x2="22.5" y2="16.5" stroke="#111111" stroke-width="2.1"/>
    <line x1="16" y1="16.5" x2="16" y2="24" stroke="#111111" stroke-width="2.1"/>
    <circle cx="16" cy="8" r="3.6" fill="#A78BFA" stroke="#111111" stroke-width="1.9"/>
    <circle cx="9.5" cy="16.5" r="3.2" fill="#38BDF8" stroke="#111111" stroke-width="1.8"/>
    <circle cx="22.5" cy="16.5" r="3.2" fill="#6EE7B7" stroke="#111111" stroke-width="1.8"/>
    <rect x="10.5" y="22" width="11" height="5" rx="2" fill="#FFDE59" stroke="#111111" stroke-width="1.8"/>
  `,
  // 45. Static vs Dynamic Types — Shape-sorter slots (circle, square, triangle)
  lib_static_types: `
    <rect x="4.5" y="5" width="23" height="22" rx="4.5" fill="#111111" transform="translate(1.4,1.4)"/>
    <rect x="4.5" y="5" width="23" height="22" rx="4.5" fill="#FFFFFF" stroke="#111111" stroke-width="2"/>
    <circle cx="11.5" cy="12" r="3.4" fill="#A78BFA" stroke="#111111" stroke-width="1.8"/>
    <rect x="17.5" y="8.8" width="6.4" height="6.4" rx="1.2" fill="#38BDF8" stroke="#111111" stroke-width="1.8"/>
    <polygon points="16,17.2 21,23.5 11,23.5" fill="#FFDE59" stroke="#111111" stroke-width="1.8" stroke-linejoin="round"/>
  `,
  // 46. Open Source & Package Managers — Stacked gift/crate packages
  lib_package_deps: `
    <rect x="5" y="15.5" width="10.5" height="10.5" rx="2.2" fill="#38BDF8" stroke="#111111" stroke-width="2"/>
    <rect x="16.5" y="15.5" width="10.5" height="10.5" rx="2.2" fill="#6EE7B7" stroke="#111111" stroke-width="2"/>
    <rect x="10.8" y="5.5" width="10.5" height="10.5" rx="2.2" fill="#A78BFA" stroke="#111111" stroke-width="2"/>
    <line x1="16" y1="5.5" x2="16" y2="16" stroke="#111111" stroke-width="1.7"/>
    <line x1="10.2" y1="15.5" x2="10.2" y2="26" stroke="#111111" stroke-width="1.7"/>
    <line x1="21.8" y1="15.5" x2="21.8" y2="26" stroke="#111111" stroke-width="1.7"/>
  `,
};
