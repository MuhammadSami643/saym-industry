import React from 'react';
import type { Product } from '@/app/actions';
import { getProductDetailHref } from '@/app/lib/productLookup';

interface ProductCatalogJsonLdProps {
  products: Product[];
}

export default function ProductCatalogJsonLd({ products }: ProductCatalogJsonLdProps) {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://binrasoolenterprises.com';

  const productSchemas = products.map((product, index) => {
    const imageUrl = product.image_url?.startsWith('http')
      ? product.image_url
      : `${baseUrl}${product.image_url || '/images/catalog/fitness-wear/charcoal-tapered-gym-joggers-flatlay.jpg'}`;
    const detailHref = getProductDetailHref(product.name);

    return {
      '@type': 'Product',
      position: index + 1,
      name: product.name,
      description: product.description,
      image: imageUrl,
      ...(detailHref ? { url: `${baseUrl}${detailHref}` } : {}),
      sku: product.id || `BRE-${index + 1}`,
      category: product.category,
      brand: {
        '@type': 'Brand',
        name: 'Bin Rasool Enterprises',
      },
      manufacturer: {
        '@type': 'Organization',
        name: 'Bin Rasool Enterprises',
        url: baseUrl,
      },
    };
  });

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Private Label Apparel & Activewear Product Catalog',
    description: 'Custom sportswear, gym wear, combat apparel and streetwear manufactured in Sialkot, Pakistan.',
    numberOfItems: products.length,
    itemListElement: productSchemas,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}

