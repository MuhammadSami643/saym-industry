"use client";

import React, { useEffect, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import { Table } from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import Youtube from '@tiptap/extension-youtube';
import Placeholder from '@tiptap/extension-placeholder';
import BlogMediaLibraryModal, { type BlogMediaItem } from './BlogMediaLibraryModal';

const CustomImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      'data-align': {
        default: 'center',
        parseHTML: (el) => el.getAttribute('data-align') || 'center',
        renderHTML: (attrs) => ({ 'data-align': attrs['data-align'] || 'center' }),
      },
      'data-caption': {
        default: '',
        parseHTML: (el) => el.getAttribute('data-caption') || '',
        renderHTML: (attrs) => (attrs['data-caption'] ? { 'data-caption': attrs['data-caption'] } : {}),
      },
      'data-width': {
        default: '100%',
        parseHTML: (el) => el.getAttribute('data-width') || '100%',
        renderHTML: (attrs) => ({
          'data-width': attrs['data-width'] || '100%',
          style: `width: ${attrs['data-width'] || '100%'}; max-width: 100%; height: auto;`,
        }),
      },
    };
  },
});

interface RichTextBlogEditorProps {
  value: string;
  onChange: (html: string) => void;
  onNotify?: (msg: string, type?: 'success' | 'error') => void;
}

