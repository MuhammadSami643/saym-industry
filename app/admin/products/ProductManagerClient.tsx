"use client";

import { useState } from 'react';
import { Product } from '../../actions';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import AnimatedCounter from '../../components/AnimatedCounter';
import { PlusIcon, TrashIcon, SearchIcon, EditIcon } from '../../components/AdminIcons';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" as const } },
};

export default function ProductManagerClient({ initialProducts }: { initialProducts: Product[] }) {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [isAdding, setIsAdding] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editSaving, setEditSaving] = useState(false);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => {
      setToast(prev => (prev?.msg === msg ? null : prev));
    }, 4500);
  };

  async function handleAdd(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    const form = e.currentTarget;
    const formData = new FormData(form);

    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.get('name'),
          category: formData.get('category'),
          description: formData.get('description'),
          image_url: formData.get('image_url')
        })
      });

      if (res.status === 401) {
        window.location.href = '/admin/login';
        return;
      }

      const data = await res.json();
      setLoading(false);

      if (!res.ok || data.error) {
        setErrorMsg(data.error || 'Failed to add product');
      } else {
        if (data.data) {
          setProducts(prev => [data.data, ...prev]);
        }
        setIsAdding(false);
        form.reset();
        showToast('Product saved to Supabase catalog!');
        router.refresh();
      }
    } catch (err: any) {
      setLoading(false);
      setErrorMsg(err.message || 'Error adding product');
    }
  }

  async function handleSaveEdit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editingProduct?.id) return;
    setEditSaving(true);

    try {
      const res = await fetch(`/api/products/${editingProduct.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: editingProduct.name,
          category: editingProduct.category,
          description: editingProduct.description,
          image_url: editingProduct.image_url,
        }),
      });

      if (res.status === 401) {
        window.location.href = '/admin/login';
        return;
      }

      const data = await res.json();
      if (!res.ok || data.error) {
        showToast(data.error || 'Failed to update product', 'error');
      } else {
        const updated = data.data || editingProduct;
        setProducts(prev => prev.map(p => (p.id === editingProduct.id ? updated : p)));
        setEditingProduct(null);
        showToast('Product updated in Supabase!');
        router.refresh();
      }
    } catch (err: any) {
      showToast(err.message || 'Error updating product', 'error');
    } finally {
      setEditSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget?.id) return;
    const target = deleteTarget;
    setDeleteTarget(null);

    try {
      const res = await fetch(`/api/products/${target.id}`, {
        method: 'DELETE'
      });

      if (res.status === 401) {
        window.location.href = '/admin/login';
        return;
      }

      if (res.ok) {
        setProducts(prev => prev.filter(p => p.id !== target.id));
        showToast(`"${target.name}" removed from Supabase catalog.`);
        router.refresh();
      } else {
        const data = await res.json().catch(() => ({}));
        showToast(data.error || 'Failed to delete product', 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'Error deleting product', 'error');
    }
  }

  const availableCategories = ['All', ...Array.from(new Set(products.map(p => p.category).filter(Boolean)))];

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.description && p.description.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categoryBadgeStyle = (_category: string) => {
    return {
      bg: 'rgba(0, 229, 153, 0.12)',
      color: '#00e599',
      border: 'rgba(0, 229, 153, 0.32)',
    };
  };

  return (
    <>
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      style={{ paddingBottom: '40px' }}
    >
      {/* 1. Header & Quick Actions */}
      <motion.div
        variants={itemVariants}
        style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <span style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#00e599' }}>
              GLOBAL EXPORT CATALOG &bull; SUPABASE REST
            </span>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#00e599', boxShadow: '0 0 8px #00e599' }} />
          </div>
          <h1 style={{ fontSize: '22px', fontWeight: 800, margin: 0, color: '#ffffff', letterSpacing: '-0.02em' }}>
            Garment Styles &amp; Product Specification
          </h1>
          <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '13px' }}>
            Manage active export silhouettes, tech specs, fabric blends and buyer presentation cards.
          </p>
        </div>

        <button
          onClick={() => setIsAdding(!isAdding)}
          style={{
            background: isAdding ? 'rgba(255, 255, 255, 0.06)' : 'linear-gradient(135deg, rgba(16, 185, 129, 0.22) 0%, rgba(5, 150, 105, 0.28) 100%)',
            color: '#ffffff',
            border: isAdding ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(52, 211, 153, 0.38)',
            fontWeight: 700,
            fontSize: '12.5px',
            padding: '9px 18px',
            borderRadius: '9999px',
            cursor: 'pointer',
            backdropFilter: 'blur(8px)',
            boxShadow: isAdding ? 'none' : '0 2px 10px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '7px',
            transition: 'all 0.15s ease',
          }}
        >
          {isAdding ? (
            <span>✕ Cancel</span>
          ) : (
            <>
              <PlusIcon size={13} style={{ color: '#00e599' }} />
              <span>Add New Style</span>
            </>
          )}
        </button>
      </motion.div>

      {/* 2. 4-Column KPI Stats Strip */}
      <motion.div
        variants={itemVariants}
        style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '14px', marginBottom: '24px' }}
      >
        <div style={{ background: '#11171a', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '12px', padding: '16px 20px' }}>
          <div style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', color: '#94a3b8', letterSpacing: '0.06em' }}>
            TOTAL CATALOG STYLES
          </div>
          <div style={{ fontSize: '28px', fontWeight: 800, color: '#ffffff', margin: '4px 0 2px' }}>
            <AnimatedCounter value={products.length} duration={1.2} delay={0.2} />
          </div>
          <div style={{ fontSize: '11.5px', color: '#00e599', fontWeight: 700 }}>
            Active on live B2B showroom
          </div>
        </div>

        <div style={{ background: '#11171a', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '12px', padding: '16px 20px' }}>
          <div style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', color: '#94a3b8', letterSpacing: '0.06em' }}>
            ACTIVE CATEGORIES
          </div>
          <div style={{ fontSize: '28px', fontWeight: 800, color: '#38bdf8', margin: '4px 0 2px' }}>
            <AnimatedCounter value={4} suffix=" Lines" duration={1.2} delay={0.25} />
          </div>
          <div style={{ fontSize: '11.5px', color: '#cbd5e1' }}>
            Streetwear, Active, Combat, Sport
          </div>
        </div>

        <div style={{ background: '#11171a', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '12px', padding: '16px 20px' }}>
          <div style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', color: '#94a3b8', letterSpacing: '0.06em' }}>
            SAMPLE LEAD TIME
          </div>
          <div style={{ fontSize: '28px', fontWeight: 800, color: '#fbbf24', margin: '4px 0 2px' }}>
            <AnimatedCounter value={7} suffix=" Days" duration={1.2} delay={0.3} />
          </div>
          <div style={{ fontSize: '11.5px', color: '#fbbf24', fontWeight: 700 }}>
            Rapid prototype turnaround
          </div>
        </div>

        <div style={{ background: '#11171a', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '12px', padding: '16px 20px' }}>
          <div style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', color: '#94a3b8', letterSpacing: '0.06em' }}>
            STANDARD BULK MOQ
          </div>
          <div style={{ fontSize: '28px', fontWeight: 800, color: '#00e599', margin: '4px 0 2px' }}>
            <AnimatedCounter value={50} suffix=" Pcs" duration={1.4} delay={0.35} />
          </div>
          <div style={{ fontSize: '11.5px', color: '#00e599', fontWeight: 700 }}>
            Custom dye &amp; private label
          </div>
        </div>
      </motion.div>

      {/* 3. Add Product Modal Form */}
      <AnimatePresence>
        {isAdding && (
          <motion.form
            initial={{ opacity: 0, height: 0, scale: 0.98 }}
            animate={{ opacity: 1, height: 'auto', scale: 1 }}
            exit={{ opacity: 0, height: 0, scale: 0.98 }}
            transition={{ duration: 0.25 }}
            onSubmit={handleAdd}
            style={{
              background: '#11171a',
              border: '1px solid rgba(0, 229, 153, 0.4)',
              borderRadius: '14px',
              padding: '24px',
              marginBottom: '24px',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.45), 0 0 20px rgba(0, 229, 153, 0.1)',
              overflow: 'hidden',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 800, margin: '0 0 4px', color: '#ffffff' }}>
                  Register New Style Specification
                </h3>
                <p style={{ margin: 0, color: '#64748b', fontSize: '12.5px' }}>
                  Directly saved to PostgreSQL / Supabase storage backend.
                </p>
              </div>
              <span style={{ fontSize: '11px', background: 'rgba(0, 229, 153, 0.12)', color: '#00e599', padding: '2px 8px', borderRadius: '4px', fontWeight: 700 }}>
                SPEC READY
              </span>
            </div>

            {errorMsg && (
              <div style={{ background: 'rgba(248, 113, 113, 0.12)', border: '1px solid rgba(248, 113, 113, 0.3)', color: '#f87171', padding: '10px 14px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px' }}>
                {errorMsg}
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px', marginBottom: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '6px', color: '#cbd5e1' }}>Product Name *</label>
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="e.g. Heavyweight Boxy T-Shirt"
                  style={{
                    width: '100%',
                    background: '#090d0f',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '8px',
                    padding: '9px 12px',
                    color: '#ffffff',
                    fontSize: '13px',
                    outline: 'none',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '6px', color: '#cbd5e1' }}>Category *</label>
                <select
                  name="category"
                  required
                  style={{
                    width: '100%',
                    background: '#090d0f',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '8px',
                    padding: '9px 12px',
                    color: '#ffffff',
                    fontSize: '13px',
                    outline: 'none',
                  }}
                >
                  <option value="Fitness Wear">Fitness Wear</option>
                  <option value="Heavyweight Hoodies & Fleece">Heavyweight Hoodies &amp; Fleece</option>
                  <option value="Sportswear & Teamwear">Sportswear &amp; Teamwear</option>
                  <option value="Sports Wear">Sports Wear</option>
                  <option value="Boxing & Combat Gear">Boxing &amp; Combat Gear</option>
                  <option value="Boxing Wear">Boxing Wear</option>
                  <option value="Streetwear & Outerwear">Streetwear &amp; Outerwear</option>
                  <option value="Streetwear">Streetwear</option>
                  <option value="Tracksuits & Warmups">Tracksuits &amp; Warmups</option>
                  <option value="Compression Wear">Compression Wear</option>
                  <option value="Custom Denim & Jeans">Custom Denim &amp; Jeans</option>
                  <option value="Private Label Trims & Packaging">Private Label Trims &amp; Packaging</option>
                </select>
              </div>
            </div>

            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '6px', color: '#cbd5e1' }}>Image URL or Path</label>
              <input
                type="text"
                name="image_url"
                placeholder="/images/catalog/fitness-wear/charcoal-tapered-gym-joggers-flatlay.jpg or https://..."
                defaultValue="/images/catalog/fitness-wear/charcoal-tapered-gym-joggers-flatlay.jpg"
                style={{
                  width: '100%',
                  background: '#090d0f',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '8px',
                  padding: '9px 12px',
                  color: '#ffffff',
                  fontSize: '13px',
                  outline: 'none',
                }}
              />
            </div>

            <div style={{ marginBottom: '18px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '6px', color: '#cbd5e1' }}>Description &amp; Fabric Specs</label>
              <textarea
                name="description"
                rows={3}
                placeholder="Product details, fabric blend (e.g. 100% Organic Ring-Spun Cotton 280 GSM), stitching and fit."
                style={{
                  width: '100%',
                  background: '#090d0f',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '8px',
                  padding: '9px 12px',
                  color: '#ffffff',
                  fontSize: '13px',
                  outline: 'none',
                }}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.22) 0%, rgba(5, 150, 105, 0.28) 100%)',
                color: '#ffffff',
                border: '1px solid rgba(52, 211, 153, 0.38)',
                fontWeight: 700,
                fontSize: '13px',
                padding: '10px 24px',
                borderRadius: '9999px',
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.7 : 1,
                backdropFilter: 'blur(8px)',
                boxShadow: '0 2px 10px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
                transition: 'all 0.15s ease',
              }}
            >
              {loading ? 'Saving to Database...' : 'Save Product via API'}
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      {/* 4. Filter Strip & Search */}
      <motion.div
        variants={itemVariants}
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '16px',
        }}
      >
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {availableCategories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              style={{
                background: selectedCategory === cat ? 'rgba(0, 229, 153, 0.15)' : 'rgba(17, 23, 26, 0.65)',
                color: selectedCategory === cat ? '#00e599' : '#94a3b8',
                border: selectedCategory === cat ? '1px solid rgba(0, 229, 153, 0.35)' : '1px solid rgba(255, 255, 255, 0.08)',
                fontSize: '12px',
                fontWeight: 700,
                padding: '6px 14px',
                borderRadius: '9999px',
                cursor: 'pointer',
                backdropFilter: 'blur(8px)',
                transition: 'all 0.15s ease',
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        <div style={{ position: 'relative', minWidth: '240px' }}>
          <input
            type="text"
            placeholder="Search style name or spec..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              background: '#11171a',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '9999px',
              padding: '7px 14px 7px 32px',
              fontSize: '12.5px',
              color: '#ffffff',
              outline: 'none',
            }}
          />
          <SearchIcon size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
        </div>
      </motion.div>

      {/* 5. Dark Obsidian Products Table */}
      <motion.div
        variants={itemVariants}
        style={{
          background: '#11171a',
          borderRadius: '14px',
          border: '1px solid rgba(255, 255, 255, 0.07)',
          overflow: 'hidden',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.36)',
        }}
      >
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
            <thead>
              <tr style={{ background: '#0d1316', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', color: '#94a3b8' }}>
                <th style={{ padding: '14px 18px', fontWeight: 800, fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>PREVIEW</th>
                <th style={{ padding: '14px 18px', fontWeight: 800, fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>PRODUCT TITLE</th>
                <th style={{ padding: '14px 18px', fontWeight: 800, fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#00e599' }}>CATEGORY</th>
                <th style={{ padding: '14px 18px', fontWeight: 800, fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>SPECIFICATION &amp; FABRIC</th>
                <th style={{ padding: '14px 18px', fontWeight: 800, fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.06em', textAlign: 'right' }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
                    No matching products found. Click &ldquo;+ Add New Style&rdquo; to add one.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => {
                  const badge = categoryBadgeStyle(p.category);
                  return (
                    <tr
                      key={p.id}
                      style={{
                        borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
                        transition: 'background 0.15s ease',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(0, 229, 153, 0.03)')}
                      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                    >
                      <td style={{ padding: '12px 18px' }}>
                        <div
                          style={{
                            width: '46px',
                            height: '46px',
                            borderRadius: '8px',
                            overflow: 'hidden',
                            background: '#090d0f',
                            border: '1px solid rgba(255, 255, 255, 0.08)',
                          }}
                        >
                          <img
                            src={p.image_url || '/images/catalog/fitness-wear/charcoal-tapered-gym-joggers-flatlay.jpg'}
                            alt={p.name}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                        </div>
                      </td>
                      <td style={{ padding: '12px 18px', fontWeight: 700, color: '#ffffff' }}>
                        {p.name}
                      </td>
                      <td style={{ padding: '12px 18px' }}>
                        <span
                          style={{
                            background: badge.bg,
                            color: badge.color,
                            border: `1px solid ${badge.border}`,
                            fontSize: '11px',
                            fontWeight: 700,
                            padding: '3px 9px',
                            borderRadius: '9999px',
                          }}
                        >
                          {p.category}
                        </span>
                      </td>
                      <td style={{ padding: '12px 18px', color: '#94a3b8', maxWidth: '340px', fontSize: '12.5px', lineHeight: '1.4' }}>
                        {p.description || 'Custom fabric spec available upon tech pack review.'}
                      </td>
                      <td style={{ padding: '12px 18px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <button
                          type="button"
                          onClick={() => setEditingProduct({ ...p })}
                          title="Edit Product"
                          aria-label="Edit Product"
                          style={{
                            background: 'transparent',
                            color: '#38bdf8',
                            border: 'none',
                            padding: '4px 6px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            transition: 'all 0.15s ease',
                            opacity: 0.85,
                            marginRight: '4px',
                          }}
                        >
                          <EditIcon size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(p)}
                          title="Delete Product"
                          aria-label="Delete Product"
                          style={{
                            background: 'transparent',
                            color: '#f87171',
                            border: 'none',
                            padding: '4px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            transition: 'all 0.15s ease',
                            opacity: 0.85,
                          }}
                          onMouseEnter={(e) => {
                            (e.currentTarget as HTMLElement).style.color = '#ef4444';
                            (e.currentTarget as HTMLElement).style.opacity = '1';
                            (e.currentTarget as HTMLElement).style.transform = 'scale(1.15)';
                          }}
                          onMouseLeave={(e) => {
                            (e.currentTarget as HTMLElement).style.color = '#f87171';
                            (e.currentTarget as HTMLElement).style.opacity = '0.85';
                            (e.currentTarget as HTMLElement).style.transform = 'scale(1)';
                          }}
                        >
                          <TrashIcon size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    </motion.div>

      {/* Edit Product Modal */}
      {editingProduct && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.78)',
            backdropFilter: 'blur(6px)',
            display: 'grid',
            placeItems: 'center',
            zIndex: 99999,
            padding: '20px',
          }}
        >
          <div
            style={{
              background: '#11171a',
              borderRadius: '16px',
              border: '1px solid rgba(56, 189, 248, 0.3)',
              maxWidth: '520px',
              width: '100%',
              padding: '26px',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.85)',
            }}
          >
            <h3 style={{ margin: '0 0 16px', fontSize: '18px', fontWeight: 800, color: '#ffffff' }}>
              Edit Style Specification
            </h3>
            <form onSubmit={handleSaveEdit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '6px', color: '#cbd5e1' }}>Product Name *</label>
                <input
                  type="text"
                  required
                  value={editingProduct.name}
                  onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  style={{ width: '100%', background: '#090d0f', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '9px 12px', color: '#ffffff', fontSize: '13px' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '6px', color: '#cbd5e1' }}>Category *</label>
                <input
                  type="text"
                  required
                  value={editingProduct.category}
                  onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                  style={{ width: '100%', background: '#090d0f', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '9px 12px', color: '#ffffff', fontSize: '13px' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '6px', color: '#cbd5e1' }}>Image URL or Path</label>
                <input
                  type="text"
                  value={editingProduct.image_url || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, image_url: e.target.value })}
                  style={{ width: '100%', background: '#090d0f', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '9px 12px', color: '#ffffff', fontSize: '13px' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '6px', color: '#cbd5e1' }}>Description &amp; Fabric Specs</label>
                <textarea
                  rows={3}
                  value={editingProduct.description || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                  style={{ width: '100%', background: '#090d0f', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '9px 12px', color: '#ffffff', fontSize: '13px' }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  style={{ padding: '8px 16px', borderRadius: '8px', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', color: '#cbd5e1', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editSaving}
                  style={{ padding: '8px 20px', borderRadius: '8px', background: '#00e599', border: 'none', color: '#070b0d', fontSize: '13px', fontWeight: 800, cursor: editSaving ? 'wait' : 'pointer' }}
                >
                  {editSaving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Custom Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.78)',
            backdropFilter: 'blur(6px)',
            display: 'grid',
            placeItems: 'center',
            zIndex: 99999,
            padding: '20px',
          }}
        >
          <div
            style={{
              background: '#11171a',
              borderRadius: '16px',
              border: '1px solid rgba(248, 113, 113, 0.35)',
              maxWidth: '440px',
              width: '100%',
              padding: '24px',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.85)',
            }}
          >
            <h3 style={{ margin: '0 0 8px', fontSize: '17px', fontWeight: 800, color: '#ffffff' }}>
              Delete Product from Catalog?
            </h3>
            <p style={{ margin: '0 0 18px', fontSize: '13px', color: '#94a3b8', lineHeight: 1.5 }}>
              &ldquo;{deleteTarget.name}&rdquo; will be removed permanently from Supabase.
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
                onClick={confirmDelete}
                style={{ padding: '8px 18px', borderRadius: '8px', background: '#ef4444', border: 'none', color: '#ffffff', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}
              >
                Delete Product
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Toast - Matching Blog Style */}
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
    </>
  );
}
