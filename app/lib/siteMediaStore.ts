import { readFile, writeFile } from 'fs/promises';
import path from 'path';
import { supabase, isSupabaseConfigured } from './supabase';

export interface HeroSlide {
  id: string;
  title: string;
  subtitle?: string;
  image_url: string;
  alt?: string;
}

export interface CategoryCard {
  id: string;
  title: string;
  description: string;
  image_url: string;
  link: string;
  alt?: string;
  tags: string[];
  action_text?: string;
}

export interface FeaturedProduct {
  id: string;
  title: string;
  tag: string;
  description: string;
  image_url: string;
  link: string;
  alt?: string;
  action_text?: string;
}

export interface SiteMediaData {
  hero_slides: HeroSlide[];
  category_cards: CategoryCard[];
  featured_product: FeaturedProduct;
  featured_products?: FeaturedProduct[];
}

export const DEFAULT_SITE_MEDIA: SiteMediaData = {
  hero_slides: [
    {
      id: "slide-1",
      title: "Factory Floor & Craftsmanship",
      subtitle: "State-of-the-art garment manufacturing facility in Sialkot, Pakistan",
      image_url: "/images/site/hero-slide-factory-craft-wide.webp",
      alt: "Private label activewear manufacturing facility Sialkot"
    },
    {
      id: "slide-2",
      title: "Pro Boxing Gloves & Fight Gear",
      subtitle: "Handcrafted A-grade cowhide leather gloves, sparring gear and fight apparel",
      image_url: "/images/categories/custom-boxing-gear-craftsmanship.jpg",
      alt: "Custom boxing gear and combat fight equipment manufacturing Sialkot"
    },
    {
      id: "slide-3",
      title: "Heavyweight Hoodies & Streetwear",
      subtitle: "450–500 GSM luxury French terry, custom oversized cuts and streetwear drops",
      image_url: "/images/categories/custom-hoodies-craftsmanship.jpg",
      alt: "Custom streetwear and heavyweight fleece hoodies manufacturer"
    },
    {
      id: "slide-4",
      title: "Athletic Tracksuits & Teamwear",
      subtitle: "Technical athletic tracksuits, club warmups and performance team training sets",
      image_url: "/images/categories/custom-tracksuits-craftsmanship.jpg",
      alt: "Custom tracksuits and teamwear athletic apparel manufacturing Sialkot"
    },
    {
      id: "slide-5",
      title: "Turnkey Private Label Trims & Packaging",
      subtitle: "50D woven neck labels, 600 GSM foil hangtags, frosted EVA polybags from 50 pcs MOQ",
      image_url: "/images/categories/custom-private-label-trims-craftsmanship.jpg",
      alt: "Private label trims, woven labels, hang tags and custom frosted polybags"
    },
    {
      id: "slide-6",
      title: "Custom Denim & Selvedge Jeans",
      subtitle: "14.5 oz raw selvedge, vintage enzyme washes, carpenter denim and custom hardware",
      image_url: "/images/categories/custom-denim-jeans-craftsmanship.jpg",
      alt: "Custom jeans and selvedge denim manufacturing Sialkot"
    }
  ],
  category_cards: [
    {
      id: "cat-fitness",
      title: "Fitness & Activewear",
      description: "Cut-and-sew fitness apparel development, seamless squat-proof sets, ribbed leggings, sports bras and bulk manufacturing.",
      image_url: "/images/categories/custom-fitness-wear-craftsmanship.jpg",
      link: "/fitness-wear-manufacturer",
      alt: "Private label fitness wear and gym activewear manufacturer in Sialkot Pakistan",
      tags: ["75/25 Nylon Spandex", "4-Needle Flatlock", "240 GSM Squat-Proof"],
      action_text: "Explore Fitness Wear"
    },
    {
      id: "cat-sportswear",
      title: "Sportswear & Teamwear",
      description: "Sublimated match jerseys, athletic training kits, basketball uniforms and club teamwear engineered for durability.",
      image_url: "/images/categories/custom-sportswear-craftsmanship.jpg",
      link: "/sportswear-manufacturer",
      alt: "Custom sportswear and sublimated teamwear manufacturer in Sialkot Pakistan",
      tags: ["Italian Sublimation Inks", "Moisture-Wicking Poly", "Reinforced Seams"],
      action_text: "Explore Sports Wear"
    },
    {
      id: "cat-boxing",
      title: "Boxing Gloves & Fight Gear",
      description: "Competition sparring gloves, leather headgear, punch mitts, fight shorts and combat championship equipment.",
      image_url: "/images/categories/custom-boxing-gear-craftsmanship.jpg",
      link: "/boxing-gear-manufacturer",
      alt: "Custom boxing gloves and fight gear manufacturer in Sialkot Pakistan",
      tags: ["1.2mm Cowhide Leather", "Multi-Layer Foam", "Anatomical Thumb Lock"],
      action_text: "Explore Boxing Gear"
    },
    {
      id: "cat-hoodies",
      title: "Heavyweight Hoodies & Fleece",
      description: "380–500 GSM luxury French terry hoodies, oversized streetwear fits, custom dyed fleece and high-density puff printing.",
      image_url: "/images/categories/custom-hoodies-craftsmanship.jpg",
      link: "/hoodies-manufacturer",
      alt: "Custom heavyweight hoodies and fleece manufacturer in Sialkot Pakistan",
      tags: ["450–500 GSM French Terry", "Double-Layered Hood", "Chenille & 3D Puff"],
      action_text: "Explore Hoodies & Fleece"
    },
    {
      id: "cat-streetwear",
      title: "Streetwear & Outerwear",
      description: "Acid-washed tees, drop-shoulder silhouettes, utility cargo pants, varsity jackets and modern fashion outerwear.",
      image_url: "/images/categories/custom-streetwear-craftsmanship.jpg",
      link: "/streetwear-manufacturer",
      alt: "Custom streetwear and outerwear clothing manufacturer in Sialkot Pakistan",
      tags: ["Vintage Mineral Wash", "280 GSM Combed Cotton", "Boxy Drop-Shoulder"],
      action_text: "Explore Streetwear"
    },
    {
      id: "cat-mma",
      title: "MMA, BJJ Gis & Rashguards",
      description: "IBJJF-compliant pearl weave kimonos, ripstop pants, 4-way stretch grappling rashguards and fight spats.",
      image_url: "/images/categories/custom-mma-gear-craftsmanship.jpg",
      link: "/mma-gear",
      alt: "Custom MMA gear, BJJ gis and rashguards manufacturer in Sialkot Pakistan",
      tags: ["450 GSM Pearl Weave", "Sublimated Rashguards", "Triple-Reinforced Seams"],
      action_text: "Explore MMA & BJJ Gear"
    },
    {
      id: "cat-tracksuits",
      title: "Custom Tracksuits & Warmups",
      description: "Poly-tricot athletic tracksuits, crinkle nylon windbreakers, vintage velour sets and zippered travel warmups.",
      image_url: "/images/categories/custom-tracksuits-craftsmanship.jpg",
      link: "/tracksuits-manufacturer",
      alt: "Custom athletic tracksuits and warmup suits manufacturer in Sialkot Pakistan",
      tags: ["Crinkle Nylon & Tricot", "Custom Ribbed Collars", "Water-Repellent DWR"],
      action_text: "Explore Tracksuits"
    },
    {
      id: "cat-compression",
      title: "Compression Wear & Baselayers",
      description: "Graduated compression tights, ergonomic rashguards, thermal baselayers and muscle-support recovery apparel.",
      image_url: "/images/categories/custom-compression-wear-craftsmanship.jpg",
      link: "/compression-wear",
      alt: "Custom compression wear and athletic baselayers manufacturer in Sialkot Pakistan",
      tags: ["Graduated Compression", "Flatlock Seam Stitch", "Thermal Fleece Backing"],
      action_text: "Explore Compression Wear"
    },
    {
      id: "cat-denim",
      title: "Custom Denim & Jeans",
      description: "13–15 oz authentic raw selvedge denim, enzyme stone washes, relaxed 90s skater fits, carpenter jeans and trucker jackets.",
      image_url: "/images/categories/custom-denim-jeans-craftsmanship.jpg",
      link: "/jeans-manufacturer",
      alt: "Custom denim jeans and selvedge jacket manufacturer in Sialkot Pakistan",
      tags: ["14.5 oz Redline Selvedge", "Custom Shank Hardware", "Vintage Stone Wash"],
      action_text: "Explore Denim & Jeans"
    },
    {
      id: "cat-packaging",
      title: "Private Label Trims & Packaging",
      description: "High-density damask woven neck labels, 600 GSM foil-stamped hang tags, frosted EVA zipper polybags and custom metal hardware.",
      image_url: "/images/categories/custom-private-label-trims-craftsmanship.jpg",
      link: "/private-label-manufacturing",
      alt: "Private label apparel trims, woven labels and custom packaging manufacturer in Sialkot",
      tags: ["50D Damask Woven", "600 GSM Foil Hangtags", "Frosted EVA Zipper Bags"],
      action_text: "Explore Trims & Packaging"
    }
  ],
  featured_products: [
    {
      id: "feat-hoodie",
      title: "450 GSM French Terry Oversized Hoodie",
      tag: "Streetwear & Fleece",
      description: "Heavyweight luxury streetwear hoodie with drop-shoulder fit, double-layer hood and custom 3D puff print.",
      image_url: "/images/catalog/hoodies/450gsm-french-terry-oversized-hoodie-flatlay.jpg",
      link: "/hoodies-manufacturer",
      alt: "Custom 450 GSM French Terry Oversized Hoodie Manufacturer Sialkot",
      action_text: "Explore Hoodies"
    },
    {
      id: "feat-activewear",
      title: "Seamless Ribbed Workout Matching Set",
      tag: "Gym & Activewear",
      description: "75/25 Nylon Spandex squat-proof high-waist contour leggings and matching supportive sports bra with micro-rib compression.",
      image_url: "/images/catalog/fitness-wear/mocha-matching-seamless-workout-set-flatlay.jpg",
      link: "/fitness-wear-manufacturer",
      alt: "Custom Seamless Activewear Gym Set Manufacturer Sialkot",
      action_text: "Explore Activewear"
    },
    {
      id: "feat-boxing",
      title: "Pro Cowhide Leather Sparring Gloves",
      tag: "Boxing & Combat",
      description: "A-Grade 1.2mm genuine cowhide leather, multi-layered shock-absorbing EVA foam and anatomical thumb protection lock.",
      image_url: "/images/catalog/boxing-gear/pro-cowhide-sparring-boxing-gloves-flatlay.jpg",
      link: "/boxing-gear-manufacturer",
      alt: "Custom Pro Cowhide Leather Boxing Gloves Manufacturer Sialkot",
      action_text: "Explore Fight Gear"
    },
    {
      id: "feat-teamwear",
      title: "Sublimated Soccer Match Kit Uniform",
      tag: "Sports & Teamwear",
      description: "160 GSM moisture-wicking interlock polyester, Italian dye sublimation, micro-mesh side ventilation panels and reinforced seams.",
      image_url: "/images/catalog/teamwear/royal-blue-soccer-match-kit-flatlay.jpg",
      link: "/sportswear-manufacturer",
      alt: "Custom Sublimated Soccer Match Kit Teamwear Manufacturer Sialkot",
      action_text: "Explore Teamwear"
    }
  ],
  featured_product: {
    id: "feat-joggers",
    title: "Slim Fit Gym Joggers",
    tag: "Joggers",
    description: "Premium quality slim fit gym joggers manufactured for fitness brands, wholesalers and private label buyers. Available in custom fabrics, colors, branding and bulk production options.",
    image_url: "/images/catalog/fitness-wear/charcoal-tapered-gym-joggers-flatlay.jpg",
    link: "/fitness-wear-manufacturer/joggers/slim-fit-gym-joggers",
    alt: "Custom Slim Fit Gym Joggers Manufacturer in Sialkot Bulk Order",
    action_text: "View Product Details"
  }
};

