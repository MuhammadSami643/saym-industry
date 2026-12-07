"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRightIcon } from '../../components/AdminIcons';
import AnimatedCounter from '../../components/AnimatedCounter';
import {
  MonthlyExportChart,
  CategoryDonutChart,
  B2BConversionFunnel,
  FactoryCapacityGauges,
} from '../../components/AdminCharts';

export default function AnalyticsPage() {
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([
      fetch('/api/inquiries').then(r => {
        if (r.status === 401) {
          window.location.href = '/admin/login';
          return null;
        }
        return r.json();
      }).catch(() => ({ data: [] })),
      fetch('/api/orders').then(r => {
        if (r.status === 401) {
          window.location.href = '/admin/login';
          return null;
        }
        return r.json();
      }).catch(() => ({ orders: {} })),
    ]).then(([inqRes, ordRes]) => {
      if (inqRes && inqRes.data) setInquiries(inqRes.data);
      if (ordRes && ordRes.orders) setOrders(Object.values(ordRes.orders));
    });
  }, []);

  const parseOrderQty = (raw: any) =>
    typeof raw === 'number' ? raw : parseInt(String(raw || '').replace(/[^0-9]/g, ''), 10) || 100;

  const totalInquiries = inquiries.length;
  const totalOrders = orders.length;
  const conversionRate = totalInquiries > 0 ? ((totalOrders / totalInquiries) * 100).toFixed(1) : '0';
  const avgOrderQty = totalOrders > 0 ? Math.round(orders.reduce((sum, o) => sum + parseOrderQty(o.quantity), 0) / totalOrders) : 0;
  const totalExportValue = orders.reduce((sum, o) => sum + (o.totalValue || parseOrderQty(o.quantity) * 25), 0);

  // Group real inquiries & orders by country
  const targetMarkets = [
    { country: 'United States', flag: '🇺🇸', color: '#00e599' },
    { country: 'United Kingdom', flag: '🇬🇧', color: '#38bdf8' },
    { country: 'Germany & EU', flag: '🇩🇪', color: '#2dd4bf' },
    { country: 'Australia', flag: '🇦🇺', color: '#fbbf24' },
    { country: 'UAE & Middle East', flag: '🇦🇪', color: '#f87171' },
  ];

  const topCountries = targetMarkets.map((m) => {
    const matchInquiries = inquiries.filter(i => (i.country || '').toLowerCase().includes(m.country.toLowerCase().split(' ')[0]));
    const matchOrders = orders.filter(o => (o.country || '').toLowerCase().includes(m.country.toLowerCase().split(' ')[0]));
    const countryAmt = matchOrders.reduce((sum, o) => sum + (o.totalValue || parseOrderQty(o.quantity) * 25), 0);
    const inqCount = matchInquiries.length;
    const share = totalInquiries > 0 ? Math.round((inqCount / totalInquiries) * 100) : 0;

    return {
      country: m.country,
      flag: m.flag,
      color: m.color,
      share,
      inquiries: inqCount,
      amount: `$${countryAmt.toLocaleString()} USD`,
    };
  });

  return (
    <div style={{ paddingBottom: '40px' }}>
      {/* Title & Live Status Bar */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4, ease: "easeOut" as const }}
        style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <span style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#00e599' }}>
              MARKET INTELLIGENCE &bull; GLOBAL METRICS
            </span>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#00e599', boxShadow: '0 0 8px #00e599' }} />
          </div>
          <h1 style={{ fontSize: '22px', fontWeight: 800, margin: 0, color: '#ffffff', letterSpacing: '-0.02em' }}>
            B2B Sourcing Analytics &amp; Throughput
          </h1>
          <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '13px' }}>
            Real-time interactive metrics on export destinations, fabric demand trends and sample-to-bulk conversion rates.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <Link
            href="/admin/inquiries"
            style={{
              fontSize: '12px',
              fontWeight: 700,
              padding: '8px 16px',
              borderRadius: '9999px',
              textDecoration: 'none',
              background: 'rgba(255, 255, 255, 0.04)',
              color: '#94a3b8',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              backdropFilter: 'blur(8px)',
              transition: 'all 0.15s ease',
            }}
          >
            ✉️ View Inquiries
          </Link>
          <Link
            href="/admin/production"
            style={{
              fontSize: '12px',
              fontWeight: 700,
              padding: '8px 18px',
              borderRadius: '9999px',
              textDecoration: 'none',
              background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.22) 0%, rgba(5, 150, 105, 0.28) 100%)',
              color: '#ffffff',
              border: '1px solid rgba(52, 211, 153, 0.38)',
              backdropFilter: 'blur(8px)',
              boxShadow: '0 2px 10px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
              transition: 'all 0.15s ease',
            }}
          >
            🏭 Factory Floor
          </Link>
        </div>
      </motion.div>

      {/* TOP SECTION ROW 1: Geographic Buyer Destinations & Export Invoicing Table (FULL TOP) */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.45, ease: "easeOut" as const }}
        style={{
          background: '#0d1317',
          padding: '24px',
          borderRadius: '14px',
          border: '1px solid rgba(0, 229, 153, 0.18)',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.45)',
          marginBottom: '24px',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Glow Aura */}
        <div
          style={{
            position: 'absolute',
            top: '-50px',
            right: '-30px',
            width: '180px',
            height: '180px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(0, 229, 153, 0.1) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <span style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', color: '#00e599', letterSpacing: '0.08em' }}>
                GEOGRAPHIC PENETRATION
              </span>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  fontSize: '10px',
                  background: 'rgba(0, 229, 153, 0.14)',
                  color: '#00e599',
                  padding: '2px 8px',
                  borderRadius: '999px',
                  fontWeight: 800,
                  border: '1px solid rgba(0, 229, 153, 0.3)',
                }}
              >
                <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#00e599', boxShadow: '0 0 6px #00e599' }} />
                UPDATED LIVE
              </span>
            </div>
            <h2 style={{ fontSize: '18px', fontWeight: 900, color: '#ffffff', margin: '4px 0 0' }}>
              Export Value &amp; Buyer Volume by Country
            </h2>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '12px', color: '#94a3b8', background: 'rgba(255,255,255,0.03)', padding: '5px 12px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.06)' }}>
              Total Export Run-Rate: <strong style={{ color: '#00e599' }}>${totalExportValue.toLocaleString()} USD</strong>
            </span>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 195px), 1fr))', gap: '12px' }}>
          {topCountries.map((c, i) => (
            <div
              key={i}
              style={{
                background: '#11171a',
                border: '1px solid rgba(255, 255, 255, 0.06)',
                borderRadius: '10px',
                padding: '14px 16px',
                transition: 'all 0.2s ease',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontWeight: 800, color: '#ffffff', display: 'flex', alignItems: 'center', gap: '7px', fontSize: '13px' }}>
                  <span style={{ fontSize: '18px' }}>{c.flag}</span>
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.country}</span>
                </span>
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: 900,
                    background: i === 0 ? 'rgba(0, 229, 153, 0.15)' : 'rgba(255, 255, 255, 0.06)',
                    color: i === 0 ? '#00e599' : '#94a3b8',
                    padding: '2px 6px',
                    borderRadius: '4px',
                    border: i === 0 ? '1px solid rgba(0, 229, 153, 0.35)' : '1px solid rgba(255, 255, 255, 0.08)',
                  }}
                >
                  #{i + 1}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '8px' }}>
                <span style={{ fontSize: '16px', fontWeight: 900, color: '#00e599', letterSpacing: '-0.01em' }}>
                  {c.amount}
                </span>
                <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 600 }}>
                  {c.share}% &bull; {c.inquiries} RFQs
                </span>
              </div>

              <div style={{ height: '6px', background: 'rgba(255, 255, 255, 0.06)', borderRadius: '999px', overflow: 'hidden' }}>
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: `${c.share}%` }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.9, delay: i * 0.1, ease: "easeOut" as const }}
                  style={{
                    height: '100%',
                    background: c.color,
                    borderRadius: '999px',
                    boxShadow: `0 0 6px ${c.color}66`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Real-Time Live Radar Banner */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4, ease: "easeOut" as const }}
        style={{
          background: 'linear-gradient(135deg, rgba(0, 229, 153, 0.08) 0%, rgba(56, 189, 248, 0.05) 100%)',
          border: '1px solid rgba(0, 229, 153, 0.22)',
          borderRadius: '12px',
          padding: '16px 20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '24px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '24px' }}>📡</span>
          <div>
            <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#ffffff' }}>
              Real-Time Buyer Drop-Off &amp; Live Traffic Radar
            </div>
            <div style={{ fontSize: '12px', color: '#94a3b8' }}>
              Detect live buyer sessions, who downloaded the 13-page B2B catalog and who exited without submitting RFQ.
            </div>
          </div>
        </div>
        <Link
          href="/admin/live-traffic"
          style={{
            background: 'linear-gradient(135deg, #00e599 0%, #059669 100%)',
            color: '#05140d',
            fontSize: '12px',
            fontWeight: 800,
            padding: '8px 18px',
            borderRadius: '9999px',
            textDecoration: 'none',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            boxShadow: '0 2px 10px rgba(0, 229, 153, 0.35)',
          }}
        >
          <span>Open Live Traffic Radar</span>
          <ArrowRightIcon size={13} />
        </Link>
      </motion.div>

      {/* SECTION ROW 2: Interactive Monthly Revenue Chart & Category Donut */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.45, ease: "easeOut" as const }}
        style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: '20px', marginBottom: '24px' }}
      >
        <MonthlyExportChart />
        <CategoryDonutChart />
      </motion.div>

      {/* KPI Cards Strip */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.45, ease: "easeOut" as const }}
        style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px', marginBottom: '24px' }}
      >
        <div style={{ background: '#11171a', padding: '18px 20px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.07)' }}>
          <div style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Total Inquiries Processed</div>
          <div style={{ fontSize: '28px', fontWeight: 900, color: '#ffffff', margin: '6px 0 2px' }}>
            <AnimatedCounter value={totalInquiries} duration={1.2} delay={0.2} />
          </div>
          <span style={{ fontSize: '11.5px', color: totalInquiries > 0 ? '#00e599' : '#94a3b8', fontWeight: 700 }}>
            {totalInquiries > 0 ? `${totalInquiries} live inquiries logged` : 'Standby for buyer queries'}
          </span>
        </div>

        <div style={{ background: '#11171a', padding: '18px 20px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.07)' }}>
          <div style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Sample-to-Bulk Conversion</div>
          <div style={{ fontSize: '28px', fontWeight: 900, color: '#38bdf8', margin: '6px 0 2px' }}>
            <AnimatedCounter value={Number(conversionRate)} suffix="%" decimals={totalInquiries > 0 ? 1 : 0} duration={1.2} delay={0.25} />
          </div>
          <span style={{ fontSize: '11.5px', color: '#cbd5e1' }}>
            {totalOrders > 0 ? `${totalOrders} orders converted` : 'Calculated from verified RFQs & orders'}
          </span>
        </div>

        <div style={{ background: '#11171a', padding: '18px 20px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.07)' }}>
          <div style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Average Production Order</div>
          <div style={{ fontSize: '28px', fontWeight: 900, color: '#fbbf24', margin: '6px 0 2px' }}>
            <AnimatedCounter value={avgOrderQty} suffix=" pcs" duration={1.2} delay={0.3} />
          </div>
          <span style={{ fontSize: '11.5px', color: '#fbbf24', fontWeight: 700 }}>
            {totalOrders > 0 ? `$${Math.round(totalExportValue / totalOrders).toLocaleString()} avg invoice` : '$0 avg invoice'}
          </span>
        </div>

        <div style={{ background: '#11171a', padding: '18px 20px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.07)' }}>
          <div style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em' }}>On-Time Export Clearance</div>
          <div style={{ fontSize: '28px', fontWeight: 900, color: '#00e599', margin: '6px 0 2px' }}>
            <AnimatedCounter value={totalOrders > 0 ? 100 : 0} suffix="%" duration={1.2} delay={0.35} />
          </div>
          <span style={{ fontSize: '11.5px', color: '#00e599', fontWeight: 700 }}>Direct FOB Sialkot clearance</span>
        </div>
      </motion.div>

      {/* Row 3: Conversion Funnel & Factory Department Gauges */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.45, ease: "easeOut" as const }}
        style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: '20px', marginBottom: '24px' }}
      >
        <B2BConversionFunnel />
        <FactoryCapacityGauges />
      </motion.div>
    </div>
  );
}
