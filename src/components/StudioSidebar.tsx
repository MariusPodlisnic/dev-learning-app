import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from "react-native";
import ArcadeScrollRail from "./ArcadeScrollRail";
import { Text } from "./StudioIcon";
import {
  HardShadow,
  HardShadowSm,
  MonoFont,
  StudioColors,
  StudioThemeColors,
  TrackThemes,
} from "../constants/theme";
import { useTheme, useThemedStyles } from "../constants/themeContext";
import {
  computeScrollRailMetrics,
  reconcileScrollClamp,
} from "../utils/scrollRail";
import {
  isLessonLockedForUser,
  isProTrackPreviewLesson,
  Lesson,
} from "../types/lesson";
import {
  ChapterTierMeta,
  getChapterForTrackLesson,
  isLessonInChapter,
} from "../constants/certificates";

const USE_NATIVE_DRIVER = Platform.OS !== "web";

const TRACK_SIDEBAR_META: Record<
  "python_basics" | "algorithms" | "system_design" | "sql_databases" | "backend_apis",
  { emoji: string; hook: string }
> = {
  python_basics: {
    emoji: "🐍",
    hook: "Syntax, loops & mini-apps",
  },
  algorithms: {
    emoji: "🧬",
    hook: "Patterns, Big-O & logic",
  },
  system_design: {
    emoji: "🏗️",
    hook: "Caching, queues & scale",
  },
  sql_databases: {
    emoji: "🗄️",
    hook: "Queries, joins & windows",
  },
  backend_apis: {
    emoji: "🔐",
    hook: "REST, JWT, RBAC & OWASP",
  },
};

interface StudioSidebarProps {
  isCompactStudio: boolean;
  sidebarCollapsed: boolean;
  mobileDrawerOpen: boolean;
  onCloseMobileDrawer: () => void;
  onBackToMap: () => void;
  activeTrack: string;
  isPremium: boolean;
  onSwitchTrack: (trackKey: string) => void;
  completedCount: number;
  currentLessons: Lesson[];
  progressPercent: number;
  loading: boolean;
  completedLessons: Record<string, boolean>;
  selectedLesson: Lesson | null;
  onSelectLesson: (lesson: Lesson) => void;
}

/**
 * Shared spring-lift interactive box giving sidebar items the same
 * "comes forward when cursor hovers" feel as Skill Map cards.
 */
