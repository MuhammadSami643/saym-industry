import { getSupabaseAdmin } from './supabase';

export interface EmailSettings {
  autoReplyEnabled: boolean;
  defaultSenderAccount?: 'sales' | 'info' | 'noreply';
  defaultReplyTo?: string;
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
      return {
        autoReplyEnabled: true,
        defaultSenderAccount: 'noreply',
        defaultReplyTo: 'sales@binrasoolenterprises.com',
      };
    }

    const raw = data.data as Partial<EmailSettings>;
    return {
      autoReplyEnabled: raw.autoReplyEnabled !== false,
      defaultSenderAccount:
        raw.defaultSenderAccount === 'sales' ||
        raw.defaultSenderAccount === 'info' ||
        raw.defaultSenderAccount === 'noreply'
          ? raw.defaultSenderAccount
          : 'noreply',
      defaultReplyTo: raw.defaultReplyTo || 'sales@binrasoolenterprises.com',
      updatedAt: raw.updatedAt,
    };
  } catch {
    return {
      autoReplyEnabled: true,
      defaultSenderAccount: 'noreply',
      defaultReplyTo: 'sales@binrasoolenterprises.com',
    };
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
    defaultSenderAccount:
      patch.defaultSenderAccount === 'sales' ||
      patch.defaultSenderAccount === 'info' ||
      patch.defaultSenderAccount === 'noreply'
        ? patch.defaultSenderAccount
        : current.defaultSenderAccount || 'noreply',
    defaultReplyTo:
      typeof patch.defaultReplyTo === 'string' && patch.defaultReplyTo.trim()
        ? patch.defaultReplyTo.trim()
        : current.defaultReplyTo || 'sales@binrasoolenterprises.com',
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
