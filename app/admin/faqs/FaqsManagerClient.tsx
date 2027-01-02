"use client";

import { useState, useTransition, useEffect, useRef } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { PageFaqConfig, FaqItem, PAGE_CONFIGS } from '@/app/lib/faqs';
import { ExternalLinkIcon, PlusIcon, ChevronDownIcon, ChevronUpIcon, EditIcon, TrashIcon } from '@/app/components/AdminIcons';

interface FaqsManagerClientProps {
  initialPages: PageFaqConfig[];
  initialFaqs: Record<string, FaqItem[]>;
}

export default function FaqsManagerClient({
  initialPages,
  initialFaqs,
}: FaqsManagerClientProps) {
  const [pages] = useState<PageFaqConfig[]>(initialPages && initialPages.length > 0 ? initialPages : PAGE_CONFIGS);
  const [faqsByPage, setFaqsByPage] = useState<Record<string, FaqItem[]>>(initialFaqs || {});
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; question: string } | null>(null);
  const [selectedPageKey, setSelectedPageKey] = useState<string>(initialPages?.[0]?.key || 'home');
  const [searchQuery, setSearchQuery] = useState('');
  const [pageSearchQuery, setPageSearchQuery] = useState('');
  const [isPending, startTransition] = useTransition();

  // Custom Glassmorphic Dropdown State
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Sync fresh data from API on mount
  useEffect(() => {
    fetch('/api/faqs')
      .then(res => res.json())
      .then(json => {
        if (json && json.faqs && Object.keys(json.faqs).length > 0) {
          setFaqsByPage(json.faqs);
        }
      })
      .catch(() => {});
  }, []);

  // Close dropdown on click outside or escape key
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Modal / Form state for Add/Edit
  const [editingFaq, setEditingFaq] = useState<FaqItem | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [formQuestion, setFormQuestion] = useState('');
  const [formAnswer, setFormAnswer] = useState('');
  const [formError, setFormError] = useState('');

  // Toast state
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => {
      setToast(prev => (prev?.msg === msg ? null : prev));
    }, 4500);
  };

  const currentPage = pages.find((p) => p.key === selectedPageKey) || pages[0];
  const currentFaqs = faqsByPage[selectedPageKey] || [];

  const filteredFaqs = currentFaqs.filter((item) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return item.question.toLowerCase().includes(q) || item.answer.toLowerCase().includes(q);
  });

  const totalAllFaqs = Object.values(faqsByPage).reduce((acc, curr) => acc + curr.length, 0);

  // Open Add Modal
  const openAddModal = () => {
    setFormQuestion('');
    setFormAnswer('');
    setFormError('');
    setEditingFaq(null);
    setIsAddingNew(true);
  };

  // Open Edit Modal
  const openEditModal = (item: FaqItem) => {
    setFormQuestion(item.question);
    setFormAnswer(item.answer);
    setFormError('');
    setEditingFaq(item);
    setIsAddingNew(true);
  };

  const closeForm = () => {
    setIsAddingNew(false);
    setEditingFaq(null);
    setFormQuestion('');
    setFormAnswer('');
    setFormError('');
  };

  // Save changes to API
  const persistFaqs = async (pageKey: string, newItems: FaqItem[]) => {
    try {
      const res = await fetch('/api/faqs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pageKey, items: newItems }),
      });
      if (res.status === 401) {
        window.location.href = '/admin/login';
        throw new Error('Session expired. Redirecting to login.');
      }
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to update FAQs on server');
      }
      return data.data as FaqItem[];
    } catch (err: any) {
      showToast(err.message || 'Error communicating with server', 'error');
      throw err;
    }
  };

  // Submit Add or Edit Form
  const handleSaveForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formQuestion.trim()) {
      setFormError('Please enter a question.');
      return;
    }
    if (!formAnswer.trim()) {
      setFormError('Please enter an answer.');
      return;
    }

    startTransition(async () => {
      try {
        let updatedList: FaqItem[];
        if (editingFaq) {
          // Update existing
          updatedList = currentFaqs.map((f) =>
            f.id === editingFaq.id
              ? { ...f, question: formQuestion.trim(), answer: formAnswer.trim() }
              : f
          );
        } else {
          // Add new to bottom
          const newItem: FaqItem = {
            id: `${selectedPageKey}-${Date.now()}`,
            question: formQuestion.trim(),
            answer: formAnswer.trim(),
          };
          updatedList = [...currentFaqs, newItem];
        }

        const saved = await persistFaqs(selectedPageKey, updatedList);
        setFaqsByPage((prev) => ({
          ...prev,
          [selectedPageKey]: saved,
        }));
        showToast(
          editingFaq ? 'FAQ updated successfully!' : 'New FAQ added successfully!'
        );
        closeForm();
      } catch (err) {
        // Handled in persistFaqs
      }
    });
  };

  // Delete FAQ (opens custom confirmation modal)
  const handleDeleteFaq = (id: string | undefined, question: string) => {
    if (!id) return;
    setDeleteTarget({ id, question });
  };

  const confirmDeleteFaq = () => {
    if (!deleteTarget) return;
    const { id } = deleteTarget;
    setDeleteTarget(null);

    startTransition(async () => {
      try {
        const updatedList = currentFaqs.filter((f) => f.id !== id);
        const saved = await persistFaqs(selectedPageKey, updatedList);
        setFaqsByPage((prev) => ({
          ...prev,
          [selectedPageKey]: saved,
        }));
        showToast('FAQ deleted successfully.');
      } catch {
        // Handled in persistFaqs
      }
    });
  };

  // Move FAQ Up
  const handleMoveUp = async (index: number) => {
    if (index === 0) return;
    const items = [...currentFaqs];
    const temp = items[index - 1];
    items[index - 1] = items[index];
    items[index] = temp;

    setFaqsByPage((prev) => ({ ...prev, [selectedPageKey]: items }));
    try {
      await persistFaqs(selectedPageKey, items);
      showToast('Order updated.');
    } catch (err) {
      // Revert if failed
      setFaqsByPage((prev) => ({ ...prev, [selectedPageKey]: currentFaqs }));
    }
  };

  // Move FAQ Down
  const handleMoveDown = async (index: number) => {
    if (index >= currentFaqs.length - 1) return;
    const items = [...currentFaqs];
    const temp = items[index + 1];
    items[index + 1] = items[index];
    items[index] = temp;

    setFaqsByPage((prev) => ({ ...prev, [selectedPageKey]: items }));
    try {
      await persistFaqs(selectedPageKey, items);
      showToast('Order updated.');
    } catch (err) {
      // Revert if failed
      setFaqsByPage((prev) => ({ ...prev, [selectedPageKey]: currentFaqs }));
    }
  };

  return (
    <div style={{ padding: '24px 28px', maxWidth: '1400px', margin: '0 auto' }}>
      {/* Toast Notification - Matching Blog Style */}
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

      {/* Top Header & Page Selector Card */}
      <div
        style={{
          position: 'relative',
          zIndex: 40,
          background: 'rgba(15, 23, 42, 0.65)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '16px',
          padding: '24px',
          marginBottom: '24px',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.25)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
              <span style={{ fontSize: '20px' }}>❓</span>
              <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#ffffff', margin: 0, letterSpacing: '-0.02em' }}>
                Central FAQ Control Center
              </h1>
              <span
                style={{
                  background: 'rgba(52, 211, 153, 0.15)',
                  color: '#34d399',
                  border: '1px solid rgba(52, 211, 153, 0.3)',
                  padding: '3px 10px',
                  borderRadius: '999px',
                  fontSize: '11.5px',
                  fontWeight: 700,
                }}
              >
                {totalAllFaqs} FAQs across {pages.length} Pages
              </span>
            </div>
            <p style={{ color: '#94a3b8', fontSize: '13.5px', margin: 0, maxWidth: '780px', lineHeight: 1.5 }}>
              Manage, edit, reorder and add FAQs for every page on Bin Rasool Enterprises. Changes saved here reflect instantly on the live website.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <Link
              href={currentPage?.route || '/'}
              target="_blank"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px',
                padding: '9px 15px',
                borderRadius: '10px',
                fontSize: '13px',
                fontWeight: 600,
                color: '#cbd5e1',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                textDecoration: 'none',
                transition: 'all 0.15s ease',
              }}
            >
              <span>View Live Page</span>
              <ExternalLinkIcon size={13} />
            </Link>

            <button
              onClick={openAddModal}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px',
                padding: '9px 18px',
                borderRadius: '10px',
                fontSize: '13px',
                fontWeight: 700,
                color: '#070b0d',
                background: '#00e599',
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(0, 229, 153, 0.3)',
                transition: 'all 0.15s ease',
              }}
            >
              <PlusIcon size={14} />
              <span>Add New FAQ</span>
            </button>
          </div>
        </div>

        {/* Dropdown Selector & Filter Bar */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '14px',
            background: 'rgba(7, 11, 13, 0.5)',
            padding: '14px 16px',
            borderRadius: '12px',
            border: '1px solid rgba(255, 255, 255, 0.06)',
            alignItems: 'center',
          }}
        >
          {/* Main Custom Glassmorphic Dropdown */}
          <div style={{ position: 'relative', zIndex: 50 }}>
            <label style={{ display: 'block', fontSize: '11px', textTransform: 'uppercase', color: '#94a3b8', fontWeight: 800, marginBottom: '6px', letterSpacing: '0.05em' }}>
              Select Website Page
            </label>
            <div ref={dropdownRef} style={{ position: 'relative' }}>
              {/* Trigger Button */}
              <button
                type="button"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                style={{
                  width: '100%',
                  background: 'rgba(15, 23, 42, 0.85)',
                  backdropFilter: 'blur(12px)',
                  WebkitBackdropFilter: 'blur(12px)',
                  color: '#ffffff',
                  border: isDropdownOpen ? '1px solid #00e599' : '1px solid rgba(52, 211, 153, 0.35)',
                  borderRadius: '10px',
                  padding: '10px 14px',
                  fontSize: '13.5px',
                  fontWeight: 600,
                  outline: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  transition: 'all 0.18s ease',
                  boxShadow: isDropdownOpen ? '0 0 16px rgba(0, 229, 153, 0.2)' : 'none',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, overflow: 'hidden' }}>
                  <span style={{ fontWeight: 700, color: '#ffffff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {currentPage?.label || 'Select Page'}
                  </span>
                  <span style={{ fontSize: '11px', color: '#00e599', background: 'rgba(0, 229, 153, 0.12)', border: '1px solid rgba(0, 229, 153, 0.25)', padding: '1px 6px', borderRadius: '4px', whiteSpace: 'nowrap' }}>
                    {currentPage?.route}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: 700,
                      color: '#34d399',
                      background: 'rgba(52, 211, 153, 0.12)',
                      border: '1px solid rgba(52, 211, 153, 0.25)',
                      padding: '2px 8px',
                      borderRadius: '999px',
                    }}
                  >
                    {currentFaqs.length} FAQs
                  </span>
                  <ChevronDownIcon
                    size={14}
                    style={{
                      color: isDropdownOpen ? '#00e599' : '#94a3b8',
                      transform: isDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                    }}
                  />
                </div>
              </button>

              {/* Dropdown Menu Popup */}
              <AnimatePresence>
                {isDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.98 }}
                    transition={{ duration: 0.16, ease: 'easeOut' }}
                    style={{
                      position: 'absolute',
                      top: 'calc(100% + 6px)',
                      left: 0,
                      right: 0,
                      zIndex: 99999,
                      background: '#0b1115',
                      border: '1px solid rgba(52, 211, 153, 0.35)',
                      borderRadius: '12px',
                      padding: 0,
                      maxHeight: '340px',
                      display: 'flex',
                      flexDirection: 'column',
                      overflow: 'hidden',
                      boxShadow: '0 20px 48px rgba(0, 0, 0, 0.9), 0 0 24px rgba(0, 229, 153, 0.14)',
                    }}
                  >
                    <div
                      style={{
                        flexShrink: 0,
                        background: '#0b1115',
                        padding: '8px',
                        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                      }}
                    >
                      <input
                        type="text"
                        value={pageSearchQuery}
                        onChange={(e) => setPageSearchQuery(e.target.value)}
                        placeholder={`Search ${pages.length} pages (core or product)...`}
                        onClick={(e) => e.stopPropagation()}
                        style={{
                          width: '100%',
                          boxSizing: 'border-box',
                          background: '#0f172a',
                          color: '#ffffff',
                          border: '1px solid rgba(52, 211, 153, 0.35)',
                          borderRadius: '8px',
                          padding: '8px 10px',
                          fontSize: '12.5px',
                          outline: 'none',
                        }}
                      />
                    </div>
                    <div style={{ flex: 1, overflowY: 'auto', padding: '6px', background: '#0b1115' }}>
                    {pages
                      .filter((p) => {
                        const q = pageSearchQuery.trim().toLowerCase();
                        if (!q) return true;
                        return (
                          p.label.toLowerCase().includes(q) ||
                          p.route.toLowerCase().includes(q) ||
                          (p.badge || '').toLowerCase().includes(q)
                        );
                      })
                      .map((p) => {
                      const count = (faqsByPage[p.key] || []).length;
                      const isSelected = p.key === selectedPageKey;
                      return (
                        <button
                          key={p.key}
                          type="button"
                          onClick={() => {
                            setSelectedPageKey(p.key);
                            setSearchQuery('');
                            setIsDropdownOpen(false);
                          }}
                          style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '9px 12px',
                            borderRadius: '8px',
                            border: isSelected ? '1px solid rgba(52, 211, 153, 0.35)' : '1px solid transparent',
                            background: isSelected ? 'rgba(52, 211, 153, 0.14)' : 'transparent',
                            color: isSelected ? '#ffffff' : '#cbd5e1',
                            textAlign: 'left',
                            cursor: 'pointer',
                            transition: 'all 0.15s ease',
                            marginBottom: '2px',
                          }}
                          onMouseEnter={(e) => {
                            if (!isSelected) {
                              (e.currentTarget as HTMLElement).style.background = 'rgba(255, 255, 255, 0.05)';
                              (e.currentTarget as HTMLElement).style.color = '#ffffff';
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (!isSelected) {
                              (e.currentTarget as HTMLElement).style.background = 'transparent';
                              (e.currentTarget as HTMLElement).style.color = '#cbd5e1';
                            }
                          }}
                        >
                          <div style={{ minWidth: 0, flex: 1, marginRight: '10px' }}>
                            <div style={{ fontSize: '13px', fontWeight: isSelected ? 700 : 500, color: isSelected ? '#00e599' : '#e2e8f0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {p.label}
                            </div>
                            <div style={{ fontSize: '11px', color: isSelected ? '#00e599' : '#00e599', opacity: isSelected ? 1 : 0.8, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {p.route}
                            </div>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                            <span
                              style={{
                                fontSize: '10.5px',
                                fontWeight: 700,
                                color: isSelected ? '#00e599' : '#94a3b8',
                                background: isSelected ? 'rgba(0, 229, 153, 0.18)' : 'rgba(255, 255, 255, 0.04)',
                                padding: '2px 7px',
                                borderRadius: '999px',
                                border: isSelected ? '1px solid rgba(0, 229, 153, 0.3)' : '1px solid rgba(255, 255, 255, 0.06)',
                              }}
                            >
                              {count} FAQs
                            </span>
                            {isSelected && (
                              <span style={{ color: '#00e599', fontSize: '13px', fontWeight: 800 }}>✓</span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Search in Selected Page */}
          <div>
            <label style={{ display: 'block', fontSize: '11px', textTransform: 'uppercase', color: '#94a3b8', fontWeight: 800, marginBottom: '6px', letterSpacing: '0.05em' }}>
              Filter Current Page FAQs
            </label>
            <input
              type="text"
              placeholder="Search question or answer keyword..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                background: '#0f172a',
                color: '#ffffff',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                borderRadius: '10px',
                padding: '10px 14px',
                fontSize: '13.5px',
                outline: 'none',
              }}
            />
          </div>
        </div>
      </div>

      {/* Page Context Banner */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '18px',
          padding: '0 4px',
        }}
      >
        <div>
          <span style={{ fontSize: '12px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700 }}>
            CURRENTLY EDITING
          </span>
          <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#f8fafc', margin: '2px 0 0' }}>
            {currentPage?.label} <span style={{ color: '#00e599', fontSize: '13.5px', fontWeight: 600 }}>({currentPage?.route})</span>
          </h2>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span
            style={{
              fontSize: '12px',
              color: '#94a3b8',
              background: 'rgba(255, 255, 255, 0.05)',
              padding: '4px 10px',
              borderRadius: '6px',
              border: '1px solid rgba(255, 255, 255, 0.08)',
            }}
          >
            {filteredFaqs.length} of {currentFaqs.length} FAQs showing
          </span>
        </div>
      </div>

      {/* FAQs List */}
      {filteredFaqs.length === 0 ? (
        <div
          style={{
            background: 'rgba(15, 23, 42, 0.4)',
            border: '1px dashed rgba(255, 255, 255, 0.15)',
            borderRadius: '14px',
            padding: '48px 24px',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: '32px', marginBottom: '10px' }}>💬</div>
          <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#ffffff', margin: '0 0 6px' }}>
            {searchQuery ? 'No matching FAQs found' : 'No FAQs added for this page yet'}
          </h3>
          <p style={{ color: '#94a3b8', fontSize: '13.5px', margin: '0 0 16px' }}>
            {searchQuery
              ? `No results matching "${searchQuery}". Try a different keyword.`
              : 'Add the first question and answer to guide international buyers visiting this page.'}
          </p>
          <button
            onClick={openAddModal}
            style={{
              padding: '8px 16px',
              background: '#00e599',
              color: '#070b0d',
              border: 'none',
              borderRadius: '8px',
              fontWeight: 700,
              fontSize: '13px',
              cursor: 'pointer',
            }}
          >
            + Add First Question
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {filteredFaqs.map((item, idx) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98 }}
              style={{
                background: 'rgba(15, 23, 42, 0.6)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '14px',
                padding: '20px',
                transition: 'border-color 0.15s ease',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px' }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                    <span
                      style={{
                        background: 'rgba(0, 229, 153, 0.12)',
                        color: '#00e599',
                        fontSize: '11px',
                        fontWeight: 800,
                        padding: '2px 8px',
                        borderRadius: '6px',
                        border: '1px solid rgba(0, 229, 153, 0.3)',
                      }}
                    >
                      Q{idx + 1}
                    </span>
                    <h3 style={{ fontSize: '15.5px', fontWeight: 700, color: '#ffffff', margin: 0, lineHeight: 1.4 }}>
                      {item.question}
                    </h3>
                  </div>
                  <p style={{ color: '#cbd5e1', fontSize: '14px', lineHeight: 1.6, margin: 0, whiteSpace: 'pre-line' }}>
                    {item.answer}
                  </p>
                </div>

                {/* Actions Button Group (Clean borderless icons) */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                  {/* Move Up */}
                  <button
                    onClick={() => handleMoveUp(idx)}
                    disabled={idx === 0}
                    title="Move Question Up"
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: idx === 0 ? '#334155' : '#94a3b8',
                      cursor: idx === 0 ? 'not-allowed' : 'pointer',
                      padding: '5px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'all 0.15s ease',
                      opacity: idx === 0 ? 0.3 : 0.85,
                    }}
                    onMouseEnter={(e) => { if (idx !== 0) (e.currentTarget as HTMLElement).style.color = '#ffffff'; }}
                    onMouseLeave={(e) => { if (idx !== 0) (e.currentTarget as HTMLElement).style.color = '#94a3b8'; }}
                  >
                    <ChevronUpIcon size={14} />
                  </button>

                  {/* Move Down */}
                  <button
                    onClick={() => handleMoveDown(idx)}
                    disabled={idx === currentFaqs.length - 1}
                    title="Move Question Down"
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: idx === currentFaqs.length - 1 ? '#334155' : '#94a3b8',
                      cursor: idx === currentFaqs.length - 1 ? 'not-allowed' : 'pointer',
                      padding: '5px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'all 0.15s ease',
                      opacity: idx === currentFaqs.length - 1 ? 0.3 : 0.85,
                    }}
                    onMouseEnter={(e) => { if (idx !== currentFaqs.length - 1) (e.currentTarget as HTMLElement).style.color = '#ffffff'; }}
                    onMouseLeave={(e) => { if (idx !== currentFaqs.length - 1) (e.currentTarget as HTMLElement).style.color = '#94a3b8'; }}
                  >
                    <ChevronDownIcon size={14} />
                  </button>

                  {/* Edit Button (Borderless Primary Mint Green) */}
                  <button
                    onClick={() => openEditModal(item)}
                    title="Edit FAQ"
                    aria-label="Edit FAQ"
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#00e599',
                      padding: '5px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                      opacity: 0.9,
                    }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLElement).style.opacity = '1';
                      (e.currentTarget as HTMLElement).style.transform = 'scale(1.15)';
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLElement).style.opacity = '0.9';
                      (e.currentTarget as HTMLElement).style.transform = 'scale(1)';
                    }}
                  >
                    <EditIcon size={15} />
                  </button>

                  {/* Delete Button (Borderless Red) */}
                  <button
                    onClick={() => handleDeleteFaq(item.id, item.question)}
                    title="Delete FAQ"
                    aria-label="Delete FAQ"
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#f87171',
                      padding: '5px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                      opacity: 0.9,
                    }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLElement).style.color = '#ef4444';
                      (e.currentTarget as HTMLElement).style.transform = 'scale(1.15)';
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLElement).style.color = '#f87171';
                      (e.currentTarget as HTMLElement).style.transform = 'scale(1)';
                    }}
                  >
                    <TrashIcon size={15} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      <AnimatePresence>
        {isAddingNew && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 99999,
              background: 'rgba(0, 0, 0, 0.75)',
              backdropFilter: 'blur(8px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '16px',
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              style={{
                background: '#0b1115',
                border: '1px solid rgba(52, 211, 153, 0.25)',
                borderRadius: '18px',
                width: '100%',
                maxWidth: '640px',
                padding: '28px',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.75)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#ffffff', margin: 0 }}>
                    {editingFaq ? 'Edit FAQ Item' : `Add New FAQ to ${currentPage?.label}`}
                  </h3>
                  <p style={{ color: '#94a3b8', fontSize: '13px', margin: '4px 0 0' }}>
                    {currentPage?.route}
                  </p>
                </div>
                <button
                  onClick={closeForm}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#94a3b8',
                    fontSize: '20px',
                    cursor: 'pointer',
                    padding: '4px 8px',
                  }}
                >
                  ✕
                </button>
              </div>

              {formError && (
                <div
                  style={{
                    background: 'rgba(239, 68, 68, 0.15)',
                    border: '1px solid rgba(239, 68, 68, 0.35)',
                    color: '#fca5a5',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    fontSize: '13px',
                    marginBottom: '16px',
                  }}
                >
                  {formError}
                </div>
              )}

              <form onSubmit={handleSaveForm}>
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#cbd5e1', marginBottom: '6px' }}>
                    Question <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. What is the typical MOQ for custom orders?"
                    value={formQuestion}
                    onChange={(e) => setFormQuestion(e.target.value)}
                    style={{
                      width: '100%',
                      background: 'rgba(15, 23, 42, 0.8)',
                      border: '1px solid rgba(255, 255, 255, 0.15)',
                      borderRadius: '10px',
                      padding: '12px 14px',
                      color: '#ffffff',
                      fontSize: '14px',
                      outline: 'none',
                    }}
                  />
                </div>

                <div style={{ marginBottom: '22px' }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#cbd5e1', marginBottom: '6px' }}>
                    Answer <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <textarea
                    required
                    rows={5}
                    placeholder="Provide a clear, detailed commercial answer for international buyers and brand owners..."
                    value={formAnswer}
                    onChange={(e) => setFormAnswer(e.target.value)}
                    style={{
                      width: '100%',
                      background: 'rgba(15, 23, 42, 0.8)',
                      border: '1px solid rgba(255, 255, 255, 0.15)',
                      borderRadius: '10px',
                      padding: '12px 14px',
                      color: '#ffffff',
                      fontSize: '14px',
                      outline: 'none',
                      lineHeight: 1.5,
                      resize: 'vertical',
                    }}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={closeForm}
                    disabled={isPending}
                    style={{
                      padding: '10px 18px',
                      background: 'rgba(255, 255, 255, 0.08)',
                      border: '1px solid rgba(255, 255, 255, 0.12)',
                      color: '#cbd5e1',
                      borderRadius: '10px',
                      fontWeight: 600,
                      fontSize: '13.5px',
                      cursor: 'pointer',
                    }}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={isPending}
                    style={{
                      padding: '10px 22px',
                      background: '#00e599',
                      border: 'none',
                      color: '#070b0d',
                      borderRadius: '10px',
                      fontWeight: 700,
                      fontSize: '13.5px',
                      cursor: isPending ? 'wait' : 'pointer',
                      boxShadow: '0 4px 14px rgba(0, 229, 153, 0.3)',
                    }}
                  >
                    {isPending ? 'Saving...' : editingFaq ? 'Save Changes' : 'Add FAQ'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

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
              maxWidth: '460px',
              width: '100%',
              padding: '24px',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.85)',
            }}
          >
            <h3 style={{ margin: '0 0 8px', fontSize: '17px', fontWeight: 800, color: '#ffffff' }}>
              Delete FAQ Item?
            </h3>
            <p style={{ margin: '0 0 18px', fontSize: '13px', color: '#94a3b8', lineHeight: 1.5 }}>
              &ldquo;{deleteTarget.question}&rdquo; will be removed permanently from Supabase and the live website.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '8px',
                  background: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  color: '#cbd5e1',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteFaq}
                style={{
                  padding: '8px 18px',
                  borderRadius: '8px',
                  background: '#ef4444',
                  border: 'none',
                  color: '#ffffff',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Delete FAQ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
