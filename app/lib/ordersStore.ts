import fs from 'fs';
import path from 'path';
import { supabase, isSupabaseConfigured } from './supabase';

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
  overallStatus: 'Tech Pack' | 'Cutting' | 'Stitching & Branding' | 'Quality Control' | 'Steam Pressing' | 'Packaging' | 'Dispatched';
  milestones: OrderMilestone[];
  createdAt?: string;
  inquiryId?: string;
}

const DATA_DIR = path.join(process.cwd(), 'data');
const ORDERS_FILE = path.join(DATA_DIR, 'production_orders.json');

export const DEFAULT_PRODUCTION_ORDERS: Record<string, OrderRecord> = {};

function ensureOrdersFileExists() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(ORDERS_FILE)) {
      fs.writeFileSync(ORDERS_FILE, JSON.stringify(DEFAULT_PRODUCTION_ORDERS, null, 2), 'utf-8');
    }
  } catch (err) {
    console.error('[OrdersStore] Error ensuring file exists:', err);
  }
}

export function getAllProductionOrders(): Record<string, OrderRecord> {
  ensureOrdersFileExists();
  try {
    const raw = fs.readFileSync(ORDERS_FILE, 'utf-8');
    const stored = JSON.parse(raw || '{}');
    return { ...DEFAULT_PRODUCTION_ORDERS, ...stored };
  } catch (err) {
    console.error('[OrdersStore] Error reading production_orders.json:', err);
    return DEFAULT_PRODUCTION_ORDERS;
  }
}

export function getProductionOrderById(orderId: string): OrderRecord | null {
  const all = getAllProductionOrders();
  const normalizedId = orderId.trim().toUpperCase();
  return all[normalizedId] || null;
}

export function createProductionOrderFromInquiry(payload: {
  inquiryId?: string;
  clientName: string;
  brand: string;
  country?: string;
  item: string;
  quantity?: string;
  fabricSpec?: string;
  targetDays?: number;
  carrier?: string;
}): OrderRecord {
  ensureOrdersFileExists();

  const year = new Date().getFullYear();
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const orderId = `BRE-${year}-${randomSuffix}`;
  const days = payload.targetDays || 18;
  const dispatchDate = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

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
        estimatedDuration: '2-3 Business Days'
      },
      {
        stage: '02',
        title: 'Pattern CAD Grading & Precision Fabric Cutting',
        desc: 'Automated fabric layout and Eastman CNC cutting table processing.',
        completed: false,
        active: false,
        date: 'Scheduled',
        estimatedDuration: '3-4 Business Days'
      },
      {
        stage: '03',
        title: 'Industrial Stitching & Private Label Printing',
        desc: 'Assembly line sewing, custom inner tags, embroidery and screen printing.',
        completed: false,
        active: false,
        date: 'Scheduled',
        estimatedDuration: '5-7 Business Days'
      },
      {
        stage: '04',
        title: 'AQL 2.5 Quality Audit & Seam Strength Check',
        desc: 'Dimensional tolerance checks, needle detection and wash colorfastness testing.',
        completed: false,
        active: false,
        date: 'Scheduled',
        estimatedDuration: '2 Business Days'
      },
      {
        stage: '05',
        title: 'Industrial Steam Pressing',
        desc: 'Vacuum steam ironing, crease removal, thread trimming and garment shape stabilization.',
        completed: false,
        active: false,
        date: 'Scheduled',
        estimatedDuration: '24-48 Hours'
      },
      {
        stage: '06',
        title: 'Custom Retail Packaging',
        desc: 'Brand woven neck tags, hangtag barcodes, individual frosted polybags and master export cartons.',
        completed: false,
        active: false,
        date: 'Scheduled',
        estimatedDuration: '24 Hours'
      },
      {
        stage: '07',
        title: 'Customs Clearance & Air Cargo Dispatch',
        desc: 'Sialkot Dry Port customs clearance, DHL/FedEx AWB issuance and air freight departure.',
        completed: false,
        active: false,
        date: `Est. ${dispatchDate}`,
        estimatedDuration: '1-2 Days'
      }
    ]
  };

  try {
    let existing: Record<string, OrderRecord> = {};
    try {
      const raw = fs.readFileSync(ORDERS_FILE, 'utf-8');
      existing = JSON.parse(raw || '{}');
    } catch {
      existing = {};
    }

    existing[orderId] = record;
    fs.writeFileSync(ORDERS_FILE, JSON.stringify(existing, null, 2), 'utf-8');
  } catch (fsErr) {
    console.error('[OrdersStore] Error saving production order:', fsErr);
  }

  return record;
}

export function updateProductionOrderStage(
  orderId: string,
  newStage: OrderRecord['overallStatus']
): OrderRecord | null {
  ensureOrdersFileExists();
  const all = getAllProductionOrders();
  const normalizedId = orderId.trim().toUpperCase();
  const order = all[normalizedId];
  if (!order) return null;

  order.overallStatus = newStage;
  const STAGES_LIST: OrderRecord['overallStatus'][] = [
    'Tech Pack',
    'Cutting',
    'Stitching & Branding',
    'Quality Control',
    'Steam Pressing',
    'Packaging',
    'Dispatched'
  ];
  const stageIndex = STAGES_LIST.indexOf(newStage);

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

  all[normalizedId] = order;
  try {
    fs.writeFileSync(ORDERS_FILE, JSON.stringify(all, null, 2), 'utf-8');
  } catch (fsErr) {
    console.error('[OrdersStore] Error updating order stage:', fsErr);
  }

  return order;
}
