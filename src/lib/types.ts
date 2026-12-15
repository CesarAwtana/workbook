import type { ActivityId, Locale, RecordData } from "@/activities/types";

export type Role = "owner" | "member" | "consultant";

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  locale: Locale;
  accepted_terms_at: string | null;
}

export interface Workspace {
  id: string;
  name: string;
  owner_id: string;
  trial_ends_at: string;
  consultant_can_edit: boolean;
  created_at: string;
}

export interface WorkspaceWithRole extends Workspace {
  role: Role;
}

export interface Membership {
  workspace_id: string;
  user_id: string;
  role: Role;
  created_at: string;
}

export interface Invitation {
  id: string;
  workspace_id: string;
  email: string;
  role: Role;
  token: string;
  invited_by: string;
  created_at: string;
  expires_at: string;
  accepted_at: string | null;
  revoked_at: string | null;
}

export interface Decision {
  value: string;
  decided_by: string;
  decided_at: string;
}

export interface WorkbookRecord {
  id: string;
  workspace_id: string;
  activity_id: ActivityId;
  parent_id: string | null;
  title: string | null;
  data: RecordData;
  status: "draft" | "complete";
  decision: Decision | null;
  started_at: string | null;
  locale: Locale;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface ThresholdChange {
  id: string;
  record_id: string;
  field: string;
  old_value: string | null;
  new_value: string | null;
  reason: string;
  changed_by: string;
  changed_at: string;
}

export interface Comment {
  id: string;
  record_id: string;
  author_id: string;
  body: string;
  created_at: string;
}
