import React, { useEffect, useMemo, useRef, useState } from "react";
import { Pressable, View } from "react-native";
import { StudioIcon, Text } from "./StudioIcon";
import {
  getChapterForTrackLesson,
  isLessonInChapter,
} from "../constants/certificates";
import { LessonEnrichment } from "../constants/curriculum";
import {
  StudioColors,
  TrackThemes,
} from "../constants/theme";
import { useThemedStyles } from "../constants/themeContext";
import {
  ExplainStyle,
  getLessonStageProgress,
  getLessonStarRating,
  isLessonLockedForUser,
  isLessonStageCompleted,
  isProTrackPreviewLesson,
  Lesson,
  TestCaseResult,
} from "../types/lesson";
import { buildConceptTinkerSpec } from "../utils/conceptTinkerXray";
import { buildOrganizedLearnView } from "../utils/lessonContent";
import type { PythonTraceResult } from "../utils/pythonTrace";
import { isSqlLesson } from "../utils/sqlRunner";
import { extractGlossaryTokensFromCode } from "../utils/tokenGlossary";
import {
  playErrorBuzz,
  playKeyClick,
  playSuccessChime,
} from "../utils/soundEffects";
import FormattedText, {
  renderHighlightedPython,
  renderHighlightedSql,
} from "./FormattedText";
import GuidedScaffoldingCard from "./GuidedScaffoldingCard";
import HintAccordion from "./HintAccordion";
import InteractiveConceptBox from "./InteractiveConceptBox";
import { getLessonProblemStyles } from "./lessonProblemStyles";
import ProSolutionCard from "./ProSolutionCard";
import VisualLessonPanel from "./VisualLessonPanel";

interface LessonProblemPanelProps {
  selectedLesson: Lesson;
  activeTrack: string;
  completedLessons: Record<string, boolean>;
  completedChallenges?: Record<string, boolean>;
  peekedSolutions?: Record<string, boolean>;
  activeChallengeIdx?: number;
  onSelectChallengeIdx?: (idx: number) => void;
  activeTab: "problem" | "mission" | "visual";
  onChangeActiveTab: (tab: "problem" | "mission" | "visual") => void;
  explainStyle: ExplainStyle;
  onChangeExplainStyle: (style: ExplainStyle) => void;
  lessonEnrichment: LessonEnrichment | null;
  onLoadGuidedSteps: (guidedCode: string) => void;
  userCode?: string;
  onApplyScaffold?: (scaffoldCode: string) => void;
  liveTraceResult?: PythonTraceResult | null;
  isTracing?: boolean;
  onRunLiveTrace?: (customDriver?: string) => void;
  onTracedLineChange?: (lineNum: number | null) => void;
  testResults: TestCaseResult[] | null;
  isPremium: boolean;
  onOpenPaywall: () => void;
  onRequestScrollTop?: () => void;
  trackLessons?: Lesson[];
  onSelectLesson?: (lesson: Lesson) => void;
}

