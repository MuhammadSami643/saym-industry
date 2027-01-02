"use client";

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AnimatedCounter from '../../components/AnimatedCounter';
import { WhatsAppIcon, PlusIcon, SearchIcon, TrashIcon, EditIcon } from '../../components/AdminIcons';

interface BuyerRecord {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  country: string;
  tier: 'VIP Partner' | 'Wholesale Buyer' | 'Sampling' | 'Prospect';
  rfqCount: number;
  estVolume: string;
  category: string;
  lastContact: string;
  notes: string;
}

export default function BuyerCrmPage() {
  const [buyers, setBuyers] = useState<BuyerRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);
  const [editingBuyer, setEditingBuyer] = useState<BuyerRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BuyerRecord | null>(null);
  const [search, setSearch] = useState('');
  const [filterTier, setFilterTier] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => {
      setToast(prev => (prev?.msg === msg ? null : prev));
    }, 4500);
  };

  useEffect(() => {
    fetch('/api/buyers')
      .then(res => {
        if (res.status === 401) {
          window.location.href = '/admin/login';
          return null;
        }
        return res.json();
      })
      .then(json => {
        if (json && json.success && Array.isArray(json.data)) {
          setBuyers(json.data);
        } else if (json && json.error) {
          showToast(json.error, 'error');
        }
      })
      .catch(err => {
        showToast(err?.message || 'Failed to load buyers from database', 'error');
      })
      .finally(() => setLoading(false));
  }, []);

  const [newBuyer, setNewBuyer] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    country: 'United States',
    tier: 'Wholesale Buyer' as BuyerRecord['tier'],
    category: 'Streetwear & Hoodies',
    notes: ''
  });

  const filtered = buyers.filter(b => {
    const matchSearch =
      b.name.toLowerCase().includes(search.toLowerCase()) ||
      b.company.toLowerCase().includes(search.toLowerCase()) ||
      b.country.toLowerCase().includes(search.toLowerCase()) ||
      b.email.toLowerCase().includes(search.toLowerCase());

    const matchTier = filterTier === 'all' || b.tier === filterTier;
    return matchSearch && matchTier;
  });

  const totalPipelineValue = buyers.reduce((sum, b) => {
    const num = parseInt(String(b.estVolume || '').replace(/[^0-9]/g, ''), 10) || 0;
    return sum + num;
  }, 0);

  const handleAddBuyer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBuyer.name.trim() || !newBuyer.company.trim()) return;
    setSaving(true);

    try {
      const res = await fetch('/api/buyers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newBuyer.name,
          company: newBuyer.company,
          email: newBuyer.email,
          phone: newBuyer.phone,
          country: newBuyer.country,
          tier: newBuyer.tier,
          category: newBuyer.category,
          notes: newBuyer.notes || 'Newly added buyer profile.',
        }),
      });

      if (res.status === 401) {
        window.location.href = '/admin/login';
        return;
      }

      const json = await res.json();
      if (!res.ok || !json.success) {
        showToast(json.error || 'Failed to save buyer profile to Supabase', 'error');
        return;
      }

      if (json.data) {
        setBuyers(prev => [json.data, ...prev]);
      }
      setShowAddModal(false);
      setNewBuyer({
        name: '',
        company: '',
        email: '',
        phone: '',
        country: 'United States',
        tier: 'Wholesale Buyer',
        category: 'Streetwear & Hoodies',
        notes: ''
      });
      showToast('Buyer profile saved to Supabase CRM!');
    } catch (err: any) {
      showToast(err?.message || 'Error saving buyer profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveEditBuyer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBuyer) return;
    setSaving(true);

    try {
      const res = await fetch(`/api/buyers/${editingBuyer.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingBuyer),
      });

      if (res.status === 401) {
        window.location.href = '/admin/login';
        return;
      }

      const json = await res.json();
      if (!res.ok || !json.success) {
        showToast(json.error || 'Failed to update buyer profile', 'error');
        return;
      }

      setBuyers(prev => prev.map(b => (b.id === editingBuyer.id ? (json.data || editingBuyer) : b)));
      setEditingBuyer(null);
      showToast('Buyer profile updated in Supabase!');
    } catch (err: any) {
      showToast(err?.message || 'Error updating buyer profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  const confirmDeleteBuyer = async () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);

    try {
      const res = await fetch(`/api/buyers/${target.id}`, { method: 'DELETE' });
      if (res.status === 401) {
        window.location.href = '/admin/login';
        return;
      }
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        showToast(json.error || 'Failed to delete buyer profile', 'error');
        return;
      }
      setBuyers(prev => prev.filter(b => b.id !== target.id));
      showToast(`"${target.company}" deleted from Buyer CRM.`);
    } catch (err: any) {
      showToast(err?.message || 'Error deleting buyer profile', 'error');
    }
  };

  const getTierClass = (tier: string) => {
    switch (tier) {
      case 'VIP Partner':
        return 'tag-amber';
      case 'Wholesale Buyer':
        return 'tag-mint';
      case 'Sampling':
        return 'tag-cyan';
      default:
        return 'tag-rose';
    }
  };

  return (
    <div style={{ color: '#e2e8f0', fontFamily: 'inherit' }}>
      <style jsx>{`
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
          gap: 5px;
          font-size: 11px;
          font-weight: 700;
          padding: 4px 10px;
          border-radius: 9999px;
          white-space: nowrap;
          letter-spacing: 0.02em;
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
        .table-row-hover {
          transition: all 0.2s ease;
        }
        .table-row-hover:hover {
          background: rgba(0, 229, 153, 0.035);
        }
      `}</style>

      {/* Top Header */}
      <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
            <h1 style={{ fontSize: '26px', fontWeight: 800, margin: 0, color: '#ffffff', letterSpacing: '-0.02em' }}>
              International Buyer CRM &amp; Accounts
            </h1>
            <span className="tag-pill tag-mint">
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#00e599' }}></span>
              GLOBAL ACCOUNTS
            </span>
          </div>
          <p style={{ margin: 0, color: '#94a3b8', fontSize: '13.5px' }}>
            Manage relationships with global streetwear labels, activewear brands, gym chains and wholesale distributors.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          style={{
            background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.22) 0%, rgba(5, 150, 105, 0.28) 100%)',
            color: '#ffffff',
            border: '1px solid rgba(52, 211, 153, 0.38)',
            fontWeight: 700,
            fontSize: '12px',
            padding: '8px 18px',
            borderRadius: '9999px',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '7px',
            backdropFilter: 'blur(8px)',
            boxShadow: '0 2px 10px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
            transition: 'all 0.15s ease',
          }}
        >
          <PlusIcon size={13} style={{ color: '#34d399' }} />
          <span>Add New Buyer Profile</span>
        </button>
      </div>

      {/* Metric Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px', marginBottom: '24px' }}>
        <div className="kpi-mini">
          <span style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#94a3b8' }}>
            TOTAL ACCOUNTS
          </span>
          <div style={{ fontSize: '28px', fontWeight: 800, color: '#ffffff', margin: '4px 0 2px' }}>
            <AnimatedCounter value={buyers.length} duration={1.2} delay={0.2} />
          </div>
          <span style={{ fontSize: '11.5px', color: '#cbd5e1' }}>Worldwide B2B Portfolio</span>
        </div>

        <div className="kpi-mini">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#94a3b8' }}>
              VIP PARTNERS
            </span>
            <span className="tag-pill tag-amber">High Volume</span>
          </div>
          <div style={{ fontSize: '28px', fontWeight: 800, color: '#fbbf24', margin: '4px 0 2px' }}>
            <AnimatedCounter value={buyers.filter(b => b.tier === 'VIP Partner').length} duration={1.2} delay={0.25} />
          </div>
          <span style={{ fontSize: '11.5px', color: '#cbd5e1' }}>Monthly recurring batches</span>
        </div>

        <div className="kpi-mini">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#94a3b8' }}>
              SAMPLING ACCOUNTS
            </span>
            <span className="tag-pill tag-cyan">Proto Phase</span>
          </div>
          <div style={{ fontSize: '28px', fontWeight: 800, color: '#38bdf8', margin: '4px 0 2px' }}>
            <AnimatedCounter value={buyers.filter(b => b.tier === 'Sampling').length} duration={1.2} delay={0.3} />
          </div>
          <span style={{ fontSize: '11.5px', color: '#cbd5e1' }}>Samples in development</span>
        </div>

        <div className="kpi-mini">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#94a3b8' }}>
              PIPELINE VALUE
            </span>
            <span className="tag-pill tag-mint">FOB Value</span>
          </div>
          <div style={{ fontSize: '28px', fontWeight: 800, color: '#00e599', margin: '4px 0 2px' }}>
            <AnimatedCounter value={totalPipelineValue} prefix="$" duration={1.2} delay={0.35} />
          </div>
          <span style={{ fontSize: '11.5px', color: '#cbd5e1' }}>Confirmed export orders</span>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div style={{ background: '#11171a', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '14px', padding: '14px 18px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: '260px' }}>
          <SearchIcon size={14} style={{ color: '#64748b' }} />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by buyer name, company, country, email..."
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
          {['all', 'VIP Partner', 'Wholesale Buyer', 'Sampling', 'Prospect'].map(tier => (
            <button
              key={tier}
              type="button"
              onClick={() => setFilterTier(tier)}
              style={{
                padding: '6px 12px',
                borderRadius: '9999px',
                fontSize: '11.5px',
                fontWeight: 700,
                border: filterTier === tier ? '1px solid rgba(0, 229, 153, 0.3)' : '1px solid rgba(255, 255, 255, 0.08)',
                background: filterTier === tier ? 'rgba(0, 229, 153, 0.15)' : '#090d0f',
                color: filterTier === tier ? '#00e599' : '#94a3b8',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
            >
              {tier}
            </button>
          ))}
        </div>
      </div>

      {/* Dark Glass Buyers Table */}
      <div style={{ background: '#11171a', borderRadius: '14px', border: '1px solid rgba(255, 255, 255, 0.07)', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
            <thead>
              <tr style={{ background: '#0d1316', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', color: '#94a3b8' }}>
                <th style={{ padding: '14px 18px', fontWeight: 800, fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Company &amp; Contact</th>
                <th style={{ padding: '14px 18px', fontWeight: 800, fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.04em', whiteSpace: 'nowrap' }}>Country</th>
                <th style={{ padding: '14px 18px', fontWeight: 800, fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.04em', whiteSpace: 'nowrap' }}>Tier</th>
                <th style={{ padding: '14px 18px', fontWeight: 800, fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Specialty</th>
                <th style={{ padding: '14px 18px', fontWeight: 800, fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.04em', whiteSpace: 'nowrap' }}>Est. Volume</th>
                <th style={{ padding: '14px 18px', fontWeight: 800, fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.04em', textAlign: 'right', whiteSpace: 'nowrap' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '56px 20px', color: '#94a3b8' }}>
                    Loading buyer directory from Supabase...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '56px 20px', color: '#94a3b8' }}>
                    <div style={{ fontSize: '15px', fontWeight: 700, color: '#f1f5f9', marginBottom: '6px' }}>No Buyer Accounts Found</div>
                    <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>
                      Buyer accounts registered from inbound inquiries or manual entry will appear here.
                    </p>
                  </td>
                </tr>
              ) : (
                filtered.map((b, idx) => {
                const phoneClean = b.phone.replace(/[^0-9]/g, '');
                return (
                  <tr key={b.id} className="table-row-hover" style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.04)' }}>
                    <td style={{ padding: '14px 18px', minWidth: '220px' }}>
                      <div style={{ fontWeight: 800, color: '#ffffff', fontSize: '14px' }}>{b.company}</div>
                      <div style={{ fontSize: '12px', color: '#cbd5e1', marginTop: '2px' }}>
                        {b.name} &bull; <a href={`mailto:${b.email}`} style={{ color: '#00e599', textDecoration: 'none' }}>{b.email}</a>
                      </div>
                      <div style={{ fontSize: '11.5px', color: '#94a3b8', marginTop: '3px' }}>
                        Note: {b.notes}
                      </div>
                    </td>
                    <td style={{ padding: '14px 18px', color: '#e2e8f0', fontWeight: 600, whiteSpace: 'nowrap' }}>
                      {b.country}
                    </td>
                    <td style={{ padding: '14px 18px', whiteSpace: 'nowrap' }}>
                      <span className={`tag-pill ${getTierClass(b.tier)}`}>
                        {b.tier}
                      </span>
                    </td>
                    <td style={{ padding: '14px 18px', color: '#cbd5e1' }}>
                      {b.category}
                    </td>
                    <td style={{ padding: '14px 18px', whiteSpace: 'nowrap' }}>
                      <strong style={{ color: '#00e599' }}>{b.estVolume}</strong>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>{b.rfqCount} Batches</div>
                    </td>
                    <td style={{ padding: '14px 18px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                        {phoneClean && (
                          <a
                            href={`https://wa.me/${phoneClean}?text=Hello%20${encodeURIComponent(b.name)},%20this%20is%20Bin%20Rasool%20Enterprises%20following%20up%20on%20your%20production%20account.`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '6px',
                              whiteSpace: 'nowrap',
                              background: 'rgba(0, 229, 153, 0.12)',
                              color: '#00e599',
                              border: '1px solid rgba(0, 229, 153, 0.28)',
                              padding: '7px 14px',
                              borderRadius: '8px',
                              fontSize: '11.5px',
                              fontWeight: 700,
                              textDecoration: 'none',
                              boxShadow: '0 0 10px rgba(0, 229, 153, 0.12)',
                              transition: 'all 0.15s ease',
                            }}
                          >
                            <WhatsAppIcon size={13} />
                            <span>WhatsApp</span>
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => setEditingBuyer({ ...b })}
                          title="Edit Buyer"
                          aria-label="Edit Buyer"
                          style={{ background: 'rgba(56, 189, 248, 0.12)', color: '#38bdf8', border: '1px solid rgba(56, 189, 248, 0.28)', padding: '7px 9px', borderRadius: '8px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}
                        >
                          <EditIcon size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(b)}
                          title="Delete Buyer"
                          aria-label="Delete Buyer"
                          style={{ background: 'rgba(248, 113, 113, 0.12)', color: '#f87171', border: '1px solid rgba(248, 113, 113, 0.28)', padding: '7px 9px', borderRadius: '8px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}
                        >
                          <TrashIcon size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              }))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Dark Glass Add Modal */}
      {showAddModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(6px)', display: 'grid', placeItems: 'center', zIndex: 99999, padding: '20px' }}>
          <div style={{ background: '#11171a', borderRadius: '16px', border: '1px solid rgba(0, 229, 153, 0.3)', maxWidth: '520px', width: '100%', padding: '28px', boxShadow: '0 20px 40px rgba(0,0,0,0.8)' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#ffffff', margin: '0 0 16px' }}>
              Add International Buyer Account
            </h2>

            <form onSubmit={handleAddBuyer} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#94a3b8', marginBottom: '6px' }}>Brand / Company Name *</label>
                <input
                  type="text"
                  required
                  value={newBuyer.company}
                  onChange={e => setNewBuyer({ ...newBuyer, company: e.target.value })}
                  placeholder="e.g. Iron & Oak Streetwear"
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: '#090d0f', color: '#fff' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#94a3b8', marginBottom: '6px' }}>Contact Person *</label>
                  <input
                    type="text"
                    required
                    value={newBuyer.name}
                    onChange={e => setNewBuyer({ ...newBuyer, name: e.target.value })}
                    placeholder="e.g. Alex Morgan"
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: '#090d0f', color: '#fff' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#94a3b8', marginBottom: '6px' }}>Email</label>
                  <input
                    type="email"
                    value={newBuyer.email}
                    onChange={e => setNewBuyer({ ...newBuyer, email: e.target.value })}
                    placeholder="alex@ironandoak.com"
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: '#090d0f', color: '#fff' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#94a3b8', marginBottom: '6px' }}>WhatsApp / Phone</label>
                  <input
                    type="text"
                    value={newBuyer.phone}
                    onChange={e => setNewBuyer({ ...newBuyer, phone: e.target.value })}
                    placeholder="+1 555 123 4567"
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: '#090d0f', color: '#fff' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#94a3b8', marginBottom: '6px' }}>Country</label>
                  <input
                    type="text"
                    value={newBuyer.country}
                    onChange={e => setNewBuyer({ ...newBuyer, country: e.target.value })}
                    placeholder="e.g. Germany"
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: '#090d0f', color: '#fff' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#94a3b8', marginBottom: '6px' }}>Account Tier</label>
                  <select
                    value={newBuyer.tier}
                    onChange={e => setNewBuyer({ ...newBuyer, tier: e.target.value as any })}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: '#090d0f', color: '#fff' }}
                  >
                    <option value="VIP Partner">VIP Partner</option>
                    <option value="Wholesale Buyer">Wholesale Buyer</option>
                    <option value="Sampling">Sampling</option>
                    <option value="Prospect">Prospect</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#94a3b8', marginBottom: '6px' }}>Product Specialty</label>
                  <input
                    type="text"
                    value={newBuyer.category}
                    onChange={e => setNewBuyer({ ...newBuyer, category: e.target.value })}
                    placeholder="e.g. Streetwear / Hoodies"
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: '#090d0f', color: '#fff' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#94a3b8', marginBottom: '6px' }}>Factory Production Notes</label>
                <textarea
                  rows={2}
                  value={newBuyer.notes}
                  onChange={e => setNewBuyer({ ...newBuyer, notes: e.target.value })}
                  placeholder="Custom sizing charts, preferred GSM, packaging preferences..."
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: '#090d0f', color: '#fff' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  style={{ padding: '8px 18px', borderRadius: '9999px', border: '1px solid rgba(255,255,255,0.1)', background: 'transparent', color: '#94a3b8', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    padding: '8px 22px',
                    borderRadius: '9999px',
                    border: '1px solid rgba(52, 211, 153, 0.38)',
                    background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.22) 0%, rgba(5, 150, 105, 0.28) 100%)',
                    color: '#ffffff',
                    fontWeight: 700,
                    fontSize: '12.5px',
                    cursor: 'pointer',
                    backdropFilter: 'blur(8px)',
                    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
                  }}
                >
                  Save Buyer Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Edit Buyer Modal */}
      {editingBuyer && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(6px)', display: 'grid', placeItems: 'center', zIndex: 99999, padding: '20px' }}>
          <div style={{ background: '#11171a', borderRadius: '16px', border: '1px solid rgba(56, 189, 248, 0.3)', maxWidth: '520px', width: '100%', padding: '28px', boxShadow: '0 20px 40px rgba(0,0,0,0.8)' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#ffffff', margin: '0 0 16px' }}>
              Edit Buyer Profile
            </h2>
            <form onSubmit={handleSaveEditBuyer} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#94a3b8', marginBottom: '6px' }}>Brand / Company *</label>
                  <input
                    type="text"
                    required
                    value={editingBuyer.company}
                    onChange={e => setEditingBuyer({ ...editingBuyer, company: e.target.value })}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: '#090d0f', color: '#fff' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#94a3b8', marginBottom: '6px' }}>Contact Person *</label>
                  <input
                    type="text"
                    required
                    value={editingBuyer.name}
                    onChange={e => setEditingBuyer({ ...editingBuyer, name: e.target.value })}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: '#090d0f', color: '#fff' }}
                  />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#94a3b8', marginBottom: '6px' }}>Account Tier</label>
                  <select
                    value={editingBuyer.tier}
                    onChange={e => setEditingBuyer({ ...editingBuyer, tier: e.target.value as BuyerRecord['tier'] })}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: '#090d0f', color: '#fff' }}
                  >
                    <option value="VIP Partner">VIP Partner</option>
                    <option value="Wholesale Buyer">Wholesale Buyer</option>
                    <option value="Sampling">Sampling</option>
                    <option value="Prospect">Prospect</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#94a3b8', marginBottom: '6px' }}>Est. Volume</label>
                  <input
                    type="text"
                    value={editingBuyer.estVolume}
                    onChange={e => setEditingBuyer({ ...editingBuyer, estVolume: e.target.value })}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: '#090d0f', color: '#fff' }}
                  />
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#94a3b8', marginBottom: '6px' }}>Notes</label>
                <textarea
                  rows={2}
                  value={editingBuyer.notes}
                  onChange={e => setEditingBuyer({ ...editingBuyer, notes: e.target.value })}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: '#090d0f', color: '#fff' }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
                <button
                  type="button"
                  onClick={() => setEditingBuyer(null)}
                  style={{ padding: '8px 18px', borderRadius: '9999px', border: '1px solid rgba(255,255,255,0.1)', background: 'transparent', color: '#94a3b8', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  style={{ padding: '8px 22px', borderRadius: '9999px', border: 'none', background: '#00e599', color: '#070b0d', fontWeight: 800, fontSize: '12.5px', cursor: saving ? 'wait' : 'pointer' }}
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Custom Delete Buyer Modal */}
      {deleteTarget && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.78)', backdropFilter: 'blur(6px)', display: 'grid', placeItems: 'center', zIndex: 99999, padding: '20px' }}>
          <div style={{ background: '#11171a', borderRadius: '16px', border: '1px solid rgba(248, 113, 113, 0.35)', maxWidth: '440px', width: '100%', padding: '24px', boxShadow: '0 20px 50px rgba(0,0,0,0.85)' }}>
            <h3 style={{ margin: '0 0 8px', fontSize: '17px', fontWeight: 800, color: '#ffffff' }}>Delete Buyer Account?</h3>
            <p style={{ margin: '0 0 18px', fontSize: '13px', color: '#94a3b8', lineHeight: 1.5 }}>
              &ldquo;{deleteTarget.company}&rdquo; ({deleteTarget.name}) will be permanently removed from Supabase CRM.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                style={{ padding: '8px 16px', borderRadius: '8px', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', color: '#cbd5e1', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteBuyer}
                style={{ padding: '8px 18px', borderRadius: '8px', background: '#ef4444', border: 'none', color: '#ffffff', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}
              >
                Delete Buyer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Feedback - Matching Blog Style */}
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
    </div>
  );
}
