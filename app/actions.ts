"use server";

import fs from 'fs';
import path from 'path';
import { supabase, isSupabaseConfigured } from './lib/supabase';
import { sendInquiryNotificationEmails } from './lib/mailer';
import { dispatchWhatsAppAlert } from './lib/whatsapp';
import { getAllInquiries, addInquiry } from './lib/inquiriesStore';

export type Inquiry = {
  id?: string;
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  details: string;
  status?: string;
  date?: string;
};

const FALLBACK_INQUIRIES: Inquiry[] = [];

export async function submitInquiry(formData: FormData) {
  const name = (formData.get('name') as string)?.trim();
  const email = (formData.get('email') as string)?.trim();
  const phone = (formData.get('phone') as string)?.trim() || '';
  const company = (formData.get('company') as string)?.trim() || '';
  const country = (formData.get('country') as string)?.trim() || '';
  const subject = (formData.get('subject') as string)?.trim() || 'General Inquiry';
  const details = ((formData.get('details') || formData.get('message') || '') as string).trim();

  if (!name || !email || !details) {
    return { error: "Please fill in all required fields (Name, Email, Details/Message)." };
  }

  // Trigger automated email dispatch
  try {
    await sendInquiryNotificationEmails({
      name,
      email,
      phone,
      company,
      country,
      subject,
      details
    });
  } catch (mErr) {
    console.error("Non-fatal mailer error:", mErr);
  }

  // Trigger automated WhatsApp notification
  try {
    await dispatchWhatsAppAlert({
      name,
      email,
      phone,
      company,
      country,
      subject,
      details
    });
  } catch (wErr) {
    console.error("Non-fatal WhatsApp alert error:", wErr);
  }

  // Persist inquiry to local store & database
  try {
    await addInquiry({
      name,
      email,
      phone,
      company,
      country,
      subject,
      details
    });
  } catch (saveErr) {
    console.error("Error saving inquiry:", saveErr);
  }

  return { success: true };
}

export async function getInquiries(): Promise<Inquiry[]> {
  try {
    return getAllInquiries() as Inquiry[];
  } catch {
    return FALLBACK_INQUIRIES;
  }
}

export type Product = {
  id?: string;
  name: string;
  category: string;
  description: string;
  image_url: string;
  created_at?: string;
};

