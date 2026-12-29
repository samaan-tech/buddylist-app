export const CHAT_DM_HISTORY_PAGE_SIZE = 200;
export const CHAT_ROOM_HISTORY_PAGE_SIZE = 300;

/**
 * PostgREST applies LIMIT after ORDER BY. A chat query of
 * `.order('created_at', { ascending: true }).limit(n)` therefore returns the
 * oldest n rows, not the latest window. Fetch newest-first, then pass the
 * page through here so the transcript still renders oldest → newest.
 *
 * Older pages use the same newest-first order with
 * `.lt('created_at', oldestLoaded)` and are prepended via
 * `mergeChronologicalWithOlderPage`.
 */
export function chronologicalFromNewestPage<T>(rows: T[] | null | undefined): T[] {
  if (!rows || rows.length === 0) {
    return [];
  }
  return rows.slice().reverse();
}

/** A full page means the cursor may still have rows older than this window. */
export function historyPageMayHaveOlder(rowCount: number, pageSize: number) {
  return rowCount >= pageSize;
}

/**
 * Prepend an older newest-first page onto a chronological transcript.
 * Rows already present (by id) are dropped so a boundary overlap cannot duplicate.
 */
export function mergeChronologicalWithOlderPage<T extends { id: string | number }>(
  chronological: T[],
  olderNewestFirst: T[] | null | undefined,
): T[] {
  const older = chronologicalFromNewestPage(olderNewestFirst);
  if (older.length === 0) {
    return chronological;
  }

  const existingIds = new Set(chronological.map((row) => row.id));
  const prefix = older.filter((row) => !existingIds.has(row.id));
  if (prefix.length === 0) {
    return chronological;
  }

  return [...prefix, ...chronological];
}