export default function RichTextBlogEditor({
  value,
  onChange,
  onNotify,
}: RichTextBlogEditorProps) {
  const [mediaOpen, setMediaOpen] = useState(false);
  const [mediaMode, setMediaMode] = useState<'insert' | 'replace'>('insert');
  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [youtubeModalOpen, setYoutubeModalOpen] = useState(false);
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [selectedImageAlt, setSelectedImageAlt] = useState('');
  const [selectedImageCaption, setSelectedImageCaption] = useState('');
  const [htmlMode, setHtmlMode] = useState(false);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      Underline,
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          rel: 'noopener noreferrer',
        },
      }),
      CustomImage.configure({
        HTMLAttributes: {
          class: 'blog-editor-img',
        },
      }),
      Table.configure({
        resizable: true,
      }),
      TableRow,
      TableHeader,
      TableCell,
      Youtube.configure({
        controls: true,
        nocookie: true,
      }),
      Placeholder.configure({
        placeholder: 'Write your B2B manufacturing article here... Use H2/H3 headings, tables, and factory images from the Media Library.',
      }),
    ],
    content: value || '',
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getHTML());
    },
    onSelectionUpdate: ({ editor: ed }) => {
      if (ed.isActive('image')) {
        const attrs = ed.getAttributes('image');
        setSelectedImageAlt(attrs.alt || '');
        setSelectedImageCaption(attrs['data-caption'] || '');
      }
    },
  });

  useEffect(() => {
    if (!editor) return;
    const current = editor.getHTML();
    if (value !== current && (value || '') !== (current === '<p></p>' ? '' : current)) {
      editor.commands.setContent(value || '', { emitUpdate: false });
    }
  }, [value, editor]);

  if (!editor) {
    return (
      <div style={{ padding: '24px', background: '#090d0f', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)', color: '#94a3b8', fontSize: '13px' }}>
        Loading Rich Text Editor...
      </div>
    );
  }

  const btnStyle = (active = false): React.CSSProperties => ({
    padding: '5px 9px',
    borderRadius: '6px',
    border: active ? '1px solid rgba(0, 229, 153, 0.5)' : '1px solid rgba(255, 255, 255, 0.1)',
    background: active ? 'rgba(0, 229, 153, 0.16)' : '#11171a',
    color: active ? '#00e599' : '#cbd5e1',
    fontSize: '12px',
    fontWeight: 700,
    cursor: 'pointer',
  });

  const handleSelectMedia = (item: BlogMediaItem) => {
    if (mediaMode === 'replace' && editor.isActive('image')) {
      editor
        .chain()
        .focus()
        .updateAttributes('image', {
          src: item.public_url,
          alt: item.alt_text || item.file_name,
          'data-caption': item.caption || '',
        })
        .run();
    } else {
      editor
        .chain()
        .focus()
        .setImage({
          src: item.public_url,
          alt: item.alt_text || item.file_name,
          'data-align': 'center',
          'data-caption': item.caption || '',
          'data-width': '100%',
        } as any)
        .run();
    }
    setMediaOpen(false);
    if (onNotify) onNotify('Image inserted into article!', 'success');
  };

  const applyLink = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = linkUrl.trim();
    if (!trimmed) {
      editor.chain().focus().unsetLink().run();
      setLinkModalOpen(false);
      return;
    }
    if (!/^https?:\/\//i.test(trimmed) && !trimmed.startsWith('/') && !trimmed.startsWith('mailto:')) {
      if (onNotify) onNotify('Link must start with https://, http://, /, or mailto:', 'error');
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: trimmed }).run();
    setLinkModalOpen(false);
    setLinkUrl('');
  };

  const applyYoutube = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = youtubeUrl.trim();
    if (!trimmed || !/^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\//i.test(trimmed)) {
      if (onNotify) onNotify('Please enter a valid YouTube URL.', 'error');
      return;
    }
    editor.commands.setYoutubeVideo({ src: trimmed });
    setYoutubeModalOpen(false);
    setYoutubeUrl('');
  };

  const isImageSelected = editor.isActive('image');
  const imageAttrs = isImageSelected ? editor.getAttributes('image') : {};

  return (
    <div style={{ border: '1px solid rgba(255, 255, 255, 0.12)', borderRadius: '12px', overflow: 'hidden', background: '#090d0f' }}>
      <style jsx global>{`
        .tiptap-editor-surface .ProseMirror {
          min-height: 340px;
          max-height: 540px;
          overflow-y: auto;
          padding: 18px 20px;
          color: #e2e8f0;
          font-size: 14.5px;
          line-height: 1.7;
          outline: none;
        }
        .tiptap-editor-surface .ProseMirror h1 { font-size: 1.75rem; font-weight: 800; color: #fff; margin: 1.2em 0 0.5em; }
        .tiptap-editor-surface .ProseMirror h2 { font-size: 1.35rem; font-weight: 800; color: #fff; margin: 1.1em 0 0.45em; }
        .tiptap-editor-surface .ProseMirror h3 { font-size: 1.12rem; font-weight: 700; color: #f8fafc; margin: 1em 0 0.4em; }
        .tiptap-editor-surface .ProseMirror p { margin: 0 0 0.9em; }
        .tiptap-editor-surface .ProseMirror ul,
        .tiptap-editor-surface .ProseMirror ol { padding-left: 1.5em; margin: 0 0 1em; }
        .tiptap-editor-surface .ProseMirror blockquote {
          border-left: 3px solid #00e599;
          padding-left: 14px;
          margin: 1em 0;
          color: #94a3b8;
          font-style: italic;
        }
        .tiptap-editor-surface .ProseMirror a { color: #38bdf8; text-decoration: underline; }
        .tiptap-editor-surface .ProseMirror hr { border: none; border-top: 1px solid rgba(255,255,255,0.14); margin: 1.4em 0; }
        .tiptap-editor-surface .ProseMirror img { border-radius: 10px; margin: 12px auto; display: block; border: 2px solid transparent; }
        .tiptap-editor-surface .ProseMirror img.ProseMirror-selectednode { border-color: #00e599; }
        .tiptap-editor-surface .ProseMirror table { width: 100%; border-collapse: collapse; margin: 1em 0; }
        .tiptap-editor-surface .ProseMirror th,
        .tiptap-editor-surface .ProseMirror td {
          border: 1px solid rgba(255,255,255,0.16);
          padding: 8px 10px;
          text-align: left;
          font-size: 13px;
        }
        .tiptap-editor-surface .ProseMirror th { background: rgba(255,255,255,0.06); font-weight: 700; color: #fff; }
        .tiptap-editor-surface .ProseMirror p.is-editor-empty:first-child::before {
          content: attr(data-placeholder);
          float: left;
          color: #475569;
          pointer-events: none;
          height: 0;
        }
      `}</style>

      {/* Main Toolbar */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', padding: '10px 12px', background: '#0d1316', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <button type="button" onClick={() => editor.chain().focus().setParagraph().run()} style={btnStyle(editor.isActive('paragraph'))}>P</button>
        <button type="button" onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} style={btnStyle(editor.isActive('heading', { level: 1 }))}>H1</button>
        <button type="button" onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} style={btnStyle(editor.isActive('heading', { level: 2 }))}>H2</button>
        <button type="button" onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} style={btnStyle(editor.isActive('heading', { level: 3 }))}>H3</button>

        <span style={{ width: '1px', background: 'rgba(255,255,255,0.1)', margin: '0 2px' }} />

        <button type="button" onClick={() => editor.chain().focus().toggleBold().run()} style={btnStyle(editor.isActive('bold'))}><strong>B</strong></button>
        <button type="button" onClick={() => editor.chain().focus().toggleItalic().run()} style={btnStyle(editor.isActive('italic'))}><em>I</em></button>
        <button type="button" onClick={() => editor.chain().focus().toggleUnderline().run()} style={btnStyle(editor.isActive('underline'))}><u>U</u></button>
        <button type="button" onClick={() => editor.chain().focus().toggleStrike().run()} style={btnStyle(editor.isActive('strike'))}><s>S</s></button>

        <span style={{ width: '1px', background: 'rgba(255,255,255,0.1)', margin: '0 2px' }} />

        <button type="button" onClick={() => editor.chain().focus().setTextAlign('left').run()} style={btnStyle(editor.isActive({ textAlign: 'left' }))}>Left</button>
        <button type="button" onClick={() => editor.chain().focus().setTextAlign('center').run()} style={btnStyle(editor.isActive({ textAlign: 'center' }))}>Center</button>
        <button type="button" onClick={() => editor.chain().focus().setTextAlign('right').run()} style={btnStyle(editor.isActive({ textAlign: 'right' }))}>Right</button>

        <span style={{ width: '1px', background: 'rgba(255,255,255,0.1)', margin: '0 2px' }} />

        <button type="button" onClick={() => editor.chain().focus().toggleBulletList().run()} style={btnStyle(editor.isActive('bulletList'))}>• List</button>
        <button type="button" onClick={() => editor.chain().focus().toggleOrderedList().run()} style={btnStyle(editor.isActive('orderedList'))}>1. List</button>
        <button type="button" onClick={() => editor.chain().focus().toggleBlockquote().run()} style={btnStyle(editor.isActive('blockquote'))}>&ldquo; Quote</button>
        <button type="button" onClick={() => editor.chain().focus().setHorizontalRule().run()} style={btnStyle(false)}>― HR</button>

        <span style={{ width: '1px', background: 'rgba(255,255,255,0.1)', margin: '0 2px' }} />

        <button
          type="button"
          onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}
          style={btnStyle(editor.isActive('table'))}
        >
          + Table
        </button>
        {editor.isActive('table') && (
          <>
            <button type="button" onClick={() => editor.chain().focus().addRowAfter().run()} style={btnStyle(false)}>+Row</button>
            <button type="button" onClick={() => editor.chain().focus().addColumnAfter().run()} style={btnStyle(false)}>+Col</button>
            <button type="button" onClick={() => editor.chain().focus().deleteTable().run()} style={btnStyle(false)}>Del Table</button>
          </>
        )}

        <button
          type="button"
          onClick={() => {
            setLinkUrl(editor.getAttributes('link').href || '');
            setLinkModalOpen(true);
          }}
          style={btnStyle(editor.isActive('link'))}
        >
          Link
        </button>
        <button
          type="button"
          onClick={() => {
            setMediaMode('insert');
            setMediaOpen(true);
          }}
          style={{
            ...btnStyle(false),
            background: 'rgba(0, 229, 153, 0.16)',
            borderColor: 'rgba(0, 229, 153, 0.4)',
            color: '#00e599',
          }}
        >
          + Insert Image
        </button>
        <button type="button" onClick={() => setYoutubeModalOpen(true)} style={btnStyle(false)}>YouTube</button>
        <button
          type="button"
          onClick={() => {
            if (htmlMode && editor) {
              editor.commands.setContent(value || '', { emitUpdate: false });
            }
            setHtmlMode(!htmlMode);
          }}
          style={btnStyle(htmlMode)}
        >
          {htmlMode ? 'Visual Editor' : '</> HTML'}
        </button>
      </div>

      {/* Selected Image Inspector Bar */}
      {isImageSelected && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center', padding: '8px 12px', background: '#111920', borderBottom: '1px solid rgba(0, 229, 153, 0.25)', fontSize: '12px' }}>
          <span style={{ color: '#00e599', fontWeight: 800 }}>Selected Image:</span>
          <button type="button" onClick={() => editor.chain().focus().updateAttributes('image', { 'data-align': 'left' }).run()} style={btnStyle(imageAttrs['data-align'] === 'left')}>Align Left</button>
          <button type="button" onClick={() => editor.chain().focus().updateAttributes('image', { 'data-align': 'center' }).run()} style={btnStyle(imageAttrs['data-align'] === 'center')}>Center</button>
          <button type="button" onClick={() => editor.chain().focus().updateAttributes('image', { 'data-align': 'right' }).run()} style={btnStyle(imageAttrs['data-align'] === 'right')}>Right</button>
          <button type="button" onClick={() => editor.chain().focus().updateAttributes('image', { 'data-width': '50%' }).run()} style={btnStyle(imageAttrs['data-width'] === '50%')}>50%</button>
          <button type="button" onClick={() => editor.chain().focus().updateAttributes('image', { 'data-width': '75%' }).run()} style={btnStyle(imageAttrs['data-width'] === '75%')}>75%</button>
          <button type="button" onClick={() => editor.chain().focus().updateAttributes('image', { 'data-width': '100%' }).run()} style={btnStyle(imageAttrs['data-width'] === '100%')}>100%</button>

          <input
            type="text"
            value={selectedImageAlt}
            onChange={(e) => {
              setSelectedImageAlt(e.target.value);
              editor.chain().focus().updateAttributes('image', { alt: e.target.value }).run();
            }}
            placeholder="Alt text..."
            style={{ background: '#090d0f', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '6px', padding: '4px 8px', color: '#fff', fontSize: '12px', width: '150px' }}
          />
          <input
            type="text"
            value={selectedImageCaption}
            onChange={(e) => {
              setSelectedImageCaption(e.target.value);
              editor.chain().focus().updateAttributes('image', { 'data-caption': e.target.value }).run();
            }}
            placeholder="Caption..."
            style={{ background: '#090d0f', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '6px', padding: '4px 8px', color: '#fff', fontSize: '12px', width: '150px' }}
          />
          <button
            type="button"
            onClick={() => {
              setMediaMode('replace');
              setMediaOpen(true);
            }}
            style={btnStyle(false)}
          >
            Replace
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().deleteSelection().run()}
            style={{ ...btnStyle(false), color: '#f87171', borderColor: 'rgba(248, 113, 113, 0.3)' }}
          >
            Remove
          </button>
        </div>
      )}

      {/* Editor Surface */}
      {htmlMode ? (
        <textarea
          rows={14}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Paste or edit raw HTML here (e.g. <h2>Heading</h2><p>Paragraph...</p>)..."
          style={{
            width: '100%',
            minHeight: '340px',
            padding: '16px 18px',
            background: '#090d0f',
            color: '#e2e8f0',
            border: 'none',
            outline: 'none',
            fontFamily: 'monospace',
            fontSize: '13px',
            lineHeight: 1.6,
            resize: 'vertical',
          }}
        />
      ) : (
        <div className="tiptap-editor-surface">
          <EditorContent editor={editor} />
        </div>
      )}

      {/* Media Library Modal */}
      {mediaOpen && (
        <BlogMediaLibraryModal
          isModal
          onClose={() => setMediaOpen(false)}
          onSelect={handleSelectMedia}
          onNotify={onNotify}
        />
      )}

      {/* Link Modal */}
      {linkModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', display: 'grid', placeItems: 'center', zIndex: 100001, padding: '20px' }}>
          <form onSubmit={applyLink} style={{ background: '#11171a', border: '1px solid rgba(56,189,248,0.35)', borderRadius: '12px', padding: '20px', maxWidth: '420px', width: '100%' }}>
            <h4 style={{ margin: '0 0 10px', color: '#fff', fontSize: '15px' }}>Insert / Edit Link</h4>
            <input
              type="text"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="https://... or /fitness-wear-manufacturer"
              style={{ width: '100%', padding: '9px 10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.12)', background: '#090d0f', color: '#fff', fontSize: '13px', marginBottom: '12px' }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button type="button" onClick={() => setLinkModalOpen(false)} style={btnStyle(false)}>Cancel</button>
              <button type="submit" style={{ ...btnStyle(true), background: '#00e599', color: '#070b0d' }}>Apply Link</button>
            </div>
          </form>
        </div>
      )}

      {/* YouTube Modal */}
      {youtubeModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', display: 'grid', placeItems: 'center', zIndex: 100001, padding: '20px' }}>
          <form onSubmit={applyYoutube} style={{ background: '#11171a', border: '1px solid rgba(248,113,113,0.35)', borderRadius: '12px', padding: '20px', maxWidth: '420px', width: '100%' }}>
            <h4 style={{ margin: '0 0 10px', color: '#fff', fontSize: '15px' }}>Embed YouTube Video</h4>
            <input
              type="url"
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              style={{ width: '100%', padding: '9px 10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.12)', background: '#090d0f', color: '#fff', fontSize: '13px', marginBottom: '12px' }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button type="button" onClick={() => setYoutubeModalOpen(false)} style={btnStyle(false)}>Cancel</button>
              <button type="submit" style={{ ...btnStyle(true), background: '#00e599', color: '#070b0d' }}>Embed Video</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
