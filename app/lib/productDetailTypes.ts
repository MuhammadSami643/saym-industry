export interface ProductImage {
  src: string;
  alt: string;
  caption?: string;
}

export interface ProductSpecRow {
  label: string;
  value: string;
}

export interface ProductOption {
  name: string;
  detail: string;
}

export interface ProductFaq {
  question: string;
  answer: string;
}

export interface ProductSizingInfo {
  heading: string;
  fitNotes: string;
  rows: Array<{ size: string; details: string }>;
}

export interface ProductDetailPage {
  /** Exact catalog product name (primary listing) */
  name: string;
  /** Any alternate catalog names that resolve to this same canonical page */
  aliases?: string[];
  /** Catalog category display label */
  category: string;
  /** Canonical category URL segment (e.g. 'hoodies-manufacturer') */
  categorySlug: string;
  /** Display name for breadcrumb category link */
  categoryLabel: string;
  /** Value passed to ContactForm category select */
  contactCategory: string;
  /** Product URL slug (unique within category, derived from primary keyword) */
  slug: string;
  /** Exact primary keyword assigned exclusively to this page */
  primaryKeyword: string;
  /** Secondary keywords integrated naturally into subheadings & copy */
  secondaryKeywords: string[];
  /** Full rendered meta title (50-60 chars, ends with ' | Bin Rasool') */
  metaTitle: string;
  /** Meta description (120-160 chars, fabric/spec + MOQ) */
  metaDescription: string;
  /** Unique H1 containing primary keyword */
  h1: string;
  /** Opening paragraph (contains primary keyword) + optional second paragraph */
  intro: string[];
  /** Studio images; first image alt contains primary keyword */
  images: ProductImage[];
  /** MOQ badge text (e.g. '50 pcs') */
  moq: string;
  /** Typical lead time string */
  leadTime: string;
  /** Technical specification table */
  specs: ProductSpecRow[];
  /** Fabric / material subheading + options */
  fabricHeading: string;
  fabricOptions: ProductOption[];
  /** Customization subheading + options */
  customizationHeading: string;
  customizationOptions: ProductOption[];
  /** Sizing / fit notes & chart */
  sizing: ProductSizingInfo;
  /** 3 unique FAQs not repeated on any other product page */
  faqs: ProductFaq[];
  /** Optional secondary category slugs where this product also appears */
  alsoInCategories?: string[];
}
