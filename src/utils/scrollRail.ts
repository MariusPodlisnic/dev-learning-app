export const DEFAULT_MIN_THUMB_HEIGHT = 36;
export const DEFAULT_EDGE_THRESHOLD = 6;

export interface ScrollRailInput {
  viewportHeight: number;
  contentHeight: number;
  scrollOffset: number;
  trackHeight: number;
  minThumbHeight?: number;
  edgeThreshold?: number;
}

export interface ScrollRailMetrics {
  canScroll: boolean;
  maxScrollOffset: number;
  progress: number;
  thumbHeight: number;
  thumbOffset: number;
  maxThumbOffset: number;
  showTopFade: boolean;
  showBottomFade: boolean;
}

function safePositive(value: number): number {
  if (!Number.isFinite(value) || value <= 0) {
    return 0;
  }
  return value;
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) {
    return min;
  }
  return Math.min(max, Math.max(min, value));
}

export function computeScrollRailMetrics(
  input: ScrollRailInput,
): ScrollRailMetrics {
  const viewportHeight = safePositive(input.viewportHeight);
  const contentHeight = safePositive(input.contentHeight);
  const trackHeight = safePositive(input.trackHeight);
  const minThumbHeight = safePositive(
    input.minThumbHeight ?? DEFAULT_MIN_THUMB_HEIGHT,
  );
  const edgeThreshold = safePositive(
    input.edgeThreshold ?? DEFAULT_EDGE_THRESHOLD,
  );

  const maxScrollOffset = Math.max(0, contentHeight - viewportHeight);
  const canScroll = maxScrollOffset > 1 && trackHeight > 0 && viewportHeight > 0;

  if (!canScroll) {
    return {
      canScroll: false,
      maxScrollOffset: 0,
      progress: 0,
      thumbHeight: 0,
      thumbOffset: 0,
      maxThumbOffset: 0,
      showTopFade: false,
      showBottomFade: false,
    };
  }

  const clampedOffset = clamp(input.scrollOffset, 0, maxScrollOffset);
  const progress = clampedOffset / maxScrollOffset;
  const proportionalThumb = (viewportHeight / contentHeight) * trackHeight;
  const effectiveMinThumb = Math.min(minThumbHeight, trackHeight);
  const thumbHeight = clamp(proportionalThumb, effectiveMinThumb, trackHeight);
  const maxThumbOffset = Math.max(0, trackHeight - thumbHeight);
  const thumbOffset = progress * maxThumbOffset;

  return {
    canScroll: true,
    maxScrollOffset,
    progress,
    thumbHeight,
    thumbOffset,
    maxThumbOffset,
    showTopFade: clampedOffset > edgeThreshold,
    showBottomFade: maxScrollOffset - clampedOffset > edgeThreshold,
  };
}

export function railPointToScrollOffset(params: {
  pointY: number;
  trackHeight: number;
  thumbHeight: number;
  maxScrollOffset: number;
}): number {
  const trackHeight = safePositive(params.trackHeight);
  const thumbHeight = safePositive(params.thumbHeight);
  const maxScrollOffset = safePositive(params.maxScrollOffset);
  const maxThumbOffset = Math.max(0, trackHeight - thumbHeight);

  if (maxScrollOffset <= 0 || maxThumbOffset <= 0) {
    return 0;
  }

  const targetThumbTop = clamp(
    (Number.isFinite(params.pointY) ? params.pointY : 0) - thumbHeight / 2,
    0,
    maxThumbOffset,
  );
  return (targetThumbTop / maxThumbOffset) * maxScrollOffset;
}

export function dragDeltaToScrollOffset(params: {
  startScrollOffset: number;
  deltaY: number;
  maxScrollOffset: number;
  maxThumbOffset: number;
}): number {
  const maxScrollOffset = safePositive(params.maxScrollOffset);
  const maxThumbOffset = safePositive(params.maxThumbOffset);

  if (maxScrollOffset <= 0 || maxThumbOffset <= 0) {
    return 0;
  }

  const start = clamp(params.startScrollOffset, 0, maxScrollOffset);
  const deltaY = Number.isFinite(params.deltaY) ? params.deltaY : 0;
  const scrollDelta = (deltaY / maxThumbOffset) * maxScrollOffset;
  return clamp(start + scrollDelta, 0, maxScrollOffset);
}

export interface ScrollClampResult {
  nextMaxScrollOffset: number;
  clampedScrollOffset: number;
  shouldSyncNativeScroll: boolean;
}

export function reconcileScrollClamp(params: {
  scrollOffset: number;
  prevMaxScrollOffset: number;
  nextViewportHeight: number;
  nextContentHeight: number;
}): ScrollClampResult {
  const viewportHeight = safePositive(params.nextViewportHeight);
  const contentHeight = safePositive(params.nextContentHeight);
  const prevMax = safePositive(params.prevMaxScrollOffset);
  const currentOffset = Number.isFinite(params.scrollOffset)
    ? params.scrollOffset
    : 0;

  if (viewportHeight <= 0 || contentHeight <= 0) {
    return {
      nextMaxScrollOffset: 0,
      clampedScrollOffset: 0,
      shouldSyncNativeScroll: false,
    };
  }

  const nextMaxScrollOffset = Math.max(0, contentHeight - viewportHeight);
  const clampedScrollOffset = clamp(currentOffset, 0, nextMaxScrollOffset);
  const maxShrank = nextMaxScrollOffset < prevMax;
  const shouldSyncNativeScroll = maxShrank && currentOffset > nextMaxScrollOffset;

  return {
    nextMaxScrollOffset,
    clampedScrollOffset,
    shouldSyncNativeScroll,
  };
}
