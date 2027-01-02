import { getSupabaseAdmin } from './supabase';

export interface EmailGroupMember {
  email: string;
  name?: string;
}

export interface EmailGroup {
  id: string;
  name: string;
  description?: string;
  members: EmailGroupMember[];
  createdAt: string;
  updatedAt: string;
}

export const EMAIL_GROUPS_TABLE_SQL = `CREATE TABLE IF NOT EXISTS public.email_groups (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);`;

export function isMissingEmailGroupsTableError(err: any): boolean {
  const msg = String(err?.message || err || '');
  const code = String(err?.code || '');
  return (
    code === '42P01' ||
    code === 'PGRST205' ||
    msg.includes("Could not find the table 'public.email_groups'") ||
    msg.includes('relation "public.email_groups" does not exist') ||
    msg.includes('relation "email_groups" does not exist')
  );
}

export async function getAllEmailGroups(): Promise<EmailGroup[]> {
  const db = getSupabaseAdmin();
  const { data, error } = await db
    .from('email_groups')
    .select('id, data, updated_at')
    .order('updated_at', { ascending: false });

  if (error) throw error;

  return (data || [])
    .filter((row: any) => row?.data)
    .map((row: any) => row.data as EmailGroup);
}

export async function getEmailGroupById(id: string): Promise<EmailGroup | null> {
  const db = getSupabaseAdmin();
  const { data, error } = await db
    .from('email_groups')
    .select('data')
    .eq('id', id)
    .maybeSingle();

  if (error) throw error;
  return data?.data ? (data.data as EmailGroup) : null;
}

export function normalizeMembers(raw: EmailGroupMember[]): EmailGroupMember[] {
  const map = new Map<string, EmailGroupMember>();
  for (const m of raw || []) {
    const email = String(m?.email || '').trim().toLowerCase();
    if (!email || !email.includes('@')) continue;
    if (!map.has(email)) {
      map.set(email, {
        email,
        name: String(m?.name || '').trim() || undefined,
      });
    }
  }
  return Array.from(map.values());
}

export async function createEmailGroup(input: {
  name: string;
  description?: string;
  members: EmailGroupMember[];
}): Promise<EmailGroup> {
  const now = new Date().toISOString();
  const id = `grp-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const group: EmailGroup = {
    id,
    name: input.name.trim(),
    description: (input.description || '').trim(),
    members: normalizeMembers(input.members),
    createdAt: now,
    updatedAt: now,
  };

  const db = getSupabaseAdmin();
  const { error } = await db
    .from('email_groups')
    .upsert({ id: group.id, data: group, updated_at: now }, { onConflict: 'id' });

  if (error) throw error;
  return group;
}

export async function updateEmailGroup(
  id: string,
  updates: { name?: string; description?: string; members?: EmailGroupMember[] }
): Promise<EmailGroup | null> {
  const existing = await getEmailGroupById(id);
  if (!existing) return null;

  const now = new Date().toISOString();
  const updated: EmailGroup = {
    ...existing,
    name: updates.name !== undefined ? updates.name.trim() : existing.name,
    description: updates.description !== undefined ? updates.description.trim() : existing.description,
    members: updates.members !== undefined ? normalizeMembers(updates.members) : existing.members,
    updatedAt: now,
  };

  const db = getSupabaseAdmin();
  const { error } = await db
    .from('email_groups')
    .upsert({ id: updated.id, data: updated, updated_at: now }, { onConflict: 'id' });

  if (error) throw error;
  return updated;
}

export async function deleteEmailGroup(id: string): Promise<boolean> {
  const db = getSupabaseAdmin();
  const { error } = await db.from('email_groups').delete().eq('id', id);
  if (error) throw error;
  return true;
}
