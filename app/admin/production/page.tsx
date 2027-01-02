"use client";

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import AnimatedCounter from '../../components/AnimatedCounter';
import { ArrowRightIcon, ExternalLinkIcon, SearchIcon } from '../../components/AdminIcons';

interface BatchOrder {
  id: string;
  clientBrand: string;
  country: string;
  item: string;
  type: 'Bulk Production' | 'Sample Prototype';
  quantity: number;
  stage: 'Tech Pack' | 'Cutting' | 'Stitching & Branding' | 'Quality Control' | 'Steam Pressing' | 'Packaging' | 'Dispatched';
  progress: number;
  startDate: string;
  targetDispatch: string;
  courier: string;
  trackingNo: string;
  closed?: boolean;
  rawQuantity?: string;
}

const STAGES: BatchOrder['stage'][] = [
  'Tech Pack',
  'Cutting',
  'Stitching & Branding',
  'Quality Control',
  'Steam Pressing',
  'Packaging',
  'Dispatched'
];

type FloorKey = 'all' | 'sampling' | 'cutting' | 'stitching' | 'clearance';

const FLOOR_TABS: Array<{
  id: FloorKey;
  label: string;
  subtitle: string;
  dotColor: string;
}> = [
  { id: 'all', label: 'All Floor Overview', subtitle: 'Factory Master View', dotColor: '#00e599' },
  { id: 'sampling', label: 'Sampling Rush', subtitle: 'Tech Packs & Prototypes', dotColor: '#ef4444' },
  { id: 'cutting', label: 'Active Cutting', subtitle: 'Pattern CAD & Cutting', dotColor: '#00e599' },
  { id: 'stitching', label: 'Stitching Lines', subtitle: 'Assembly, Sewing & QC', dotColor: '#38bdf8' },
  { id: 'clearance', label: 'DHL Clearance', subtitle: 'Pressing, Packing & Air Dispatch', dotColor: '#fbbf24' },
];

