import { getSupabaseAdmin } from './supabase';

export interface OrderMilestone {
  stage: string;
  title: string;
  desc: string;
  completed: boolean;
  active: boolean;
  date: string;
  estimatedDuration: string;
}

export interface OrderRecord {
  orderId: string;
  clientName: string;
  brand: string;
  country: string;
  item: string;
  quantity: string;
  fabricSpec: string;
  targetDispatch: string;
  estimatedRemainingTime: string;
  carrier: string;
  trackingNumber: string;
  overallStatus:
    | 'Tech Pack'
    | 'Cutting'
    | 'Stitching & Branding'
    | 'Quality Control'
    | 'Steam Pressing'
    | 'Packaging'
    | 'Dispatched';
  milestones: OrderMilestone[];
  createdAt?: string;
  inquiryId?: string;
  closed?: boolean;
  closedAt?: string;
}

export async function getAllProductionOrders(): Promise<Record<string, OrderRecord>> {
  const db = getSupabaseAdmin();
  const { data, error } = await db
    .from('production_orders')
    .select('id, data, updated_at')
    .order('updated_at', { ascending: false });

  if (error) {
    throw new Error(`[OrdersStore] Failed to fetch production orders from Supabase: ${error.message}`);
  }

  const recordMap: Record<string, OrderRecord> = {};
  (data || []).forEach((row: any) => {
    if (row?.id && row?.data) {
      recordMap[row.id] = row.data as OrderRecord;
    }
  });

  return recordMap;
}

export async function getProductionOrderById(orderId: string): Promise<OrderRecord | null> {
  const normalizedId = orderId.trim().toUpperCase();
  if (!normalizedId) return null;

  const db = getSupabaseAdmin();
  const { data, error } = await db
    .from('production_orders')
    .select('data')
    .eq('id', normalizedId)
    .maybeSingle();

  if (error) {
    throw new Error(`[OrdersStore] Failed to fetch order "${normalizedId}": ${error.message}`);
  }

  return data?.data ? (data.data as OrderRecord) : null;
}

