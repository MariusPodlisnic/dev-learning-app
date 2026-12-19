import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import {
  ChapterTierMeta,
  getChapterForTrackLesson,
  isLessonInChapter,
} from "../constants/certificates";
import {
  HardShadow,
  HardShadowSm,
  MonoFont,
  StudioColors,
  StudioThemeColors,
} from "../constants/theme";
import { useTheme, useThemedStyles } from "../constants/themeContext";
import {
  getLessonStageProgress,
  getLessonStarRating,
  isLessonLockedForUser,
  isProTrackPreviewLesson,
} from "../types/lesson";
import {
  type AstralStarGraph,
  type AstralStarNode,
  buildAstralStarGraph,
  clampAstralCamera,
  getAstralAncestors,
  getAstralPalette,
} from "../utils/astralChartGeometry";
import {
  type ChapterAwakeningFx,
  createSupernovaFx,
  evaluateSupernovaComet,
  getConstellationFigure,
  projectRadarPoint,
  radarPointToWorld,
  type SupernovaFx,
} from "../utils/astralConstellationArt";
import {
  type AstralCursorState,
  clearAstralCursor,
  createAstralCursorState,
  setAstralCursorDragging,
  setAstralCursorHover,
  stepAstralCursor,
  triggerAstralCursorClick,
  updateAstralCursorPointer,
} from "../utils/astralCursorState";
import { playKeyClick, playSuccessChime } from "../utils/soundEffects";
import {
  getDifficultyColor,
  getShortLessonSummary,
} from "./RoadmapSubcomponents";
import type { Lesson } from "./RoadmapTree";
import { StudioIcon, type StudioIconName, Text } from "./StudioIcon";

export interface AstralTrackTabItem {
  key: string;
  label: string;
  shortLabel: string;
  accent: string;
  doneCount: number;
  totalCount: number;
  isLocked: boolean;
}

interface RoadmapAstralChartProps {
  activeTrack: string;
  trackLabel: string;
  trackAccent: string;
  trackLessons: Lesson[];
  chapters: ChapterTierMeta[];
  tracks?: AstralTrackTabItem[];
  onSelectTrack?: (trackKey: string) => void;
  completedLessons: Record<string, boolean>;
  completedChallenges: Record<string, boolean>;
  peekedSolutions: Record<string, boolean>;
  dueReviewIdSet: Set<string>;
  claimedChapters: Record<string, boolean>;
  isPremium: boolean;
  nextUpLesson: Lesson | null;
  onSelectLesson: (lesson: Lesson) => void;
  onClaimChapterBonus?: (chapterKey: string, bonusXp: number) => void;
  onOpenChapterCertificate?: (
    trackKey: string,
    chapter: ChapterTierMeta,
  ) => void;
  recentlyCompletedLessonId?: string | null;
  onConsumeRecentCompletion?: () => void;
  onDevSetLessonsCompletion?: (updates: Record<string, boolean>) => void;
}

interface AmbientStar {
  x: number;
  y: number;
  r: number;
  depth: number;
  phase: number;
  tint: number;
}

interface RippleBurst {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  decay: number;
  r: number;
  color: string;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  len: number;
}

function createAmbientStars(count: number): AmbientStar[] {
  const stars: AmbientStar[] = [];
  let seed = 42197;
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967295;
  };
  for (let i = 0; i < count; i += 1) {
    stars.push({
      x: rand(),
      y: rand(),
      r: 0.65 + rand() * 2.0,
      depth: 0.2 + rand() * 0.85,
      phase: rand() * Math.PI * 2,
      tint: rand(),
    });
  }
  return stars;
}

const AMBIENT_STARS = createAmbientStars(210);

