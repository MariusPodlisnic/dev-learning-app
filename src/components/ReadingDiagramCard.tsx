import React, { useState } from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";
import type { ReadingDiagramSpec } from "../constants/readingLibrary/types";
import {
  DisplayFont,
  GlassSurface,
  HardShadowSm,
  MonoFont,
  StudioColors,
  StudioThemeColors,
  type ThemeMode,
} from "../constants/theme";
import { useTheme, useThemedStyles } from "../constants/themeContext";
import { parseInlineSegments } from "../utils/formattedTextParser";
import { playKeyClick } from "../utils/soundEffects";
import { Text } from "./StudioIcon";

export interface ReadingDiagramCardProps {
  diagram: ReadingDiagramSpec;
  accent: string;
  articleId: string;
  isCompact?: boolean;
}

function clampIndex(idx: number, length: number): number {
  if (length <= 0) return 0;
  if (idx < 0) return 0;
  if (idx >= length) return length - 1;
  return idx;
}

export default function ReadingDiagramCard({
  diagram,
  accent,
  articleId,
  isCompact = false,
}: ReadingDiagramCardProps) {
  const { themeMode } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [selection, setSelection] = useState<{
    articleId: string;
    idx: number;
  }>({ articleId, idx: 0 });
  const rawIdx = selection.articleId === articleId ? selection.idx : 0;

  const isDark = themeMode === "dark";

  const renderInline = (raw: string) => {
    const segments = parseInlineSegments(raw);
    return segments.map((seg, i) => {
      if (seg.type === "code") {
        return (
          <Text key={`code-${i}`} style={styles.inlineCode}>
            {seg.value}
          </Text>
        );
      }
      if (seg.type === "bold") {
        return (
          <Text key={`bold-${i}`} style={styles.inlineBold}>
            {seg.value}
          </Text>
        );
      }
      return <React.Fragment key={`txt-${i}`}>{seg.value}</React.Fragment>;
    });
  };

  const selectIndex = (nextIdx: number) => {
    playKeyClick();
    setSelection({ articleId, idx: nextIdx });
  };

  return (
    <View
      testID={`reading-diagram-${diagram.kind}`}
      style={[
        styles.card,
        {
          borderColor: isDark ? "rgba(255,255,255,0.14)" : StudioColors.ink,
        },
      ]}
    >
      <View style={[styles.topAccentStrip, { backgroundColor: accent }]} />

      <View style={styles.headerRow}>
        <View style={styles.headerCopy}>
          <View style={[styles.kindPill, { backgroundColor: accent }]}>
            <Text style={styles.kindPillText}>INTERACTIVE DIAGRAM</Text>
          </View>
          <Text style={styles.title}>{renderInline(diagram.title)}</Text>
          <Text style={styles.subtitle}>{renderInline(diagram.subtitle)}</Text>
        </View>
      </View>

      {diagram.kind === "pipeline_steps" && (() => {
        const steps = diagram.steps;
        const activeIdx = clampIndex(rawIdx, steps.length);
        const activeStep = steps[activeIdx];
        if (!activeStep) return null;

        return (
          <View style={styles.bodyWrap}>
            <View
              style={[
                styles.pipelineRow,
                isCompact && styles.pipelineRowCompact,
              ]}
            >
              {steps.map((step, idx) => {
                const isActive = idx === activeIdx;
                const isPast = idx < activeIdx;
                return (
                  <React.Fragment key={step.badge + step.label}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Step ${idx + 1}: ${step.label}`}
                      accessibilityState={{ selected: isActive }}
                      onPress={() => selectIndex(idx)}
                      style={({ pressed }) => [
                        styles.stepNode,
                        isCompact && styles.stepNodeCompact,
                        isActive && {
                          borderColor: accent,
                          backgroundColor: isDark
                            ? "rgba(255,255,255,0.10)"
                            : "rgba(17,17,17,0.06)",
                        },
                        isPast && styles.stepNodePast,
                        pressed && { opacity: 0.85 },
                      ]}
                    >
                      <View
                        style={[
                          styles.stepIndexDot,
                          {
                            backgroundColor: isActive
                              ? accent
                              : isPast
                                ? StudioColors.mint
                                : isDark
                                  ? "rgba(255,255,255,0.14)"
                                  : "rgba(17,17,17,0.12)",
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.stepIndexNum,
                            (isActive || isPast) && styles.stepIndexNumDark,
                          ]}
                        >
                          {idx + 1}
                        </Text>
                      </View>
                      <View style={styles.stepNodeTextWrap}>
                        <Text style={styles.stepNodeBadge} numberOfLines={1}>
                          {step.badge}
                        </Text>
                        <Text
                          style={[
                            styles.stepNodeLabel,
                            isActive && styles.stepNodeLabelActive,
                          ]}
                          numberOfLines={2}
                        >
                          {renderInline(step.label)}
                        </Text>
                      </View>
                    </Pressable>
                    {idx < steps.length - 1 ? (
                      <Text
                        style={[
                          styles.arrowGlyph,
                          isCompact && styles.arrowGlyphCompact,
                        ]}
                      >
                        {isCompact ? "↓" : "→"}
                      </Text>
                    ) : null}
                  </React.Fragment>
                );
              })}
            </View>

            <View
              style={[
                styles.detailBox,
                { borderLeftColor: accent },
              ]}
            >
              <View style={styles.detailTopRow}>
                <Text style={styles.detailCounter}>
                  STEP {activeIdx + 1} / {steps.length} ·{" "}
                  {renderInline(activeStep.label.toUpperCase())}
                </Text>
                {activeStep.metric ? (
                  <View style={[styles.metricBadge, { borderColor: accent }]}>
                    <Text style={styles.metricBadgeText}>
                      {activeStep.metric}
                    </Text>
                  </View>
                ) : null}
              </View>
              <Text style={styles.detailText}>{renderInline(activeStep.detail)}</Text>

              <View style={styles.stepNavRow}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Previous diagram step"
                  disabled={activeIdx === 0}
                  onPress={() => selectIndex(Math.max(0, activeIdx - 1))}
                  style={({ pressed }) => [
                    styles.navChip,
                    activeIdx === 0 && styles.navChipDisabled,
                    pressed && { opacity: 0.8 },
                  ]}
                >
                  <Text style={styles.navChipText}>← Prev</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Next diagram step"
                  disabled={activeIdx >= steps.length - 1}
                  onPress={() =>
                    selectIndex(Math.min(steps.length - 1, activeIdx + 1))
                  }
                  style={({ pressed }) => [
                    styles.navChip,
                    activeIdx < steps.length - 1 && {
                      backgroundColor: accent,
                      borderColor: StudioColors.ink,
                    },
                    activeIdx >= steps.length - 1 && styles.navChipDisabled,
                    pressed && { opacity: 0.85 },
                  ]}
                >
                  <Text
                    style={[
                      styles.navChipText,
                      activeIdx < steps.length - 1 && styles.navChipTextDark,
                    ]}
                  >
                    Next →
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        );
      })()}

      {diagram.kind === "toggle_compare" && (() => {
        const modes = diagram.modes;
        const activeIdx = clampIndex(rawIdx, modes.length);
        const activeMode = modes[activeIdx];
        if (!activeMode) return null;

        return (
          <View style={styles.bodyWrap}>
            <View style={styles.toggleRow}>
              {modes.map((mode, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <Pressable
                    key={mode.id}
                    accessibilityRole="button"
                    accessibilityLabel={`Switch diagram view to ${mode.label}`}
                    accessibilityState={{ selected: isActive }}
                    onPress={() => selectIndex(idx)}
                    style={({ pressed }) => [
                      styles.togglePill,
                      isActive && {
                        backgroundColor: accent,
                        borderColor: StudioColors.ink,
                      },
                      pressed && { opacity: 0.85 },
                    ]}
                  >
                    <Text
                      style={[
                        styles.togglePillText,
                        isActive && styles.togglePillTextDark,
                      ]}
                      numberOfLines={1}
                    >
                      {mode.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={[styles.detailBox, { borderLeftColor: accent }]}>
              <View style={styles.detailTopRow}>
                <Text style={styles.detailCounter}>{activeMode.badge}</Text>
                <View style={[styles.metricBadge, { borderColor: accent }]}>
                  <Text style={styles.metricBadgeText}>{activeMode.metric}</Text>
                </View>
              </View>
              <Text style={styles.detailText}>{renderInline(activeMode.summary)}</Text>

              <View
                style={[
                  styles.blocksGrid,
                  isCompact && styles.blocksGridCompact,
                ]}
              >
                {activeMode.blocks.map((block) => {
                  const toneBorder =
                    block.tone === "warn"
                      ? StudioColors.coral
                      : block.tone === "accent"
                        ? accent
                        : isDark
                          ? "rgba(255,255,255,0.16)"
                          : "rgba(17,17,17,0.18)";
                  return (
                    <View
                      key={block.title}
                      style={[
                        styles.compareBlock,
                        isCompact && styles.compareBlockCompact,
                        { borderColor: toneBorder },
                      ]}
                    >
                      <Text style={styles.compareBlockTitle}>
                        {renderInline(block.title)}
                      </Text>
                      <Text style={styles.compareBlockValue}>
                        {renderInline(block.value)}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>
          </View>
        );
      })()}

      {diagram.kind === "layered_stack" && (() => {
        const layers = diagram.layers;
        const activeIdx = clampIndex(rawIdx, layers.length);
        const activeLayer = layers[activeIdx];
        if (!activeLayer) return null;

        return (
          <View style={styles.bodyWrap}>
            <View style={styles.layersList}>
              {layers.map((layer, idx) => {
                const isActive = idx === activeIdx;
                const widthPct = Math.max(14, Math.min(100, layer.scalePct));
                return (
                  <Pressable
                    key={layer.label}
                    accessibilityRole="button"
                    accessibilityLabel={`Inspect layer ${layer.label}`}
                    accessibilityState={{ selected: isActive }}
                    onPress={() => selectIndex(idx)}
                    style={({ pressed }) => [
                      styles.layerRow,
                      isActive && {
                        borderColor: accent,
                        backgroundColor: isDark
                          ? "rgba(255,255,255,0.08)"
                          : "rgba(17,17,17,0.05)",
                      },
                      pressed && { opacity: 0.85 },
                    ]}
                  >
                    <View style={styles.layerHeaderRow}>
                      <View style={styles.layerTitleGroup}>
                        <Text style={styles.layerLabel}>
                          {renderInline(layer.label)}
                        </Text>
                        <Text style={styles.layerBadge}>{layer.badge}</Text>
                      </View>
                      <Text style={[styles.layerMetric, isActive && { color: isDark ? accent : StudioColors.ink }]}>
                        {layer.metric}
                      </Text>
                    </View>
                    <View style={styles.scaleTrack}>
                      <View
                        style={[
                          styles.scaleFill,
                          {
                            width: `${widthPct}%`,
                            backgroundColor: isActive
                              ? accent
                              : isDark
                                ? "rgba(255,255,255,0.28)"
                                : "rgba(17,17,17,0.24)",
                          },
                        ]}
                      />
                    </View>
                  </Pressable>
                );
              })}
            </View>

            <View style={[styles.detailBox, { borderLeftColor: accent }]}>
              <View style={styles.detailTopRow}>
                <Text style={styles.detailCounter}>
                  {renderInline(activeLayer.label.toUpperCase())} · {activeLayer.badge}
                </Text>
                <View style={[styles.metricBadge, { borderColor: accent }]}>
                  <Text style={styles.metricBadgeText}>
                    {activeLayer.metric}
                  </Text>
                </View>
              </View>
              <Text style={styles.detailText}>{renderInline(activeLayer.detail)}</Text>
            </View>
          </View>
        );
      })()}

      {diagram.kind === "matrix_grid" && (() => {
        const options = diagram.options;
        const activeIdx = clampIndex(rawIdx, options.length);
        const activeOption = options[activeIdx];
        if (!activeOption) return null;

        return (
          <View style={styles.bodyWrap}>
            <View style={styles.matrixRow}>
              {options.map((opt, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <Pressable
                    key={opt.id}
                    accessibilityRole="button"
                    accessibilityLabel={`Inspect ${opt.title}`}
                    accessibilityState={{ selected: isActive }}
                    onPress={() => selectIndex(idx)}
                    style={({ pressed }) => [
                      styles.matrixChip,
                      isCompact && styles.matrixChipCompact,
                      isActive && {
                        borderColor: accent,
                        backgroundColor: isDark
                          ? "rgba(255,255,255,0.10)"
                          : "rgba(17,17,17,0.06)",
                      },
                      pressed && { opacity: 0.85 },
                    ]}
                  >
                    <Text style={styles.matrixBadge}>{opt.badge}</Text>
                    <Text
                      style={[
                        styles.matrixTitle,
                        isActive && styles.matrixTitleActive,
                      ]}
                    >
                      {renderInline(opt.title)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={[styles.detailBox, { borderLeftColor: accent }]}>
              <View style={styles.detailTopRow}>
                <Text style={styles.detailCounter}>
                  {renderInline(activeOption.title.toUpperCase())} · {activeOption.badge}
                </Text>
              </View>

              <View style={styles.matrixDetails}>
                <View style={styles.matrixDetailItem}>
                  <Text style={styles.matrixFieldLabel}>BEST FOR</Text>
                  <Text style={styles.detailText}>
                    {renderInline(activeOption.bestFor)}
                  </Text>
                </View>
                <View style={styles.matrixDetailItem}>
                  <Text style={styles.matrixFieldLabel}>TRADE-OFF</Text>
                  <Text style={styles.detailText}>
                    {renderInline(activeOption.tradeoff)}
                  </Text>
                </View>
                <View style={styles.matrixHighlightBox}>
                  <Text style={styles.matrixHighlightText}>
                    {renderInline(activeOption.highlight)}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        );
      })()}
    </View>
  );
}

const createStyles = (colors: StudioThemeColors, themeMode: ThemeMode) => {
  const isDark = themeMode === "dark";
  return StyleSheet.create({
    inlineCode: {
      fontFamily: MonoFont,
      fontSize: 12.5,
      fontWeight: "800",
      color: colors.textPrimary,
      backgroundColor: isDark
        ? "rgba(255,255,255,0.10)"
        : "rgba(17,17,17,0.08)",
    },
    inlineBold: {
      fontWeight: "900",
      color: colors.textPrimary,
    },
    card: {
      borderRadius: 16,
      backgroundColor: colors.surfaceElevated,
      borderWidth: 1.5,
      overflow: "hidden",
      ...GlassSurface,
      ...HardShadowSm,
    },
    topAccentStrip: {
      height: 4,
      width: "100%",
    },
    headerRow: {
      paddingHorizontal: 18,
      paddingTop: 16,
      paddingBottom: 12,
    },
    headerCopy: {
      gap: 6,
    },
    kindPill: {
      alignSelf: "flex-start",
      paddingHorizontal: 9,
      paddingVertical: 3,
      borderRadius: 6,
      borderWidth: 1,
      borderColor: StudioColors.ink,
    },
    kindPillText: {
      color: StudioColors.ink,
      fontFamily: MonoFont,
      fontSize: 9.5,
      lineHeight: 12,
      includeFontPadding: false,
      fontWeight: "900",
      letterSpacing: 0.7,
    },
    title: {
      color: colors.textPrimary,
      fontFamily: DisplayFont,
      fontSize: 18,
      lineHeight: 23,
      fontWeight: "800",
    },
    subtitle: {
      color: colors.textSecondary,
      fontSize: 13,
      lineHeight: 19,
      fontWeight: "500",
    },
    bodyWrap: {
      paddingHorizontal: 18,
      paddingBottom: 18,
      gap: 14,
    },
    pipelineRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      alignItems: "center",
      gap: 8,
    },
    pipelineRowCompact: {
      flexDirection: "column",
      alignItems: "stretch",
    },
    stepNode: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      paddingHorizontal: 11,
      paddingVertical: 9,
      borderRadius: 11,
      borderWidth: 1.5,
      borderColor: colors.borderSubtle,
      backgroundColor: colors.surface,
      minWidth: 126,
      flexShrink: 1,
      ...Platform.select({ web: { cursor: "pointer", userSelect: "none" } as any, default: {} }),
    },
    stepNodeCompact: {
      width: "100%",
    },
    stepNodePast: {
      opacity: 0.9,
    },
    stepIndexDot: {
      width: 24,
      height: 24,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
    },
    stepIndexNum: {
      color: colors.textPrimary,
      fontFamily: MonoFont,
      fontSize: 11,
      fontWeight: "900",
    },
    stepIndexNumDark: {
      color: StudioColors.ink,
    },
    stepNodeTextWrap: {
      flexShrink: 1,
      gap: 1,
    },
    stepNodeBadge: {
      color: colors.textMuted,
      fontFamily: MonoFont,
      fontSize: 9,
      fontWeight: "800",
      letterSpacing: 0.5,
    },
    stepNodeLabel: {
      color: colors.textSecondary,
      fontSize: 12.5,
      lineHeight: 16,
      fontWeight: "700",
    },
    stepNodeLabelActive: {
      color: colors.textPrimary,
      fontWeight: "900",
    },
    arrowGlyph: {
      color: colors.textMuted,
      fontFamily: MonoFont,
      fontSize: 14,
      fontWeight: "900",
    },
    arrowGlyphCompact: {
      alignSelf: "center",
      fontSize: 13,
    },
    detailBox: {
      padding: 14,
      borderRadius: 12,
      borderLeftWidth: 3.5,
      borderWidth: 1,
      borderColor: colors.borderSubtle,
      backgroundColor: colors.surface,
      gap: 10,
    },
    detailTopRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      flexWrap: "wrap",
      gap: 8,
    },
    detailCounter: {
      color: colors.textMuted,
      fontFamily: MonoFont,
      fontSize: 10.5,
      fontWeight: "900",
      letterSpacing: 0.6,
    },
    metricBadge: {
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 999,
      borderWidth: 1,
      backgroundColor: isDark ? "rgba(255,255,255,0.06)" : "rgba(17,17,17,0.05)",
    },
    metricBadgeText: {
      color: colors.textPrimary,
      fontFamily: MonoFont,
      fontSize: 10.5,
      fontWeight: "800",
    },
    detailText: {
      color: colors.textPrimary,
      fontSize: 13.5,
      lineHeight: 20,
      fontWeight: "500",
    },
    stepNavRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "flex-end",
      gap: 8,
      marginTop: 2,
    },
    navChip: {
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: 8,
      borderWidth: 1.5,
      borderColor: colors.borderSubtle,
      backgroundColor: colors.surfaceElevated,
      ...Platform.select({ web: { cursor: "pointer", userSelect: "none" } as any, default: {} }),
    },
    navChipDisabled: {
      opacity: 0.4,
    },
    navChipText: {
      color: colors.textPrimary,
      fontFamily: MonoFont,
      fontSize: 11,
      fontWeight: "800",
    },
    navChipTextDark: {
      color: StudioColors.ink,
    },
    toggleRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
    },
    togglePill: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 999,
      borderWidth: 1.5,
      borderColor: colors.borderSubtle,
      backgroundColor: colors.surface,
      ...Platform.select({ web: { cursor: "pointer", userSelect: "none" } as any, default: {} }),
    },
    togglePillText: {
      color: colors.textSecondary,
      fontFamily: MonoFont,
      fontSize: 11.5,
      fontWeight: "800",
    },
    togglePillTextDark: {
      color: StudioColors.ink,
      fontWeight: "900",
    },
    blocksGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 10,
      marginTop: 2,
    },
    blocksGridCompact: {
      flexDirection: "column",
    },
    compareBlock: {
      flex: 1,
      minWidth: 155,
      padding: 11,
      borderRadius: 10,
      borderWidth: 1.5,
      backgroundColor: colors.surfaceElevated,
      gap: 4,
    },
    compareBlockCompact: {
      flex: 0,
      width: "100%",
    },
    compareBlockTitle: {
      color: colors.textMuted,
      fontFamily: MonoFont,
      fontSize: 10,
      fontWeight: "800",
      letterSpacing: 0.4,
    },
    compareBlockValue: {
      color: colors.textPrimary,
      fontSize: 12.5,
      lineHeight: 18,
      fontWeight: "700",
    },
    layersList: {
      gap: 8,
    },
    layerRow: {
      padding: 11,
      borderRadius: 11,
      borderWidth: 1.5,
      borderColor: colors.borderSubtle,
      backgroundColor: colors.surface,
      gap: 7,
      ...Platform.select({ web: { cursor: "pointer", userSelect: "none" } as any, default: {} }),
    },
    layerHeaderRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 8,
      flexWrap: "wrap",
    },
    layerTitleGroup: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      flexWrap: "wrap",
      flexShrink: 1,
    },
    layerLabel: {
      color: colors.textPrimary,
      fontSize: 13,
      fontWeight: "800",
    },
    layerBadge: {
      color: colors.textMuted,
      fontFamily: MonoFont,
      fontSize: 9.5,
      fontWeight: "800",
    },
    layerMetric: {
      color: colors.textSecondary,
      fontFamily: MonoFont,
      fontSize: 11,
      fontWeight: "900",
    },
    scaleTrack: {
      height: 7,
      width: "100%",
      borderRadius: 999,
      backgroundColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(17,17,17,0.08)",
      overflow: "hidden",
    },
    scaleFill: {
      height: "100%",
      borderRadius: 999,
    },
    matrixRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
    },
    matrixChip: {
      flexGrow: 1,
      flexBasis: "45%",
      minWidth: 140,
      padding: 11,
      borderRadius: 11,
      borderWidth: 1.5,
      borderColor: colors.borderSubtle,
      backgroundColor: colors.surface,
      gap: 3,
      ...Platform.select({ web: { cursor: "pointer", userSelect: "none" } as any, default: {} }),
    },
    matrixChipCompact: {
      minWidth: "100%",
      flexBasis: "100%",
    },
    matrixBadge: {
      color: colors.textMuted,
      fontFamily: MonoFont,
      fontSize: 9.5,
      fontWeight: "800",
      letterSpacing: 0.5,
    },
    matrixTitle: {
      color: colors.textSecondary,
      fontSize: 13.5,
      fontWeight: "800",
    },
    matrixTitleActive: {
      color: colors.textPrimary,
      fontWeight: "900",
    },
    matrixDetails: {
      gap: 9,
    },
    matrixDetailItem: {
      gap: 2,
    },
    matrixFieldLabel: {
      color: colors.textMuted,
      fontFamily: MonoFont,
      fontSize: 9.5,
      fontWeight: "900",
      letterSpacing: 0.6,
    },
    matrixHighlightBox: {
      padding: 10,
      borderRadius: 9,
      backgroundColor: isDark ? "rgba(255,255,255,0.06)" : "rgba(17,17,17,0.05)",
    },
    matrixHighlightText: {
      color: colors.textPrimary,
      fontSize: 12.5,
      lineHeight: 18,
      fontWeight: "700",
    },
  });
};
