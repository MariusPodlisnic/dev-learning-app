import { readLocalJson, writeLocalJson } from "./storage";

export const STORAGE_READING_LIBRARY_KEY = "devlearn_library_read_v1";
export const READING_ARTICLE_XP = 15;

export interface ReadingLibraryProgressState {
  readIds: Record<string, boolean>;
  xpAwardedIds: Record<string, boolean>;
  updatedAt: number;
}

const EMPTY_STATE: ReadingLibraryProgressState = {
  readIds: {},
  xpAwardedIds: {},
  updatedAt: 0,
};

type ReadingLibraryListener = (state: ReadingLibraryProgressState) => void;
const listeners = new Set<ReadingLibraryListener>();

function normalizeBoolRecord(raw: unknown): Record<string, boolean> {
  if (!raw || typeof raw !== "object") return {};
  const out: Record<string, boolean> = {};
  for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
    if (key && val === true) {
      out[key] = true;
    }
  }
  return out;
}

function normalizeState(
  raw: Partial<ReadingLibraryProgressState> | null | undefined,
): ReadingLibraryProgressState {
  if (!raw || typeof raw !== "object") {
    return { readIds: {}, xpAwardedIds: {}, updatedAt: 0 };
  }
  return {
    readIds: normalizeBoolRecord(raw.readIds),
    xpAwardedIds: normalizeBoolRecord(raw.xpAwardedIds),
    updatedAt:
      typeof raw.updatedAt === "number" && Number.isFinite(raw.updatedAt)
        ? Math.max(0, raw.updatedAt)
        : 0,
  };
}

function notify(state: ReadingLibraryProgressState): void {
  for (const listener of listeners) {
    listener(state);
  }
}

export function getReadingLibraryState(): ReadingLibraryProgressState {
  const raw = readLocalJson<Partial<ReadingLibraryProgressState>>(
    STORAGE_READING_LIBRARY_KEY,
    EMPTY_STATE,
  );
  return normalizeState(raw);
}

export function toggleReadingArticleRead(
  articleId: string,
  nowMs: number = Date.now(),
): {
  state: ReadingLibraryProgressState;
  isRead: boolean;
  xpAwarded: number;
} {
  const current = getReadingLibraryState();
  const nextReadIds = { ...current.readIds };
  const nextXpAwardedIds = { ...current.xpAwardedIds };

  const wasRead = Boolean(nextReadIds[articleId]);
  let isRead = false;
  let xpAwarded = 0;

  if (wasRead) {
    delete nextReadIds[articleId];
    isRead = false;
  } else {
    nextReadIds[articleId] = true;
    isRead = true;
    if (!nextXpAwardedIds[articleId]) {
      nextXpAwardedIds[articleId] = true;
      xpAwarded = READING_ARTICLE_XP;
    }
  }

  const nextState: ReadingLibraryProgressState = {
    readIds: nextReadIds,
    xpAwardedIds: nextXpAwardedIds,
    updatedAt: Math.max(nowMs, current.updatedAt),
  };

  writeLocalJson(STORAGE_READING_LIBRARY_KEY, nextState);
  notify(nextState);
  return { state: nextState, isRead, xpAwarded };
}

export function mergeReadingLibraryState(
  local: ReadingLibraryProgressState | undefined,
  remote: ReadingLibraryProgressState | undefined,
): ReadingLibraryProgressState {
  const l = normalizeState(local);
  const r = normalizeState(remote);

  // xpAwardedIds is strictly monotonic union so XP can never be re-claimed across devices
  const xpAwardedIds: Record<string, boolean> = {
    ...r.xpAwardedIds,
    ...l.xpAwardedIds,
  };

  // readIds follows last-write-wins when updatedAt differs; union when tied
  let readIds: Record<string, boolean>;
  if (l.updatedAt > r.updatedAt) {
    readIds = { ...l.readIds };
  } else if (r.updatedAt > l.updatedAt) {
    readIds = { ...r.readIds };
  } else {
    readIds = { ...r.readIds, ...l.readIds };
  }

  return {
    readIds,
    xpAwardedIds,
    updatedAt: Math.max(l.updatedAt, r.updatedAt),
  };
}

export function hydrateReadingLibraryState(
  incoming: ReadingLibraryProgressState | undefined,
): ReadingLibraryProgressState {
  const merged = mergeReadingLibraryState(getReadingLibraryState(), incoming);
  writeLocalJson(STORAGE_READING_LIBRARY_KEY, merged);
  notify(merged);
  return merged;
}

export function subscribeReadingLibrary(
  listener: ReadingLibraryListener,
): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function resetReadingLibraryState(): void {
  const fresh: ReadingLibraryProgressState = {
    readIds: {},
    xpAwardedIds: {},
    updatedAt: 0,
  };
  writeLocalJson(STORAGE_READING_LIBRARY_KEY, fresh);
  notify(fresh);
}
