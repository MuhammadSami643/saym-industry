import type { Metadata } from 'next';
import CapabilityLandingTemplate from '../components/CapabilityLandingTemplate';
import { getCapabilityPageBySlug } from '../lib/capabilityPages';

const config = getCapabilityPageBySlug('sublimation-printing-manufacturer')!;

export const metadata: Metadata = {
  title: config.metaTitle,
  description: config.metaDescription,
  alternates: { canonical: `/${config.slug}` },
  openGraph: {
    title: `${config.metaTitle} | Bin Rasool`,
    description: config.metaDescription,
    url: `/${config.slug}`,
    images: [{ url: config.heroImage, width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${config.metaTitle} | Bin Rasool`,
    description: config.metaDescription,
    images: [config.heroImage],
  },
};

export default function Page() {
  return <CapabilityLandingTemplate config={config} />;
}
