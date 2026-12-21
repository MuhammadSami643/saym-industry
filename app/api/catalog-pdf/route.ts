import { NextResponse } from 'next/server';
import { PDFDocument, rgb, StandardFonts, PDFFont, PDFPage } from 'pdf-lib';
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';
import { getAllProducts, Product } from '@/app/lib/productsStore';

export const dynamic = 'force-dynamic';

const PAGE_W = 595.28; // A4
const PAGE_H = 841.89;

const C_DARK = rgb(15 / 255, 23 / 255, 42 / 255);      // #0f172a
const C_SLATE = rgb(30 / 255, 41 / 255, 59 / 255);     // #1e293b
const C_AMBER = rgb(243 / 255, 166 / 255, 38 / 255);   // #f3a626
const C_ORANGE_TEXT = rgb(180 / 255, 83 / 255, 9 / 255);
const C_BG_LIGHT = rgb(248 / 255, 250 / 255, 252 / 255);
const C_BORDER = rgb(226 / 255, 232 / 255, 240 / 255);
const C_TEXT = rgb(30 / 255, 41 / 255, 59 / 255);
const C_MUTED = rgb(100 / 255, 116 / 255, 139 / 255);
const C_WHITE = rgb(1, 1, 1);

function sanitizeText(str: string): string {
  // Standard Helvetica in pdf-lib only supports WinAnsi; strip non-WinAnsi chars cleanly
  return (str || '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function wrapText(text: string, maxChars: number, maxLines = 3): string[] {
  const clean = sanitizeText(text);
  if (!clean) return [];
  const words = clean.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length <= maxChars) {
      current = next;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  if (lines.length === maxLines && words.join(' ').length > lines.join(' ').length) {
    const last = lines[maxLines - 1];
    lines[maxLines - 1] = last.length > 3 ? `${last.slice(0, last.length - 3)}...` : last;
  }
  return lines;
}

async function loadJpegBuffer(imgUrl: string): Promise<Buffer | null> {
  if (!imgUrl) return null;
  try {
    let raw: Buffer | null = null;
    if (/^https?:\/\//i.test(imgUrl)) {
      const res = await fetch(imgUrl, { cache: 'no-store' });
      if (!res.ok) return null;
      const arr = await res.arrayBuffer();
      raw = Buffer.from(arr);
    } else {
      const rel = imgUrl.replace(/^\//, '');
      const fullPath = path.join(process.cwd(), 'public', rel);
      if (!fs.existsSync(fullPath)) return null;
      raw = fs.readFileSync(fullPath);
    }
    return await sharp(raw)
      .resize(440, 240, { fit: 'contain', background: { r: 248, g: 250, b: 252, alpha: 1 } })
      .jpeg({ quality: 85 })
      .toBuffer();
  } catch {
    return null;
  }
}

function drawFooter(page: PDFPage, fontBold: PDFFont, pageNum: number, totalPages: number) {
  page.drawLine({
    start: { x: 36, y: 36 },
    end: { x: PAGE_W - 36, y: 36 },
    thickness: 0.75,
    color: C_BORDER,
  });
  page.drawText('BIN RASOOL ENTERPRISES  |  SIALKOT, PAKISTAN  |  B2B OEM APPAREL CATALOG', {
    x: 36,
    y: 22,
    size: 7.5,
    font: fontBold,
    color: C_MUTED,
  });
  const numText = `Page ${pageNum} of ${totalPages}`;
  page.drawText(numText, {
    x: PAGE_W - 36 - fontBold.widthOfTextAtSize(numText, 7.5),
    y: 22,
    size: 7.5,
    font: fontBold,
    color: C_MUTED,
  });
}

export async function GET() {
  try {
    const products = await getAllProducts();

    // Group products by category
    const byCategory = new Map<string, Product[]>();
    for (const p of products) {
      const cat = sanitizeText(p.category || 'General Apparel') || 'General Apparel';
      if (!byCategory.has(cat)) byCategory.set(cat, []);
      byCategory.get(cat)!.push(p);
    }

    const categories = Array.from(byCategory.entries());
    const pdfDoc = await PDFDocument.create();
    const fontReg = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    // 1. COVER PAGE
    const cover = pdfDoc.addPage([PAGE_W, PAGE_H]);
    cover.drawRectangle({ x: 0, y: 0, width: PAGE_W, height: PAGE_H, color: C_DARK });
    cover.drawRectangle({ x: 0, y: PAGE_H - 10, width: PAGE_W, height: 10, color: C_AMBER });

    cover.drawText('BIN RASOOL ENTERPRISES', {
      x: 48,
      y: PAGE_H - 90,
      size: 13,
      font: fontBold,
      color: C_AMBER,
    });
    cover.drawText('DIRECT SIALKOT OEM & PRIVATE LABEL FACTORY', {
      x: 48,
      y: PAGE_H - 110,
      size: 9.5,
      font: fontBold,
      color: rgb(148 / 255, 163 / 255, 184 / 255),
    });

    cover.drawText('2026 B2B APPAREL', {
      x: 48,
      y: PAGE_H - 195,
      size: 36,
      font: fontBold,
      color: C_WHITE,
    });
    cover.drawText('PRODUCT CATALOG', {
      x: 48,
      y: PAGE_H - 238,
      size: 36,
      font: fontBold,
      color: C_AMBER,
    });

    cover.drawText(
      'Custom Sportswear, Activewear, Heavyweight Streetwear, Combat Gear & Denim.',
      {
        x: 48,
        y: PAGE_H - 275,
        size: 11.5,
        font: fontReg,
        color: rgb(203 / 255, 213 / 255, 225 / 255),
      }
    );

    // 4 Factory Stat Boxes
    const stats = [
      { label: 'MINIMUM ORDER', value: '50 Pieces / Style & Colour' },
      { label: 'SAMPLE LEAD TIME', value: '7-10 Business Days' },
      { label: 'PRIVATE LABEL', value: '100% Custom OEM' },
      { label: 'GLOBAL EXPORT', value: 'DHL / Air / Sea' },
    ];
    stats.forEach((st, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const bx = 48 + col * 255;
      const by = PAGE_H - 365 - row * 72;
      cover.drawRectangle({
        x: bx,
        y: by,
        width: 240,
        height: 56,
        color: C_SLATE,
        borderColor: rgb(51 / 255, 65 / 255, 85 / 255),
        borderWidth: 1,
      });
      cover.drawText(st.label, { x: bx + 14, y: by + 35, size: 8, font: fontBold, color: C_AMBER });
      cover.drawText(st.value, { x: bx + 14, y: by + 15, size: 12.5, font: fontBold, color: C_WHITE });
    });

    // Category Index on Cover
    cover.drawText(`CATALOG INDEX (${products.length} STYLES ACROSS ${categories.length} CATEGORIES)`, {
      x: 48,
      y: 265,
      size: 9.5,
      font: fontBold,
      color: C_AMBER,
    });

    categories.slice(0, 10).forEach(([cat, items], idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const cx = 48 + col * 255;
      const cy = 235 - row * 24;
      cover.drawText(`- ${cat} (${items.length})`, {
        x: cx,
        y: cy,
        size: 10,
        font: fontReg,
        color: rgb(226 / 255, 232 / 255, 240 / 255),
      });
    });

    cover.drawText('https://binrasoolenterprises.com  |  info@binrasoolenterprises.com', {
      x: 48,
      y: 42,
      size: 9.5,
      font: fontBold,
      color: rgb(148 / 255, 163 / 255, 184 / 255),
    });

    // 2. PRODUCT PAGES (6 cards per page: 2 columns x 3 rows)
    const productPages: PDFPage[] = [];
    const CARD_W = 252;
    const CARD_H = 222;
    const GAP_X = 19;
    const GAP_Y = 16;
    const START_X = 36;
    const TOP_Y = PAGE_H - 92;

    for (const [catName, catItems] of categories) {
      for (let i = 0; i < catItems.length; i += 6) {
        const chunk = catItems.slice(i, i + 6);
        const page = pdfDoc.addPage([PAGE_W, PAGE_H]);
        productPages.push(page);

        // Top Header Bar
        page.drawRectangle({ x: 0, y: PAGE_H - 58, width: PAGE_W, height: 58, color: C_DARK });
        page.drawRectangle({ x: 0, y: PAGE_H - 61, width: PAGE_W, height: 3, color: C_AMBER });
        page.drawText(catName.toUpperCase(), {
          x: 36,
          y: PAGE_H - 36,
          size: 14,
          font: fontBold,
          color: C_WHITE,
        });
        const badge = `${catItems.length} Styles`;
        page.drawText(badge, {
          x: PAGE_W - 36 - fontBold.widthOfTextAtSize(badge, 10),
          y: PAGE_H - 34,
          size: 10,
          font: fontBold,
          color: C_AMBER,
        });

        for (let idx = 0; idx < chunk.length; idx++) {
          const item = chunk[idx];
          const col = idx % 2;
          const row = Math.floor(idx / 2);
          const x = START_X + col * (CARD_W + GAP_X);
          const y = TOP_Y - CARD_H - row * (CARD_H + GAP_Y);

          // Card Box
          page.drawRectangle({
            x,
            y,
            width: CARD_W,
            height: CARD_H,
            color: C_WHITE,
            borderColor: C_BORDER,
            borderWidth: 1,
          });

          // Image Area (top 116pt)
          const imgH = 116;
          const imgY = y + CARD_H - imgH;
          page.drawRectangle({ x: x + 1, y: imgY, width: CARD_W - 2, height: imgH - 1, color: C_BG_LIGHT });

          const jpgBuf = await loadJpegBuffer(item.image_url);
          if (jpgBuf) {
            try {
              const embedded = await pdfDoc.embedJpg(jpgBuf);
              page.drawImage(embedded, { x: x + 1, y: imgY, width: CARD_W - 2, height: imgH - 1 });
            } catch {
              // ignore broken image
            }
          }

          // Category Label
          page.drawText(sanitizeText(item.category).toUpperCase(), {
            x: x + 10,
            y: imgY - 14,
            size: 7.2,
            font: fontBold,
            color: C_ORANGE_TEXT,
          });

          // Product Title (max 2 lines)
          const titleLines = wrapText(item.name, 36, 2);
          titleLines.forEach((line, li) => {
            page.drawText(line, {
              x: x + 10,
              y: imgY - 28 - li * 12,
              size: 9.8,
              font: fontBold,
              color: C_TEXT,
            });
          });

          // Description (max 2 lines)
          const descLines = wrapText(item.description, 44, 2);
          descLines.forEach((line, li) => {
            page.drawText(line, {
              x: x + 10,
              y: imgY - 56 - li * 10.5,
              size: 7.8,
              font: fontReg,
              color: C_MUTED,
            });
          });

          // Bottom Spec Strip
          page.drawLine({
            start: { x: x + 10, y: y + 22 },
            end: { x: x + CARD_W - 10, y: y + 22 },
            thickness: 0.6,
            color: C_BORDER,
          });
          const catLower = (item.category || '').toLowerCase();
          const moq = /boxing|combat|mma|bjj|gloves|denim|jeans|leather|jacket/.test(catLower) ? '30 pcs' : '50 pcs';
          page.drawText(`MOQ: ${moq}  •  Custom OEM / Private Label`, {
            x: x + 10,
            y: y + 9,
            size: 7.5,
            font: fontBold,
            color: C_DARK,
          });
        }
      }
    }

    // Add page footers to all inside pages
    const totalPages = pdfDoc.getPageCount();
    productPages.forEach((p, idx) => {
      drawFooter(p, fontBold, idx + 2, totalPages);
    });

    const pdfBytes = await pdfDoc.save();

    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="Bin-Rasool-Enterprises-Product-Catalog-2026.pdf"',
        'Cache-Control': 'no-store',
      },
    });
  } catch (err: any) {
    console.error('[Catalog PDF] Generation error:', err);
    return NextResponse.json(
      { error: err?.message || 'Failed to generate catalog PDF' },
      { status: 500 }
    );
  }
}
