import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./auth";
import type { Profile, WorkspaceWithRole } from "./types";

const ACTIVE_KEY = "workbook.activeWorkspace";

interface WorkspaceValue {
  workspaces: WorkspaceWithRole[];
  active: WorkspaceWithRole | null;
  loading: boolean;
  members: Profile[];
  canEdit: boolean;
  isOwner: boolean;
  setActive: (id: string) => void;
  refresh: () => Promise<void>;
}

const WorkspaceContext = createContext<WorkspaceValue | null>(null);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const userId = session?.user.id;
  const [workspaces, setWorkspaces] = useState<WorkspaceWithRole[]>([]);
  const [activeId, setActiveId] = useState<string | null>(() => localStorage.getItem(ACTIVE_KEY));
  const [members, setMembers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!userId) {
      setWorkspaces([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data } = await supabase
      .from("memberships")
      .select("role, workspaces(*)")
      .eq("user_id", userId)
      .order("created_at");
    const list = ((data ?? []) as unknown as { role: WorkspaceWithRole["role"]; workspaces: WorkspaceWithRole | null }[])
      .filter((m) => m.workspaces)
      .map((m) => ({ ...(m.workspaces as WorkspaceWithRole), role: m.role }));
    setWorkspaces(list);
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const active = workspaces.find((w) => w.id === activeId) ?? workspaces[0] ?? null;

  useEffect(() => {
    if (!active) {
      setMembers([]);
      return;
    }
    let cancelled = false;
    (async () => {
      const { data: ms } = await supabase.from("memberships").select("user_id").eq("workspace_id", active.id);
      const ids = (ms ?? []).map((m) => m.user_id as string);
      if (ids.length === 0) return;
      const { data: ps } = await supabase.from("profiles").select("*").in("id", ids);
      if (!cancelled) setMembers(((ps ?? []) as Profile[]).sort((a, b) => a.full_name.localeCompare(b.full_name)));
    })();
    return () => {
      cancelled = true;
    };
  }, [active]);

  const setActive = (id: string) => {
    localStorage.setItem(ACTIVE_KEY, id);
    setActiveId(id);
  };

  const value: WorkspaceValue = {
    workspaces,
    active,
    loading,
    members,
    isOwner: active?.role === "owner",
    canEdit: !!active && (active.role !== "consultant" || active.consultant_can_edit),
    setActive,
    refresh,
  };
  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace(): WorkspaceValue {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error("useWorkspace fuera de WorkspaceProvider");
  return ctx;
}

export function trialDaysLeft(trialEndsAt: string, now = new Date()): number {
  return Math.max(0, Math.ceil((new Date(trialEndsAt).getTime() - now.getTime()) / 86_400_000));
}
