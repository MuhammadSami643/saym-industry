import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const key =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.SUPABASE_API_KEY;

if (!url || !key) {
  console.error('Missing Supabase environment variables. Run with: node --env-file=.env scripts/migrate_data.mjs');
  process.exit(1);
}

const sb = createClient(url, key, { auth: { persistSession: false } });

const EXTRA_PAGE_FAQS = {
  'low-moq': [
    {
      id: 'low-moq-1',
      question: 'What is your exact Minimum Order Quantity (MOQ) for activewear?',
      answer: 'Our standard opening MOQ is 50 pieces per style/colorway on stock fabrics, which can be split across your chosen size curve (XS to 2XL). Custom-dyed or special-GSM mill runs are confirmed per order.',
    },
    {
      id: 'low-moq-2',
      question: 'Can I order a physical sample before committing to 50 pieces?',
      answer: 'Yes. We manufacture custom proto samples in 7 to 10 business days and ship worldwide via DHL Express (4–6 business days) so you can verify fit and fabric first.',
    },
    {
      id: 'low-moq-3',
      question: 'Are custom logos, labels and packaging available at 50 pieces?',
      answer: 'Yes. Screen printing, silicone heat transfers, 3D puff print, embroidery, custom neck labels and branded polybags are all available starting at 50 pieces.',
    },
    {
      id: 'low-moq-4',
      question: 'Do custom mill-dyed fabrics or custom metal hardware have higher MOQs?',
      answer: 'Stocked mill colors and standard trims start at 50 pieces. Custom Pantone fabric dyeing or custom-molded metal hardware may carry supplier minimums, which we confirm upfront.',
    },
  ],
  'quality-control': [
    {
      id: 'qc-1',
      question: 'What quality control standard do you follow before shipping bulk orders?',
      answer: 'We follow an in-house 4-stage inspection workflow aligned with AQL 2.5 pre-shipment sampling—checking fabric GSM, inline stitching, measurement tolerances (±0.5 cm) and final packaging.',
    },
    {
      id: 'qc-2',
      question: 'How do I know bulk production will match my approved sample?',
      answer: 'Your approved Golden Sample is kept on the QC table as the physical benchmark. Every production batch is compared directly against it for fabric weight, color, trim placement and fit.',
    },
    {
      id: 'qc-3',
      question: 'Do you check leggings and activewear for squat-proof opacity?',
      answer: 'Yes. Circular knit activewear fabrics are stretch-tested before cutting to verify opacity under tension so finished leggings maintain coverage during workouts.',
    },
    {
      id: 'qc-4',
      question: 'Can I see photos or videos of my finished order before dispatch?',
      answer: 'Yes. Once your order passes final QC and carton packing, our team sends inspection photos and tracking details before dispatch. Third-party inspection is also welcome at buyer request.',
    },
  ],
  'sampling-process': [
    {
      id: 'sampling-1',
      question: 'How long does it take to make a custom apparel sample?',
      answer: 'Standard proto samples take 7 to 10 business days to manufacture in our Sialkot workshop, plus 4 to 6 business days for DHL Express door-to-door delivery.',
    },
    {
      id: 'sampling-2',
      question: 'Do I need a complete tech pack to order a sample?',
      answer: 'No. While a tech pack speeds things up, you can also send clear reference photos, target fabric GSM and basic measurements—our CAD pattern team will draft the pattern block for you.',
    },
    {
      id: 'sampling-3',
      question: 'Can my sample include my own logo, woven labels and hang tags?',
      answer: 'Yes. We can apply your custom logo via screen print, 3D puff, silicone heat transfer, embroidery or sublimation along with your woven neck labels.',
    },
    {
      id: 'sampling-4',
      question: 'What happens if I want to adjust the fit after receiving the sample?',
      answer: 'You can share measurement or fit feedback with photos, and we will update your CAD pattern block before starting bulk production or making a revised counter-sample.',
    },
  ],
  'shipping-export': [
    {
      id: 'shipping-1',
      question: 'How long does DHL Express shipping take from Sialkot, Pakistan?',
      answer: 'Express air shipments via DHL or FedEx typically arrive in 4 to 6 business days to the USA, UK, Europe, Australia and New Zealand once dispatched from our Sialkot facility.',
    },
    {
      id: 'shipping-2',
      question: 'Do you offer DDP (Delivered Duty Paid) door-to-door shipping?',
      answer: 'Yes. For USA, UK, European Union and Australian brands, we can arrange DDP air freight so your shipment clears customs smoothly and delivers straight to your warehouse or 3PL. DDP quotes reflect duties at quote time and may change; FOB Karachi is also available.',
    },
    {
      id: 'shipping-3',
      question: 'What export documents do you provide with bulk orders?',
      answer: 'Every bulk shipment includes a Commercial Invoice, detailed Packing List (with size/color carton breakdown) and Airway Bill / Bill of Lading.',
    },
    {
      id: 'shipping-4',
      question: 'How are garments packed to prevent moisture damage during transit?',
      answer: 'Each garment is individually packed in frosted EVA zipper polybags or clear polybags with silica gel packets where needed, then sealed inside heavy-duty 5-ply export master cartons.',
    },
  ],
};

