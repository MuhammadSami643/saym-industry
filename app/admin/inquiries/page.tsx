import { getInquiries } from '../../actions';
import { getInquiriesCounts } from '../../lib/inquiriesStore';
import InquiriesManagerClient from './InquiriesManagerClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: "Admin - Customer Inquiries | Bin Rasool Enterprises",
};

export default async function AdminInquiries() {
  const [inquiries, counts] = await Promise.all([
    getInquiries(),
    getInquiriesCounts(),
  ]);

  return (
    <InquiriesManagerClient
      initialInquiries={inquiries}
      totalCountOverride={counts.total}
      newCountOverride={counts.newCount}
    />
  );
}