export async function createProductionOrderFromInquiry(payload: {
  inquiryId?: string;
  clientName: string;
  brand: string;
  country?: string;
  item: string;
  quantity?: string;
  fabricSpec?: string;
  targetDays?: number;
  carrier?: string;
}): Promise<OrderRecord> {
  const year = new Date().getFullYear();
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const orderId = `BRE-${year}-${randomSuffix}`;
  const days = payload.targetDays || 18;
  const dispatchDate = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const today = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const record: OrderRecord = {
    orderId,
    clientName: payload.clientName.trim(),
    brand: payload.brand.trim() || payload.clientName.trim(),
    country: payload.country?.trim() || 'International Export (Worldwide)',
    item: payload.item.trim(),
    quantity: payload.quantity?.trim() || 'Initial Production Batch (50-100 pcs)',
    fabricSpec: payload.fabricSpec?.trim() || 'Factory Sourced Certified Mill Fabric',
    targetDispatch: dispatchDate,
    estimatedRemainingTime: `Approx. ${days} Business Days to Dispatch`,
    carrier: payload.carrier?.trim() || 'DHL Express Worldwide / Air Freight',
    trackingNumber: `AWB-${orderId}-PK`,
    overallStatus: 'Tech Pack',
    createdAt: new Date().toISOString(),
    inquiryId: payload.inquiryId,
    milestones: [
      {
        stage: '01',
        title: 'Tech Pack Verification & Fabric Procurement',
        desc: 'Buyer tech pack confirmed, grading tolerance set and mill yarn allocation initiated.',
        completed: false,
        active: true,
        date: `In Progress (${today})`,
        estimatedDuration: '2-3 Business Days',
      },
      {
        stage: '02',
        title: 'Pattern CAD Grading & Precision Fabric Cutting',
        desc: 'Automated fabric layout and Eastman CNC cutting table processing.',
        completed: false,
        active: false,
        date: 'Scheduled',
        estimatedDuration: '3-4 Business Days',
      },
      {
        stage: '03',
        title: 'Industrial Stitching & Private Label Printing',
        desc: 'Assembly line sewing, custom inner tags, embroidery and screen printing.',
        completed: false,
        active: false,
        date: 'Scheduled',
        estimatedDuration: '5-7 Business Days',
      },
      {
        stage: '04',
        title: 'AQL 2.5 Quality Audit & Seam Strength Check',
        desc: 'Dimensional tolerance checks, needle detection and wash colorfastness testing.',
        completed: false,
        active: false,
        date: 'Scheduled',
        estimatedDuration: '2 Business Days',
      },
      {
        stage: '05',
        title: 'Industrial Steam Pressing',
        desc: 'Vacuum steam ironing, crease removal, thread trimming and garment shape stabilization.',
        completed: false,
        active: false,
        date: 'Scheduled',
        estimatedDuration: '24-48 Hours',
      },
      {
        stage: '06',
        title: 'Custom Retail Packaging',
        desc: 'Brand woven neck tags, hangtag barcodes, individual frosted polybags and master export cartons.',
        completed: false,
        active: false,
        date: 'Scheduled',
        estimatedDuration: '24 Hours',
      },
      {
        stage: '07',
        title: 'Customs Clearance & Air Cargo Dispatch',
        desc: 'Sialkot Dry Port customs clearance, DHL/FedEx AWB issuance and air freight departure.',
        completed: false,
        active: false,
        date: `Est. ${dispatchDate}`,
        estimatedDuration: '1-2 Days',
      },
    ],
  };

  const db = getSupabaseAdmin();
  const { error } = await db
    .from('production_orders')
    .insert([
      {
        id: orderId,
        data: record,
        updated_at: new Date().toISOString(),
      },
    ]);

  if (error) {
    throw new Error(`[OrdersStore] Failed to create production order in Supabase: ${error.message}`);
  }

  return record;
}

export async function updateProductionOrderStage(
  orderId: string,
  newStage: OrderRecord['overallStatus']
): Promise<OrderRecord | null> {
  const normalizedId = orderId.trim().toUpperCase();
  const order = await getProductionOrderById(normalizedId);
  if (!order) return null;

  order.overallStatus = newStage;
  const STAGES_LIST: OrderRecord['overallStatus'][] = [
    'Tech Pack',
    'Cutting',
    'Stitching & Branding',
    'Quality Control',
    'Steam Pressing',
    'Packaging',
    'Dispatched',
  ];
  const stageIndex = STAGES_LIST.indexOf(newStage);
  if (stageIndex === -1) {
    throw new Error(`[OrdersStore] Invalid stage "${newStage}"`);
  }

  const todayStr = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  order.milestones.forEach((m, idx) => {
    if (idx < stageIndex) {
      m.completed = true;
      m.active = false;
      if (m.date === 'Scheduled' || m.date.startsWith('In Progress')) {
        m.date = 'Completed';
      }
    } else if (idx === stageIndex) {
      m.completed = false;
      m.active = true;
      m.date = `In Progress (${todayStr})`;
    } else {
      m.completed = false;
      m.active = false;
      m.date = 'Scheduled';
    }
  });

  if (newStage === 'Dispatched') {
    order.estimatedRemainingTime = 'Dispatched via Air Courier / On Way';
    const lastM = order.milestones[order.milestones.length - 1];
    if (lastM) {
      lastM.completed = true;
      lastM.active = false;
      lastM.date = `Dispatched (${todayStr})`;
    }
  }

  const db = getSupabaseAdmin();
  const { error } = await db
    .from('production_orders')
    .update({
      data: order,
      updated_at: new Date().toISOString(),
    })
    .eq('id', normalizedId);

  if (error) {
    throw new Error(`[OrdersStore] Failed to update production order "${normalizedId}": ${error.message}`);
  }

  return order;
}

