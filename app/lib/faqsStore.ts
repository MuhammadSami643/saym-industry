import { getSupabaseAdmin } from './supabase';
import { type FaqItem, type PageFaqConfig, PAGE_CONFIGS } from './faqs';

export type { FaqItem, PageFaqConfig };
export { PAGE_CONFIGS };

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

  return result;
}

export async function getFaqsByPage(pageKey: string): Promise<FaqItem[]> {
  const all = await getAllPagesFaqs();
  return Array.isArray(all[pageKey]) ? all[pageKey] : [];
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
