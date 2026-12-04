"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import BreadcrumbJsonLd from '../components/BreadcrumbJsonLd';
import { WhatsAppIcon } from '../components/AdminIcons';

interface OrderMilestone {
  stage: string;
  title: string;
  desc: string;
  completed: boolean;
  active: boolean;
  date: string;
  estimatedDuration: string;
}

interface OrderRecord {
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
  overallStatus: 'Tech Pack' | 'Cutting' | 'Stitching & Branding' | 'Quality Control' | 'Steam Pressing' | 'Packaging' | 'Dispatched' | 'Delivered' | 'Completed';
  milestones: OrderMilestone[];
}

const DEMO_ORDERS: Record<string, OrderRecord> = {};

const STANDARD_FACTORY_STAGES = [
  {
    stage: '01',
    title: 'Tech Pack Verification & Fabric Procurement',
    desc: 'Pattern review, Pantone color lab dips and mill fabric batch procurement & testing.',
    date: 'Stage 01'
  },
  {
    stage: '02',
    title: 'CAD Pattern Grading & Precision Cutting',
    desc: 'Computerized size grading (XS–3XL), marker optimization and automated fabric cutting.',
    date: 'Stage 02'
  },
  {
    stage: '03',
    title: 'Cut & Sew Assembly Line (In-Line AQL Inspection)',
    desc: '4-needle flatlock assembly, screen printing, 3D embroidery and custom trim placement.',
    date: 'Stage 03'
  },
  {
    stage: '04',
    title: 'AQL 2.5 Quality Audit & Seam Tolerance Checks',
    desc: 'Measurement audit against approved golden sample, seam pull test and lab check.',
    date: 'Stage 04'
  },
  {
    stage: '05',
    title: 'Garment Finishing & Industrial Steam Pressing',
    desc: 'Vacuum steam tunnel finishing, crease removal, thread trimming and shape stabilization.',
    date: 'Stage 05'
  },
  {
    stage: '06',
    title: 'Custom Polybagging, Export Boxing & Courier Dispatch',
    desc: 'Individual frosted polybags, barcode labeling, export carton packing and DHL air handover.',
    date: 'Stage 06'
  },
  {
    stage: '07',
    title: 'Delivered',
    desc: 'Consignment delivered to client destination. Order completed.',
    date: 'Stage 07'
  }
];

