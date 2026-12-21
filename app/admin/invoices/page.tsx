import { Suspense } from 'react';
import InvoicesManagerClient from './InvoicesManagerClient';

export const dynamic = 'force-dynamic';

export default function AdminInvoicesPage() {
  return (
    <Suspense fallback={<div style={{ padding: '40px', color: '#94a3b8' }}>Loading Invoices &amp; Payments...</div>}>
      <InvoicesManagerClient />
    </Suspense>
  );
}
