import React, { useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { StudioIcon, Text } from "./StudioIcon";
import {
  GlassModalSurface,
  HardShadowHero,
  HardShadowSm,
  MonoFont,
  StudioColors,
  StudioThemeColors,
} from "../constants/theme";
import { useThemedStyles } from "../constants/themeContext";
import { playKeyClick } from "../utils/soundEffects";

export type PaywallPlanId = "monthly" | "annual" | "lifetime";

export interface PaywallTriggerContext {
  source: "lesson" | "solution" | "arena" | "header";
  lessonId?: string;
  lessonTitle?: string;
  track?: string;
}

interface PaywallModalProps {
  onClose: () => void;
  onUpgrade: (plan: PaywallPlanId) => void;
  loading: boolean;
  totalModules?: number;
  algoModulesCount?: number;
  sysDesignModulesCount?: number;
  sqlModulesCount?: number;
  apiModulesCount?: number;
  xpPoints?: number;
  completedCount?: number;
  streakCount?: number;
  hasSession?: boolean;
  triggerContext?: PaywallTriggerContext;
  freePreviewLessonTitle?: string;
  onTryFreePreview?: () => void;
  errorMessage?: string | null;
}

const PLANS: {
  id: PaywallPlanId;
  label: string;
  price: string;
  period: string;
  subline: string;
  badge?: string;
  ctaLabel: string;
}[] = [
  {
    id: "monthly",
    label: "MONTHLY",
    price: "$3.99",
    period: "/mo",
    subline: "Early-bird · Cancel anytime",
    ctaLabel: "UNLOCK MONTHLY PRO ($3.99/MO)",
  },
  {
    id: "annual",
    label: "ANNUAL",
    price: "$2.00",
    period: "/mo",
    subline: "$24 billed yearly · 7-day free trial",
    badge: "SAVE 50%",
    ctaLabel: "START 7-DAY FREE TRIAL",
  },
  {
    id: "lifetime",
    label: "LIFETIME",
    price: "$39",
    period: "once",
    subline: "Pay once · Lock in early-bird access",
    badge: "FOUNDER PASS",
    ctaLabel: "UNLOCK LIFETIME PRO ($39)",
  },
];

export default function PaywallModal({
  onClose,
  onUpgrade,
  loading,
  totalModules = 200,
  algoModulesCount = 45,
  sysDesignModulesCount = 45,
  sqlModulesCount = 30,
  apiModulesCount = 30,
  hasSession = false,
  triggerContext,
  freePreviewLessonTitle,
  onTryFreePreview,
  errorMessage,
}: PaywallModalProps) {
  const styles = useThemedStyles(createStyles);
  const [selectedPlan, setSelectedPlan] = useState<PaywallPlanId>("annual");
  const activePlan = PLANS.find((p) => p.id === selectedPlan) || PLANS[1];
  const backendSqlTotal = sqlModulesCount + apiModulesCount;

  const proFeatures = [
    {
      icon: "01",
      title: `Algorithms & DS (${algoModulesCount} Modules)`,
      desc: "Two Pointers, Trees, Graphs, Heaps, DP & 8 Visual Algo Lab engines",
    },
    {
      icon: "02",
      title: `System Design (${sysDesignModulesCount} Modules)`,
      desc: "Load balancers, Redis caching, rate limiters, sharding & queues",
    },
    {
      icon: "03",
      title: `SQLite & Backend APIs (${backendSqlTotal} Modules)`,
      desc: "Live SQLite JOINs/CTEs/Windows + HTTP inspector, JWT auth & OWASP",
    },
    {
      icon: "04",
      title: `Pro Arcade, Solutions & Diplomas`,
      desc: "25 Bug Hunts, Refactor Golf, 25-min Mock Interviews & verified diplomas",
    },
  ];

  const triggerPillText = (() => {
    if (!triggerContext?.lessonTitle) return null;
    if (triggerContext.source === "solution") {
      return `💡 UNLOCK SOLUTION: ${triggerContext.lessonTitle}`;
    }
    if (triggerContext.source === "arena") {
      return `⚔️ UNLOCK ARENA: ${triggerContext.lessonTitle}`;
    }
    return `🔒 UNLOCK LAB: ${triggerContext.lessonTitle}`;
  })();

  const ctaPrefix = hasSession ? "" : "SIGN IN & ";

  return (
    <View style={styles.card}>
      <View style={styles.topAccentBar} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Close unlock pro dialog"
        onPress={() => {
          playKeyClick();
          onClose();
        }}
        style={({ pressed }) => [
          styles.topCloseBtn,
          pressed && { transform: [{ translateY: 1 }] },
        ]}
      >
        <Text style={styles.topCloseBtnText}>✕</Text>
      </Pressable>

      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <View style={styles.badge}>
          <Text style={styles.badgeText}>EDITION // DEVY PRO</Text>
        </View>

        {triggerPillText && (
          <View style={styles.triggerPill}>
            <Text style={styles.triggerPillText} numberOfLines={1}>
              {triggerPillText}
            </Text>
          </View>
        )}

        <Text style={styles.title}>Full Engineering Edition</Text>
        <Text style={styles.subtitle}>
          Unlock all {totalModules} interactive modules across 5 tracks, live
          SQLite &amp; HTTP workbenches, and Pro Arcade arenas.
        </Text>

        <View style={styles.featuresList}>
          {proFeatures.map((feat, idx) => (
            <View key={idx} style={styles.featureRow}>
              <View style={styles.featureIconBox}>
                <Text style={styles.featureIcon}>{feat.icon}</Text>
              </View>
              <View style={styles.featureTextGroup}>
                <Text style={styles.featureTitle}>{feat.title}</Text>
                <Text style={styles.featureDesc}>{feat.desc}</Text>
              </View>
            </View>
          ))}
        </View>

        <Text style={styles.choosePlanHeader}>SELECT YOUR PASS</Text>
        <View style={styles.planGrid}>
          {PLANS.map((plan) => {
            const isSelected = plan.id === selectedPlan;
            return (
              <Pressable
                key={plan.id}
                style={({ pressed }) => [
                  styles.planCard,
                  isSelected && styles.planCardSelected,
                  pressed && { transform: [{ translateY: 1 }] },
                ]}
                onPress={() => {
                  playKeyClick();
                  setSelectedPlan(plan.id);
                }}
              >
                {plan.badge && (
                  <View
                    style={[
                      styles.planTag,
                      plan.id === "annual"
                        ? { backgroundColor: StudioColors.lime }
                        : { backgroundColor: StudioColors.violet },
                    ]}
                  >
                    <Text style={styles.planTagText}>{plan.badge}</Text>
                  </View>
                )}
                <Text
                  style={[
                    styles.planCardLabel,
                    isSelected && styles.planCardLabelSelected,
                  ]}
                >
                  {plan.label}
                </Text>
                <View style={styles.planPriceRow}>
                  <Text
                    style={[
                      styles.planPrice,
                      isSelected && styles.planPriceSelected,
                    ]}
                  >
                    {plan.price}
                  </Text>
                  <Text
                    style={[
                      styles.planPeriod,
                      isSelected && styles.planPeriodSelected,
                    ]}
                  >
                    {plan.period}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.planSubline,
                    isSelected && styles.planSublineSelected,
                  ]}
                >
                  {plan.subline}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.upgradeBtn,
            pressed && { opacity: 0.9, transform: [{ translateY: 1 }] },
          ]}
          onPress={() => {
            playKeyClick();
            onUpgrade(selectedPlan);
          }}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={StudioColors.ink} />
          ) : (
            <Text style={styles.upgradeBtnText}>
              {ctaPrefix}
              {activePlan.ctaLabel} →
            </Text>
          )}
        </Pressable>

        {errorMessage ? (
          <View testID="paywall-checkout-error" style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>⚠ {errorMessage}</Text>
          </View>
        ) : null}

        <Text style={styles.trustMicroCopy}>
          🔒 Secure checkout via Polar · Instant Pro unlock · VAT invoices
          &amp; cancel anytime
        </Text>

        {onTryFreePreview && freePreviewLessonTitle && (
          <Pressable
            style={({ pressed }) => [
              styles.previewBtn,
              pressed && { opacity: 0.85, transform: [{ translateY: 1 }] },
            ]}
            onPress={() => {
              playKeyClick();
              onTryFreePreview();
            }}
          >
            <StudioIcon name="free_preview" size={19} />
            <Text style={styles.previewBtnText} numberOfLines={1}>
              Try Free Preview First: {freePreviewLessonTitle} →
            </Text>
          </Pressable>
        )}

        <Pressable
          style={({ pressed }) => [
            styles.closeBtn,
            pressed && { opacity: 0.7 },
          ]}
          onPress={onClose}
        >
          <Text style={styles.closeBtnText}>Continue with Free Chapters</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const createStyles = (StudioColors: StudioThemeColors) =>
  StyleSheet.create({
  card: {
    backgroundColor: StudioColors.surface,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: StudioColors.borderSubtle,
    width: 470,
    maxWidth: "94%",
    maxHeight: "90%",
    overflow: "hidden",
    position: "relative",
    ...GlassModalSurface,
  },
  topAccentBar: {
    height: 4,
    width: "100%",
    backgroundColor: StudioColors.yellow,
  },
  topCloseBtn: {
    position: "absolute",
    top: 16,
    right: 14,
    zIndex: 20,
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: StudioColors.surfaceElevated,
    borderWidth: 1.5,
    borderColor: StudioColors.border,
    alignItems: "center",
    justifyContent: "center",
    ...HardShadowSm,
    ...Platform.select({
      web: { cursor: "pointer", userSelect: "none" },
    }),
  },
  topCloseBtnText: {
    color: StudioColors.textPrimary,
    fontSize: 15,
    fontWeight: "900",
    lineHeight: 18,
  },
  scrollArea: {
    width: "100%",
  },
  scrollContent: {
    padding: 22,
    paddingTop: 16,
    alignItems: "center",
  },
  badge: {
    backgroundColor: StudioColors.pink,
    borderWidth: 1.5,
    borderColor: StudioColors.ink,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    marginBottom: 10,
  },
  badgeText: {
    color: StudioColors.ink,
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.1,
    fontFamily: MonoFont,
  },
  triggerPill: {
    backgroundColor: StudioColors.yellow,
    borderWidth: 1.5,
    borderColor: StudioColors.ink,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 7,
    marginBottom: 10,
    maxWidth: "100%",
  },
  triggerPillText: {
    color: StudioColors.ink,
    fontSize: 10,
    fontWeight: "900",
    fontFamily: MonoFont,
    letterSpacing: 0.4,
  },
  title: {
    color: StudioColors.textPrimary,
    fontSize: 25,
    fontWeight: "900",
    textAlign: "center",
    letterSpacing: -0.6,
    marginBottom: 6,
  },
  subtitle: {
    color: StudioColors.textSecondary,
    fontSize: 12.5,
    fontWeight: "600",
    textAlign: "center",
    lineHeight: 18,
    marginBottom: 14,
  },
  featuresList: {
    alignSelf: "stretch",
    marginBottom: 14,
    gap: 8,
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    backgroundColor: StudioColors.bg,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: StudioColors.border,
  },
  featureIconBox: {
    width: 28,
    height: 28,
    borderRadius: 7,
    backgroundColor: StudioColors.yellow,
    borderWidth: 1.5,
    borderColor: StudioColors.ink,
    justifyContent: "center",
    alignItems: "center",
  },
  featureIcon: {
    color: StudioColors.ink,
    fontSize: 10,
    fontWeight: "900",
    fontFamily: MonoFont,
  },
  featureTextGroup: {
    flex: 1,
    gap: 2,
  },
  featureTitle: {
    color: StudioColors.textPrimary,
    fontSize: 12.5,
    fontWeight: "800",
  },
  featureDesc: {
    color: StudioColors.textSecondary,
    fontSize: 11,
    fontWeight: "600",
    lineHeight: 15,
  },
  choosePlanHeader: {
    alignSelf: "flex-start",
    color: StudioColors.textMuted,
    fontSize: 10,
    fontWeight: "900",
    fontFamily: MonoFont,
    letterSpacing: 1,
    marginBottom: 8,
  },
  planGrid: {
    flexDirection: "row",
    alignSelf: "stretch",
    gap: 8,
    marginBottom: 14,
  },
  planCard: {
    flex: 1,
    backgroundColor: StudioColors.bg,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: StudioColors.borderSubtle,
    padding: 10,
    paddingTop: 14,
    position: "relative",
    alignItems: "flex-start",
    ...Platform.select({
      web: { cursor: "pointer", userSelect: "none" },
    }),
  },
  planCardSelected: {
    backgroundColor: StudioColors.yellow,
    borderColor: StudioColors.ink,
    ...HardShadowSm,
  },
  planTag: {
    position: "absolute",
    top: -9,
    right: 6,
    borderWidth: 1.5,
    borderColor: StudioColors.ink,
    borderRadius: 5,
    paddingHorizontal: 5,
    paddingVertical: 1.5,
  },
  planTagText: {
    color: StudioColors.ink,
    fontSize: 8.5,
    fontWeight: "900",
    fontFamily: MonoFont,
    letterSpacing: 0.4,
  },
  planCardLabel: {
    color: StudioColors.textMuted,
    fontSize: 9.5,
    fontWeight: "900",
    fontFamily: MonoFont,
    letterSpacing: 0.7,
    marginBottom: 4,
  },
  planCardLabelSelected: {
    color: StudioColors.ink,
  },
  planPriceRow: {
    flexDirection: "row",
    alignItems: "baseline",
    marginBottom: 3,
  },
  planPrice: {
    color: StudioColors.textPrimary,
    fontSize: 18,
    fontWeight: "900",
    fontFamily: MonoFont,
  },
  planPriceSelected: {
    color: StudioColors.ink,
  },
  planPeriod: {
    color: StudioColors.textSecondary,
    fontSize: 10,
    fontWeight: "800",
    marginLeft: 2,
  },
  planPeriodSelected: {
    color: StudioColors.ink,
  },
  planSubline: {
    color: StudioColors.textMuted,
    fontSize: 9.5,
    fontWeight: "700",
    lineHeight: 13,
  },
  planSublineSelected: {
    color: StudioColors.ink,
  },
  upgradeBtn: {
    backgroundColor: StudioColors.lime,
    width: "100%",
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 2.5,
    borderColor: StudioColors.ink,
    alignItems: "center",
    ...HardShadowHero,
    ...Platform.select({
      web: { cursor: "pointer", userSelect: "none" },
    }),
  },
  upgradeBtnText: {
    color: StudioColors.ink,
    fontWeight: "900",
    fontSize: 12.5,
    letterSpacing: 0.7,
    fontFamily: MonoFont,
    textAlign: "center",
  },
  trustMicroCopy: {
    color: StudioColors.textMuted,
    fontSize: 10.5,
    fontWeight: "700",
    textAlign: "center",
    marginTop: 8,
  },
  errorBanner: {
    marginTop: 10,
    alignSelf: "stretch",
    backgroundColor: "rgba(251, 113, 133, 0.14)",
    borderWidth: 1.5,
    borderColor: StudioColors.coral,
    borderRadius: 9,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  errorBannerText: {
    color: StudioColors.coral,
    fontSize: 11,
    lineHeight: 16,
    fontWeight: "800",
    textAlign: "center",
  },
  previewBtn: {
    marginTop: 10,
    alignSelf: "stretch",
    backgroundColor: StudioColors.mint,
    borderWidth: 1.5,
    borderColor: StudioColors.ink,
    borderRadius: 8,
    paddingVertical: 9,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    ...Platform.select({
      web: { cursor: "pointer", userSelect: "none" },
    }),
  },
  previewBtnText: {
    color: StudioColors.ink,
    fontSize: 11,
    fontWeight: "900",
    fontFamily: MonoFont,
    flexShrink: 1,
  },
  closeBtn: {
    marginTop: 10,
    padding: 6,
    ...Platform.select({
      web: { cursor: "pointer", userSelect: "none" },
    }),
  },
  closeBtnText: {
    color: StudioColors.textSecondary,
    fontSize: 12,
    fontWeight: "800",
  },
});
