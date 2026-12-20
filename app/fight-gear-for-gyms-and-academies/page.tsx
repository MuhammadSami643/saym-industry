import type { Metadata } from 'next';
import CapabilityLandingTemplate from '../components/CapabilityLandingTemplate';
import { getCapabilityPageBySlug } from '../lib/capabilityPages';

const config = getCapabilityPageBySlug('fight-gear-for-gyms-and-academies')!;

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
};

export default function Page() {
  return <CapabilityLandingTemplate config={config} />;
}
