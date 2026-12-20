import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import {
  getArticlesForSubject,
  getReadingSubjectById,
  getReadingSubjectProgress,
  READING_ARTICLES,
  READING_SUBJECTS,
  type ReadingArticle,
  type ReadingSubjectId,
  searchReadingArticles,
} from "../constants/readingLibrary";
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
import {
  getReadingLibraryState,
  READING_ARTICLE_XP,
  type ReadingLibraryProgressState,
  subscribeReadingLibrary,
  toggleReadingArticleRead,
} from "../utils/readingLibraryState";
import { playKeyClick, playSuccessChime } from "../utils/soundEffects";
import ReadingDiagramCard from "./ReadingDiagramCard";
import { StudioIcon, Text } from "./StudioIcon";

export interface ReadingLibraryScreenProps {
  onAwardReadXp: (xpEarned: number) => void;
  initialSubjectId?: ReadingSubjectId | null;
  initialArticleId?: string | null;
}

export default function ReadingLibraryScreen({
  onAwardReadXp,
  initialSubjectId = null,
  initialArticleId = null,
}: ReadingLibraryScreenProps) {
  const { colors, themeMode } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { width } = useWindowDimensions();

  const isWideDesktop = width === 0 || width >= 920;
  const isPhone = width > 0 && width < 560;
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

  const [progress, setProgress] = useState<ReadingLibraryProgressState>(() =>
    getReadingLibraryState(),
  );
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedSubjectId, setSelectedSubjectId] =
    useState<ReadingSubjectId | null>(initialSubjectId);
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(
    initialArticleId,
  );
  const [xpToast, setXpToast] = useState<string | null>(null);

  const readerScrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const unsub = subscribeReadingLibrary(setProgress);
    return () => {
      unsub();
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const totalReadCount = useMemo(
    () =>
      READING_ARTICLES.reduce(
        (sum, article) => sum + (progress.readIds[article.id] ? 1 : 0),
        0,
      ),
    [progress.readIds],
  );

  const trimmedQuery = searchQuery.trim();
  const searchResults = useMemo(
    () => searchReadingArticles(trimmedQuery),
    [trimmedQuery],
  );

  const selectedSubject = selectedSubjectId
    ? getReadingSubjectById(selectedSubjectId)
    : null;

  const subjectArticles = useMemo(
    () => (selectedSubjectId ? getArticlesForSubject(selectedSubjectId) : []),
    [selectedSubjectId],
  );

  const activeArticle: ReadingArticle | null = useMemo(() => {
    if (!selectedSubjectId) return null;
    if (selectedArticleId) {
      const found = subjectArticles.find((a) => a.id === selectedArticleId);
      if (found) return found;
    }
    return isWideDesktop ? subjectArticles[0] ?? null : null;
  }, [isWideDesktop, selectedArticleId, selectedSubjectId, subjectArticles]);

  useEffect(() => {
    if (activeArticle) {
      readerScrollRef.current?.scrollTo({ y: 0, animated: false });
    }
  }, [activeArticle]);

  const handleOpenSubject = (subjectId: ReadingSubjectId) => {
    playKeyClick();
    setSelectedSubjectId(subjectId);
    const firstArticle = getArticlesForSubject(subjectId)[0] ?? null;
    setSelectedArticleId(isWideDesktop ? firstArticle?.id ?? null : null);
  };

  const handleOpenArticle = (article: ReadingArticle) => {
    playKeyClick();
    setSelectedSubjectId(article.subjectId);
    setSelectedArticleId(article.id);
  };

  const handleBackToSubjects = () => {
    playKeyClick();
    setSelectedSubjectId(null);
    setSelectedArticleId(null);
  };

  const handleBackToSubjectList = () => {
    playKeyClick();
    setSelectedArticleId(null);
  };

  const handleToggleRead = (article: ReadingArticle) => {
    const res = toggleReadingArticleRead(article.id);
    if (res.xpAwarded > 0) {
      playSuccessChime();
      onAwardReadXp(res.xpAwarded);
      setXpToast(`+${res.xpAwarded} XP earned!`);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      toastTimerRef.current = setTimeout(() => setXpToast(null), 2400);
    } else {
      playKeyClick();
    }
  };

  // ── VIEW 1: SUBJECTS HUB (with live search) ──
  if (!selectedSubject) {
    return (
      <View testID="reading-library-screen" style={styles.root}>
        <ScrollView
          style={styles.hubScroll}
          contentContainerStyle={[
            styles.hubContent,
            isPhone && styles.hubContentPhone,
          ]}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.hubHeader}>
            <View style={styles.hubHeaderLeft}>
              <Text
                style={[styles.hubTitle, isPhone && styles.hubTitlePhone]}
              >
                Tech Reading Library
              </Text>
              <Text style={styles.hubSubtitle}>
                Visual explainers for core programming concepts and how modern
                tech works.
              </Text>
            </View>
            <View style={styles.readProgressPill}>
              <Text style={styles.readProgressText}>
                {totalReadCount} / {READING_ARTICLES.length} READ
              </Text>
            </View>
          </View>

          <View style={styles.searchBarWrap}>
            <StudioIcon name="search" size={16} />
            <TextInput
              accessibilityLabel="Search reading library concepts"
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search concepts (e.g. DNS, B-Tree, JWT, LLM, Git)..."
              placeholderTextColor={colors.textMuted}
              style={styles.searchInput}
            />
            {trimmedQuery.length > 0 ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Clear library search"
                onPress={() => {
                  playKeyClick();
                  setSearchQuery("");
                }}
                style={styles.searchClearBtn}
              >
                <Text style={styles.searchClearText}>✕</Text>
              </Pressable>
            ) : null}
          </View>

          {trimmedQuery.length > 0 ? (
            searchResults.length === 0 ? (
              <View style={styles.emptySearchBox}>
                <Text style={styles.emptySearchTitle}>
                  No articles match &ldquo;{trimmedQuery}&rdquo;
                </Text>
                <Text style={styles.emptySearchSub}>
                  Try searching for DNS, Memory, B-Tree, Git, JWT, or LLM.
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Clear search"
                  onPress={() => {
                    playKeyClick();
                    setSearchQuery("");
                  }}
                  style={styles.clearSearchCta}
                >
                  <Text style={styles.clearSearchCtaText}>Clear search</Text>
                </Pressable>
              </View>
            ) : (
              <View style={styles.searchList}>
                {searchResults.map((article) => {
                  const subj = getReadingSubjectById(article.subjectId);
                  const isRead = Boolean(progress.readIds[article.id]);
                  return (
                    <Pressable
                      key={article.id}
                      accessibilityRole="button"
                      accessibilityLabel={`Read ${article.title}`}
                      onPress={() => handleOpenArticle(article)}
                      style={({ pressed }) => [
                        styles.searchResultCard,
                        pressed && { opacity: 0.85 },
                      ]}
                    >
                      <View style={styles.searchResultTop}>
                        <View
                          style={[
                            styles.subjectBadgePill,
                            { backgroundColor: subj.accent },
                          ]}
                        >
                          <Text style={styles.subjectBadgeText}>
                            {subj.shortTitle.toUpperCase()}
                          </Text>
                        </View>
                        <Text style={styles.readTimeMeta}>
                          {article.readMinutes} MIN READ
                          {isRead ? " · ✓ READ" : ""}
                        </Text>
                      </View>
                      <View style={styles.articleCardTitleRow}>
                        <View
                          style={[
                            styles.articleCardIconBox,
                            { backgroundColor: subj.accent },
                          ]}
                        >
                          <StudioIcon name={article.icon} size={18} />
                        </View>
                        <Text style={[styles.searchResultTitle, styles.articleCardTitleFlex]}>
                          {renderInline(article.title)}
                        </Text>
                      </View>
                      <Text style={styles.searchResultTldr} numberOfLines={2}>
                        {renderInline(article.tldr)}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            )
          ) : (
            <View style={styles.subjectsGrid}>
              {READING_SUBJECTS.map((subject) => {
                const subProg = getReadingSubjectProgress(
                  subject.id,
                  progress.readIds,
                );
                const pct = Math.round(subProg.ratio * 100);
                return (
                  <Pressable
                    key={subject.id}
                    testID={`library-subject-${subject.id}`}
                    accessibilityRole="button"
                    accessibilityLabel={`Open subject ${subject.title}`}
                    onPress={() => handleOpenSubject(subject.id)}
                    style={({ pressed }) => [
                      styles.subjectCard,
                      isPhone && styles.subjectCardPhone,
                      pressed && { transform: [{ translateY: 1 }] },
                    ]}
                  >
                    <View
                      style={[
                        styles.subjectAccentBar,
                        { backgroundColor: subject.accent },
                      ]}
                    />
                    <View style={styles.subjectCardInner}>
                      <View style={styles.subjectCardTopRow}>
                        <View
                          style={[
                            styles.subjectIconBox,
                            { backgroundColor: subject.accent },
                          ]}
                        >
                          <StudioIcon name={subject.icon} size={24} />
                        </View>
                        <View style={styles.subjectTagChip}>
                          <Text style={styles.subjectTagText}>
                            {subject.badge}
                          </Text>
                        </View>
                      </View>

                      <Text style={styles.subjectTitle}>{subject.title}</Text>
                      <Text style={styles.subjectTagline}>
                        {subject.tagline}
                      </Text>

                      <View style={styles.subjectFooter}>
                        <View style={styles.subjectMetaRow}>
                          <Text style={styles.subjectCountText}>
                            {subProg.totalCount} articles
                          </Text>
                          <Text style={styles.subjectCountText}>
                            {subProg.readCount}/{subProg.totalCount} read
                          </Text>
                        </View>
                        <View style={styles.progressTrack}>
                          <View
                            style={[
                              styles.progressFill,
                              {
                                width: `${pct}%`,
                                backgroundColor: subject.accent,
                              },
                            ]}
                          />
                        </View>
                      </View>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          )}
        </ScrollView>
      </View>
    );
  }

  const subjectProg = getReadingSubjectProgress(
    selectedSubject.id,
    progress.readIds,
  );
  const activeArticleIdx = activeArticle
    ? subjectArticles.findIndex((a) => a.id === activeArticle.id)
    : -1;
  const nextArticle =
    activeArticleIdx >= 0 && activeArticleIdx < subjectArticles.length - 1
      ? subjectArticles[activeArticleIdx + 1]
      : null;

  // ── VIEW 2A: COMPACT/MOBILE SUBJECT ARTICLE LIST (before picking an article) ──
  if (!isWideDesktop && !activeArticle) {
    return (
      <View testID="reading-library-screen" style={styles.root}>
        <ScrollView
          style={styles.hubScroll}
          contentContainerStyle={[
            styles.hubContent,
            isPhone && styles.hubContentPhone,
          ]}
          showsVerticalScrollIndicator={false}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back to all subjects"
            onPress={handleBackToSubjects}
            style={styles.backBtn}
          >
            <Text style={styles.backBtnText}>← All Subjects</Text>
          </Pressable>

          <View style={styles.subjectDetailHeader}>
            <View
              style={[
                styles.subjectIconBox,
                { backgroundColor: selectedSubject.accent },
              ]}
            >
              <StudioIcon name={selectedSubject.icon} size={24} />
            </View>
            <View style={styles.subjectDetailCopy}>
              <Text style={styles.subjectDetailTitle}>
                {selectedSubject.title}
              </Text>
              <Text style={styles.subjectDetailSub}>
                {subjectProg.readCount} / {subjectProg.totalCount} read ·{" "}
                {selectedSubject.tagline}
              </Text>
            </View>
          </View>

          <View style={styles.mobileArticleList}>
            {subjectArticles.map((article, idx) => {
              const isRead = Boolean(progress.readIds[article.id]);
              return (
                <Pressable
                  key={article.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Read ${article.title}`}
                  onPress={() => handleOpenArticle(article)}
                  style={({ pressed }) => [
                    styles.searchResultCard,
                    pressed && { opacity: 0.85 },
                  ]}
                >
                  <View style={styles.searchResultTop}>
                    <Text style={styles.articleNumBadge}>
                      0{idx + 1} · {article.readMinutes} MIN READ
                    </Text>
                    {isRead ? (
                      <Text style={styles.readCheckText}>✓ READ</Text>
                    ) : null}
                  </View>
                  <View style={styles.articleCardTitleRow}>
                    <View
                      style={[
                        styles.articleCardIconBox,
                        { backgroundColor: selectedSubject.accent },
                      ]}
                    >
                      <StudioIcon name={article.icon} size={19} />
                    </View>
                    <Text style={[styles.searchResultTitle, styles.articleCardTitleFlex]}>
                      {renderInline(article.title)}
                    </Text>
                  </View>
                  <Text style={styles.searchResultTldr} numberOfLines={2}>
                    {renderInline(article.tldr)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
      </View>
    );
  }

  // ── VIEW 2B: READING PAGE (2-pane on desktop, full-screen on compact/mobile) ──
  const isCurrentRead = Boolean(
    activeArticle && progress.readIds[activeArticle.id],
  );
  const alreadyAwardedXp = Boolean(
    activeArticle && progress.xpAwardedIds[activeArticle.id],
  );

  return (
    <View testID="reading-library-screen" style={styles.root}>
      <View style={[styles.readerShell, !isWideDesktop && styles.readerShellCompact]}>
        {isWideDesktop ? (
          <View style={styles.sidebarRail}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Back to all subjects"
              onPress={handleBackToSubjects}
              style={styles.backBtn}
            >
              <Text style={styles.backBtnText}>← All Subjects</Text>
            </Pressable>

            <View style={styles.railSubjectBox}>
              <View style={styles.railSubjectTop}>
                <View
                  style={[
                    styles.railIconBox,
                    { backgroundColor: selectedSubject.accent },
                  ]}
                >
                  <StudioIcon name={selectedSubject.icon} size={19} />
                </View>
                <Text style={styles.railSubjectTitle} numberOfLines={2}>
                  {selectedSubject.title}
                </Text>
              </View>
              <Text style={styles.railProgressLabel}>
                {subjectProg.readCount} / {subjectProg.totalCount} READ
              </Text>
              <View style={styles.progressTrack}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${Math.round(subjectProg.ratio * 100)}%`,
                      backgroundColor: selectedSubject.accent,
                    },
                  ]}
                />
              </View>
            </View>

            <ScrollView
              style={styles.railList}
              contentContainerStyle={styles.railListContent}
              showsVerticalScrollIndicator={false}
            >
              {subjectArticles.map((article, idx) => {
                const isSelected = activeArticle?.id === article.id;
                const isRead = Boolean(progress.readIds[article.id]);
                return (
                  <Pressable
                    key={article.id}
                    accessibilityRole="button"
                    accessibilityLabel={`Select article ${article.title}`}
                    accessibilityState={{ selected: isSelected }}
                    onPress={() => handleOpenArticle(article)}
                    style={({ pressed }) => [
                      styles.railArticleItem,
                      isSelected && {
                        borderColor: selectedSubject.accent,
                        backgroundColor: isDark
                          ? "rgba(255,255,255,0.08)"
                          : "rgba(17,17,17,0.06)",
                      },
                      pressed && { opacity: 0.85 },
                    ]}
                  >
                    <View style={styles.railArticleTopRow}>
                      <Text style={styles.railArticleIndex}>
                        0{idx + 1} · {article.readMinutes}m
                      </Text>
                      {isRead ? (
                        <Text
                          style={[
                            styles.railReadDot,
                            { color: isDark ? selectedSubject.accent : StudioColors.ink },
                          ]}
                        >
                          ✓
                        </Text>
                      ) : null}
                    </View>
                    <View style={styles.railArticleBodyRow}>
                      <View
                        style={[
                          styles.railArticleIconBox,
                          {
                            backgroundColor: isSelected
                              ? selectedSubject.accent
                              : isDark
                                ? "rgba(255,255,255,0.14)"
                                : "rgba(17,17,17,0.08)",
                          },
                        ]}
                      >
                        <StudioIcon name={article.icon} size={15} />
                      </View>
                      <Text
                        style={[
                          styles.railArticleTitle,
                          styles.railArticleTitleFlex,
                          isSelected && styles.railArticleTitleActive,
                        ]}
                        numberOfLines={2}
                      >
                        {renderInline(article.title)}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        ) : null}

        {activeArticle ? (
          <ScrollView
            ref={readerScrollRef}
            style={styles.articleScroll}
            contentContainerStyle={[
              styles.articleScrollContent,
              isPhone && styles.articleScrollContentPhone,
            ]}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.articleInner}>
              {!isWideDesktop ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Back to ${selectedSubject.title}`}
                  onPress={handleBackToSubjectList}
                  style={styles.backBtn}
                >
                  <Text style={styles.backBtnText}>
                    ← {selectedSubject.shortTitle}
                  </Text>
                </Pressable>
              ) : null}

              <View style={styles.articleHeroHeader}>
                <View
                  testID={`article-hero-icon-${activeArticle.icon}`}
                  style={[
                    styles.articleHeroIconBox,
                    isPhone && styles.articleHeroIconBoxPhone,
                    { backgroundColor: selectedSubject.accent },
                  ]}
                >
                  <StudioIcon
                    name={activeArticle.icon}
                    size={isPhone ? 24 : 28}
                  />
                </View>
                <View style={styles.articleHeroCopy}>
                  <View style={styles.articleMetaRow}>
                    <View
                      style={[
                        styles.subjectBadgePill,
                        { backgroundColor: selectedSubject.accent },
                      ]}
                    >
                      <Text style={styles.subjectBadgeText}>
                        {selectedSubject.title.toUpperCase()}
                      </Text>
                    </View>
                    <Text style={styles.readTimeMeta}>
                      {activeArticle.readMinutes} MIN READ
                    </Text>
                  </View>

                  <Text
                    style={[
                      styles.articleTitle,
                      isPhone && styles.articleTitlePhone,
                    ]}
                  >
                    {renderInline(activeArticle.title)}
                  </Text>
                </View>
              </View>

              {/* TL;DR Callout */}
              <View
                style={[
                  styles.tldrBox,
                  { borderLeftColor: selectedSubject.accent },
                ]}
              >
                <Text style={styles.tldrLabel}>TL;DR</Text>
                <Text style={styles.tldrBody}>
                  {renderInline(activeArticle.tldr)}
                </Text>
              </View>

              {/* Prose Sections */}
              <View style={styles.sectionsStack}>
                {activeArticle.sections.map((section) => (
                  <View key={section.heading} style={styles.sectionBlock}>
                    <Text style={styles.sectionHeading}>
                      {renderInline(section.heading)}
                    </Text>
                    <Text style={styles.sectionBody}>
                      {renderInline(section.body)}
                    </Text>
                    {section.bullets && section.bullets.length > 0 ? (
                      <View style={styles.bulletsStack}>
                        {section.bullets.map((bullet) => (
                          <View key={bullet} style={styles.bulletRow}>
                            <View
                              style={[
                                styles.bulletDot,
                                { backgroundColor: selectedSubject.accent },
                              ]}
                            />
                            <Text style={styles.bulletText}>
                              {renderInline(bullet)}
                            </Text>
                          </View>
                        ))}
                      </View>
                    ) : null}
                  </View>
                ))}
              </View>

              {/* Interactive Visual Diagram */}
              <ReadingDiagramCard
                key={activeArticle.id}
                diagram={activeArticle.diagram}
                accent={selectedSubject.accent}
                articleId={activeArticle.id}
                isCompact={isPhone}
              />

              {/* Why It Matters + Common Myth */}
              <View
                style={[
                  styles.calloutsGrid,
                  isPhone && styles.calloutsGridPhone,
                ]}
              >
                <View
                  style={[
                    styles.calloutCard,
                    { borderTopColor: StudioColors.mint },
                  ]}
                >
                  <Text style={styles.calloutLabel}>WHY IT MATTERS</Text>
                  <Text style={styles.calloutBody}>
                    {renderInline(activeArticle.whyItMatters)}
                  </Text>
                </View>
                <View
                  style={[
                    styles.calloutCard,
                    { borderTopColor: StudioColors.coral },
                  ]}
                >
                  <Text style={styles.calloutLabel}>COMMON MYTH</Text>
                  <Text style={styles.calloutBody}>
                    {renderInline(activeArticle.commonMyth)}
                  </Text>
                </View>
              </View>

              {/* Footer Actions: Mark as Read (+15 XP) & Next Article */}
              <View style={styles.articleFooter}>
                <View style={styles.markReadGroup}>
                  <Pressable
                    testID="library-mark-read-btn"
                    accessibilityRole="button"
                    accessibilityLabel={
                      isCurrentRead
                        ? `Unmark ${activeArticle.title} as read`
                        : `Mark ${activeArticle.title} as read`
                    }
                    onPress={() => handleToggleRead(activeArticle)}
                    style={({ pressed }) => [
                      styles.markReadBtn,
                      isCurrentRead
                        ? styles.markReadBtnDone
                        : {
                            backgroundColor: selectedSubject.accent,
                            borderColor: StudioColors.ink,
                          },
                      pressed && { transform: [{ translateY: 1 }] },
                    ]}
                  >
                    <Text
                      style={[
                        styles.markReadBtnText,
                        !isCurrentRead && styles.markReadBtnTextDark,
                      ]}
                    >
                      {isCurrentRead
                        ? "✓ Marked as Read"
                        : alreadyAwardedXp
                          ? "Mark as Read"
                          : `Mark as Read (+${READING_ARTICLE_XP} XP)`}
                    </Text>
                  </Pressable>
                  {xpToast ? (
                    <Text style={styles.xpToastText}>{xpToast}</Text>
                  ) : null}
                </View>

                {nextArticle ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Next article: ${nextArticle.title}`}
                    onPress={() => handleOpenArticle(nextArticle)}
                    style={({ pressed }) => [
                      styles.nextArticleBtn,
                      pressed && { opacity: 0.85 },
                    ]}
                  >
                    <Text style={styles.nextArticleText} numberOfLines={1}>
                      Next: {renderInline(nextArticle.title)} →
                    </Text>
                  </Pressable>
                ) : null}
              </View>
            </View>
          </ScrollView>
        ) : null}
      </View>
    </View>
  );
}

const createStyles = (colors: StudioThemeColors, themeMode: ThemeMode) => {
  const isDark = themeMode === "dark";
  const highContrastGreen = isDark ? StudioColors.mint : colors.cardDoneBorder;

  return StyleSheet.create({
    inlineCode: {
      fontFamily: MonoFont,
      fontSize: 13,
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
    root: {
      flex: 1,
      width: "100%",
      backgroundColor: colors.bg,
    },
    hubScroll: {
      flex: 1,
      width: "100%",
    },
    hubContent: {
      width: "100%",
      maxWidth: 1140,
      alignSelf: "center",
      paddingHorizontal: 22,
      paddingTop: 24,
      paddingBottom: 64,
      gap: 20,
    },
    hubContentPhone: {
      paddingHorizontal: 14,
      paddingTop: 16,
      paddingBottom: 92,
      gap: 16,
    },
    hubHeader: {
      flexDirection: "row",
      alignItems: "flex-start",
      justifyContent: "space-between",
      flexWrap: "wrap",
      gap: 14,
    },
    hubHeaderLeft: {
      flexShrink: 1,
      gap: 6,
      maxWidth: 680,
    },
    hubTitle: {
      color: colors.textPrimary,
      fontFamily: DisplayFont,
      fontSize: 32,
      lineHeight: 38,
      fontWeight: "800",
      letterSpacing: -0.7,
    },
    hubTitlePhone: {
      fontSize: 24,
      lineHeight: 29,
    },
    hubSubtitle: {
      color: colors.textSecondary,
      fontSize: 14.5,
      lineHeight: 21,
      fontWeight: "500",
    },
    readProgressPill: {
      paddingHorizontal: 13,
      paddingVertical: 8,
      borderRadius: 999,
      borderWidth: 1.5,
      borderColor: colors.borderSubtle,
      backgroundColor: colors.surfaceElevated,
      ...HardShadowSm,
    },
    readProgressText: {
      color: colors.textPrimary,
      fontFamily: MonoFont,
      fontSize: 11.5,
      fontWeight: "900",
      letterSpacing: 0.6,
    },
    searchBarWrap: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      paddingHorizontal: 14,
      paddingVertical: Platform.OS === "web" ? 10 : 8,
      borderRadius: 12,
      borderWidth: 1.5,
      borderColor: colors.borderSubtle,
      backgroundColor: colors.surfaceElevated,
      ...GlassSurface,
    },
    searchInput: {
      flex: 1,
      color: colors.textPrimary,
      fontSize: 14,
      fontWeight: "600",
      paddingVertical: 2,
      ...Platform.select({ web: { outlineStyle: "none" } as any, default: {} }),
    },
    searchClearBtn: {
      paddingHorizontal: 6,
      paddingVertical: 2,
      ...Platform.select({ web: { cursor: "pointer" } as any, default: {} }),
    },
    searchClearText: {
      color: colors.textMuted,
      fontFamily: MonoFont,
      fontSize: 13,
      fontWeight: "900",
    },
    subjectsGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 16,
      width: "100%",
    },
    subjectCard: {
      flexGrow: 1,
      flexBasis: "30%",
      minWidth: 280,
      borderRadius: 16,
      borderWidth: 1.5,
      borderColor: isDark ? "rgba(255,255,255,0.14)" : StudioColors.ink,
      backgroundColor: colors.surfaceElevated,
      overflow: "hidden",
      ...GlassSurface,
      ...HardShadowSm,
      ...Platform.select({ web: { cursor: "pointer", userSelect: "none" } as any, default: {} }),
    },
    subjectCardPhone: {
      minWidth: "100%",
      flexBasis: "100%",
    },
    subjectAccentBar: {
      height: 5,
      width: "100%",
    },
    subjectCardInner: {
      padding: 18,
      gap: 10,
      flex: 1,
    },
    subjectCardTopRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 8,
    },
    subjectIconBox: {
      width: 42,
      height: 42,
      borderRadius: 11,
      borderWidth: 1.5,
      borderColor: StudioColors.ink,
      alignItems: "center",
      justifyContent: "center",
    },
    subjectTagChip: {
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 6,
      backgroundColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(17,17,17,0.07)",
    },
    subjectTagText: {
      color: colors.textSecondary,
      fontFamily: MonoFont,
      fontSize: 9.5,
      fontWeight: "900",
      letterSpacing: 0.6,
    },
    subjectTitle: {
      color: colors.textPrimary,
      fontFamily: DisplayFont,
      fontSize: 18,
      lineHeight: 23,
      fontWeight: "800",
    },
    subjectTagline: {
      color: colors.textSecondary,
      fontSize: 13,
      lineHeight: 19,
      fontWeight: "500",
    },
    subjectFooter: {
      marginTop: "auto",
      paddingTop: 10,
      gap: 6,
    },
    subjectMetaRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    subjectCountText: {
      color: colors.textMuted,
      fontFamily: MonoFont,
      fontSize: 10.5,
      fontWeight: "800",
    },
    progressTrack: {
      height: 6,
      width: "100%",
      borderRadius: 999,
      backgroundColor: isDark ? "rgba(255,255,255,0.09)" : "rgba(17,17,17,0.10)",
      overflow: "hidden",
    },
    progressFill: {
      height: "100%",
      borderRadius: 999,
    },
    searchList: {
      gap: 12,
    },
    mobileArticleList: {
      gap: 12,
    },
    searchResultCard: {
      padding: 16,
      borderRadius: 14,
      borderWidth: 1.5,
      borderColor: colors.borderSubtle,
      backgroundColor: colors.surfaceElevated,
      gap: 8,
      ...GlassSurface,
      ...HardShadowSm,
      ...Platform.select({ web: { cursor: "pointer", userSelect: "none" } as any, default: {} }),
    },
    searchResultTop: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      flexWrap: "wrap",
      gap: 8,
    },
    subjectBadgePill: {
      paddingHorizontal: 9,
      paddingVertical: 3,
      borderRadius: 6,
      borderWidth: 1,
      borderColor: StudioColors.ink,
    },
    subjectBadgeText: {
      color: StudioColors.ink,
      fontFamily: MonoFont,
      fontSize: 9.5,
      fontWeight: "900",
      letterSpacing: 0.6,
    },
    readTimeMeta: {
      color: colors.textMuted,
      fontFamily: MonoFont,
      fontSize: 10.5,
      fontWeight: "800",
      letterSpacing: 0.4,
    },
    articleNumBadge: {
      color: colors.textMuted,
      fontFamily: MonoFont,
      fontSize: 10.5,
      fontWeight: "900",
    },
    readCheckText: {
      color: highContrastGreen,
      fontFamily: MonoFont,
      fontSize: 10.5,
      fontWeight: "900",
    },
    searchResultTitle: {
      color: colors.textPrimary,
      fontFamily: DisplayFont,
      fontSize: 17,
      lineHeight: 22,
      fontWeight: "800",
    },
    articleCardTitleRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
    },
    articleCardIconBox: {
      width: 34,
      height: 34,
      borderRadius: 9,
      borderWidth: 1.5,
      borderColor: StudioColors.ink,
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
    },
    articleCardTitleFlex: {
      flex: 1,
    },
    searchResultTldr: {
      color: colors.textSecondary,
      fontSize: 13.5,
      lineHeight: 20,
      fontWeight: "500",
    },
    emptySearchBox: {
      padding: 28,
      borderRadius: 16,
      borderWidth: 1.5,
      borderColor: colors.borderSubtle,
      backgroundColor: colors.surfaceElevated,
      alignItems: "center",
      gap: 10,
    },
    emptySearchTitle: {
      color: colors.textPrimary,
      fontFamily: DisplayFont,
      fontSize: 17,
      fontWeight: "800",
      textAlign: "center",
    },
    emptySearchSub: {
      color: colors.textSecondary,
      fontSize: 13.5,
      textAlign: "center",
    },
    clearSearchCta: {
      marginTop: 4,
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 10,
      backgroundColor: StudioColors.yellow,
      borderWidth: 1.5,
      borderColor: StudioColors.ink,
      ...Platform.select({ web: { cursor: "pointer" } as any, default: {} }),
    },
    clearSearchCtaText: {
      color: StudioColors.ink,
      fontFamily: MonoFont,
      fontSize: 11.5,
      fontWeight: "900",
    },
    backBtn: {
      alignSelf: "flex-start",
      paddingHorizontal: 11,
      paddingVertical: 7,
      borderRadius: 9,
      borderWidth: 1,
      borderColor: colors.borderSubtle,
      backgroundColor: colors.surfaceElevated,
      ...Platform.select({ web: { cursor: "pointer", userSelect: "none" } as any, default: {} }),
    },
    backBtnText: {
      color: colors.textPrimary,
      fontFamily: MonoFont,
      fontSize: 11.5,
      fontWeight: "800",
    },
    subjectDetailHeader: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
    },
    subjectDetailCopy: {
      flex: 1,
      gap: 4,
    },
    subjectDetailTitle: {
      color: colors.textPrimary,
      fontFamily: DisplayFont,
      fontSize: 22,
      lineHeight: 27,
      fontWeight: "800",
    },
    subjectDetailSub: {
      color: colors.textSecondary,
      fontSize: 13,
      lineHeight: 18,
    },
    readerShell: {
      flex: 1,
      flexDirection: "row",
      width: "100%",
    },
    readerShellCompact: {
      flexDirection: "column",
    },
    sidebarRail: {
      width: 288,
      borderRightWidth: 1,
      borderRightColor: colors.borderSubtle,
      backgroundColor: colors.surface,
      padding: 16,
      gap: 14,
    },
    railSubjectBox: {
      padding: 12,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.borderSubtle,
      backgroundColor: colors.surfaceElevated,
      gap: 8,
    },
    railSubjectTop: {
      flexDirection: "row",
      alignItems: "center",
      gap: 9,
    },
    railIconBox: {
      width: 32,
      height: 32,
      borderRadius: 9,
      borderWidth: 1.5,
      borderColor: StudioColors.ink,
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
    },
    railSubjectTitle: {
      flex: 1,
      color: colors.textPrimary,
      fontFamily: DisplayFont,
      fontSize: 14,
      lineHeight: 18,
      fontWeight: "800",
    },
    railProgressLabel: {
      color: colors.textMuted,
      fontFamily: MonoFont,
      fontSize: 10,
      fontWeight: "900",
      letterSpacing: 0.5,
    },
    railList: {
      flex: 1,
    },
    railListContent: {
      gap: 8,
      paddingBottom: 24,
    },
    railArticleItem: {
      padding: 11,
      borderRadius: 11,
      borderWidth: 1.5,
      borderColor: colors.borderSubtle,
      backgroundColor: colors.surfaceElevated,
      gap: 4,
      ...Platform.select({ web: { cursor: "pointer", userSelect: "none" } as any, default: {} }),
    },
    railArticleTopRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    railArticleIndex: {
      color: colors.textMuted,
      fontFamily: MonoFont,
      fontSize: 10,
      fontWeight: "800",
    },
    railReadDot: {
      fontFamily: MonoFont,
      fontSize: 12,
      fontWeight: "900",
    },
    railArticleBodyRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    railArticleIconBox: {
      width: 26,
      height: 26,
      borderRadius: 7,
      borderWidth: 1.5,
      borderColor: StudioColors.ink,
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
    },
    railArticleTitle: {
      color: colors.textSecondary,
      fontSize: 13,
      lineHeight: 17,
      fontWeight: "700",
    },
    railArticleTitleFlex: {
      flex: 1,
    },
    railArticleTitleActive: {
      color: colors.textPrimary,
      fontWeight: "900",
    },
    articleScroll: {
      flex: 1,
    },
    articleScrollContent: {
      paddingHorizontal: 32,
      paddingTop: 26,
      paddingBottom: 72,
      alignItems: "center",
    },
    articleScrollContentPhone: {
      paddingHorizontal: 14,
      paddingTop: 14,
      paddingBottom: 96,
    },
    articleInner: {
      width: "100%",
      maxWidth: 760,
      gap: 20,
    },
    articleHeroHeader: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 14,
    },
    articleHeroIconBox: {
      width: 52,
      height: 52,
      borderRadius: 14,
      borderWidth: 2,
      borderColor: StudioColors.ink,
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
      ...HardShadowSm,
    },
    articleHeroIconBoxPhone: {
      width: 44,
      height: 44,
      borderRadius: 12,
    },
    articleHeroCopy: {
      flex: 1,
      minWidth: 0,
      gap: 8,
    },
    articleMetaRow: {
      flexDirection: "row",
      alignItems: "center",
      flexWrap: "wrap",
      gap: 10,
    },
    articleTitle: {
      color: colors.textPrimary,
      fontFamily: DisplayFont,
      fontSize: 30,
      lineHeight: 36,
      fontWeight: "800",
      letterSpacing: -0.6,
    },
    articleTitlePhone: {
      fontSize: 23,
      lineHeight: 28,
    },
    tldrBox: {
      padding: 16,
      borderRadius: 13,
      borderLeftWidth: 4,
      borderWidth: 1,
      borderColor: colors.borderSubtle,
      backgroundColor: colors.surfaceElevated,
      gap: 6,
      ...GlassSurface,
    },
    tldrLabel: {
      color: colors.textMuted,
      fontFamily: MonoFont,
      fontSize: 10.5,
      fontWeight: "900",
      letterSpacing: 0.8,
    },
    tldrBody: {
      color: colors.textPrimary,
      fontSize: 15,
      lineHeight: 23,
      fontWeight: "600",
    },
    sectionsStack: {
      gap: 18,
    },
    sectionBlock: {
      gap: 8,
    },
    sectionHeading: {
      color: colors.textPrimary,
      fontFamily: DisplayFont,
      fontSize: 19,
      lineHeight: 24,
      fontWeight: "800",
    },
    sectionBody: {
      color: colors.textSecondary,
      fontSize: 15,
      lineHeight: 24,
      fontWeight: "500",
    },
    bulletsStack: {
      gap: 7,
      marginTop: 4,
      paddingLeft: 4,
    },
    bulletRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 10,
    },
    bulletDot: {
      width: 7,
      height: 7,
      borderRadius: 4,
      marginTop: 8,
      flexShrink: 0,
    },
    bulletText: {
      flex: 1,
      color: colors.textPrimary,
      fontSize: 14,
      lineHeight: 21,
      fontWeight: "600",
    },
    calloutsGrid: {
      flexDirection: "row",
      gap: 14,
    },
    calloutsGridPhone: {
      flexDirection: "column",
    },
    calloutCard: {
      flex: 1,
      padding: 16,
      borderRadius: 14,
      borderTopWidth: 3.5,
      borderWidth: 1,
      borderColor: colors.borderSubtle,
      backgroundColor: colors.surfaceElevated,
      gap: 6,
      ...GlassSurface,
    },
    calloutLabel: {
      color: colors.textMuted,
      fontFamily: MonoFont,
      fontSize: 10,
      fontWeight: "900",
      letterSpacing: 0.8,
    },
    calloutBody: {
      color: colors.textPrimary,
      fontSize: 13.5,
      lineHeight: 20,
      fontWeight: "500",
    },
    articleFooter: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      flexWrap: "wrap",
      gap: 12,
      paddingTop: 14,
      borderTopWidth: 1,
      borderTopColor: colors.borderSubtle,
    },
    markReadGroup: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      flexWrap: "wrap",
    },
    markReadBtn: {
      paddingHorizontal: 16,
      paddingVertical: 11,
      borderRadius: 11,
      borderWidth: 2,
      borderColor: colors.borderSubtle,
      ...HardShadowSm,
      ...Platform.select({ web: { cursor: "pointer", userSelect: "none" } as any, default: {} }),
    },
    markReadBtnDone: {
      backgroundColor: isDark ? "rgba(110, 231, 183, 0.16)" : "rgba(110, 231, 183, 0.3)",
      borderColor: StudioColors.mint,
    },
    markReadBtnText: {
      color: colors.textPrimary,
      fontFamily: MonoFont,
      fontSize: 12,
      fontWeight: "900",
      letterSpacing: 0.4,
    },
    markReadBtnTextDark: {
      color: StudioColors.ink,
    },
    xpToastText: {
      color: highContrastGreen,
      fontFamily: MonoFont,
      fontSize: 12,
      fontWeight: "900",
    },
    nextArticleBtn: {
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderRadius: 10,
      borderWidth: 1.5,
      borderColor: colors.borderSubtle,
      backgroundColor: colors.surfaceElevated,
      maxWidth: "100%",
      ...Platform.select({ web: { cursor: "pointer", userSelect: "none" } as any, default: {} }),
    },
    nextArticleText: {
      color: colors.textPrimary,
      fontFamily: MonoFont,
      fontSize: 11.5,
      fontWeight: "800",
    },
  });
};
