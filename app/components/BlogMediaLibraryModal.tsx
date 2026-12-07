"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { SearchIcon, TrashIcon, EditIcon, PlusIcon } from './AdminIcons';

export const MEDIA_CATEGORIES = [
  'Factory',
  'Manufacturing Process',
  'CAD / Pattern Making',
  'Fabric Cutting',
  'Stitching',
  'Quality Control',
  'Packing & Export',
  'Sportswear',
  'Activewear',
  'Boxing Gear',
  'Hoodies & Streetwear',
  'Tracksuits',
  'Other',
] as const;

export interface BlogMediaItem {
  id: string;
  file_name: string;
  storage_path: string;
  public_url: string;
  category: string;
  alt_text: string;
  caption: string;
  mime_type: string;
  file_size: number;
  created_at: string;
  updated_at: string;
}

interface BlogMediaLibraryProps {
  isModal?: boolean;
  onSelect?: (item: BlogMediaItem) => void;
  onClose?: () => void;
  onNotify?: (msg: string, type?: 'success' | 'error') => void;
}

export default function BlogMediaLibraryModal({
  isModal = false,
  onSelect,
  onClose,
  onNotify,
}: BlogMediaLibraryProps) {
  const [items, setItems] = useState<BlogMediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 12;

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [uploadCategory, setUploadCategory] = useState<string>('Factory');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const [editingItem, setEditingItem] = useState<BlogMediaItem | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<BlogMediaItem | null>(null);
  const [deleteBlockedRefs, setDeleteBlockedRefs] = useState<Array<{ id: string; slug: string; title: string; status: string }>>([]);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const notify = (msg: string, type: 'success' | 'error' = 'success') => {
    if (onNotify) onNotify(msg, type);
  };

  const fetchMedia = useCallback(async (targetPage = page) => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        page: String(targetPage),
        limit: String(limit),
        category: categoryFilter,
        search,
      });
      const res = await fetch(`/api/blog-media?${qs.toString()}`);
      if (res.status === 401) {
        window.location.href = '/admin/login';
        return;
      }
      const json = await res.json();
      if (res.ok && json.success) {
        setItems(json.items || []);
        setTotal(json.total || 0);
      } else {
        notify(json.error || 'Failed to load media library', 'error');
      }
    } catch (err: any) {
      notify(err?.message || 'Network error loading media', 'error');
    } finally {
      setLoading(false);
    }
  }, [page, categoryFilter, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchMedia(page);
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchMedia, page]);

  const handleFilesSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    const formData = new FormData();
    formData.append('category', uploadCategory);
    Array.from(fileList).forEach((file) => {
      formData.append('files', file);
    });

    setUploading(true);
    setUploadProgress(5);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/blog-media', true);

    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable) {
        const pct = Math.min(95, Math.round((ev.loaded / ev.total) * 100));
        setUploadProgress(pct);
      }
    };

    xhr.onload = () => {
      setUploading(false);
      setUploadProgress(0);
      if (fileInputRef.current) fileInputRef.current.value = '';

      if (xhr.status === 401) {
        window.location.href = '/admin/login';
        return;
      }

      try {
        const json = JSON.parse(xhr.responseText || '{}');
        if (xhr.status >= 200 && xhr.status < 300 && json.success) {
          const uploadedCount = Array.isArray(json.items) ? json.items.length : 1;
          const errCount = Array.isArray(json.errors) ? json.errors.length : 0;
          notify(
            errCount > 0
              ? `Uploaded ${uploadedCount} image(s), ${errCount} failed: ${json.errors[0]?.error}`
              : `Uploaded ${uploadedCount} image(s) to Media Library!`,
            errCount > 0 ? 'error' : 'success'
          );
          setPage(1);
          fetchMedia(1);
        } else {
          notify(json.error || 'Upload failed', 'error');
        }
      } catch {
        notify('Invalid server response during upload', 'error');
      }
    };

    xhr.onerror = () => {
      setUploading(false);
      setUploadProgress(0);
      notify('Network error during upload', 'error');
    };

    xhr.send(formData);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    setSavingEdit(true);

    try {
      const res = await fetch(`/api/blog-media/${editingItem.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          alt_text: editingItem.alt_text,
          caption: editingItem.caption,
          category: editingItem.category,
        }),
      });
      if (res.status === 401) {
        window.location.href = '/admin/login';
        return;
      }
      const json = await res.json();
      if (!res.ok || !json.success) {
        notify(json.error || 'Failed to update metadata', 'error');
        return;
      }
      setItems((prev) => prev.map((it) => (it.id === editingItem.id ? json.data : it)));
      setEditingItem(null);
      notify('Image metadata updated!');
    } catch (err: any) {
      notify(err?.message || 'Error updating metadata', 'error');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async (item: BlogMediaItem, force = false) => {
    try {
      const res = await fetch(`/api/blog-media/${item.id}${force ? '?force=true' : ''}`, {
        method: 'DELETE',
      });
      if (res.status === 401) {
        window.location.href = '/admin/login';
        return;
      }
      const json = await res.json();
      if (res.status === 409 && json.blocked) {
        setDeleteTarget(item);
        setDeleteBlockedRefs(json.references || []);
        return;
      }
      if (!res.ok || !json.success) {
        notify(json.error || 'Failed to delete image', 'error');
        return;
      }
      setDeleteTarget(null);
      setDeleteBlockedRefs([]);
      setItems((prev) => prev.filter((it) => it.id !== item.id));
      setTotal((t) => Math.max(0, t - 1));
      notify('Image deleted from Storage and Media Library.');
    } catch (err: any) {
      notify(err?.message || 'Error deleting image', 'error');
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / limit));

  const content = (
    <div style={{ color: '#e2e8f0' }}>
      {/* Top Upload & Search Controls */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '12px',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: '#0d1316',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '12px',
          padding: '14px 16px',
          marginBottom: '14px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: '1 1 240px' }}>
          <SearchIcon size={14} style={{ color: '#64748b' }} />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search filename, alt text, or caption..."
            style={{
              width: '100%',
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: '#ffffff',
              fontSize: '13px',
            }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <select
            value={uploadCategory}
            onChange={(e) => setUploadCategory(e.target.value)}
            aria-label="Upload Category"
            style={{
              background: '#11171a',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: '8px',
              padding: '8px 10px',
              color: '#e2e8f0',
              fontSize: '12px',
            }}
          >
            {MEDIA_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
            multiple
            onChange={handleFilesSelected}
            style={{ display: 'none' }}
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.24), rgba(5, 150, 105, 0.32))',
              border: '1px solid rgba(52, 211, 153, 0.45)',
              color: '#ffffff',
              padding: '8px 16px',
              borderRadius: '8px',
              fontSize: '12.5px',
              fontWeight: 700,
              cursor: uploading ? 'wait' : 'pointer',
            }}
          >
            <PlusIcon size={13} />
            <span>{uploading ? `Uploading ${uploadProgress}%...` : 'Upload Image(s)'}</span>
          </button>
        </div>
      </div>

      {uploading && (
        <div style={{ marginBottom: '12px', background: '#090d0f', borderRadius: '999px', height: '6px', overflow: 'hidden' }}>
          <div style={{ width: `${uploadProgress}%`, height: '100%', background: '#00e599', transition: 'width 0.15s ease' }} />
        </div>
      )}

      {/* Category Filter Pills */}
      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '16px' }}>
        {['All', ...MEDIA_CATEGORIES].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => {
              setCategoryFilter(cat);
              setPage(1);
            }}
            style={{
              padding: '5px 11px',
              borderRadius: '9999px',
              fontSize: '11px',
              fontWeight: 700,
              border: categoryFilter === cat ? '1px solid rgba(0, 229, 153, 0.4)' : '1px solid rgba(255, 255, 255, 0.08)',
              background: categoryFilter === cat ? 'rgba(0, 229, 153, 0.15)' : '#090d0f',
              color: categoryFilter === cat ? '#00e599' : '#94a3b8',
              cursor: 'pointer',
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Media Grid */}
      {loading ? (
        <div style={{ padding: '48px', textAlign: 'center', color: '#94a3b8', fontSize: '13px' }}>
          Loading Media Library from Supabase Storage...
        </div>
      ) : items.length === 0 ? (
        <div style={{ padding: '48px', textAlign: 'center', color: '#64748b', fontSize: '13px', background: '#0d1316', borderRadius: '12px', border: '1px dashed rgba(255,255,255,0.1)' }}>
          No images found. Upload JPG, PNG, or WebP factory images (max 10 MB) above.
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
            gap: '14px',
          }}
        >
          {items.map((item) => (
            <div
              key={item.id}
              style={{
                background: '#0d1316',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '12px',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div style={{ position: 'relative', aspectRatio: '16 / 10', background: '#050809' }}>
                <img
                  src={item.public_url}
                  alt={item.alt_text || item.file_name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <span
                  style={{
                    position: 'absolute',
                    top: '8px',
                    left: '8px',
                    background: 'rgba(7, 11, 13, 0.85)',
                    color: '#00e599',
                    fontSize: '10px',
                    fontWeight: 700,
                    padding: '3px 8px',
                    borderRadius: '999px',
                    border: '1px solid rgba(0, 229, 153, 0.25)',
                  }}
                >
                  {item.category}
                </span>
              </div>

              <div style={{ padding: '10px 12px', flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ fontSize: '12px', fontWeight: 700, color: '#ffffff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={item.file_name}>
                  {item.file_name}
                </div>
                <div style={{ fontSize: '11px', color: item.alt_text ? '#94a3b8' : '#fbbf24', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {item.alt_text ? `Alt: ${item.alt_text}` : 'Missing alt text'}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto', paddingTop: '6px', gap: '6px' }}>
                  {onSelect ? (
                    <button
                      type="button"
                      onClick={() => onSelect(item)}
                      style={{
                        flex: 1,
                        background: '#00e599',
                        color: '#070b0d',
                        border: 'none',
                        borderRadius: '6px',
                        padding: '6px 10px',
                        fontSize: '11.5px',
                        fontWeight: 800,
                        cursor: 'pointer',
                      }}
                    >
                      Select Image
                    </button>
                  ) : (
                    <span style={{ fontSize: '10.5px', color: '#64748b' }}>
                      {(item.file_size / 1024).toFixed(0)} KB
                    </span>
                  )}

                  <div style={{ display: 'flex', gap: '4px' }}>
                    <button
                      type="button"
                      onClick={() => setEditingItem({ ...item })}
                      title="Edit Alt Text & Caption"
                      style={{
                        background: 'rgba(56, 189, 248, 0.12)',
                        color: '#38bdf8',
                        border: '1px solid rgba(56, 189, 248, 0.25)',
                        borderRadius: '6px',
                        padding: '5px 7px',
                        cursor: 'pointer',
                        display: 'inline-flex',
                      }}
                    >
                      <EditIcon size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      title="Delete Image"
                      style={{
                        background: 'rgba(248, 113, 113, 0.12)',
                        color: '#f87171',
                        border: '1px solid rgba(248, 113, 113, 0.25)',
                        borderRadius: '6px',
                        padding: '5px 7px',
                        cursor: 'pointer',
                        display: 'inline-flex',
                      }}
                    >
                      <TrashIcon size={12} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '12px', marginTop: '18px' }}>
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            style={{
              padding: '6px 12px',
              borderRadius: '6px',
              background: '#0d1316',
              border: '1px solid rgba(255,255,255,0.1)',
              color: page <= 1 ? '#475569' : '#e2e8f0',
              fontSize: '12px',
              cursor: page <= 1 ? 'not-allowed' : 'pointer',
            }}
          >
            Prev
          </button>
          <span style={{ fontSize: '12px', color: '#94a3b8' }}>
            Page {page} of {totalPages} ({total} images)
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            style={{
              padding: '6px 12px',
              borderRadius: '6px',
              background: '#0d1316',
              border: '1px solid rgba(255,255,255,0.1)',
              color: page >= totalPages ? '#475569' : '#e2e8f0',
              fontSize: '12px',
              cursor: page >= totalPages ? 'not-allowed' : 'pointer',
            }}
          >
            Next
          </button>
        </div>
      )}

      {/* Edit Metadata Modal */}
      {editingItem && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.78)', backdropFilter: 'blur(6px)', display: 'grid', placeItems: 'center', zIndex: 100001, padding: '20px' }}>
          <div style={{ background: '#11171a', borderRadius: '14px', border: '1px solid rgba(56, 189, 248, 0.35)', maxWidth: '460px', width: '100%', padding: '22px' }}>
            <h3 style={{ margin: '0 0 14px', fontSize: '16px', fontWeight: 800, color: '#ffffff' }}>
              Edit Image Metadata
            </h3>
            <form onSubmit={handleSaveEdit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#94a3b8', marginBottom: '5px' }}>Category</label>
                <select
                  value={editingItem.category}
                  onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })}
                  style={{ width: '100%', padding: '9px 10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.12)', background: '#090d0f', color: '#fff', fontSize: '13px' }}
                >
                  {MEDIA_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#94a3b8', marginBottom: '5px' }}>Alt Text (SEO &amp; Accessibility)</label>
                <input
                  type="text"
                  value={editingItem.alt_text}
                  onChange={(e) => setEditingItem({ ...editingItem, alt_text: e.target.value })}
                  placeholder="Descriptive alt text for search engines..."
                  style={{ width: '100%', padding: '9px 10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.12)', background: '#090d0f', color: '#fff', fontSize: '13px' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#94a3b8', marginBottom: '5px' }}>Caption</label>
                <input
                  type="text"
                  value={editingItem.caption}
                  onChange={(e) => setEditingItem({ ...editingItem, caption: e.target.value })}
                  placeholder="Optional caption shown below image..."
                  style={{ width: '100%', padding: '9px 10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.12)', background: '#090d0f', color: '#fff', fontSize: '13px' }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  style={{ padding: '8px 14px', borderRadius: '8px', background: 'rgba(255,255,255,0.08)', border: 'none', color: '#cbd5e1', fontSize: '12.5px', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  style={{ padding: '8px 18px', borderRadius: '8px', background: '#00e599', border: 'none', color: '#070b0d', fontSize: '12.5px', fontWeight: 800, cursor: savingEdit ? 'wait' : 'pointer' }}
                >
                  {savingEdit ? 'Saving...' : 'Save Metadata'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Safe Delete Confirmation Modal */}
      {deleteTarget && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(6px)', display: 'grid', placeItems: 'center', zIndex: 100001, padding: '20px' }}>
          <div style={{ background: '#11171a', borderRadius: '14px', border: '1px solid rgba(248, 113, 113, 0.4)', maxWidth: '460px', width: '100%', padding: '24px' }}>
            <h3 style={{ margin: '0 0 8px', fontSize: '16px', fontWeight: 800, color: '#ffffff' }}>
              {deleteBlockedRefs.length > 0 ? 'Image Used in Published Blogs!' : 'Delete Image?'}
            </h3>
            {deleteBlockedRefs.length > 0 ? (
              <div style={{ fontSize: '13px', color: '#fbbf24', marginBottom: '16px', lineHeight: 1.5 }}>
                This image is currently referenced in {deleteBlockedRefs.length} published article(s):
                <ul style={{ margin: '8px 0 0', paddingLeft: '18px', color: '#e2e8f0' }}>
                  {deleteBlockedRefs.map((r) => (
                    <li key={r.id}>{r.title} (/blog/{r.slug})</li>
                  ))}
                </ul>
                <p style={{ marginTop: '10px', color: '#94a3b8' }}>
                  Deleting it now will break images in those live articles unless you replace them first.
                </p>
              </div>
            ) : (
              <p style={{ margin: '0 0 18px', fontSize: '13px', color: '#94a3b8', lineHeight: 1.5 }}>
                &ldquo;{deleteTarget.file_name}&rdquo; will be permanently removed from Supabase Storage and the Media Library.
              </p>
            )}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={() => {
                  setDeleteTarget(null);
                  setDeleteBlockedRefs([]);
                }}
                style={{ padding: '8px 14px', borderRadius: '8px', background: 'rgba(255,255,255,0.08)', border: 'none', color: '#cbd5e1', fontSize: '12.5px', cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDelete(deleteTarget, deleteBlockedRefs.length > 0)}
                style={{ padding: '8px 16px', borderRadius: '8px', background: '#ef4444', border: 'none', color: '#ffffff', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer' }}
              >
                {deleteBlockedRefs.length > 0 ? 'Force Delete Anyway' : 'Delete Image'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  if (!isModal) {
    return content;
  }

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.82)', backdropFilter: 'blur(6px)', display: 'grid', placeItems: 'center', zIndex: 100000, padding: '20px' }}>
      <div style={{ background: '#11171a', borderRadius: '16px', border: '1px solid rgba(0, 229, 153, 0.3)', maxWidth: '960px', width: '100%', maxHeight: '88vh', overflowY: 'auto', padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: '#ffffff' }}>
            Blog Media Library
          </h2>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              style={{ background: 'rgba(255,255,255,0.08)', border: 'none', color: '#cbd5e1', padding: '6px 12px', borderRadius: '8px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
            >
              Close
            </button>
          )}
        </div>
        {content}
      </div>
    </div>
  );
}
