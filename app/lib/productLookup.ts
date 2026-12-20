import { ALL_PRODUCT_DETAILS } from './productData';
import type { ProductDetailPage } from './productDetailTypes';

function normalizeProductName(value: string): string {
  return value
    .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

const PRODUCT_BY_NAME_MAP = new Map<string, ProductDetailPage>();
const PRODUCT_BY_ROUTE_MAP = new Map<string, ProductDetailPage>();

for (const product of ALL_PRODUCT_DETAILS) {
  PRODUCT_BY_NAME_MAP.set(normalizeProductName(product.name), product);
  if (product.aliases) {
    for (const alias of product.aliases) {
      PRODUCT_BY_NAME_MAP.set(normalizeProductName(alias), product);
    }
  }
  PRODUCT_BY_ROUTE_MAP.set(`${product.categorySlug}/${product.slug}`, product);
}

export function getAllProductDetails(): ProductDetailPage[] {
  return ALL_PRODUCT_DETAILS;
}

export function getProductByRoute(categorySlug: string, productSlug: string): ProductDetailPage | undefined {
  return PRODUCT_BY_ROUTE_MAP.get(`${categorySlug}/${productSlug}`);
}

export function getProductByName(name: string): ProductDetailPage | undefined {
  if (!name) return undefined;
  return PRODUCT_BY_NAME_MAP.get(normalizeProductName(name));
}

export function getProductDetailHref(name: string): string | undefined {
  const match = getProductByName(name);
  if (!match) return undefined;
  return `/${match.categorySlug}/${match.slug}`;
}

export function getRelatedProducts(product: ProductDetailPage, limit = 4): ProductDetailPage[] {
  const sameCategory = ALL_PRODUCT_DETAILS.filter(
    (p) =>
      p.slug !== product.slug &&
      (p.categorySlug === product.categorySlug ||
        (product.alsoInCategories && product.alsoInCategories.includes(p.categorySlug)) ||
        (p.alsoInCategories && p.alsoInCategories.includes(product.categorySlug)))
  );

  // Deterministic rotation based on product index so every page shows a varied mix
  const currentIdx = Math.max(
    0,
    sameCategory.findIndex((p) => p.name > product.name)
  );
  const rotated = [...sameCategory.slice(currentIdx), ...sameCategory.slice(0, currentIdx)];
  return rotated.slice(0, limit);
}

export function getProductRouteParams(): Array<{ slug: string; product: string }> {
  return ALL_PRODUCT_DETAILS.map((p) => ({
    slug: p.categorySlug,
    product: p.slug,
  }));
}
