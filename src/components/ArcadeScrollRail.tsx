import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  GestureResponderEvent,
  Platform,
  StyleSheet,
  View,
} from "react-native";
import { HardShadowSm, StudioThemeColors } from "../constants/theme";
import { useTheme, useThemedStyles } from "../constants/themeContext";
import {
  computeScrollRailMetrics,
  dragDeltaToScrollOffset,
  railPointToScrollOffset,
} from "../utils/scrollRail";

const USE_NATIVE_DRIVER = Platform.OS !== "web";

export interface ArcadeScrollRailProps {
  viewportHeight: number;
  contentHeight: number;
  scrollOffset: number;
  accentColor: string;
  onRequestScrollTo: (offsetY: number) => void;
  topInset?: number;
  bottomInset?: number;
  testID?: string;
}

export default function ArcadeScrollRail({
  viewportHeight,
  contentHeight,
  scrollOffset,
  accentColor,
  onRequestScrollTo,
  topInset = 6,
  bottomInset = 6,
  testID = "arcade-scroll-rail",
}: ArcadeScrollRailProps): React.ReactElement | null {
  const { colors } = useTheme();
  const styles = useThemedStyles(getStyles);
  const [hovered, setHovered] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [emphasisAnim] = useState(() => new Animated.Value(0));
  const dragCleanupRef = useRef<(() => void) | null>(null);
  const nativeDragStartRef = useRef({ pageY: 0, scrollOffset: 0 });

  const trackHeight = Math.max(0, viewportHeight - topInset - bottomInset);
  const metrics = useMemo(
    () =>
      computeScrollRailMetrics({
        viewportHeight,
        contentHeight,
        scrollOffset,
        trackHeight,
      }),
    [viewportHeight, contentHeight, scrollOffset, trackHeight],
  );

  const latestRef = useRef({
    metrics,
    scrollOffset,
    trackHeight,
    onRequestScrollTo,
  });

  useEffect(() => {
    latestRef.current = {
      metrics,
      scrollOffset,
      trackHeight,
      onRequestScrollTo,
    };
  }, [metrics, scrollOffset, trackHeight, onRequestScrollTo]);

  useEffect(() => {
    Animated.spring(emphasisAnim, {
      toValue: hovered || dragging ? 1 : 0,
      friction: 7,
      tension: 210,
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start();
  }, [hovered, dragging, emphasisAnim]);

  useEffect(() => {
    return () => {
      dragCleanupRef.current?.();
      dragCleanupRef.current = null;
    };
  }, []);

  if (!metrics.canScroll) {
    return null;
  }

  const thumbScaleX = emphasisAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.18],
  });

  const isEngaged = hovered || dragging;

  const nativeResponderProps =
    Platform.OS !== "web"
      ? {
          onStartShouldSetResponder: () => latestRef.current.metrics.canScroll,
          onMoveShouldSetResponder: () => latestRef.current.metrics.canScroll,
          onResponderTerminationRequest: () => false,
          onResponderGrant: (evt: GestureResponderEvent) => {
            const {
              metrics: current,
              scrollOffset: currentOffset,
              trackHeight: currentTrack,
              onRequestScrollTo: scrollTo,
            } = latestRef.current;
            if (!current.canScroll) return;

            const locationY = evt.nativeEvent.locationY;
            const hitThumb =
              locationY >= current.thumbOffset &&
              locationY <= current.thumbOffset + current.thumbHeight;

            let startScrollOffset = currentOffset;
            if (!hitThumb) {
              startScrollOffset = railPointToScrollOffset({
                pointY: locationY,
                trackHeight: currentTrack,
                thumbHeight: current.thumbHeight,
                maxScrollOffset: current.maxScrollOffset,
              });
              scrollTo(startScrollOffset);
            }

            nativeDragStartRef.current = {
              pageY: evt.nativeEvent.pageY,
              scrollOffset: startScrollOffset,
            };
            setDragging(true);
          },
          onResponderMove: (evt: GestureResponderEvent) => {
            const { metrics: current, onRequestScrollTo: scrollTo } =
              latestRef.current;
            if (!current.canScroll) return;

            const nextOffset = dragDeltaToScrollOffset({
              startScrollOffset: nativeDragStartRef.current.scrollOffset,
              deltaY: evt.nativeEvent.pageY - nativeDragStartRef.current.pageY,
              maxScrollOffset: current.maxScrollOffset,
              maxThumbOffset: current.maxThumbOffset,
            });
            scrollTo(nextOffset);
          },
          onResponderRelease: () => setDragging(false),
          onResponderTerminate: () => setDragging(false),
        }
      : {};

  const webMouseHandlers =
    Platform.OS === "web"
      ? ({
          onMouseEnter: () => setHovered(true),
          onMouseLeave: () => setHovered(false),
          onMouseDown: (event: any) => {
            if (event.button !== 0) return;
            event.preventDefault();
            event.stopPropagation();

            dragCleanupRef.current?.();

            const rect = event.currentTarget?.getBoundingClientRect?.();
            if (!rect) return;

            const {
              metrics: current,
              scrollOffset: currentOffset,
              trackHeight: currentTrack,
              onRequestScrollTo: scrollTo,
            } = latestRef.current;
            if (!current.canScroll) return;

            const localY = event.clientY - rect.top;
            const hitThumb =
              localY >= current.thumbOffset &&
              localY <= current.thumbOffset + current.thumbHeight;

            let startScrollOffset = currentOffset;
            if (!hitThumb) {
              startScrollOffset = railPointToScrollOffset({
                pointY: localY,
                trackHeight: currentTrack,
                thumbHeight: current.thumbHeight,
                maxScrollOffset: current.maxScrollOffset,
              });
              scrollTo(startScrollOffset);
            }

            const startClientY = event.clientY;
            setDragging(true);

            if (typeof window === "undefined") return;

            const prevUserSelect =
              typeof document !== "undefined"
                ? document.body.style.userSelect
                : "";
            if (typeof document !== "undefined") {
              document.body.style.userSelect = "none";
            }

            const handleMouseMove = (moveEvent: MouseEvent) => {
              const latest = latestRef.current;
              if (!latest.metrics.canScroll) return;
              const nextOffset = dragDeltaToScrollOffset({
                startScrollOffset,
                deltaY: moveEvent.clientY - startClientY,
                maxScrollOffset: latest.metrics.maxScrollOffset,
                maxThumbOffset: latest.metrics.maxThumbOffset,
              });
              latest.onRequestScrollTo(nextOffset);
            };

            const cleanup = () => {
              window.removeEventListener("mousemove", handleMouseMove);
              window.removeEventListener("mouseup", handleMouseUp);
              if (typeof document !== "undefined") {
                document.body.style.userSelect = prevUserSelect;
              }
              setDragging(false);
              dragCleanupRef.current = null;
            };

            const handleMouseUp = () => {
              cleanup();
            };

            dragCleanupRef.current = cleanup;
            window.addEventListener("mousemove", handleMouseMove);
            window.addEventListener("mouseup", handleMouseUp);
          },
        } as any)
      : {};

  return (
    <View
      testID={testID}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel="Menu scrollbar"
      style={[
        styles.railHitArea,
        { top: topInset, bottom: bottomInset },
        Platform.OS === "web" &&
          ({
            cursor: dragging ? "grabbing" : "pointer",
            userSelect: "none",
          } as any),
      ]}
      {...nativeResponderProps}
      {...webMouseHandlers}
    >
      <View
        pointerEvents="none"
        style={[
          styles.railGroove,
          isEngaged && { borderColor: colors.border },
        ]}
      />
      <View
        testID={`${testID}-thumb-slot`}
        pointerEvents="none"
        style={[
          styles.railThumbSlot,
          {
            height: metrics.thumbHeight,
            transform: [{ translateY: metrics.thumbOffset }],
          },
        ]}
      >
        <Animated.View
          testID={`${testID}-thumb`}
          pointerEvents="none"
          {...(Platform.OS === "web"
            ? ({ dataSet: { accent: accentColor } } as any)
            : {})}
          style={[
            styles.railThumb,
            {
              backgroundColor: accentColor,
              transform: [{ scaleX: thumbScaleX }],
            },
            Platform.OS === "web" &&
              isEngaged &&
              ({
                boxShadow: `2px 2px 0px var(--dl-ink-shadow, #000000), 0 0 10px ${accentColor}80`,
              } as any),
          ]}
        >
          <View style={styles.thumbGripStack}>
            <View style={styles.thumbGripBar} />
            <View style={styles.thumbGripBar} />
            <View style={styles.thumbGripBar} />
          </View>
        </Animated.View>
      </View>
    </View>
  );
}

const getStyles = (StudioColors: StudioThemeColors) =>
  StyleSheet.create({
    railHitArea: {
      position: "absolute",
      right: 4,
      width: 18,
      alignItems: "center",
      zIndex: 30,
    },
    railGroove: {
      position: "absolute",
      top: 0,
      bottom: 0,
      width: 10,
      borderRadius: 6,
      backgroundColor: StudioColors.bg,
      borderWidth: 1.5,
      borderColor: StudioColors.borderSubtle,
    },
    railThumbSlot: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      alignItems: "center",
    },
    railThumb: {
      width: 10,
      height: "100%",
      borderRadius: 5,
      borderWidth: 1.5,
      borderColor: StudioColors.ink,
      justifyContent: "center",
      alignItems: "center",
      ...HardShadowSm,
    },
    thumbGripStack: {
      width: "100%",
      alignItems: "center",
      justifyContent: "center",
      gap: 2.5,
    },
    thumbGripBar: {
      width: 4,
      height: 1.5,
      borderRadius: 1,
      backgroundColor: "rgba(17, 17, 17, 0.48)",
    },
  });
