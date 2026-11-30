"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

// Monthly export revenue and unit volume data (Factory Growth Baseline)
const MONTHLY_DATA = [
  { month: 'Jan', volume: 14200, revenue: 85, samples: 42 },
  { month: 'Feb', volume: 16800, revenue: 98, samples: 48 },
  { month: 'Mar', volume: 19400, revenue: 115, samples: 56 },
  { month: 'Apr', volume: 22100, revenue: 130, samples: 64 },
  { month: 'May', volume: 24500, revenue: 145, samples: 72 },
  { month: 'Jun', volume: 26000, revenue: 152, samples: 78 },
  { month: 'Jul', volume: 28400, revenue: 168, samples: 85 },
  { month: 'Aug', volume: 30100, revenue: 178, samples: 90 },
  { month: 'Sep', volume: 32500, revenue: 190, samples: 98 },
  { month: 'Oct', volume: 31800, revenue: 185, samples: 94 },
  { month: 'Nov', volume: 35600, revenue: 210, samples: 112 },
  { month: 'Dec', volume: 38900, revenue: 228, samples: 124 },
];

const CATEGORIES = [
  { name: 'Streetwear & Hoodies', share: 38, count: 124, color: '#00e599' },
  { name: 'Fitness & Activewear', share: 26, count: 85, color: '#38bdf8' },
  { name: 'Boxing & Combat Gear', share: 20, count: 65, color: '#f87171' },
  { name: 'Denim & Jeans', share: 16, count: 50, color: '#fbbf24' },
];

const FUNNEL_STAGES = [
  { stage: '1. RFQ & Tech Pack Inquiries', count: 324, pct: 100, color: '#38bdf8' },
  { stage: '2. Cost Estimate & Spec Review', count: 248, pct: 76.5, color: '#2dd4bf' },
  { stage: '3. Pre-Production Sample Made', count: 182, pct: 56.2, color: '#fbbf24' },
  { stage: '4. Bulk Order & Advance Remittance', count: 117, pct: 36.1, color: '#00e599' },
  { stage: '5. Export Dispatch (Air / Sea Cargo)', count: 114, pct: 35.2, color: '#34d399' },
];

const SHOP_FLOOR_METRICS = [
  { name: 'Fabric Cutting & Laser CAD', pct: 94, target: '94% Active Capacity', color: '#38bdf8' },
  { name: '4-Needle Flatlock Stitching', pct: 88, target: '88% High Throughput', color: '#00e599' },
  { name: 'Screen & 3D Puff Printing', pct: 92, target: '92% Active Shifts', color: '#fbbf24' },
  { name: 'AQL 2.5 QA Inspection & Packing', pct: 96, target: '96% Export Ready', color: '#2dd4bf' },
];

