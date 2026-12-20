import { ALL_PRODUCT_DETAILS } from './productData';

export interface FaqItem {
  id?: string;
  question: string;
  answer: string;
}

export interface PageFaqConfig {
  key: string;
  label: string;
  route: string;
  badge?: string;
  defaultTitle?: string;
  defaultSubtitle?: string;
}

export const PAGE_CONFIGS: PageFaqConfig[] = [
  {
    key: 'home',
    label: 'Home Page',
    route: '/',
    badge: 'Factory Overview',
    defaultTitle: 'Private Label Manufacturing FAQs',
    defaultSubtitle: 'Frequently asked questions regarding minimums, custom sampling and export delivery.',
  },
  {
    key: 'fitness-wear',
    label: 'Fitness & Activewear',
    route: '/fitness-wear-manufacturer',
    badge: 'Activewear Production',
    defaultTitle: 'Activewear Manufacturing FAQs',
    defaultSubtitle: 'Common questions about fabric GSM, squat-proof testing, flatlock seams and activewear sampling.',
  },
  {
    key: 'sportswear',
    label: 'Sportswear & Teamwear',
    route: '/sportswear-manufacturer',
    badge: 'Teamwear & Uniforms',
    defaultTitle: 'Sportswear & Uniforms Manufacturing FAQs',
    defaultSubtitle: 'Answers regarding sublimation durability, roster numbering and technical performance knits.',
  },
  {
    key: 'boxing-gear',
    label: 'Boxing Gloves & Fight Gear',
    route: '/boxing-gear-manufacturer',
    badge: 'Combat Sports Gear',
    defaultTitle: 'Custom Boxing Gear FAQs',
    defaultSubtitle: 'Details about cowhide leather grades, multi-layer IMF padding and gym equipment production.',
  },
  {
    key: 'hoodies',
    label: 'Heavyweight Hoodies & Fleece',
    route: '/hoodies-manufacturer',
    badge: 'Fleece & French Terry',
    defaultTitle: 'Heavyweight Hoodies & Fleece FAQs',
    defaultSubtitle: 'Information on combed cotton fleece GSM, shrinkage control, drawcords and custom hardware.',
  },
  {
    key: 'streetwear',
    label: 'Streetwear & Outerwear',
    route: '/streetwear-manufacturer',
    badge: 'Luxury Streetwear',
    defaultTitle: 'Custom Streetwear Manufacturing FAQs',
    defaultSubtitle: 'Guidance on oversized patterns, vintage enzyme washes, 3D puff prints and luxury details.',
  },
  {
    key: 'mma-gear',
    label: 'MMA, BJJ Gis & Fightwear',
    route: '/mma-gear',
    badge: 'MMA & Grappling Wear',
    defaultTitle: 'MMA & Combat Gear FAQs',
    defaultSubtitle: 'Insights into pearl weave BJJ gis, 4-way stretch fight shorts and sublimated compression rashguards.',
  },
  {
    key: 'tracksuits',
    label: 'Tracksuits & Warmups',
    route: '/tracksuits-manufacturer',
    badge: 'OEM Tracksuit Production',
    defaultTitle: 'Tracksuits & Warm-Ups Manufacturing FAQs',
    defaultSubtitle: 'Answers to common questions about poly-tricot, French Terry sets, ankle zippers and club warmups.',
  },
  {
    key: 'compression-wear',
    label: 'Compression Wear & Baselayers',
    route: '/compression-wear',
    badge: 'Technical Baselayers',
    defaultTitle: 'Compression Wear & Baselayers FAQs',
    defaultSubtitle: 'Frequently asked questions about graduated compression, flatlock construction and thermal fabrics.',
  },
  {
    key: 'boxing-wear',
    label: 'Boxing Apparel & Robes',
    route: '/boxing-wear-manufacturer',
    badge: 'Championship Fightwear',
    defaultTitle: 'Boxing Apparel & Fight Robe FAQs',
    defaultSubtitle: 'Answers about luxury stretch satin fight trunks, walkout robes and custom tackle twill embroidery.',
  },
  {
    key: 'jeans',
    label: 'Jeans & Denim Manufacturing',
    route: '/jeans-manufacturer',
    badge: 'Denim & Utility',
    defaultTitle: 'Custom Denim & Jeans Manufacturing FAQs',
    defaultSubtitle: 'Information regarding rigid and stretch denim weights, vintage wash effects and custom metal hardware.',
  },
  {
    key: 'private-label',
    label: 'Private Label Manufacturing',
    route: '/private-label-manufacturing',
    badge: 'Turnkey Branding',
    defaultTitle: 'Private Label Packaging & Trims FAQs',
    defaultSubtitle: 'Details about woven damask neck labels, custom hangtags, frosted EVA zip polybags and retail packaging.',
  },
  {
    key: 'manufacturing-process',
    label: 'Manufacturing Capabilities',
    route: '/manufacturing-process',
    badge: 'Direct Sialkot Factory',
    defaultTitle: 'Apparel Manufacturing Process FAQs',
    defaultSubtitle: 'Learn about CAD pattern drafting, automatic cutting, in-line AQL 2.5 quality control and shipping.',
  },
  {
    key: 'about-us',
    label: 'About Us & Company Overview',
    route: '/about-us',
    badge: 'Factory Heritage',
    defaultTitle: 'About Bin Rasool Enterprises FAQs',
    defaultSubtitle: 'Everything you need to know about our history, manufacturing capabilities and export credentials.',
  },
  {
    key: 'low-moq',
    label: 'Low MOQ Activewear Manufacturing',
    route: '/low-moq-activewear-manufacturer',
    badge: 'Startup Programs',
    defaultTitle: 'Low MOQ Activewear FAQs',
    defaultSubtitle: 'Answers regarding 50-piece minimums, flexible size splits and scaling from launch to bulk.',
  },
  {
    key: 'quality-control',
    label: 'Quality Control & AQL Standards',
    route: '/quality-control',
    badge: 'AQL 2.5 Inspection',
    defaultTitle: 'Quality Assurance & Lab Testing FAQs',
    defaultSubtitle: 'Details on AQL 2.5 inspection checkpoints, GSM verification, wash shrinkage and seam tolerance.',
  },
  {
    key: 'sampling-process',
    label: 'Sampling & Prototyping Process',
    route: '/sampling-process',
    badge: 'Custom Development',
    defaultTitle: 'Apparel Sampling & Prototyping FAQs',
    defaultSubtitle: 'Timeline details for proto samples, fit revisions, tech-pack verification and bulk fee rebates.',
  },
  {
    key: 'shipping-export',
    label: 'Global Shipping & Export',
    route: '/shipping-export',
    badge: 'Worldwide Logistics',
    defaultTitle: 'International Freight & Customs FAQs',
    defaultSubtitle: 'Guidance on express courier (DHL, UPS or FedEx), air cargo, ocean freight and export documents.',
  },
];

export const PRODUCT_FAQ_CONFIGS: PageFaqConfig[] = ALL_PRODUCT_DETAILS.map((product) => ({
  key: `product:${product.slug}`,
  label: `Product: ${product.name}`,
  route: `/${product.categorySlug}/${product.slug}`,
  badge: product.categoryLabel,
  defaultTitle: `Frequently Asked Questions: ${product.name}`,
  defaultSubtitle: `Technical details covering fabric specs, private label branding, and MOQ for ${product.name}.`,
}));

export const ALL_FAQ_PAGE_CONFIGS: PageFaqConfig[] = [
  ...PAGE_CONFIGS,
  ...PRODUCT_FAQ_CONFIGS,
];
