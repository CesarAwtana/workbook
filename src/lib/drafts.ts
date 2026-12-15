import type { RecordData } from "@/activities/types";

/** Borradores de visitantes sin cuenta (US-004): se guardan solo en este navegador. */
export interface LocalDraft {
  activityId: string;
  title: string;
  data: RecordData;
  decision: string | null;
  updatedAt: string;
}

const key = (activityId: string) => `workbook.draft.${activityId}`;

export function readDraft(activityId: string): LocalDraft | null {
  try {
    const raw = localStorage.getItem(key(activityId));
    return raw ? (JSON.parse(raw) as LocalDraft) : null;
  } catch {
    return null;
  }
}

export function writeDraft(draft: LocalDraft): void {
  localStorage.setItem(key(draft.activityId), JSON.stringify(draft));
}

export function clearDraft(activityId: string): void {
  localStorage.removeItem(key(activityId));
}

export function hasContent(d: LocalDraft | null): boolean {
  if (!d) return false;
  return d.title.trim() !== "" || d.decision != null || Object.keys(d.data).length > 0;
}