/* 1. Interactive Dark Obsidian Area & Wave Revenue Chart */
export function MonthlyExportChart() {
  const [metric, setMetric] = useState<'revenue' | 'volume'>('revenue');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(10);

  const maxVal = metric === 'revenue' ? 180 : 120;
  const height = 180;
  const width = 640;
  const paddingX = 40;
  const chartWidth = width - paddingX * 2;

  // Generate SVG path points with fixed precision for SSR-Client hydration consistency
  const points = MONTHLY_DATA.map((d, i) => {
    const val = metric === 'revenue' ? d.revenue : d.volume;
    const x = Number((paddingX + (i / (MONTHLY_DATA.length - 1)) * chartWidth).toFixed(2));
    const y = Number((height - (val / maxVal) * (height - 30) - 10).toFixed(2));
    return { x, y, val, month: d.month };
  });

  const pathD = points.reduce((acc, p, i) => {
    return i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`;
  }, '');

  const areaD = `${pathD} L ${points[points.length - 1].x} ${height} L ${points[0].x} ${height} Z`;

  return (
    <div
      style={{
        background: '#11171a',
        borderRadius: '14px',
        border: '1px solid rgba(255, 255, 255, 0.07)',
        padding: '24px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.36)',
        position: 'relative',
      }}
    >
      {/* Header & Controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', color: '#00e599', letterSpacing: '0.08em' }}>
              PRODUCTION THROUGHPUT &amp; EXPORT SALES
            </span>
            <span style={{ fontSize: '10px', background: 'rgba(0, 229, 153, 0.12)', color: '#00e599', padding: '1px 6px', borderRadius: '4px', fontWeight: 700 }}>
              LIVE
            </span>
          </div>
          <h3 style={{ margin: '4px 0 0', fontSize: '16px', fontWeight: 800, color: '#ffffff' }}>
            Monthly Export Shipments ({metric === 'revenue' ? 'Export Invoices in $1,000 USD' : 'Garment Units in 1,000 Pcs'})
          </h3>
        </div>

        <div style={{ display: 'flex', background: '#090d0f', borderRadius: '9999px', padding: '3px', border: '1px solid rgba(255,255,255,0.08)' }}>
          <button
            type="button"
            onClick={() => setMetric('revenue')}
            style={{
              border: 'none',
              background: metric === 'revenue' ? '#1e293b' : 'transparent',
              color: metric === 'revenue' ? '#00e599' : '#94a3b8',
              fontWeight: 700,
              fontSize: '11.5px',
              padding: '6px 14px',
              borderRadius: '9999px',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            💰 Revenue ($k)
          </button>
          <button
            type="button"
            onClick={() => setMetric('volume')}
            style={{
              border: 'none',
              background: metric === 'volume' ? '#1e293b' : 'transparent',
              color: metric === 'volume' ? '#00e599' : '#94a3b8',
              fontWeight: 700,
              fontSize: '11.5px',
              padding: '6px 14px',
              borderRadius: '9999px',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            📦 Units (k pcs)
          </button>
        </div>
      </div>

      {/* SVG Chart */}
      <div style={{ position: 'relative', width: '100%', overflowX: 'auto' }}>
        <svg
          viewBox={`0 0 ${width} ${height + 30}`}
          style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}
        >
          <defs>
            <linearGradient id="chartGradientObsidian" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#00e599" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#00e599" stopOpacity="0.0" />
            </linearGradient>
            <filter id="glowLine">
              <feDropShadow dx="0" dy="0" stdDeviation="3" floodColor="#00e599" floodOpacity="0.5" />
            </filter>
          </defs>

          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((pct, i) => {
            const y = height - pct * (height - 30) - 10;
            return (
              <line
                key={i}
                x1={paddingX}
                y1={y}
                x2={width - paddingX}
                y2={y}
                stroke="rgba(255, 255, 255, 0.05)"
                strokeWidth="1"
              />
            );
          })}

          {/* Area fill */}
          <path d={areaD} fill="url(#chartGradientObsidian)" />

          {/* Main Line with Neon Glow */}
          <motion.path
            d={pathD}
            fill="none"
            stroke="#00e599"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="url(#glowLine)"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
          />

          {/* Points & Interactive Nodes */}
          {points.map((p, i) => (
            <g key={i}>
              {/* Vertical Guide on hover */}
              {hoveredIdx === i && (
                <line
                  x1={p.x}
                  y1={10}
                  x2={p.x}
                  y2={height}
                  stroke="rgba(0, 229, 153, 0.4)"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />
              )}

              {/* Data Circle */}
              <circle
                cx={p.x}
                cy={p.y}
                r={hoveredIdx === i ? 6 : 4}
                fill={hoveredIdx === i ? '#ffffff' : '#00e599'}
                stroke="#090d0f"
                strokeWidth={2}
                style={{ cursor: 'pointer', transition: 'all 0.15s ease' }}
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
              />

              {/* X Axis Month Label */}
              <text
                x={p.x}
                y={height + 20}
                textAnchor="middle"
                fontSize="11"
                fill={hoveredIdx === i ? '#00e599' : '#94a3b8'}
                fontWeight={hoveredIdx === i ? '800' : '600'}
              >
                {p.month}
              </text>
            </g>
          ))}
        </svg>

        {/* Floating Tooltip Box */}
        {hoveredIdx !== null && points[hoveredIdx] && (
          <div
            style={{
              position: 'absolute',
              top: `${Math.max(10, points[hoveredIdx].y - 48)}px`,
              left: `${(points[hoveredIdx].x / width) * 100}%`,
              transform: 'translateX(-50%)',
              background: '#090d0f',
              border: '1px solid rgba(0, 229, 153, 0.45)',
              color: '#ffffff',
              padding: '8px 12px',
              borderRadius: '8px',
              fontSize: '12px',
              boxShadow: '0 10px 25px rgba(0,0,0,0.7)',
              pointerEvents: 'none',
              zIndex: 10,
              whiteSpace: 'nowrap',
            }}
          >
            <div style={{ fontWeight: 800, color: '#00e599', marginBottom: '2px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#00e599', display: 'inline-block' }} />
              {MONTHLY_DATA[hoveredIdx].month} Export Status
            </div>
            <div>
              {metric === 'revenue'
                ? `Export Total: $${MONTHLY_DATA[hoveredIdx].revenue},000 USD`
                : `Units Shipped: ${MONTHLY_DATA[hoveredIdx].volume.toLocaleString()} Pieces`}
            </div>
            <div style={{ color: '#94a3b8', fontSize: '11px', marginTop: '2px' }}>
              Samples Dispatched: {MONTHLY_DATA[hoveredIdx].samples} packs
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* 2. Interactive Category Donut / Ring Chart */
export function CategoryDonutChart() {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  // Calculate SVG circle arcs
  const size = 180;
  const strokeWidth = 24;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulativeOffset = 0;

  return (
    <div
      style={{
        background: '#11171a',
        borderRadius: '14px',
        border: '1px solid rgba(255, 255, 255, 0.07)',
        padding: '24px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.36)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <div style={{ marginBottom: '18px' }}>
        <div style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', color: '#00e599', letterSpacing: '0.08em' }}>
          PRODUCTION BREAKDOWN
        </div>
        <h3 style={{ margin: '4px 0 0', fontSize: '16px', fontWeight: 800, color: '#ffffff' }}>
          Category Manufacturing Share
        </h3>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '24px' }}>
        {/* Donut Graphic */}
        <div style={{ position: 'relative', width: `${size}px`, height: `${size}px`, margin: '0 auto', flexShrink: 0 }}>
          <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="transparent"
              stroke="rgba(255, 255, 255, 0.08)"
              strokeWidth={strokeWidth}
            />
            {CATEGORIES.map((cat, idx) => {
              const dashLength = (cat.share / 100) * circumference;
              const dashOffset = -cumulativeOffset;
              cumulativeOffset += dashLength;

              return (
                <circle
                  key={cat.name}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="transparent"
                  stroke={cat.color}
                  strokeWidth={activeIdx === idx ? strokeWidth + 5 : strokeWidth}
                  strokeDasharray={`${dashLength} ${circumference - dashLength}`}
                  strokeDashoffset={dashOffset}
                  style={{
                    cursor: 'pointer',
                    transition: 'all 0.25s ease',
                    filter: activeIdx === idx ? `drop-shadow(0 0 6px ${cat.color})` : 'none',
                  }}
                  onMouseEnter={() => setActiveIdx(idx)}
                  onMouseLeave={() => setActiveIdx(null)}
                />
              );
            })}
          </svg>

          {/* Center Text inside Donut */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              pointerEvents: 'none',
              padding: '0 8px',
              textAlign: 'center',
            }}
          >
            <span style={{ fontSize: activeIdx !== null ? '26px' : '22px', fontWeight: 900, color: activeIdx !== null ? CATEGORIES[activeIdx].color : '#ffffff', transition: 'all 0.2s ease', letterSpacing: '-0.02em' }}>
              {activeIdx !== null ? `${CATEGORIES[activeIdx].share}%` : '324'}
            </span>
            <span style={{ fontSize: '11px', color: activeIdx !== null ? '#ffffff' : '#94a3b8', fontWeight: 700, lineHeight: 1.2, marginTop: '2px', maxWidth: '90px' }}>
              {activeIdx !== null ? CATEGORIES[activeIdx].name.split('&')[0].trim() : 'Total Orders'}
            </span>
            <span style={{ fontSize: '9.5px', color: '#64748b', fontWeight: 600, marginTop: '2px' }}>
              {activeIdx !== null ? `${CATEGORIES[activeIdx].count} RFQs` : 'Active Mix'}
            </span>
          </div>
        </div>

        {/* Legend — dot + name left, RFQ count + % badge right, no collision */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1, minWidth: 0 }}>
          {CATEGORIES.map((cat, idx) => (
            <div
              key={cat.name}
              onMouseEnter={() => setActiveIdx(idx)}
              onMouseLeave={() => setActiveIdx(null)}
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr auto',
                alignItems: 'center',
                columnGap: '12px',
                padding: '9px 13px',
                borderRadius: '10px',
                background: activeIdx === idx ? 'rgba(255, 255, 255, 0.05)' : '#0d1316',
                border: activeIdx === idx ? `1px solid ${cat.color}66` : '1px solid rgba(255, 255, 255, 0.05)',
                boxShadow: activeIdx === idx ? `0 4px 16px ${cat.color}22` : 'none',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
            >
              {/* Left: dot + name */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                <span
                  style={{
                    width: '9px',
                    height: '9px',
                    borderRadius: '50%',
                    background: cat.color,
                    boxShadow: `0 0 8px ${cat.color}`,
                    flexShrink: 0,
                  }}
                />
                <span
                  style={{
                    fontSize: '12.5px',
                    fontWeight: 700,
                    color: activeIdx === idx ? '#ffffff' : '#e2e8f0',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {cat.name}
                </span>
              </div>

              {/* Right: RFQ count + % badge — always fixed width, never wraps */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 600, whiteSpace: 'nowrap' }}>
                  {cat.count} RFQs
                </span>
                <span
                  style={{
                    fontSize: '12px',
                    fontWeight: 900,
                    color: cat.color,
                    background: `${cat.color}18`,
                    border: `1px solid ${cat.color}35`,
                    padding: '2px 10px',
                    borderRadius: '6px',
                    minWidth: '48px',
                    textAlign: 'center',
                    whiteSpace: 'nowrap',
                    display: 'inline-block',
                  }}
                >
                  {cat.share}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* 3. Conversion Funnel Chart */
export function B2BConversionFunnel() {
  return (
    <div
      style={{
        background: '#11171a',
        borderRadius: '14px',
        border: '1px solid rgba(255, 255, 255, 0.07)',
        padding: '24px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.36)',
      }}
    >
      <div style={{ marginBottom: '16px' }}>
        <div style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', color: '#00e599', letterSpacing: '0.08em' }}>
          BUYER PIPELINE CONVERSION
        </div>
        <h3 style={{ margin: '4px 0 0', fontSize: '16px', fontWeight: 800, color: '#ffffff' }}>
          Inquiry-to-Production Conversion Funnel
        </h3>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {FUNNEL_STAGES.map((s, idx) => (
          <div key={idx}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', marginBottom: '6px' }}>
              <span style={{ fontWeight: 600, color: '#cbd5e1' }}>{s.stage}</span>
              <span style={{ color: '#00e599', fontWeight: 800 }}>
                {s.count} orders <span style={{ color: '#94a3b8', fontWeight: 600 }}>({s.pct}%)</span>
              </span>
            </div>
            <div style={{ height: '8px', background: 'rgba(255, 255, 255, 0.06)', borderRadius: '9999px', overflow: 'hidden' }}>
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: `${s.pct}%` }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.85, delay: idx * 0.1, ease: "easeOut" as const }}
                style={{
                  height: '100%',
                  background: s.color,
                  borderRadius: '9999px',
                  boxShadow: `0 0 8px ${s.color}66`,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* 4. Factory Floor Live Production Capacity */
export function FactoryCapacityGauges() {
  return (
    <div
      style={{
        background: '#11171a',
        borderRadius: '14px',
        border: '1px solid rgba(255, 255, 255, 0.07)',
        padding: '24px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.36)',
      }}
    >
      <div style={{ marginBottom: '16px' }}>
        <div style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', color: '#00e599', letterSpacing: '0.08em' }}>
          SIALKOT SHOP FLOOR
        </div>
        <h3 style={{ margin: '4px 0 0', fontSize: '16px', fontWeight: 800, color: '#ffffff' }}>
          Live Departmental Machine Utilization
        </h3>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px' }}>
        {SHOP_FLOOR_METRICS.map((m, idx) => (
          <div
            key={idx}
            style={{
              padding: '16px',
              borderRadius: '10px',
              border: '1px solid rgba(255, 255, 255, 0.06)',
              background: '#0d1316',
              transition: 'border-color 0.2s ease, transform 0.2s ease',
            }}
          >
            <div style={{ fontSize: '11.5px', fontWeight: 600, color: '#94a3b8' }}>{m.name}</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', margin: '8px 0 6px' }}>
              <span style={{ fontSize: '24px', fontWeight: 900, color: '#ffffff' }}>{m.pct}%</span>
              <span style={{ fontSize: '10.5px', color: '#00e599', fontWeight: 700 }}>Optimal</span>
            </div>
            <div style={{ height: '6px', background: 'rgba(255, 255, 255, 0.06)', borderRadius: '999px', overflow: 'hidden' }}>
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: `${m.pct}%` }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.85, delay: idx * 0.12, ease: "easeOut" as const }}
                style={{
                  height: '100%',
                  background: m.color,
                  borderRadius: '999px',
                  boxShadow: `0 0 6px ${m.color}88`,
                }}
              />
            </div>
            <div style={{ fontSize: '11.5px', color: '#cbd5e1', marginTop: '6px' }}>
              Target: {m.target}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==========================================================================
   5. REAL-TIME WEB TRAFFIC & B2B VISITOR MONITOR (Instagram SaaS Style)
   ========================================================================== */

const TRAFFIC_TIMEFRAMES = {
  'today': {
    label: 'Today (Hourly)',
    totalVisits: '428',
    uniqueBuyers: '64',
    avgDuration: '3m 48s',
    bounceRate: '28.4%',
    growth: '+28.4%',
    points: [
      { t: '00:00', val: 24 }, { t: '04:00', val: 38 }, { t: '08:00', val: 86 },
      { t: '12:00', val: 124 }, { t: '16:00', val: 96 }, { t: '20:00', val: 60 }
    ]
  },
  '7d': {
    label: 'Last 7 Days',
    totalVisits: '2,840',
    uniqueBuyers: '412',
    avgDuration: '3m 52s',
    bounceRate: '26.8%',
    growth: '+18.2%',
    points: [
      { t: 'Mon', val: 340 }, { t: 'Tue', val: 410 }, { t: 'Wed', val: 480 },
      { t: 'Thu', val: 450 }, { t: 'Fri', val: 520 }, { t: 'Sat', val: 320 },
      { t: 'Sun', val: 320 }
    ]
  },
  '30d': {
    label: 'Last 30 Days',
    totalVisits: '11,850',
    uniqueBuyers: '1,640',
    avgDuration: '4m 10s',
    bounceRate: '24.2%',
    growth: '+31.4%',
    points: [
      { t: 'Week 1', val: 2600 }, { t: 'Week 2', val: 2950 },
      { t: 'Week 3', val: 3100 }, { t: 'Week 4', val: 3200 }
    ]
  },
  '90d': {
    label: 'Quarterly (90D)',
    totalVisits: '34,200',
    uniqueBuyers: '4,890',
    avgDuration: '4m 05s',
    bounceRate: '23.5%',
    growth: '+42.0%',
    points: [
      { t: 'Month 1', val: 9800 }, { t: 'Month 2', val: 11400 },
      { t: 'Month 3', val: 13000 }
    ]
  }
};

const LIVE_ACTIVE_PAGES: Array<{ path: string; label: string; count: number; flag: string }> = [
  { path: '/hoodies-manufacturer', label: 'Heavyweight Hoodies & Fleece', count: 3, flag: '🇺🇸' },
  { path: '/sportswear-manufacturer', label: 'Custom Teamwear Kits', count: 2, flag: '🇬🇧' },
  { path: '/product-catalog', label: 'B2B Catalog & Linesheet', count: 4, flag: '🇩🇪' },
  { path: '/boxing-gear-manufacturer', label: 'Boxing Sparring Gloves', count: 1, flag: '🇦🇺' }
];

export function LiveWebTrafficMonitorChart() {
  const [timeframe, setTimeframe] = useState<'today' | '7d' | '30d' | '90d'>('7d');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [liveActiveBuyers, setLiveActiveBuyers] = useState<number>(14);

  // Live fluctuating buyer count simulation (real-time pulse)
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveActiveBuyers((prev) => {
        const delta = Math.random() > 0.45 ? 1 : -1;
        const next = prev + delta;
        return next < 11 ? 12 : next > 18 ? 16 : next;
      });
    }, 3800);
    return () => clearInterval(interval);
  }, []);

  const current = TRAFFIC_TIMEFRAMES[timeframe];
  const data = current.points;
  const rawMax = Math.max(...data.map(d => d.val));
  const maxVal = rawMax > 0 ? rawMax * 1.15 : 100;
  const height = 180;
  const width = 640;
  const paddingX = 40;
  const chartWidth = width - paddingX * 2;

  const points = data.map((d, i) => {
    const x = Number((paddingX + (i / (data.length - 1)) * chartWidth).toFixed(2));
    const y = Number((height - (d.val / maxVal) * (height - 35) - 15).toFixed(2));
    return { x, y, val: d.val, t: d.t };
  });

  const pathD = points.reduce((acc, p, i) => {
    return i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`;
  }, '');

  const areaD = `${pathD} L ${points[points.length - 1].x} ${height} L ${points[0].x} ${height} Z`;

  return (
    <div
      style={{
        background: '#0d1317',
        borderRadius: '14px',
        border: '1px solid rgba(0, 229, 153, 0.18)',
        padding: '24px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.45)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Glow Aura Top Corner */}
      <div
        style={{
          position: 'absolute',
          top: '-60px',
          right: '-40px',
          width: '200px',
          height: '200px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(0, 229, 153, 0.12) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />

      {/* Header with Live Pulse Ticker */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', color: '#00e599', letterSpacing: '0.09em' }}>
              REAL-TIME WEB TRAFFIC &amp; BUYER FLOW
            </span>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '11px',
                background: 'rgba(0, 229, 153, 0.14)',
                color: '#00e599',
                padding: '3px 10px',
                borderRadius: '999px',
                fontWeight: 800,
                border: '1px solid rgba(0, 229, 153, 0.35)',
                boxShadow: '0 0 16px rgba(0, 229, 153, 0.2)',
              }}
            >
              <motion.span
                animate={{ scale: [1, 1.45, 1], opacity: [1, 0.5, 1] }}
                transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
                style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#00e599', boxShadow: '0 0 8px #00e599', display: 'inline-block' }}
              />
              {liveActiveBuyers} BUYERS ACTIVE NOW
            </span>
          </div>
          <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 900, color: '#ffffff' }}>
            International Traffic &amp; Page Engagements
          </h3>
        </div>

        {/* Timeframe Selector Pills */}
        <div style={{ display: 'flex', background: '#070a0c', borderRadius: '9999px', padding: '3px', border: '1px solid rgba(255,255,255,0.08)' }}>
          {(['today', '7d', '30d', '90d'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTimeframe(t)}
              style={{
                background: timeframe === t ? '#00e599' : 'transparent',
                color: timeframe === t ? '#0b0f19' : '#94a3b8',
                border: 'none',
                padding: '5px 13px',
                borderRadius: '9999px',
                fontSize: '11px',
                fontWeight: 800,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              {t.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Mini Stat Summary Strip */}
      <motion.div
        key={timeframe}
        initial={{ opacity: 0.6, y: 3 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '16px' }}
      >
        <div style={{ background: 'rgba(255,255,255,0.02)', padding: '7px 10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ fontSize: '9.5px', color: '#94a3b8', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Total Sessions</div>
          <div style={{ fontSize: '15px', fontWeight: 900, color: '#ffffff', marginTop: '1px', lineHeight: 1.2 }}>{current.totalVisits}</div>
          <span style={{ fontSize: '9px', color: '#00e599', fontWeight: 700 }}>{current.growth}</span>
        </div>
        <div style={{ background: 'rgba(255,255,255,0.02)', padding: '7px 10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ fontSize: '9.5px', color: '#94a3b8', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Unique Leads</div>
          <div style={{ fontSize: '15px', fontWeight: 900, color: '#38bdf8', marginTop: '1px', lineHeight: 1.2 }}>{current.uniqueBuyers}</div>
          <span style={{ fontSize: '9px', color: '#38bdf8', fontWeight: 600 }}>+14.6% vs yest.</span>
        </div>
        <div style={{ background: 'rgba(255,255,255,0.02)', padding: '7px 10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ fontSize: '9.5px', color: '#94a3b8', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Avg. Session</div>
          <div style={{ fontSize: '15px', fontWeight: 900, color: '#fbbf24', marginTop: '1px', lineHeight: 1.2 }}>{current.avgDuration}</div>
          <span style={{ fontSize: '9px', color: '#cbd5e1' }}>Top 5% Engage</span>
        </div>
        <div style={{ background: 'rgba(255,255,255,0.02)', padding: '7px 10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ fontSize: '9.5px', color: '#94a3b8', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Bounce Rate</div>
          <div style={{ fontSize: '15px', fontWeight: 900, color: '#2dd4bf', marginTop: '1px', lineHeight: 1.2 }}>{current.bounceRate}</div>
          <span style={{ fontSize: '9px', color: '#2dd4bf', fontWeight: 600 }}>Low Exit/RFQ</span>
        </div>
      </motion.div>

      {/* Interactive SVG Smooth Area Chart */}
      <div style={{ position: 'relative', width: '100%', overflow: 'visible' }}>
        <svg
          viewBox={`0 0 ${width} ${height + 25}`}
          style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}
        >
          <defs>
            <linearGradient id="trafficGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#00e599" stopOpacity="0.45" />
              <stop offset="60%" stopColor="#00e599" stopOpacity="0.10" />
              <stop offset="100%" stopColor="#00e599" stopOpacity="0.00" />
            </linearGradient>
            <linearGradient id="trafficStroke" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="50%" stopColor="#00e599" />
              <stop offset="100%" stopColor="#a3e635" />
            </linearGradient>
            <linearGradient id="radarScanGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#00e599" stopOpacity="0.0" />
              <stop offset="30%" stopColor="#00e599" stopOpacity="0.85" />
              <stop offset="70%" stopColor="#38bdf8" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#00e599" stopOpacity="0.0" />
            </linearGradient>
            <filter id="glowScan">
              <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor="#00e599" floodOpacity="0.8" />
            </filter>
          </defs>

          {/* Horizontal guide grids */}
          {[0.25, 0.5, 0.75].map((pct, i) => (
            <line
              key={i}
              x1={paddingX}
              y1={height * pct}
              x2={width - paddingX}
              y2={height * pct}
              stroke="rgba(255, 255, 255, 0.05)"
              strokeDasharray="4 4"
            />
          ))}

          {/* Real-Time Laser Scanning Beam Line */}
          <motion.line
            y1={10}
            y2={height}
            stroke="url(#radarScanGradient)"
            strokeWidth="2.5"
            filter="url(#glowScan)"
            animate={{ x: [paddingX, width - paddingX, paddingX] }}
            transition={{ repeat: Infinity, duration: 7, ease: "linear" }}
          />

          {/* Area Fill */}
          <path d={areaD} fill="url(#trafficGradient)" />

          {/* Line Stroke with Animated Draw-In */}
          <motion.path
            key={timeframe}
            d={pathD}
            fill="none"
            stroke="url(#trafficStroke)"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1, ease: "easeOut" }}
          />

          {/* Real-time Pulsing Radar Ping on the latest data node */}
          {points.length > 0 && (
            <g>
              <circle
                cx={points[points.length - 1].x}
                cy={points[points.length - 1].y}
                r={5.5}
                fill="#00e599"
                stroke="#090d0f"
                strokeWidth={2}
              />
              <motion.circle
                cx={points[points.length - 1].x}
                cy={points[points.length - 1].y}
                fill="transparent"
                stroke="#00e599"
                strokeWidth={2}
                initial={{ r: 5, opacity: 1 }}
                animate={{ r: [5, 20, 5], opacity: [1, 0, 1] }}
                transition={{ repeat: Infinity, duration: 2.2, ease: "easeOut" }}
              />
            </g>
          )}

          {/* Interactive Data Points & Hover Lines */}
          {points.map((p, i) => {
            const isHovered = hoveredIndex === i;
            return (
              <g
                key={i}
                onMouseEnter={() => setHoveredIndex(i)}
                onMouseLeave={() => setHoveredIndex(null)}
                style={{ cursor: 'pointer' }}
              >
                {isHovered && (
                  <line
                    x1={p.x}
                    y1={10}
                    x2={p.x}
                    y2={height}
                    stroke="rgba(0, 229, 153, 0.45)"
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                  />
                )}
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isHovered ? 7 : 4.5}
                  fill={isHovered ? '#ffffff' : '#00e599'}
                  stroke="#0b0f19"
                  strokeWidth="2.5"
                  style={{ transition: 'all 0.15s ease' }}
                />
                {/* X Axis Time Label */}
                <text
                  x={p.x}
                  y={height + 18}
                  textAnchor="middle"
                  fontSize="11"
                  fill={isHovered ? '#00e599' : '#64748b'}
                  fontWeight={isHovered ? '800' : '600'}
                >
                  {p.t}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Hover Tooltip Overlay */}
        {hoveredIndex !== null && points[hoveredIndex] && (
          <div
            style={{
              position: 'absolute',
              left: `${(points[hoveredIndex].x / width) * 100}%`,
              top: `${Math.max(10, points[hoveredIndex].y - 42)}px`,
              transform: 'translateX(-50%)',
              background: '#040709',
              border: '1px solid #00e599',
              borderRadius: '6px',
              padding: '4px 8px',
              fontSize: '11px',
              fontWeight: 800,
              color: '#ffffff',
              boxShadow: '0 4px 16px rgba(0, 229, 153, 0.4)',
              pointerEvents: 'none',
              whiteSpace: 'nowrap',
              zIndex: 10,
            }}
          >
            {points[hoveredIndex].t}: {points[hoveredIndex].val.toLocaleString()} visitors
          </div>
        )}
      </div>

      {/* Active Browsing Locations Box */}
      <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid rgba(255, 255, 255, 0.06)' }}>
        <div style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', color: '#94a3b8', letterSpacing: '0.06em', marginBottom: '10px' }}>
          Live High-Intent Page Traffic:
        </div>
        {LIVE_ACTIVE_PAGES.length === 0 ? (
          <div style={{ padding: '16px', textAlign: 'center', background: 'rgba(255, 255, 255, 0.02)', borderRadius: '6px', border: '1px solid rgba(255, 255, 255, 0.04)', fontSize: '12px', color: '#94a3b8' }}>
            Live traffic tracker standby &bull; Real-time buyer sessions across US, UK, EU, Australia &amp; Canada will appear as visitors arrive.
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '8px' }}>
            {LIVE_ACTIVE_PAGES.map((page, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  background: 'rgba(255, 255, 255, 0.02)',
                  padding: '8px 12px',
                  borderRadius: '6px',
                  border: '1px solid rgba(255, 255, 255, 0.04)',
                  fontSize: '12px',
                }}
              >
                <span style={{ color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: '6px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  <span>{page.flag}</span> {page.label}
                </span>
                <span style={{ color: '#00e599', fontWeight: 800, fontSize: '11px', background: 'rgba(0, 229, 153, 0.1)', padding: '2px 6px', borderRadius: '4px' }}>
                  {page.count} active
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* 6. TRAFFIC ACQUISITION & REFERRAL SOURCES */
const ACQUISITION_CHANNELS = [
  { name: 'Google Organic Search (B2B SEO)', share: 46, visits: '5,451', color: '#00e599', icon: '🔍', desc: 'Ranked for "custom hoodie manufacturer", "sports apparel sialkot"' },
  { name: 'Direct WhatsApp & RFQ Clicks', share: 28, visits: '3,318', color: '#38bdf8', icon: '💬', desc: 'Direct buyer tech packs & WhatsApp consultations' },
  { name: 'Instagram & Sialkot Reels', share: 16, visits: '1,896', color: '#fbbf24', icon: '📸', desc: 'Behind-the-scenes factory craftsmanship & embroidery reels' },
  { name: 'LinkedIn B2B Sourcing Network', share: 10, visits: '1,185', color: '#a855f7', icon: '💼', desc: 'Brand procurement managers & sourcing directors' },
];

export function TrafficAcquisitionChannels() {
  return (
    <div
      style={{
        background: '#11171a',
        borderRadius: '14px',
        border: '1px solid rgba(255, 255, 255, 0.07)',
        padding: '24px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.36)',
      }}
    >
      <div style={{ marginBottom: '18px' }}>
        <div style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', color: '#38bdf8', letterSpacing: '0.08em' }}>
          ACQUISITION CHANNELS
        </div>
        <h3 style={{ margin: '4px 0 0', fontSize: '16px', fontWeight: 800, color: '#ffffff' }}>
          Where International Buyers Discover Us
        </h3>
      </div>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          maxHeight: '360px',
          overflowY: 'auto',
          paddingRight: '4px',
          scrollbarWidth: 'thin',
          scrollbarColor: 'rgba(255,255,255,0.12) transparent',
        }}
      >
        {ACQUISITION_CHANNELS.map((ch, idx) => (
          <div
            key={idx}
            style={{
              background: '#0d1316',
              border: '1px solid rgba(255, 255, 255, 0.05)',
              borderRadius: '10px',
              padding: '10px 13px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <span style={{ fontWeight: 700, fontSize: '13px', color: '#ffffff', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>{ch.icon}</span> {ch.name}
              </span>
              <span style={{ color: ch.color, fontWeight: 900, fontSize: '13px' }}>
                {ch.share}% <span style={{ color: '#94a3b8', fontSize: '11px', fontWeight: 600 }}>({ch.visits} sessions)</span>
              </span>
            </div>
            <div style={{ height: '6px', background: 'rgba(255, 255, 255, 0.06)', borderRadius: '999px', overflow: 'hidden', margin: '8px 0 6px' }}>
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: `${ch.share}%` }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.85, delay: idx * 0.1, ease: "easeOut" as const }}
                style={{
                  height: '100%',
                  background: ch.color,
                  borderRadius: '999px',
                  boxShadow: `0 0 8px ${ch.color}66`,
                }}
              />
            </div>
            <div style={{ fontSize: '11px', color: '#64748b' }}>
              {ch.desc}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