export async function updateProductionOrderDetails(
  orderId: string,
  updates: Partial<OrderRecord> & { action?: 'close' | 'reopen' }
): Promise<OrderRecord | null> {
  const normalizedId = orderId.trim().toUpperCase();
  const order = await getProductionOrderById(normalizedId);
  if (!order) return null;

  const todayStr = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const STAGES_LIST: OrderRecord['overallStatus'][] = [
    'Tech Pack',
    'Cutting',
    'Stitching & Branding',
    'Quality Control',
    'Steam Pressing',
    'Packaging',
    'Dispatched',
  ];

  const { action, orderId: _ignoreId, milestones: _ignoreMilestones, ...fields } = updates;
  const updated: OrderRecord = { ...order };

  if (typeof fields.clientName === 'string' && fields.clientName.trim()) updated.clientName = fields.clientName.trim();
  if (typeof fields.brand === 'string' && fields.brand.trim()) updated.brand = fields.brand.trim();
  if (typeof fields.country === 'string') updated.country = fields.country.trim() || updated.country;
  if (typeof fields.item === 'string' && fields.item.trim()) updated.item = fields.item.trim();
  if (typeof fields.quantity === 'string' && fields.quantity.trim()) updated.quantity = fields.quantity.trim();
  if (typeof fields.fabricSpec === 'string') updated.fabricSpec = fields.fabricSpec.trim();
  if (typeof fields.targetDispatch === 'string') updated.targetDispatch = fields.targetDispatch.trim();
  if (typeof fields.carrier === 'string') updated.carrier = fields.carrier.trim();
  if (typeof fields.trackingNumber === 'string') updated.trackingNumber = fields.trackingNumber.trim();

  if (fields.overallStatus && STAGES_LIST.includes(fields.overallStatus)) {
    updated.overallStatus = fields.overallStatus;
    const stageIndex = STAGES_LIST.indexOf(fields.overallStatus);
    updated.milestones.forEach((m, idx) => {
      if (idx < stageIndex) {
        m.completed = true;
        m.active = false;
        if (m.date === 'Scheduled' || m.date.startsWith('In Progress')) m.date = 'Completed';
      } else if (idx === stageIndex) {
        m.completed = fields.overallStatus === 'Dispatched';
        m.active = fields.overallStatus !== 'Dispatched';
        m.date = fields.overallStatus === 'Dispatched' ? `Dispatched (${todayStr})` : `In Progress (${todayStr})`;
      } else {
        m.completed = false;
        m.active = false;
        m.date = 'Scheduled';
      }
    });
  }

  if (action === 'close') {
    updated.closed = true;
    updated.closedAt = new Date().toISOString();
    updated.overallStatus = 'Dispatched';
    updated.estimatedRemainingTime = 'Completed & Closed';
    updated.milestones.forEach((m, idx) => {
      m.completed = true;
      m.active = false;
      if (m.date === 'Scheduled' || m.date.startsWith('In Progress')) {
        m.date = idx === updated.milestones.length - 1 ? `Closed (${todayStr})` : 'Completed';
      }
    });
  } else if (action === 'reopen') {
    updated.closed = false;
    updated.closedAt = undefined;
    updated.estimatedRemainingTime = 'Active Production';
  }

  const db = getSupabaseAdmin();
  const { error } = await db
    .from('production_orders')
    .update({
      data: updated,
      updated_at: new Date().toISOString(),
    })
    .eq('id', normalizedId);

  if (error) {
    throw new Error(`[OrdersStore] Failed to update production order "${normalizedId}": ${error.message}`);
  }

  return updated;
}

export async function deleteProductionOrder(orderId: string): Promise<boolean> {
  const normalizedId = orderId.trim().toUpperCase();
  const db = getSupabaseAdmin();
  const { data, error } = await db
    .from('production_orders')
    .delete()
    .eq('id', normalizedId)
    .select('id');

  if (error) {
    throw new Error(`[OrdersStore] Failed to delete production order "${normalizedId}": ${error.message}`);
  }

  return Boolean(data && data.length > 0);
}