export default function RoadmapAstralChart({
  activeTrack,
  trackLabel,
  trackAccent,
  trackLessons,
  chapters,
  tracks = [],
  onSelectTrack,
  completedLessons,
  completedChallenges,
  peekedSolutions,
  dueReviewIdSet,
  claimedChapters,
  isPremium,
  nextUpLesson,
  onSelectLesson,
  onClaimChapterBonus,
  onOpenChapterCertificate,
  recentlyCompletedLessonId = null,
  onConsumeRecentCompletion,
  onDevSetLessonsCompletion,
}: RoadmapAstralChartProps) {
  const { paletteId, themeMode } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { width: windowWidth } = useWindowDimensions();
  const isPhone = windowWidth > 0 && windowWidth < 640;

  const astralPalette = useMemo(
    () => getAstralPalette(paletteId, themeMode),
    [paletteId, themeMode],
  );

  const graph: AstralStarGraph<Lesson> = useMemo(
    () => buildAstralStarGraph(trackLessons, chapters, activeTrack),
    [trackLessons, chapters, activeTrack],
  );

  const defaultSelectedId = useMemo(() => {
    if (nextUpLesson && graph.nodes.some((n) => n.id === nextUpLesson.id)) {
      return nextUpLesson.id;
    }
    return graph.nodes[0]?.id || null;
  }, [graph.nodes, nextUpLesson]);

  const [selectedId, setSelectedId] = useState<string | null>(defaultSelectedId);
  const [inspectorOpen, setInspectorOpen] = useState<boolean>(!isPhone);
  const [activeJumpChapter, setActiveJumpChapter] = useState<number | null>(
    null,
  );
  const [zoomDisplay, setZoomDisplay] = useState<number>(100);
  const [devPanelOpen, setDevPanelOpen] = useState<boolean>(false);
  const [devToast, setDevToast] = useState<string | null>(null);
  const devToastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const resolvedSelectedId = useMemo(() => {
    if (selectedId && graph.nodes.some((n) => n.id === selectedId)) {
      return selectedId;
    }
    return defaultSelectedId;
  }, [selectedId, graph.nodes, defaultSelectedId]);

  const selectedNode: AstralStarNode<Lesson> | null = useMemo(() => {
    if (!resolvedSelectedId) return null;
    return graph.nodes.find((n) => n.id === resolvedSelectedId) || null;
  }, [graph.nodes, resolvedSelectedId]);

  const hostRef = useRef<any>(null);
  const radarHostRef = useRef<any>(null);
  const cameraRef = useRef({
    x: 0,
    y: 0,
    tx: 0,
    ty: 0,
    zoom: 1,
    tzoom: 1,
    initializedTrack: "",
  });
  const hoveredIdRef = useRef<string | null>(null);
  const cursorRef = useRef<AstralCursorState>(createAstralCursorState());
  const burstsRef = useRef<RippleBurst[]>([]);
  const supernovasRef = useRef<SupernovaFx[]>([]);
  const chapterAwakeningsRef = useRef<ChapterAwakeningFx[]>([]);
  const shootingStarRef = useRef<ShootingStar | null>(null);
  const nextMeteorTimerRef = useRef<number>(3.2);

  const latestPropsRef = useRef({
    graph,
    astralPalette,
    themeMode,
    trackAccent,
    completedLessons,
    completedChallenges,
    peekedSolutions,
    dueReviewIdSet,
    isPremium,
    nextUpLessonId: nextUpLesson?.id || null,
    selectedId: resolvedSelectedId,
    isPhone,
    onSelectLesson,
  });

  useEffect(() => {
    latestPropsRef.current = {
      graph,
      astralPalette,
      themeMode,
      trackAccent,
      completedLessons,
      completedChallenges,
      peekedSolutions,
      dueReviewIdSet,
      isPremium,
      nextUpLessonId: nextUpLesson?.id || null,
      selectedId: resolvedSelectedId,
      isPhone,
      onSelectLesson,
    };
  });

  const spawnStardustBurst = useCallback(
    (wx: number, wy: number, color: string, count = 24) => {
      for (let i = 0; i < count; i += 1) {
        const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
        const speed = 52 + Math.random() * 135;
        burstsRef.current.push({
          x: wx,
          y: wy,
          vx: Math.cos(a) * speed,
          vy: Math.sin(a) * speed,
          life: 1,
          decay: 1.0 + Math.random() * 0.85,
          r: 2.0 + Math.random() * 3.2,
          color,
        });
      }
    },
    [],
  );

  const glideToPoint = useCallback(
    (wx: number, wy: number, instant = false) => {
      const clamped = clampAstralCamera(wx, wy, graph.bounds);
      cameraRef.current.tx = clamped.x;
      cameraRef.current.ty = clamped.y;
      if (instant) {
        cameraRef.current.x = clamped.x;
        cameraRef.current.y = clamped.y;
      }
    },
    [graph.bounds],
  );

  // Center camera cleanly on track switch or initial mount + emit arrival spotlight burst on target star
  useEffect(() => {
    const targetNode =
      graph.nodes.find((n) => n.id === defaultSelectedId) || graph.nodes[0];
    if (!targetNode) return;
    const isNewTrack = cameraRef.current.initializedTrack !== activeTrack;
    cameraRef.current.initializedTrack = activeTrack;
    glideToPoint(targetNode.x, targetNode.y, isNewTrack);
    if (isNewTrack) {
      spawnStardustBurst(targetNode.x, targetNode.y, trackAccent, 26);
    }
  }, [
    activeTrack,
    defaultSelectedId,
    glideToPoint,
    graph.nodes,
    spawnStardustBurst,
    trackAccent,
  ]);

  const showDevToast = useCallback((msg: string) => {
    setDevToast(msg);
    if (devToastTimerRef.current) clearTimeout(devToastTimerRef.current);
    devToastTimerRef.current = setTimeout(() => setDevToast(null), 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (devToastTimerRef.current) clearTimeout(devToastTimerRef.current);
    };
  }, []);

  const triggerChapterAwakening = useCallback(
    (chapterId: number, playAudio = true) => {
      const cluster = graph.clusters.find((c) => c.chapter.id === chapterId);
      if (!cluster) return;
      glideToPoint(cluster.cx, cluster.cy, false);
      chapterAwakeningsRef.current.push({
        chapterId,
        cx: cluster.cx,
        cy: cluster.cy,
        radius: cluster.radius,
        elapsed: 0,
        duration: 2.35,
      });
      for (const lid of cluster.lessonIds) {
        const node = graph.nodes.find((n) => n.id === lid);
        if (node) {
          spawnStardustBurst(node.x, node.y, astralPalette.accentGold, 16);
        }
      }
      if (playAudio) playSuccessChime();
    },
    [graph.clusters, graph.nodes, glideToPoint, spawnStardustBurst, astralPalette.accentGold],
  );

  const triggerSupernovaForLesson = useCallback(
    (lessonId: string, playAudio = true) => {
      const originNode = graph.nodes.find((n) => n.id === lessonId);
      if (!originNode) return;
      const outgoing = graph.edges.find((e) => e.fromId === lessonId);
      const targetNode = outgoing
        ? graph.nodes.find((n) => n.id === outgoing.toId) || null
        : null;

      // Glide smoothly to the supernova midpoint so both origin & unlocked target stay framed
      const focusX = targetNode
        ? originNode.x + (targetNode.x - originNode.x) * 0.35
        : originNode.x;
      const focusY = targetNode
        ? originNode.y + (targetNode.y - originNode.y) * 0.35
        : originNode.y;
      glideToPoint(focusX, focusY, false);

      supernovasRef.current.push(
        createSupernovaFx(
          originNode.id,
          originNode.x,
          originNode.y,
          targetNode
            ? {
                id: targetNode.id,
                x: targetNode.x,
                y: targetNode.y,
                crossChapter: outgoing?.crossChapter,
              }
            : null,
          astralPalette.accentGold,
        ),
      );
      spawnStardustBurst(originNode.x, originNode.y, astralPalette.accentGold, 34);
      spawnStardustBurst(originNode.x, originNode.y, "#FFFFFF", 14);
      if (playAudio) playSuccessChime();
    },
    [graph.nodes, graph.edges, glideToPoint, spawnStardustBurst, astralPalette.accentGold],
  );

  // Trigger Supernova (+ Chapter Constellation Awakening if cleared!) upon returning from Code Studio
  useEffect(() => {
    if (!recentlyCompletedLessonId) return;
    const node = graph.nodes.find((n) => n.id === recentlyCompletedLessonId);
    if (!node) return;

    triggerSupernovaForLesson(node.id, true);
    const cluster = graph.clusters.find((c) => c.chapter.id === node.chapterId);
    if (
      cluster &&
      cluster.lessonIds.length > 0 &&
      cluster.lessonIds.every((id) => completedLessons[id])
    ) {
      triggerChapterAwakening(node.chapterId, false);
    }
    onConsumeRecentCompletion?.();
  }, [
    recentlyCompletedLessonId,
    graph.nodes,
    graph.clusters,
    completedLessons,
    triggerSupernovaForLesson,
    triggerChapterAwakening,
    onConsumeRecentCompletion,
  ]);

  const handleAdjustZoom = useCallback((delta: number) => {
    playKeyClick();
    const next = Math.max(
      0.65,
      Math.min(1.45, +(cameraRef.current.tzoom + delta).toFixed(2)),
    );
    cameraRef.current.tzoom = next;
    setZoomDisplay(Math.round(next * 100));
  }, []);

  const handleRecenter = useCallback(() => {
    playKeyClick();
    const target =
      graph.nodes.find((n) => n.id === nextUpLesson?.id) || graph.nodes[0];
    cameraRef.current.tzoom = 1;
    setZoomDisplay(100);
    setActiveJumpChapter(null);
    if (target) {
      setSelectedId(target.id);
      glideToPoint(target.x, target.y, false);
      spawnStardustBurst(target.x, target.y, astralPalette.accent, 20);
    }
  }, [
    graph.nodes,
    nextUpLesson?.id,
    glideToPoint,
    spawnStardustBurst,
    astralPalette.accent,
  ]);

  const handlePanStep = useCallback(
    (dx: number) => {
      playKeyClick();
      const clamped = clampAstralCamera(
        cameraRef.current.tx + dx,
        cameraRef.current.ty,
        graph.bounds,
      );
      cameraRef.current.tx = clamped.x;
      cameraRef.current.ty = clamped.y;
    },
    [graph.bounds],
  );

  // Main 60fps HTML5 Canvas Observatory Engine (Web)
  useEffect(() => {
    if (Platform.OS !== "web" || typeof document === "undefined") return;
    const host = hostRef.current as HTMLElement | null;
    if (!host) return;

    const canvas = document.createElement("canvas");
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    canvas.style.cursor = "grab";
    canvas.style.touchAction = "none";
    canvas.style.userSelect = "none";
    (canvas.style as CSSStyleDeclaration & { webkitUserSelect?: string }).webkitUserSelect =
      "none";
    canvas.draggable = false;
    host.appendChild(canvas);

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      host.removeChild(canvas);
      return;
    }

    let W = host.clientWidth || 1200;
    let H = host.clientHeight || 720;
    let dpr = 1;

    const syncSize = () => {
      const nextW = Math.max(280, host.clientWidth || 1200);
      const nextH = Math.max(360, host.clientHeight || 720);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = nextW;
      H = nextH;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    syncSize();

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(syncSize);
      ro.observe(host);
    } else {
      window.addEventListener("resize", syncSize);
    }

    const worldToScreen = (wx: number, wy: number) => {
      const cam = cameraRef.current;
      const centerShiftX = latestPropsRef.current.isPhone ? 0 : -72;
      return {
        x: W * 0.5 + centerShiftX + (wx - cam.x) * cam.zoom,
        y: H * 0.5 + (wy - cam.y) * cam.zoom,
      };
    };

    const hitTest = (sx: number, sy: number): AstralStarNode<Lesson> | null => {
      const { graph: g } = latestPropsRef.current;
      const zoom = cameraRef.current.zoom;
      for (let i = g.nodes.length - 1; i >= 0; i -= 1) {
        const node = g.nodes[i];
        const sc = worldToScreen(node.x, node.y);
        const hitR = Math.max(26, (node.radius + 12) * zoom);
        if (Math.hypot(sx - sc.x, sy - sc.y) <= hitR) {
          return node;
        }
      }
      return null;
    };

    let isPointerDown = false;
    let isDragging = false;
    let dragMoved = false;
    let activePointerId: number | null = null;
    let dragStart = { x: 0, y: 0, cx: 0, cy: 0 };
    let lastClickInfo = { id: "", time: 0 };

    const resetPointerInteraction = (clearVisualCursor = false) => {
      isPointerDown = false;
      isDragging = false;
      dragMoved = false;
      activePointerId = null;
      setAstralCursorDragging(cursorRef.current, false);
      if (clearVisualCursor) {
        hoveredIdRef.current = null;
        clearAstralCursor(cursorRef.current);
        canvas.style.cursor = "grab";
      }
    };

    const onDragStart = (e: DragEvent) => {
      e.preventDefault();
    };

    const onPointerDown = (e: PointerEvent) => {
      // Only start clicks/panning on primary mouse button or touch/pen
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if (e.pointerType !== "touch") {
        // Prevent browser text-selection / native drag hijack on rapid multi-clicks!
        e.preventDefault();
      }
      const rect = canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      const usesCustom = updateAstralCursorPointer(
        cursorRef.current,
        sx,
        sy,
        e.pointerType,
      );
      triggerAstralCursorClick(cursorRef.current);

      isPointerDown = true;
      isDragging = false;
      dragMoved = false;
      activePointerId = e.pointerId;
      dragStart = {
        x: sx,
        y: sy,
        cx: cameraRef.current.tx,
        cy: cameraRef.current.ty,
      };
      canvas.style.cursor = usesCustom ? "none" : "grabbing";
    };

    const onWindowPointerMove = (e: PointerEvent) => {
      // Self-heal if mouse button was released outside the browser window
      if (
        isPointerDown &&
        e.pointerType === "mouse" &&
        (e.buttons & 1) === 0
      ) {
        resetPointerInteraction(false);
      }

      const rect = canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      const insideCanvas =
        sx >= 0 && sy >= 0 && sx <= rect.width && sy <= rect.height;

      if (isPointerDown) {
        if (activePointerId !== null && e.pointerId !== activePointerId) return;
        const usesCustom = updateAstralCursorPointer(
          cursorRef.current,
          sx,
          sy,
          e.pointerType,
        );
        const dx = sx - dragStart.x;
        const dy = sy - dragStart.y;
        if (!dragMoved && Math.hypot(dx, dy) > 4) {
          dragMoved = true;
          isDragging = true;
          setAstralCursorDragging(cursorRef.current, true);
        }
        if (dragMoved) {
          const z = Math.max(0.5, cameraRef.current.zoom);
          const clamped = clampAstralCamera(
            dragStart.cx - dx / z,
            dragStart.cy - dy / z,
            latestPropsRef.current.graph.bounds,
          );
          cameraRef.current.tx = clamped.x;
          cameraRef.current.ty = clamped.y;
        }
        canvas.style.cursor = usesCustom
          ? "none"
          : isDragging
            ? "grabbing"
            : "grab";
        return;
      }

      // Free-hovering: track smoothly whenever pointer is directly over the starfield canvas
      if (e.target === canvas && insideCanvas) {
        const usesCustom = updateAstralCursorPointer(
          cursorRef.current,
          sx,
          sy,
          e.pointerType,
        );
        const hit = hitTest(sx, sy);
        hoveredIdRef.current = hit ? hit.id : null;
        canvas.style.cursor = usesCustom ? "none" : hit ? "pointer" : "grab";
      } else if (cursorRef.current.active) {
        // Immediately release custom cursor when hovering HUD overlays or leaving canvas
        hoveredIdRef.current = null;
        clearAstralCursor(cursorRef.current);
        canvas.style.cursor = "grab";
      }
    };

    const onWindowPointerUp = (e: PointerEvent) => {
      if (!isPointerDown) return;
      if (activePointerId !== null && e.pointerId !== activePointerId) return;

      const wasDrag = dragMoved;
      resetPointerInteraction(false);

      const rect = canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      const onCanvas =
        e.target === canvas &&
        sx >= 0 &&
        sy >= 0 &&
        sx <= rect.width &&
        sy <= rect.height;

      if (!onCanvas) {
        hoveredIdRef.current = null;
        clearAstralCursor(cursorRef.current);
        canvas.style.cursor = "grab";
        return;
      }

      const usesCustom = updateAstralCursorPointer(
        cursorRef.current,
        sx,
        sy,
        e.pointerType,
      );
      const hit = hitTest(sx, sy);
      hoveredIdRef.current = hit ? hit.id : null;
      canvas.style.cursor = usesCustom ? "none" : hit ? "pointer" : "grab";

      if (!wasDrag && hit) {
        playKeyClick();
        const now = performance.now();
        const isDouble =
          lastClickInfo.id === hit.id && now - lastClickInfo.time < 340;
        lastClickInfo = { id: hit.id, time: now };

        setSelectedId(hit.id);
        setInspectorOpen(true);
        const clamped = clampAstralCamera(
          hit.x,
          hit.y,
          latestPropsRef.current.graph.bounds,
        );
        cameraRef.current.tx = clamped.x;
        cameraRef.current.ty = clamped.y;
        spawnStardustBurst(
          hit.x,
          hit.y,
          latestPropsRef.current.astralPalette.accent,
          22,
        );

        if (isDouble) {
          latestPropsRef.current.onSelectLesson(hit.lesson);
        }
      }
    };

    const onWindowPointerCancel = () => {
      resetPointerInteraction(true);
    };

    const onWindowBlur = () => {
      resetPointerInteraction(true);
    };

    const onPointerLeave = () => {
      if (!isPointerDown) {
        hoveredIdRef.current = null;
        clearAstralCursor(cursorRef.current);
        canvas.style.cursor = "grab";
      }
    };

    const onWheel = (e: WheelEvent) => {
      const horizontalIntent =
        Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey;
      if (!horizontalIntent) return;
      e.preventDefault();
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      const z = Math.max(0.5, cameraRef.current.zoom);
      const clamped = clampAstralCamera(
        cameraRef.current.tx + (delta * 0.9) / z,
        cameraRef.current.ty,
        latestPropsRef.current.graph.bounds,
      );
      cameraRef.current.tx = clamped.x;
      cameraRef.current.ty = clamped.y;
    };

    canvas.addEventListener("dragstart", onDragStart);
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointerleave", onPointerLeave);
    canvas.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("pointermove", onWindowPointerMove, { passive: true });
    window.addEventListener("pointerup", onWindowPointerUp);
    window.addEventListener("pointercancel", onWindowPointerCancel);
    window.addEventListener("blur", onWindowBlur);

    // Optional Mini Galaxy Radar canvas (mounted cleanly in bottom-left HUD on desktop/tablet)
    const RADAR_W = 248;
    const RADAR_H = 66;
    const RADAR_PAD = 9;
    let radarCanvas: HTMLCanvasElement | null = null;
    let radarCtx: CanvasRenderingContext2D | null = null;
    let radarDragging = false;

    const warpFromRadarEvent = (e: PointerEvent) => {
      if (!radarCanvas) return;
      const rect = radarCanvas.getBoundingClientRect();
      const rx = e.clientX - rect.left;
      const ry = e.clientY - rect.top;
      const worldPt = radarPointToWorld(
        rx,
        ry,
        latestPropsRef.current.graph.bounds,
        rect.width || RADAR_W,
        rect.height || RADAR_H,
        RADAR_PAD,
      );
      const clamped = clampAstralCamera(
        worldPt.x,
        worldPt.y,
        latestPropsRef.current.graph.bounds,
      );
      cameraRef.current.tx = clamped.x;
      cameraRef.current.ty = clamped.y;
    };

    const onRadarDown = (e: PointerEvent) => {
      radarDragging = true;
      warpFromRadarEvent(e);
      try {
        radarCanvas?.setPointerCapture(e.pointerId);
      } catch {
        // Ignore synthetic event capture errors
      }
    };
    const onRadarMove = (e: PointerEvent) => {
      if (!radarDragging) return;
      warpFromRadarEvent(e);
    };
    const onRadarUp = () => {
      radarDragging = false;
    };

    const ensureRadarMounted = () => {
      const rHost = radarHostRef.current as HTMLElement | null;
      if (!rHost) {
        if (radarCanvas && radarCanvas.parentNode) {
          radarCanvas.parentNode.removeChild(radarCanvas);
        }
        radarCanvas = null;
        radarCtx = null;
        return;
      }
      if (radarCanvas && radarCanvas.parentNode === rHost) return;
      const rc = document.createElement("canvas");
      rc.style.width = `${RADAR_W}px`;
      rc.style.height = `${RADAR_H}px`;
      rc.style.display = "block";
      rc.style.cursor = "crosshair";
      rc.style.touchAction = "none";
      const rdpr = Math.min(window.devicePixelRatio || 1, 2);
      rc.width = Math.round(RADAR_W * rdpr);
      rc.height = Math.round(RADAR_H * rdpr);
      const rctx = rc.getContext("2d");
      if (rctx) {
        rctx.setTransform(rdpr, 0, 0, rdpr, 0, 0);
        rHost.appendChild(rc);
        rc.addEventListener("pointerdown", onRadarDown);
        rc.addEventListener("pointermove", onRadarMove);
        rc.addEventListener("pointerup", onRadarUp);
        rc.addEventListener("pointercancel", onRadarUp);
        radarCanvas = rc;
        radarCtx = rctx;
      }
    };
    ensureRadarMounted();

    let rafId = 0;
    let lastTs = performance.now();
    let elapsed = 0;

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      elapsed += dt;

      const cam = cameraRef.current;
      const ease = Math.min(1, dt * 8.2);
      cam.x += (cam.tx - cam.x) * ease;
      cam.y += (cam.ty - cam.y) * ease;
      cam.zoom += (cam.tzoom - cam.zoom) * ease;

      const props = latestPropsRef.current;
      const pal = props.astralPalette;
      const g = props.graph;
      const nodeById = new Map<string, AstralStarNode<Lesson>>();
      for (const n of g.nodes) nodeById.set(n.id, n);

      const activeHoverId = hoveredIdRef.current;
      const focusAncestors = activeHoverId
        ? getAstralAncestors(activeHoverId, g.edges)
        : null;

      // 1. Deep Twilight Observatory Sky Gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
      skyGrad.addColorStop(0, pal.skyTop);
      skyGrad.addColorStop(0.52, pal.skyMid);
      skyGrad.addColorStop(1, pal.skyBot);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, W, H);

      // 2. Twin Soft Drifting Parallax Nebulae
      const neb1X = W * 0.28 - cam.x * 0.08 + Math.sin(elapsed * 0.22) * 30;
      const neb1Y = H * 0.34 - cam.y * 0.08;
      const neb1 = ctx.createRadialGradient(
        neb1X,
        neb1Y,
        14,
        neb1X,
        neb1Y,
        Math.max(W, H) * 0.5,
      );
      neb1.addColorStop(0, pal.nebulaA);
      neb1.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = neb1;
      ctx.fillRect(0, 0, W, H);

      const neb2X = W * 0.72 - cam.x * 0.06 + Math.cos(elapsed * 0.18) * 28;
      const neb2Y = H * 0.68 - cam.y * 0.06;
      const neb2 = ctx.createRadialGradient(
        neb2X,
        neb2Y,
        14,
        neb2X,
        neb2Y,
        Math.max(W, H) * 0.46,
      );
      neb2.addColorStop(0, pal.nebulaB);
      neb2.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = neb2;
      ctx.fillRect(0, 0, W, H);

      // 3. Multi-Depth Twinkling Parallax Starfield
      for (let i = 0; i < AMBIENT_STARS.length; i += 1) {
        const s = AMBIENT_STARS[i];
        const sx = (((s.x * W - cam.x * 0.14 * s.depth) % W) + W) % W;
        const sy = (((s.y * H - cam.y * 0.14 * s.depth) % H) + H) % H;
        const twinkle =
          0.32 + 0.68 * (0.5 + 0.5 * Math.sin(elapsed * 2.1 + s.phase));
        const alpha = (twinkle * (0.28 + s.depth * 0.48)).toFixed(3);
        ctx.fillStyle =
          s.tint > 0.86
            ? `rgba(255, 222, 89, ${alpha})`
            : s.tint < 0.14
              ? `rgba(196, 181, 253, ${alpha})`
              : `rgba(248, 250, 252, ${alpha})`;
        ctx.beginPath();
        ctx.arc(sx, sy, s.r * (0.55 + s.depth * 0.55), 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Occasional Cozy Shooting Star
      nextMeteorTimerRef.current -= dt;
      if (nextMeteorTimerRef.current <= 0 && !shootingStarRef.current) {
        shootingStarRef.current = {
          x: W * (0.16 + Math.random() * 0.64),
          y: H * (0.06 + Math.random() * 0.28),
          vx: 380 + Math.random() * 140,
          vy: 150 + Math.random() * 65,
          life: 0.72,
          maxLife: 0.72,
          len: 58 + Math.random() * 36,
        };
        nextMeteorTimerRef.current = 5.0 + Math.random() * 6.0;
      }
      const meteor = shootingStarRef.current;
      if (meteor) {
        meteor.x += meteor.vx * dt;
        meteor.y += meteor.vy * dt;
        meteor.life -= dt;
        if (meteor.life <= 0) {
          shootingStarRef.current = null;
        } else {
          const p = meteor.life / meteor.maxLife;
          const alpha = Math.sin(p * Math.PI);
          const mag = Math.hypot(meteor.vx, meteor.vy) || 1;
          const tx = meteor.x - (meteor.vx / mag) * meteor.len;
          const ty = meteor.y - (meteor.vy / mag) * meteor.len;
          const mg = ctx.createLinearGradient(meteor.x, meteor.y, tx, ty);
          mg.addColorStop(0, `rgba(255, 255, 255, ${(alpha * 0.92).toFixed(3)})`);
          mg.addColorStop(
            0.4,
            `rgba(255, 222, 89, ${(alpha * 0.48).toFixed(3)})`,
          );
          mg.addColorStop(1, "rgba(255, 255, 255, 0)");
          ctx.save();
          ctx.strokeStyle = mg;
          ctx.lineWidth = 2.2;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(meteor.x, meteor.y);
          ctx.lineTo(tx, ty);
          ctx.stroke();
          ctx.restore();
        }
      }

      // 5. Subtle Celestial Astrolabe Meridian Rings
      ctx.save();
      const astrolabeCenter = worldToScreen(0, 0);
      ctx.strokeStyle = pal.ringStroke;
      ctx.lineWidth = 1;
      [230, 440, 680, 940].forEach((rad, idx) => {
        const sr = rad * cam.zoom;
        ctx.setLineDash(idx % 2 === 1 ? [5, 11] : []);
        ctx.beginPath();
        ctx.arc(astrolabeCenter.x, astrolabeCenter.y, sr, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.setLineDash([]);
      ctx.restore();

      // 6. Chapter Constellation Halos, Geometric Figures & Awakening Waves
      for (let i = chapterAwakeningsRef.current.length - 1; i >= 0; i -= 1) {
        chapterAwakeningsRef.current[i].elapsed += dt;
        if (
          chapterAwakeningsRef.current[i].elapsed >=
          chapterAwakeningsRef.current[i].duration
        ) {
          chapterAwakeningsRef.current.splice(i, 1);
        }
      }

      for (const cluster of g.clusters) {
        const sc = worldToScreen(cluster.cx, cluster.cy);
        const rad = cluster.radius * cam.zoom;
        if (sc.x + rad < -90 || sc.x - rad > W + 90) continue;

        const doneCount = cluster.lessonIds.filter(
          (id) => props.completedLessons[id],
        ).length;
        const totalCount = cluster.lessonIds.length;
        const progress = totalCount > 0 ? doneCount / totalCount : 0;
        const isCleared = totalCount > 0 && doneCount === totalCount;
        const fig = getConstellationFigure(cluster.chapter.id);

        const activeAwaken = chapterAwakeningsRef.current.find(
          (a) => a.chapterId === cluster.chapter.id,
        );
        const awakenProgress = activeAwaken
          ? activeAwaken.elapsed / activeAwaken.duration
          : 0;
        const awakenBoost = activeAwaken
          ? Math.sin(awakenProgress * Math.PI)
          : 0;

        const halo = ctx.createRadialGradient(
          sc.x,
          sc.y,
          rad * 0.1,
          sc.x,
          sc.y,
          rad,
        );
        halo.addColorStop(
          0,
          isCleared
            ? `rgba(255, 222, 89, ${(0.14 + awakenBoost * 0.18).toFixed(3)})`
            : "rgba(255, 255, 255, 0.048)",
        );
        halo.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(sc.x, sc.y, rad, 0, Math.PI * 2);
        ctx.fill();

        // Geometric Planetarium Constellation Artwork behind the chapter's stars!
        const figScale = rad * 0.72;
        const shimmer =
          0.5 + 0.5 * Math.sin(elapsed * 2.1 + cluster.chapter.id * 1.1);
        ctx.save();
        ctx.translate(sc.x, sc.y);

        // Soft translucent facet glow when chapter constellation is awakened (100% cleared)
        if (isCleared || awakenBoost > 0.02) {
          ctx.fillStyle = pal.accentGold;
          ctx.globalAlpha =
            (isCleared ? 0.065 + shimmer * 0.035 : 0) + awakenBoost * 0.14;
          for (const poly of fig.fillPolys) {
            if (poly.length < 3) continue;
            ctx.beginPath();
            ctx.moveTo(poly[0][0] * figScale, poly[0][1] * figScale);
            for (let p = 1; p < poly.length; p += 1) {
              ctx.lineTo(poly[p][0] * figScale, poly[p][1] * figScale);
            }
            ctx.closePath();
            ctx.fill();
          }
        }

        // Faint blueprint skeleton (always whispered in the deep sky)
        ctx.strokeStyle = pal.starTextDim;
        ctx.globalAlpha = isCleared ? 0.14 : 0.065;
        ctx.lineWidth = Math.max(0.8, 1.0 * cam.zoom);
        ctx.beginPath();
        for (const [x1, y1, x2, y2] of fig.segments) {
          ctx.moveTo(x1 * figScale, y1 * figScale);
          ctx.lineTo(x2 * figScale, y2 * figScale);
        }
        ctx.stroke();

        // Illuminated constellation segments proportional to chapter completion!
        const litCount = isCleared
          ? fig.segments.length
          : Math.round(fig.segments.length * progress);
        if (litCount > 0) {
          ctx.strokeStyle = isCleared ? pal.accentGold : pal.accentCyan;
          ctx.globalAlpha = isCleared
            ? 0.42 + shimmer * 0.16 + awakenBoost * 0.36
            : 0.16 + progress * 0.14;
          ctx.lineWidth =
            (isCleared ? 1.65 + awakenBoost * 1.4 : 1.15) * cam.zoom;
          if (isCleared || awakenBoost > 0.05) {
            ctx.shadowColor = pal.accentGold;
            ctx.shadowBlur = 10 + awakenBoost * 16;
          }
          ctx.lineCap = "round";
          ctx.beginPath();
          for (let sIdx = 0; sIdx < litCount; sIdx += 1) {
            const [x1, y1, x2, y2] = fig.segments[sIdx];
            ctx.moveTo(x1 * figScale, y1 * figScale);
            ctx.lineTo(x2 * figScale, y2 * figScale);
          }
          ctx.stroke();
        }

        // Twinkling 4-point glint stars on constellation vertices when awakened or >= 50% done
        if (isCleared || progress >= 0.5) {
          ctx.shadowBlur = isCleared ? 8 : 0;
          ctx.shadowColor = pal.accentGold;
          ctx.fillStyle = isCleared ? "#FFFDF5" : pal.accentCyan;
          for (let gIdx = 0; gIdx < fig.glints.length; gIdx += 1) {
            const [gx, gy] = fig.glints[gIdx];
            const glTwinkle =
              0.45 + 0.55 * Math.sin(elapsed * 3.1 + gIdx * 1.7 + cluster.chapter.id);
            const gR = (isCleared ? 3.8 + awakenBoost * 2.5 : 2.3) * cam.zoom * glTwinkle;
            ctx.globalAlpha = isCleared ? 0.55 + glTwinkle * 0.4 : 0.35;
            const px = gx * figScale;
            const py = gy * figScale;
            ctx.beginPath();
            ctx.moveTo(px, py - gR);
            ctx.lineTo(px + gR * 0.28, py - gR * 0.28);
            ctx.lineTo(px + gR, py);
            ctx.lineTo(px + gR * 0.28, py + gR * 0.28);
            ctx.lineTo(px, py + gR);
            ctx.lineTo(px - gR * 0.28, py + gR * 0.28);
            ctx.lineTo(px - gR, py);
            ctx.lineTo(px - gR * 0.28, py - gR * 0.28);
            ctx.closePath();
            ctx.fill();
          }
        }
        ctx.restore();

        // Sweeping Golden Constellation Awakening Wave on chapter clear!
        if (activeAwaken) {
          ctx.save();
          const waveR = rad * (0.14 + awakenProgress * 1.08);
          ctx.strokeStyle = pal.accentGold;
          ctx.globalAlpha = (1 - awakenProgress) * 0.85;
          ctx.lineWidth = (3.2 * (1 - awakenProgress) + 0.8) * cam.zoom;
          ctx.shadowColor = pal.accentGold;
          ctx.shadowBlur = 18;
          ctx.beginPath();
          ctx.arc(sc.x, sc.y, waveR, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        ctx.save();
        ctx.strokeStyle = isCleared
          ? "rgba(255, 222, 89, 0.36)"
          : pal.ringStroke;
        ctx.lineWidth = isCleared ? 1.5 : 1.2;
        ctx.setLineDash([4, 8]);
        ctx.beginPath();
        ctx.arc(sc.x, sc.y, rad * 0.86, Math.PI * 1.18, Math.PI * 1.82);
        ctx.stroke();
        ctx.setLineDash([]);

        const labelY = sc.y - Math.min(rad * 0.84, 188 * cam.zoom) - 12;
        ctx.font = `900 ${Math.max(10, Math.round(11 * cam.zoom))}px 'JetBrains Mono', ui-monospace, monospace`;
        ctx.textAlign = "center";
        ctx.fillStyle = isCleared ? pal.accentGold : pal.starTextDim;
        const chTag = `CHAPTER ${cluster.chapter.roman} · ${cluster.chapter.title.toUpperCase()}`;
        const statTag = isCleared ? " ★ CLEARED" : ` (${doneCount}/${totalCount})`;
        ctx.fillText(`${chTag}${statTag}`, sc.x, labelY);

        if (isCleared) {
          ctx.font = `800 ${Math.max(8.5, Math.round(9.5 * cam.zoom))}px 'JetBrains Mono', ui-monospace, monospace`;
          ctx.fillStyle = "rgba(255, 232, 145, 0.84)";
          ctx.fillText(
            `✦ ${fig.latinName} · ${fig.englishName.toUpperCase()} ✦`,
            sc.x,
            labelY + 14 * cam.zoom,
          );
        }
        ctx.restore();
      }

      // 7. Curved Starlight Filaments + Animated Energy Pulses
      for (const edge of g.edges) {
        const fromNode = nodeById.get(edge.fromId);
        const toNode = nodeById.get(edge.toId);
        if (!fromNode || !toNode) continue;

        const s1 = worldToScreen(fromNode.x, fromNode.y);
        const s2 = worldToScreen(toNode.x, toNode.y);
        if (Math.max(s1.x, s2.x) < -70 || Math.min(s1.x, s2.x) > W + 70) {
          continue;
        }

        const fromDone = Boolean(props.completedLessons[fromNode.id]);
        const toDone = Boolean(props.completedLessons[toNode.id]);
        const toNext = props.nextUpLessonId === toNode.id;
        const lit = (fromDone && toDone) || (fromDone && toNext);
        const isAncestorHi =
          focusAncestors !== null &&
          focusAncestors.has(fromNode.id) &&
          focusAncestors.has(toNode.id);

        const mx = (s1.x + s2.x) * 0.5;
        const my =
          (s1.y + s2.y) * 0.5 - (edge.crossChapter ? 30 : 18) * cam.zoom;

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(s1.x, s1.y);
        ctx.quadraticCurveTo(mx, my, s2.x, s2.y);

        if (isAncestorHi) {
          ctx.strokeStyle = pal.accentGold;
          ctx.lineWidth = 3.2 * cam.zoom;
          ctx.shadowColor = pal.accentGold;
          ctx.shadowBlur = 14;
        } else if (lit) {
          ctx.strokeStyle = toDone ? pal.accent : pal.accentCyan;
          ctx.lineWidth = 2.4 * cam.zoom;
          ctx.shadowColor = ctx.strokeStyle;
          ctx.shadowBlur = 11;
        } else {
          ctx.strokeStyle = pal.filamentDim;
          ctx.lineWidth = 1.3 * cam.zoom;
          ctx.setLineDash([4, 6]);
        }
        ctx.stroke();

        if (lit || isAncestorHi) {
          const u = (elapsed * 0.44 + Math.abs(fromNode.x) * 0.0023) % 1;
          const omt = 1 - u;
          const px = omt * omt * s1.x + 2 * omt * u * mx + u * u * s2.x;
          const py = omt * omt * s1.y + 2 * omt * u * my + u * u * s2.y;
          ctx.fillStyle = "#FFFFFF";
          ctx.shadowColor = isAncestorHi ? pal.accentGold : pal.accent;
          ctx.shadowBlur = 11;
          ctx.beginPath();
          ctx.arc(px, py, 3 * cam.zoom, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 8. Draw Interactive Lesson Stars
      for (let idx = 0; idx < g.nodes.length; idx += 1) {
        const node = g.nodes[idx];
        const s = worldToScreen(node.x, node.y);
        if (s.x < -100 || s.x > W + 100 || s.y < -100 || s.y > H + 100) continue;

        const isDone = Boolean(props.completedLessons[node.id]);
        const isLocked = isLessonLockedForUser(node.lesson, props.isPremium);
        const isFreePreview =
          isProTrackPreviewLesson(node.lesson) && !props.isPremium;
        const isNextUp =
          !isDone && !isLocked && props.nextUpLessonId === node.id;
        const isReviewDue = props.dueReviewIdSet.has(node.id);
        const stars = getLessonStarRating(
          node.lesson,
          props.completedLessons,
          props.completedChallenges,
          props.peekedSolutions,
        );
        const isHover = activeHoverId === node.id;
        const isSelected = props.selectedId === node.id;
        const inAncestorTrail = focusAncestors?.has(node.id) ?? false;

        const breathe = 1 + Math.sin(elapsed * 2.6 + idx * 0.7) * 0.06;
        const r =
          node.radius *
          cam.zoom *
          (isHover || isSelected ? 1.22 : isNextUp ? 1.12 : 1);

        const starColor = isDone
          ? stars === 3
            ? pal.accentGold
            : pal.accent
          : isNextUp
            ? pal.accentGold
            : node.isBoss
              ? pal.accentSecondary
              : isFreePreview
                ? pal.accentCyan
                : isLocked
                  ? "#64748B"
                  : pal.accentCyan;

        ctx.save();

        // Orbiting dual brass astrolabe rings for Next-Up Active Mission
        if (isNextUp) {
          const wave = (elapsed * 0.75) % 1;
          ctx.strokeStyle = pal.accentGold;
          ctx.globalAlpha = (1 - wave) * 0.45;
          ctx.lineWidth = 1.7;
          ctx.beginPath();
          ctx.arc(s.x, s.y, r + (11 + wave * 28) * cam.zoom, 0, Math.PI * 2);
          ctx.stroke();

          ctx.globalAlpha = 0.94;
          ctx.strokeStyle = pal.accent;
          ctx.lineWidth = 1.9;
          ctx.beginPath();
          ctx.arc(
            s.x,
            s.y,
            r + 12 * cam.zoom,
            elapsed * 0.95,
            elapsed * 0.95 + Math.PI * 1.32,
          );
          ctx.stroke();

          ctx.strokeStyle = pal.accentSecondary;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(
            s.x,
            s.y,
            r + 18 * cam.zoom,
            -elapsed * 0.7,
            -elapsed * 0.7 + Math.PI * 0.92,
          );
          ctx.stroke();
          ctx.globalAlpha = 1;
        } else if (isSelected || isHover) {
          ctx.strokeStyle = isSelected ? pal.accentGold : pal.accent;
          ctx.lineWidth = 1.9;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.arc(s.x, s.y, r + 10 * cam.zoom, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        } else if (isReviewDue) {
          ctx.strokeStyle = "#C4B5FD";
          ctx.lineWidth = 1.7;
          ctx.beginPath();
          ctx.arc(
            s.x,
            s.y,
            r + 9 * cam.zoom,
            elapsed * 1.1,
            elapsed * 1.1 + Math.PI * 1.4,
          );
          ctx.stroke();
        }

        // Luminous Star Glow Halo
        const haloR = (isLocked ? r * 1.85 : r * 3.15) * breathe;
        const hg = ctx.createRadialGradient(s.x, s.y, 1, s.x, s.y, haloR);
        hg.addColorStop(
          0,
          isLocked
            ? "rgba(148, 163, 184, 0.22)"
            : inAncestorTrail
              ? `${pal.accentGold}AA`
              : `${starColor}8A`,
        );
        hg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = hg;
        ctx.beginPath();
        ctx.arc(s.x, s.y, haloR, 0, Math.PI * 2);
        ctx.fill();

        // Starlight Rays
        if (!isLocked) {
          const spike = r * (node.isBoss ? 1.98 : 1.65) * breathe;
          ctx.fillStyle = "#FFFFFF";
          const drawCross = (angleOffset: number, scale: number) => {
            ctx.save();
            ctx.translate(s.x, s.y);
            ctx.rotate(angleOffset);
            const sp = spike * scale;
            const w = Math.max(2, r * 0.16);
            ctx.beginPath();
            ctx.moveTo(0, -sp);
            ctx.quadraticCurveTo(w, -w, sp, 0);
            ctx.quadraticCurveTo(w, w, 0, sp);
            ctx.quadraticCurveTo(-w, w, -sp, 0);
            ctx.quadraticCurveTo(-w, -w, 0, -sp);
            ctx.fill();
            ctx.restore();
          };
          drawCross(0, 1);
          if (node.isBoss) {
            drawCross(Math.PI / 4, 0.72);
          }
        }

        // Inner Star Orb
        ctx.beginPath();
        ctx.arc(s.x, s.y, r * 0.74, 0, Math.PI * 2);
        ctx.fillStyle = isLocked ? "#1E293B" : isDone ? starColor : "#0F172A";
        ctx.fill();
        ctx.lineWidth = isSelected ? 3 : 2.1;
        ctx.strokeStyle = isSelected ? "#FFFFFF" : starColor;
        ctx.stroke();

        // Core Symbol
        ctx.fillStyle = isDone
          ? "#111111"
          : isLocked
            ? "#94A3B8"
            : "#FFFFFF";
        ctx.font = `900 ${Math.max(8.5, Math.round(10 * cam.zoom))}px 'JetBrains Mono', ui-monospace, monospace`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const coreSymbol = isDone
          ? "✓"
          : node.isBoss
            ? "★"
            : isLocked
              ? "·"
              : String(node.lesson.lesson_order).padStart(2, "0");
        ctx.fillText(coreSymbol, s.x, s.y + 0.5);

        // Star Title Label Below
        const showStrongLabel =
          isHover || isSelected || isNextUp || node.isBoss || isDone;
        const fontSize = Math.max(10, Math.round(11 * cam.zoom));
        ctx.font = `${showStrongLabel ? "800" : "600"} ${fontSize}px 'Plus Jakarta Sans', system-ui, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "alphabetic";
        const label =
          node.lesson.title.length > 24
            ? `${node.lesson.title.slice(0, 23)}…`
            : node.lesson.title;
        const labelY = s.y + r + 19 * cam.zoom;

        if (isHover || isSelected || isNextUp) {
          const textW = ctx.measureText(label).width;
          const padX = 9;
          const pillH = fontSize + 9;
          ctx.fillStyle = "rgba(8, 12, 24, 0.90)";
          ctx.strokeStyle = isNextUp
            ? pal.accentGold
            : isSelected
              ? "#FFFFFF"
              : starColor;
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          const rx = s.x - textW * 0.5 - padX;
          const ry = labelY - fontSize - 2.5;
          const rw = textW + padX * 2;
          const radPill = 6;
          ctx.moveTo(rx + radPill, ry);
          ctx.lineTo(rx + rw - radPill, ry);
          ctx.quadraticCurveTo(rx + rw, ry, rx + rw, ry + radPill);
          ctx.lineTo(rx + rw, ry + pillH - radPill);
          ctx.quadraticCurveTo(rx + rw, ry + pillH, rx + rw - radPill, ry + pillH);
          ctx.lineTo(rx + radPill, ry + pillH);
          ctx.quadraticCurveTo(rx, ry + pillH, rx, ry + pillH - radPill);
          ctx.lineTo(rx, ry + radPill);
          ctx.quadraticCurveTo(rx, ry, rx + radPill, ry);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#FFFFFF";
        } else {
          ctx.fillStyle = isLocked ? pal.starTextDim : pal.starText;
        }
        ctx.fillText(label, s.x, labelY);

        if (isNextUp || (isFreePreview && !isDone)) {
          ctx.font = `900 ${Math.max(8.5, Math.round(9 * cam.zoom))}px 'JetBrains Mono', ui-monospace, monospace`;
          ctx.fillStyle = isNextUp ? pal.accentGold : pal.accentCyan;
          ctx.fillText(
            isNextUp ? "★ UP NEXT" : "★ FREE PREVIEW",
            s.x,
            s.y - r - 14 * cam.zoom,
          );
        }

        ctx.restore();
      }

      // 9. Update & Render Click Stardust Bursts
      for (let i = burstsRef.current.length - 1; i >= 0; i -= 1) {
        const b = burstsRef.current[i];
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.vx *= 0.93;
        b.vy *= 0.93;
        b.life -= b.decay * dt;
        if (b.life <= 0) {
          burstsRef.current.splice(i, 1);
          continue;
        }
        const sc = worldToScreen(b.x, b.y);
        ctx.save();
        ctx.globalAlpha = Math.max(0, b.life);
        ctx.fillStyle = b.color;
        ctx.shadowColor = b.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(sc.x, sc.y, b.r * b.life * cam.zoom, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 9b. Supernova Shockwaves & Starlight Filament Unlock Comets
      for (let i = supernovasRef.current.length - 1; i >= 0; i -= 1) {
        const fx = supernovasRef.current[i];
        fx.elapsed += dt;
        if (fx.elapsed >= fx.duration) {
          supernovasRef.current.splice(i, 1);
          continue;
        }

        const originScreen = worldToScreen(fx.originX, fx.originY);
        // Twin expanding concentric supernova shockwaves (0..0.9s)
        if (fx.elapsed < 0.92) {
          const sp = fx.elapsed / 0.92;
          const easeOut = 1 - (1 - sp) * (1 - sp);
          ctx.save();
          // Warm central nova flash
          if (sp < 0.45) {
            const flashAlpha = (1 - sp / 0.45) * 0.72;
            const flashR = (18 + sp * 55) * cam.zoom;
            const fg = ctx.createRadialGradient(
              originScreen.x,
              originScreen.y,
              2,
              originScreen.x,
              originScreen.y,
              flashR,
            );
            fg.addColorStop(0, `rgba(255, 255, 255, ${flashAlpha.toFixed(3)})`);
            fg.addColorStop(0.45, `${fx.color}${Math.round(flashAlpha * 180).toString(16).padStart(2, "0")}`);
            fg.addColorStop(1, "rgba(0,0,0,0)");
            ctx.fillStyle = fg;
            ctx.beginPath();
            ctx.arc(originScreen.x, originScreen.y, flashR, 0, Math.PI * 2);
            ctx.fill();
          }

          // Primary golden supernova ring
          ctx.strokeStyle = fx.color;
          ctx.globalAlpha = (1 - sp) * 0.92;
          ctx.lineWidth = (3.4 * (1 - sp) + 0.8) * cam.zoom;
          ctx.shadowColor = fx.color;
          ctx.shadowBlur = 16;
          ctx.beginPath();
          ctx.arc(
            originScreen.x,
            originScreen.y,
            (14 + easeOut * 108) * cam.zoom,
            0,
            Math.PI * 2,
          );
          ctx.stroke();

          // Secondary softer accent ring trailing slightly behind
          if (sp > 0.12) {
            const sp2 = (sp - 0.12) / 0.88;
            ctx.strokeStyle = pal.accentCyan;
            ctx.globalAlpha = (1 - sp2) * 0.65;
            ctx.lineWidth = 1.6 * cam.zoom;
            ctx.beginPath();
            ctx.arc(
              originScreen.x,
              originScreen.y,
              (12 + sp2 * 82) * cam.zoom,
              0,
              Math.PI * 2,
            );
            ctx.stroke();
          }
          ctx.restore();
        }

        // Blazing Starlight Comet gliding along the curved filament to the next mission star!
        const comet = evaluateSupernovaComet(fx);
        if (comet) {
          const headScreen = worldToScreen(comet.x, comet.y);
          ctx.save();
          // Glowing curved comet tail tracing behind head
          ctx.strokeStyle = pal.accentGold;
          ctx.lineWidth = 3.2 * cam.zoom;
          ctx.lineCap = "round";
          ctx.shadowColor = pal.accentGold;
          ctx.shadowBlur = 16;
          ctx.beginPath();
          const tailSteps = 8;
          for (let ts = 0; ts <= tailSteps; ts += 1) {
            const uTail = Math.max(0, comet.progress - (ts / tailSteps) * 0.24);
            const omt = 1 - uTail;
            const wx =
              omt * omt * fx.originX +
              2 * omt * uTail * fx.ctrlX +
              uTail * uTail * fx.targetX;
            const wy =
              omt * omt * fx.originY +
              2 * omt * uTail * fx.ctrlY +
              uTail * uTail * fx.targetY;
            const pt = worldToScreen(wx, wy);
            if (ts === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          }
          ctx.stroke();

          // Luminous white-gold comet nucleus
          ctx.fillStyle = "#FFFFFF";
          ctx.shadowColor = "#FFFFFF";
          ctx.shadowBlur = 14;
          ctx.beginPath();
          ctx.arc(headScreen.x, headScreen.y, 4.6 * cam.zoom, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (!fx.arrivalTriggered && fx.elapsed >= 1.22 && fx.targetId) {
          // Ignite the next star when the comet arrives!
          fx.arrivalTriggered = true;
          spawnStardustBurst(fx.targetX, fx.targetY, pal.accentCyan, 24);
          spawnStardustBurst(fx.targetX, fx.targetY, pal.accentGold, 16);
          const nextClamped = clampAstralCamera(fx.targetX, fx.targetY, g.bounds);
          cameraRef.current.tx = nextClamped.x;
          cameraRef.current.ty = nextClamped.y;
          setSelectedId(fx.targetId);
        }
      }

      // 10. Custom Celestial Astrolabe Cursor (Zero-Lag Polaris Core + Cozy Orbital Reticle)
      const cur = cursorRef.current;
      const hoveredNode = activeHoverId ? nodeById.get(activeHoverId) : null;
      if (hoveredNode && cur.active && !cur.isDragging) {
        const hs = worldToScreen(hoveredNode.x, hoveredNode.y);
        setAstralCursorHover(cur, {
          x: hs.x,
          y: hs.y,
          radius: hoveredNode.radius * cam.zoom,
        });
      } else {
        setAstralCursorHover(cur, null);
      }
      stepAstralCursor(cur, dt);

      if (cur.opacity > 0.01 || cur.trail.length > 0 || cur.pulses.length > 0) {
        const isLightTheme = props.themeMode === "light";

        // 10a. Soft Drifting Stardust Wake (lightweight dual-circle glow — zero shadowBlur stall!)
        if (cur.trail.length > 0) {
          ctx.save();
          for (let i = 0; i < cur.trail.length; i += 1) {
            const dot = cur.trail[i];
            const p = Math.max(0, dot.life / dot.maxLife);
            const color =
              dot.tint === "gold"
                ? pal.accentGold
                : dot.tint === "accent"
                  ? pal.accent
                  : "#FFFDF5";
            const rad = dot.r * (0.4 + p * 0.7);
            ctx.fillStyle = color;
            ctx.globalAlpha = p * 0.24;
            ctx.beginPath();
            ctx.arc(dot.x, dot.y, rad * 2.1, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = p * 0.78;
            ctx.beginPath();
            ctx.arc(dot.x, dot.y, rad, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        // 10b. Expanding Celestial Click Ripple Waves
        for (let i = 0; i < cur.pulses.length; i += 1) {
          const pulse = cur.pulses[i];
          const p = Math.max(0, pulse.life / pulse.maxLife);
          const rad = 8 + (1 - p) * 28;
          ctx.save();
          ctx.globalAlpha = p * 0.68;
          ctx.strokeStyle = pal.accentGold;
          ctx.lineWidth = 1.6 * p + 0.5;
          ctx.beginPath();
          ctx.arc(pulse.x, pulse.y, rad, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        if (cur.opacity > 0.01) {
          const alpha = cur.opacity;
          const r = cur.ringRadius;
          const lock = cur.lockBlend;
          const drag = cur.dragBlend;

          // 10c. Warm Stargazer Lantern Glow around the Reticle
          ctx.save();
          ctx.globalAlpha = alpha * (isLightTheme ? 0.16 : 0.22);
          const lanternR = r + 24;
          const lg = ctx.createRadialGradient(
            cur.ringX,
            cur.ringY,
            2,
            cur.ringX,
            cur.ringY,
            lanternR,
          );
          lg.addColorStop(0, lock > 0.3 ? pal.accentGold : pal.accent);
          lg.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = lg;
          ctx.beginPath();
          ctx.arc(cur.ringX, cur.ringY, lanternR, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          // 10d. Gossamer Dotted Starlight Tether when Magnetically Locked onto a Star
          if (lock > 0.08) {
            const tetherDist = Math.hypot(
              cur.ringX - cur.rawX,
              cur.ringY - cur.rawY,
            );
            if (tetherDist > 5) {
              ctx.save();
              ctx.globalAlpha = alpha * lock * 0.55;
              ctx.strokeStyle = pal.accentGold;
              ctx.lineWidth = 1.15;
              ctx.setLineDash([2.5, 4]);
              ctx.beginPath();
              ctx.moveTo(cur.rawX, cur.rawY);
              ctx.lineTo(cur.ringX, cur.ringY);
              ctx.stroke();
              ctx.setLineDash([]);
              ctx.restore();
            }
          }

          // 10e. Smooth Spring-Damped Celestial Astrolabe Reticle
          ctx.save();
          ctx.translate(cur.ringX, cur.ringY);
          ctx.globalAlpha = alpha;

          // Faint continuous halo ring
          ctx.strokeStyle =
            drag > 0.4
              ? pal.accentCyan
              : lock > 0.4
                ? pal.accentGold
                : pal.accent;
          ctx.globalAlpha = alpha * 0.28;
          ctx.lineWidth = 1.15;
          ctx.beginPath();
          ctx.arc(0, 0, r, 0, Math.PI * 2);
          ctx.stroke();

          // Rotating twin astrolabe arcs + orbital moon pips
          ctx.save();
          ctx.rotate(cur.angle);
          ctx.globalAlpha = alpha * 0.88;
          ctx.strokeStyle =
            drag > 0.4
              ? pal.accentCyan
              : lock > 0.35
                ? pal.accentGold
                : pal.accent;
          ctx.lineWidth = 1.65;
          ctx.lineCap = "round";
          const arcSpan = Math.PI * (0.42 + lock * 0.16);
          for (const startA of [0, Math.PI]) {
            ctx.beginPath();
            ctx.arc(0, 0, r, startA + 0.24, startA + 0.24 + arcSpan);
            ctx.stroke();
          }

          // Twin tiny glowing orbital moons perched on the astrolabe ring
          const pipColor = lock > 0.35 ? "#FFFDF5" : pal.accentGold;
          ctx.fillStyle = pipColor;
          ctx.shadowColor = pipColor;
          ctx.shadowBlur = 7;
          for (const pipA of [0, Math.PI]) {
            ctx.beginPath();
            ctx.arc(
              Math.cos(pipA) * r,
              Math.sin(pipA) * r,
              1.9 + lock * 0.8,
              0,
              Math.PI * 2,
            );
            ctx.fill();
          }
          ctx.restore();

          // Cardinal compass notches (idle) / golden telescope brackets (hover) / cyan pan chevrons (drag)
          if (drag > 0.2) {
            ctx.save();
            ctx.globalAlpha = alpha * drag * 0.92;
            ctx.strokeStyle = pal.accentCyan;
            ctx.lineWidth = 1.6;
            ctx.lineCap = "round";
            ctx.lineJoin = "round";
            const dOff = r + 5.5 + Math.sin(elapsed * 8) * 1.1;
            for (let k = 0; k < 4; k += 1) {
              ctx.save();
              ctx.rotate((k * Math.PI) / 2);
              ctx.beginPath();
              ctx.moveTo(dOff - 3, -3.2);
              ctx.lineTo(dOff, 0);
              ctx.lineTo(dOff - 3, 3.2);
              ctx.stroke();
              ctx.restore();
            }
            ctx.restore();
          } else if (lock > 0.12) {
            ctx.save();
            ctx.rotate(-cur.angle * 0.35);
            ctx.globalAlpha = alpha * lock * 0.92;
            ctx.strokeStyle = pal.accentGold;
            ctx.lineWidth = 1.85;
            ctx.lineCap = "round";
            const br = r + 5;
            for (let k = 0; k < 4; k += 1) {
              const a0 = k * (Math.PI / 2) + Math.PI / 4;
              ctx.beginPath();
              ctx.arc(0, 0, br, a0 - 0.19, a0 + 0.19);
              ctx.stroke();
            }
            ctx.restore();
          } else {
            ctx.save();
            ctx.globalAlpha = alpha * 0.65;
            ctx.strokeStyle = "#FFFDF5";
            ctx.lineWidth = 1.25;
            ctx.lineCap = "round";
            for (let k = 0; k < 4; k += 1) {
              const a = (k * Math.PI) / 2;
              ctx.beginPath();
              ctx.moveTo(Math.cos(a) * (r - 2.5), Math.sin(a) * (r - 2.5));
              ctx.lineTo(Math.cos(a) * (r + 2.8), Math.sin(a) * (r + 2.8));
              ctx.stroke();
            }
            ctx.restore();
          }
          ctx.restore();

          // 10f. Zero-Lag 4-Point Polaris Star Core at exact (rawX, rawY)
          ctx.save();
          ctx.translate(cur.rawX, cur.rawY);
          ctx.globalAlpha = alpha;
          const starSpike = (7.8 + lock * 1.8 - drag * 2.2) * (1 + Math.sin(elapsed * 3.4) * 0.05);
          const starWaist = Math.max(1.5, starSpike * 0.26);

          // Crisp dark backdrop shadow so Polaris stays legible over bright stars & light themes
          ctx.fillStyle = isLightTheme
            ? "rgba(15, 23, 42, 0.72)"
            : "rgba(6, 10, 22, 0.65)";
          ctx.beginPath();
          ctx.arc(0, 0, starWaist + 2.4, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#FFFDF5";
          ctx.shadowColor =
            drag > 0.4
              ? pal.accentCyan
              : lock > 0.35
                ? pal.accentGold
                : pal.accent;
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.moveTo(0, -starSpike);
          ctx.quadraticCurveTo(starWaist, -starWaist, starSpike, 0);
          ctx.quadraticCurveTo(starWaist, starWaist, 0, starSpike);
          ctx.quadraticCurveTo(-starWaist, starWaist, -starSpike, 0);
          ctx.quadraticCurveTo(-starWaist, -starWaist, 0, -starSpike);
          ctx.closePath();
          ctx.fill();

          // Tiny glowing jewel center dot
          ctx.shadowBlur = 0;
          ctx.fillStyle =
            drag > 0.4
              ? pal.accentCyan
              : lock > 0.35
                ? pal.accentGold
                : pal.accent;
          ctx.beginPath();
          ctx.arc(0, 0, 1.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // 11. Live 60fps Mini Galaxy Radar (Bottom-Left Observatory HUD)
      ensureRadarMounted();
      if (radarCtx && radarCanvas) {
        const rctx = radarCtx;
        rctx.clearRect(0, 0, RADAR_W, RADAR_H);

        // Deep twilight radar glass fill
        rctx.fillStyle = "rgba(8, 12, 24, 0.88)";
        rctx.fillRect(0, 0, RADAR_W, RADAR_H);

        // Subtle horizontal equatorial meridian line
        rctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
        rctx.lineWidth = 1;
        rctx.beginPath();
        rctx.moveTo(RADAR_PAD, RADAR_H * 0.5);
        rctx.lineTo(RADAR_W - RADAR_PAD, RADAR_H * 0.5);
        rctx.stroke();

        // Faint constellation edges on radar
        rctx.lineWidth = 1;
        for (const edge of g.edges) {
          const fn = nodeById.get(edge.fromId);
          const tn = nodeById.get(edge.toId);
          if (!fn || !tn) continue;
          const p1 = projectRadarPoint(fn.x, fn.y, g.bounds, RADAR_W, RADAR_H, RADAR_PAD);
          const p2 = projectRadarPoint(tn.x, tn.y, g.bounds, RADAR_W, RADAR_H, RADAR_PAD);
          const lit =
            Boolean(props.completedLessons[fn.id]) &&
            Boolean(props.completedLessons[tn.id]);
          rctx.strokeStyle = lit ? `${pal.accent}99` : "rgba(148, 163, 184, 0.24)";
          rctx.beginPath();
          rctx.moveTo(p1.x, p1.y);
          rctx.lineTo(p2.x, p2.y);
          rctx.stroke();
        }

        // Cleared chapter golden auras + tiny Roman numeral ticks on radar
        rctx.font = "900 7.5px 'JetBrains Mono', ui-monospace, monospace";
        rctx.textAlign = "center";
        for (const cluster of g.clusters) {
          const cp = projectRadarPoint(
            cluster.cx,
            cluster.cy,
            g.bounds,
            RADAR_W,
            RADAR_H,
            RADAR_PAD,
          );
          const cleared =
            cluster.lessonIds.length > 0 &&
            cluster.lessonIds.every((id) => props.completedLessons[id]);
          if (cleared) {
            rctx.fillStyle = "rgba(255, 222, 89, 0.22)";
            rctx.beginPath();
            rctx.arc(cp.x, cp.y, 12, 0, Math.PI * 2);
            rctx.fill();
          }
          rctx.fillStyle = cleared ? pal.accentGold : "rgba(148, 163, 184, 0.52)";
          rctx.fillText(cluster.chapter.roman, cp.x, RADAR_H - 4);
        }

        // Every lesson star plotted cleanly on radar
        for (const node of g.nodes) {
          const rp = projectRadarPoint(
            node.x,
            node.y,
            g.bounds,
            RADAR_W,
            RADAR_H,
            RADAR_PAD,
          );
          const isDone = Boolean(props.completedLessons[node.id]);
          const isNext = !isDone && props.nextUpLessonId === node.id;
          const isLocked = isLessonLockedForUser(node.lesson, props.isPremium);
          rctx.fillStyle = isDone
            ? pal.accent
            : isNext
              ? pal.accentGold
              : isLocked
                ? "rgba(148, 163, 184, 0.45)"
                : pal.accentCyan;
          rctx.beginPath();
          rctx.arc(rp.x, rp.y, isNext ? 2.8 : node.isBoss ? 2.4 : 1.9, 0, Math.PI * 2);
          rctx.fill();
        }

        // Live translucent golden viewport rectangle showing exact visible galaxy area!
        const centerShiftX = props.isPhone ? 0 : -72;
        const viewHalfW = W * 0.5 / Math.max(0.4, cam.zoom);
        const viewHalfH = H * 0.5 / Math.max(0.4, cam.zoom);
        const viewCx = cam.x - centerShiftX / Math.max(0.4, cam.zoom);
        const viewCy = cam.y;
        const tl = projectRadarPoint(
          viewCx - viewHalfW,
          viewCy - viewHalfH,
          g.bounds,
          RADAR_W,
          RADAR_H,
          RADAR_PAD,
        );
        const br = projectRadarPoint(
          viewCx + viewHalfW,
          viewCy + viewHalfH,
          g.bounds,
          RADAR_W,
          RADAR_H,
          RADAR_PAD,
        );
        const vw = Math.max(14, br.x - tl.x);
        const vh = Math.max(14, br.y - tl.y);
        rctx.fillStyle = "rgba(255, 222, 89, 0.12)";
        rctx.strokeStyle = pal.accentGold;
        rctx.lineWidth = 1.3;
        rctx.fillRect(tl.x, tl.y, vw, vh);
        rctx.strokeRect(tl.x, tl.y, vw, vh);
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      canvas.removeEventListener("dragstart", onDragStart);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("wheel", onWheel);
      window.removeEventListener("pointermove", onWindowPointerMove);
      window.removeEventListener("pointerup", onWindowPointerUp);
      window.removeEventListener("pointercancel", onWindowPointerCancel);
      window.removeEventListener("blur", onWindowBlur);
      if (radarCanvas) {
        radarCanvas.removeEventListener("pointerdown", onRadarDown);
        radarCanvas.removeEventListener("pointermove", onRadarMove);
        radarCanvas.removeEventListener("pointerup", onRadarUp);
        radarCanvas.removeEventListener("pointercancel", onRadarUp);
        if (radarCanvas.parentNode) {
          radarCanvas.parentNode.removeChild(radarCanvas);
        }
      }
      if (ro) {
        ro.disconnect();
      } else {
        window.removeEventListener("resize", syncSize);
      }
      if (canvas.parentNode === host) {
        host.removeChild(canvas);
      }
    };
  }, [spawnStardustBurst]);

  // Selected star metadata + its chapter milestone status for the Telescope Inspector
  const selectedMeta = useMemo(() => {
    if (!selectedNode) return null;
    const lesson = selectedNode.lesson;
    const isDone = Boolean(completedLessons[lesson.id]);
    const isLocked = isLessonLockedForUser(lesson, isPremium);
    const isFreePreview = isProTrackPreviewLesson(lesson) && !isPremium;
    const isNextUp = !isDone && !isLocked && nextUpLesson?.id === lesson.id;
    const isReviewDue = dueReviewIdSet.has(lesson.id);
    const chapter = getChapterForTrackLesson(activeTrack, lesson);
    const chLessons = trackLessons.filter((l) => isLessonInChapter(l, chapter));
    const chDoneCount = chLessons.filter((l) => completedLessons[l.id]).length;
    const isChapterCleared =
      chLessons.length > 0 && chDoneCount === chLessons.length;
    const chapterBonusKey = `${activeTrack}_ch_${chapter.id}`;
    const isChapterClaimed = Boolean(claimedChapters[chapterBonusKey]);

    const stars = getLessonStarRating(
      lesson,
      completedLessons,
      completedChallenges,
      peekedSolutions,
    );
    const stageProg = getLessonStageProgress(
      lesson,
      completedLessons,
      completedChallenges,
    );
    const diffStyle = getDifficultyColor(lesson.difficulty);
    const shortSummary = getShortLessonSummary(lesson);
    return {
      lesson,
      isDone,
      isLocked,
      isFreePreview,
      isNextUp,
      isReviewDue,
      chapter,
      chDoneCount,
      chTotalCount: chLessons.length,
      isChapterCleared,
      chapterBonusKey,
      isChapterClaimed,
      stars,
      stageProg,
      diffStyle,
      shortSummary,
    };
  }, [
    selectedNode,
    completedLessons,
    isPremium,
    nextUpLesson?.id,
    dueReviewIdSet,
    activeTrack,
    trackLessons,
    claimedChapters,
    completedChallenges,
    peekedSolutions,
  ]);

  return (
    <View
      testID="roadmap-astral-chart"
      accessibilityLabel={`Interactive Astral Star Chart for ${trackLabel}`}
      style={[
        styles.observatoryFrame,
        { backgroundColor: astralPalette.skyTop },
      ]}
    >
      {Platform.OS === "web" ? (
        <View ref={hostRef} style={StyleSheet.absoluteFill} />
      ) : (
        /* Native iOS/Android Cozy Constellation Fallback */
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.nativeConstellationRow}
          style={{ backgroundColor: astralPalette.skyMid }}
        >
          {graph.nodes.map((node) => {
            const isDone = Boolean(completedLessons[node.id]);
            const isSelected = resolvedSelectedId === node.id;
            return (
              <Pressable
                key={node.id}
                style={[
                  styles.nativeStarPill,
                  isDone && { borderColor: astralPalette.accent },
                  isSelected && {
                    backgroundColor: astralPalette.cardBg,
                    borderColor: astralPalette.accentGold,
                  },
                ]}
                onPress={() => {
                  playKeyClick();
                  setSelectedId(node.id);
                  setInspectorOpen(true);
                }}
              >
                <Text style={styles.nativeStarNum}>
                  {isDone
                    ? "★"
                    : String(node.lesson.lesson_order).padStart(2, "0")}
                </Text>
                <Text style={styles.nativeStarTitle} numberOfLines={2}>
                  {node.lesson.title}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      )}

      {/* Top-Left Floating Glass Track Switcher (Home Dock Style) */}
      {tracks.length > 0 && onSelectTrack ? (
        <View
          pointerEvents="box-none"
          style={[
            styles.trackDockWrap,
            isPhone && styles.trackDockWrapPhone,
          ]}
        >
          <View style={styles.trackDockGlass}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.trackDockRow}
            >
              {tracks.map((track) => {
                const isSelected = track.key === activeTrack;
                return (
                  <Pressable
                    key={track.key}
                    accessibilityRole="button"
                    accessibilityLabel={`Switch skill map to ${track.label}`}
                    style={({ pressed }) => [
                      styles.trackPill,
                      isSelected && {
                        borderColor: track.accent,
                        backgroundColor: `${track.accent}24`,
                      },
                      pressed && { opacity: 0.85 },
                    ]}
                    onPress={() => {
                      playKeyClick();
                      onSelectTrack(track.key);
                    }}
                  >
                    <View
                      style={[
                        styles.trackPillDot,
                        { backgroundColor: track.accent },
                      ]}
                    />
                    <Text
                      style={[
                        styles.trackPillLabel,
                        isSelected && { color: track.accent },
                      ]}
                      numberOfLines={1}
                    >
                      {track.shortLabel}
                    </Text>
                    <Text
                      style={[
                        styles.trackPillStat,
                        isSelected && { color: "rgba(248, 250, 252, 0.92)" },
                      ]}
                      numberOfLines={1}
                    >
                      {track.isLocked && track.doneCount === 0
                        ? "PRO"
                        : `${track.doneCount}/${track.totalCount}`}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </View>
      ) : null}

      {/* Top-Right Observatory Zoom & Glide Controls */}
      <View
        style={[
          styles.topRightControls,
          isPhone && styles.topRightControlsPhone,
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Pan star chart left"
          style={styles.ctrlBtn}
          onPress={() => handlePanStep(-260)}
        >
          <Text style={styles.ctrlBtnText}>←</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Pan star chart right"
          style={styles.ctrlBtn}
          onPress={() => handlePanStep(260)}
        >
          <Text style={styles.ctrlBtnText}>→</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Zoom out star chart"
          style={styles.ctrlBtn}
          onPress={() => handleAdjustZoom(-0.15)}
        >
          <Text style={styles.ctrlBtnText}>−</Text>
        </Pressable>
        <View style={styles.zoomReadout}>
          <Text style={styles.zoomReadoutText}>{zoomDisplay}%</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Zoom in star chart"
          style={styles.ctrlBtn}
          onPress={() => handleAdjustZoom(0.15)}
        >
          <Text style={styles.ctrlBtnText}>+</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Center star chart on active mission"
          style={[styles.ctrlBtn, styles.ctrlCenterBtn]}
          onPress={handleRecenter}
        >
          <Text style={[styles.ctrlBtnText, { color: astralPalette.accent }]}>
            ⌖ NEXT
          </Text>
        </Pressable>
        {onDevSetLessonsCompletion ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Toggle Astral Chart dev testing tools"
            style={[
              styles.ctrlBtn,
              styles.ctrlDevBtn,
              devPanelOpen && {
                backgroundColor: StudioColors.yellow,
                borderColor: StudioColors.ink,
              },
            ]}
            onPress={() => {
              playKeyClick();
              setDevPanelOpen((prev) => !prev);
            }}
          >
            <Text
              style={[
                styles.ctrlBtnText,
                { color: devPanelOpen ? StudioColors.ink : StudioColors.yellow },
              ]}
            >
              ⚙ DEV
            </Text>
          </Pressable>
        ) : null}
      </View>

      {/* Collapsible Local Dev Testing Sandbox (Complete Star / Chapter / Replay Supernova) */}
      {devPanelOpen && onDevSetLessonsCompletion ? (
        <View
          testID="astral-dev-tools"
          style={[
            styles.devPanelCard,
            {
              backgroundColor: astralPalette.cardBg,
              borderColor: StudioColors.yellow,
            },
          ]}
        >
          <View style={styles.devPanelHeader}>
            <Text style={styles.devPanelKicker}>⚙ DEV SANDBOX · CONSTELLATION FX</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close dev testing tools"
              style={styles.inspCloseBtn}
              onPress={() => {
                playKeyClick();
                setDevPanelOpen(false);
              }}
            >
              <Text style={styles.inspCloseText}>✕</Text>
            </Pressable>
          </View>

          <Text style={styles.devTargetText} numberOfLines={1}>
            TARGET:{" "}
            {selectedMeta
              ? `CH.${selectedMeta.chapter.roman} · #${String(selectedMeta.lesson.lesson_order).padStart(2, "0")} ${selectedMeta.lesson.title}`
              : "NO STAR SELECTED"}
          </Text>

          <View style={styles.devBtnGrid}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Dev complete selected lesson star"
              style={[styles.devActionBtn, { borderColor: astralPalette.accent }]}
              onPress={() => {
                const target = selectedNode || graph.nodes[0];
                if (!target) return;
                onDevSetLessonsCompletion({ [target.id]: true });
                triggerSupernovaForLesson(target.id, true);
                const ch = graph.clusters.find((c) => c.chapter.id === target.chapterId);
                if (
                  ch &&
                  ch.lessonIds.every(
                    (id) => id === target.id || Boolean(completedLessons[id]),
                  )
                ) {
                  triggerChapterAwakening(target.chapterId, false);
                  showDevToast(`★ CH.${ch.chapter.roman} CONSTELLATION AWAKENED!`);
                } else {
                  showDevToast(`★ SOLVED: ${target.lesson.title}`);
                }
              }}
            >
              <Text style={[styles.devActionText, { color: astralPalette.accent }]}>
                ★ COMPLETE STAR
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Dev complete current chapter"
              style={[styles.devActionBtn, { borderColor: StudioColors.yellow }]}
              onPress={() => {
                const chId =
                  selectedNode?.chapterId ?? graph.clusters[0]?.chapter.id;
                const cluster = graph.clusters.find((c) => c.chapter.id === chId);
                if (!cluster) return;
                const updates: Record<string, boolean> = {};
                for (const id of cluster.lessonIds) updates[id] = true;
                onDevSetLessonsCompletion(updates);
                triggerChapterAwakening(cluster.chapter.id, true);
                const lastId = cluster.lessonIds[cluster.lessonIds.length - 1];
                if (lastId) triggerSupernovaForLesson(lastId, false);
                showDevToast(
                  `✦ CH.${cluster.chapter.roman} (${getConstellationFigure(cluster.chapter.id).latinName}) AWAKENED!`,
                );
              }}
            >
              <Text style={[styles.devActionText, { color: StudioColors.yellow }]}>
                ✦ COMPLETE CHAPTER
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Dev replay supernova animation"
              style={[styles.devActionBtn, { borderColor: astralPalette.accentCyan }]}
              onPress={() => {
                const target = selectedNode || graph.nodes[0];
                if (!target) return;
                triggerSupernovaForLesson(target.id, true);
                showDevToast(`⚡ SUPERNOVA FIRED ON #${target.lesson.lesson_order}`);
              }}
            >
              <Text style={[styles.devActionText, { color: astralPalette.accentCyan }]}>
                ⚡ REPLAY NOVA
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Dev uncomplete selected star"
              style={styles.devActionBtn}
              onPress={() => {
                const target = selectedNode || graph.nodes[0];
                if (!target) return;
                playKeyClick();
                onDevSetLessonsCompletion({ [target.id]: false });
                showDevToast(`↺ UNSOLVED: ${target.lesson.title}`);
              }}
            >
              <Text style={styles.devActionText}>↺ UNSOLVE STAR</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Dev complete entire active track"
              style={[styles.devActionBtn, { borderColor: StudioColors.pink }]}
              onPress={() => {
                const updates: Record<string, boolean> = {};
                for (const n of graph.nodes) updates[n.id] = true;
                onDevSetLessonsCompletion(updates);
                const activeCh =
                  selectedNode?.chapterId ?? graph.clusters[0]?.chapter.id ?? 1;
                triggerChapterAwakening(activeCh, true);
                showDevToast(`✦ ALL ${graph.clusters.length} CONSTELLATIONS AWAKENED!`);
              }}
            >
              <Text style={[styles.devActionText, { color: StudioColors.pink }]}>
                ✦ AWAKEN ALL TRACK
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Dev reset active track progress"
              style={styles.devActionBtn}
              onPress={() => {
                playKeyClick();
                const updates: Record<string, boolean> = {};
                for (const n of graph.nodes) updates[n.id] = false;
                onDevSetLessonsCompletion(updates);
                showDevToast("↺ TRACK PROGRESS RESET TO 0%");
              }}
            >
              <Text style={[styles.devActionText, { color: "#FCA5A5" }]}>
                ✕ RESET TRACK
              </Text>
            </Pressable>
          </View>

          {devToast ? (
            <Text style={styles.devToastText} numberOfLines={1}>
              {devToast}
            </Text>
          ) : null}
        </View>
      ) : null}

      {/* Floating Telescope Lesson Inspector Card */}
      {selectedMeta && inspectorOpen ? (
        <View
          testID="astral-star-inspector"
          style={[
            styles.inspectorCard,
            isPhone && styles.inspectorCardPhone,
            {
              backgroundColor: astralPalette.cardBg,
              borderColor: selectedMeta.isNextUp
                ? astralPalette.accentGold
                : astralPalette.cardBorder,
            },
          ]}
        >
          <View style={styles.inspTopRow}>
            <View
              style={[
                styles.inspStatusPill,
                {
                  backgroundColor: selectedMeta.isDone
                    ? StudioColors.mint
                    : selectedMeta.isNextUp
                      ? StudioColors.lime
                      : selectedMeta.lesson.is_recap
                        ? StudioColors.yellow
                        : selectedMeta.isLocked
                          ? StudioColors.pink
                          : astralPalette.accentCyan,
                },
              ]}
            >
              {(() => {
                const pillIcon: StudioIconName = selectedMeta.isDone
                  ? "star"
                  : selectedMeta.lesson.is_recap
                    ? "trophy"
                    : selectedMeta.isReviewDue
                      ? "sparkles"
                      : selectedMeta.isFreePreview
                        ? "star"
                        : selectedMeta.isNextUp
                          ? "astral_compass"
                          : selectedMeta.isLocked
                            ? "lock"
                            : "astral_compass";
                const pillLabel = selectedMeta.isDone
                  ? `SOLVED · ${[1, 2, 3].map((s) => (s <= selectedMeta.stars ? "★" : "☆")).join("")}`
                  : selectedMeta.lesson.is_recap
                    ? `CH. ${selectedMeta.chapter.roman} RECAP BOSS`
                    : selectedMeta.isReviewDue
                      ? "REVIEW DUE"
                      : selectedMeta.isFreePreview
                        ? "FREE PREVIEW"
                        : selectedMeta.isNextUp
                          ? "NEXT MISSION"
                          : selectedMeta.isLocked
                            ? "PRO MODULE"
                            : `MODULE ${String(selectedMeta.lesson.lesson_order).padStart(2, "0")}`;
                return (
                  <>
                    <StudioIcon name={pillIcon} size={14} />
                    <Text style={styles.inspStatusText}>{pillLabel}</Text>
                  </>
                );
              })()}
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close star inspector"
              style={styles.inspCloseBtn}
              onPress={() => {
                playKeyClick();
                setInspectorOpen(false);
              }}
            >
              <Text style={styles.inspCloseText}>✕</Text>
            </Pressable>
          </View>

          <Text style={styles.inspChapterLabel}>
            CHAPTER {selectedMeta.chapter.roman} ·{" "}
            {selectedMeta.chapter.title.toUpperCase()} ({selectedMeta.chDoneCount}
            /{selectedMeta.chTotalCount})
          </Text>
          <Text style={styles.inspTitle} numberOfLines={2}>
            {selectedMeta.lesson.title}
          </Text>
          {selectedMeta.shortSummary ? (
            <Text style={styles.inspSummary} numberOfLines={isPhone ? 2 : 3}>
              {selectedMeta.shortSummary}
            </Text>
          ) : null}

          <View style={styles.inspMetaRow}>
            {selectedMeta.lesson.difficulty ? (
              <View
                style={[
                  styles.inspMetaChip,
                  {
                    backgroundColor: selectedMeta.diffStyle.bg,
                    borderColor: selectedMeta.diffStyle.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.inspMetaChipText,
                    { color: selectedMeta.diffStyle.text },
                  ]}
                >
                  {selectedMeta.lesson.difficulty}
                </Text>
              </View>
            ) : null}

            {selectedMeta.lesson.complexities?.time ? (
              <View style={styles.inspDarkChip}>
                <Text style={styles.inspDarkChipText}>
                  {selectedMeta.lesson.complexities.time}
                </Text>
              </View>
            ) : null}

            {selectedMeta.stageProg.totalStages > 1 ? (
              <View style={styles.inspDarkChip}>
                <StudioIcon name="target" size={13} />
                <Text style={styles.inspDarkChipText}>
                  {selectedMeta.stageProg.solvedStages}/
                  {selectedMeta.stageProg.totalStages}
                </Text>
              </View>
            ) : null}

            <View
              style={[
                styles.inspDarkChip,
                { borderColor: astralPalette.accent },
              ]}
            >
              <Text
                style={[
                  styles.inspDarkChipText,
                  { color: astralPalette.accent },
                ]}
              >
                {selectedMeta.isDone ? "✓ 50 XP" : "+50 XP"}
              </Text>
            </View>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Launch ${selectedMeta.lesson.title} in Code Studio`}
            style={({ pressed }) => [
              styles.inspLaunchBtn,
              {
                backgroundColor: selectedMeta.isLocked
                  ? StudioColors.pink
                  : astralPalette.accent,
              },
              pressed && { transform: [{ translateX: 1 }, { translateY: 1 }] },
            ]}
            onPress={() => {
              playKeyClick();
              onSelectLesson(selectedMeta.lesson);
            }}
          >
            <StudioIcon
              name={selectedMeta.isLocked ? "lock" : "studio_launch"}
              size={16}
            />
            <Text style={styles.inspLaunchBtnText}>
              {selectedMeta.isLocked
                ? "PREVIEW & UNLOCK PRO →"
                : selectedMeta.isDone
                  ? "REPLAY IN CODE STUDIO →"
                  : "LAUNCH IN CODE STUDIO →"}
            </Text>
          </Pressable>

          {/* In-Inspector Chapter Milestone Claim / Certificate Action when Chapter Cleared */}
          {selectedMeta.isChapterCleared &&
          !selectedMeta.isChapterClaimed &&
          onClaimChapterBonus ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Claim Chapter ${selectedMeta.chapter.roman} +100 XP bonus`}
              style={styles.inspBonusBtn}
              onPress={() => {
                onClaimChapterBonus(selectedMeta.chapterBonusKey, 100);
              }}
            >
              <StudioIcon name="gift" size={14} />
              <Text style={styles.inspBonusBtnText}>
                CLAIM CH. {selectedMeta.chapter.roman} BONUS (+100 XP) →
              </Text>
            </Pressable>
          ) : selectedMeta.isChapterCleared && onOpenChapterCertificate ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`View Chapter ${selectedMeta.chapter.roman} certificate`}
              style={styles.inspCertBtn}
              onPress={() => {
                playKeyClick();
                onOpenChapterCertificate(activeTrack, selectedMeta.chapter);
              }}
            >
              <StudioIcon name="grad" size={14} />
              <Text style={styles.inspCertBtnText}>
                VIEW CH. {selectedMeta.chapter.roman} CERTIFICATE ↗
              </Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      {/* Bottom-Left Live Interactive Mini Galaxy Radar (Web Desktop/Tablet) */}
      {Platform.OS === "web" && !isPhone ? (
        <View
          testID="astral-galaxy-radar"
          accessibilityLabel="Interactive Mini Galaxy Radar — click or drag to warp"
          style={styles.radarWrap}
        >
          <View style={styles.radarHeaderRow}>
            <Text style={[styles.radarKicker, { color: astralPalette.accentGold }]}>
              ◎ GALAXY RADAR
            </Text>
            <Text style={styles.radarHint}>CLICK / DRAG</Text>
          </View>
          <View ref={radarHostRef} style={styles.radarCanvasFrame} />
        </View>
      ) : null}

      {/* Bottom Constellation Chapter Quick-Jump Dock */}
      {graph.clusters.length > 0 ? (
        <View style={styles.chapterDockWrap}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chapterDockRow}
          >
          {graph.clusters.map((cluster) => {
            const done = cluster.lessonIds.filter(
              (id) => completedLessons[id],
            ).length;
            const total = cluster.lessonIds.length;
            const cleared = total > 0 && done === total;
            const bonusKey = `${activeTrack}_ch_${cluster.chapter.id}`;
            const hasUnclaimedBonus = cleared && !claimedChapters[bonusKey];
            const isActive = activeJumpChapter === cluster.chapter.id;
            return (
              <Pressable
                key={cluster.chapter.id}
                accessibilityRole="button"
                accessibilityLabel={`Jump star chart to Chapter ${cluster.chapter.roman}: ${cluster.chapter.title}`}
                style={[
                  styles.dockPill,
                  isActive && {
                    backgroundColor: astralPalette.accent,
                    borderColor: StudioColors.ink,
                  },
                  cleared &&
                    !isActive && {
                      borderColor: astralPalette.accentGold,
                    },
                ]}
                onPress={() => {
                  playKeyClick();
                  setActiveJumpChapter(cluster.chapter.id);
                  glideToPoint(cluster.cx, cluster.cy, false);
                  const firstInCh =
                    graph.nodes.find(
                      (n) =>
                        n.chapterId === cluster.chapter.id &&
                        !completedLessons[n.id],
                    ) ||
                    graph.nodes.find((n) => n.chapterId === cluster.chapter.id);
                  if (firstInCh) {
                    setSelectedId(firstInCh.id);
                    setInspectorOpen(true);
                    spawnStardustBurst(
                      firstInCh.x,
                      firstInCh.y,
                      astralPalette.accentGold,
                      16,
                    );
                  }
                }}
              >
                <Text
                  style={[
                    styles.dockPillText,
                    isActive && { color: StudioColors.ink },
                    cleared && !isActive && { color: astralPalette.accentGold },
                  ]}
                >
                  CH. {cluster.chapter.roman} ({done}/{total}
                  {hasUnclaimedBonus ? " 🎁" : cleared ? " ★" : ""})
                </Text>
              </Pressable>
              );
            })}
          </ScrollView>
        </View>
      ) : null}
    </View>
  );
}

const createStyles = (_colors: StudioThemeColors) =>
  StyleSheet.create({
    observatoryFrame: {
      flex: 1,
      width: "100%",
      height: "100%",
      overflow: "hidden",
      position: "relative",
      backgroundColor: "#070A14",
    },
    trackDockWrap: {
      position: "absolute",
      top: 14,
      left: 14,
      maxWidth: "66%",
      zIndex: 15,
    },
    trackDockWrapPhone: {
      top: 10,
      left: 10,
      right: 10,
      maxWidth: "100%",
    },
    trackDockGlass: {
      maxWidth: "100%",
      borderRadius: 15,
      backgroundColor: "rgba(13, 15, 22, 0.80)",
      borderWidth: 1,
      borderColor: "rgba(255, 255, 255, 0.12)",
      paddingHorizontal: 7,
      paddingVertical: 5,
      ...Platform.select({
        web: {
          backdropFilter: "blur(18px) saturate(140%)",
          WebkitBackdropFilter: "blur(18px) saturate(140%)",
          boxShadow:
            "0 14px 36px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.08)",
        } as any,
        default: {},
      }),
    },
    trackDockRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
    },
    trackPill: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 10,
      backgroundColor: "rgba(255, 255, 255, 0.05)",
      borderWidth: 1,
      borderColor: "rgba(255, 255, 255, 0.1)",
      ...Platform.select({
        web: { cursor: "pointer", userSelect: "none" } as any,
        default: {},
      }),
    },
    trackPillDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
    },
    trackPillLabel: {
      color: "rgba(244, 240, 230, 0.90)",
      fontSize: 11.5,
      lineHeight: 14,
      includeFontPadding: false,
      fontWeight: "800",
    },
    trackPillStat: {
      color: "rgba(148, 163, 184, 0.78)",
      fontFamily: MonoFont,
      fontSize: 9.5,
      lineHeight: 12,
      includeFontPadding: false,
      fontWeight: "800",
    },
    topRightControls: {
      position: "absolute",
      top: 14,
      right: 14,
      zIndex: 15,
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      backgroundColor: "rgba(13, 15, 22, 0.80)",
      borderWidth: 1,
      borderColor: "rgba(255, 255, 255, 0.12)",
      borderRadius: 14,
      padding: 5,
      ...Platform.select({
        web: {
          backdropFilter: "blur(18px) saturate(140%)",
          WebkitBackdropFilter: "blur(18px) saturate(140%)",
          boxShadow:
            "0 14px 36px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.08)",
        } as any,
        default: {},
      }),
    },
    topRightControlsPhone: {
      top: 56,
      right: 10,
    },
    ctrlBtn: {
      paddingHorizontal: 9,
      paddingVertical: 6,
      borderRadius: 6,
      backgroundColor: "rgba(255, 255, 255, 0.06)",
      ...Platform.select({ web: { cursor: "pointer", userSelect: "none" } }),
    },
    ctrlCenterBtn: {
      paddingHorizontal: 10,
    },
    ctrlDevBtn: {
      paddingHorizontal: 9,
      borderWidth: 1,
      borderColor: "rgba(255, 222, 89, 0.35)",
    },
    devPanelCard: {
      position: "absolute",
      top: 76,
      left: 14,
      width: 284,
      borderRadius: 13,
      borderWidth: 2,
      padding: 11,
      gap: 8,
      ...HardShadow,
    },
    devPanelHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 6,
    },
    devPanelKicker: {
      color: StudioColors.yellow,
      fontFamily: MonoFont,
      fontSize: 9.5,
      fontWeight: "900",
      letterSpacing: 0.6,
    },
    devTargetText: {
      color: "rgba(226, 232, 240, 0.84)",
      fontFamily: MonoFont,
      fontSize: 9,
      fontWeight: "700",
    },
    devBtnGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 6,
    },
    devActionBtn: {
      width: "48%",
      paddingVertical: 7,
      paddingHorizontal: 7,
      borderRadius: 7,
      borderWidth: 1.2,
      borderColor: "rgba(255, 255, 255, 0.2)",
      backgroundColor: "rgba(255, 255, 255, 0.06)",
      alignItems: "center",
      justifyContent: "center",
      ...Platform.select({ web: { cursor: "pointer", userSelect: "none" } }),
    },
    devActionText: {
      color: "#F8FAFC",
      fontFamily: MonoFont,
      fontSize: 8.5,
      fontWeight: "900",
      letterSpacing: 0.3,
    },
    devToastText: {
      color: StudioColors.yellow,
      fontFamily: MonoFont,
      fontSize: 9,
      fontWeight: "800",
      paddingTop: 2,
    },
    radarWrap: {
      position: "absolute",
      bottom: 68,
      left: 14,
      backgroundColor: "rgba(13, 15, 22, 0.80)",
      borderWidth: 1,
      borderColor: "rgba(255, 222, 89, 0.28)",
      borderRadius: 13,
      padding: 6,
      gap: 4,
      ...Platform.select({
        web: {
          backdropFilter: "blur(16px) saturate(135%)",
          WebkitBackdropFilter: "blur(16px) saturate(135%)",
          boxShadow: "0 14px 36px rgba(0, 0, 0, 0.45)",
        } as any,
        default: {},
      }),
    },
    radarHeaderRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 3,
    },
    radarKicker: {
      fontFamily: MonoFont,
      fontSize: 8.5,
      fontWeight: "900",
      letterSpacing: 0.6,
    },
    radarHint: {
      color: "rgba(148, 163, 184, 0.72)",
      fontFamily: MonoFont,
      fontSize: 8,
      fontWeight: "800",
    },
    radarCanvasFrame: {
      width: 248,
      height: 66,
      borderRadius: 7,
      overflow: "hidden",
      borderWidth: 1,
      borderColor: "rgba(255, 255, 255, 0.12)",
    },
    ctrlBtnText: {
      color: "#F8FAFC",
      fontFamily: MonoFont,
      fontSize: 10.5,
      fontWeight: "900",
    },
    zoomReadout: {
      paddingHorizontal: 5,
    },
    zoomReadoutText: {
      color: "rgba(203, 213, 225, 0.8)",
      fontFamily: MonoFont,
      fontSize: 9.5,
      fontWeight: "800",
    },
    inspectorCard: {
      position: "absolute",
      right: 16,
      top: 66,
      width: 308,
      borderRadius: 16,
      borderWidth: 1.5,
      padding: 15,
      gap: 7,
      ...Platform.select({
        web: {
          backdropFilter: "blur(20px) saturate(140%)",
          WebkitBackdropFilter: "blur(20px) saturate(140%)",
          boxShadow:
            "0 20px 52px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.08)",
        } as any,
        default: {},
      }),
    },
    inspectorCardPhone: {
      top: undefined,
      bottom: 60,
      left: 10,
      right: 10,
      width: undefined,
      padding: 12,
    },
    inspTopRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 8,
    },
    inspStatusPill: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      minHeight: 26,
      paddingHorizontal: 9,
      paddingVertical: 4,
      borderRadius: 7,
      borderWidth: 1.5,
      borderColor: StudioColors.ink,
    },
    inspStatusText: {
      color: StudioColors.ink,
      fontFamily: MonoFont,
      fontSize: 9.5,
      lineHeight: 12,
      includeFontPadding: false,
      fontWeight: "900",
      letterSpacing: 0.4,
    },
    inspCloseBtn: {
      width: 24,
      height: 24,
      borderRadius: 6,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: "rgba(255, 255, 255, 0.09)",
      borderWidth: 1,
      borderColor: "rgba(255, 255, 255, 0.16)",
      ...Platform.select({ web: { cursor: "pointer" } }),
    },
    inspCloseText: {
      color: "#E2E8F0",
      fontSize: 11,
      fontWeight: "900",
    },
    inspChapterLabel: {
      color: "rgba(203, 213, 225, 0.68)",
      fontFamily: MonoFont,
      fontSize: 9,
      fontWeight: "800",
      letterSpacing: 0.7,
    },
    inspTitle: {
      color: "#FFFFFF",
      fontSize: 16.5,
      fontWeight: "900",
      lineHeight: 21,
    },
    inspSummary: {
      color: "rgba(226, 232, 240, 0.82)",
      fontSize: 12,
      lineHeight: 17,
      fontWeight: "500",
    },
    inspMetaRow: {
      flexDirection: "row",
      alignItems: "center",
      flexWrap: "wrap",
      gap: 6,
      marginTop: 2,
    },
    inspMetaChip: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      height: 26,
      paddingHorizontal: 8,
      borderRadius: 6,
      borderWidth: 1,
    },
    inspMetaChipText: {
      fontFamily: MonoFont,
      fontSize: 9.5,
      lineHeight: 12,
      includeFontPadding: false,
      fontWeight: "900",
    },
    inspDarkChip: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 5,
      height: 26,
      paddingHorizontal: 8,
      borderRadius: 6,
      borderWidth: 1,
      borderColor: "rgba(255, 255, 255, 0.18)",
      backgroundColor: "rgba(255, 255, 255, 0.06)",
    },
    inspDarkChipText: {
      color: "#E2E8F0",
      fontFamily: MonoFont,
      fontSize: 9.5,
      lineHeight: 12,
      includeFontPadding: false,
      fontWeight: "800",
    },
    inspLaunchBtn: {
      marginTop: 5,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 7,
      minHeight: 40,
      borderRadius: 10,
      borderWidth: 2,
      borderColor: StudioColors.ink,
      paddingVertical: 9,
      paddingHorizontal: 12,
      ...HardShadowSm,
      ...Platform.select({ web: { cursor: "pointer", userSelect: "none" } }),
    },
    inspLaunchBtnText: {
      color: StudioColors.ink,
      fontFamily: MonoFont,
      fontSize: 11,
      lineHeight: 14,
      includeFontPadding: false,
      fontWeight: "900",
      letterSpacing: 0.4,
    },
    inspBonusBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      minHeight: 34,
      borderRadius: 8,
      borderWidth: 1.5,
      borderColor: StudioColors.ink,
      backgroundColor: StudioColors.yellow,
      paddingVertical: 6,
      paddingHorizontal: 10,
      ...Platform.select({ web: { cursor: "pointer", userSelect: "none" } }),
    },
    inspBonusBtnText: {
      color: StudioColors.ink,
      fontFamily: MonoFont,
      fontSize: 10,
      lineHeight: 13,
      includeFontPadding: false,
      fontWeight: "900",
      letterSpacing: 0.4,
    },
    inspCertBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      minHeight: 34,
      borderRadius: 8,
      borderWidth: 1.5,
      borderColor: StudioColors.ink,
      backgroundColor: StudioColors.violet,
      paddingVertical: 6,
      paddingHorizontal: 10,
      ...Platform.select({ web: { cursor: "pointer", userSelect: "none" } }),
    },
    inspCertBtnText: {
      color: StudioColors.ink,
      fontFamily: MonoFont,
      fontSize: 10,
      lineHeight: 13,
      includeFontPadding: false,
      fontWeight: "900",
      letterSpacing: 0.4,
    },
    chapterDockWrap: {
      position: "absolute",
      bottom: 14,
      left: 14,
      right: 14,
      alignItems: "center",
    },
    chapterDockRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingHorizontal: 9,
      paddingVertical: 6,
      backgroundColor: "rgba(13, 15, 22, 0.80)",
      borderWidth: 1,
      borderColor: "rgba(255, 255, 255, 0.12)",
      borderRadius: 15,
      ...Platform.select({
        web: {
          backdropFilter: "blur(18px) saturate(140%)",
          WebkitBackdropFilter: "blur(18px) saturate(140%)",
          boxShadow:
            "0 14px 36px rgba(0, 0, 0, 0.48), inset 0 1px 0 rgba(255, 255, 255, 0.08)",
        } as any,
        default: {},
      }),
    },
    dockPill: {
      paddingHorizontal: 11,
      paddingVertical: 6,
      borderRadius: 7,
      borderWidth: 1,
      borderColor: "rgba(255, 255, 255, 0.16)",
      backgroundColor: "rgba(255, 255, 255, 0.05)",
      ...Platform.select({ web: { cursor: "pointer", userSelect: "none" } }),
    },
    dockPillText: {
      color: "#E2E8F0",
      fontFamily: MonoFont,
      fontSize: 10,
      fontWeight: "800",
    },
    nativeConstellationRow: {
      padding: 20,
      paddingTop: 68,
      paddingBottom: 70,
      gap: 12,
      alignItems: "center",
    },
    nativeStarPill: {
      width: 132,
      padding: 12,
      borderRadius: 12,
      borderWidth: 1.5,
      borderColor: "rgba(255, 255, 255, 0.2)",
      backgroundColor: "rgba(15, 23, 42, 0.78)",
      alignItems: "center",
      gap: 6,
    },
    nativeStarNum: {
      color: StudioColors.yellow,
      fontFamily: MonoFont,
      fontSize: 14,
      fontWeight: "900",
    },
    nativeStarTitle: {
      color: "#F8FAFC",
      fontSize: 11.5,
      fontWeight: "800",
      textAlign: "center",
    },
  });
