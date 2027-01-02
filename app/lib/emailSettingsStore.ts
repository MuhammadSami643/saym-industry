import { getSupabaseAdmin } from './supabase';

export interface EmailSettings {
  autoReplyEnabled: boolean;
  updatedAt?: string;
}

const SETTINGS_ROW_ID = 'email_settings';

export async function getEmailSettings(): Promise<EmailSettings> {
  try {
    const db = getSupabaseAdmin();
    const { data, error } = await db
      .from('site_media')
      .select('data')
      .eq('id', SETTINGS_ROW_ID)
      .maybeSingle();

    if (error || !data?.data || typeof data.data !== 'object') {
      return { autoReplyEnabled: true };
    }

    const raw = data.data as Partial<EmailSettings>;
    return {
      autoReplyEnabled: raw.autoReplyEnabled !== false,
      updatedAt: raw.updatedAt,
    };
  } catch {
    return { autoReplyEnabled: true };
  }
}

export async function updateEmailSettings(patch: Partial<EmailSettings>): Promise<EmailSettings> {
  const current = await getEmailSettings();
  const now = new Date().toISOString();
  const next: EmailSettings = {
    autoReplyEnabled:
      typeof patch.autoReplyEnabled === 'boolean'
        ? patch.autoReplyEnabled
        : current.autoReplyEnabled,
    updatedAt: now,
  };

  const db = getSupabaseAdmin();
  const { error } = await db
    .from('site_media')
    .upsert({ id: SETTINGS_ROW_ID, data: next, updated_at: now }, { onConflict: 'id' });

  if (error) {
    throw new Error(`[EmailSettings] Failed to save settings: ${error.message}`);
  }

  return next;
}
