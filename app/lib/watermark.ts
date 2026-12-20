import path from 'node:path';
import fs from 'node:fs';
import sharp from 'sharp';

const LIGHT_BG_MARK_PATH = path.join(process.cwd(), 'public', 'icon.png');
const DARK_BG_MARK_PATH = path.join(process.cwd(), 'public', 'images', 'site', 'bre-brand-mark-dark.webp');

const SUPPORTED_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

/**
 * Stamps the Bin Rasool ("BR") brand mark in the top-right corner of raster images,
 * matching the placement and proportions used across the existing product catalog.
 */
export async function applyBrWatermark(
  inputBuffer: Buffer,
  extOrMime: string
): Promise<{ buffer: Buffer; applied: boolean }> {
  const hint = (extOrMime || '').toLowerCase();
  const isSupported =
    SUPPORTED_EXTS.has(hint) ||
    hint === 'image/jpeg' ||
    hint === 'image/png' ||
    hint === 'image/webp';

  if (!isSupported) {
    return { buffer: inputBuffer, applied: false };
  }

  // Normalize orientation first so the watermark always sits in the visual top-right corner
  const baseImg = sharp(inputBuffer).rotate();
  const meta = await baseImg.metadata();
  const width = meta.width || 0;
  const height = meta.height || 0;

  // Skip tiny thumbnails/icons to avoid covering the image
  if (width < 180 || height < 180) {
    return { buffer: inputBuffer, applied: false };
  }

  // Match catalog proportions (~8.2% width, ~4.2% top/right margin)
  const markWidth = Math.max(40, Math.min(260, Math.round(width * 0.082)));
  const marginRight = Math.max(12, Math.round(width * 0.042));
  const marginTop = Math.max(12, Math.round(height * 0.042));

  // Sample average brightness of the top-right patch to pick navy vs white BR mark
  const probeW = Math.min(markWidth, Math.max(1, width - marginRight));
  const probeH = Math.min(Math.round(markWidth * 0.65), Math.max(1, height - marginTop));
  const probeLeft = Math.max(0, width - marginRight - probeW);
  const probeTop = Math.min(marginTop, Math.max(0, height - probeH));

  let useDarkBgMark = false;
  if (fs.existsSync(DARK_BG_MARK_PATH)) {
    const stats = await baseImg
      .clone()
      .extract({ left: probeLeft, top: probeTop, width: probeW, height: probeH })
      .stats();
    const r = stats.channels[0]?.mean ?? 200;
    const g = stats.channels[1]?.mean ?? 200;
    const b = stats.channels[2]?.mean ?? 200;
    const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    useDarkBgMark = luminance < 75;
  }

  const markSource = useDarkBgMark ? DARK_BG_MARK_PATH : LIGHT_BG_MARK_PATH;
  if (!fs.existsSync(markSource)) {
    return { buffer: inputBuffer, applied: false };
  }

  // Trim transparent padding around the logo so margin matches visual edges accurately
  const markBuffer = await sharp(markSource)
    .trim()
    .resize({ width: markWidth, withoutEnlargement: false })
    .png()
    .toBuffer();

  const markMeta = await sharp(markBuffer).metadata();
  const actualMarkW = markMeta.width || markWidth;
  const actualMarkH = markMeta.height || Math.round(markWidth * 0.65);

  const left = Math.max(0, width - marginRight - actualMarkW);
  const top = Math.max(0, Math.min(marginTop, height - actualMarkH));

  let pipeline = baseImg.composite([{ input: markBuffer, left, top }]);

  if (hint === '.jpg' || hint === '.jpeg' || hint === 'image/jpeg' || meta.format === 'jpeg') {
    pipeline = pipeline.jpeg({ quality: 90, mozjpeg: true });
  } else if (hint === '.webp' || hint === 'image/webp' || meta.format === 'webp') {
    pipeline = pipeline.webp({ quality: 90 });
  } else {
    pipeline = pipeline.png({ compressionLevel: 8 });
  }

  const outBuffer = await pipeline.toBuffer();
  return { buffer: outBuffer, applied: true };
}
