"use client";

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  LiveWebTrafficMonitorChart,
  TrafficAcquisitionChannels,
} from '../../components/AdminCharts';
import AdminVisitorIntelligence from '../../components/AdminVisitorIntelligence';

export default function LiveTrafficPage() {
  return (
    <div style={{ paddingBottom: '40px' }}>
      {/* Title & Live Status Bar */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" as const }}
        style={{
          marginBottom: '24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '14px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 800,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: '#00e599',
              }}
            >
              REAL-TIME RADAR &bull; VISITOR INTELLIGENCE
            </span>
            <span
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                background: '#00e599',
                boxShadow: '0 0 8px #00e599',
              }}
            />
          </div>
          <h1 style={{ fontSize: '22px', fontWeight: 800, margin: 0, color: '#ffffff', letterSpacing: '-0.02em' }}>
            Live Web Traffic &amp; Buyer Flow
          </h1>
          <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '13px' }}>
            Monitor real-time buyer sessions, drop-offs, catalog PDF downloads and traffic acquisition sources.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <Link
            href="/admin/analytics"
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
            📊 Export Analytics
          </Link>
          <Link
            href="/admin/inquiries"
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
            ✉️ Inquiries &amp; RFQs
          </Link>
        </div>
      </motion.div>

      {/* Row 1: Real-Time Live Web Traffic Laser Radar + Acquisition Sources */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" as const }}
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))',
          gap: '20px',
          marginBottom: '24px',
        }}
      >
        <LiveWebTrafficMonitorChart />
        <TrafficAcquisitionChannels />
      </motion.div>

      {/* Row 2: Real-Time Visitor Journey & Drop-Off Intelligence */}
      <AdminVisitorIntelligence />
    </div>
  );
}
