import { getAllPagesFaqs, ALL_FAQ_PAGE_CONFIGS } from '@/app/lib/faqsStore';
import FaqsManagerClient from './FaqsManagerClient';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'FAQ Manager | Admin Command Center',
  description: 'Centralized management of website FAQs across all product pages, categories and static pages.',
};

export default async function AdminFaqsPage() {
  const pages = ALL_FAQ_PAGE_CONFIGS;
  const faqs = await getAllPagesFaqs();

  return <FaqsManagerClient initialPages={pages} initialFaqs={faqs} />;
}
