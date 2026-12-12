export const STORAGE_KEY = 'av3_session_v1';
export const MAX_RECENT_IDS = 15;

export function createEmptyStats() {
  return {
    total: 0,
    correct: 0,
    wrong: 0,
    recentIds: [],
  };
}

/**
 * Validate and normalize persisted session stats (defends against shared-origin tampering).
 */
export function sanitizeStats(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return createEmptyStats();
  }
  const { total, correct, wrong, recentIds } = raw;
  const countsValid =
    Number.isSafeInteger(total) &&
    total >= 0 &&
    Number.isSafeInteger(correct) &&
    correct >= 0 &&
    Number.isSafeInteger(wrong) &&
    wrong >= 0 &&
    correct + wrong <= total;

  if (!countsValid || !Array.isArray(recentIds)) {
    return createEmptyStats();
  }

  const cleanRecent = [];
  for (const id of recentIds) {
    if (typeof id !== 'string' || !id.trim()) {
      return createEmptyStats();
    }
    if (!cleanRecent.includes(id)) {
      cleanRecent.push(id);
    }
  }

  return {
    total,
    correct,
    wrong,
    recentIds: cleanRecent.slice(-MAX_RECENT_IDS),
  };
}

function getSafeStorage(storage) {
  if (storage !== undefined) {
    return storage;
  }
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

export function saveSessionStats(stats, storage) {
  const safeStats = sanitizeStats(stats);
  const store = getSafeStorage(storage);
  if (!store) {
    return safeStats;
  }
  try {
    store.setItem(STORAGE_KEY, JSON.stringify(safeStats));
  } catch {
    // Ignore storage errors (e.g. Safari Private Browsing or quota exceeded).
  }
  return safeStats;
}

export function loadSessionStats(storage) {
  const store = getSafeStorage(storage);
  if (!store) {
    return createEmptyStats();
  }
  try {
    const rawText = store.getItem(STORAGE_KEY);
    if (!rawText) {
      return createEmptyStats();
    }
    return sanitizeStats(JSON.parse(rawText));
  } catch {
    return createEmptyStats();
  }
}

/**
 * Record the first attempt of a question presentation (retries do not double-count).
 */
export function recordFirstAttempt(stats, isCorrect, storage) {
  const next = {
    total: stats.total + 1,
    correct: stats.correct + (isCorrect ? 1 : 0),
    wrong: stats.wrong + (isCorrect ? 0 : 1),
    recentIds: [...stats.recentIds],
  };
  return saveSessionStats(next, storage);
}

/**
 * Track a question ID as recently shown immediately upon presentation.
 */
export function pushRecentId(stats, questionId, storage) {
  if (typeof questionId !== 'string' || !questionId.trim()) {
    return stats;
  }
  const filtered = stats.recentIds.filter((id) => id !== questionId);
  filtered.push(questionId);
  const next = {
    total: stats.total,
    correct: stats.correct,
    wrong: stats.wrong,
    recentIds: filtered.slice(-MAX_RECENT_IDS),
  };
  return saveSessionStats(next, storage);
}

export function getAccuracy(stats) {
  if (!stats || stats.total === 0) {
    return 0;
  }
  return Math.round((stats.correct / stats.total) * 100);
}

export function resetSessionStats(storage) {
  return saveSessionStats(createEmptyStats(), storage);
}
