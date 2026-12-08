import { router } from "expo-router";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { getCurriculumLessonSortKey } from "../constants/certificates";
import {
  GlassSurface,
  HardShadowSm,
  MonoFont,
  StudioColors,
  StudioThemeColors,
} from "../constants/theme";
import { useThemedStyles } from "../constants/themeContext";
import {
  isLessonLockedForUser,
  type Lesson,
  type ViewMode,
} from "../types/lesson";
import {
  getArcadeRecordsState,
  subscribeArcadeRecords,
} from "../utils/arcadeRecords";
import { buildDailyNextStepPlan } from "../utils/dailyNextStep";
import type { LoftHighlightZone } from "../utils/loftGeometry";
import { computeLoftMilestoneTrophies } from "../utils/loftMilestones";
import { readCompletedMiniBuilds } from "../utils/miniBuilds";
import {
  buildStudioCompassSlices,
  type CompassSliceItem,
  resolveNextTrackLesson,
} from "../utils/radialCompass";
import { playKeyClick } from "../utils/soundEffects";
import {
  buildDueReviewQueue,
  getReviewRetentionSummary,
  type ReviewScheduleEntry,
} from "../utils/spacedRepetition";
import {
  getOnboardingState,
  hydrateOnboardingState,
  shouldShowWelcomeCard,
  subscribeOnboarding,
  type UserOnboardingState,
} from "../utils/userOnboarding";
import HomeLoftStage from "./HomeLoftStage";
import HomeRadialCompass from "./HomeRadialCompass";
import HomeWisdomFlapBoard from "./HomeWisdomFlapBoard";
import RoadmapDailyQuestCard from "./RoadmapDailyQuestCard";
import RoadmapReviewCard from "./RoadmapReviewCard";
import RoadmapWelcomeCard from "./RoadmapWelcomeCard";
import { StudioIcon, Text } from "./StudioIcon";

interface HomeMenuScreenProps {
  lessons: Lesson[];
  completedLessons: Record<string, boolean>;
  peekedSolutions?: Record<string, boolean>;
  reviewSchedule?: Record<string, ReviewScheduleEntry>;
  solvedIncidents?: Record<string, boolean>;
  isPremium: boolean;
  activeTrack: string;
  totalXp: number;
  streakCount: number;
  streakShields?: number;
  lastActiveDate?: string | null;
  totalSolvedCount: number;
  resumeLesson?: Lesson | null;
  onSelectTrack: (track: string) => void;
  onSelectLesson: (lesson: Lesson) => void;
  onNavigateMode: (mode: ViewMode) => void;
  onClaimDailyQuestBonus?: () => void;
  recentVictoryLessonId?: string | null;
  onConsumeVictory?: () => void;
  enableDevTools?: boolean;
}

