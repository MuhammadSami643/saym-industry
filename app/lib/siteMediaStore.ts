import { readFile, writeFile } from 'fs/promises';
import path from 'path';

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
}

export const DEFAULT_SITE_MEDIA: SiteMediaData = {
  hero_slides: [
    {
      id: "slide-1",
      title: "Factory Floor & Craftsmanship",
      subtitle: "State-of-the-art garment manufacturing facility in Sialkot, Pakistan",
      image_url: "/images/site/hero-slide-factory-craft.webp",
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
      title: "Sportswear & Sublimated Teamwear",
      subtitle: "Professional digital sublimation match kits, club uniforms and tracksuits",
      image_url: "/images/categories/custom-sportswear-craftsmanship.jpg",
      alt: "Custom sublimated teamwear and soccer uniform manufacturing"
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
      description: "Cut-and-sew fitness apparel development, private labeling and bulk manufacturing for fitness brands.",
      image_url: "/images/categories/1776540259_fitness-wear.webp",
      link: "/fitness-wear",
      alt: "Private label fitness wear manufacturer in Sialkot Pakistan",
      tags: ["75/25 Nylon Spandex", "4-Needle Flatlock", "240 GSM Squat-Proof"],
      action_text: "Explore Fitness Wear"
    },
    {
      id: "cat-sportswear",
      title: "Sports Wear & Teamwear",
      description: "Sublimated team jerseys, club tracksuits and athletic uniforms engineered for professional durability.",
      image_url: "/images/categories/1776540279_sports-wear.webp",
      link: "/sportswear",
      alt: "Custom sportswear manufacturer and wholesale supplier in Sialkot Pakistan",
      tags: ["Italian Sublimation Inks", "Moisture-Wicking Poly", "Reinforced Seams"],
      action_text: "Explore Sports Wear"
    },
    {
      id: "cat-boxing",
      title: "Boxing & Combat Gear",
      description: "Competition sparring gloves, trunks, rashguards and custom fight kits tested for impact resistance.",
      image_url: "/images/categories/custom-boxing-gear-craftsmanship.jpg",
      link: "/boxing-gear",
      alt: "Custom boxing wear and fight gear manufacturer in Sialkot Pakistan",
      tags: ["1.2mm Full-Grain Leather", "Multi-Layer Latex Foam", "Anatomical Thumb Lock"],
      action_text: "Explore Boxing Gear"
    },
    {
      id: "cat-streetwear",
      title: "Streetwear & Hoodies",
      description: "Cut-and-sew heavyweight luxury streetwear, acid wash tees and drop-shoulder hoodies for fashion labels.",
      image_url: "/images/categories/custom-streetwear-craftsmanship.jpg",
      link: "/streetwear",
      alt: "Bin Rasool Enterprises branded oversized hoodie, baggy sweatpants and varsity jacket",
      tags: ["380–500 GSM French Terry", "100% Combed Cotton", "High-Density 3D Puff"],
      action_text: "Explore Streetwear"
    }
  ],
  featured_product: {
    id: "feat-joggers",
    title: "Slim Fit Gym Joggers",
    tag: "Joggers",
    description: "Premium quality slim fit gym joggers manufactured for fitness brands, wholesalers and private label buyers. Available in custom fabrics, colors, branding and bulk production options.",
    image_url: "/images/products/1780565647_slim-fit-gym-joggers.webp",
    link: "/fitness-wear-manufacturer/joggers/slim-fit-gym-joggers",
    alt: "Custom Slim Fit Gym Joggers Manufacturer in Sialkot Bulk Order",
    action_text: "View Product Details"
  }
};

const DATA_FILE = path.join(process.cwd(), 'data', 'site_media.json');

export async function getSiteMedia(): Promise<SiteMediaData> {
  try {
    const raw = await readFile(DATA_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return {
      hero_slides: Array.isArray(parsed.hero_slides) && parsed.hero_slides.length > 0 ? parsed.hero_slides : DEFAULT_SITE_MEDIA.hero_slides,
      category_cards: Array.isArray(parsed.category_cards) && parsed.category_cards.length > 0 ? parsed.category_cards : DEFAULT_SITE_MEDIA.category_cards,
      featured_product: parsed.featured_product || DEFAULT_SITE_MEDIA.featured_product,
    };
  } catch (err) {
    console.warn('[SiteMediaStore] Could not read site_media.json, using default media', err);
    return DEFAULT_SITE_MEDIA;
  }
}

export async function saveSiteMedia(media: SiteMediaData): Promise<boolean> {
  try {
    await writeFile(DATA_FILE, JSON.stringify(media, null, 2), 'utf-8');
    return true;
  } catch (err) {
    console.error('[SiteMediaStore] Error saving site_media.json', err);
    return false;
  }
}
