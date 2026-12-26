import type { Metadata } from 'next';
import LineSheetView from '../LineSheetView';

export const metadata: Metadata = {
  title: '2026 B2B Apparel Line Sheet',
  description: 'View and print the 2026 B2B apparel line sheet with fabric GSM specs, MOQ tiers and private-label options.',
  robots: {
    index: false,
    follow: false,
  },
  openGraph: {
    title: '2026 B2B Apparel Line Sheet | Bin Rasool',
    description: 'View and print the 2026 B2B apparel line sheet with fabric GSM specs, MOQ tiers and private-label options.',
  },
  twitter: {
    card: 'summary_large_image',
    title: '2026 B2B Apparel Line Sheet | Bin Rasool',
    description: 'View and print the 2026 B2B apparel line sheet with fabric GSM specs, MOQ tiers and private-label options.',
  },
};

export default function LineSheetViewPage() {
  return <LineSheetView />;
}
