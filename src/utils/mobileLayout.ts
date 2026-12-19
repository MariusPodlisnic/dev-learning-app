export const COMPACT_HEADER_BREAKPOINT = 720;
export const COMPACT_STUDIO_BREAKPOINT = 920;

export type MobileNavTarget =
  | {
      key: "home" | "roadmap" | "studio" | "arcade" | "algolab" | "library";
      kind: "mode";
      icon: string;
      shortLabel: string;
      accessibilityLabel: string;
    }
  | {
      key: "explore";
      kind: "route";
      href: "/explore";
      icon: string;
      shortLabel: string;
      accessibilityLabel: string;
    };

export const MOBILE_NAV_ITEMS: readonly MobileNavTarget[] = [
  {
    key: "home",
    kind: "mode",
    icon: "🏠",
    shortLabel: "Home",
    accessibilityLabel: "Home Menu",
  },
  {
    key: "roadmap",
    kind: "mode",
    icon: "🎯",
    shortLabel: "Map",
    accessibilityLabel: "Skill Map",
  },
  {
    key: "studio",
    kind: "mode",
    icon: "⌨️",
    shortLabel: "Studio",
    accessibilityLabel: "Code Studio",
  },
  {
    key: "arcade",
    kind: "mode",
    icon: "🕹️",
    shortLabel: "Arcade",
    accessibilityLabel: "Cozy Arcade Hub",
  },
  {
    key: "algolab",
    kind: "mode",
    icon: "🔬",
    shortLabel: "Lab",
    accessibilityLabel: "Algorithm Visual Lab",
  },
  {
    key: "library",
    kind: "mode",
    icon: "📖",
    shortLabel: "Read",
    accessibilityLabel: "Tech Reading Library",
  },
];

export function isCompactHeaderWidth(viewportWidth: number): boolean {
  return viewportWidth > 0 && viewportWidth < COMPACT_HEADER_BREAKPOINT;
}

export function isCompactStudioWidth(viewportWidth: number): boolean {
  return viewportWidth > 0 && viewportWidth < COMPACT_STUDIO_BREAKPOINT;
}

export function shouldShowBottomThumbNav(params: {
  isCompactHeader: boolean;
  isKeyboardVisible: boolean;
}): boolean {
  return params.isCompactHeader && !params.isKeyboardVisible;
}

export function getKeyboardAvoidingBehavior(
  platformOs: string,
): "padding" | "height" | undefined {
  if (platformOs === "ios") return "padding";
  if (platformOs === "android") return "height";
  return undefined;
}
