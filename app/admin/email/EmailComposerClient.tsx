"use client";

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowRightIcon, MailIcon, SendIcon, SparklesIcon, PlusIcon, TrashIcon, EditIcon } from '@/app/components/AdminIcons';

export interface BuyerContact {
  id?: string;
  name: string;
  email: string;
  company?: string;
  country?: string;
}

interface EmailGroupMember {
  email: string;
  name?: string;
}

interface EmailGroup {
  id: string;
  name: string;
  description?: string;
  members: EmailGroupMember[];
  createdAt: string;
  updatedAt: string;
}

interface EmailComposerClientProps {
  initialBuyers: BuyerContact[];
}

const SENDER_OPTIONS = [
  { id: 'sales' as const, email: 'sales@binrasoolenterprises.com', label: 'Sales Desk (sales@binrasoolenterprises.com)' },
  { id: 'info' as const, email: 'info@binrasoolenterprises.com', label: 'General Info (info@binrasoolenterprises.com)' },
  { id: 'noreply' as const, email: 'noreply@binrasoolenterprises.com', label: 'No-Reply (noreply@binrasoolenterprises.com)' },
];

const EMAIL_GROUPS_SQL = `CREATE TABLE IF NOT EXISTS public.email_groups (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);`;

const PRESETS = [
  {
    name: 'Quotation',
    subject: 'Manufacturing Quotation & Production Timeline - Bin Rasool Enterprises',
    content: `Dear Partner,

Thank you for your inquiry with Bin Rasool Enterprises. We have reviewed your tech pack specifications and volume requirements.

We are pleased to confirm that our Sialkot manufacturing floor can accommodate your order with our standard AQL 2.5 quality control standards, custom private label woven labels and custom polybag packaging.

Please review your quotation details and let us know your preferred delivery schedule so our sampling team can initiate the pre-production prototype.`,
    buttonText: 'CONTACT FACTORY DESK',
    buttonUrl: '/contact-us',
  },
  {
    name: 'Update',
    subject: 'Factory Production Update - Batch Progress Report',
    content: `Hello Team,

This is a progress update from the Bin Rasool Enterprises production line regarding your active apparel run.

Your fabric lots have completed inspection and have moved into pattern cutting and stitching. All embroidery and custom screen print proofs have successfully passed our quality benchmark.

We anticipate final pressing, QC audit and export packing clearance within the next 4 business days.`,
    buttonText: 'TRACK PRODUCTION STAGES',
    buttonUrl: '/track-order',
  },
  {
    name: 'Feedback',
    subject: 'Sample Inspection & Feedback Request',
    content: `Dear Client,

Your physical pre-production sample pack has been dispatched via express courier (DHL, UPS or FedEx).

Once you have inspected the fabric drape, seam strength, sizing fit and embroidery placement, please share your feedback or sign off so our factory floor can proceed with the bulk cutting run.

Feel free to reply directly to this email or connect with our production head on WhatsApp.`,
    buttonText: 'CONFIRM SAMPLE FEEDBACK',
    buttonUrl: '/contact-us',
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.06 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' as const } },
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  background: '#090d0f',
  border: '1px solid rgba(255, 255, 255, 0.1)',
  borderRadius: '8px',
  padding: '10px 14px',
  fontSize: '13px',
  color: '#ffffff',
  outline: 'none',
  boxSizing: 'border-box',
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '11px',
  fontWeight: 800,
  textTransform: 'uppercase',
  color: '#cbd5e1',
  marginBottom: '6px',
  letterSpacing: '0.05em',
};

function parseEmailsFromInput(raw: string): EmailGroupMember[] {
  const parts = raw
    .split(/[\n,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const out: EmailGroupMember[] = [];
  for (const p of parts) {
    const email = p.toLowerCase();
    if (email.includes('@') && email.includes('.')) {
      out.push({ email });
    }
  }
  return out;
}

export default function EmailComposerClient({ initialBuyers }: EmailComposerClientProps) {
  const searchParams = useSearchParams();
  const queryEmail = searchParams.get('email') || '';
  const queryName = searchParams.get('name') || '';
  const querySubject = searchParams.get('subject') || '';

  const [buyers] = useState<BuyerContact[]>(() => initialBuyers || []);

  // Sender & Reply-To selection (default: send from noreply@, replies go to sales@)
  const [senderAccount, setSenderAccount] = useState<'sales' | 'info' | 'noreply'>('noreply');
  const [replyToEmail, setReplyToEmail] = useState<string>('sales@binrasoolenterprises.com');
  const [replyToCustom, setReplyToCustom] = useState(false);

  // Audience mode: all | group | manual
  const [targetAudience, setTargetAudience] = useState<'all' | 'group' | 'manual'>(
    queryEmail ? 'manual' : 'all'
  );

  // Manual recipients list (user can pick existing buyer OR type any custom email)
  const [manualRecipients, setManualRecipients] = useState<BuyerContact[]>(() =>
    queryEmail ? [{ name: queryName || 'Valued Buyer', email: queryEmail.toLowerCase() }] : []
  );
  const [manualEmailInput, setManualEmailInput] = useState('');
  const [manualNameInput, setManualNameInput] = useState('');
  const [pickBuyerEmail, setPickBuyerEmail] = useState('');

  // Email Groups state
  const [groups, setGroups] = useState<EmailGroup[]>([]);
  const [selectedGroupId, setSelectedGroupId] = useState<string>('');
  const [groupsMissingTable, setGroupsMissingTable] = useState(false);
  const [showGroupsModal, setShowGroupsModal] = useState(false);
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null);
  const [groupName, setGroupName] = useState('');
  const [groupDesc, setGroupDesc] = useState('');
  const [groupMembers, setGroupMembers] = useState<EmailGroupMember[]>([]);
  const [groupMemberInput, setGroupMemberInput] = useState('');
  const [groupSaving, setGroupSaving] = useState(false);

  // Custom confirm modal for deleting groups
  const [deleteTarget, setDeleteTarget] = useState<EmailGroup | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  // Message fields
  const [subject, setSubject] = useState(querySubject || 'Manufacturing Quotation - Bin Rasool Enterprises');
  const [content, setContent] = useState(PRESETS[0].content);
  const [buttonText, setButtonText] = useState(PRESETS[0].buttonText);
  const [buttonUrl, setButtonUrl] = useState(PRESETS[0].buttonUrl);

  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (!statusMessage) return;
    const t = setTimeout(() => setStatusMessage(null), 4500);
    return () => clearTimeout(t);
  }, [statusMessage]);

  // Auto-reply email toggle & saved sender defaults state
  const [autoReplyEnabled, setAutoReplyEnabled] = useState<boolean>(true);
  const [autoReplyBusy, setAutoReplyBusy] = useState(false);
  const [savingSenderDefaults, setSavingSenderDefaults] = useState(false);

  useEffect(() => {
    fetch('/api/admin/email-settings', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.settings) {
          if (typeof data.settings.autoReplyEnabled === 'boolean') {
            setAutoReplyEnabled(data.settings.autoReplyEnabled);
          }
          if (
            data.settings.defaultSenderAccount === 'sales' ||
            data.settings.defaultSenderAccount === 'info' ||
            data.settings.defaultSenderAccount === 'noreply'
          ) {
            setSenderAccount(data.settings.defaultSenderAccount);
          }
          if (typeof data.settings.defaultReplyTo === 'string' && data.settings.defaultReplyTo.trim()) {
            setReplyToEmail(data.settings.defaultReplyTo.trim());
            setReplyToCustom(true);
          }
        }
      })
      .catch(() => {});
  }, []);

  const handleSaveSenderDefaults = async () => {
    setSavingSenderDefaults(true);
    try {
      const res = await fetch('/api/admin/email-settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          defaultSenderAccount: senderAccount,
          defaultReplyTo: replyToEmail.trim() || activeSenderEmail,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMessage({ type: 'error', text: data.error || 'Could not save default sender settings.' });
        return;
      }
      setStatusMessage({
        type: 'success',
        text: `✓ Saved defaults: Send from ${activeSenderEmail}, Reply-To ${replyToEmail.trim() || activeSenderEmail}.`,
      });
    } catch {
      setStatusMessage({ type: 'error', text: 'Network error saving default sender settings.' });
    } finally {
      setSavingSenderDefaults(false);
    }
  };

  const handleToggleAutoReply = async () => {
    const next = !autoReplyEnabled;
    setAutoReplyBusy(true);
    try {
      const res = await fetch('/api/admin/email-settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ autoReplyEnabled: next }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMessage({ type: 'error', text: data.error || 'Could not update auto-reply setting.' });
        return;
      }
      setAutoReplyEnabled(data.settings.autoReplyEnabled);
      setStatusMessage({
        type: 'success',
        text: data.settings.autoReplyEnabled
          ? '✓ Auto-reply confirmation email is now ON (buyers will get automatic emails on inquiry).'
          : '✓ Auto-reply confirmation email is now OFF (only you receive admin notifications).',
      });
    } catch {
      setStatusMessage({ type: 'error', text: 'Network error updating auto-reply setting.' });
    } finally {
      setAutoReplyBusy(false);
    }
  };

  const activeSenderEmail = useMemo(
    () => SENDER_OPTIONS.find((s) => s.id === senderAccount)?.email || 'sales@binrasoolenterprises.com',
    [senderAccount]
  );

  const loadGroups = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/email-groups', { cache: 'no-store' });
      const data = await res.json();
      if (data.missingTable) {
        setGroupsMissingTable(true);
        setGroups([]);
        return;
      }
      if (res.ok && Array.isArray(data.groups)) {
        setGroupsMissingTable(false);
        setGroups(data.groups);
        setSelectedGroupId((prev) => prev || (data.groups[0]?.id || ''));
      }
    } catch {
      // ignore transient errors on initial load
    }
  }, []);

  useEffect(() => {
    loadGroups();
  }, [loadGroups]);

  useEffect(() => {
    if (queryEmail) {
      setTargetAudience('manual');
      setManualRecipients((prev) => {
        const lower = queryEmail.toLowerCase();
        if (prev.some((r) => r.email.toLowerCase() === lower)) return prev;
        return [...prev, { name: queryName || 'Valued Buyer', email: lower }];
      });
    }
    if (querySubject) {
      setSubject(querySubject);
    }
  }, [queryEmail, queryName, querySubject]);

  const handleSenderChange = (next: 'sales' | 'info' | 'noreply') => {
    setSenderAccount(next);
    if (!replyToCustom) {
      setReplyToEmail(next === 'info' ? 'info@binrasoolenterprises.com' : 'sales@binrasoolenterprises.com');
    }
  };

  const selectedGroup = useMemo(
    () => groups.find((g) => g.id === selectedGroupId) || null,
    [groups, selectedGroupId]
  );

  const activeRecipients: BuyerContact[] = useMemo(() => {
    if (targetAudience === 'all') return buyers;
    if (targetAudience === 'group') {
      return (selectedGroup?.members || []).map((m) => ({
        email: m.email,
        name: m.name || m.email.split('@')[0],
      }));
    }
    return manualRecipients;
  }, [targetAudience, buyers, selectedGroup, manualRecipients]);

  const addManualRecipient = () => {
    const parsed = parseEmailsFromInput(manualEmailInput);
    if (parsed.length === 0) {
      setStatusMessage({ type: 'error', text: 'Please enter a valid email address.' });
      return;
    }
    setManualRecipients((prev) => {
      const existing = new Set(prev.map((r) => r.email.toLowerCase()));
      const additions: BuyerContact[] = [];
      for (const p of parsed) {
        if (!existing.has(p.email)) {
          existing.add(p.email);
          additions.push({
            email: p.email,
            name: parsed.length === 1 && manualNameInput.trim() ? manualNameInput.trim() : p.email.split('@')[0],
          });
        }
      }
      return [...prev, ...additions];
    });
    setManualEmailInput('');
    setManualNameInput('');
    setStatusMessage(null);
  };

  const addExistingBuyerToManual = (email: string) => {
    if (!email) return;
    const found = buyers.find((b) => b.email.toLowerCase() === email.toLowerCase());
    if (!found) return;
    setManualRecipients((prev) =>
      prev.some((r) => r.email.toLowerCase() === found.email.toLowerCase()) ? prev : [...prev, found]
    );
    setPickBuyerEmail('');
  };

  const openCreateGroup = () => {
    setEditingGroupId(null);
    setGroupName('');
    setGroupDesc('');
    setGroupMembers([]);
    setGroupMemberInput('');
    setShowGroupsModal(true);
  };

  const openEditGroup = (g: EmailGroup) => {
    setEditingGroupId(g.id);
    setGroupName(g.name);
    setGroupDesc(g.description || '');
    setGroupMembers(g.members || []);
    setGroupMemberInput('');
    setShowGroupsModal(true);
  };

  const addEmailsToGroupDraft = () => {
    const parsed = parseEmailsFromInput(groupMemberInput);
    if (parsed.length === 0) return;
    setGroupMembers((prev) => {
      const existing = new Set(prev.map((m) => m.email.toLowerCase()));
      const next = [...prev];
      for (const p of parsed) {
        if (!existing.has(p.email)) {
          existing.add(p.email);
          next.push(p);
        }
      }
      return next;
    });
    setGroupMemberInput('');
  };

  const toggleBuyerInGroupDraft = (buyer: BuyerContact) => {
    const lower = buyer.email.toLowerCase();
    setGroupMembers((prev) => {
      if (prev.some((m) => m.email.toLowerCase() === lower)) {
        return prev.filter((m) => m.email.toLowerCase() !== lower);
      }
      return [...prev, { email: lower, name: buyer.name }];
    });
  };

  const handleSaveGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim()) return;
    // Auto-absorb any email left in the input box
    const extra = parseEmailsFromInput(groupMemberInput);
    const mergedMap = new Map<string, EmailGroupMember>();
    for (const m of [...groupMembers, ...extra]) {
      if (!mergedMap.has(m.email.toLowerCase())) {
        mergedMap.set(m.email.toLowerCase(), { email: m.email.toLowerCase(), name: m.name });
      }
    }
    const finalMembers = Array.from(mergedMap.values());

    setGroupSaving(true);
    try {
      const url = editingGroupId
        ? `/api/admin/email-groups/${encodeURIComponent(editingGroupId)}`
        : '/api/admin/email-groups';
      const res = await fetch(url, {
        method: editingGroupId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: groupName.trim(),
          description: groupDesc.trim(),
          members: finalMembers,
        }),
      });
      const data = await res.json();
      if (data.missingTable) {
        setGroupsMissingTable(true);
        setStatusMessage({ type: 'error', text: 'Create the email_groups table in Supabase first (SQL shown above).' });
        return;
      }
      if (!res.ok) {
        setStatusMessage({ type: 'error', text: data.error || 'Could not save group.' });
        return;
      }
      await loadGroups();
      if (data.group?.id) {
        setSelectedGroupId(data.group.id);
        setTargetAudience('group');
      }
      setStatusMessage({ type: 'success', text: `✓ ${data.message || 'Group saved.'}` });
      setEditingGroupId(null);
      setGroupName('');
      setGroupDesc('');
      setGroupMembers([]);
      setGroupMemberInput('');
    } finally {
      setGroupSaving(false);
    }
  };

  const confirmDeleteGroup = async () => {
    if (!deleteTarget) return;
    setDeleteBusy(true);
    try {
      const res = await fetch(`/api/admin/email-groups/${encodeURIComponent(deleteTarget.id)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        await loadGroups();
        if (selectedGroupId === deleteTarget.id) setSelectedGroupId('');
        setStatusMessage({ type: 'success', text: `✓ Group "${deleteTarget.name}" deleted.` });
      }
    } finally {
      setDeleteBusy(false);
      setDeleteTarget(null);
    }
  };

  const handleApplyPreset = (preset: typeof PRESETS[0]) => {
    setSubject(preset.subject);
    setContent(preset.content);
    setButtonText(preset.buttonText);
    setButtonUrl(preset.buttonUrl);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);

    if (activeRecipients.length === 0) {
      setStatusMessage({ type: 'error', text: 'Please add or select at least one recipient email.' });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/admin/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipients: activeRecipients,
          subject,
          content,
          buttonText,
          buttonUrl,
          senderAccount,
          replyTo: replyToEmail.trim() || activeSenderEmail,
        }),
      });

      const data = await res.json();
      setLoading(false);

      if (!res.ok || data.error) {
        setStatusMessage({ type: 'error', text: data.error || 'Failed to dispatch email.' });
      } else {
        setStatusMessage({
          type: 'success',
          text: `✓ Sent from ${data.from || activeSenderEmail} to ${activeRecipients.length} recipient(s) (${data.provider === 'smtp' ? 'via Live SMTP' : 'Simulated Delivery'}).`,
        });
      }
    } catch (err: any) {
      setLoading(false);
      setStatusMessage({ type: 'error', text: err.message || 'Connection error occurred.' });
    }
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      style={{ paddingBottom: '40px' }}
    >
      {/* Header */}
      <motion.div
        variants={itemVariants}
        style={{ marginBottom: '22px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <span style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#00e599' }}>
              DIRECT BUYER BROADCAST &bull; SMTP GATEWAY
            </span>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#00e599', boxShadow: '0 0 8px #00e599' }} />
          </div>
          <h1 style={{ fontSize: '22px', fontWeight: 800, margin: 0, color: '#ffffff', letterSpacing: '-0.02em' }}>
            Export Client Email Dispatch Studio
          </h1>
          <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '13px' }}>
            Send from noreply@, sales@ or info@, add custom emails manually, or broadcast directly to saved buyer groups.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            disabled={autoReplyBusy}
            onClick={handleToggleAutoReply}
            title="Turn automatic buyer confirmation email ON or OFF"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '9px',
              padding: '9px 14px',
              borderRadius: '10px',
              fontSize: '12.5px',
              fontWeight: 700,
              cursor: autoReplyBusy ? 'wait' : 'pointer',
              background: autoReplyEnabled ? 'rgba(0, 229, 153, 0.12)' : 'rgba(248, 113, 113, 0.1)',
              color: autoReplyEnabled ? '#34d399' : '#f87171',
              border: autoReplyEnabled ? '1px solid rgba(52, 211, 153, 0.35)' : '1px solid rgba(248, 113, 113, 0.3)',
              transition: 'all 0.18s ease',
            }}
          >
            <span
              style={{
                width: '30px',
                height: '16px',
                borderRadius: '999px',
                background: autoReplyEnabled ? '#00e599' : 'rgba(148, 163, 184, 0.3)',
                position: 'relative',
                display: 'inline-block',
                transition: 'background 0.18s ease',
              }}
            >
              <span
                style={{
                  position: 'absolute',
                  top: '2px',
                  left: autoReplyEnabled ? '16px' : '2px',
                  width: '12px',
                  height: '12px',
                  borderRadius: '50%',
                  background: autoReplyEnabled ? '#05140d' : '#cbd5e1',
                  transition: 'left 0.18s ease',
                }}
              />
            </span>
            <span>Auto-Reply: {autoReplyEnabled ? 'ON' : 'OFF'}</span>
          </button>

          <button
            type="button"
            onClick={openCreateGroup}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              padding: '10px 16px',
              borderRadius: '10px',
              fontSize: '13px',
              fontWeight: 800,
              color: '#05140d',
              background: '#00e599',
              border: 'none',
              cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(0, 229, 153, 0.25)',
            }}
          >
            <PlusIcon size={14} />
            <span>Manage Email Groups ({groups.length})</span>
          </button>
        </div>
      </motion.div>

      {/* Missing Table Warning */}
      {groupsMissingTable && (
        <div
          style={{
            background: 'rgba(120, 53, 15, 0.3)',
            border: '1px solid rgba(251, 191, 36, 0.45)',
            borderRadius: '12px',
            padding: '16px 18px',
            marginBottom: '18px',
            color: '#fef3c7',
          }}
        >
          <div style={{ fontWeight: 800, fontSize: '13.5px', marginBottom: '6px' }}>
            One-time Supabase setup for Email Groups
          </div>
          <p style={{ fontSize: '12px', color: '#fde68a', margin: '0 0 8px' }}>
            Run this SQL once in Supabase → SQL Editor to save email groups:
          </p>
          <pre style={{ background: '#090d0f', color: '#34d399', padding: '10px 12px', borderRadius: '8px', fontSize: '11.5px', overflowX: 'auto', margin: '0 0 10px' }}>
            {EMAIL_GROUPS_SQL}
          </pre>
          <button
            type="button"
            onClick={loadGroups}
            style={{ background: '#fbbf24', color: '#111827', border: 'none', borderRadius: '7px', padding: '6px 12px', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
          >
            Refresh After Creating Table
          </button>
        </div>
      )}

      {/* Top 3 Dynamic Status Cards */}
      <motion.div
        variants={itemVariants}
        style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px', marginBottom: '22px' }}
      >
        <div style={{ background: '#11171a', borderRadius: '12px', padding: '16px 20px', border: '1px solid rgba(255,255,255,0.07)', display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: '#090d0f', border: '1px solid rgba(0,229,153,0.3)', color: '#00e599', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', flexShrink: 0 }}>
            👥
          </div>
          <div>
            <div style={{ fontSize: '10.5px', fontWeight: 800, textTransform: 'uppercase', color: '#64748b', letterSpacing: '0.06em' }}>
              CONTACTS / GROUPS
            </div>
            <div style={{ fontSize: '21px', fontWeight: 900, color: '#ffffff', marginTop: '2px' }}>
              {buyers.length} <span style={{ fontSize: '13px', fontWeight: 600, color: '#94a3b8' }}>&bull; {groups.length} groups</span>
            </div>
          </div>
        </div>

        <div style={{ background: '#11171a', borderRadius: '12px', padding: '16px 20px', border: '1px solid rgba(255,255,255,0.07)', display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: '#090d0f', border: '1px solid rgba(0,229,153,0.3)', color: '#00e599', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <MailIcon size={18} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: '10.5px', fontWeight: 800, textTransform: 'uppercase', color: '#64748b', letterSpacing: '0.06em' }}>
              ACTIVE SENDER
            </div>
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#00e599', marginTop: '3px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {activeSenderEmail}
            </div>
          </div>
        </div>

        <div style={{ background: '#11171a', borderRadius: '12px', padding: '16px 20px', border: '1px solid rgba(255,255,255,0.07)', display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: '#090d0f', border: '1px solid rgba(251,191,36,0.3)', color: '#fbbf24', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', flexShrink: 0 }}>
            ↩
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: '10.5px', fontWeight: 800, textTransform: 'uppercase', color: '#64748b', letterSpacing: '0.06em' }}>
              REPLIES ROUTED TO
            </div>
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#fbbf24', marginTop: '3px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {replyToEmail || activeSenderEmail}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Alert Status Toast */}
      {statusMessage && (() => {
        const accent = statusMessage.type === 'success' ? '#00e599' : '#f87171';
        return (
          <motion.div
            key={statusMessage.text}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              position: 'fixed',
              top: '80px',
              right: '24px',
              zIndex: 100000,
              minWidth: '280px',
              maxWidth: '420px',
              background: 'rgba(17, 23, 26, 0.96)',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              color: '#ffffff',
              borderRadius: '12px',
              overflow: 'hidden',
              boxShadow: '0 14px 36px rgba(0, 0, 0, 0.55)',
            }}
          >
            <div style={{ padding: '8px 14px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12.5px', lineHeight: 1.35, fontWeight: 700 }}>
              <span style={{ color: accent, fontSize: '15px' }}>{statusMessage.type === 'success' ? '✓' : '✕'}</span>
              <span>{statusMessage.text}</span>
            </div>
            <div style={{ height: '2.5px', width: '100%', background: 'rgba(255, 255, 255, 0.08)' }}>
              <div
                style={{
                  height: '100%',
                  background: accent,
                  animation: 'toastProgressShrink 4.5s linear forwards',
                }}
              />
            </div>
          </motion.div>
        );
      })()}

      {/* Main Dual Column Layout */}
      <motion.div
        variants={itemVariants}
        style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(430px, 1fr))', gap: '24px', alignItems: 'start' }}
      >
        {/* LEFT COLUMN: Compose Form */}
        <div style={{ background: '#11171a', borderRadius: '14px', padding: '24px', border: '1px solid rgba(255,255,255,0.07)', boxShadow: '0 8px 32px rgba(0,0,0,0.36)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '10px' }}>
            <h2 style={{ fontSize: '16px', fontWeight: 800, color: '#ffffff', margin: 0 }}>
              Compose Client Message
            </h2>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '11px', color: '#00e599', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <SparklesIcon size={12} style={{ color: '#00e599' }} /> Presets:
              </span>
              {PRESETS.map((p) => (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => handleApplyPreset(p)}
                  style={{
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    color: '#94a3b8',
                    fontSize: '11.5px',
                    fontWeight: 600,
                    padding: '4px 11px',
                    borderRadius: '9999px',
                    cursor: 'pointer',
                  }}
                >
                  {p.name}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSend} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Sender & Reply-To Selector */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '12px' }}>
                <div>
                  <label style={labelStyle}>Send From Account</label>
                  <select
                    value={senderAccount}
                    onChange={(e) => handleSenderChange(e.target.value as 'sales' | 'info' | 'noreply')}
                    style={inputStyle}
                  >
                    {SENDER_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>{opt.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={labelStyle}>Reply-To Email</label>
                  <input
                    type="email"
                    value={replyToEmail}
                    onChange={(e) => {
                      setReplyToCustom(true);
                      setReplyToEmail(e.target.value);
                    }}
                    placeholder="sales@binrasoolenterprises.com"
                    style={inputStyle}
                  />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  disabled={savingSenderDefaults}
                  onClick={handleSaveSenderDefaults}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '8px',
                    background: 'rgba(0, 229, 153, 0.14)',
                    color: '#00e599',
                    border: '1px solid rgba(0, 229, 153, 0.35)',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: savingSenderDefaults ? 'wait' : 'pointer',
                  }}
                >
                  {savingSenderDefaults ? 'Saving...' : 'Save Sender & Reply-To Default'}
                </button>
              </div>
            </div>

            {/* Subject */}
            <div>
              <label htmlFor="subject" style={labelStyle}>Email Subject</label>
              <input
                id="subject"
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Manufacturing Quotation - Bin Rasool Enterprises"
                style={inputStyle}
              />
            </div>

            {/* Message Body */}
            <div>
              <label htmlFor="content" style={labelStyle}>Message Body</label>
              <textarea
                id="content"
                required
                rows={7}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write your email announcement or manufacturing update here..."
                style={{ ...inputStyle, fontFamily: 'inherit', lineHeight: 1.6, resize: 'vertical' }}
              />
            </div>

            {/* Target Audience */}
            <div style={{ paddingTop: '10px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', marginBottom: '10px' }}>
                <span style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', color: '#64748b', letterSpacing: '0.05em' }}>
                  TARGET AUDIENCE: <span style={{ color: '#00e599' }}>{activeRecipients.length} Recipient(s)</span>
                </span>

                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {([
                    { id: 'all', label: `All Buyers (${buyers.length})` },
                    { id: 'group', label: `Email Group (${groups.length})` },
                    { id: 'manual', label: `Manual / Pick (${manualRecipients.length})` },
                  ] as const).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setTargetAudience(tab.id)}
                      style={{
                        padding: '5px 11px',
                        borderRadius: '999px',
                        fontSize: '11.5px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        border: targetAudience === tab.id ? '1px solid #00e599' : '1px solid rgba(255,255,255,0.1)',
                        background: targetAudience === tab.id ? 'rgba(0,229,153,0.15)' : 'rgba(255,255,255,0.03)',
                        color: targetAudience === tab.id ? '#00e599' : '#94a3b8',
                      }}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* GROUP SELECTION */}
              {targetAudience === 'group' && (
                <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px', padding: '12px' }}>
                  {groups.length === 0 ? (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '12.5px', color: '#94a3b8' }}>No email groups created yet.</span>
                      <button
                        type="button"
                        onClick={openCreateGroup}
                        style={{ padding: '6px 12px', borderRadius: '8px', background: '#00e599', color: '#05140d', border: 'none', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
                      >
                        + Create First Group
                      </button>
                    </div>
                  ) : (
                    <>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <select
                          value={selectedGroupId}
                          onChange={(e) => setSelectedGroupId(e.target.value)}
                          style={{ ...inputStyle, flex: 1 }}
                        >
                          {groups.map((g) => (
                            <option key={g.id} value={g.id}>
                              {g.name} ({g.members?.length || 0} emails)
                            </option>
                          ))}
                        </select>
                        {selectedGroup && (
                          <button
                            type="button"
                            onClick={() => openEditGroup(selectedGroup)}
                            title="Edit Group"
                            style={{ padding: '9px 11px', borderRadius: '8px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', color: '#cbd5e1', cursor: 'pointer' }}
                          >
                            <EditIcon size={14} />
                          </button>
                        )}
                      </div>
                      {selectedGroup?.members?.length ? (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '10px', maxHeight: '110px', overflowY: 'auto' }}>
                          {selectedGroup.members.map((m) => (
                            <span
                              key={m.email}
                              style={{ fontSize: '11px', color: '#34d399', background: 'rgba(0,229,153,0.1)', border: '1px solid rgba(0,229,153,0.25)', padding: '3px 8px', borderRadius: '999px' }}
                            >
                              {m.name ? `${m.name} (${m.email})` : m.email}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <div style={{ fontSize: '11.5px', color: '#f87171', marginTop: '8px' }}>
                          This group has no emails yet. Click edit to add members.
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              {/* MANUAL / PICK BUYER */}
              {targetAudience === 'manual' && (
                <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px', padding: '12px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {/* Manual Email Input */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr auto', gap: '8px' }}>
                    <input
                      type="text"
                      value={manualEmailInput}
                      onChange={(e) => setManualEmailInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addManualRecipient();
                        }
                      }}
                      placeholder="Type email(s), e.g. buyer@brand.com"
                      style={inputStyle}
                    />
                    <input
                      type="text"
                      value={manualNameInput}
                      onChange={(e) => setManualNameInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addManualRecipient();
                        }
                      }}
                      placeholder="Name (optional)"
                      style={inputStyle}
                    />
                    <button
                      type="button"
                      onClick={addManualRecipient}
                      style={{ padding: '0 14px', borderRadius: '8px', background: '#00e599', color: '#05140d', border: 'none', fontWeight: 800, fontSize: '12.5px', cursor: 'pointer', whiteSpace: 'nowrap' }}
                    >
                      + Add
                    </button>
                  </div>

                  {/* Quick pick from existing buyers */}
                  {buyers.length > 0 && (
                    <select
                      value={pickBuyerEmail}
                      onChange={(e) => addExistingBuyerToManual(e.target.value)}
                      style={inputStyle}
                    >
                      <option value="">+ Pick from existing buyers list...</option>
                      {buyers.map((b) => (
                        <option key={b.email} value={b.email}>
                          {b.name} ({b.email}) - {b.company || b.country || 'Client'}
                        </option>
                      ))}
                    </select>
                  )}

                  {/* Recipient Chips */}
                  {manualRecipients.length > 0 ? (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {manualRecipients.map((r) => (
                        <span
                          key={r.email}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            fontSize: '11.5px',
                            color: '#e2e8f0',
                            background: 'rgba(0,229,153,0.12)',
                            border: '1px solid rgba(0,229,153,0.3)',
                            padding: '4px 10px',
                            borderRadius: '999px',
                          }}
                        >
                          <span>{r.name && r.name !== r.email.split('@')[0] ? `${r.name} <${r.email}>` : r.email}</span>
                          <button
                            type="button"
                            onClick={() => setManualRecipients((prev) => prev.filter((x) => x.email !== r.email))}
                            style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', fontWeight: 800, padding: 0, lineHeight: 1 }}
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  ) : (
                    <div style={{ fontSize: '11.5px', color: '#64748b' }}>
                      Type one or multiple comma-separated emails above and click Add, or pick from the buyers dropdown.
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading || activeRecipients.length === 0}
              style={{
                width: '100%',
                background: 'linear-gradient(135deg, rgba(16,185,129,0.22) 0%, rgba(5,150,105,0.28) 100%)',
                color: '#ffffff',
                border: '1px solid rgba(52,211,153,0.38)',
                borderRadius: '9999px',
                padding: '12px 24px',
                fontSize: '13.5px',
                fontWeight: 700,
                cursor: loading || activeRecipients.length === 0 ? 'not-allowed' : 'pointer',
                opacity: activeRecipients.length === 0 ? 0.55 : 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
              }}
            >
              {loading ? (
                <span>Dispatching SMTP Broadcast...</span>
              ) : (
                <>
                  <SendIcon size={15} style={{ color: '#34d399' }} />
                  <span>
                    Send from {senderAccount}@ to {activeRecipients.length} Recipient{activeRecipients.length === 1 ? '' : 's'}
                  </span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* RIGHT COLUMN: Live Preview */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', color: '#00e599', letterSpacing: '0.08em', marginBottom: '10px' }}>
            <span>Buyer Inbox Live Preview</span>
          </div>

          <div style={{ background: '#0d1316', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.08)', boxShadow: '0 8px 32px rgba(0,0,0,0.45)', overflow: 'hidden' }}>
            <div style={{ padding: '14px 18px', background: '#090d0f', borderBottom: '1px solid rgba(255,255,255,0.06)', fontSize: '12px', color: '#94a3b8', lineHeight: 1.7 }}>
              <div><strong style={{ color: '#cbd5e1' }}>From:</strong> Bin Rasool Enterprises &lt;{activeSenderEmail}&gt;</div>
              <div><strong style={{ color: '#cbd5e1' }}>Reply-To:</strong> {replyToEmail || activeSenderEmail}</div>
              <div><strong style={{ color: '#cbd5e1' }}>To:</strong> {activeRecipients.length} recipient{activeRecipients.length === 1 ? '' : 's'} {activeRecipients.length > 1 ? '(BCC protected)' : ''}</div>
              <div><strong style={{ color: '#cbd5e1' }}>Subject:</strong> <span style={{ color: '#00e599' }}>{subject || '(Enter subject above)'}</span></div>
            </div>

            <div style={{ padding: '0 0 20px' }}>
              <div style={{ background: '#05080a', padding: '22px 18px', textAlign: 'center', borderBottom: '2px solid #00e599' }}>
                <div style={{ color: '#ffffff', fontSize: '17px', fontWeight: 900, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                  Bin Rasool Enterprises
                </div>
                <div style={{ color: '#00e599', fontSize: '10px', fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', marginTop: '4px' }}>
                  Custom Apparel &amp; Fight Gear &bull; Sialkot, Pakistan
                </div>
              </div>

              <div style={{ padding: '24px 20px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#ffffff', margin: '0 0 14px' }}>
                  {subject || 'Your Subject Preview Here'}
                </h3>
                <div style={{ fontSize: '13px', color: '#cbd5e1', lineHeight: 1.7, whiteSpace: 'pre-wrap', marginBottom: '22px' }}>
                  {content || 'Your message preview will appear here in real-time as you type...'}
                </div>

                <div style={{ textAlign: 'center', margin: '20px 0' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: '#00e599', color: '#05140d', fontWeight: 800, fontSize: '12px', padding: '11px 22px', borderRadius: '8px' }}>
                    <span>{buttonText ? buttonText.replace(/\s*→\s*$/, '') : 'VISIT FACTORY PORTAL'}</span>
                    <ArrowRightIcon size={13} />
                  </span>
                </div>
              </div>

              <div suppressHydrationWarning style={{ textAlign: 'center', fontSize: '11px', color: '#94a3b8', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '12px' }}>
                &copy; {new Date().getFullYear()} Bin Rasool Enterprises &bull; binrasoolenterprises.com
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* MANAGE EMAIL GROUPS MODAL */}
      {showGroupsModal && (
        <div
          onClick={() => setShowGroupsModal(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.78)', backdropFilter: 'blur(6px)', zIndex: 99999, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', overflowY: 'auto', padding: '28px 16px' }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ width: '100%', maxWidth: '820px', background: '#0f172a', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '16px', padding: '24px', color: '#fff', boxShadow: '0 24px 60px rgba(0,0,0,0.78)' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <h2 style={{ margin: 0, fontSize: '19px', fontWeight: 800 }}>Manage Email Groups</h2>
              <button type="button" onClick={() => setShowGroupsModal(false)} style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '22px', cursor: 'pointer' }}>×</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
              {/* Existing Groups List */}
              <div>
                <div style={{ fontSize: '11px', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', marginBottom: '10px' }}>
                  Saved Groups ({groups.length})
                </div>
                {groups.length === 0 ? (
                  <div style={{ padding: '20px', border: '1px dashed rgba(255,255,255,0.12)', borderRadius: '10px', fontSize: '12.5px', color: '#64748b', textAlign: 'center' }}>
                    No groups yet. Create your first group on the right.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '360px', overflowY: 'auto' }}>
                    {groups.map((g) => (
                      <div key={g.id} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px', padding: '12px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                          <div>
                            <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#fff' }}>{g.name}</div>
                            <div style={{ fontSize: '11.5px', color: '#34d399' }}>{g.members?.length || 0} member(s)</div>
                          </div>
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedGroupId(g.id);
                                setTargetAudience('group');
                                setShowGroupsModal(false);
                              }}
                              style={{ padding: '5px 9px', borderRadius: '6px', background: 'rgba(0,229,153,0.15)', color: '#00e599', border: '1px solid rgba(0,229,153,0.3)', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}
                            >
                              Use
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditGroup(g)}
                              style={{ padding: '5px 8px', borderRadius: '6px', background: 'rgba(255,255,255,0.06)', color: '#cbd5e1', border: '1px solid rgba(255,255,255,0.12)', cursor: 'pointer' }}
                            >
                              <EditIcon size={12} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(g)}
                              style={{ padding: '5px 8px', borderRadius: '6px', background: 'rgba(248,113,113,0.12)', color: '#f87171', border: '1px solid rgba(248,113,113,0.28)', cursor: 'pointer' }}
                            >
                              <TrashIcon size={12} />
                            </button>
                          </div>
                        </div>
                        {g.description && <div style={{ fontSize: '11.5px', color: '#94a3b8', marginTop: '4px' }}>{g.description}</div>}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Create / Edit Form */}
              <form onSubmit={handleSaveGroup} style={{ display: 'flex', flexDirection: 'column', gap: '10px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', padding: '14px' }}>
                <div style={{ fontSize: '12px', fontWeight: 800, color: '#00e599', textTransform: 'uppercase' }}>
                  {editingGroupId ? 'Edit Group' : 'Create New Group'}
                </div>

                <input
                  type="text"
                  required
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder="Group name (e.g. UK Gym Brands)"
                  style={inputStyle}
                />
                <input
                  type="text"
                  value={groupDesc}
                  onChange={(e) => setGroupDesc(e.target.value)}
                  placeholder="Description (optional)"
                  style={inputStyle}
                />

                <div style={{ display: 'flex', gap: '6px' }}>
                  <input
                    type="text"
                    value={groupMemberInput}
                    onChange={(e) => setGroupMemberInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addEmailsToGroupDraft();
                      }
                    }}
                    placeholder="Add email(s), comma separated"
                    style={{ ...inputStyle, flex: 1 }}
                  />
                  <button
                    type="button"
                    onClick={addEmailsToGroupDraft}
                    style={{ padding: '0 12px', borderRadius: '8px', background: 'rgba(0,229,153,0.18)', color: '#00e599', border: '1px solid rgba(0,229,153,0.35)', fontWeight: 800, fontSize: '12px', cursor: 'pointer' }}
                  >
                    + Add
                  </button>
                </div>

                {/* Pick from existing buyers */}
                {buyers.length > 0 && (
                  <div style={{ maxHeight: '110px', overflowY: 'auto', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', padding: '6px', background: '#090d0f' }}>
                    {buyers.map((b) => {
                      const checked = groupMembers.some((m) => m.email.toLowerCase() === b.email.toLowerCase());
                      return (
                        <label key={b.email} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#cbd5e1', padding: '4px 6px', cursor: 'pointer' }}>
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleBuyerInGroupDraft(b)}
                            style={{ accentColor: '#00e599' }}
                          />
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {b.name} — {b.email}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                )}

                {/* Draft Members */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', maxHeight: '90px', overflowY: 'auto' }}>
                  {groupMembers.map((m) => (
                    <span key={m.email} style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '11px', background: 'rgba(0,229,153,0.12)', color: '#34d399', padding: '3px 8px', borderRadius: '999px' }}>
                      {m.email}
                      <button
                        type="button"
                        onClick={() => setGroupMembers((prev) => prev.filter((x) => x.email !== m.email))}
                        style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', padding: 0, fontWeight: 800 }}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                  {editingGroupId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingGroupId(null);
                        setGroupName('');
                        setGroupDesc('');
                        setGroupMembers([]);
                      }}
                      style={{ padding: '9px 12px', borderRadius: '8px', background: 'rgba(255,255,255,0.06)', color: '#cbd5e1', border: '1px solid rgba(255,255,255,0.12)', fontWeight: 700, cursor: 'pointer', fontSize: '12px' }}
                    >
                      Cancel Edit
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={groupSaving}
                    style={{ flex: 1, padding: '9px 16px', borderRadius: '8px', background: '#00e599', color: '#05140d', border: 'none', fontWeight: 800, cursor: groupSaving ? 'wait' : 'pointer', fontSize: '12.5px' }}
                  >
                    {groupSaving ? 'Saving...' : editingGroupId ? 'Update Group' : 'Save New Group'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Custom Delete Group Confirmation Modal */}
      {deleteTarget && (
        <div
          onClick={() => !deleteBusy && setDeleteTarget(null)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.72)', backdropFilter: 'blur(8px)', zIndex: 100001, display: 'grid', placeItems: 'center', padding: '20px' }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ width: '100%', maxWidth: '400px', background: '#0f172a', border: '1px solid rgba(248,113,113,0.35)', borderRadius: '16px', padding: '22px', color: '#fff' }}
          >
            <h3 style={{ margin: '0 0 8px', fontSize: '16px', fontWeight: 800 }}>Delete &ldquo;{deleteTarget.name}&rdquo;?</h3>
            <p style={{ margin: '0 0 18px', fontSize: '13px', color: '#94a3b8' }}>
              This will permanently remove this email group ({deleteTarget.members?.length || 0} members). Buyers in your inquiries will not be deleted.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button
                type="button"
                disabled={deleteBusy}
                onClick={() => setDeleteTarget(null)}
                style={{ padding: '8px 14px', borderRadius: '8px', background: 'rgba(255,255,255,0.06)', color: '#cbd5e1', border: '1px solid rgba(255,255,255,0.12)', fontWeight: 700, cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteBusy}
                onClick={confirmDeleteGroup}
                style={{ padding: '8px 16px', borderRadius: '8px', background: '#ef4444', color: '#fff', border: 'none', fontWeight: 800, cursor: deleteBusy ? 'wait' : 'pointer' }}
              >
                {deleteBusy ? 'Deleting...' : 'Delete Group'}
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
