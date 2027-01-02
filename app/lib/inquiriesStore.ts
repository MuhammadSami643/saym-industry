import { getSupabaseAdmin } from './supabase';

export type InquiryStatus = 'new' | 'contacted' | 'quoted' | 'closed' | 'completed';

export interface StoredInquiry {
  id: string;
  name: string;
  email: string;
  phone?: string;
  whatsapp?: string;
  company?: string;
  country?: string;
  category?: string;
  quantity?: string;
  subject?: string;
  details: string;
  message?: string;
  status: InquiryStatus;
  date: string;
}

const VALID_STATUSES: ReadonlySet<string> = new Set(['new', 'contacted', 'quoted', 'closed', 'completed']);

function normalizeStatus(raw?: string | null): InquiryStatus {
  const val = (raw || 'new').toLowerCase().trim();
  return (VALID_STATUSES.has(val) ? val : 'new') as InquiryStatus;
}

function parseNumericId(id: string): number | null {
  const cleaned = String(id || '').trim();
  if (!/^\d+$/.test(cleaned)) return null;
  const parsed = Number(cleaned);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}

function mapRowToInquiry(row: any): StoredInquiry {
  const message = row.message || '';
  const category = row.category || 'Custom Manufacturing Inquiry';
  return {
    id: String(row.id),
    name: row.name || '',
    email: row.email || '',
    phone: row.whatsapp || undefined,
    whatsapp: row.whatsapp || undefined,
    company: row.company || undefined,
    country: row.country || undefined,
    category: row.category || undefined,
    quantity: row.quantity || undefined,
    subject: category,
    details: message,
    message,
    status: normalizeStatus(row.status),
    date: row.created_at || new Date().toISOString(),
  };
}

export async function getAllInquiries(limit = 500): Promise<StoredInquiry[]> {
  const db = getSupabaseAdmin();
  const safeLimit = Math.min(Math.max(1, limit), 1000);
  const { data, error } = await db
    .from('inquiries')
    .select('id, name, email, company, country, whatsapp, category, quantity, message, status, created_at')
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .limit(safeLimit);

  if (error) {
    throw new Error(`[InquiriesStore] Failed to fetch inquiries from Supabase: ${error.message}`);
  }

  return (data || []).map(mapRowToInquiry);
}

export async function getInquiriesCounts(): Promise<{ total: number; newCount: number }> {
  const db = getSupabaseAdmin();
  const [totalRes, newRes] = await Promise.all([
    db.from('inquiries').select('id', { count: 'exact', head: true }),
    db.from('inquiries').select('id', { count: 'exact', head: true }).eq('status', 'new'),
  ]);

  if (totalRes.error) {
    throw new Error(`[InquiriesStore] Failed to count inquiries: ${totalRes.error.message}`);
  }
  if (newRes.error) {
    throw new Error(`[InquiriesStore] Failed to count new inquiries: ${newRes.error.message}`);
  }

  return {
    total: totalRes.count ?? 0,
    newCount: newRes.count ?? 0,
  };
}

export async function getInquiryById(id: string): Promise<StoredInquiry | null> {
  const numericId = parseNumericId(id);
  if (numericId === null) return null;

  const db = getSupabaseAdmin();
  const { data, error } = await db
    .from('inquiries')
    .select('id, name, email, company, country, whatsapp, category, quantity, message, status, created_at')
    .eq('id', numericId)
    .maybeSingle();

  if (error) {
    throw new Error(`[InquiriesStore] Failed to fetch inquiry "${id}": ${error.message}`);
  }

  return data ? mapRowToInquiry(data) : null;
}

export async function addInquiry(payload: {
  name: string;
  email: string;
  phone?: string;
  whatsapp?: string;
  company?: string;
  country?: string;
  category?: string;
  quantity?: string;
  subject?: string;
  details: string;
}): Promise<StoredInquiry> {
  const db = getSupabaseAdmin();

  const whatsapp = (payload.whatsapp || payload.phone)?.trim() || null;
  const category = (payload.category || payload.subject)?.trim() || 'Custom Manufacturing Inquiry';
  const quantity = payload.quantity?.trim() || null;
  const message = payload.details.trim();

  const { data, error } = await db
    .from('inquiries')
    .insert([
      {
        name: payload.name.trim(),
        email: payload.email.trim().toLowerCase(),
        company: payload.company?.trim() || null,
        country: payload.country?.trim() || null,
        whatsapp,
        category,
        quantity,
        message,
        status: 'new',
      },
    ])
    .select('id, name, email, company, country, whatsapp, category, quantity, message, status, created_at')
    .single();

  if (error || !data) {
    throw new Error(`[InquiriesStore] Failed to insert inquiry into Supabase: ${error?.message || 'No row returned'}`);
  }

  return mapRowToInquiry(data);
}

export async function updateInquiryStatus(
  id: string,
  status: InquiryStatus
): Promise<StoredInquiry | null> {
  const numericId = parseNumericId(id);
  if (numericId === null) return null;

  const normalized = normalizeStatus(status);
  const db = getSupabaseAdmin();

  const { data, error } = await db
    .from('inquiries')
    .update({ status: normalized })
    .eq('id', numericId)
    .select('id, name, email, company, country, whatsapp, category, quantity, message, status, created_at')
    .maybeSingle();

  if (error) {
    throw new Error(`[InquiriesStore] Failed to update inquiry "${id}": ${error.message}`);
  }

  return data ? mapRowToInquiry(data) : null;
}

export async function deleteInquiry(id: string): Promise<boolean> {
  const numericId = parseNumericId(id);
  if (numericId === null) return false;

  const db = getSupabaseAdmin();
  const { data, error } = await db
    .from('inquiries')
    .delete()
    .eq('id', numericId)
    .select('id');

  if (error) {
    throw new Error(`[InquiriesStore] Failed to delete inquiry "${id}": ${error.message}`);
  }

  return Boolean(data && data.length > 0);
}
