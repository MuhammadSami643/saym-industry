import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: {
    absolute: 'Invoice | Bin Rasool Enterprises',
  },
  description: 'Official invoice from Bin Rasool Enterprises, Sialkot, Pakistan.',
  robots: {
    index: false,
    follow: false,
  },
  openGraph: {
    title: "Invoice | Bin Rasool Enterprises",
    description: "Official invoice from Bin Rasool Enterprises, Sialkot, Pakistan.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Invoice | Bin Rasool Enterprises",
    description: "Official invoice from Bin Rasool Enterprises, Sialkot, Pakistan.",
  },
};

export default function InvoiceLayout({ children }: { children: React.ReactNode }) {
  return children;
}
