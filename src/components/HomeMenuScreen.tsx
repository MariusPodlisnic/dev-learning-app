import React, { useCallback, useEffect, useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import type { Lesson, ViewMode } from "../types/lesson";
import {
  getArcadeRecordsState,
  subscribeArcadeRecords,
} from "../utils/arcadeRecords";
import { buildDailyNextStepPlan } from "../utils/dailyNextStep";
import {
  buildStudioCompassSlices,
  type CompassSliceItem,
  resolveNextTrackLesson,
} from "../utils/radialCompass";
import HomeRadialCompass from "./HomeRadialCompass";

interface HomeMenuScreenProps {
  lessons: Lesson[];
  completedLessons: Record<string, boolean>;
  solvedIncidents?: Record<string, boolean>;
  isPremium: boolean;
  activeTrack: string;
  totalXp: number;
  totalSolvedCount: number;
  resumeLesson?: Lesson | null;
  onSelectTrack: (track: string) => void;
  onSelectLesson: (lesson: Lesson) => void;
  onNavigateMode: (mode: ViewMode) => void;
}

export default function HomeMenuScreen({
  lessons,
  completedLessons,
  solvedIncidents = {},
  isPremium,
  activeTrack,
  totalXp,
  totalSolvedCount,
  resumeLesson = null,
  onSelectTrack,
  onSelectLesson,
  onNavigateMode,
}: HomeMenuScreenProps) {
  const [arcadeRecords, setArcadeRecords] = useState(() =>
    getArcadeRecordsState(),
  );

  useEffect(() => subscribeArcadeRecords(setArcadeRecords), []);

  const solvedBugCount = useMemo(
    () => Object.values(solvedIncidents || {}).filter(Boolean).length,
    [solvedIncidents],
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
        dueReviewCount: 0,
      }),
    [
      activeTrack,
      completedLessons,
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

  const handleOpenSliceRoadmap = useCallback(
    (slice: CompassSliceItem) => {
      if (slice.kind === "track" && slice.trackKey) {
        onSelectTrack(slice.trackKey);
        onNavigateMode("roadmap");
        return;
      }
      if (slice.kind === "mode" && slice.targetMode) {
        onNavigateMode(slice.targetMode);
        return;
      }
      onNavigateMode("roadmap");
    },
    [onNavigateMode, onSelectTrack],
  );

  const handleLaunchIdleCta = useCallback(() => {
    if (heroLesson) {
      onSelectLesson(heroLesson);
      return;
    }
    onNavigateMode("studio");
  }, [heroLesson, onNavigateMode, onSelectLesson]);

  return (
    <View style={styles.compassFullBleed}>
      <HomeRadialCompass
        slices={compassSlices}
        totalSolvedCount={totalSolvedCount}
        totalLessons={lessons.length || 150}
        idleCtaLabel={nextStepPlan.ctaLabel}
        onLaunchIdleCta={handleLaunchIdleCta}
        onLaunchSlice={handleLaunchSlice}
        onOpenSliceRoadmap={handleOpenSliceRoadmap}
        onOpenSkillMap={() => onNavigateMode("roadmap")}
        onOpenLibrary={() => onNavigateMode("library")}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  compassFullBleed: {
    flex: 1,
    width: "100%",
    height: "100%",
    backgroundColor: "#08090D",
    overflow: "hidden",
  },
});
