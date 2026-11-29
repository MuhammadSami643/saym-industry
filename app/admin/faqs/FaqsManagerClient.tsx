"use client";

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { PageFaqConfig, FaqItem } from '@/app/lib/faqs';
import { ExternalLinkIcon, PlusIcon } from '@/app/components/AdminIcons';

interface FaqsManagerClientProps {
  initialPages: PageFaqConfig[];
  initialFaqs: Record<string, FaqItem[]>;
}

export default function FaqsManagerClient({
  initialPages,
  initialFaqs,
}: FaqsManagerClientProps) {
  const [pages] = useState<PageFaqConfig[]>(initialPages);
  const [faqsByPage, setFaqsByPage] = useState<Record<string, FaqItem[]>>(initialFaqs);
  const [selectedPageKey, setSelectedPageKey] = useState<string>(initialPages[0]?.key || 'home');
  const [searchQuery, setSearchQuery] = useState('');
  const [isPending, startTransition] = useTransition();

  // Modal / Form state for Add/Edit
  const [editingFaq, setEditingFaq] = useState<FaqItem | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [formQuestion, setFormQuestion] = useState('');
  const [formAnswer, setFormAnswer] = useState('');
  const [formError, setFormError] = useState('');

  // Toast state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3500);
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

  // Delete FAQ
  const handleDeleteFaq = async (id: string | undefined, question: string) => {
    if (!id) return;
    if (!window.confirm(`Are you sure you want to delete this FAQ?\n\n"${question}"`)) {
      return;
    }

    startTransition(async () => {
      try {
        const updatedList = currentFaqs.filter((f) => f.id !== id);
        const saved = await persistFaqs(selectedPageKey, updatedList);
        setFaqsByPage((prev) => ({
          ...prev,
          [selectedPageKey]: saved,
        }));
        showToast('FAQ deleted successfully.');
      } catch (err) {
        // Handled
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
      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            style={{
              position: 'fixed',
              top: '24px',
              right: '28px',
              zIndex: 999999,
              background: toast.type === 'error' ? 'rgba(239, 68, 68, 0.95)' : 'rgba(16, 185, 129, 0.95)',
              color: '#ffffff',
              padding: '12px 20px',
              borderRadius: '10px',
              fontWeight: 600,
              fontSize: '14px',
              boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              backdropFilter: 'blur(8px)',
            }}
          >
            <span>{toast.type === 'error' ? '⚠️' : '✓'}</span>
            <span>{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Header & Page Selector Card */}
      <div
        style={{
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
              Manage, edit, reorder, and add FAQs for every page on Bin Rasool Enterprises. Changes saved here reflect instantly on the live website.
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
          {/* Main Dropdown */}
          <div>
            <label style={{ display: 'block', fontSize: '11px', textTransform: 'uppercase', color: '#94a3b8', fontWeight: 800, marginBottom: '6px', letterSpacing: '0.05em' }}>
              Select Website Page
            </label>
            <div style={{ position: 'relative' }}>
              <select
                value={selectedPageKey}
                onChange={(e) => {
                  setSelectedPageKey(e.target.value);
                  setSearchQuery('');
                }}
                style={{
                  width: '100%',
                  background: '#0f172a',
                  color: '#ffffff',
                  border: '1px solid rgba(52, 211, 153, 0.35)',
                  borderRadius: '10px',
                  padding: '10px 14px',
                  fontSize: '14px',
                  fontWeight: 600,
                  outline: 'none',
                  cursor: 'pointer',
                  appearance: 'none',
                  WebkitAppearance: 'none',
                }}
              >
                {pages.map((p) => {
                  const count = faqsByPage[p.key]?.length || 0;
                  return (
                    <option key={p.key} value={p.key}>
                      {p.label} ({p.route}) — {count} FAQs
                    </option>
                  );
                })}
              </select>
              <span
                style={{
                  position: 'absolute',
                  right: '14px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  pointerEvents: 'none',
                  color: '#34d399',
                  fontSize: '12px',
                }}
              >
                ▼
              </span>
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
            {currentPage?.label} <span style={{ color: '#38bdf8', fontSize: '13.5px', fontWeight: 500 }}>({currentPage?.route})</span>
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
                        background: 'rgba(56, 189, 248, 0.15)',
                        color: '#38bdf8',
                        fontSize: '11px',
                        fontWeight: 800,
                        padding: '2px 8px',
                        borderRadius: '6px',
                        border: '1px solid rgba(56, 189, 248, 0.25)',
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

                {/* Actions Button Group */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                  {/* Move Up */}
                  <button
                    onClick={() => handleMoveUp(idx)}
                    disabled={idx === 0}
                    title="Move Question Up"
                    style={{
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      color: idx === 0 ? '#475569' : '#cbd5e1',
                      borderRadius: '8px',
                      padding: '6px 9px',
                      cursor: idx === 0 ? 'not-allowed' : 'pointer',
                      fontSize: '12px',
                    }}
                  >
                    ▲
                  </button>

                  {/* Move Down */}
                  <button
                    onClick={() => handleMoveDown(idx)}
                    disabled={idx === currentFaqs.length - 1}
                    title="Move Question Down"
                    style={{
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      color: idx === currentFaqs.length - 1 ? '#475569' : '#cbd5e1',
                      borderRadius: '8px',
                      padding: '6px 9px',
                      cursor: idx === currentFaqs.length - 1 ? 'not-allowed' : 'pointer',
                      fontSize: '12px',
                    }}
                  >
                    ▼
                  </button>

                  {/* Edit */}
                  <button
                    onClick={() => openEditModal(item)}
                    title="Edit FAQ"
                    style={{
                      background: 'rgba(56, 189, 248, 0.12)',
                      border: '1px solid rgba(56, 189, 248, 0.3)',
                      color: '#38bdf8',
                      borderRadius: '8px',
                      padding: '6px 12px',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    ✎ Edit
                  </button>

                  {/* Delete */}
                  <button
                    onClick={() => handleDeleteFaq(item.id, item.question)}
                    title="Delete FAQ"
                    style={{
                      background: 'rgba(239, 68, 68, 0.12)',
                      border: '1px solid rgba(239, 68, 68, 0.3)',
                      color: '#f87171',
                      borderRadius: '8px',
                      padding: '6px 12px',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    🗑 Delete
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
    </div>
  );
}