export default function HomeMenuScreen({
  lessons,
  completedLessons,
  peekedSolutions = {},
  reviewSchedule = {},
  solvedIncidents = {},
  isPremium,
  activeTrack,
  totalXp,
  streakCount,
  streakShields = 1,
  totalSolvedCount,
  resumeLesson = null,
  onSelectTrack,
  onSelectLesson,
  onNavigateMode,
  onClaimDailyQuestBonus,
  recentVictoryLessonId = null,
  onConsumeVictory,
  enableDevTools = false,
}: HomeMenuScreenProps) {
  const styles = useThemedStyles(createStyles);
  const { width: windowWidth } = useWindowDimensions();
  const isPhone = windowWidth > 0 && windowWidth < 560;

  const [heroMode, setHeroMode] = useState<"compass" | "loft">("compass");
  const [activeZone, setActiveZone] = useState<LoftHighlightZone>(null);
  const [onboardingState, setOnboardingState] = useState<UserOnboardingState>(
    () => getOnboardingState(),
  );
  const [arcadeRecords, setArcadeRecords] = useState(() =>
    getArcadeRecordsState(),
  );

  useEffect(() => {
    void hydrateOnboardingState();
    const unsubOnboarding = subscribeOnboarding(setOnboardingState);
    const unsubArcade = subscribeArcadeRecords(setArcadeRecords);
    return () => {
      unsubOnboarding();
      unsubArcade();
    };
  }, []);

  const solvedBugCount = useMemo(
    () => Object.values(solvedIncidents || {}).filter(Boolean).length,
    [solvedIncidents],
  );

  const completedMiniBuildsCount = useMemo(
    () => Object.values(readCompletedMiniBuilds()).filter(Boolean).length,
    [],
  );

  const loftMilestones = useMemo(
    () =>
      computeLoftMilestoneTrophies({
        lessons,
        completedLessons,
        streakCount,
        blitzBestHits: arcadeRecords.blitzBestHits,
        solvedBugCount,
        completedMiniBuildsCount,
      }),
    [
      arcadeRecords.blitzBestHits,
      completedLessons,
      completedMiniBuildsCount,
      lessons,
      solvedBugCount,
      streakCount,
    ],
  );

  const dueReviewItems = useMemo(
    () =>
      buildDueReviewQueue({
        lessons,
        completedLessons,
        peekedSolutions,
        reviewSchedule,
        isPremium,
      }),
    [completedLessons, isPremium, lessons, peekedSolutions, reviewSchedule],
  );

  const reviewSummary = useMemo(
    () =>
      getReviewRetentionSummary({
        lessons,
        completedLessons,
        peekedSolutions,
        reviewSchedule,
        isPremium,
      }),
    [completedLessons, isPremium, lessons, peekedSolutions, reviewSchedule],
  );

  const nextStepPlan = useMemo(
    () =>
      buildDailyNextStepPlan({
        lessons,
        completedLessons,
        activeTrack,
        isPremium,
        resumeLesson,
        totalXp,
        totalSolvedCount,
        dueReviewCount: dueReviewItems.length,
      }),
    [
      activeTrack,
      completedLessons,
      dueReviewItems.length,
      isPremium,
      lessons,
      resumeLesson,
      totalSolvedCount,
      totalXp,
    ],
  );
  const heroLesson = nextStepPlan.targetLesson;

  const compassSlices = useMemo(
    () =>
      buildStudioCompassSlices({
        lessons,
        completedLessons,
        isPremium,
        blitzBestHits: arcadeRecords.blitzBestHits,
        solvedBugCount,
      }),
    [
      arcadeRecords.blitzBestHits,
      completedLessons,
      isPremium,
      lessons,
      solvedBugCount,
    ],
  );

  const handleLaunchSlice = useCallback(
    (slice: CompassSliceItem) => {
      if (slice.kind === "mode" && slice.targetMode) {
        onNavigateMode(slice.targetMode);
        return;
      }
      if (slice.kind === "track" && slice.trackKey) {
        onSelectTrack(slice.trackKey);
        const nextLesson = resolveNextTrackLesson(
          slice.trackKey,
          lessons,
          completedLessons,
          isPremium,
        );
        if (nextLesson) {
          onSelectLesson(nextLesson);
          return;
        }
        onNavigateMode("roadmap");
      }
    },
    [
      completedLessons,
      isPremium,
      lessons,
      onNavigateMode,
      onSelectLesson,
      onSelectTrack,
    ],
  );

  const handleLaunchIdleCta = useCallback(() => {
    if (heroLesson) {
      onSelectLesson(heroLesson);
      return;
    }
    onNavigateMode("studio");
  }, [heroLesson, onNavigateMode, onSelectLesson]);

  const displayName = onboardingState.displayName.trim();

  if (heroMode === "compass") {
    return (
      <View style={styles.compassFullBleed}>
        <HomeRadialCompass
          slices={compassSlices}
          displayName={displayName}
          totalSolvedCount={totalSolvedCount}
          totalLessons={lessons.length || 150}
          streakCount={streakCount}
          streakShields={streakShields}
          totalXp={totalXp}
          idleCtaLabel={nextStepPlan.ctaLabel}
          onLaunchIdleCta={handleLaunchIdleCta}
          onLaunchSlice={handleLaunchSlice}
          onOpenSkillMap={() => onNavigateMode("roadmap")}
          onOpenDevLoft={() => setHeroMode("loft")}
        />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.scrollContent,
        isPhone && styles.scrollContentPhone,
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.container}>
        <View style={styles.loftShell}>
          <View style={styles.loftTopBar}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Switch back to 7-Slice Studio Compass"
              style={({ pressed }) => [
                styles.backToCompassBtn,
                pressed && { opacity: 0.85 },
              ]}
              onPress={() => {
                playKeyClick();
                setHeroMode("compass");
              }}
            >
              <Text style={styles.backToCompassText}>
                ← 7-SLICE STUDIO COMPASS
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open Skill Map Roadmap"
              style={({ pressed }) => [
                styles.loftSkillMapBtn,
                pressed && { opacity: 0.85 },
              ]}
              onPress={() => {
                playKeyClick();
                onNavigateMode("roadmap");
              }}
            >
              <Text style={styles.loftSkillMapText}>SKILL MAP ↗</Text>
            </Pressable>
          </View>

          <HomeLoftStage
            activeZone={activeZone}
            streakCount={streakCount}
            totalXp={totalXp}
            compact={isPhone}
            milestones={loftMilestones}
            recentVictoryLessonId={recentVictoryLessonId}
            onConsumeVictory={onConsumeVictory}
            enableDevTools={enableDevTools}
          />
        </View>

        {/* Dev Loft Lounge Utilities (Welcome Setup, Daily Quest, Review Queue, Daily Wisdom Quotes) */}
        <View style={styles.utilitiesStack}>
          {shouldShowWelcomeCard(onboardingState, totalSolvedCount, totalXp) ? (
            <RoadmapWelcomeCard
              initialGoalTrack={activeTrack}
              onCompleteWelcome={({ goalTrack }) => {
                onSelectTrack(goalTrack);
                const goalLessons = lessons
                  .filter((l) => l.track === goalTrack)
                  .sort(
                    (a, b) =>
                      getCurriculumLessonSortKey(goalTrack, a) -
                      getCurriculumLessonSortKey(goalTrack, b),
                  );
                const firstStarter = goalLessons.find(
                  (l) => !isLessonLockedForUser(l, isPremium),
                );
                if (firstStarter) {
                  onSelectLesson(firstStarter);
                }
              }}
            />
          ) : null}

          <RoadmapDailyQuestCard
            defaultCollapsed
            onStartLessonStep={
              heroLesson ? () => onSelectLesson(heroLesson) : undefined
            }
            onStartArenaStep={(mode) => onNavigateMode(mode)}
            onClaimBonus={onClaimDailyQuestBonus}
          />

          <RoadmapReviewCard
            dueItems={dueReviewItems}
            summary={reviewSummary}
            onStartReview={(lesson) => onSelectLesson(lesson)}
            onFilterDue={() => onNavigateMode("roadmap")}
          />

          <View
            onPointerEnter={
              Platform.OS === "web" ? () => setActiveZone("cat") : undefined
            }
            onPointerLeave={
              Platform.OS === "web" ? () => setActiveZone(null) : undefined
            }
          >
            <HomeWisdomFlapBoard />
          </View>

          <View style={styles.footerRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open Curriculum Showcase"
              style={styles.showcaseLinkBtn}
              onPress={() => {
                playKeyClick();
                router.push("/explore");
              }}
            >
              <StudioIcon name="nav_showcase" size={14} />
              <Text style={styles.showcaseLinkText}>CURRICULUM SHOWCASE →</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const createStyles = (colors: StudioThemeColors) =>
  StyleSheet.create({
    compassFullBleed: {
      flex: 1,
      width: "100%",
      height: "100%",
      backgroundColor: "#08090D",
      overflow: "hidden",
    },
    scroll: {
      flex: 1,
    },
    scrollContent: {
      paddingHorizontal: 18,
      paddingTop: 14,
      paddingBottom: 46,
      alignItems: "center",
    },
    scrollContentPhone: {
      paddingHorizontal: 10,
      paddingTop: 10,
    },
    container: {
      width: "100%",
      maxWidth: 1260,
      gap: 14,
    },
    utilitiesStack: {
      width: "100%",
      maxWidth: 1180,
      alignSelf: "center",
      gap: 14,
    },
    loftShell: {
      width: "100%",
      maxWidth: 1180,
      alignSelf: "center",
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.borderSubtle,
      borderRadius: 18,
      padding: 14,
      gap: 12,
      ...GlassSurface,
    },
    loftTopBar: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
      flexWrap: "wrap",
    },
    backToCompassBtn: {
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: 999,
      backgroundColor: StudioColors.lime,
      borderWidth: 1.5,
      borderColor: StudioColors.ink,
      ...HardShadowSm,
      ...Platform.select({ web: { cursor: "pointer", userSelect: "none" } }),
    },
    backToCompassText: {
      color: StudioColors.ink,
      fontFamily: MonoFont,
      fontSize: 10,
      lineHeight: 12,
      includeFontPadding: false,
      fontWeight: "900",
      letterSpacing: 0.45,
    },
    loftSkillMapBtn: {
      paddingHorizontal: 11,
      paddingVertical: 7,
      borderRadius: 999,
      backgroundColor: colors.surfaceElevated,
      borderWidth: 1.5,
      borderColor: colors.border,
      ...Platform.select({ web: { cursor: "pointer", userSelect: "none" } }),
    },
    loftSkillMapText: {
      color: colors.textPrimary,
      fontFamily: MonoFont,
      fontSize: 10,
      lineHeight: 12,
      includeFontPadding: false,
      fontWeight: "900",
      letterSpacing: 0.45,
    },
    footerRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
      paddingTop: 4,
      paddingHorizontal: 4,
    },
    showcaseLinkBtn: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      backgroundColor: colors.surface,
      borderWidth: 1.5,
      borderColor: colors.border,
      borderRadius: 8,
      paddingHorizontal: 10,
      paddingVertical: 6,
      ...HardShadowSm,
      ...Platform.select({ web: { cursor: "pointer", userSelect: "none" } }),
    },
    showcaseLinkText: {
      color: colors.textPrimary,
      fontSize: 9.5,
      lineHeight: 12,
      includeFontPadding: false,
      fontWeight: "900",
      fontFamily: MonoFont,
      letterSpacing: 0.4,
    },
  });