export default function TrackOrderPage() {
  const [searchInput, setSearchInput] = useState('');
  const [currentOrder, setCurrentOrder] = useState<OrderRecord | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Auto-load if query param ?id=... or ?orderId=... is in URL
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const urlId = params.get('id') || params.get('orderId');
      if (urlId) {
        setSearchInput(urlId);
        fetchOrder(urlId);
      }
    }
  }, []);

  const fetchOrder = async (orderId: string) => {
    const query = orderId.trim().toUpperCase();
    if (!query) return;

    setLoading(true);
    setErrorMsg('');

    try {
      const res = await fetch(`/api/orders?id=${encodeURIComponent(query)}`);
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.order) {
          setCurrentOrder(data.order);
          setLoading(false);
          return;
        }
      }
    } catch (e) {
      console.warn('API order fetch fallback:', e);
    }

    // Fallback to local demo
    if (DEMO_ORDERS[query]) {
      setCurrentOrder(DEMO_ORDERS[query]);
      setLoading(false);
      return;
    }

    setErrorMsg(`No active production batch found for "${query}". Please verify your Order ID or contact factory support.`);
    setCurrentOrder(null);
    setLoading(false);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchInput.trim()) {
      setErrorMsg('Please enter an Order ID or Sample ID.');
      return;
    }
    fetchOrder(searchInput);
  };

  return (
    <div className="track-order-page">
      <meta name="robots" content="noindex,follow" />
      {/* Universal Hero Header */}
      <section className="hero">
        <div className="container">
          <BreadcrumbJsonLd
            items={[
              { label: 'Home', href: '/' },
              { label: 'Track Production' },
            ]}
          />
          <span className="hero-kicker">LIVE PRODUCTION TRACKER</span>
          <h1>Track Live Factory Production</h1>
          <p>
            Monitor real-time manufacturing progress, cutting, stitching and international courier dispatch directly from our Sialkot factory floor.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="section" style={{ background: '#f8fafc', padding: '36px 0 64px' }}>
        <div className="container" style={{ maxWidth: '960px' }}>
          
          {/* Search Card */}
          <div
            style={{
              background: '#ffffff',
              borderRadius: '14px',
              padding: '20px 24px',
              border: '1px solid #e2e8f0',
              boxShadow: '0 2px 12px rgba(15, 23, 42, 0.03)',
              marginBottom: '24px',
            }}
          >
            <form onSubmit={handleSearch} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <input
                type="text"
                value={searchInput}
                onChange={e => setSearchInput(e.target.value)}
                placeholder="Enter Production Order ID or Tracking Number..."
                style={{
                  flex: '1 1 280px',
                  padding: '11px 16px',
                  borderRadius: '10px',
                  border: '1.5px solid #cbd5e1',
                  fontSize: '14.5px',
                  color: '#0f172a',
                  outline: 'none',
                }}
              />
              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary"
                style={{
                  padding: '11px 22px',
                  fontSize: '14px',
                  fontWeight: 800,
                  borderRadius: '999px',
                  background: 'var(--brand-orange)',
                  color: 'var(--brand-black)',
                  border: 'none',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  boxShadow: '0 3px 12px rgba(243, 166, 38, 0.3)',
                }}
              >
                {loading ? 'Searching...' : 'Track Production'}
              </button>
            </form>

            {errorMsg && (
              <div style={{ marginTop: '10px', color: '#ef4444', fontSize: '13px', fontWeight: 600 }}>
                {errorMsg}
              </div>
            )}
          </div>

          {/* Neutral Unmarked Milestones Pipeline (When no specific order is loaded yet) */}
          {!currentOrder && (
            <div
              style={{
                background: '#ffffff',
                borderRadius: '14px',
                border: '1px solid #e2e8f0',
                boxShadow: '0 4px 20px rgba(15, 23, 42, 0.04)',
                overflow: 'hidden',
                padding: '24px 28px 28px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '22px', borderBottom: '1px solid #f1f5f9', paddingBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
                <div>
                  <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#0f172a', margin: 0, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    Factory Production Milestones
                  </h3>
                  <p style={{ margin: '3px 0 0', fontSize: '13px', color: '#64748b' }}>
                    Standard multi-stage apparel manufacturing &amp; AQL 2.5 export compliance pipeline.
                  </p>
                </div>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    color: '#64748b',
                    background: '#f1f5f9',
                    padding: '4px 12px',
                    borderRadius: '999px',
                    border: '1px solid #e2e8f0',
                  }}
                >
                  Factory Standard Sequence
                </span>
              </div>

              {/* Neutral Unmarked Milestones List */}
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {STANDARD_FACTORY_STAGES.map((step, idx) => {
                  const isLast = idx === STANDARD_FACTORY_STAGES.length - 1;

                  return (
                    <div key={idx} style={{ display: 'flex', gap: '14px', alignItems: 'flex-start', minHeight: isLast ? 'auto' : '64px' }}>
                      {/* Milestone Neutral Node + Line */}
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '28px', flexShrink: 0 }}>
                        <div
                          style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: '50%',
                            background: '#f8fafc',
                            color: '#94a3b8',
                            border: '1.5px solid #cbd5e1',
                            display: 'grid',
                            placeItems: 'center',
                            fontWeight: 700,
                            fontSize: '11px',
                            zIndex: 1,
                          }}
                        >
                          {step.stage}
                        </div>

                        {!isLast && (
                          <div
                            style={{
                              width: '2px',
                              flex: 1,
                              minHeight: '36px',
                              background: '#e2e8f0',
                              margin: '3px 0',
                            }}
                          />
                        )}
                      </div>

                      {/* Milestone Text Row */}
                      <div style={{ flex: 1, paddingBottom: isLast ? '0' : '16px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}>
                          <h4 style={{ margin: 0, fontSize: '14.5px', fontWeight: 600, color: '#334155' }}>
                            {step.title}
                          </h4>
                          <span style={{ fontSize: '11.5px', fontWeight: 600, color: '#94a3b8' }}>
                            {step.date}
                          </span>
                        </div>
                        <p style={{ margin: '3px 0 0', fontSize: '13px', color: '#64748b', lineHeight: 1.45 }}>
                          {step.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Order Details Display Card */}
          {currentOrder && (
            <div
              style={{
                background: '#ffffff',
                borderRadius: '14px',
                border: '1px solid #e2e8f0',
                boxShadow: '0 4px 20px rgba(15, 23, 42, 0.04)',
                overflow: 'hidden',
              }}
            >
              {/* Order Status Header */}
              <div
                style={{
                  background: '#0f172a',
                  color: '#ffffff',
                  padding: '20px 24px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '14px',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '19px', fontWeight: 900, color: '#f3a626', letterSpacing: '0.02em' }}>
                      {currentOrder.orderId}
                    </span>
                    <span
                      style={{
                        background: (currentOrder.overallStatus === 'Dispatched' || currentOrder.overallStatus === 'Delivered' || currentOrder.overallStatus === 'Completed') ? '#10b981' : '#f3a626',
                        color: (currentOrder.overallStatus === 'Dispatched' || currentOrder.overallStatus === 'Delivered' || currentOrder.overallStatus === 'Completed') ? '#ffffff' : '#0f172a',
                        fontSize: '11px',
                        fontWeight: 900,
                        padding: '3px 10px',
                        borderRadius: '999px',
                        textTransform: 'uppercase',
                        letterSpacing: '0.04em',
                      }}
                    >
                      {currentOrder.overallStatus === 'Delivered' || currentOrder.overallStatus === 'Completed'
                        ? '✓ Delivered & Completed'
                        : currentOrder.overallStatus === 'Dispatched'
                        ? 'Completed & Dispatched'
                        : `Stage: ${currentOrder.overallStatus}`}
                    </span>
                  </div>
                  <div style={{ fontSize: '13px', color: '#cbd5e1', marginTop: '4px' }}>
                    Buyer: <strong>{currentOrder.brand}</strong> &bull; {currentOrder.country}
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Target Dispatch Date
                  </div>
                  <div style={{ fontSize: '15px', fontWeight: 800, color: '#ffffff', marginTop: '2px' }}>
                    {currentOrder.targetDispatch}
                  </div>
                </div>
              </div>

              {/* Order Specifications Strip */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                  gap: '14px',
                  padding: '14px 24px',
                  background: '#f8fafc',
                  borderBottom: '1px solid #e2e8f0',
                  fontSize: '13px',
                }}
              >
                <div>
                  <span style={{ color: '#64748b', display: 'block', marginBottom: '2px', fontSize: '10.5px', textTransform: 'uppercase', fontWeight: 700 }}>
                    Garment Style
                  </span>
                  <strong style={{ color: '#0f172a' }}>{currentOrder.item}</strong>
                </div>
                <div>
                  <span style={{ color: '#64748b', display: 'block', marginBottom: '2px', fontSize: '10.5px', textTransform: 'uppercase', fontWeight: 700 }}>
                    Order Volume
                  </span>
                  <strong style={{ color: '#0f172a' }}>{currentOrder.quantity}</strong>
                </div>
                <div>
                  <span style={{ color: '#64748b', display: 'block', marginBottom: '2px', fontSize: '10.5px', textTransform: 'uppercase', fontWeight: 700 }}>
                    Fabric Spec
                  </span>
                  <strong style={{ color: '#0f172a' }}>{currentOrder.fabricSpec}</strong>
                </div>
                <div>
                  <span style={{ color: '#64748b', display: 'block', marginBottom: '2px', fontSize: '10.5px', textTransform: 'uppercase', fontWeight: 700 }}>
                    Carrier &amp; AWB
                  </span>
                  <strong style={{ color: '#0284c7' }}>{currentOrder.carrier}</strong>
                  <div style={{ fontSize: '11.5px', color: '#64748b' }}>{currentOrder.trackingNumber}</div>
                </div>
              </div>

              {/* Clean Streamlined Milestones List */}
              <div style={{ padding: '24px 24px 28px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#0f172a', margin: 0, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    Factory Production Milestones
                  </h3>
                  <span style={{ fontSize: '12px', color: '#64748b' }}>
                    {currentOrder.milestones.filter(m => m.completed).length} of {currentOrder.milestones.length} Completed
                  </span>
                </div>

                {/* Timeline Container */}
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {currentOrder.milestones.map((step, idx) => {
                    const isLast = idx === currentOrder.milestones.length - 1;

                    return (
                      <div key={idx} style={{ display: 'flex', gap: '14px', alignItems: 'flex-start', minHeight: isLast ? 'auto' : '64px' }}>
                        
                        {/* Milestone Node + Line */}
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '28px', flexShrink: 0 }}>
                          <div
                            style={{
                              width: '28px',
                              height: '28px',
                              borderRadius: '50%',
                              background: step.completed ? '#10b981' : (step.active ? '#f3a626' : '#ffffff'),
                              color: step.completed ? '#ffffff' : (step.active ? '#0f172a' : '#94a3b8'),
                              border: step.active ? '2.5px solid #fde68a' : (step.completed ? 'none' : '2px solid #cbd5e1'),
                              display: 'grid',
                              placeItems: 'center',
                              fontWeight: 800,
                              fontSize: step.completed ? '13px' : '11px',
                              boxShadow: step.active ? '0 0 10px rgba(243, 166, 38, 0.4)' : 'none',
                              zIndex: 1,
                            }}
                          >
                            {step.completed ? '✓' : step.stage}
                          </div>

                          {!isLast && (
                            <div
                              style={{
                                width: '2px',
                                flex: 1,
                                minHeight: '36px',
                                background: step.completed ? '#10b981' : '#e2e8f0',
                                margin: '3px 0',
                              }}
                            />
                          )}
                        </div>

                        {/* Milestone Text Row */}
                        <div style={{ flex: 1, paddingBottom: isLast ? '0' : '16px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                              <h4 style={{ margin: 0, fontSize: '14.5px', fontWeight: 700, color: step.completed || step.active ? '#0f172a' : '#64748b' }}>
                                {step.title}
                              </h4>
                              {step.active && (
                                <span
                                  style={{
                                    fontSize: '10.5px',
                                    fontWeight: 800,
                                    background: '#fef3c7',
                                    color: '#b45309',
                                    padding: '1px 7px',
                                    borderRadius: '4px',
                                    textTransform: 'uppercase',
                                  }}
                                >
                                  In Production Now
                                </span>
                              )}
                            </div>

                            <span style={{ fontSize: '12px', fontWeight: 600, color: step.completed ? '#059669' : (step.active ? '#d97706' : '#94a3b8') }}>
                              {step.date}
                            </span>
                          </div>

                          <p style={{ margin: '3px 0 0', fontSize: '13px', color: '#64748b', lineHeight: 1.45 }}>
                            {step.desc}
                          </p>
                        </div>

                      </div>
                    );
                  })}
                </div>

                {/* Direct WhatsApp Action for Active Order */}
                <div
                  style={{
                    marginTop: '20px',
                    padding: '14px 18px',
                    background: '#f8fafc',
                    borderRadius: '10px',
                    border: '1px solid #e2e8f0',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '12px',
                  }}
                >
                  <div style={{ fontSize: '13px', color: '#475569' }}>
                    Need real-time cutting photos or packing inspection for batch <strong>{currentOrder.orderId}</strong>?
                  </div>
                  <a
                    href={`https://wa.me/923133599241?text=Hi%20Bin%20Rasool%20Enterprises,%20inquiry%20regarding%20batch%20${currentOrder.orderId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '8px 18px',
                      borderRadius: '999px',
                      fontSize: '13px',
                      fontWeight: 800,
                      background: 'var(--brand-orange)',
                      color: 'var(--brand-black)',
                      textDecoration: 'none',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    <WhatsAppIcon size={15} />
                    <span>Chat with Factory Manager</span>
                  </a>
                </div>

              </div>
            </div>
          )}

        </div>
      </section>
    </div>
  );
}