export default function LessonProblemPanel({
  selectedLesson,
  activeTrack,
  completedLessons,
  completedChallenges = {},
  peekedSolutions = {},
  activeChallengeIdx = 0,
  onSelectChallengeIdx,
  activeTab,
  onChangeActiveTab,
  explainStyle,
  onChangeExplainStyle,
  lessonEnrichment,
  onLoadGuidedSteps,
  userCode = "",
  onApplyScaffold,
  liveTraceResult = null,
  isTracing = false,
  onRunLiveTrace,
  onTracedLineChange,
  testResults,
  isPremium,
  onOpenPaywall,
  onRequestScrollTop,
  trackLessons = [],
  onSelectLesson,
}: LessonProblemPanelProps) {
  const styles = useThemedStyles(getLessonProblemStyles);
  const onScrollTopRef = useRef(onRequestScrollTop);
  useEffect(() => {
    onScrollTopRef.current = onRequestScrollTop;
  });
  const [quizAnswerByLesson, setQuizAnswerByLesson] = useState<
    Record<string, number>
  >({});
  const [showMasteryInfo, setShowMasteryInfo] = useState<boolean>(false);
  const [pitfallCollapsed, setPitfallCollapsed] = useState<boolean>(true);
  const [quizCollapsed, setQuizCollapsed] = useState<boolean>(true);
  const [selectedGlossaryKey, setSelectedGlossaryKey] = useState<string | null>(
    null,
  );
  const selectedQuizOpt = quizAnswerByLesson[selectedLesson.id] ?? null;
  const currentTrackTheme =
    TrackThemes[activeTrack] || TrackThemes.python_basics;
  const isSqlMode = isSqlLesson(selectedLesson);
  const chapterMeta = useMemo(
    () => getChapterForTrackLesson(activeTrack, selectedLesson),
    [activeTrack, selectedLesson],
  );
  const chapterSiblingLessons = useMemo(
    () =>
      trackLessons.length > 0
        ? trackLessons.filter((l) => isLessonInChapter(l, chapterMeta))
        : [],
    [trackLessons, chapterMeta],
  );
  const chapterSolvedCount = useMemo(
    () =>
      chapterSiblingLessons.filter((l) => Boolean(completedLessons[l.id]))
        .length,
    [chapterSiblingLessons, completedLessons],
  );
  const learnView = useMemo(
    () => buildOrganizedLearnView(selectedLesson.content, lessonEnrichment),
    [selectedLesson.content, lessonEnrichment],
  );
  const cheatSheetGlossaryTokens = useMemo(
    () => extractGlossaryTokensFromCode(learnView.cheatSheetCode, 6),
    [learnView.cheatSheetCode],
  );
  const activeGlossaryToken = useMemo(() => {
    if (!selectedGlossaryKey) return null;
    const prefix = `${selectedLesson.id}:`;
    if (!selectedGlossaryKey.startsWith(prefix)) return null;
    const tokenId = selectedGlossaryKey.slice(prefix.length);
    return cheatSheetGlossaryTokens.find((t) => t.id === tokenId) || null;
  }, [selectedGlossaryKey, selectedLesson.id, cheatSheetGlossaryTokens]);
  const tinkerSpec = useMemo(
    () => buildConceptTinkerSpec(selectedLesson, lessonEnrichment),
    [selectedLesson, lessonEnrichment],
  );

  function scrollToTop() {
    onScrollTopRef.current?.();
  }

  function handleSwitchTab(tab: "problem" | "mission" | "visual") {
    playKeyClick();
    onChangeActiveTab(tab);
    scrollToTop();
  }

  useEffect(() => {
    onScrollTopRef.current?.();
  }, [activeTab, selectedLesson.id, activeChallengeIdx]);

  const practiceDrills = selectedLesson.practiceChallenges || [];
  const {
    solvedStages: solvedStagesCount,
    totalStages: totalChallengeStages,
  } = getLessonStageProgress(
    selectedLesson,
    completedLessons,
    completedChallenges,
  );
  const hasMultipleChallenges = totalChallengeStages > 1;
  const activePracticeDrill =
    activeChallengeIdx > 0 ? practiceDrills[activeChallengeIdx - 1] : null;
  const allTestsPassed = Boolean(
    testResults && testResults.length > 0 && testResults.every((r) => r.passed),
  );
  const activeInitialCode =
    (activePracticeDrill
      ? activePracticeDrill.initial_code
      : selectedLesson.initial_code) || "";
  const usesClassSolutionWrapper = /\bclass\s+Solution\b/.test(
    activeInitialCode || userCode,
  );
  const starRating = getLessonStarRating(
    selectedLesson,
    completedLessons,
    completedChallenges,
    peekedSolutions,
  );
  const hasPeekedSolution = Boolean(peekedSolutions[selectedLesson.id]);

  return (
    <View style={styles.explanationPanel}>
      <View style={styles.lessonBadgeRow}>
        <Text
          style={[
            styles.lessonStepPill,
            {
              backgroundColor: selectedLesson.is_recap
                ? StudioColors.yellow
                : currentTrackTheme.stickerBg,
            },
          ]}
        >
          {selectedLesson.category ||
            `MODULE ${String(selectedLesson.lesson_order).padStart(2, "0")}`}
        </Text>
        {selectedLesson.is_recap && (
          <Text style={styles.recapBadgePill}>
            🏆 CHAPTER {selectedLesson.recap_chapter || ""} CAPSTONE
          </Text>
        )}
        {completedLessons[selectedLesson.id] && (
          <Text style={styles.completedLessonPill}>SOLVED ✓</Text>
        )}
        {isProTrackPreviewLesson(selectedLesson) && !isPremium && (
          <Text style={styles.freePreviewLessonPill}>★ FREE PREVIEW</Text>
        )}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Module mastery ${starRating} of 3 stars`}
          onPress={() => {
            playKeyClick();
            setShowMasteryInfo((prev) => !prev);
          }}
          style={({ pressed }) => [
            styles.masteryStarsPill,
            styles.masteryHeaderRightPill,
            pressed && { opacity: 0.85 },
          ]}
        >
          <Text style={styles.masteryStarsPillGlyph}>
            {[1, 2, 3].map((s) => (s <= starRating ? "★" : "☆")).join("")}
          </Text>
          <Text style={styles.masteryStarsPillText}>{starRating}/3</Text>
        </Pressable>
      </View>

      {showMasteryInfo && (
        <View style={styles.masteryCriteriaRow}>
          <View
            style={[
              styles.masteryCriterionChip,
              starRating >= 1 && styles.masteryCriterionChipEarned,
            ]}
          >
            <Text
              style={[
                styles.masteryCriterionText,
                starRating >= 1 && styles.masteryCriterionTextEarned,
              ]}
            >
              {starRating >= 1 ? "★" : "☆"} Core Cleared
            </Text>
          </View>
          <View
            style={[
              styles.masteryCriterionChip,
              starRating >= 2 && styles.masteryCriterionChipEarned,
            ]}
          >
            <Text
              style={[
                styles.masteryCriterionText,
                starRating >= 2 && styles.masteryCriterionTextEarned,
              ]}
            >
              {starRating >= 2 ? "★" : "☆"}{" "}
              {hasMultipleChallenges ? "Drills Applied" : "All Tests Passed"}
            </Text>
          </View>
          <View
            style={[
              styles.masteryCriterionChip,
              starRating >= 3 && styles.masteryCriterionChipEarned,
              hasPeekedSolution &&
                starRating < 3 &&
                styles.masteryCriterionChipWarn,
            ]}
          >
            <Text
              style={[
                styles.masteryCriterionText,
                starRating >= 3 && styles.masteryCriterionTextEarned,
              ]}
            >
              {starRating >= 3 ? "★" : "☆"}{" "}
              {hasPeekedSolution && starRating < 3
                ? "Re-solve w/o Solution"
                : "No Solution Peek"}
            </Text>
          </View>
        </View>
      )}

      <Text style={styles.title}>
        {activePracticeDrill ? activePracticeDrill.title : selectedLesson.title}
      </Text>
      <Text style={styles.subtitleDesc}>
        {activePracticeDrill
          ? `Practice drill — apply the Stage 01 concept.`
          : selectedLesson.description}
      </Text>

      {chapterSiblingLessons.length > 1 && (
        <View style={styles.chapterRibbon}>
          <View style={styles.chapterRibbonLeft}>
            <Text style={styles.chapterRibbonTag}>
              CH. {chapterMeta.roman}
            </Text>
            <Text style={styles.chapterRibbonTitle} numberOfLines={1}>
              {chapterMeta.title}
            </Text>
          </View>
          <View style={styles.chapterRibbonDots}>
            {chapterSiblingLessons.map((sib, sIdx) => {
              const isCurrent = sib.id === selectedLesson.id;
              const isDone = Boolean(completedLessons[sib.id]);
              const isLocked = isLessonLockedForUser(sib, isPremium);
              const isBoss = Boolean(sib.is_recap);
              return (
                <Pressable
                  key={sib.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Jump to ${sib.title}`}
                  onPress={() => {
                    if (!onSelectLesson) return;
                    playKeyClick();
                    onSelectLesson(sib);
                  }}
                  style={[
                    styles.chapterRibbonDot,
                    isDone && !isCurrent && styles.chapterRibbonDotSolved,
                    isCurrent && [
                      styles.chapterRibbonDotCurrent,
                      {
                        backgroundColor: isBoss
                          ? StudioColors.yellow
                          : currentTrackTheme.stickerBg,
                      },
                    ],
                    isLocked && !isCurrent && styles.chapterRibbonDotLocked,
                  ]}
                >
                  <Text
                    style={[
                      styles.chapterRibbonDotGlyph,
                      isDone && !isCurrent && { color: StudioColors.mint },
                      isCurrent && { color: StudioColors.ink },
                    ]}
                  >
                    {isBoss
                      ? "🏆"
                      : isDone
                        ? "✓"
                        : isCurrent
                          ? String(sIdx + 1)
                          : "•"}
                  </Text>
                </Pressable>
              );
            })}
            <Text style={styles.chapterRibbonCounter}>
              {chapterSolvedCount}/{chapterSiblingLessons.length}
            </Text>
          </View>
        </View>
      )}

      {selectedLesson.is_recap &&
        !activePracticeDrill &&
        selectedLesson.recap_topics &&
        selectedLesson.recap_topics.length > 0 && (
          <View style={styles.recapTopicsCard}>
            <Text style={styles.recapTopicsEyebrow}>
              🏆 CUMULATIVE CHAPTER RECAP · COMBINES:
            </Text>
            <View style={styles.recapTopicsRow}>
              {selectedLesson.recap_topics.map((topic, tIdx) => (
                <View key={tIdx} style={styles.recapTopicChip}>
                  <Text style={styles.recapTopicChipText}>{topic}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

      {/* Slim Single-Row Stage Strip (rendered only when lesson has practice drills) */}
      {hasMultipleChallenges && (
        <View style={styles.stageStripBar}>
          <View style={styles.practiceStagePillsRow}>
            {(() => {
              const isStage0Selected = activeChallengeIdx === 0;
              const isStage0Solved = isLessonStageCompleted(
                selectedLesson,
                0,
                completedLessons,
                completedChallenges,
              );
              return (
                <Pressable
                  onPress={() => {
                    playKeyClick();
                    onSelectChallengeIdx?.(0);
                  }}
                  style={[
                    styles.practiceStagePill,
                    isStage0Selected && styles.practiceStagePillActive,
                    isStage0Solved &&
                      !isStage0Selected &&
                      styles.practiceStagePillSolved,
                  ]}
                >
                  <StudioIcon name="practice_1" size={16} />
                  <Text
                    style={[
                      styles.practiceStagePillLabel,
                      isStage0Selected && styles.practiceStagePillTextActive,
                    ]}
                    numberOfLines={1}
                  >
                    {isStage0Solved ? "✓ Core" : "Core"}
                  </Text>
                </Pressable>
              );
            })()}

            {practiceDrills.map((drill, dIdx) => {
              const stageIdx = dIdx + 1;
              const isSelected = activeChallengeIdx === stageIdx;
              const isSolved = isLessonStageCompleted(
                selectedLesson,
                stageIdx,
                completedLessons,
                completedChallenges,
              );
              const stageIconName =
                stageIdx === 1
                  ? "practice_2"
                  : stageIdx === 2
                    ? "practice_3"
                    : "practice_4";
              const shortTag =
                stageIdx === 1
                  ? "Drill 1"
                  : stageIdx === 2
                    ? "Drill 2"
                    : "Boss";
              return (
                <Pressable
                  key={drill.id}
                  onPress={() => {
                    playKeyClick();
                    onSelectChallengeIdx?.(stageIdx);
                  }}
                  style={[
                    styles.practiceStagePill,
                    isSelected && styles.practiceStagePillActive,
                    isSolved && !isSelected && styles.practiceStagePillSolved,
                  ]}
                >
                  <StudioIcon name={stageIconName} size={16} />
                  <Text
                    style={[
                      styles.practiceStagePillLabel,
                      isSelected && styles.practiceStagePillTextActive,
                    ]}
                    numberOfLines={1}
                  >
                    {isSolved ? `✓ ${shortTag}` : shortTag}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <Text style={styles.stageProgressMicro}>
            {solvedStagesCount}/{totalChallengeStages}
          </Text>
        </View>
      )}

      {/* When on Practice Challenge 2..N: Focused Mission Brief + Clues Only (No Deep Explanation) */}
      {activePracticeDrill ? (
        <View style={styles.problemCard}>
          <View style={styles.assignmentBox}>
            <View style={styles.missionCommandTopBar} />
            <View style={styles.assignmentHeaderRow}>
              <View style={styles.missionSticker}>
                <StudioIcon
                  name={
                    activeChallengeIdx === 1
                      ? "practice_2"
                      : activeChallengeIdx === 2
                        ? "practice_3"
                        : "practice_4"
                  }
                  size={17}
                />
                <Text style={styles.assignmentHeaderLabel}>
                  {activePracticeDrill.difficultyLabel} · STAGE{" "}
                  {activeChallengeIdx + 1}/{totalChallengeStages}
                </Text>
              </View>
              <View style={styles.xpRewardPill}>
                <Text style={styles.xpRewardPillText}>+25 XP</Text>
              </View>
            </View>

            <View style={styles.missionObjectiveCallout}>
              <FormattedText
                text={activePracticeDrill.assignment}
                style={styles.assignmentDescription}
              />
            </View>

            {usesClassSolutionWrapper && /\bpass\b/.test(userCode) && (
              <View style={styles.beginnerTipCard}>
                <Text style={styles.beginnerTipHeader}>
                  💡 USING CLASS SOLUTION &amp; SELF
                </Text>
                <FormattedText
                  text="1. **`class Solution:`** and **`self`** are just the test-runner wrapper—leave them as-is."
                  style={styles.beginnerTipLine}
                />
                <FormattedText
                  text="2. **Delete `pass`** and write your normal Python logic indented inside `def ...(self, ...):`."
                  style={styles.beginnerTipLine}
                />
              </View>
            )}

            {activePracticeDrill.constraints.length > 0 && (
              <View style={styles.checklistContainer}>
                <Text style={styles.checklistSectionTitle}>
                  REQUIREMENTS
                </Text>
                {activePracticeDrill.constraints.map((c, i) => {
                  const isStepPassed = allTestsPassed;
                  return (
                    <View
                      key={i}
                      style={[
                        styles.missionRow,
                        isStepPassed && styles.missionRowPassed,
                      ]}
                    >
                      <View
                        style={[
                          styles.missionBulletBox,
                          isStepPassed && {
                            backgroundColor: StudioColors.lime,
                            borderColor: StudioColors.ink,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.missionBullet,
                            isStepPassed && { color: StudioColors.ink },
                          ]}
                        >
                          {isStepPassed ? "✓" : `0${i + 1}`}
                        </Text>
                      </View>
                      <FormattedText text={c} style={styles.missionText} />
                    </View>
                  );
                })}
              </View>
            )}

            {(!activePracticeDrill.examples ||
              activePracticeDrill.examples.length === 0) &&
            activePracticeDrill.expected_output ? (
              <View style={styles.targetOutputTerminal}>
                <View style={styles.targetOutputHeader}>
                  <Text style={styles.targetOutputHeaderLabel}>
                    EXPECTED OUTPUT
                  </Text>
                </View>
                <Text style={styles.targetOutputCode}>
                  {activePracticeDrill.expected_output}
                </Text>
              </View>
            ) : null}
          </View>

          {(activePracticeDrill.examples &&
          activePracticeDrill.examples.length > 0
            ? activePracticeDrill.examples
            : activePracticeDrill.expected_output
              ? [
                  {
                    input: "Refer to starter function arguments in prompt",
                    output: activePracticeDrill.expected_output,
                  },
                ]
              : []
          ).map((ex, i) => (
            <View key={i} style={styles.exampleBlock}>
              <Text style={styles.exampleTitle}>EXAMPLE 0{i + 1}</Text>
              <View style={styles.exampleBox}>
                <View style={styles.exampleRow}>
                  <View style={styles.exampleTagIn}>
                    <Text style={styles.exampleTagTextIn}>INPUT</Text>
                  </View>
                  <Text style={styles.exampleCode}>{ex.input}</Text>
                </View>
                <View style={styles.exampleRow}>
                  <View style={styles.exampleTagOut}>
                    <Text style={styles.exampleTagTextOut}>OUTPUT</Text>
                  </View>
                  <Text style={styles.exampleCode}>{ex.output}</Text>
                </View>
                {ex.explanation && (
                  <View style={styles.exampleRow}>
                    <View style={styles.exampleTagWhy}>
                      <Text style={styles.exampleTagTextWhy}>WHY</Text>
                    </View>
                    <FormattedText
                      text={ex.explanation}
                      style={styles.exampleWhyText}
                    />
                  </View>
                )}
              </View>
            </View>
          ))}

          <GuidedScaffoldingCard
            selectedLesson={selectedLesson}
            lessonEnrichment={lessonEnrichment}
            activePracticeDrill={activePracticeDrill}
            userCode={userCode}
            onLoadScaffold={(scaffold) => onApplyScaffold?.(scaffold)}
          />

          {/* Quick Refresher Button back to Stage 1 Concept Guide if needed */}
          <Pressable
            onPress={() => {
              playKeyClick();
              onSelectChallengeIdx?.(0);
              onChangeActiveTab("problem");
            }}
            style={styles.quickConceptPeekBtn}
          >
            <Text style={styles.quickConceptPeekText}>
              📖 Review Stage 01 Guide →
            </Text>
          </Pressable>
        </View>
      ) : (
        <>
          {/* 3-Mode Focused Tab Switcher (Stage 1 Core Lesson only — Learn First!) */}
          <View style={styles.tabBar}>
            <Pressable
              style={[
                styles.tabItem,
                activeTab === "problem" && styles.activeTabItem,
              ]}
              onPress={() => handleSwitchTab("problem")}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === "problem" && styles.activeTabText,
                ]}
              >
                📖 Learn
              </Text>
            </Pressable>
            <Pressable
              style={[
                styles.tabItem,
                activeTab === "mission" && styles.activeMissionTabItem,
              ]}
              onPress={() => handleSwitchTab("mission")}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === "mission" && styles.activeTabText,
                ]}
              >
                🎯 Task
              </Text>
            </Pressable>
            <Pressable
              style={[
                styles.tabItem,
                activeTab === "visual" && styles.activeTabItem,
              ]}
              onPress={() => handleSwitchTab("visual")}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === "visual" && styles.activeTabText,
                ]}
              >
                💾 Visual
              </Text>
            </Pressable>
          </View>

      {activeTab === "problem" ? (
        <View style={styles.problemCard}>
          {/* 3-Style Explanation Card */}
          <View style={styles.conceptBox}>
            <View style={styles.conceptTopRow}>
              <View style={styles.explainStyleSwitcher}>
                {(
                  [
                    { id: "guide", label: "Guide" },
                    { id: "analogy", label: "Analogy" },
                    { id: "cheatsheet", label: "Cheat Sheet" },
                  ] as const
                ).map((mode) => {
                  const isActiveStyle = explainStyle === mode.id;
                  return (
                    <Pressable
                      key={mode.id}
                      style={[
                        styles.explainStyleBtn,
                        isActiveStyle && styles.explainStyleBtnActive,
                      ]}
                      onPress={() => onChangeExplainStyle(mode.id)}
                    >
                      <Text
                        style={[
                          styles.explainStyleBtnText,
                          isActiveStyle && styles.explainStyleBtnTextActive,
                        ]}
                      >
                        {mode.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {explainStyle === "analogy" && lessonEnrichment ? (
              <View style={styles.analogyContainer}>
                <View style={styles.realWorldBanner}>
                  <Text style={styles.realWorldLabel}>
                    🚀 WHY THIS MATTERS IN REAL APPS
                  </Text>
                  <FormattedText
                    text={lessonEnrichment.realWorldUse}
                    style={styles.realWorldText}
                  />
                </View>

                <Text style={styles.analogyHeading}>
                  {lessonEnrichment.analogyTitle}
                </Text>
                <FormattedText
                  text={lessonEnrichment.analogyText}
                  style={styles.problemText}
                />
              </View>
            ) : explainStyle === "cheatsheet" && lessonEnrichment ? (
              <View style={styles.cheatSheetContainer}>
                <Text style={styles.cheatSheetIntro}>
                  Quick syntax pattern to reference while writing your solution:
                </Text>
                <View style={styles.codeBlockContainer}>
                  <View style={styles.codeBlockHeader}>
                    <Text style={styles.codeBlockLang}>
                      {isSqlMode
                        ? "🗄️ SQL SYNTAX PATTERN"
                        : "🐍 PYTHON SYNTAX PATTERN"}
                    </Text>
                  </View>
                  <Text style={styles.codeBlockText}>
                    {isSqlMode
                      ? renderHighlightedSql(learnView.cheatSheetCode)
                      : renderHighlightedPython(learnView.cheatSheetCode)}
                  </Text>
                </View>

                {cheatSheetGlossaryTokens.length > 0 && (
                  <View style={styles.glossaryStrip}>
                    <Text style={styles.glossaryStripLabel}>
                      ? WHAT DOES THIS DO? · TAP ANY TOKEN
                    </Text>
                    <View style={styles.glossaryChipsRow}>
                      {cheatSheetGlossaryTokens.map((tok) => {
                        const tokKey = `${selectedLesson.id}:${tok.id}`;
                        const isSelected = selectedGlossaryKey === tokKey;
                        return (
                          <Pressable
                            key={tok.id}
                            accessibilityRole="button"
                            accessibilityLabel={`Explain ${tok.label}`}
                            accessibilityState={{ expanded: isSelected }}
                            style={({ pressed }) => [
                              styles.glossaryChip,
                              isSelected && styles.glossaryChipActive,
                              pressed && { opacity: 0.85 },
                            ]}
                            onPress={() => {
                              playKeyClick();
                              setSelectedGlossaryKey((prev) =>
                                prev === tokKey ? null : tokKey,
                              );
                            }}
                          >
                            <Text
                              style={[
                                styles.glossaryChipText,
                                isSelected && styles.glossaryChipTextActive,
                              ]}
                            >
                              ? {tok.label}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>

                    {activeGlossaryToken && (
                      <View style={styles.glossaryPopoverCard}>
                        <View style={styles.glossaryPopoverHeader}>
                          <View style={styles.glossaryPopoverTitleGroup}>
                            <View style={styles.glossaryCategoryPill}>
                              <Text style={styles.glossaryCategoryText}>
                                {activeGlossaryToken.category}
                              </Text>
                            </View>
                            <Text style={styles.glossaryTokenTitle}>
                              {activeGlossaryToken.label}
                            </Text>
                          </View>
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel="Close token explanation"
                            hitSlop={8}
                            onPress={() => {
                              playKeyClick();
                              setSelectedGlossaryKey(null);
                            }}
                          >
                            <Text style={styles.glossaryCloseText}>✕</Text>
                          </Pressable>
                        </View>
                        <FormattedText
                          text={activeGlossaryToken.plainEnglish}
                          style={styles.glossaryPlainText}
                        />
                        <View style={styles.glossaryExampleBox}>
                          <Text style={styles.glossaryExampleText}>
                            {activeGlossaryToken.example}
                          </Text>
                        </View>
                        <FormattedText
                          text={`💡 **Tip:** ${activeGlossaryToken.watchOut}`}
                          style={styles.glossaryTipText}
                        />
                      </View>
                    )}
                  </View>
                )}
              </View>
            ) : (
              <View style={styles.analogyContainer}>
                <FormattedText
                  text={learnView.explanationText}
                  style={styles.problemText}
                />

                {!!learnView.singleExampleCode && (
                  <InteractiveConceptBox
                    key={selectedLesson.id}
                    spec={tinkerSpec}
                    isSqlMode={isSqlMode}
                  />
                )}
              </View>
            )}
          </View>

          {/* Common Pitfall Warning Card (Full Guide only — entire header + title clickable) */}
          {explainStyle === "guide" && lessonEnrichment?.commonPitfall && (
            <View style={styles.pitfallCard}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  pitfallCollapsed ? "Expand common pitfall" : "Collapse common pitfall"
                }
                accessibilityState={{ expanded: !pitfallCollapsed }}
                style={({ pressed }) => [
                  styles.collapsibleHeaderTrigger,
                  pressed && { opacity: 0.85 },
                ]}
                onPress={() => {
                  playKeyClick();
                  setPitfallCollapsed((prev) => !prev);
                }}
              >
                <View style={styles.pitfallHeaderRow}>
                  <View style={styles.pitfallSticker}>
                    <Text style={styles.pitfallStickerText}>
                      ⚠️ COMMON PITFALL TO AVOID
                    </Text>
                  </View>
                  <View style={styles.pitfallToggleBtn}>
                    <Text style={styles.pitfallToggleText}>
                      {pitfallCollapsed ? "SHOW ▾" : "HIDE ▴"}
                    </Text>
                  </View>
                </View>
                <Text style={styles.pitfallTitle}>
                  {lessonEnrichment.commonPitfall.title}
                </Text>
              </Pressable>
              {!pitfallCollapsed && (
                <>
                  <View style={styles.pitfallCompareRow}>
                    <View style={styles.pitfallWrongBox}>
                      <Text style={styles.pitfallWrongLabel}>✕ COMMON MISTAKE</Text>
                      <Text style={styles.pitfallCodeText}>
                        {isSqlMode
                          ? renderHighlightedSql(lessonEnrichment.commonPitfall.wrongCode)
                          : renderHighlightedPython(lessonEnrichment.commonPitfall.wrongCode)}
                      </Text>
                    </View>
                    <View style={styles.pitfallRightBox}>
                      <Text style={styles.pitfallRightLabel}>
                        ✓ CORRECT PATTERN
                      </Text>
                      <Text style={styles.pitfallCodeText}>
                        {isSqlMode
                          ? renderHighlightedSql(lessonEnrichment.commonPitfall.rightCode)
                          : renderHighlightedPython(lessonEnrichment.commonPitfall.rightCode)}
                      </Text>
                    </View>
                  </View>
                  <FormattedText
                    text={lessonEnrichment.commonPitfall.explanation}
                    style={styles.pitfallExplanation}
                  />
                </>
              )}
            </View>
          )}

          {/* Inline Concept Check Quiz (Full Guide only — entire header row clickable) */}
          {explainStyle === "guide" && lessonEnrichment?.quiz && (
            <View style={styles.conceptCheckCard}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  quizCollapsed ? "Expand quick check quiz" : "Collapse quick check quiz"
                }
                accessibilityState={{ expanded: !quizCollapsed }}
                style={({ pressed }) => [
                  styles.conceptCheckHeader,
                  styles.collapsibleHeaderTrigger,
                  pressed && { opacity: 0.85 },
                ]}
                onPress={() => {
                  playKeyClick();
                  setQuizCollapsed((prev) => !prev);
                }}
              >
                <View style={styles.conceptCheckBadge}>
                  <Text style={styles.conceptCheckBadgeText}>
                    ⚡ QUICK CHECK
                  </Text>
                </View>
                <View style={styles.pitfallToggleBtn}>
                  <Text style={styles.pitfallToggleText}>
                    {selectedQuizOpt === lessonEnrichment.quiz.correctIndex
                      ? "✓ VERIFIED"
                      : quizCollapsed
                        ? "SHOW ▾"
                        : "HIDE ▴"}
                  </Text>
                </View>
              </Pressable>

              {!quizCollapsed && (
                <>
                  <FormattedText
                    text={lessonEnrichment.quiz.question}
                    style={styles.conceptCheckQuestion}
                  />

                  <View style={styles.conceptCheckOptions}>
                    {lessonEnrichment.quiz.options.map((opt, oIdx) => {
                      const isChosen = selectedQuizOpt === oIdx;
                      const isCorrect =
                        oIdx === lessonEnrichment.quiz.correctIndex;
                      const showCorrect = isChosen && isCorrect;
                      const showWrong = isChosen && !isCorrect;
                      return (
                        <Pressable
                          key={oIdx}
                          style={[
                            styles.conceptCheckOptionBtn,
                            showCorrect && styles.conceptCheckOptionCorrect,
                            showWrong && styles.conceptCheckOptionWrong,
                          ]}
                          onPress={() => {
                            setQuizAnswerByLesson((prev) => ({
                              ...prev,
                              [selectedLesson.id]: oIdx,
                            }));
                            if (isCorrect) {
                              playSuccessChime();
                            } else {
                              playErrorBuzz();
                            }
                          }}
                        >
                          <Text style={styles.conceptCheckLetter}>
                            {String.fromCharCode(65 + oIdx)}.
                          </Text>
                          <FormattedText
                            text={opt}
                            style={styles.conceptCheckOptionText}
                          />
                        </Pressable>
                      );
                    })}
                  </View>

                  {selectedQuizOpt !== null && (
                    <View
                      style={[
                        styles.conceptCheckFeedback,
                        selectedQuizOpt === lessonEnrichment.quiz.correctIndex
                          ? styles.conceptCheckFeedbackCorrect
                          : styles.conceptCheckFeedbackWrong,
                      ]}
                    >
                      <Text style={styles.conceptCheckFeedbackTitle}>
                        {selectedQuizOpt === lessonEnrichment.quiz.correctIndex
                          ? "✓ SPOT ON!"
                          : "✕ NOT QUITE — CHECK WHY:"}
                      </Text>
                      <FormattedText
                        text={lessonEnrichment.quiz.explanation}
                        style={styles.conceptCheckFeedbackText}
                      />
                    </View>
                  )}
                </>
              )}
            </View>
          )}

          {/* High-Contrast Return to Mission CTA at Bottom of Learn Tab */}
          <Pressable
            style={({ pressed }) => [
              styles.jumpToMissionBannerBtn,
              pressed && { transform: [{ translateX: 2 }, { translateY: 2 }] },
            ]}
            onPress={() => handleSwitchTab("mission")}
          >
            <Text style={styles.jumpToMissionMainText}>
              Start Task →
            </Text>
            <View style={styles.xpRewardPill}>
              <Text style={styles.xpRewardPillText}>+50 XP</Text>
            </View>
          </Pressable>
        </View>
      ) : activeTab === "mission" ? (
        <View style={styles.problemCard}>
          <View style={styles.assignmentBox}>
            <View style={styles.missionCommandTopBar} />
            <View style={styles.assignmentHeaderRow}>
              <View style={styles.missionSticker}>
                <Text style={styles.assignmentHeaderLabel}>
                  🎯 YOUR TASK
                </Text>
              </View>
              <View style={styles.xpRewardPill}>
                <Text style={styles.xpRewardPillText}>+50 XP</Text>
              </View>
            </View>

            <View style={styles.missionObjectiveCallout}>
              <FormattedText
                text={selectedLesson.assignment || selectedLesson.description}
                style={styles.assignmentDescription}
              />
            </View>

            {activeTrack === "python_basics" &&
              (selectedLesson.lesson_order ?? 99) <= 4 &&
              !userCode
                .split("\n")
                .some((ln) => ln.trim() !== "" && !ln.trim().startsWith("#")) &&
              !/\b___\b/.test(userCode) && (
                <View style={styles.beginnerTipCard}>
                  <Text style={styles.beginnerTipHeader}>
                    💡 NEW TO PYTHON? 3 QUICK RULES FOR THE EDITOR
                  </Text>
                  <FormattedText
                    text="1. Write your Python lines right below the `#` comment—no `def` or indentation needed yet!"
                    style={styles.beginnerTipLine}
                  />
                  <FormattedText
                    text="2. Press **▶ RUN** to see your `print()` output live, or **✓ VERIFY** to check every test."
                    style={styles.beginnerTipLine}
                  />
                  <FormattedText
                    text="3. Want a gentle template? Tap **LOAD SKELETON** below for fill-in-the-blank (`___`) training wheels!"
                    style={styles.beginnerTipLine}
                  />
                </View>
              )}

            {activeTrack === "python_basics" &&
              (selectedLesson.lesson_order ?? 99) >= 13 &&
              (selectedLesson.lesson_order ?? 99) <= 16 &&
              /\bpass\b/.test(userCode) &&
              !/\b___\b/.test(userCode) && (
                <View style={styles.beginnerTipCard}>
                  <Text style={styles.beginnerTipHeader}>
                    💡 NEW TO FUNCTIONS? 3 QUICK RULES FOR def
                  </Text>
                  <FormattedText
                    text="1. **Delete `pass`** inside `def ...:` and keep your code **indented by 4 spaces**."
                    style={styles.beginnerTipLine}
                  />
                  <FormattedText
                    text="2. Input names inside `( ... )` are **already created for you**—use them directly."
                    style={styles.beginnerTipLine}
                  />
                  <FormattedText
                    text="3. Use **`return`** (not `print`) to send back your answer, or tap **LOAD SKELETON** below for fill-in-the-blank (`___`) training wheels!"
                    style={styles.beginnerTipLine}
                  />
                </View>
              )}

            {usesClassSolutionWrapper && /\bpass\b/.test(userCode) && (
              <View style={styles.beginnerTipCard}>
                <Text style={styles.beginnerTipHeader}>
                  💡 USING CLASS SOLUTION &amp; SELF
                </Text>
                <FormattedText
                  text="1. **`class Solution:`** and **`self`** are just the test-runner wrapper—leave them as-is."
                  style={styles.beginnerTipLine}
                />
                <FormattedText
                  text="2. **Delete `pass`** and write your normal Python logic indented inside `def ...(self, ...):`."
                  style={styles.beginnerTipLine}
                />
              </View>
            )}

            {selectedLesson.constraints &&
              selectedLesson.constraints.length > 0 && (
                <View style={styles.checklistContainer}>
                  <Text style={styles.checklistSectionTitle}>
                    REQUIREMENTS
                  </Text>
                  {selectedLesson.constraints.map((c, i) => {
                    const isStepPassed = allTestsPassed;
                    return (
                      <View
                        key={i}
                        style={[
                          styles.missionRow,
                          isStepPassed && styles.missionRowPassed,
                        ]}
                      >
                        <View
                          style={[
                            styles.missionBulletBox,
                            isStepPassed && {
                              backgroundColor: StudioColors.lime,
                              borderColor: StudioColors.ink,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.missionBullet,
                              isStepPassed && { color: StudioColors.ink },
                            ]}
                          >
                            {isStepPassed ? "✓" : `0${i + 1}`}
                          </Text>
                        </View>
                        <FormattedText text={c} style={styles.missionText} />
                      </View>
                    );
                  })}
                </View>
              )}

            {(!selectedLesson.examples ||
              selectedLesson.examples.length === 0) &&
            selectedLesson.expected_output ? (
              <View style={styles.targetOutputTerminal}>
                <View style={styles.targetOutputHeader}>
                  <Text style={styles.targetOutputHeaderLabel}>
                    EXPECTED OUTPUT
                  </Text>
                </View>
                <Text style={styles.targetOutputCode}>
                  {selectedLesson.expected_output}
                </Text>
              </View>
            ) : null}
          </View>

          {selectedLesson.examples?.map((ex, i) => (
            <View key={i} style={styles.exampleBlock}>
              <Text style={styles.exampleTitle}>EXAMPLE 0{i + 1}</Text>
              <View style={styles.exampleBox}>
                <View style={styles.exampleRow}>
                  <View style={styles.exampleTagIn}>
                    <Text style={styles.exampleTagTextIn}>INPUT</Text>
                  </View>
                  <Text style={styles.exampleCode}>{ex.input}</Text>
                </View>
                <View style={styles.exampleRow}>
                  <View style={styles.exampleTagOut}>
                    <Text style={styles.exampleTagTextOut}>OUTPUT</Text>
                  </View>
                  <Text style={styles.exampleCode}>{ex.output}</Text>
                </View>
                {ex.explanation && (
                  <View style={styles.exampleRow}>
                    <View style={styles.exampleTagWhy}>
                      <Text style={styles.exampleTagTextWhy}>WHY</Text>
                    </View>
                    <FormattedText
                      text={ex.explanation}
                      style={styles.exampleWhyText}
                    />
                  </View>
                )}
              </View>
            </View>
          ))}

          <GuidedScaffoldingCard
            selectedLesson={selectedLesson}
            lessonEnrichment={lessonEnrichment}
            userCode={userCode}
            onLoadScaffold={(scaffold) => onApplyScaffold?.(scaffold)}
          />

          {/* Pro Official Solution & Line-by-Line Walkthrough */}
          <ProSolutionCard
            selectedLesson={selectedLesson}
            lessonEnrichment={lessonEnrichment}
            isPremium={isPremium}
            onLoadSolution={onLoadGuidedSteps}
            onOpenPaywall={onOpenPaywall}
          />
        </View>
      ) : (
        <VisualLessonPanel
          key={selectedLesson.id}
          type={selectedLesson.visual_type || "memory"}
          data={selectedLesson.visual_data}
          lesson={selectedLesson}
          testResults={testResults}
          userCode={userCode}
          liveTraceResult={liveTraceResult}
          isTracing={isTracing}
          onRunLiveTrace={onRunLiveTrace}
          onTracedLineChange={onTracedLineChange}
        />
      )}
        </>
      )}
      {(Boolean(activePracticeDrill) || activeTab === "mission") && (
        <HintAccordion
          hints={
            activePracticeDrill
              ? activePracticeDrill.hints
              : selectedLesson.hints || []
          }
        />
      )}
    </View>
  );
}

