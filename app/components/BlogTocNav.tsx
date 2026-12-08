'use client';

import React from 'react';

interface TocItem {
  id: string;
  text: string;
}

export default function BlogTocNav({ items }: { items: TocItem[] }) {
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <nav
      aria-label="Table of Contents"
      style={{
        padding: '14px 16px',
        borderRadius: '12px',
        background: 'var(--bg-light)',
        border: '1px solid var(--border)',
      }}
    >
      <div
        style={{
          fontSize: '12px',
          fontWeight: 800,
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          color: 'var(--text-muted)',
          marginBottom: '8px',
        }}
      >
        Table of Contents
      </div>
      <ol
        style={{
          margin: 0,
          paddingLeft: '16px',
          display: 'grid',
          gap: '5px',
          fontSize: '13.5px',
          lineHeight: 1.45,
        }}
      >
        {items.map((item) => {
          const clean = item.text.replace(/^\d+\.\s*/, '');
          const words = clean.split(/\s+/);
          const shortText = words.length > 3 ? `${words.slice(0, 3).join(' ')}...` : clean;
          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                onClick={(e) => handleClick(e, item.id)}
                title={clean}
                style={{
                  color: 'var(--text-main)',
                  fontWeight: 600,
                  textDecoration: 'none',
                  cursor: 'pointer',
                }}
              >
                {shortText}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
