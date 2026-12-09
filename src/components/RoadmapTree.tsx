import React, { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import { ChapterTierMeta, TRACK_CHAPTERS } from "../constants/certificates";
import { TrackThemes } from "../constants/theme";
import { PracticeChallenge } from "../types/lesson";
import { buildDailyNextStepPlan } from "../utils/dailyNextStep";
import {
  buildDueReviewQueue,
  ReviewScheduleEntry,
} from "../utils/spacedRepetition";
import RoadmapAstralChart, {
  type AstralTrackTabItem,
} from "./RoadmapAstralChart";
import { TRACK_KEYS } from "./RoadmapSubcomponents";

const COMPACT_TRACK_DOCK_LABELS: Record<string, string> = {
  python_basics: "Python",
  algorithms: "Algorithms",
  system_design: "Systems",
  sql_databases: "SQL",
  backend_apis: "APIs",
};

export interface Lesson {
  id: string;
  slug?: string;
  title: string;
  track: string;
  category?: string;
  difficulty?: string;
  tree_row?: number;
  prereq_names?: string;
  description: string;
  content?: string;
  assignment?: string;
  initial_code?: string;
  expected_output?: string;
  constraints?: string[];
  complexities?: { time?: string; space?: string };
  practiceChallenges?: PracticeChallenge[];
  is_recap?: boolean;
  recap_chapter?: number;
  recap_topics?: string[];
  is_free: boolean;
  lesson_order: number;
}

interface RoadmapTreeProps {
  lessons: Lesson[];
  completedLessons: Record<string, boolean>;
  completedChallenges?: Record<string, boolean>;
  peekedSolutions?: Record<string, boolean>;
  reviewSchedule?: Record<string, ReviewScheduleEntry>;
  isPremium: boolean;
  activeTrack: string;
  onSelectTrack: (track: string) => void;
  onSelectLesson: (lesson: Lesson) => void;
  claimedChapters?: Record<string, boolean>;
  onClaimChapterBonus?: (chapterKey: string, bonusXp: number) => void;
  onClaimDailyQuestBonus?: () => void;
  isAuthenticated?: boolean;
  totalXp?: number;
  streakCount?: number;
  lastActiveDate?: string | null;
  totalSolvedCount?: number;
  resumeLesson?: Lesson | null;
  onStartQuickMode?: (
    mode: "arcade" | "bughunt" | "blitz" | "flashcards" | "algolab",
  ) => void;
  onSaveStreak?: () => void;
  onOpenAuth?: (mode?: "signup" | "signin", reason?: string) => void;
  onOpenTrackCertificate?: (trackKey: string) => void;
  onOpenChapterCertificate?: (
    trackKey: string,
    chapter: ChapterTierMeta,
  ) => void;
  recentlyCompletedLessonId?: string | null;
  onConsumeRecentCompletion?: () => void;
  onDevSetLessonsCompletion?: (updates: Record<string, boolean>) => void;
}

export default function RoadmapTree({
  lessons,
  completedLessons,
  completedChallenges = {},
  peekedSolutions = {},
  reviewSchedule = {},
  isPremium,
  activeTrack,
  onSelectTrack,
  onSelectLesson,
  claimedChapters = {},
  onClaimChapterBonus,
  totalXp = 0,
  totalSolvedCount = 0,
  resumeLesson = null,
  onOpenChapterCertificate,
  recentlyCompletedLessonId = null,
  onConsumeRecentCompletion,
  onDevSetLessonsCompletion,
}: RoadmapTreeProps) {
  const trackLessons = useMemo(
    () => lessons.filter((l) => l.track === activeTrack),
    [lessons, activeTrack],
  );

  const currentTrackMeta =
    TrackThemes[activeTrack] || TrackThemes.python_basics;
  const trackChapters =
    TRACK_CHAPTERS[activeTrack] || TRACK_CHAPTERS.python_basics;

  const trackTabs: AstralTrackTabItem[] = useMemo(
    () =>
      TRACK_KEYS.map((trackKey) => {
        const meta = TrackThemes[trackKey] || TrackThemes.python_basics;
        const tLessons = lessons.filter((l) => l.track === trackKey);
        const tDone = tLessons.filter((l) => completedLessons[l.id]).length;
        return {
          key: trackKey,
          label: meta.label,
          shortLabel: COMPACT_TRACK_DOCK_LABELS[trackKey] || meta.shortLabel,
          accent: meta.stickerBg,
          doneCount: tDone,
          totalCount: tLessons.length,
          isLocked: meta.isPro && !isPremium,
        };
      }),
    [completedLessons, isPremium, lessons],
  );

  const dueReviewIdSet = useMemo(() => {
    const dueItems = buildDueReviewQueue({
      lessons,
      completedLessons,
      peekedSolutions,
      reviewSchedule,
      isPremium,
      trackFilter: activeTrack,
    });
    return new Set(dueItems.map((item) => item.lesson.id));
  }, [
    activeTrack,
    completedLessons,
    isPremium,
    lessons,
    peekedSolutions,
    reviewSchedule,
  ]);

  const nextUpLesson = useMemo(() => {
    const plan = buildDailyNextStepPlan({
      lessons,
      completedLessons,
      activeTrack,
      isPremium,
      resumeLesson,
      totalXp,
      totalSolvedCount,
      dueReviewCount: dueReviewIdSet.size,
      restrictToActiveTrack: true,
    });
    return plan.targetLesson;
  }, [
    activeTrack,
    completedLessons,
    dueReviewIdSet.size,
    isPremium,
    lessons,
    resumeLesson,
    totalSolvedCount,
    totalXp,
  ]);

  return (
    <View style={styles.fullBleedRoot}>
      <RoadmapAstralChart
        activeTrack={activeTrack}
        trackLabel={currentTrackMeta.label}
        trackAccent={currentTrackMeta.stickerBg}
        trackLessons={trackLessons}
        chapters={trackChapters}
        tracks={trackTabs}
        onSelectTrack={onSelectTrack}
        completedLessons={completedLessons}
        completedChallenges={completedChallenges}
        peekedSolutions={peekedSolutions}
        dueReviewIdSet={dueReviewIdSet}
        claimedChapters={claimedChapters}
        isPremium={isPremium}
        nextUpLesson={nextUpLesson || null}
        onSelectLesson={onSelectLesson}
        onClaimChapterBonus={onClaimChapterBonus}
        onOpenChapterCertificate={onOpenChapterCertificate}
        recentlyCompletedLessonId={recentlyCompletedLessonId}
        onConsumeRecentCompletion={onConsumeRecentCompletion}
        onDevSetLessonsCompletion={onDevSetLessonsCompletion}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  fullBleedRoot: {
    flex: 1,
    width: "100%",
    height: "100%",
    overflow: "hidden",
    backgroundColor: "#070A14",
  },
});
