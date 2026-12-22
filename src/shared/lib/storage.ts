// localStorage is unavailable in some contexts (private browsing, storage quota exceeded).
// This helper swallows the error so callers stay clean.

export function storageGet(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
