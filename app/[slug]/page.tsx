import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import RegionalPrivateLabelTemplate from '../components/RegionalPrivateLabelTemplate';
import { getMarketBySlug, getAllMarketSlugs } from '../lib/regionalMarketData';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllMarketSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const config = getMarketBySlug(slug);

  if (!config) {
    return {};
  }

  const metaTitle = config.metaTitle || config.title;
  return {
    title: metaTitle,
    description: config.description,
    keywords: config.keywords,
    alternates: {
      canonical: `/${config.slug}`,
    },
    openGraph: {
      title: `${metaTitle} | Bin Rasool`,
      description: config.description,
      url: `/${config.slug}`,
      images: [{ url: '/images/site/hero-slide-factory-craft-wide.webp', width: 1200, height: 630 }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${metaTitle} | Bin Rasool`,
      description: config.description,
      images: ['/images/site/hero-slide-factory-craft-wide.webp'],
    },
  };
}

export default async function DynamicRegionalMarketPage({ params }: PageProps) {
  const { slug } = await params;
  const config = getMarketBySlug(slug);

  if (!config) {
    notFound();
  }

  return <RegionalPrivateLabelTemplate config={config} />;
}