function SidebarInteractiveBox({
  isActive,
  zBoost = 12,
  liftY = -3,
  hoverScale = 1.028,
  marginBottom = 0,
  onPress,
  style,
  children,
}: {
  isActive?: boolean;
  zBoost?: number;
  liftY?: number;
  hoverScale?: number;
  marginBottom?: number;
  onPress: () => void;
  style?: (hovered: boolean) => StyleProp<ViewStyle>;
  children: (hovered: boolean) => React.ReactNode;
}) {
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [liftAnim] = useState(() => new Animated.Value(0));
  const [scaleAnim] = useState(() => new Animated.Value(1));

  useEffect(() => {
    const targetLift = pressed ? 1 : hovered ? liftY : 0;
    const targetScale = pressed ? 0.985 : hovered ? hoverScale : 1;

    Animated.parallel([
      Animated.spring(liftAnim, {
        toValue: targetLift,
        friction: 6,
        tension: 185,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.spring(scaleAnim, {
        toValue: targetScale,
        friction: 6,
        tension: 185,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start();
  }, [hovered, pressed, liftY, hoverScale, liftAnim, scaleAnim]);

  return (
    <Animated.View
      style={{
        marginBottom,
        transform: [{ translateY: liftAnim }, { scale: scaleAnim }],
        zIndex: hovered ? zBoost : isActive ? 3 : 1,
      }}
    >
      <Pressable
        onHoverIn={() => setHovered(true)}
        onHoverOut={() => {
          setHovered(false);
          setPressed(false);
        }}
        onPressIn={() => setPressed(true)}
        onPressOut={() => setPressed(false)}
        onPress={onPress}
        style={style ? style(hovered) : undefined}
      >
        {children(hovered)}
      </Pressable>
    </Animated.View>
  );
}

function SidebarTrackButton({
  trackKey,
  isSelected,
  isTrackLocked,
  onPress,
  styles,
}: {
  trackKey:
    | "python_basics"
    | "algorithms"
    | "system_design"
    | "sql_databases"
    | "backend_apis";
  isSelected: boolean;
  isTrackLocked: boolean;
  onPress: () => void;
  styles: ReturnType<typeof getStyles>;
}) {
  const meta = TrackThemes[trackKey];
  const extra = TRACK_SIDEBAR_META[trackKey];

  return (
    <SidebarInteractiveBox
      isActive={isSelected}
      zBoost={15}
      liftY={-3.5}
      hoverScale={1.03}
      marginBottom={8}
      onPress={onPress}
      style={(hovered) => [
        styles.trackTab,
        isSelected && [
          styles.activeTrackTab,
          { backgroundColor: meta.stickerBg },
        ],
        hovered &&
          !isSelected && [
            styles.trackTabHovered,
            { borderColor: meta.stickerBg },
          ],
        hovered && isSelected && styles.trackTabActiveHovered,
      ]}
    >
      {(hovered) => (
        <View style={styles.trackTabInnerRow}>
          <View
            style={[
              styles.trackIconBadge,
              {
                backgroundColor: isSelected ? StudioColors.ink : meta.stickerBg,
              },
            ]}
          >
            <Text style={styles.trackIconEmoji}>{extra.emoji}</Text>
            <Text
              style={[
                styles.trackIconCode,
                isSelected && { color: meta.stickerBg },
              ]}
            >
              {meta.icon}
            </Text>
          </View>

          <View style={styles.trackTextCol}>
            <View style={styles.trackTitleRow}>
              <Text
                style={[
                  styles.trackTabText,
                  isSelected && {
                    color: StudioColors.ink,
                    fontWeight: "900",
                  },
                ]}
                numberOfLines={1}
              >
                {meta.label}
              </Text>
              {isTrackLocked ? (
                <View style={styles.sidebarProPill}>
                  <Text style={styles.sidebarProText}>PRO</Text>
                </View>
              ) : isSelected ? (
                <View style={styles.trackActiveDot}>
                  <Text style={styles.trackActiveDotText}>ON</Text>
                </View>
              ) : null}
            </View>
            <Text
              style={[
                styles.trackHookText,
                isSelected && { color: "rgba(17, 17, 17, 0.78)" },
              ]}
              numberOfLines={1}
            >
              {extra.hook}
            </Text>
          </View>

          <Text
            style={[
              styles.trackArrow,
              isSelected && { color: StudioColors.ink },
              hovered && !isSelected && { color: meta.stickerBg },
            ]}
          >
            →
          </Text>
        </View>
      )}
    </SidebarInteractiveBox>
  );
}

function SidebarModuleItem({
  lesson,
  index,
  chapter,
  isCompleted,
  isLocked,
  isFreeProPreview,
  isActive,
  accentBg,
  onPress,
  styles,
}: {
  lesson: Lesson;
  index: number;
  chapter?: ChapterTierMeta;
  isCompleted: boolean;
  isLocked: boolean;
  isFreeProPreview: boolean;
  isActive: boolean;
  accentBg: string;
  onPress: () => void;
  styles: ReturnType<typeof getStyles>;
}) {
  const { colors } = useTheme();
  const isRecap = Boolean(lesson.is_recap);
  return (
    <SidebarInteractiveBox
      isActive={isActive}
      zBoost={isRecap ? 14 : 12}
      liftY={-3}
      hoverScale={1.026}
      marginBottom={isRecap ? 10 : 6}
      onPress={onPress}
      style={(hovered) => [
        styles.lessonCard,
        isRecap && styles.recapLessonCard,
        isCompleted && !isActive && styles.lessonCardCompleted,
        isRecap && isCompleted && !isActive && styles.recapLessonCardCompleted,
        isActive && [
          styles.activeLessonCard,
          { backgroundColor: isRecap ? StudioColors.yellow : accentBg },
        ],
        hovered &&
          !isActive && [
            styles.lessonCardHovered,
            {
              borderColor: isRecap
                ? StudioColors.yellow
                : isCompleted
                  ? colors.cardDoneBorder
                  : accentBg,
            },
          ],
        hovered && isActive && styles.activeLessonCardHovered,
      ]}
    >
      {() => (
        <View style={styles.lessonCardLeft}>
          <View
            style={[
              styles.stepCircle,
              isRecap && !isCompleted && !isActive && styles.stepCircleRecap,
              isCompleted && !isActive && styles.stepCircleCompleted,
              !isCompleted &&
                isActive && {
                  backgroundColor: StudioColors.ink,
                  borderColor: StudioColors.ink,
                },
              isCompleted && isActive && styles.stepCircleCompletedActive,
            ]}
          >
            <Text
              style={[
                styles.stepCircleText,
                isRecap && !isCompleted && !isActive && styles.stepCircleTextRecap,
                isCompleted && !isActive && styles.stepCircleTextCompleted,
                !isCompleted &&
                  isActive && { color: isRecap ? StudioColors.yellow : accentBg },
                isCompleted && isActive && styles.stepCircleTextCompletedActive,
              ]}
            >
              {isLocked
                ? "🔒"
                : isCompleted
                  ? "✓"
                  : isRecap
                    ? "🏆"
                    : String(index + 1).padStart(2, "0")}
            </Text>
          </View>

          <View style={styles.lessonTitleCol}>
            {isRecap && (
              <Text
                style={[
                  styles.recapEyebrowText,
                  isActive && { color: StudioColors.ink },
                ]}
                numberOfLines={1}
              >
                ★ CH {chapter?.roman || lesson.recap_chapter || ""} RECAP BOSS
              </Text>
            )}
            <Text
              style={[
                styles.lessonTitle,
                isRecap && styles.recapLessonTitle,
                isCompleted && !isActive && styles.completedLessonTitle,
                isActive && styles.activeLessonTitle,
              ]}
              numberOfLines={2}
            >
              {lesson.title}
            </Text>
          </View>

          {isCompleted && isActive && (
            <View style={styles.activeSolvedPill}>
              <Text style={styles.activeSolvedPillText}>SOLVED</Text>
            </View>
          )}
          {!isCompleted && isFreeProPreview && (
            <View style={styles.sidebarFreePreviewPill}>
              <Text style={styles.sidebarProText}>FREE TRY</Text>
            </View>
          )}
          {!isCompleted && isRecap && !isLocked && !isFreeProPreview && !isActive && (
            <View style={styles.sidebarRecapBossPill}>
              <Text style={styles.sidebarRecapBossText}>RECAP</Text>
            </View>
          )}
          {isLocked && (
            <View style={styles.sidebarProPill}>
              <Text style={styles.sidebarProText}>PRO</Text>
            </View>
          )}
        </View>
      )}
    </SidebarInteractiveBox>
  );
}

interface SidebarCurriculumScrollPaneProps {
  onCloseMobileDrawer: () => void;
  onBackToMap: () => void;
  activeTrack: string;
  isPremium: boolean;
  onSwitchTrack: (trackKey: string) => void;
  completedCount: number;
  currentLessons: Lesson[];
  progressPercent: number;
  loading: boolean;
  completedLessons: Record<string, boolean>;
  selectedLesson: Lesson | null;
  onSelectLesson: (lesson: Lesson) => void;
  styles: ReturnType<typeof getStyles>;
}

export function SidebarCurriculumScrollPane({
  onCloseMobileDrawer,
  onBackToMap,
  activeTrack,
  isPremium,
  onSwitchTrack,
  completedCount,
  currentLessons,
  progressPercent,
  loading,
  completedLessons,
  selectedLesson,
  onSelectLesson,
  styles,
}: SidebarCurriculumScrollPaneProps) {
  const { colors } = useTheme();
  const currentTrackTheme =
    TrackThemes[activeTrack] || TrackThemes.python_basics;

  const scrollViewRef = useRef<React.ComponentRef<typeof ScrollView> | null>(
    null,
  );
  const [scrollOffset, setScrollOffset] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(0);
  const [contentHeight, setContentHeight] = useState(0);

  const scrollOffsetRef = useRef(0);
  const viewportHeightRef = useRef(0);
  const contentHeightRef = useRef(0);
  const maxScrollOffsetRef = useRef(0);

  const railInset = 10;
  const maxScrollOffset =
    viewportHeight > 0 && contentHeight > 0
      ? Math.max(0, contentHeight - viewportHeight)
      : 0;
  const clampedScrollOffset =
    viewportHeight > 0 && contentHeight > 0
      ? Math.min(Math.max(0, scrollOffset), maxScrollOffset)
      : 0;

  const railMetrics = useMemo(
    () =>
      computeScrollRailMetrics({
        viewportHeight,
        contentHeight,
        scrollOffset: clampedScrollOffset,
        trackHeight: Math.max(0, viewportHeight - railInset * 2),
      }),
    [viewportHeight, contentHeight, clampedScrollOffset],
  );

  const syncBounds = useCallback((nextViewport: number, nextContent: number) => {
    const result = reconcileScrollClamp({
      scrollOffset: scrollOffsetRef.current,
      prevMaxScrollOffset: maxScrollOffsetRef.current,
      nextViewportHeight: nextViewport,
      nextContentHeight: nextContent,
    });
    maxScrollOffsetRef.current = result.nextMaxScrollOffset;
    if (result.shouldSyncNativeScroll) {
      scrollOffsetRef.current = result.clampedScrollOffset;
      setScrollOffset(result.clampedScrollOffset);
      scrollViewRef.current?.scrollTo({
        y: result.clampedScrollOffset,
        animated: false,
      });
    } else if (
      nextViewport > 0 &&
      nextContent > 0 &&
      scrollOffsetRef.current > result.nextMaxScrollOffset
    ) {
      scrollOffsetRef.current = result.clampedScrollOffset;
      setScrollOffset(result.clampedScrollOffset);
    }
  }, []);

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const nextY = event.nativeEvent.contentOffset.y;
      scrollOffsetRef.current = nextY;
      setScrollOffset(nextY);
    },
    [],
  );

  const handleViewportLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const nextHeight = event.nativeEvent.layout.height;
      if (Math.abs(viewportHeightRef.current - nextHeight) <= 0.5) return;
      viewportHeightRef.current = nextHeight;
      setViewportHeight(nextHeight);
      syncBounds(nextHeight, contentHeightRef.current);
    },
    [syncBounds],
  );

  const handleContentSizeChange = useCallback(
    (_w: number, nextHeight: number) => {
      if (Math.abs(contentHeightRef.current - nextHeight) <= 0.5) return;
      contentHeightRef.current = nextHeight;
      setContentHeight(nextHeight);
      syncBounds(viewportHeightRef.current, nextHeight);
    },
    [syncBounds],
  );

  const handleRequestScrollTo = useCallback((offsetY: number) => {
    scrollOffsetRef.current = offsetY;
    setScrollOffset(offsetY);
    scrollViewRef.current?.scrollTo({ y: offsetY, animated: false });
  }, []);

  const webScrollProps =
    Platform.OS === "web"
      ? ({ dataSet: { arcadeScrollHidden: "true" } } as any)
      : {};

  return (
    <View style={styles.sidebarScrollShell} onLayout={handleViewportLayout}>
      <ScrollView
        ref={scrollViewRef}
        style={styles.sidebarScrollView}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={handleScroll}
        onContentSizeChange={handleContentSizeChange}
        contentContainerStyle={styles.sidebarScrollContent}
        {...webScrollProps}
      >
        <SidebarInteractiveBox
          liftY={-2.5}
          hoverScale={1.02}
          marginBottom={16}
          onPress={() => {
            onCloseMobileDrawer();
            onBackToMap();
          }}
          style={(hovered) => [
            styles.backToMapBtn,
            hovered && styles.backToMapBtnHovered,
          ]}
        >
          {() => <Text style={styles.backToMapText}>← BACK TO SKILL MAP</Text>}
        </SidebarInteractiveBox>

        <Text style={styles.sectionTitle}>SWITCH TRACK</Text>
        {(
          [
            "python_basics",
            "algorithms",
            "system_design",
            "sql_databases",
            "backend_apis",
          ] as const
        ).map((tKey) => {
          const meta = TrackThemes[tKey];
          const isSelected = activeTrack === tKey;
          const isTrackLocked = meta.isPro && !isPremium;
          return (
            <SidebarTrackButton
              key={tKey}
              trackKey={tKey}
              isSelected={isSelected}
              isTrackLocked={isTrackLocked}
              onPress={() => onSwitchTrack(tKey)}
              styles={styles}
            />
          );
        })}

        <View style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressTitle}>
              {completedCount} of {currentLessons.length} Solved
            </Text>
            <Text style={styles.progressPercent}>{progressPercent}%</Text>
          </View>
          <View style={styles.progressBarTrack}>
            <View
              style={[
                styles.progressBarFill,
                {
                  width: `${Math.max(progressPercent, 4)}%`,
                  backgroundColor: StudioColors.mint,
                },
              ]}
            />
          </View>
        </View>

        <Text style={[styles.sectionTitle, { marginTop: 18 }]}>
          CHAPTERS & MODULES
        </Text>

        <View style={styles.modulesList}>
          {loading ? (
            <ActivityIndicator
              color={colors.textPrimary}
              style={{ marginTop: 12 }}
            />
          ) : (
            (() => {
              let regularSeq = 0;
              return currentLessons.map((lesson, idx) => {
                const chapter = getChapterForTrackLesson(activeTrack, lesson);
                const prevChapter =
                  idx > 0
                    ? getChapterForTrackLesson(
                        activeTrack,
                        currentLessons[idx - 1],
                      )
                    : null;
                const isFirstOfChapter =
                  !prevChapter || prevChapter.id !== chapter.id;

                const chapterLessons = isFirstOfChapter
                  ? currentLessons.filter((item) =>
                      isLessonInChapter(item, chapter),
                    )
                  : [];
                const chapterDoneCount = chapterLessons.filter((item) =>
                  Boolean(completedLessons[item.id]),
                ).length;
                const isChapterCleared =
                  chapterLessons.length > 0 &&
                  chapterDoneCount === chapterLessons.length;

                if (!lesson.is_recap) {
                  regularSeq += 1;
                }

                const isCompleted = Boolean(completedLessons[lesson.id]);
                const isLocked = isLessonLockedForUser(lesson, isPremium);
                const isFreeProPreview =
                  isProTrackPreviewLesson(lesson) && !isPremium;
                const isActive = selectedLesson?.id === lesson.id;

                return (
                  <React.Fragment key={lesson.id}>
                    {isFirstOfChapter && (
                      <View
                        style={[
                          styles.sidebarChapterBanner,
                          idx > 0 && { marginTop: 10 },
                          isChapterCleared &&
                            styles.sidebarChapterBannerCleared,
                        ]}
                      >
                        <View
                          style={[
                            styles.sidebarChapterAccentBar,
                            {
                              backgroundColor: isChapterCleared
                                ? StudioColors.mint
                                : currentTrackTheme.stickerBg,
                            },
                          ]}
                        />
                        <View style={styles.sidebarChapterBody}>
                          <View style={styles.sidebarChapterTopRow}>
                            <View style={styles.sidebarChapterRomanPill}>
                              <Text style={styles.sidebarChapterRomanText}>
                                CH {chapter.roman}
                              </Text>
                            </View>
                            <View
                              style={[
                                styles.sidebarChapterProgressPill,
                                isChapterCleared &&
                                  styles.sidebarChapterProgressPillCleared,
                              ]}
                            >
                              <Text
                                style={[
                                  styles.sidebarChapterProgressText,
                                  isChapterCleared && {
                                    color: StudioColors.ink,
                                  },
                                ]}
                              >
                                {isChapterCleared
                                  ? `★ ${chapterDoneCount}/${chapterLessons.length} ✓`
                                  : `${chapterDoneCount}/${chapterLessons.length}`}
                              </Text>
                            </View>
                          </View>
                          <Text
                            style={styles.sidebarChapterTitle}
                            numberOfLines={1}
                          >
                            {chapter.title}
                          </Text>
                          <Text
                            style={styles.sidebarChapterSub}
                            numberOfLines={1}
                          >
                            {chapter.subtitle}
                          </Text>
                        </View>
                      </View>
                    )}

                    <SidebarModuleItem
                      lesson={lesson}
                      index={regularSeq - 1}
                      chapter={chapter}
                      isCompleted={isCompleted}
                      isLocked={isLocked}
                      isFreeProPreview={isFreeProPreview}
                      isActive={isActive}
                      accentBg={currentTrackTheme.stickerBg}
                      onPress={() => onSelectLesson(lesson)}
                      styles={styles}
                    />
                  </React.Fragment>
                );
              });
            })()
          )}
        </View>
      </ScrollView>

      {railMetrics.showTopFade && (
        <View
          pointerEvents="none"
          style={[
            styles.scrollEdgeFade,
            styles.scrollEdgeFadeTop,
            Platform.OS === "web"
              ? ({
                  backgroundImage: `linear-gradient(to bottom, ${colors.surface}, transparent)`,
                } as any)
              : { backgroundColor: colors.surface, opacity: 0.72 },
          ]}
        />
      )}

      {railMetrics.showBottomFade && (
        <View
          pointerEvents="none"
          style={[
            styles.scrollEdgeFade,
            styles.scrollEdgeFadeBottom,
            Platform.OS === "web"
              ? ({
                  backgroundImage: `linear-gradient(to top, ${colors.surface}, transparent)`,
                } as any)
              : { backgroundColor: colors.surface, opacity: 0.72 },
          ]}
        />
      )}

      <ArcadeScrollRail
        viewportHeight={viewportHeight}
        contentHeight={contentHeight}
        scrollOffset={clampedScrollOffset}
        accentColor={currentTrackTheme.stickerBg}
        onRequestScrollTo={handleRequestScrollTo}
        topInset={railInset}
        bottomInset={railInset}
        testID="studio-sidebar-scroll-rail"
      />
    </View>
  );
}

export default function StudioSidebar({
  isCompactStudio,
  sidebarCollapsed,
  mobileDrawerOpen,
  onCloseMobileDrawer,
  onBackToMap,
  activeTrack,
  isPremium,
  onSwitchTrack,
  completedCount,
  currentLessons,
  progressPercent,
  loading,
  completedLessons,
  selectedLesson,
  onSelectLesson,
}: StudioSidebarProps) {
  const styles = useThemedStyles(getStyles);

  const paneProps: SidebarCurriculumScrollPaneProps = {
    onCloseMobileDrawer,
    onBackToMap,
    activeTrack,
    isPremium,
    onSwitchTrack,
    completedCount,
    currentLessons,
    progressPercent,
    loading,
    completedLessons,
    selectedLesson,
    onSelectLesson,
    styles,
  };

  return (
    <>
      {!isCompactStudio && !sidebarCollapsed && (
        <View style={styles.sidebar}>
          <SidebarCurriculumScrollPane {...paneProps} />
        </View>
      )}

      {isCompactStudio && mobileDrawerOpen && (
        <View style={styles.drawerOverlay}>
          <View style={styles.mobileDrawer}>
            <View style={styles.drawerHeader}>
              <Text style={styles.drawerTitle}>Curriculum Modules</Text>
              <Pressable
                style={styles.drawerCloseBtn}
                onPress={onCloseMobileDrawer}
              >
                <Text style={styles.drawerCloseText}>✕</Text>
              </Pressable>
            </View>
            <SidebarCurriculumScrollPane {...paneProps} />
          </View>
          <Pressable
            style={styles.drawerBackdrop}
            onPress={onCloseMobileDrawer}
          />
        </View>
      )}
    </>
  );
}

const getStyles = (StudioColors: StudioThemeColors) =>
  StyleSheet.create({
    sidebar: {
      width: 280,
      borderRightWidth: 2,
      borderRightColor: StudioColors.border,
      backgroundColor: StudioColors.surface,
      overflow: "hidden",
    },
    sidebarScrollShell: {
      flex: 1,
      position: "relative",
      overflow: "hidden",
    },
    sidebarScrollView: {
      flex: 1,
    },
    sidebarScrollContent: {
      paddingTop: 14,
      paddingBottom: 22,
      paddingLeft: 14,
      paddingRight: 26,
    },
    scrollEdgeFade: {
      position: "absolute",
      left: 0,
      right: 22,
      height: 22,
      zIndex: 20,
    },
    scrollEdgeFadeTop: {
      top: 0,
    },
    scrollEdgeFadeBottom: {
      bottom: 0,
    },
    drawerOverlay: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      zIndex: 250,
      flexDirection: "row",
    },
    mobileDrawer: {
      width: 292,
      maxWidth: "86%",
      backgroundColor: StudioColors.surface,
      borderRightWidth: 2,
      borderRightColor: StudioColors.border,
      overflow: "hidden",
      zIndex: 252,
    },
    drawerBackdrop: {
      flex: 1,
      backgroundColor: "rgba(17, 17, 17, 0.55)",
      zIndex: 251,
    },
    drawerHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: 14,
      paddingTop: 14,
      paddingBottom: 10,
      borderBottomWidth: 2,
      borderBottomColor: StudioColors.border,
    },
    drawerTitle: {
      color: StudioColors.textPrimary,
      fontSize: 16,
      fontWeight: "900",
    },
    drawerCloseBtn: {
      width: 28,
      height: 28,
      borderRadius: 6,
      backgroundColor: StudioColors.bg,
      borderWidth: 1.5,
      borderColor: StudioColors.border,
      justifyContent: "center",
      alignItems: "center",
    },
    drawerCloseText: {
      color: StudioColors.textPrimary,
      fontSize: 12,
      fontWeight: "900",
    },
    backToMapBtn: {
      backgroundColor: StudioColors.bg,
      paddingVertical: 9,
      paddingHorizontal: 12,
      borderRadius: 7,
      borderWidth: 1.5,
      borderColor: StudioColors.border,
      alignItems: "center",
      ...HardShadowSm,
      ...Platform.select({ web: { cursor: "pointer", userSelect: "none" } }),
    },
    backToMapBtnHovered: {
      backgroundColor: StudioColors.surfaceElevated,
      ...HardShadow,
    },
    backToMapText: {
      color: StudioColors.textPrimary,
      fontSize: 10,
      fontWeight: "900",
      fontFamily: MonoFont,
      letterSpacing: 0.7,
    },
    sectionTitle: {
      color: StudioColors.textMuted,
      fontSize: 10,
      fontWeight: "900",
      marginBottom: 8,
      letterSpacing: 1.2,
      fontFamily: MonoFont,
    },
    trackTab: {
      paddingVertical: 9,
      paddingHorizontal: 10,
      borderRadius: 8,
      backgroundColor: StudioColors.bg,
      borderWidth: 1.5,
      borderColor: StudioColors.border,
      ...Platform.select({ web: { cursor: "pointer", userSelect: "none" } }),
    },
    trackTabHovered: {
      backgroundColor: StudioColors.surfaceElevated,
      ...HardShadowSm,
    },
    activeTrackTab: {
      borderColor: StudioColors.ink,
      borderWidth: 2,
      ...HardShadowSm,
    },
    trackTabActiveHovered: {
      ...HardShadow,
    },
    trackTabInnerRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 9,
    },
    trackIconBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 3,
      paddingHorizontal: 6,
      paddingVertical: 4,
      borderRadius: 6,
      borderWidth: 1.5,
      borderColor: StudioColors.ink,
    },
    trackIconEmoji: {
      fontSize: 11,
    },
    trackIconCode: {
      color: StudioColors.ink,
      fontSize: 9,
      fontWeight: "900",
      fontFamily: MonoFont,
      letterSpacing: 0.4,
    },
    trackTextCol: {
      flex: 1,
      minWidth: 0,
    },
    trackTitleRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
    },
    trackTabText: {
      color: StudioColors.textPrimary,
      fontSize: 12,
      fontWeight: "800",
      flexShrink: 1,
    },
    trackHookText: {
      color: StudioColors.textMuted,
      fontSize: 10,
      fontWeight: "600",
      marginTop: 1,
    },
    trackActiveDot: {
      backgroundColor: StudioColors.ink,
      paddingHorizontal: 5,
      paddingVertical: 1,
      borderRadius: 3,
    },
    trackActiveDotText: {
      color: StudioColors.lime,
      fontSize: 8,
      fontWeight: "900",
      fontFamily: MonoFont,
      letterSpacing: 0.5,
    },
    trackArrow: {
      color: StudioColors.textMuted,
      fontSize: 13,
      fontWeight: "900",
      fontFamily: MonoFont,
    },
    progressCard: {
      backgroundColor: StudioColors.bg,
      padding: 11,
      borderRadius: 8,
      borderWidth: 1.5,
      borderColor: StudioColors.border,
      marginTop: 6,
      ...HardShadowSm,
    },
    progressHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: 7,
    },
    progressTitle: {
      color: StudioColors.textPrimary,
      fontSize: 11,
      fontWeight: "800",
    },
    progressPercent: {
      color: StudioColors.textPrimary,
      fontSize: 11,
      fontWeight: "900",
      fontFamily: MonoFont,
    },
    progressBarTrack: {
      height: 8,
      backgroundColor: StudioColors.surface,
      borderRadius: 4,
      borderWidth: 1.5,
      borderColor: StudioColors.border,
      overflow: "hidden",
    },
    progressBarFill: {
      height: "100%",
      backgroundColor: StudioColors.mint,
      borderRightWidth: 1.5,
      borderRightColor: StudioColors.ink,
    },
    modulesList: {
      paddingTop: 2,
    },
    lessonCard: {
      paddingVertical: 9,
      paddingHorizontal: 10,
      borderRadius: 7,
      backgroundColor: StudioColors.bg,
      flexDirection: "row",
      alignItems: "center",
      borderWidth: 1.5,
      borderColor: StudioColors.borderSubtle,
      ...Platform.select({ web: { cursor: "pointer", userSelect: "none" } }),
    },
    lessonCardCompleted: {
      backgroundColor: StudioColors.cardDoneBg,
      borderColor: StudioColors.cardDoneBorder,
    },
    lessonCardHovered: {
      backgroundColor: StudioColors.surfaceElevated,
      ...HardShadowSm,
    },
    activeLessonCard: {
      borderColor: StudioColors.ink,
      borderWidth: 2,
      ...HardShadowSm,
    },
    activeLessonCardHovered: {
      ...HardShadow,
    },
    lessonCardLeft: {
      flexDirection: "row",
      alignItems: "center",
      gap: 9,
      flex: 1,
    },
    stepCircle: {
      width: 25,
      height: 25,
      borderRadius: 6,
      backgroundColor: StudioColors.surface,
      borderWidth: 1.5,
      borderColor: StudioColors.border,
      justifyContent: "center",
      alignItems: "center",
    },
    stepCircleCompleted: {
      backgroundColor: StudioColors.emeraldLight,
      borderColor: StudioColors.ink,
    },
    stepCircleCompletedActive: {
      backgroundColor: "#059669",
      borderColor: StudioColors.ink,
      borderWidth: 1.5,
    },
    stepCircleText: {
      color: StudioColors.textPrimary,
      fontSize: 10,
      fontWeight: "900",
      fontFamily: MonoFont,
    },
    stepCircleTextCompleted: {
      color: StudioColors.ink,
      fontSize: 12,
    },
    stepCircleTextCompletedActive: {
      color: "#FFFFFF",
      fontSize: 12,
    },
    lessonTitle: {
      color: StudioColors.textSecondary,
      fontSize: 12,
      fontWeight: "700",
      flex: 1,
    },
    completedLessonTitle: {
      color: StudioColors.textPrimary,
    },
    activeLessonTitle: {
      color: StudioColors.ink,
      fontWeight: "900",
    },
    activeSolvedPill: {
      backgroundColor: StudioColors.ink,
      paddingHorizontal: 5,
      paddingVertical: 2,
      borderRadius: 4,
      borderWidth: 1,
      borderColor: StudioColors.ink,
    },
    activeSolvedPillText: {
      color: StudioColors.mint,
      fontSize: 8,
      fontWeight: "900",
      fontFamily: MonoFont,
      letterSpacing: 0.4,
    },
    sidebarProPill: {
      backgroundColor: StudioColors.pink,
      borderWidth: 1,
      borderColor: StudioColors.ink,
      paddingHorizontal: 5,
      paddingVertical: 1,
      borderRadius: 3,
    },
    sidebarFreePreviewPill: {
      backgroundColor: StudioColors.lime,
      borderWidth: 1,
      borderColor: StudioColors.ink,
      paddingHorizontal: 5,
      paddingVertical: 1,
      borderRadius: 3,
    },
    sidebarProText: {
      color: StudioColors.ink,
      fontSize: 8,
      fontWeight: "900",
      fontFamily: MonoFont,
    },
    sidebarChapterBanner: {
      flexDirection: "row",
      backgroundColor: StudioColors.surface,
      borderWidth: 1.5,
      borderColor: StudioColors.border,
      borderRadius: 8,
      marginBottom: 7,
      overflow: "hidden",
      ...HardShadowSm,
    },
    sidebarChapterBannerCleared: {
      backgroundColor: StudioColors.cardDoneBg,
      borderColor: StudioColors.mint,
    },
    sidebarChapterAccentBar: {
      width: 5,
    },
    sidebarChapterBody: {
      flex: 1,
      paddingHorizontal: 9,
      paddingVertical: 7,
      gap: 2,
    },
    sidebarChapterTopRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 6,
    },
    sidebarChapterRomanPill: {
      backgroundColor: StudioColors.ink,
      paddingHorizontal: 6,
      paddingVertical: 1.5,
      borderRadius: 4,
    },
    sidebarChapterRomanText: {
      color: StudioColors.yellow,
      fontSize: 8.5,
      fontWeight: "900",
      fontFamily: MonoFont,
      letterSpacing: 0.6,
    },
    sidebarChapterProgressPill: {
      backgroundColor: StudioColors.bg,
      borderWidth: 1,
      borderColor: StudioColors.border,
      paddingHorizontal: 6,
      paddingVertical: 1,
      borderRadius: 4,
    },
    sidebarChapterProgressPillCleared: {
      backgroundColor: StudioColors.mint,
      borderColor: StudioColors.ink,
    },
    sidebarChapterProgressText: {
      color: StudioColors.textSecondary,
      fontSize: 8.5,
      fontWeight: "900",
      fontFamily: MonoFont,
    },
    sidebarChapterTitle: {
      color: StudioColors.textPrimary,
      fontSize: 11.5,
      fontWeight: "900",
      marginTop: 2,
    },
    sidebarChapterSub: {
      color: StudioColors.textMuted,
      fontSize: 9.5,
      fontWeight: "600",
    },
    recapLessonCard: {
      backgroundColor: "rgba(251, 191, 36, 0.10)",
      borderColor: StudioColors.yellow,
      borderWidth: 1.5,
    },
    recapLessonCardCompleted: {
      backgroundColor: StudioColors.cardDoneBg,
      borderColor: StudioColors.mint,
    },
    stepCircleRecap: {
      backgroundColor: StudioColors.yellow,
      borderColor: StudioColors.ink,
    },
    stepCircleTextRecap: {
      color: StudioColors.ink,
      fontSize: 12,
    },
    lessonTitleCol: {
      flex: 1,
      minWidth: 0,
      gap: 2,
    },
    recapEyebrowText: {
      color: StudioColors.yellow,
      fontSize: 8.5,
      fontWeight: "900",
      fontFamily: MonoFont,
      letterSpacing: 0.5,
    },
    recapLessonTitle: {
      fontWeight: "900",
    },
    sidebarRecapBossPill: {
      backgroundColor: StudioColors.yellow,
      borderWidth: 1,
      borderColor: StudioColors.ink,
      paddingHorizontal: 5,
      paddingVertical: 1.5,
      borderRadius: 3,
    },
    sidebarRecapBossText: {
      color: StudioColors.ink,
      fontSize: 8,
      fontWeight: "900",
      fontFamily: MonoFont,
      letterSpacing: 0.4,
    },
  });