const DEFAULT_PRODUCTS: Product[] = [
  // 1. Heavyweight Hoodies & Fleece
  {
    id: 'prod-hoodie-1',
    name: '450 GSM Heavyweight Streetwear Hoodie',
    category: 'Heavyweight Hoodies & Fleece',
    description: 'Custom 450 GSM 100% combed cotton French Terry pullover with double-layer hood, kangaroo pocket and 2x2 ribbed hems.',
    image_url: '/images/catalog/hoodies/500gsm-boxy-pullover-hoodie-flatlay.jpg',
    created_at: new Date().toISOString()
  },
  {
    id: 'prod-hoodie-2',
    name: 'Minimalist French Terry Studio Hoodie',
    category: 'Heavyweight Hoodies & Fleece',
    description: '380 GSM pre-shrunk French Terry hoodie with dyed-to-match flat drawstrings and custom woven neck label.',
    image_url: '/images/catalog/hoodies/500gsm-boxy-pullover-hoodie-flatlay.jpg',
    created_at: new Date().toISOString()
  },

  // 2. Streetwear & Outerwear
  {
    id: 'prod-street-1',
    name: 'Oversized Boxy Streetwear Fleece Hoodie',
    category: 'Streetwear & Outerwear',
    description: 'Drop-shoulder boxy cut fleece streetwear hoodie with 3D high-density puff print and relaxed silhouette.',
    image_url: '/images/catalog/hoodies/3d-puff-print-heavyweight-hoodie-flatlay.jpg',
    created_at: new Date().toISOString()
  },
  {
    id: 'prod-street-2',
    name: 'Vintage Acid Washed Streetwear Hoodie',
    category: 'Streetwear & Outerwear',
    description: 'Mineral-washed vintage streetwear pullover with reinforced seam detailing and custom branded hangtags.',
    image_url: '/images/catalog/hoodies/3d-puff-print-heavyweight-hoodie-flatlay.jpg',
    created_at: new Date().toISOString()
  },

  // 3. Fitness & Activewear
  {
    id: 'prod-fit-1',
    name: 'Slim Fit Tapered Gym Joggers',
    category: 'Fitness & Activewear',
    description: 'Custom slim fit gym joggers in 4-way stretch fleece with concealed zipper pockets, metal aglets and embroidered logo.',
    image_url: '/images/catalog/tracksuits/athletic-tricot-stand-collar-track-jacket-flatlay.jpg',
    created_at: new Date().toISOString()
  },
  {
    id: 'prod-fit-2',
    name: 'Seamless High-Waist Gym Leggings Set',
    category: 'Fitness & Activewear',
    description: 'Squat-proof 75/25 Nylon Spandex high-waisted compression leggings and matching cross-back sports bra.',
    image_url: '/images/catalog/fitness-wear/mocha-matching-seamless-workout-set-flatlay.jpg',
    created_at: new Date().toISOString()
  },

  // 4. Boxing Gloves & Fight Gear
  {
    id: 'prod-box-1',
    name: 'Pro Leather Sparring Boxing Gloves',
    category: 'Boxing Gloves & Fight Gear',
    description: '100% full-grain cowhide leather 14oz/16oz sparring gloves with multi-layer latex foam and anatomical thumb lock.',
    image_url: '/images/catalog/boxing-gear/pro-cowhide-sparring-boxing-gloves-flatlay.jpg',
    created_at: new Date().toISOString()
  },
  {
    id: 'prod-box-2',
    name: 'Custom Pro Competition Fight Gloves',
    category: 'Boxing Gloves & Fight Gear',
    description: 'Pro fight gloves with lace-up wrist closure, custom metallic piping and high-density impact padding.',
    image_url: '/images/catalog/boxing-gear/pro-cowhide-sparring-boxing-gloves-flatlay.jpg',
    created_at: new Date().toISOString()
  },

  // 5. MMA, BJJ Gis & Rashguards
  {
    id: 'prod-mma-1',
    name: 'Competition BJJ Gi Kimono (450 GSM)',
    category: 'MMA, BJJ Gis & Rashguards',
    description: '450 GSM pearl weave cotton jacket with 10oz ripstop pants, reinforced knee panels and EVA foam lapel.',
    image_url: '/images/catalog/mma-bjj/competition-gold-weave-bjj-gi-flatlay.jpg',
    created_at: new Date().toISOString()
  },
  {
    id: 'prod-mma-2',
    name: 'Pro MMA Compression Rashguard',
    category: 'MMA, BJJ Gis & Rashguards',
    description: '85/15 Polyester Spandex 220 GSM rashguard with 6-panel anatomical flatlock stitching and full sublimation graphics.',
    image_url: '/images/catalog/mma-bjj/competition-gold-weave-bjj-gi-flatlay.jpg',
    created_at: new Date().toISOString()
  },

  // 6. Tracksuits & Warmups
  {
    id: 'prod-track-1',
    name: 'Performance Athletic Tracksuit Set',
    category: 'Tracksuits & Warmups',
    description: 'Full-zip athletic polyester tricot tracksuit jacket and tapered warmup pants with custom piping and ribbed cuffs.',
    image_url: '/images/catalog/tracksuits/athletic-tricot-stand-collar-track-jacket-flatlay.jpg',
    created_at: new Date().toISOString()
  },
  {
    id: 'prod-track-2',
    name: 'Tapered Fleece Training Pants',
    category: 'Tracksuits & Warmups',
    description: '320 GSM cotton-poly fleece training pants with elasticated ankle cuffs, drawstring waist and side zip pockets.',
    image_url: '/images/catalog/tracksuits/athletic-tricot-stand-collar-track-jacket-flatlay.jpg',
    created_at: new Date().toISOString()
  },

  // 7. Sublimated Teamwear & Kits
  {
    id: 'prod-team-1',
    name: 'Sublimated Soccer Team Uniform Kit',
    category: 'Sublimated Teamwear & Kits',
    description: '150 GSM moisture-wicking bird-eye poly mesh soccer jersey and athletic shorts with Italian sublimation inks.',
    image_url: '/images/catalog/teamwear/royal-blue-soccer-match-kit-flatlay.jpg',
    created_at: new Date().toISOString()
  },
  {
    id: 'prod-team-2',
    name: 'Pro Mesh Basketball Uniform Kit',
    category: 'Sublimated Teamwear & Kits',
    description: 'Reversible moisture-wicking interlock mesh basketball jersey and shorts with custom team numbers and names.',
    image_url: '/images/catalog/teamwear/black-crimson-basketball-uniform-set-flatlay.jpg',
    created_at: new Date().toISOString()
  },

  // 8. Compression & Baselayers
  {
    id: 'prod-comp-1',
    name: '4-Way Stretch Compression Baselayer Set',
    category: 'Compression & Baselayers',
    description: '240 GSM warp-knit compression top and tights with graduated muscle support and flatlock anti-chafing seams.',
    image_url: '/images/catalog/fitness-wear/black-mens-compression-baselayer-set-flatlay.jpg',
    created_at: new Date().toISOString()
  },

  // 9. Custom Denim & Jeans
  {
    id: 'prod-denim-1',
    name: 'Raw Selvedge Denim Jeans & Jackets',
    category: 'Custom Denim & Jeans',
    description: '13.5oz ring-spun raw cotton selvedge denim with copper hardware, chainstitched hems and custom leather back patch.',
    image_url: '/images/catalog/denim-jeans/acid-wash-distressed-streetwear-jeans-flatlay.jpg',
    created_at: new Date().toISOString()
  },
  {
    id: 'prod-denim-2',
    name: 'Classic Vintage Washed Tapered Denim',
    category: 'Custom Denim & Jeans',
    description: '12oz comfort stretch denim with authentic stone wash, whiskering, custom embossed rivets and YKK zipper fly.',
    image_url: '/images/catalog/denim-jeans/acid-wash-distressed-streetwear-jeans-flatlay.jpg',
    created_at: new Date().toISOString()
  },

  // 10. Private Label Trims & Packaging
  {
    id: 'prod-trim-1',
    name: 'Custom Damask Neck Labels & Hangtags',
    category: 'Private Label Trims & Packaging',
    description: '50D high-density damask woven neck labels, satin care labels and 400 GSM foil-stamped coated retail hangtags.',
    image_url: '/images/catalog/factory-production/private-label-packaging-tags.webp',
    created_at: new Date().toISOString()
  },
  {
    id: 'prod-trim-2',
    name: 'Custom Frosted EVA Zipper Polybags',
    category: 'Private Label Trims & Packaging',
    description: 'Eco-friendly frosted EVA zipper packaging bags with custom logo print, ventilation holes and Amazon FBA barcodes.',
    image_url: '/images/catalog/factory-production/frosted-eva-zipper-polybag.webp',
    created_at: new Date().toISOString()
  }
];

