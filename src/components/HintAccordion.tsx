import { useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import {
  HardShadowSm,
  MonoFont,
  StudioThemeColors,
} from "../constants/theme";
import { useThemedStyles } from "../constants/themeContext";
import FormattedText from "./FormattedText";

interface HintAccordionProps {
  hints: string[];
}

export default function HintAccordion({ hints }: HintAccordionProps) {
  const styles = useThemedStyles(createStyles);
  const [prevHints, setPrevHints] = useState<string[]>(hints);
  const [unlockedCount, setUnlockedCount] = useState<number>(0);

  if (hints !== prevHints) {
    setPrevHints(hints);
    setUnlockedCount(0);
  }

  if (!hints || hints.length === 0) return null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.iconBadge}>
            <Text style={styles.iconText}>?</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>HINTS</Text>
            <Text style={styles.subtitle}>
              Reveal one clue at a time.
            </Text>
          </View>
        </View>

        <View style={styles.progressGroup}>
          <View style={styles.dotsRow}>
            {hints.map((_, i) => (
              <View
                key={i}
                style={[
                  styles.hintDot,
                  i < unlockedCount && styles.hintDotUnlocked,
                ]}
              />
            ))}
          </View>
          <Text style={styles.countText}>
            {unlockedCount}/{hints.length}
          </Text>
        </View>
      </View>

      {unlockedCount > 0 && (
        <View style={styles.hintList}>
          {hints.slice(0, unlockedCount).map((hint, index) => (
            <View key={index} style={styles.hintCard}>
              <View style={styles.hintCardHeader}>
                <Text style={styles.hintNumber}>HINT 0{index + 1}</Text>
                <Text style={styles.hintUnlockedTag}>REVEALED</Text>
              </View>
              <FormattedText text={hint} style={styles.hintText} />
            </View>
          ))}
        </View>
      )}

      <View style={styles.actionsRow}>
        {unlockedCount < hints.length ? (
          <Pressable
            style={styles.unlockBtn}
            onPress={() => setUnlockedCount((prev) => prev + 1)}
          >
            <Text style={styles.unlockBtnText}>
              + Reveal {unlockedCount === 0 ? "First Clue" : `Clue 0${unlockedCount + 1}`}
            </Text>
          </Pressable>
        ) : (
          <Pressable
            style={styles.resetHintsBtn}
            onPress={() => setUnlockedCount(0)}
          >
            <Text style={styles.resetHintsText}>Hide Hints</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const createStyles = (StudioColors: StudioThemeColors) =>
  StyleSheet.create({
  container: {
    backgroundColor: StudioColors.surface,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: StudioColors.border,
    padding: 16,
    marginTop: 4,
    marginBottom: 24,
    ...HardShadowSm,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  iconBadge: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: StudioColors.yellow,
    borderWidth: 1.5,
    borderColor: StudioColors.ink,
    justifyContent: "center",
    alignItems: "center",
  },
  iconText: {
    color: StudioColors.ink,
    fontSize: 15,
    fontWeight: "900",
    fontFamily: MonoFont,
  },
  title: {
    color: StudioColors.textPrimary,
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1,
    fontFamily: MonoFont,
    marginBottom: 2,
  },
  subtitle: {
    color: StudioColors.textSecondary,
    fontSize: 12,
    fontWeight: "600",
    lineHeight: 16,
  },
  progressGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: StudioColors.bg,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: StudioColors.border,
  },
  dotsRow: {
    flexDirection: "row",
    gap: 4,
  },
  hintDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: StudioColors.surfaceElevated,
    borderWidth: 1,
    borderColor: StudioColors.border,
  },
  hintDotUnlocked: {
    backgroundColor: StudioColors.lime,
  },
  countText: {
    color: StudioColors.textPrimary,
    fontSize: 11,
    fontWeight: "900",
    fontFamily: MonoFont,
  },
  hintList: {
    gap: 10,
    marginTop: 14,
  },
  hintCard: {
    backgroundColor: StudioColors.bg,
    padding: 14,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: StudioColors.border,
    overflow: "hidden",
  },
  hintCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  hintNumber: {
    backgroundColor: StudioColors.yellow,
    color: StudioColors.ink,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: StudioColors.ink,
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 0.8,
    fontFamily: MonoFont,
  },
  hintUnlockedTag: {
    color: StudioColors.textMuted,
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 0.8,
    fontFamily: MonoFont,
  },
  hintText: {
    color: StudioColors.textPrimary,
    fontSize: 13.5,
    fontWeight: "500",
    lineHeight: 21,
    flexShrink: 1,
    ...Platform.select({
      web: {
        wordBreak: "break-word" as any,
        overflowWrap: "anywhere" as any,
      },
    }),
  },
  actionsRow: {
    marginTop: 14,
  },
  unlockBtn: {
    backgroundColor: StudioColors.yellow,
    borderWidth: 2,
    borderColor: StudioColors.ink,
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: 8,
    alignItems: "center",
    ...HardShadowSm,
    ...Platform.select({
      web: { cursor: "pointer", userSelect: "none" },
    }),
  },
  unlockBtnText: {
    color: StudioColors.ink,
    fontSize: 12,
    fontWeight: "900",
    fontFamily: MonoFont,
  },
  resetHintsBtn: {
    backgroundColor: StudioColors.bg,
    borderWidth: 1.5,
    borderColor: StudioColors.border,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    alignItems: "center",
    ...Platform.select({
      web: { cursor: "pointer", userSelect: "none" },
    }),
  },
  resetHintsText: {
    color: StudioColors.textPrimary,
    fontSize: 12,
    fontWeight: "800",
    fontFamily: MonoFont,
  },
});
