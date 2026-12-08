import { Platform, StyleSheet } from "react-native";
import {
  GlassOverlay,
  MonoFont,
  StudioThemeColors,
} from "../constants/theme";

export const getStudioScreenStyles = (StudioColors: StudioThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: StudioColors.bg,
      position: "relative",
    },
    keyboardContainer: { flex: 1 },
    content: { flex: 1, flexDirection: "row", zIndex: 1, position: "relative" },
    workspaceContainer: {
      flex: 1,
      paddingHorizontal: 22,
      paddingTop: 12,
      paddingBottom: 14,
      backgroundColor: "transparent",
      overflow: "hidden",
    },
    workspaceContainerCompact: {
      paddingHorizontal: 10,
      paddingTop: 6,
      paddingBottom: 6,
    },
    studioTopBar: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 14,
      paddingBottom: 10,
      borderBottomWidth: 1,
      borderBottomColor: StudioColors.borderSubtle,
      flexWrap: "wrap",
      gap: 10,
    },
    studioTopBarLeft: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      flexWrap: "wrap",
    },
    sidebarToggleBtn: {
      backgroundColor: StudioColors.surface,
      paddingHorizontal: 11,
      paddingVertical: 6,
      borderRadius: 8,
      borderWidth: 1.5,
      borderColor: StudioColors.borderSubtle,
      ...Platform.select({ web: { cursor: "pointer", userSelect: "none" } }),
    },
    sidebarToggleText: {
      color: StudioColors.textSecondary,
      fontSize: 10,
      fontWeight: "800",
      fontFamily: MonoFont,
      letterSpacing: 0.6,
    },
    mobilePaneSwitcher: {
      flexDirection: "row",
      backgroundColor: StudioColors.surface,
      padding: 3,
      borderRadius: 8,
      borderWidth: 1.5,
      borderColor: StudioColors.borderSubtle,
    },
    mobilePaneBtn: {
      paddingHorizontal: 12,
      paddingVertical: 5,
      borderRadius: 4,
      ...Platform.select({ web: { cursor: "pointer", userSelect: "none" } }),
    },
    mobilePaneBtnActive: {
      backgroundColor: StudioColors.yellow,
    },
    mobilePaneText: {
      color: StudioColors.textPrimary,
      fontSize: 10,
      fontWeight: "900",
      fontFamily: MonoFont,
    },
    mobilePaneTextActive: {
      color: StudioColors.ink,
    },
    lessonNavBtns: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    lessonNavBtn: {
      backgroundColor: StudioColors.surface,
      paddingHorizontal: 11,
      paddingVertical: 6,
      borderRadius: 8,
      borderWidth: 1.5,
      borderColor: StudioColors.borderSubtle,
      ...Platform.select({ web: { cursor: "pointer", userSelect: "none" } }),
    },
    disabledNavBtn: {
      opacity: 0.38,
    },
    lessonNavBtnText: {
      color: StudioColors.textSecondary,
      fontSize: 10,
      fontWeight: "800",
      fontFamily: MonoFont,
    },
    zenBtnActive: {
      backgroundColor: StudioColors.lime,
      borderColor: StudioColors.ink,
    },
    zenBtnTextActive: {
      color: StudioColors.ink,
    },
    lessonNavCounter: {
      color: StudioColors.textMuted,
      fontSize: 11,
      fontWeight: "800",
      fontFamily: MonoFont,
    },
    workspaceScroll: {
      flex: 1,
    },
    workspaceGrid: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 0,
      paddingBottom: 40,
      paddingRight: 4,
      maxWidth: 1480,
      width: "100%",
      alignSelf: "center",
    },
    workspaceGridCompact: {
      gap: 16,
    },
    splitPaneCol: {
      minWidth: 0,
    },
    splitHandle: {
      width: 20,
      alignSelf: "stretch",
      alignItems: "center",
      justifyContent: "flex-start",
      paddingTop: 140,
      ...Platform.select({
        web: {
          cursor: "col-resize" as any,
          userSelect: "none" as any,
        },
        default: {},
      }),
    },
    splitHandleTrack: {
      width: 3,
      height: 56,
      borderRadius: 99,
      backgroundColor: StudioColors.borderSubtle,
      opacity: 0.75,
    },
    splitHandleTrackActive: {
      width: 4,
      height: 76,
      backgroundColor: StudioColors.mint,
      opacity: 1,
      ...Platform.select({
        web: {
          boxShadow: "0 0 12px rgba(110, 231, 183, 0.55)",
        } as any,
        default: {},
      }),
    },
    modalOverlay: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: "rgba(10, 12, 18, 0.64)",
      justifyContent: "center",
      alignItems: "center",
      zIndex: 999,
      ...GlassOverlay,
    },
    modalContent: { alignItems: "center" },
  });
