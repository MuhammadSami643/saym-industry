import fs from 'fs';
import path from 'path';
import { supabase, isSupabaseConfigured } from './supabase';
import {
  FaqItem,
  PageFaqConfig,
  PAGE_CONFIGS,
  INITIAL_FAQS_DATA,
} from './faqs';

export type { FaqItem, PageFaqConfig };
export { PAGE_CONFIGS, INITIAL_FAQS_DATA };

const DATA_DIR = path.join(process.cwd(), 'data');
const FAQS_FILE = path.join(DATA_DIR, 'faqs.json');

export function ensureFaqsFileExists(): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(FAQS_FILE)) {
      fs.writeFileSync(FAQS_FILE, JSON.stringify(INITIAL_FAQS_DATA, null, 2), 'utf-8');
    }
  } catch (err) {
    console.error('[FaqsStore] Error ensuring faqs file exists:', err);
  }
}

export function getAllPagesFaqs(): Record<string, FaqItem[]> {
  ensureFaqsFileExists();
  try {
    const raw = fs.readFileSync(FAQS_FILE, 'utf-8');
    const data = JSON.parse(raw || '{}');
    PAGE_CONFIGS.forEach((p) => {
      if (!data[p.key]) {
        data[p.key] = INITIAL_FAQS_DATA[p.key] || [];
      }
    });
    return data;
  } catch (err) {
    console.error('[FaqsStore] Error reading faqs.json:', err);
    return INITIAL_FAQS_DATA;
  }
}

export function getFaqsByPage(pageKey: string): FaqItem[] {
  const all = getAllPagesFaqs();
  if (all[pageKey]) {
    return all[pageKey];
  }
  return INITIAL_FAQS_DATA[pageKey] || [];
}

export function saveFaqsForPage(pageKey: string, items: FaqItem[]): FaqItem[] {
  ensureFaqsFileExists();
  const all = getAllPagesFaqs();
  const sanitized = items
    .map((item, idx) => ({
      id: item.id || `${pageKey}-${Date.now()}-${idx + 1}`,
      question: (item.question || '').trim(),
      answer: (item.answer || '').trim(),
    }))
    .filter((i) => i.question.length > 0 && i.answer.length > 0);

  all[pageKey] = sanitized;

  fs.writeFileSync(FAQS_FILE, JSON.stringify(all, null, 2), 'utf-8');
  return sanitized;
}

export function saveAllFaqs(data: Record<string, FaqItem[]>): void {
  ensureFaqsFileExists();
  fs.writeFileSync(FAQS_FILE, JSON.stringify(data, null, 2), 'utf-8');
}
