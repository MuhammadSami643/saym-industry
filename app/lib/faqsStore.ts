import { getSupabaseAdmin } from './supabase';
import {
  type FaqItem,
  type PageFaqConfig,
  PAGE_CONFIGS,
  PRODUCT_FAQ_CONFIGS,
  ALL_FAQ_PAGE_CONFIGS,
} from './faqs';
import { ALL_PRODUCT_DETAILS } from './productData';

export type { FaqItem, PageFaqConfig };
export { PAGE_CONFIGS, PRODUCT_FAQ_CONFIGS, ALL_FAQ_PAGE_CONFIGS };

const PRODUCT_DEFAULT_FAQS_MAP = new Map<string, FaqItem[]>(
  ALL_PRODUCT_DETAILS.map((p) => [
    `product:${p.slug}`,
    p.faqs.map((f, idx) => ({ id: `${p.slug}-faq-${idx + 1}`, ...f })),
  ])
);

const FAQS_ROW_ID = 'global_faqs';

export async function getAllPagesFaqs(): Promise<Record<string, FaqItem[]>> {
  const db = getSupabaseAdmin();
  let { data, error } = await db
    .from('faqs')
    .select('data')
    .eq('id', FAQS_ROW_ID)
    .maybeSingle();

  if (error && error.message?.includes('AbortError')) {
    ({ data, error } = await db
      .from('faqs')
      .select('data')
      .eq('id', FAQS_ROW_ID)
      .maybeSingle());
  }

  if (error) {
    throw new Error(`[FaqsStore] Failed to fetch FAQs from Supabase: ${error.message}`);
  }

  const stored = (data?.data && typeof data.data === 'object' ? data.data : {}) as Record<string, FaqItem[]>;
  const result: Record<string, FaqItem[]> = { ...stored };

  PAGE_CONFIGS.forEach((p) => {
    if (!Array.isArray(result[p.key])) {
      result[p.key] = [];
    }
  });

  // Seed default built-in FAQs for any product page not yet overridden in Supabase
  PRODUCT_FAQ_CONFIGS.forEach((p) => {
    if (!Array.isArray(result[p.key])) {
      result[p.key] = PRODUCT_DEFAULT_FAQS_MAP.get(p.key) || [];
    }
  });

  return result;
}

export async function getFaqsByPage(pageKey: string): Promise<FaqItem[]> {
  const all = await getAllPagesFaqs();
  if (Array.isArray(all[pageKey])) return all[pageKey];
  return PRODUCT_DEFAULT_FAQS_MAP.get(pageKey) || [];
}

export async function saveFaqsForPage(pageKey: string, items: FaqItem[]): Promise<FaqItem[]> {
  const all = await getAllPagesFaqs();
  const sanitized: FaqItem[] = items
    .map((item, idx) => ({
      id: item.id?.trim() || `${pageKey}-${Date.now()}-${idx + 1}`,
      question: (item.question || '').trim(),
      answer: (item.answer || '').trim(),
    }))
    .filter((i) => i.question.length > 0 && i.answer.length > 0);

  all[pageKey] = sanitized;
  await saveAllFaqs(all);
  return sanitized;
}

export async function saveAllFaqs(data: Record<string, FaqItem[]>): Promise<void> {
  const db = getSupabaseAdmin();
  const { error } = await db
    .from('faqs')
    .upsert(
      {
        id: FAQS_ROW_ID,
        data,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );

  if (error) {
    throw new Error(`[FaqsStore] Failed to save FAQs to Supabase: ${error.message}`);
  }
}
