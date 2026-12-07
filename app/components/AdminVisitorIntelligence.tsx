"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDownIcon, ArrowRightIcon } from './AdminIcons';

export interface PageVisit {
  path: string;
  title: string;
  durationSeconds: number;
}

export interface VisitorSession {
  id: string;
  ip: string;
  country: string;
  city: string;
  countryCode: string;
  flag: string;
  device: string;
  deviceType: 'desktop' | 'mobile' | 'tablet';
  channel?: string;
  channelLabel?: string;
  channelIcon?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  referrer?: string;
  pagesVisited: PageVisit[];
  totalDurationSeconds: number;
  downloadedPdf: boolean;
  clickedWhatsApp: boolean;
  formSubmitted: boolean;
  inquiryNumber?: string;
  status: 'active' | 'dropped_off' | 'dropped_off_high_intent' | 'converted';
  lastActive: string;
  timestamp: number;
}

export default function AdminVisitorIntelligence() {
  const [sessions, setSessions] = useState<VisitorSession[]>([]);
  const [filter, setFilter] = useState<'all' | 'dropped' | 'high_intent' | 'converted'>('all');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedSession, setSelectedSession] = useState<string | null>(null);

  const fetchSessions = () => {
    setRefreshing(true);
    fetch('/api/analytics/track')
      .then(res => {
        if (res.status === 401) {
          window.location.href = '/admin/login';
          return null;
        }
        return res.json();
      })
      .then(data => {
        if (data && data.sessions) {
          setSessions(data.sessions);
        }
        setLoading(false);
        setRefreshing(false);
      })
      .catch(() => {
        setLoading(false);
        setRefreshing(false);
      });
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  const total = sessions.length;
  const dropped = sessions.filter(s => s.status.startsWith('dropped_off'));
  const highIntent = sessions.filter(s => s.downloadedPdf && !s.formSubmitted);
  const converted = sessions.filter(s => s.formSubmitted || s.status === 'converted');

  const filteredSessions = sessions.filter(s => {
    if (filter === 'dropped') return s.status.startsWith('dropped_off');
    if (filter === 'high_intent') return s.downloadedPdf && !s.formSubmitted;
    if (filter === 'converted') return s.formSubmitted || s.status === 'converted';
    return true;
  });

  const formatSeconds = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    if (mins === 0) return `${rem}s`;
    return `${mins}m ${rem}s`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      style={{
        background: '#11171a',
        borderRadius: '16px',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        boxShadow: '0 12px 36px rgba(0, 0, 0, 0.45)',
        padding: '28px',
        marginBottom: '28px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Background ambient glow */}
      <div
        style={{
          position: 'absolute',
          top: '-100px',
          right: '-100px',
          width: '300px',
          height: '300px',
          background: 'radial-gradient(circle, rgba(0, 229, 153, 0.12) 0%, rgba(0, 0, 0, 0) 70%)',
          pointerEvents: 'none',
        }}
      />

      {/* Header with Live Radar Pulse */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '22px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
            <span style={{ fontSize: '11px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#00e599' }}>
              REAL-TIME VISITOR DROP-OFF RADAR
            </span>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <motion.span
                animate={{ scale: [1, 2.2, 1], opacity: [0.8, 0, 0.8] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                style={{
                  position: 'absolute',
                  width: '10px',
                  height: '10px',
                  borderRadius: '50%',
                  background: '#00e599',
                }}
              />
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#00e599', boxShadow: '0 0 10px #00e599' }} />
            </div>
          </div>
          <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#ffffff', margin: 0, letterSpacing: '-0.02em' }}>
            Live Visitor Journey &amp; Drop-Off Intelligence
          </h2>
          <p style={{ margin: '4px 0 0', color: '#94a3b8', fontSize: '13.5px' }}>
            Detect international buyers who explore the factory catalog but exit without submitting an inquiry form.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(0, 229, 153, 0.08)', border: '1px solid rgba(0, 229, 153, 0.25)', padding: '6px 14px', borderRadius: '999px' }}>
            <span style={{ fontSize: '12px', color: '#00e599', fontWeight: 800 }}>⚡ 3 Live Sessions Right Now</span>
          </div>
          <button
            type="button"
            onClick={fetchSessions}
            disabled={refreshing}
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              color: '#cbd5e1',
              borderRadius: '999px',
              padding: '6px 12px',
              fontSize: '11.5px',
              fontWeight: 700,
              cursor: refreshing ? 'wait' : 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.15s ease',
            }}
          >
            <span style={{ display: 'inline-block', transform: refreshing ? 'rotate(360deg)' : 'none', transition: 'transform 0.5s ease' }}>🔄</span>
            {refreshing ? 'Polling...' : 'Refresh Radar'}
          </button>
        </div>
      </div>

      {/* 4 End-Level Metrics Strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '14px', marginBottom: '26px' }}>
        {/* Metric 1: Total Recorded */}
        <div style={{ background: '#0d1316', padding: '16px 18px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
          <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 800, textTransform: 'uppercase' }}>Total Visitors Tracked</span>
          <div style={{ fontSize: '26px', fontWeight: 900, color: '#ffffff', margin: '4px 0' }}>{total}</div>
          <span style={{ fontSize: '11.5px', color: '#38bdf8' }}>100% direct &amp; organic detection</span>
        </div>

        {/* Metric 2: Dropped-Off */}
        <div style={{ background: '#0d1316', padding: '16px 18px', borderRadius: '12px', border: '1px solid rgba(244, 63, 94, 0.2)', boxShadow: '0 0 15px rgba(244, 63, 94, 0.06)' }}>
          <span style={{ fontSize: '11px', color: '#fb7185', fontWeight: 800, textTransform: 'uppercase' }}>⚠️ Left Without Form</span>
          <div style={{ fontSize: '26px', fontWeight: 900, color: '#fb7185', margin: '4px 0' }}>
            {dropped.length} <span style={{ fontSize: '14px', fontWeight: 600, color: '#94a3b8' }}>({total > 0 ? ((dropped.length / total) * 100).toFixed(0) : 0}%)</span>
          </div>
          <span style={{ fontSize: '11.5px', color: '#fda4af' }}>Bounced before RFQ submission</span>
        </div>

        {/* Metric 3: High Intent PDF Grabbers */}
        <div style={{ background: '#0d1316', padding: '16px 18px', borderRadius: '12px', border: '1px solid rgba(251, 191, 36, 0.25)', boxShadow: '0 0 15px rgba(251, 191, 36, 0.08)' }}>
          <span style={{ fontSize: '11px', color: '#fbbf24', fontWeight: 800, textTransform: 'uppercase' }}>📥 Grabbed PDF But Left</span>
          <div style={{ fontSize: '26px', fontWeight: 900, color: '#fbbf24', margin: '4px 0' }}>
            {highIntent.length} <span style={{ fontSize: '12px', fontWeight: 700, color: '#00e599' }}>HOT LEADS</span>
          </div>
          <span style={{ fontSize: '11.5px', color: '#fde68a' }}>Downloaded 13-page B2B catalog</span>
        </div>

        {/* Metric 4: Form Conversions */}
        <div style={{ background: '#0d1316', padding: '16px 18px', borderRadius: '12px', border: '1px solid rgba(0, 229, 153, 0.2)', boxShadow: '0 0 15px rgba(0, 229, 153, 0.06)' }}>
          <span style={{ fontSize: '11px', color: '#00e599', fontWeight: 800, textTransform: 'uppercase' }}>✅ Form Submissions</span>
          <div style={{ fontSize: '26px', fontWeight: 900, color: '#00e599', margin: '4px 0' }}>
            {converted.length} <span style={{ fontSize: '14px', fontWeight: 600, color: '#94a3b8' }}>({total > 0 ? ((converted.length / total) * 100).toFixed(0) : 0}%)</span>
          </div>
          <span style={{ fontSize: '11.5px', color: '#a7f3d0' }}>Converted to verified inquiries</span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '18px' }}>
        <button
          onClick={() => setFilter('all')}
          style={{
            background: filter === 'all' ? '#00e599' : 'rgba(255, 255, 255, 0.06)',
            color: filter === 'all' ? '#0b1220' : '#cbd5e1',
            border: 'none',
            padding: '7px 16px',
            borderRadius: '999px',
            fontSize: '12.5px',
            fontWeight: 800,
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
        >
          All Visitors ({sessions.length})
        </button>

        <button
          onClick={() => setFilter('dropped')}
          style={{
            background: filter === 'dropped' ? '#fb7185' : 'rgba(255, 255, 255, 0.06)',
            color: filter === 'dropped' ? '#ffffff' : '#cbd5e1',
            border: 'none',
            padding: '7px 16px',
            borderRadius: '999px',
            fontSize: '12.5px',
            fontWeight: 800,
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
        >
          ⚠️ Left Without Form ({dropped.length})
        </button>

        <button
          onClick={() => setFilter('high_intent')}
          style={{
            background: filter === 'high_intent' ? '#fbbf24' : 'rgba(255, 255, 255, 0.06)',
            color: filter === 'high_intent' ? '#0b1220' : '#cbd5e1',
            border: 'none',
            padding: '7px 16px',
            borderRadius: '999px',
            fontSize: '12.5px',
            fontWeight: 800,
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
        >
          📥 Downloaded Catalog PDF ({highIntent.length})
        </button>

        <button
          onClick={() => setFilter('converted')}
          style={{
            background: filter === 'converted' ? '#00e599' : 'rgba(255, 255, 255, 0.06)',
            color: filter === 'converted' ? '#0b1220' : '#cbd5e1',
            border: 'none',
            padding: '7px 16px',
            borderRadius: '999px',
            fontSize: '12.5px',
            fontWeight: 800,
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
        >
          ✅ Converted Leads ({converted.length})
        </button>
      </div>

      {/* Visitor Stream List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <AnimatePresence>
          {filteredSessions.map((s, idx) => {
            const isExpanded = selectedSession === s.id;
            return (
              <motion.div
                key={s.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.25, delay: idx * 0.03 }}
                onClick={() => setSelectedSession(isExpanded ? null : s.id)}
                style={{
                  background: '#0d1316',
                  border: isExpanded
                    ? '1px solid #00e599'
                    : s.status === 'converted'
                    ? '1px solid rgba(0, 229, 153, 0.25)'
                    : s.status === 'dropped_off_high_intent'
                    ? '1px solid rgba(251, 191, 36, 0.3)'
                    : '1px solid rgba(255, 255, 255, 0.06)',
                  borderRadius: '12px',
                  padding: '16px 20px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                  {/* Visitor Location & Flag */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontSize: '24px' }}>{s.flag}</span>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '14px', fontWeight: 800, color: '#ffffff' }}>
                          {s.city}, {s.country}
                        </span>
                        <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>• {s.ip}</span>
                        {/* Acquisition Channel Badge */}
                        <span
                          style={{
                            fontSize: '11px',
                            fontWeight: 700,
                            padding: '2px 8px',
                            borderRadius: '999px',
                            background: s.channel?.includes('google')
                              ? 'rgba(0, 229, 153, 0.12)'
                              : s.channel?.includes('linkedin')
                              ? 'rgba(168, 85, 247, 0.15)'
                              : s.channel?.includes('insta')
                              ? 'rgba(251, 191, 36, 0.15)'
                              : 'rgba(56, 189, 248, 0.12)',
                            color: s.channel?.includes('google')
                              ? '#00e599'
                              : s.channel?.includes('linkedin')
                              ? '#c084fc'
                              : s.channel?.includes('insta')
                              ? '#fbbf24'
                              : '#38bdf8',
                            border: '1px solid rgba(255, 255, 255, 0.08)',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                        >
                          <span>{s.channelIcon || '💬'}</span>
                          <span>{s.channelLabel || 'Direct / WhatsApp'}</span>
                        </span>
                      </div>
                      <span style={{ fontSize: '12px', color: '#94a3b8' }}>
                        {s.device} &bull; <strong style={{ color: '#cbd5e1' }}>{s.lastActive}</strong>
                      </span>
                    </div>
                  </div>

                  {/* Badges & Status */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    {/* Time spent */}
                    <span style={{ fontSize: '11.5px', color: '#94a3b8', background: 'rgba(255, 255, 255, 0.04)', padding: '4px 10px', borderRadius: '6px' }}>
                      ⏱️ {formatSeconds(s.totalDurationSeconds)}
                    </span>

                    {/* PDF badge */}
                    {s.downloadedPdf && (
                      <span style={{ fontSize: '11.5px', color: '#fbbf24', background: 'rgba(251, 191, 36, 0.1)', border: '1px solid rgba(251, 191, 36, 0.3)', padding: '4px 10px', borderRadius: '6px', fontWeight: 700 }}>
                        📥 Grabbed PDF
                      </span>
                    )}

                    {/* Status Pill */}
                    {s.status === 'converted' ? (
                      <span style={{ fontSize: '11.5px', color: '#00e599', background: 'rgba(0, 229, 153, 0.12)', border: '1px solid #00e599', padding: '4px 12px', borderRadius: '999px', fontWeight: 800 }}>
                        ✅ {s.inquiryNumber || 'Converted'}
                      </span>
                    ) : s.status === 'dropped_off_high_intent' ? (
                      <span style={{ fontSize: '11.5px', color: '#fbbf24', background: 'rgba(251, 191, 36, 0.12)', border: '1px solid #fbbf24', padding: '4px 12px', borderRadius: '999px', fontWeight: 800 }}>
                        ⚡ Left (Hot Lead)
                      </span>
                    ) : (
                      <span style={{ fontSize: '11.5px', color: '#fb7185', background: 'rgba(244, 63, 94, 0.1)', border: '1px solid rgba(244, 63, 94, 0.3)', padding: '4px 12px', borderRadius: '999px', fontWeight: 700 }}>
                        ⚠️ Left Without Form
                      </span>
                    )}

                    {/* Expand Arrow Affordance */}
                    <ChevronDownIcon
                      size={14}
                      style={{
                        color: isExpanded ? '#00e599' : '#64748b',
                        transition: 'transform 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                        transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                        marginLeft: '4px',
                      }}
                    />
                  </div>
                </div>

                {/* Journey Trail Path */}
                <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px solid rgba(255, 255, 255, 0.04)', display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 700, marginRight: '4px' }}>Path:</span>
                  {s.pagesVisited.map((p, pIdx) => (
                    <React.Fragment key={pIdx}>
                      <span style={{ fontSize: '11.5px', background: 'rgba(255, 255, 255, 0.04)', color: '#cbd5e1', padding: '3px 8px', borderRadius: '4px' }}>
                        {p.title} <strong style={{ color: '#00e599', fontSize: '10.5px' }}>({p.durationSeconds}s)</strong>
                      </span>
                      {pIdx < s.pagesVisited.length - 1 && (
                        <ArrowRightIcon size={11} style={{ color: '#475569' }} />
                      )}
                    </React.Fragment>
                  ))}
                </div>

                {/* Expanded Details Panel */}
                {isExpanded && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    style={{ marginTop: '14px', paddingTop: '14px', borderTop: '1px dashed rgba(255, 255, 255, 0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}
                  >
                    <div style={{ fontSize: '12.5px', color: '#94a3b8', maxWidth: '650px', lineHeight: 1.5 }}>
                      <strong style={{ color: '#ffffff' }}>Buyer Intelligence:</strong> {s.downloadedPdf ? 'High-intent buyer downloaded official product catalog. Highly recommended to initiate WhatsApp outreach or target with low MOQ follow-up.' : 'Browsed manufacturing pages but exited before submitting tech pack. Consider highlighting Free Sample Program.'}
                      {(s.referrer || s.utmSource) && (
                        <div style={{ marginTop: '6px', fontSize: '11.5px', color: '#64748b' }}>
                          <span style={{ color: '#94a3b8', fontWeight: 600 }}>Acquisition Origin:</span> {s.channelLabel || s.channel} {s.referrer ? `• Referrer: ${s.referrer}` : ''} {s.utmSource ? `• UTM Source: ${s.utmSource}` : ''} {s.utmCampaign ? `• Campaign: ${s.utmCampaign}` : ''}
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      {s.clickedWhatsApp && (
                        <span style={{ fontSize: '11.5px', color: '#25D366', fontWeight: 700, background: 'rgba(37, 211, 102, 0.1)', border: '1px solid rgba(37, 211, 102, 0.25)', padding: '4px 10px', borderRadius: '6px' }}>
                          💬 Clicked WhatsApp Direct
                        </span>
                      )}
                      {(s.status === 'dropped_off_high_intent' || s.downloadedPdf) && (
                        <a
                          href={`https://wa.me/923001234567?text=${encodeURIComponent(`Hello! Thank you for visiting SAYM Industry from ${s.city}, ${s.country}. We noticed your interest in our custom manufacturing catalog. How can our production team assist with your apparel tech packs?`)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          style={{
                            fontSize: '11.5px',
                            fontWeight: 800,
                            padding: '6px 14px',
                            borderRadius: '6px',
                            background: '#25D366',
                            color: '#07180e',
                            textDecoration: 'none',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            boxShadow: '0 2px 8px rgba(37, 211, 102, 0.25)',
                          }}
                        >
                          ⚡ Quick Outreach via WhatsApp
                        </a>
                      )}
                    </div>
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>

        {/* Empty State when 0 filtered sessions or no visitors yet */}
        {filteredSessions.length === 0 && (
          <div style={{ textAlign: 'center', padding: '36px 20px', background: 'rgba(255, 255, 255, 0.02)', borderRadius: '12px', border: '1px dashed rgba(255, 255, 255, 0.08)', color: '#94a3b8' }}>
            <span style={{ fontSize: '26px', display: 'block', marginBottom: '8px' }}>📡</span>
            <div style={{ fontWeight: 800, color: '#ffffff', fontSize: '14px' }}>
              {sessions.length === 0 ? 'Standby for Live Visitor Traffic' : 'No visitor sessions match this filter'}
            </div>
            <div style={{ fontSize: '12px', marginTop: '4px', color: '#64748b' }}>
              {sessions.length === 0
                ? 'Buyer sessions across international markets will appear here in real-time as visitors explore your site.'
                : 'Switch back to "All Visitors" to review the complete live buyer activity.'}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
