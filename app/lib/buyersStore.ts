import { getSupabaseAdmin } from './supabase';

export type BuyerTier = 'VIP Partner' | 'Wholesale Buyer' | 'Sampling' | 'Prospect';

export interface BuyerRecord {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  country: string;
  tier: BuyerTier;
  rfqCount: number;
  estVolume: string;
  category: string;
  lastContact: string;
  notes: string;
  createdAt?: string;
  updatedAt?: string;
}

const VALID_TIERS: ReadonlySet<string> = new Set([
  'VIP Partner',
  'Wholesale Buyer',
  'Sampling',
  'Prospect',
]);

function normalizeTier(raw?: string): BuyerTier {
  if (raw && VALID_TIERS.has(raw)) return raw as BuyerTier;
  return 'Wholesale Buyer';
}

function mapRowToBuyer(row: any): BuyerRecord {
  return {
    id: row.id,
    name: row.name || '',
    company: row.company || '',
    email: row.email || '',
    phone: row.phone || '',
    country: row.country || 'United States',
    tier: normalizeTier(row.tier),
    rfqCount: typeof row.rfq_count === 'number' ? row.rfq_count : 1,
    estVolume: row.est_volume || '$12,000 USD',
    category: row.category || 'Streetwear & Hoodies',
    lastContact: row.last_contact || 'Just now',
    notes: row.notes || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function getAllBuyers(): Promise<BuyerRecord[]> {
  const db = getSupabaseAdmin();
  const { data, error } = await db
    .from('buyers')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`[BuyersStore] Failed to fetch buyers from Supabase: ${error.message}`);
  }

  return (data || []).map(mapRowToBuyer);
}

export async function createBuyer(input: {
  name: string;
  company: string;
  email?: string;
  phone?: string;
  country?: string;
  tier?: BuyerTier;
  rfqCount?: number;
  estVolume?: string;
  category?: string;
  lastContact?: string;
  notes?: string;
}): Promise<BuyerRecord> {
  const db = getSupabaseAdmin();
  const id = `BRE-B-${Date.now()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
  const now = new Date().toISOString();

  const { data, error } = await db
    .from('buyers')
    .insert([
      {
        id,
        name: input.name.trim(),
        company: input.company.trim(),
        email: input.email?.trim() || '',
        phone: input.phone?.trim() || '',
        country: input.country?.trim() || 'United States',
        tier: normalizeTier(input.tier),
        rfq_count: typeof input.rfqCount === 'number' ? input.rfqCount : 1,
        est_volume: input.estVolume?.trim() || '$12,000 USD',
        category: input.category?.trim() || 'Streetwear & Hoodies',
        last_contact: input.lastContact?.trim() || 'Just now',
        notes: input.notes?.trim() || '',
        created_at: now,
        updated_at: now,
      },
    ])
    .select('*')
    .single();

  if (error || !data) {
    throw new Error(`[BuyersStore] Failed to create buyer in Supabase: ${error?.message || 'No row returned'}`);
  }

  return mapRowToBuyer(data);
}

export async function updateBuyer(
  id: string,
  updates: Partial<Omit<BuyerRecord, 'id' | 'createdAt' | 'updatedAt'>>
): Promise<BuyerRecord | null> {
  const db = getSupabaseAdmin();
  const dbUpdates: Record<string, any> = { updated_at: new Date().toISOString() };

  if (updates.name !== undefined) dbUpdates.name = updates.name.trim();
  if (updates.company !== undefined) dbUpdates.company = updates.company.trim();
  if (updates.email !== undefined) dbUpdates.email = updates.email.trim();
  if (updates.phone !== undefined) dbUpdates.phone = updates.phone.trim();
  if (updates.country !== undefined) dbUpdates.country = updates.country.trim();
  if (updates.tier !== undefined) dbUpdates.tier = normalizeTier(updates.tier);
  if (updates.rfqCount !== undefined) dbUpdates.rfq_count = updates.rfqCount;
  if (updates.estVolume !== undefined) dbUpdates.est_volume = updates.estVolume.trim();
  if (updates.category !== undefined) dbUpdates.category = updates.category.trim();
  if (updates.lastContact !== undefined) dbUpdates.last_contact = updates.lastContact.trim();
  if (updates.notes !== undefined) dbUpdates.notes = updates.notes.trim();

  const { data, error } = await db
    .from('buyers')
    .update(dbUpdates)
    .eq('id', id)
    .select('*')
    .maybeSingle();

  if (error) {
    throw new Error(`[BuyersStore] Failed to update buyer "${id}": ${error.message}`);
  }

  return data ? mapRowToBuyer(data) : null;
}

export async function deleteBuyer(id: string): Promise<boolean> {
  const db = getSupabaseAdmin();
  const { data, error } = await db
    .from('buyers')
    .delete()
    .eq('id', id)
    .select('id');

  if (error) {
    throw new Error(`[BuyersStore] Failed to delete buyer "${id}": ${error.message}`);
  }

  return Boolean(data && data.length > 0);
}