const DATA_FILE = path.join(process.cwd(), 'data', 'site_media.json');

export async function getSiteMedia(): Promise<SiteMediaData> {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('site_media')
        .select('data')
        .eq('id', 'global_media')
        .maybeSingle();
      if (!error && data?.data) {
        const parsed = data.data;
        return {
          hero_slides: Array.isArray(parsed.hero_slides) && parsed.hero_slides.length > 0 ? parsed.hero_slides : DEFAULT_SITE_MEDIA.hero_slides,
          category_cards: Array.isArray(parsed.category_cards) && parsed.category_cards.length > 0 ? parsed.category_cards : DEFAULT_SITE_MEDIA.category_cards,
          featured_products: Array.isArray(parsed.featured_products) && parsed.featured_products.length > 0 ? parsed.featured_products : DEFAULT_SITE_MEDIA.featured_products,
          featured_product: parsed.featured_product || DEFAULT_SITE_MEDIA.featured_product,
        };
      }
    } catch (err) {
      console.warn('[SiteMediaStore] Supabase read failed, falling back to JSON', err);
    }
  }
  try {
    const raw = await readFile(DATA_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return {
      hero_slides: Array.isArray(parsed.hero_slides) && parsed.hero_slides.length > 0 ? parsed.hero_slides : DEFAULT_SITE_MEDIA.hero_slides,
      category_cards: Array.isArray(parsed.category_cards) && parsed.category_cards.length > 0 ? parsed.category_cards : DEFAULT_SITE_MEDIA.category_cards,
      featured_products: Array.isArray(parsed.featured_products) && parsed.featured_products.length > 0 ? parsed.featured_products : DEFAULT_SITE_MEDIA.featured_products,
      featured_product: parsed.featured_product || DEFAULT_SITE_MEDIA.featured_product,
    };
  } catch (err) {
    console.warn('[SiteMediaStore] Could not read site_media.json, using default media', err);
    return DEFAULT_SITE_MEDIA;
  }
}

export async function saveSiteMedia(media: SiteMediaData): Promise<boolean> {
  let dbSaved = false;
  if (isSupabaseConfigured) {
    try {
      const { error } = await supabase
        .from('site_media')
        .upsert({ id: 'global_media', data: media, updated_at: new Date().toISOString() }, { onConflict: 'id' });
      if (!error) dbSaved = true;
    } catch (err) {
      console.error('[SiteMediaStore] Error saving to Supabase:', err);
    }
  }
  try {
    await writeFile(DATA_FILE, JSON.stringify(media, null, 2), 'utf-8');
    return true;
  } catch (err) {
    console.error('[SiteMediaStore] Error saving site_media.json', err);
    return dbSaved;
  }
}
