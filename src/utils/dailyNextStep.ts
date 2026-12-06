import {
  getChapterForTrackLesson,
  isLessonInChapter,
} from "../constants/certificates";
import { TrackThemes } from "../constants/theme";
import { isLessonLockedForUser } from "../types/lesson";

export interface NextStepLessonRef {
  id: string;
  title: string;
  track: string;
  lesson_order: number;
  is_free: boolean;
  difficulty?: string;
  is_recap?: boolean;
  recap_chapter?: number;
}

export interface DailyNextStepPlan<T extends NextStepLessonRef = NextStepLessonRef> {
  targetLesson: T | null;
  eyebrow: string;
  ctaLabel: string;
  estimatedMinutes: number;
  chapterLabel: string;
  milestoneHint: string | null;
  isResumingDraft: boolean;
  isBrandNew: boolean;
}

export function estimateLessonMinutes(lesson: {
  difficulty?: string;
  is_recap?: boolean;
}): number {
  if (lesson.is_recap) return 5;
  const diff = (lesson.difficulty || "").toLowerCase();
  if (diff === "hard" || diff === "advanced") return 4;
  if (diff === "medium" || diff === "intermediate") return 3;
  return 2;
}

/**
 * Computes the single clearest "Today's Next Step" spotlight for Home & Skill Map,
 * including estimated time (~2–5 min) and chapter boss countdown motivation.
 */
export function buildDailyNextStepPlan<T extends NextStepLessonRef>(options: {
  lessons: readonly T[];
  completedLessons: Record<string, boolean>;
  activeTrack: string;
  isPremium: boolean;
  resumeLesson?: T | null;
  totalXp?: number;
  totalSolvedCount?: number;
  dueReviewCount?: number;
  restrictToActiveTrack?: boolean;
}): DailyNextStepPlan<T> {
  const {
    lessons,
    completedLessons,
    activeTrack,
    isPremium,
    resumeLesson = null,
    totalXp = 0,
    totalSolvedCount = 0,
    dueReviewCount = 0,
    restrictToActiveTrack = false,
  } = options;

  const trackLessons = lessons.filter((l) => l.track === activeTrack);
  const completedInTrack = trackLessons.filter(
    (l) => Boolean(completedLessons[l.id]),
  ).length;
  const nextUp =
    trackLessons.find(
      (l) => !completedLessons[l.id] && !isLessonLockedForUser(l, isPremium),
    ) ||
    trackLessons.find((l) => !completedLessons[l.id]) ||
    trackLessons[0] ||
    lessons[0] ||
    null;

  const canResumeDraft =
    Boolean(resumeLesson) &&
    (!restrictToActiveTrack || resumeLesson?.track === activeTrack) &&
    !completedLessons[resumeLesson!.id] &&
    !isLessonLockedForUser(resumeLesson!, isPremium);

  const targetLesson = canResumeDraft ? resumeLesson! : nextUp;
  const isResumingDraft = Boolean(
    canResumeDraft && targetLesson && targetLesson.id === resumeLesson?.id,
  );
  const isBrandNew =
    totalXp === 0 && totalSolvedCount === 0 && completedInTrack === 0;

  if (!targetLesson) {
    return {
      targetLesson: null,
      eyebrow: "TODAY'S NEXT STEP",
      ctaLabel: "START CODING →",
      estimatedMinutes: 2,
      chapterLabel: "DEVY STUDIO",
      milestoneHint: null,
      isResumingDraft: false,
      isBrandNew,
    };
  }

  const mins = estimateLessonMinutes(targetLesson);
  const trackMeta = TrackThemes[targetLesson.track] || TrackThemes.python_basics;
  const chapter = getChapterForTrackLesson(targetLesson.track, targetLesson);
  const chapterLessons = lessons.filter(
    (l) => l.track === targetLesson.track && isLessonInChapter(l, chapter),
  );
  const remainingRegularInChapter = chapterLessons.filter(
    (l) => !l.is_recap && !completedLessons[l.id],
  ).length;
  const hasBossInChapter = chapterLessons.some((l) => Boolean(l.is_recap));

  const chapterLabel = `CH. ${chapter.roman} · ${chapter.title.toUpperCase()}`;

  let milestoneHint: string | null = null;
  if (targetLesson.is_recap) {
    milestoneHint = `🏆 CHAPTER ${chapter.roman} BOSS CAPSTONE`;
  } else if (isBrandNew) {
    milestoneHint = "🧩 EASY MODE PRE-LOADED · ZERO SETUP";
  } else if (hasBossInChapter && remainingRegularInChapter === 1) {
    milestoneHint = `1 MORE TO CH. ${chapter.roman} BOSS 🏆`;
  } else if (hasBossInChapter && remainingRegularInChapter > 1) {
    milestoneHint = `${remainingRegularInChapter} LEFT TO CH. ${chapter.roman} BOSS 🏆`;
  } else if (dueReviewCount > 0) {
    milestoneHint = `${dueReviewCount} QUICK REVIEW${dueReviewCount === 1 ? "" : "S"} DUE`;
  }

  const allTrackDone =
    trackLessons.length > 0 && completedInTrack === trackLessons.length;

  const eyebrow = isResumingDraft
    ? `RESUME DRAFT · ~${mins} MIN · ${trackMeta.shortLabel.toUpperCase()}`
    : isBrandNew
      ? `TODAY'S FIRST WIN · ~${mins} MIN`
      : allTrackDone
        ? `TRACK MASTERED · ~${mins} MIN REPLAY`
        : `TODAY'S NEXT STEP · ~${mins} MIN · ${trackMeta.shortLabel.toUpperCase()}`;

  const ctaLabel = isResumingDraft
    ? `RESUME DRAFT: ${targetLesson.title} →`
    : isBrandNew
      ? "START LESSON 01 (+50 XP) →"
      : allTrackDone
        ? "REPLAY TRACK →"
        : `CONTINUE: ${targetLesson.title} →`;

  return {
    targetLesson,
    eyebrow,
    ctaLabel,
    estimatedMinutes: mins,
    chapterLabel,
    milestoneHint,
    isResumingDraft,
    isBrandNew,
  };
}
