import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { WorkbookRecord } from "./types";

export function useWorkspaceRecords(workspaceId: string | undefined) {
  const [records, setRecords] = useState<WorkbookRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!workspaceId) {
      setRecords([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data } = await supabase
      .from("records")
      .select("*")
      .eq("workspace_id", workspaceId)
      .order("updated_at", { ascending: false });
    setRecords((data ?? []) as WorkbookRecord[]);
    setLoading(false);
  }, [workspaceId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { records, loading, refresh };
}

export function recordTitle(r: Pick<WorkbookRecord, "title">, fallback: string): string {
  return r.title?.trim() || fallback;
}

export function recordPath(activityId: string, id: string): string {
  return activityId === "P30" ? `/plan-30-dias/${id}` : `/ej/${activityId}/${id}`;
}

export async function createRecord(input: {
  workspaceId: string;
  userId: string;
  activityId: string;
  locale: "es" | "en";
  parentId?: string | null;
  title?: string;
  data?: Record<string, unknown>;
  decision?: string | null;
}): Promise<WorkbookRecord> {
  const { data, error } = await supabase
    .from("records")
    .insert({
      workspace_id: input.workspaceId,
      activity_id: input.activityId,
      parent_id: input.parentId ?? null,
      title: input.title || null,
      data: input.data ?? {},
      decision: input.decision ? { value: input.decision, decided_by: input.userId, decided_at: new Date().toISOString() } : null,
      locale: input.locale,
      created_by: input.userId,
    })
    .select("*")
    .single();
  if (error) throw error;
  return data as WorkbookRecord;
}