function ProductionFloorInner() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const floorParam = (searchParams.get('floor') || 'all').toLowerCase() as FloorKey;
  const initialFloor: FloorKey = ['all', 'sampling', 'cutting', 'stitching', 'clearance'].includes(floorParam)
    ? floorParam
    : 'all';

  const [activeFloor, setActiveFloor] = useState<FloorKey>(initialFloor);
  const [batches, setBatches] = useState<BatchOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'bulk' | 'sample'>('all');
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  // Edit / Close / Delete modal state
  const [editingBatch, setEditingBatch] = useState<{
    id: string;
    brand: string;
    country: string;
    item: string;
    quantity: string;
    overallStatus: BatchOrder['stage'];
    targetDispatch: string;
    carrier: string;
    trackingNumber: string;
  } | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [confirmModal, setConfirmModal] = useState<{
    title: string;
    message: string;
    confirmLabel: string;
    tone: 'danger' | 'warning';
    onConfirm: () => Promise<void>;
  } | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => {
      setToast(prev => (prev?.msg === msg ? null : prev));
    }, 4500);
  };

  // Sync floor from URL search param if URL changes (e.g. clicking sidebar links)
  useEffect(() => {
    if (floorParam && ['all', 'sampling', 'cutting', 'stitching', 'clearance'].includes(floorParam)) {
      setActiveFloor(floorParam);
    }
  }, [floorParam]);

  // Fetch live orders from database API
  const fetchOrders = () => {
    fetch('/api/orders')
      .then(res => {
        if (res.status === 401) {
          window.location.href = '/admin/login';
          return null;
        }
        if (!res.ok) {
          throw new Error('Failed to load production orders from database');
        }
        return res.json();
      })
      .then(data => {
        if (data && data.orders) {
          const rawOrders = Object.values(data.orders) as any[];
          const mapped: BatchOrder[] = rawOrders.map(o => {
            const rawStage = (o.overallStatus || o.stage || o.currentStage || 'Tech Pack') as BatchOrder['stage'];
            const stage = STAGES.includes(rawStage) ? rawStage : 'Tech Pack';
            const stageIdx = STAGES.indexOf(stage);
            const progress = stage === 'Dispatched' ? 100 : Math.round(((stageIdx + 1) / STAGES.length) * 100);

            const isSample =
              (o.type || '').toLowerCase().includes('sample') ||
              (o.item || '').toLowerCase().includes('sample') ||
              (o.quantity || '').toLowerCase().includes('sample') ||
              (o.quantity || '').toLowerCase().includes('proto');

            const parsedQty = parseInt(String(o.quantity || '').replace(/[^0-9]/g, ''), 10) || (isSample ? 5 : 250);

            return {
              id: o.orderId || o.id,
              clientBrand: o.brand || o.clientName || 'Private Label Client',
              country: o.country || 'International Export',
              item: o.item || 'Custom Garment Production',
              type: isSample ? 'Sample Prototype' : 'Bulk Production',
              quantity: parsedQty,
              stage,
              progress,
              startDate: o.createdAt ? new Date(o.createdAt).toLocaleDateString('en-GB') : 'Nov 2026',
              targetDispatch: o.targetDispatch || 'In 18 Business Days',
              courier: o.carrier || 'DHL Express Worldwide',
              trackingNo: o.trackingNumber || `AWB-${o.orderId || 'BRE'}-PK`,
              closed: Boolean(o.closed),
              rawQuantity: String(o.quantity || parsedQty),
            };
          });

          setBatches(mapped);
        }
      })
      .catch(err => {
        console.error('Error fetching orders:', err);
        showToast(err?.message || 'Error loading production orders.', 'error');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleTabChange = (floor: FloorKey) => {
    setActiveFloor(floor);
    const newUrl = floor === 'all' ? '/admin/production' : `/admin/production?floor=${floor}`;
    router.replace(newUrl, { scroll: false });
  };

  const openEditBatch = (b: BatchOrder) => {
    setEditingBatch({
      id: b.id,
      brand: b.clientBrand,
      country: b.country,
      item: b.item,
      quantity: b.rawQuantity || String(b.quantity),
      overallStatus: b.stage,
      targetDispatch: b.targetDispatch,
      carrier: b.courier,
      trackingNumber: b.trackingNo,
    });
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBatch) return;
    setSavingEdit(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: editingBatch.id,
          updates: {
            brand: editingBatch.brand,
            clientName: editingBatch.brand,
            country: editingBatch.country,
            item: editingBatch.item,
            quantity: editingBatch.quantity,
            overallStatus: editingBatch.overallStatus,
            targetDispatch: editingBatch.targetDispatch,
            carrier: editingBatch.carrier,
            trackingNumber: editingBatch.trackingNumber,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Could not update batch.', 'error');
        return;
      }
      showToast(`Batch ${editingBatch.id} updated.`);
      setEditingBatch(null);
      window.dispatchEvent(new Event('orders-updated'));
      fetchOrders();
    } catch {
      showToast('Network error updating batch.', 'error');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleCloseToggle = (b: BatchOrder) => {
    const closing = !b.closed;
    setConfirmModal({
      title: closing ? `Close Batch ${b.id}?` : `Reopen Batch ${b.id}?`,
      message: closing
        ? `This will mark ${b.clientBrand}'s batch as Dispatched & Closed and complete all milestones.`
        : `This will reopen batch ${b.id} back into active production.`,
      confirmLabel: closing ? 'Close Batch' : 'Reopen Batch',
      tone: 'warning',
      onConfirm: async () => {
        const res = await fetch('/api/orders', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderId: b.id, action: closing ? 'close' : 'reopen' }),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || 'Action failed.', 'error');
          return;
        }
        showToast(closing ? `Batch ${b.id} closed.` : `Batch ${b.id} reopened.`);
        window.dispatchEvent(new Event('orders-updated'));
        fetchOrders();
      },
    });
  };

  const handleDeleteBatch = (b: BatchOrder) => {
    setConfirmModal({
      title: `Delete Batch ${b.id}?`,
      message: `This will permanently delete the production batch for ${b.clientBrand}. This action cannot be undone.`,
      confirmLabel: 'Delete Permanently',
      tone: 'danger',
      onConfirm: async () => {
        const res = await fetch(`/api/orders?id=${encodeURIComponent(b.id)}`, { method: 'DELETE' });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || 'Delete failed.', 'error');
          return;
        }
        showToast(`Batch ${b.id} deleted.`);
        window.dispatchEvent(new Event('orders-updated'));
        fetchOrders();
      },
    });
  };

  const handleNextStage = async (id: string) => {
    const current = batches.find(b => b.id === id);
    if (!current) return;
    const currentIndex = STAGES.indexOf(current.stage);
    if (currentIndex < STAGES.length - 1) {
      const prevStage = current.stage;
      const prevProgress = current.progress;
      const nextStage = STAGES[currentIndex + 1];
      const nextProgress = Math.round(((currentIndex + 2) / STAGES.length) * 100);

      // Optimistic update (rolled back if DB update fails)
      setBatches(prev => prev.map(b => b.id === id ? { ...b, stage: nextStage, progress: nextProgress } : b));

      try {
        const res = await fetch('/api/orders', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderId: id, stage: nextStage }),
        });

        if (res.status === 401) {
          window.location.href = '/admin/login';
          return;
        }

        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.success) {
          throw new Error(data.error || 'Failed to update stage in database');
        }
        showToast(`Order ${id} advanced to "${nextStage}".`, 'success');
        window.dispatchEvent(new Event('orders-updated'));
      } catch (err: any) {
        console.error('Failed to advance order stage:', err);
        setBatches(prev => prev.map(b => b.id === id ? { ...b, stage: prevStage, progress: prevProgress } : b));
        showToast(err?.message || 'Failed to update stage in database. Changes reverted.', 'error');
      }
    }
  };

  // Compute Live Counts for each floor
  const floorCounts = {
    all: batches.length,
    sampling: batches.filter(b => b.type === 'Sample Prototype' || b.stage === 'Tech Pack').length,
    cutting: batches.filter(b => b.stage === 'Cutting').length,
    stitching: batches.filter(b => b.stage === 'Stitching & Branding' || b.stage === 'Quality Control').length,
    clearance: batches.filter(b => b.stage === 'Steam Pressing' || b.stage === 'Packaging' || b.stage === 'Dispatched').length,
  };

  // Filter batches based on activeFloor and search
  const filtered = batches.filter(b => {
    // 1. Floor filter
    let matchFloor = true;
    if (activeFloor === 'sampling') {
      matchFloor = b.type === 'Sample Prototype' || b.stage === 'Tech Pack';
    } else if (activeFloor === 'cutting') {
      matchFloor = b.stage === 'Cutting';
    } else if (activeFloor === 'stitching') {
      matchFloor = b.stage === 'Stitching & Branding' || b.stage === 'Quality Control';
    } else if (activeFloor === 'clearance') {
      matchFloor = b.stage === 'Steam Pressing' || b.stage === 'Packaging' || b.stage === 'Dispatched';
    }

    // 2. Search filter
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      b.id.toLowerCase().includes(q) ||
      b.clientBrand.toLowerCase().includes(q) ||
      b.item.toLowerCase().includes(q) ||
      b.country.toLowerCase().includes(q);

    // 3. Type filter
    const matchType =
      typeFilter === 'all' ||
      (typeFilter === 'bulk' && b.type === 'Bulk Production') ||
      (typeFilter === 'sample' && b.type === 'Sample Prototype');

    return matchFloor && matchSearch && matchType;
  });

  const activeFloorConfig = FLOOR_TABS.find(f => f.id === activeFloor) || FLOOR_TABS[0];

  return (
    <div style={{ color: '#e2e8f0', fontFamily: 'inherit' }}>
      <style jsx>{`
        .batch-card {
          background: #11171a;
          border: 1px solid rgba(255, 255, 255, 0.07);
          border-radius: 14px;
          padding: 24px;
          transition: border-color 0.25s ease, box-shadow 0.25s ease, transform 0.2s ease;
        }
        .batch-card:hover {
          border-color: rgba(0, 229, 153, 0.25);
          box-shadow: 0 6px 24px rgba(0, 0, 0, 0.5), 0 0 1px 1px rgba(0, 229, 153, 0.15);
        }
        .kpi-mini {
          background: #11171a;
          border: 1px solid rgba(255, 255, 255, 0.07);
          border-radius: 12px;
          padding: 16px 20px;
          display: flex;
          flex-direction: column;
          justifyContent: space-between;
          transition: all 0.2s ease;
        }
        .kpi-mini:hover {
          background: #131b1f;
          border-color: rgba(0, 229, 153, 0.3);
          transform: translateY(-2px);
        }
        .tag-pill {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-size: 11px;
          font-weight: 700;
          padding: 3px 8px;
          border-radius: 9999px;
          white-space: nowrap;
        }
        .tag-mint {
          background: rgba(0, 229, 153, 0.12);
          color: #00e599;
          border: 1px solid rgba(0, 229, 153, 0.25);
        }
        .tag-amber {
          background: rgba(251, 191, 36, 0.12);
          color: #fbbf24;
          border: 1px solid rgba(251, 191, 36, 0.25);
        }
        .tag-rose {
          background: rgba(248, 113, 113, 0.12);
          color: #f87171;
          border: 1px solid rgba(248, 113, 113, 0.25);
        }
        .tag-cyan {
          background: rgba(56, 189, 248, 0.12);
          color: #38bdf8;
          border: 1px solid rgba(56, 189, 248, 0.25);
        }
      `}</style>

      {/* Toast Feedback Banner - Matching Blog Style */}
      {toast && (() => {
        const isErr = toast.type === 'error';
        const accent = isErr ? '#f87171' : '#00e599';
        return (
          <div
            key={toast.msg}
            style={{
              position: 'fixed',
              top: '24px',
              right: '24px',
              zIndex: 99999,
              minWidth: '280px',
              maxWidth: '380px',
              background: 'rgba(17, 23, 26, 0.96)',
              backdropFilter: 'blur(12px)',
              border: 'none',
              color: '#ffffff',
              borderRadius: '12px',
              overflow: 'hidden',
              boxShadow: '0 14px 36px rgba(0, 0, 0, 0.55)',
            }}
          >
            <div style={{ padding: '8px 14px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12.5px', lineHeight: 1.35, fontWeight: 700 }}>
              <span style={{ color: accent, fontSize: '15px' }}>{isErr ? '✕' : '✓'}</span>
              <span>{toast.msg}</span>
            </div>
            <div style={{ height: '2.5px', width: '100%', background: 'rgba(255, 255, 255, 0.06)' }}>
              <div
                style={{
                  height: '100%',
                  background: accent,
                  animation: 'toastProgressShrink 4s linear forwards',
                }}
              />
            </div>
            <style>{`
              @keyframes toastProgressShrink {
                from { width: 100%; }
                to { width: 0%; }
              }
            `}</style>
          </div>
        );
      })()}

      {/* Header */}
      <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
            <h1 style={{ fontSize: '26px', fontWeight: 800, margin: 0, color: '#ffffff', letterSpacing: '-0.02em' }}>
              Production Floor Command
            </h1>
            <span className="tag-pill tag-mint">
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#00e599' }}></span>
              SIALKOT HQ PIPELINE
            </span>
          </div>
          <p style={{ margin: 0, color: '#94a3b8', fontSize: '13.5px' }}>
            Unified view across Sampling Rush, Pattern Cutting, Stitching Lines and DHL Clearance.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <Link
            href="/admin/inquiries"
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              color: '#cbd5e1',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              fontWeight: 700,
              fontSize: '12px',
              padding: '8px 16px',
              borderRadius: '9999px',
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.15s ease',
            }}
          >
            <span>+ Book Batch from Inquiries</span>
          </Link>

          <Link
            href="/track-order"
            target="_blank"
            style={{
              background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.22) 0%, rgba(5, 150, 105, 0.28) 100%)',
              color: '#ffffff',
              border: '1px solid rgba(52, 211, 153, 0.38)',
              fontWeight: 700,
              fontSize: '12px',
              padding: '8px 18px',
              borderRadius: '9999px',
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              backdropFilter: 'blur(8px)',
              boxShadow: '0 2px 10px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
              transition: 'all 0.15s ease',
            }}
          >
            <span>View Public Client Tracker</span>
            <ExternalLinkIcon size={12} style={{ color: '#34d399' }} />
          </Link>
        </div>
      </div>

      {/* MASTER 5 FLOOR VIEW INTERACTIVE TABS */}
      <div
        style={{
          background: 'rgba(11, 17, 21, 0.85)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '16px',
          padding: '8px',
          marginBottom: '20px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '8px',
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
        }}
      >
        {FLOOR_TABS.map(tab => {
          const isSelected = activeFloor === tab.id;
          const count = floorCounts[tab.id];

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTabChange(tab.id)}
              style={{
                background: isSelected ? 'rgba(52, 211, 153, 0.14)' : 'rgba(255, 255, 255, 0.02)',
                border: isSelected ? '1px solid rgba(52, 211, 153, 0.38)' : '1px solid transparent',
                borderRadius: '12px',
                padding: '12px 14px',
                cursor: 'pointer',
                textAlign: 'left',
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
                transition: 'all 0.18s ease',
                position: 'relative',
                boxShadow: isSelected ? '0 0 16px rgba(0, 229, 153, 0.12)' : 'none',
              }}
              onMouseEnter={(e) => {
                if (!isSelected) {
                  (e.currentTarget as HTMLElement).style.background = 'rgba(255, 255, 255, 0.05)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isSelected) {
                  (e.currentTarget as HTMLElement).style.background = 'rgba(255, 255, 255, 0.02)';
                }
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span
                    style={{
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      background: tab.dotColor,
                      boxShadow: `0 0 8px ${tab.dotColor}`,
                      display: 'inline-block',
                      flexShrink: 0,
                    }}
                  />
                  <strong style={{ fontSize: '13px', color: isSelected ? '#ffffff' : '#cbd5e1' }}>
                    {tab.label}
                  </strong>
                </span>

                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 800,
                    padding: '2px 8px',
                    borderRadius: '999px',
                    background: isSelected ? '#00e599' : 'rgba(255, 255, 255, 0.08)',
                    color: isSelected ? '#05140d' : '#94a3b8',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {count}
                </span>
              </div>

              <span style={{ fontSize: '11px', color: isSelected ? '#34d399' : '#64748b', paddingLeft: '16px' }}>
                {tab.subtitle}
              </span>
            </button>
          );
        })}
      </div>

      {/* Production KPIs Summary Bar */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px', marginBottom: '20px' }}>
        <div className="kpi-mini">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#94a3b8' }}>
              SELECTED FLOOR BATCHES
            </span>
            <span className="tag-pill tag-mint" style={{ borderColor: activeFloorConfig.dotColor, color: activeFloorConfig.dotColor }}>
              {activeFloorConfig.label}
            </span>
          </div>
          <div style={{ fontSize: '28px', fontWeight: 800, color: '#ffffff', margin: '4px 0 2px' }}>
            <AnimatedCounter value={filtered.length} duration={1.2} delay={0.1} />
          </div>
          <span style={{ fontSize: '11.5px', color: '#cbd5e1' }}>Batches currently in this stream</span>
        </div>

        <div className="kpi-mini">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#94a3b8' }}>
              SAMPLING LAB
            </span>
            <span className="tag-pill tag-rose">Proto Rush</span>
          </div>
          <div style={{ fontSize: '28px', fontWeight: 800, color: '#f87171', margin: '4px 0 2px' }}>
            <AnimatedCounter value={floorCounts.sampling} duration={1.2} delay={0.15} />
          </div>
          <span style={{ fontSize: '11.5px', color: '#cbd5e1' }}>Tech pack review &amp; samples</span>
        </div>

        <div className="kpi-mini">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#94a3b8' }}>
              STITCHING &amp; QC
            </span>
            <span className="tag-pill tag-cyan">Floor Active</span>
          </div>
          <div style={{ fontSize: '28px', fontWeight: 800, color: '#38bdf8', margin: '4px 0 2px' }}>
            <AnimatedCounter value={floorCounts.stitching} duration={1.2} delay={0.2} />
          </div>
          <span style={{ fontSize: '11.5px', color: '#cbd5e1' }}>Sewing lines &amp; AQL 2.5 audit</span>
        </div>

        <div className="kpi-mini">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#94a3b8' }}>
              EXPORT CLEARANCE
            </span>
            <span className="tag-pill tag-amber">Air Courier</span>
          </div>
          <div style={{ fontSize: '28px', fontWeight: 800, color: '#fbbf24', margin: '4px 0 2px' }}>
            <AnimatedCounter value={floorCounts.clearance} duration={1.2} delay={0.25} />
          </div>
          <span style={{ fontSize: '11.5px', color: '#cbd5e1' }}>Packaging &amp; DHL dispatches</span>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div style={{ background: '#11171a', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '14px', padding: '14px 18px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: '260px' }}>
          <SearchIcon size={14} style={{ color: '#64748b' }} />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={`Search in ${activeFloorConfig.label} (ID, client, item, country)...`}
            style={{
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: '#ffffff',
              fontSize: '13px',
              width: '100%',
            }}
          />
        </div>

        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {[
            { id: 'all', label: 'All Garments' },
            { id: 'bulk', label: 'Bulk Production' },
            { id: 'sample', label: 'Sample Prototypes' },
          ].map(f => (
            <button
              key={f.id}
              type="button"
              onClick={() => setTypeFilter(f.id as any)}
              style={{
                padding: '6px 12px',
                borderRadius: '9999px',
                fontSize: '11.5px',
                fontWeight: 700,
                border: typeFilter === f.id ? '1px solid rgba(0, 229, 153, 0.3)' : '1px solid rgba(255, 255, 255, 0.08)',
                background: typeFilter === f.id ? 'rgba(0, 229, 153, 0.15)' : '#090d0f',
                color: typeFilter === f.id ? '#00e599' : '#94a3b8',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Batches Stream List */}
      <div style={{ display: 'grid', gap: '16px' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '56px 20px', background: '#11171a', borderRadius: '14px', border: '1px solid rgba(255, 255, 255, 0.07)', color: '#94a3b8' }}>
            <div style={{ fontSize: '14px', fontWeight: 600 }}>Loading factory floor stream...</div>
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '56px 20px', background: '#11171a', borderRadius: '14px', border: '1px solid rgba(255, 255, 255, 0.07)', color: '#94a3b8' }}>
            <div style={{ fontSize: '16px', fontWeight: 800, color: '#f1f5f9', marginBottom: '6px' }}>
              No Active Batches in {activeFloorConfig.label}
            </div>
            <p style={{ margin: '0 auto 16px', fontSize: '13px', color: '#64748b', maxWidth: '520px' }}>
              {activeFloor === 'all'
                ? 'No production batches recorded yet. Book buyer tech packs directly from Inquiries & RFQs.'
                : `Currently 0 batches waiting in the ${activeFloorConfig.label} stage. Advance batches from earlier stages or check another floor.`}
            </p>
            {activeFloor !== 'all' && (
              <button
                type="button"
                onClick={() => handleTabChange('all')}
                style={{
                  background: 'rgba(0, 229, 153, 0.12)',
                  color: '#00e599',
                  border: '1px solid rgba(0, 229, 153, 0.28)',
                  padding: '7px 18px',
                  borderRadius: '9999px',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                View All Floor Batches
              </button>
            )}
          </div>
        ) : (
          filtered.map((b) => (
            <motion.div
              key={b.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="batch-card"
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '16px', fontWeight: 900, color: '#ffffff' }}>{b.id}</span>
                    <span className={`tag-pill ${b.type === 'Bulk Production' ? 'tag-cyan' : 'tag-amber'}`}>
                      {b.type}
                    </span>
                    <span style={{ fontSize: '13px', color: '#94a3b8' }}>
                      for <strong style={{ color: '#ffffff' }}>{b.clientBrand}</strong> ({b.country})
                    </span>
                  </div>
                  <div style={{ fontSize: '14.5px', fontWeight: 700, color: '#cbd5e1', marginTop: '6px' }}>
                    {b.item} &bull; <span style={{ color: '#00e599' }}>{b.quantity} pcs</span>
                  </div>
                </div>

                {/* Status Badge & Advance Stage Button */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  {b.closed && (
                    <span className="tag-pill tag-mint" style={{ padding: '5px 12px', fontSize: '12px', fontWeight: 800 }}>
                      CLOSED
                    </span>
                  )}
                  <span className={`tag-pill ${b.stage === 'Dispatched' ? 'tag-mint' : b.stage === 'Tech Pack' ? 'tag-rose' : 'tag-amber'}`} style={{ padding: '5px 12px', fontSize: '12px' }}>
                    Stage: {b.stage}
                  </span>

                  {!b.closed && b.stage !== 'Dispatched' && (
                    <button
                      type="button"
                      onClick={() => handleNextStage(b.id)}
                      style={{
                        background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.22) 0%, rgba(5, 150, 105, 0.28) 100%)',
                        color: '#ffffff',
                        border: '1px solid rgba(52, 211, 153, 0.38)',
                        borderRadius: '9999px',
                        padding: '7px 16px',
                        fontSize: '12px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        backdropFilter: 'blur(8px)',
                        boxShadow: '0 2px 10px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
                        transition: 'all 0.15s ease',
                      }}
                      onMouseEnter={(e) => {
                        (e.currentTarget as HTMLElement).style.background = 'linear-gradient(135deg, rgba(16, 185, 129, 0.35) 0%, rgba(5, 150, 105, 0.45) 100%)';
                        (e.currentTarget as HTMLElement).style.borderColor = '#00e599';
                      }}
                      onMouseLeave={(e) => {
                        (e.currentTarget as HTMLElement).style.background = 'linear-gradient(135deg, rgba(16, 185, 129, 0.22) 0%, rgba(5, 150, 105, 0.28) 100%)';
                        (e.currentTarget as HTMLElement).style.borderColor = 'rgba(52, 211, 153, 0.38)';
                      }}
                    >
                      <span>Advance Stage</span>
                      <ArrowRightIcon size={13} style={{ color: '#34d399' }} />
                    </button>
                  )}
                </div>
              </div>

              {/* Progress Bar */}
              <div style={{ marginTop: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#94a3b8', marginBottom: '6px' }}>
                  <span>Production Pipeline: <strong style={{ color: '#00e599' }}>{b.progress}%</strong></span>
                  <span>Target Delivery: <strong style={{ color: '#ffffff' }}>{b.targetDispatch}</strong></span>
                </div>
                <div style={{ height: '6px', background: 'rgba(255,255,255,0.06)', borderRadius: '9999px', overflow: 'hidden' }}>
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${b.progress}%` }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    style={{
                      height: '100%',
                      background: b.progress === 100 ? '#00e599' : 'linear-gradient(90deg, #10b981, #00e599)',
                      borderRadius: '9999px',
                      boxShadow: '0 0 10px rgba(0, 229, 153, 0.5)',
                    }}
                  />
                </div>
              </div>

              {/* 7-Stage Milestone Step Tracker */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: '6px', marginTop: '14px', fontSize: '11px', textAlign: 'center' }}>
                {STAGES.map((st, i) => {
                  const isPast = STAGES.indexOf(b.stage) > i;
                  const isCurrent = b.stage === st;
                  return (
                    <div
                      key={st}
                      style={{
                        padding: '6px 8px',
                        borderRadius: '9999px',
                        background: isPast
                          ? 'rgba(52, 211, 153, 0.12)'
                          : isCurrent
                            ? 'rgba(245, 158, 11, 0.15)'
                            : 'rgba(255, 255, 255, 0.03)',
                        color: isPast ? '#34d399' : isCurrent ? '#fbbf24' : '#94a3b8',
                        fontWeight: isCurrent ? 800 : 600,
                        border: isCurrent
                          ? '1px solid #fbbf24'
                          : isPast
                            ? '1px solid rgba(52, 211, 153, 0.28)'
                            : '1px solid rgba(255, 255, 255, 0.06)',
                        transition: 'all 0.2s ease',
                      }}
                    >
                      {isPast ? '✓ ' : ''}{st}
                    </div>
                  );
                })}
              </div>

              {/* Logistics & Tracking Footer */}
              <div style={{ marginTop: '14px', paddingTop: '12px', borderTop: '1px solid rgba(255, 255, 255, 0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', color: '#94a3b8', flexWrap: 'wrap', gap: '10px' }}>
                <div>
                  Courier: <strong style={{ color: '#00e599' }}>{b.courier}</strong> &bull; AWB: <code style={{ color: '#ffffff' }}>{b.trackingNo}</code>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => openEditBatch(b)}
                    style={{
                      padding: '5px 12px',
                      borderRadius: '8px',
                      background: 'rgba(255, 255, 255, 0.06)',
                      color: '#e2e8f0',
                      border: '1px solid rgba(255, 255, 255, 0.12)',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCloseToggle(b)}
                    style={{
                      padding: '5px 12px',
                      borderRadius: '8px',
                      background: b.closed ? 'rgba(251, 191, 36, 0.14)' : 'rgba(0, 229, 153, 0.14)',
                      color: b.closed ? '#fbbf24' : '#00e599',
                      border: b.closed ? '1px solid rgba(251, 191, 36, 0.35)' : '1px solid rgba(0, 229, 153, 0.35)',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {b.closed ? 'Reopen' : 'Close Batch'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteBatch(b)}
                    style={{
                      padding: '5px 12px',
                      borderRadius: '8px',
                      background: 'rgba(248, 113, 113, 0.12)',
                      color: '#f87171',
                      border: '1px solid rgba(248, 113, 113, 0.28)',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Delete
                  </button>
                  <Link
                    href={`/track-order?id=${b.id}`}
                    target="_blank"
                    style={{ color: '#00e599', fontWeight: 700, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px', marginLeft: '4px' }}
                  >
                    <span>Tracking Portal</span>
                    <ExternalLinkIcon size={12} />
                  </Link>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Edit Production Batch Modal */}
      {editingBatch && (
        <div
          onClick={() => !savingEdit && setEditingBatch(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.78)',
            backdropFilter: 'blur(6px)',
            zIndex: 99999,
            display: 'grid',
            placeItems: 'center',
            padding: '20px',
          }}
        >
          <form
            onSubmit={handleSaveEdit}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '580px',
              background: '#0f172a',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: '16px',
              padding: '24px',
              color: '#fff',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.75)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 800 }}>Edit Batch {editingBatch.id}</h2>
              <button
                type="button"
                onClick={() => setEditingBatch(null)}
                style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '20px', cursor: 'pointer' }}
              >
                ×
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
              {[
                { label: 'Client / Brand', key: 'brand' as const },
                { label: 'Country', key: 'country' as const },
                { label: 'Garment / Item', key: 'item' as const },
                { label: 'Quantity', key: 'quantity' as const },
                { label: 'Target Dispatch', key: 'targetDispatch' as const },
                { label: 'Courier', key: 'carrier' as const },
                { label: 'AWB / Tracking #', key: 'trackingNumber' as const },
              ].map((f) => (
                <div key={f.key} style={f.key === 'item' ? { gridColumn: '1 / -1' } : undefined}>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', marginBottom: '5px' }}>
                    {f.label}
                  </label>
                  <input
                    type="text"
                    value={editingBatch[f.key]}
                    onChange={(e) => setEditingBatch({ ...editingBatch, [f.key]: e.target.value })}
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      background: '#090d0f',
                      border: '1px solid rgba(255, 255, 255, 0.12)',
                      borderRadius: '8px',
                      padding: '9px 12px',
                      color: '#fff',
                      fontSize: '13px',
                      outline: 'none',
                    }}
                  />
                </div>
              ))}
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', marginBottom: '5px' }}>
                  Stage
                </label>
                <select
                  value={editingBatch.overallStatus}
                  onChange={(e) => setEditingBatch({ ...editingBatch, overallStatus: e.target.value as BatchOrder['stage'] })}
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    background: '#090d0f',
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                    borderRadius: '8px',
                    padding: '9px 12px',
                    color: '#fff',
                    fontSize: '13px',
                    outline: 'none',
                  }}
                >
                  {STAGES.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '18px' }}>
              <button
                type="button"
                onClick={() => setEditingBatch(null)}
                style={{ padding: '9px 16px', borderRadius: '8px', background: 'rgba(255,255,255,0.06)', color: '#cbd5e1', border: '1px solid rgba(255,255,255,0.12)', fontWeight: 700, cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingEdit}
                style={{ padding: '9px 20px', borderRadius: '8px', background: '#00e599', color: '#05140d', border: 'none', fontWeight: 800, cursor: savingEdit ? 'wait' : 'pointer' }}
              >
                {savingEdit ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Custom Confirmation Popup Modal */}
      {confirmModal && (
        <div
          onClick={() => !confirmBusy && setConfirmModal(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.72)',
            backdropFilter: 'blur(8px)',
            zIndex: 100001,
            display: 'grid',
            placeItems: 'center',
            padding: '20px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '420px',
              background: '#0f172a',
              border: confirmModal.tone === 'danger' ? '1px solid rgba(248, 113, 113, 0.35)' : '1px solid rgba(251, 191, 36, 0.38)',
              borderRadius: '16px',
              padding: '24px',
              color: '#fff',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.78)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '10px',
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0,
                  background: confirmModal.tone === 'danger' ? 'rgba(248, 113, 113, 0.14)' : 'rgba(251, 191, 36, 0.14)',
                  border: confirmModal.tone === 'danger' ? '1px solid rgba(248, 113, 113, 0.3)' : '1px solid rgba(251, 191, 36, 0.3)',
                  color: confirmModal.tone === 'danger' ? '#f87171' : '#fbbf24',
                  fontSize: '18px',
                  fontWeight: 900,
                }}
              >
                {confirmModal.tone === 'danger' ? '!' : '?'}
              </div>
              <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 800, color: '#f8fafc' }}>
                {confirmModal.title}
              </h3>
            </div>
            <p style={{ margin: '0 0 22px', fontSize: '13.5px', lineHeight: 1.55, color: '#94a3b8' }}>
              {confirmModal.message}
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                disabled={confirmBusy}
                onClick={() => setConfirmModal(null)}
                style={{ padding: '9px 16px', borderRadius: '8px', background: 'rgba(255,255,255,0.06)', color: '#cbd5e1', border: '1px solid rgba(255,255,255,0.12)', fontWeight: 700, cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={confirmBusy}
                onClick={async () => {
                  setConfirmBusy(true);
                  try {
                    await confirmModal.onConfirm();
                    setConfirmModal(null);
                  } finally {
                    setConfirmBusy(false);
                  }
                }}
                style={{
                  padding: '9px 18px',
                  borderRadius: '8px',
                  background: confirmModal.tone === 'danger' ? '#ef4444' : '#f59e0b',
                  color: confirmModal.tone === 'danger' ? '#fff' : '#0f172a',
                  border: 'none',
                  fontWeight: 800,
                  cursor: confirmBusy ? 'wait' : 'pointer',
                }}
              >
                {confirmBusy ? 'Please wait...' : confirmModal.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ProductionPipelinePage() {
  return (
    <Suspense fallback={<div style={{ padding: '32px', color: '#94a3b8', textAlign: 'center' }}>Loading Production Floor Pipeline...</div>}>
      <ProductionFloorInner />
    </Suspense>
  );
}