# Sidebar Unified Scroll & Tactile Arcade Scroll Rail — Short Design

**Date:** 2026-12-14
**Size:** Small change

## Intent & Why
Right now in `StudioSidebar`, the top section (`BACK TO SKILL MAP`, the 5 `SWITCH TRACK` cards, and the solved progress card) stays pinned while only `CHAPTERS & MODULES` scrolls inside a small remaining viewport with `showsVerticalScrollIndicator={false}`. Making the entire left menu scroll as one unified list opens up the full sidebar height for browsing 50+ modules, and pairing it with a custom Tactile Arcade Scroll Rail gives clear scroll position feedback, fast scrubbing, and visual cohesion with the app's Neo-Brutalist Tactile Arcade design.

## Goals
- Wrap the entire sidebar menu (`BACK TO SKILL MAP`, `SWITCH TRACK`, progress card, and `CHAPTERS & MODULES`) in a single unified `ScrollView` for both the desktop sidebar and mobile drawer.
- Add a custom cross-platform `ArcadeScrollRail` along the right edge of the menu:
  - Recessed bordered groove track (`StudioColors.bg` / `StudioColors.borderSubtle`).
  - Track-colored neon thumb (`currentTrackTheme.stickerBg`) with `1.5px` ink border, subtle tactile grip ridges, and hover/drag emphasis (slight width expansion + glow/shadow).
  - Drag the thumb to scrub smoothly and click/tap anywhere on the rail to jump straight there.
  - Auto-hides cleanly when content fits without overflowing, and shows subtle top/bottom edge cues when more content exists off-screen.

## Non-Goals
- Chapter tick marks or floating chapter tooltips along the rail (Approach #2).
- Replacing scrollbars in other panels or screens outside `StudioSidebar`.

## Anti-Goals
- Showing a double scrollbar (native OS indicator must remain hidden on Web and iOS/Android).
- Letting the rail overlap or clip sidebar cards (reserve clean right-side gutter spacing for the rail).
- Losing thumb drag when the cursor drifts horizontally off the narrow rail on Web.
- Breaking any of the 4 studio palettes (`arcade`, `matcha`, `amber`, `sakura`) or light/dark theme modes.

## Constraints
- Cross-platform Expo (Web + iOS/Android native): build with React Native primitives (`ScrollView`, `Animated`, `PanResponder`/pointer handling) rather than web-only CSS scrollbars.
- Theme-reactive via `useTheme()` / `useThemedStyles()` and `TrackThemes[activeTrack].stickerBg`.
- Pure rail math extracted into a small utility so it is covered by Node unit tests (`npm test`), and the full `npm run check` suite passes.

## Approaches Considered
1. **Tactile Arcade Rail (Picked):** Unified `ScrollView` + custom React Native `ArcadeScrollRail` with track-accent neon thumb, grip marks, drag scrubbing, and click-to-jump. Trades a small self-contained component for consistent arcade styling and Web + Native support.
2. **Chapter Minimap Scrubber:** Same rail plus proportional chapter markers and a floating chapter pill on hover/drag. Richer chapter jumping, but busier on a 280px sidebar and requires tracking per-chapter layout offsets.
3. **Styled Native CSS Scrollbar (Web-only):** Scoped `::-webkit-scrollbar` styling. Minimal code, but Web-only, inconsistent across Firefox/Safari, and no custom grip texture or hover expansion.

## Decisions & Builder Calls
- **User decisions:** Scroll the entire left sidebar menu as one list; build Approach #1 (Tactile Arcade Rail).
- **Proposed builder calls (for review):**
  - Keep the mobile drawer header (`Curriculum Modules` + `✕` button) pinned above the scroll area so closing the drawer is always immediately reachable.
  - Extract pure geometry math (`computeScrollRailMetrics`, `railPositionToScrollOffset`) into `src/utils/scrollRail.ts`, build the reusable component in `src/components/ArcadeScrollRail.tsx`, and wire it into `src/components/StudioSidebar.tsx`.
  - Keep drag scrubbing responsive on Web by tracking `window` pointer/mouse movement while dragging, and clamp scroll offsets cleanly on track switches or viewport resizes.