function getCatalogProducts(): Product[] {
  try {
    const filePath = path.join(process.cwd(), 'data', 'catalog_products.json');
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, 'utf8');
      const list = JSON.parse(raw);
      if (Array.isArray(list) && list.length > 0) {
        return list as Product[];
      }
    }
  } catch (err) {
    console.warn('[getProducts] Could not read catalog_products.json, falling back', err);
  }
  return DEFAULT_PRODUCTS;
}

export async function getProducts(): Promise<Product[]> {
  const catalogList = getCatalogProducts();
  if (!isSupabaseConfigured) {
    return catalogList;
  }

  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (error || !data || data.length === 0) {
      return catalogList;
    }

    return data as Product[];
  } catch {
    return catalogList;
  }
}

export async function addProduct(formData: FormData) {
  const name = (formData.get('name') as string)?.trim();
  const category = (formData.get('category') as string)?.trim();
  const description = (formData.get('description') as string)?.trim() || '';
  const image_url = (formData.get('image_url') as string)?.trim() || '/images/catalog/fitness-wear/charcoal-tapered-gym-joggers-flatlay.jpg';

  if (!name || !category) {
    return { error: "Name and Category are required" };
  }

  try {
    const { error } = await supabase
      .from('products')
      .insert([
        { name, category, description, image_url }
      ]);

    if (error) {
      return { error: error.message };
    }
    
    return { success: true };
  } catch (err: any) {
    return { error: err.message };
  }
}

export async function deleteProduct(id: string) {
  try {
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id);

    if (error) {
      return { error: error.message };
    }
    return { success: true };
  } catch (err: any) {
    return { error: err.message };
  }
}
