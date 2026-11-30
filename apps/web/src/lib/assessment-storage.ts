// Guest draft in localStorage. Technically necessary storage (the user's own answers on their
// own device, never sent anywhere until they create an account) – no consent banner needed.
// Exposed as an external store for React's useSyncExternalStore.
import { type AssessmentDraft, AssessmentDraftSchema } from "@matiq/contracts";

const STORAGE_KEY = "matiq.assessment.draft";
const CHANGE_EVENT = "matiq:assessment-draft";

/** Snapshot used while rendering on the server / before hydration. */
export const SERVER_SNAPSHOT = "__server__";

export function subscribe(onChange: () => void): () => void {
  window.addEventListener("storage", onChange); // other tabs
  window.addEventListener(CHANGE_EVENT, onChange); // this tab
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

/** Raw string, so React can compare snapshots cheaply. */
export function getSnapshot(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null; // storage blocked (private mode, settings)
  }
}

export function getServerSnapshot(): string {
  return SERVER_SNAPSHOT;
}

/** Invalid or outdated data is treated as "no draft" instead of breaking the page. */
export function parseDraft(raw: string | null): AssessmentDraft | null {
  if (!raw || raw === SERVER_SNAPSHOT) return null;
  try {
    const result = AssessmentDraftSchema.safeParse(JSON.parse(raw));
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}

export function writeDraft(draft: AssessmentDraft): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // Storage unavailable: the answers only live until the tab is closed.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function clearDraft(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}
