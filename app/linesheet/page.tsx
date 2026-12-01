import type { Metadata } from 'next';
import LineSheetView from './LineSheetView';

export const metadata: Metadata = {
  title: "Official 2026 B2B Apparel Line Sheet (PDF)",
  description: "Download the official 2026 B2B apparel line sheet: fabric GSM specs, MOQ tiers, private labeling options & export pricing from Sialkot factory direct.",
  alternates: {
    canonical: '/linesheet',
  },
};

export default function LineSheetPage() {
  return <LineSheetView />;
}

