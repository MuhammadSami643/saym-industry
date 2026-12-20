import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: {
    absolute: 'Track Production & Order Status | Bin Rasool',
  },
  description: 'Check live factory production milestones, quality inspection status, and courier dispatch tracking for your Bin Rasool Enterprises order.',
  robots: {
    index: false,
    follow: true,
  },
};

export default function TrackOrderLayout({ children }: { children: React.ReactNode }) {
  return children;
}
