import sanitizeHtml from 'sanitize-html';

const YOUTUBE_EMBED_REGEX = /^https:\/\/(www\.youtube\.com|youtube\.com|www\.youtube-nocookie\.com)\/embed\/[a-zA-Z0-9_-]{6,}(\?.*)?$/;

export function sanitizeBlogHtml(dirtyHtml?: string | null): string {
  if (!dirtyHtml || typeof dirtyHtml !== 'string') return '';

  return sanitizeHtml(dirtyHtml, {
    allowedTags: [
      'h1', 'h2', 'h3', 'h4',
      'p', 'br', 'strong', 'b', 'em', 'i', 'u', 's', 'del',
      'blockquote', 'hr',
      'ul', 'ol', 'li',
      'a',
      'img', 'figure', 'figcaption',
      'table', 'thead', 'tbody', 'tr', 'th', 'td',
      'div', 'iframe',
    ],
    allowedAttributes: {
      '*': ['style', 'class'],
      a: ['href', 'target', 'rel'],
      img: ['src', 'alt', 'title', 'width', 'height', 'data-align', 'data-caption', 'data-width', 'loading'],
      figure: ['data-align'],
      div: ['data-youtube-video'],
      iframe: ['src', 'width', 'height', 'title', 'allow', 'allowfullscreen', 'frameborder'],
      th: ['colspan', 'rowspan'],
      td: ['colspan', 'rowspan'],
    },
    allowedStyles: {
      '*': {
        'text-align': [/^(left|center|right|justify)$/],
        'width': [/^\d+(%|px)$/],
        'max-width': [/^\d+(%|px)$/],
      },
    },
    allowedSchemes: ['http', 'https', 'mailto'],
    allowedSchemesByTag: {
      img: ['http', 'https'],
      iframe: ['https'],
    },
    allowedIframeHostnames: ['www.youtube.com', 'youtube.com', 'www.youtube-nocookie.com'],
    transformTags: {
      a: (tagName, attribs) => {
        const href = (attribs.href || '').trim();
        const isExternal = href.startsWith('http://') || href.startsWith('https://');
        return {
          tagName,
          attribs: {
            ...attribs,
            ...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {}),
          },
        };
      },
      img: (tagName, attribs) => ({
        tagName,
        attribs: {
          ...attribs,
          loading: attribs.loading || 'lazy',
        },
      }),
    },
    exclusiveFilter: (frame) => {
      if (frame.tag === 'iframe') {
        const src = (frame.attribs?.src || '').trim();
        return !YOUTUBE_EMBED_REGEX.test(src);
      }
      return false;
    },
  });
}

export function legacyContentToHtml(paragraphs?: string[] | null): string {
  if (!Array.isArray(paragraphs) || paragraphs.length === 0) return '';
  return paragraphs
    .map((p) => `<p>${p.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</p>`)
    .join('\n');
}