function sanitizeFaqText(str) {
  return String(str || '')
    .replace(/4-5 days/gi, '4–6 business days')
    .replace(/4–5 days/gi, '4–6 business days')
    .replace(/4-7 business day/gi, '4–6 business day')
    .replace(/Santoni circular knitting technology/gi, 'partner circular knitting mills')
    .replace(/multi-head Tajima embroidery/gi, 'multi-head computerized embroidery')
    .replace(/Strict ISO and AQL 2\.5/gi, 'In-house AQL 2.5');
}

async function run() {
  console.log('=== Starting Phase 6 Approved Data Cleanup & Migration ===');

  // 1. Verify products (117 intact)
  const { count: prodCount, error: prodErr } = await sb
    .from('products')
    .select('*', { count: 'exact', head: true });
  if (prodErr) throw new Error(`Products check failed: ${prodErr.message}`);
  console.log(`1. Products retained intact: ${prodCount}`);

  // 2. Remove invalid test blog id='7'
  const { error: delBlogErr } = await sb.from('blogs').delete().eq('id', '7');
  if (delBlogErr) throw new Error(`Delete test blog failed: ${delBlogErr.message}`);
  console.log('2. Removed invalid test blog id="7" ("bykgvyhg").');

  // 3. Migrate legitimate draft blog if not already in Supabase
  const draftSlug = 'how-to-start-a-private-label-activewear-brand-in-2026';
  const { data: existingDraft } = await sb
    .from('blogs')
    .select('id, slug')
    .eq('slug', draftSlug)
    .maybeSingle();

  if (!existingDraft) {
    const { BLOG_DRAFTS } = await import('../app/lib/blogs.ts').catch(() => ({ BLOG_DRAFTS: [] }));
    const draft = Array.isArray(BLOG_DRAFTS) ? BLOG_DRAFTS.find((b) => b.slug === draftSlug) : null;
    if (draft) {
      const cleanedContent = draft.content.map((p) =>
        p
          .replace(/Japanese Yamato machines/gi, 'industrial 4-needle 6-thread flatlock machines')
          .replace(/decades of Sialkot/gi, 'specialized Sialkot')
          .replace(/4–7 days/gi, '4–6 business days')
      );
      const { error: insErr } = await sb.from('blogs').upsert(
        {
          id: 'blog-draft-activewear-2026',
          slug: draft.slug,
          title: draft.title,
          category: draft.category,
          date: draft.date,
          read_time: draft.readTime,
          author: draft.author,
          image: draft.image,
          excerpt: draft.excerpt,
          content: cleanedContent,
          tags: draft.tags,
          status: 'draft',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'slug' }
      );
      if (insErr) throw new Error(`Migrate draft blog failed: ${insErr.message}`);
      console.log(`3. Migrated blog draft "${draft.slug}" into Supabase blogs.`);
    }
  } else {
    console.log(`3. Blog draft "${draftSlug}" already exists in Supabase blogs.`);
  }

  // 4. Clean 3 fake visitor_sessions (198.51.100.42)
  for (const visId of ['vis-7626', 'vis-6247', 'vis-5577']) {
    const { error: delVisErr } = await sb.from('visitor_sessions').delete().eq('id', visId);
    if (delVisErr) throw new Error(`Delete visitor ${visId} failed: ${delVisErr.message}`);
  }
  console.log('4. Removed 3 fake-IP visitor_sessions (vis-7626, vis-6247, vis-5577).');

  // 5. Preserve & clean faqs (global_faqs) + include extra public page keys
  const { data: faqRow, error: faqGetErr } = await sb
    .from('faqs')
    .select('data')
    .eq('id', 'global_faqs')
    .maybeSingle();
  if (faqGetErr) throw new Error(`FAQs read failed: ${faqGetErr.message}`);

  const currentFaqs = faqRow?.data || {};
  const cleanedFaqs = {};
  for (const [pageKey, items] of Object.entries(currentFaqs)) {
    cleanedFaqs[pageKey] = Array.isArray(items)
      ? items.map((item) => ({
          ...item,
          question: sanitizeFaqText(item.question),
          answer: sanitizeFaqText(item.answer),
        }))
      : [];
  }
  for (const [extraKey, extraItems] of Object.entries(EXTRA_PAGE_FAQS)) {
    if (!Array.isArray(cleanedFaqs[extraKey]) || cleanedFaqs[extraKey].length === 0) {
      cleanedFaqs[extraKey] = extraItems;
    }
  }

  const { error: faqSaveErr } = await sb.from('faqs').upsert(
    {
      id: 'global_faqs',
      data: cleanedFaqs,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'id' }
  );
  if (faqSaveErr) throw new Error(`FAQs upsert failed: ${faqSaveErr.message}`);
  console.log(`5. Cleaned & updated global_faqs (${Object.keys(cleanedFaqs).length} page keys).`);

  // 6. Verify site_media preserved intact
  const { data: mediaRow, error: mediaErr } = await sb
    .from('site_media')
    .select('data')
    .eq('id', 'global_media')
    .maybeSingle();
  if (mediaErr || !mediaRow?.data) throw new Error(`Site media verification failed: ${mediaErr?.message || 'missing'}`);
  console.log(
    `6. Verified global_media intact (hero_slides: ${mediaRow.data.hero_slides?.length}, category_cards: ${mediaRow.data.category_cards?.length}, featured_products: ${mediaRow.data.featured_products?.length}).`
  );

  console.log('=== Cleanup & Migration Complete ===');
}

run().catch((err) => {
  console.error('Migration error:', err);
  process.exit(1);
});
