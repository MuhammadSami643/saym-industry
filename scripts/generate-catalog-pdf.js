const fs = require('fs');
const path = require('path');
const { PDFDocument, rgb, StandardFonts } = require('pdf-lib');
const sharp = require('sharp');

// Colors
const COLOR_DARK = rgb(15 / 255, 23 / 255, 42 / 255);       // #0f172a
const COLOR_AMBER = rgb(243 / 255, 166 / 255, 38 / 255);    // #f3a626
const COLOR_AMBER_DARK = rgb(180 / 255, 83 / 255, 9 / 255); // #b45309
const COLOR_GRAY_BG = rgb(248 / 255, 250 / 255, 252 / 255); // #f8fafc
const COLOR_BORDER = rgb(226 / 255, 232 / 255, 240 / 255);  // #e2e8f0
const COLOR_TEXT = rgb(30 / 255, 41 / 255, 59 / 255);       // #1e293b
const COLOR_MUTED = rgb(100 / 255, 116 / 255, 139 / 255);   // #64748b
const COLOR_WHITE = rgb(1, 1, 1);
const COLOR_GREEN = rgb(22 / 255, 101 / 255, 52 / 255);     // #166534
const COLOR_GREEN_BG = rgb(220 / 255, 252 / 255, 231 / 255);// #dcfce7

async function loadAndConvertImage(imgRelPath) {
  try {
    const cleanRel = imgRelPath.replace(/^\//, '');
    const fullPath = path.join(process.cwd(), 'public', cleanRel);
    if (!fs.existsSync(fullPath)) {
      console.warn(`[PDF Builder] Image not found: ${fullPath}`);
      return null;
    }
    // Resize and convert to optimized JPEG buffer
    const buffer = await sharp(fullPath)
      .resize(400, 400, { fit: 'cover', position: 'center' })
      .jpeg({ quality: 85 })
      .toBuffer();
    return buffer;
  } catch (err) {
    console.warn(`[PDF Builder] Error processing image ${imgRelPath}:`, err.message);
    return null;
  }
}

function wrapText(text, maxChars) {
  if (!text) return [];
  const words = text.split(' ');
  const lines = [];
  let currentLine = '';

  for (const word of words) {
    if ((currentLine + ' ' + word).trim().length <= maxChars) {
      currentLine = (currentLine + ' ' + word).trim();
    } else {
      if (currentLine) lines.push(currentLine);
      currentLine = word;
    }
  }
  if (currentLine) lines.push(currentLine);
  return lines;
}

async function buildCatalogPDF() {
  console.log('🚀 Generating Bin Rasool Enterprises Professional Product Catalog (PDF)...');

  const catalogDataPath = path.join(process.cwd(), 'data', 'catalog_products.json');
  if (!fs.existsSync(catalogDataPath)) {
    throw new Error('data/catalog_products.json not found!');
  }
  const products = JSON.parse(fs.readFileSync(catalogDataPath, 'utf8'));

  // Group products by category
  const categoriesMap = {};
  for (const p of products) {
    if (!categoriesMap[p.category]) {
      categoriesMap[p.category] = [];
    }
    categoriesMap[p.category].push(p);
  }

  const categoryNames = Object.keys(categoriesMap);
  console.log(`Found ${products.length} products across ${categoryNames.length} categories.`);

  const pdfDoc = await PDFDocument.create();
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontItalic = await pdfDoc.embedFont(StandardFonts.HelveticaOblique);

  const PAGE_WIDTH = 595.28;  // A4
  const PAGE_HEIGHT = 841.89; // A4

  // Helper for footer on inside pages
  function drawPageFooter(page, pageNum, totalPages) {
    page.drawLine({
      start: { x: 40, y: 35 },
      end: { x: PAGE_WIDTH - 40, y: 35 },
      thickness: 0.75,
      color: COLOR_BORDER,
    });
    page.drawText('BIN RASOOL ENTERPRISES • 2026 OFFICIAL B2B CATALOG • SIALKOT, PAKISTAN', {
      x: 40,
      y: 22,
      size: 7.5,
      font: fontBold,
      color: COLOR_MUTED,
    });
    page.drawText(`Page ${pageNum} of ${totalPages}`, {
      x: PAGE_WIDTH - 90,
      y: 22,
      size: 7.5,
      font: fontRegular,
      color: COLOR_MUTED,
    });
  }

  // =========================================================================
  // PAGE 1: COVER PAGE
  // =========================================================================
  console.log('📄 Building Page 1: Executive Cover Page...');
  const coverPage = pdfDoc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);

  // Dark Industrial Header Background
  coverPage.drawRectangle({
    x: 0,
    y: PAGE_HEIGHT - 320,
    width: PAGE_WIDTH,
    height: 320,
    color: COLOR_DARK,
  });

  // Top Amber Accent Line
  coverPage.drawRectangle({
    x: 0,
    y: PAGE_HEIGHT - 6,
    width: PAGE_WIDTH,
    height: 6,
    color: COLOR_AMBER,
  });

  // Brand Name
  coverPage.drawText('BIN RASOOL ENTERPRISES', {
    x: 48,
    y: PAGE_HEIGHT - 85,
    size: 28,
    font: fontBold,
    color: COLOR_WHITE,
  });

  coverPage.drawText('CUSTOM APPAREL & COMBAT GEAR MANUFACTURER • SIALKOT, PAKISTAN', {
    x: 48,
    y: PAGE_HEIGHT - 110,
    size: 9.5,
    font: fontBold,
    color: COLOR_AMBER,
  });

  coverPage.drawLine({
    start: { x: 48, y: PAGE_HEIGHT - 126 },
    end: { x: PAGE_WIDTH - 48, y: PAGE_HEIGHT - 126 },
    thickness: 1,
    color: rgb(255 / 255, 255 / 255, 255 / 255, 0.2),
  });

  // Catalog Title
  coverPage.drawText('2026 OFFICIAL B2B EXPORT CATALOG', {
    x: 48,
    y: PAGE_HEIGHT - 170,
    size: 21,
    font: fontBold,
    color: COLOR_WHITE,
  });

  coverPage.drawText('Wholesale Lookbook • Technical Specifications • Private Label Manufacturing', {
    x: 48,
    y: PAGE_HEIGHT - 195,
    size: 11,
    font: fontRegular,
    color: rgb(203 / 255, 213 / 255, 225 / 255),
  });

  // Badges on Cover
  const badges = [
    'LOW MOQ: FROM 50 PCS',
    'SAMPLING: 7-10 DAYS',
    'WORLDWIDE DHL / AIR CARGO',
    'AQL 2.5 INSPECTION'
  ];
  let badgeX = 48;
  for (const b of badges) {
    coverPage.drawRectangle({
      x: badgeX,
      y: PAGE_HEIGHT - 240,
      width: 112,
      height: 22,
      color: rgb(30 / 255, 41 / 255, 59 / 255),
      borderColor: rgb(71 / 255, 85 / 255, 105 / 255),
      borderWidth: 1,
    });
    coverPage.drawText(b, {
      x: badgeX + 6,
      y: PAGE_HEIGHT - 233,
      size: 6.5,
      font: fontBold,
      color: COLOR_WHITE,
    });
    badgeX += 124;
  }

  // Cover Feature Highlights Section
  coverPage.drawText('MANUFACTURING DIVISIONS OVERVIEW', {
    x: 48,
    y: PAGE_HEIGHT - 355,
    size: 13,
    font: fontBold,
    color: COLOR_DARK,
  });

  coverPage.drawText('Direct Sialkot export factory supporting global startup brands, established labels and gym chains.', {
    x: 48,
    y: PAGE_HEIGHT - 372,
    size: 9.5,
    font: fontRegular,
    color: COLOR_MUTED,
  });

  // 10 Divisions Quick Grid on Cover
  const divisions = [
    { title: '1. Fitness & Gym Activewear', desc: 'Seamless squat-proof leggings, sports bras, matching gym sets.' },
    { title: '2. Heavyweight Hoodies & Fleece', desc: '450–500 GSM luxury French terry, oversized streetwear drops.' },
    { title: '3. Boxing Gloves & Combat Equipment', desc: 'Cowhide leather sparring gloves, fight shorts, headgear.' },
    { title: '4. Sublimated Sportswear & Teamwear', desc: 'Custom match jerseys, soccer kits, basketball uniforms.' },
    { title: '5. Streetwear & Modern Outerwear', desc: 'Acid-wash boxy tees, utility cargo pants, varsity jackets.' },
    { title: '6. Custom Denim Jeans & Selvedge', desc: '14.5 oz raw selvedge, carpenter fits, vintage stone washes.' },
    { title: '7. Athletic Tracksuits & Warmups', desc: 'Poly-tricot warmups, crinkle nylon windbreakers, travel sets.' },
    { title: '8. Compression Wear & Baselayers', desc: '4-way stretch graduated compression tights, rashguards.' },
    { title: '9. MMA & BJJ Gis (Kimonos)', desc: 'IBJJF-compliant pearl weave kimonos, grappling spats.' },
    { title: '10. Turnkey Private Label Trims', desc: 'Woven damask neck labels, foil hangtags, frosted EVA bags.' },
  ];

  let divY = PAGE_HEIGHT - 410;
  for (let i = 0; i < divisions.length; i += 2) {
    const left = divisions[i];
    const right = divisions[i + 1];

    // Left Box
    coverPage.drawRectangle({
      x: 48,
      y: divY - 30,
      width: 240,
      height: 40,
      color: COLOR_GRAY_BG,
      borderColor: COLOR_BORDER,
      borderWidth: 1,
    });
    coverPage.drawText(left.title, { x: 56, y: divY - 10, size: 8.5, font: fontBold, color: COLOR_DARK });
    coverPage.drawText(left.desc, { x: 56, y: divY - 22, size: 7, font: fontRegular, color: COLOR_MUTED });

    // Right Box
    if (right) {
      coverPage.drawRectangle({
        x: 308,
        y: divY - 30,
        width: 240,
        height: 40,
        color: COLOR_GRAY_BG,
        borderColor: COLOR_BORDER,
        borderWidth: 1,
      });
      coverPage.drawText(right.title, { x: 316, y: divY - 10, size: 8.5, font: fontBold, color: COLOR_DARK });
      coverPage.drawText(right.desc, { x: 316, y: divY - 22, size: 7, font: fontRegular, color: COLOR_MUTED });
    }

    divY -= 50;
  }

  // Cover Bottom Factory Contact Bar
  coverPage.drawRectangle({
    x: 48,
    y: 40,
    width: PAGE_WIDTH - 96,
    height: 70,
    color: COLOR_DARK,
    borderRadius: 8,
  });

  coverPage.drawText('DIRECT FACTORY CONTACT & INQUIRIES', {
    x: 64,
    y: 88,
    size: 10,
    font: fontBold,
    color: COLOR_AMBER,
  });

  coverPage.drawText('WhatsApp Production Line: +92 313 3599241  |  Email: contact@binrasoolenterprises.com', {
    x: 64,
    y: 72,
    size: 8.5,
    font: fontRegular,
    color: COLOR_WHITE,
  });

  coverPage.drawText('Factory: Capital Road, Sialkot 51310, Punjab, Pakistan  |  Web: https://binrasoolenterprises.com', {
    x: 64,
    y: 54,
    size: 8,
    font: fontRegular,
    color: rgb(203 / 255, 213 / 255, 225 / 255),
  });

  // =========================================================================
  // PAGE 2: EXECUTIVE OVERVIEW & MANUFACTURING POLICY
  // =========================================================================
  console.log('📄 Building Page 2: Factory Capabilities & Terms Matrix...');
  const page2 = pdfDoc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);

  // Page Header
  page2.drawText('EXECUTIVE FACTORY SUMMARY', { x: 48, y: PAGE_HEIGHT - 60, size: 9, font: fontBold, color: COLOR_AMBER_DARK });
  page2.drawText('Manufacturing Capabilities & Wholesale Terms', { x: 48, y: PAGE_HEIGHT - 80, size: 18, font: fontBold, color: COLOR_DARK });
  page2.drawLine({
    start: { x: 48, y: PAGE_HEIGHT - 92 },
    end: { x: PAGE_WIDTH - 48, y: PAGE_HEIGHT - 92 },
    thickness: 1.5,
    color: COLOR_DARK,
  });

  // 4 Top Metrics Boxes
  const metrics = [
    { label: 'PRODUCTION MOQ', val: '50 Pcs / Style', sub: 'Low Barrier for Startups' },
    { label: 'SAMPLE LEAD TIME', val: '7 – 10 Days', sub: 'DHL / FedEx Door Delivery' },
    { label: 'BULK TURNAROUND', val: '18 – 25 Days', sub: 'AQL 2.5 QC Standard' },
    { label: 'EXPORT INCOTERMS', val: 'FOB / CIF / DDP', sub: 'Air Cargo & Ocean Freight' },
  ];
  let mX = 48;
  for (const m of metrics) {
    page2.drawRectangle({
      x: mX,
      y: PAGE_HEIGHT - 165,
      width: 116,
      height: 60,
      color: COLOR_GRAY_BG,
      borderColor: COLOR_BORDER,
      borderWidth: 1,
    });
    page2.drawText(m.label, { x: mX + 10, y: PAGE_HEIGHT - 122, size: 7.5, font: fontBold, color: COLOR_MUTED });
    page2.drawText(m.val, { x: mX + 10, y: PAGE_HEIGHT - 140, size: 12, font: fontBold, color: COLOR_DARK });
    page2.drawText(m.sub, { x: mX + 10, y: PAGE_HEIGHT - 156, size: 6.5, font: fontRegular, color: COLOR_GREEN });
    mX += 128;
  }

  // Terms Table
  page2.drawText('FACTORY OPERATIONS & TECHNICAL POLICIES', { x: 48, y: PAGE_HEIGHT - 195, size: 11, font: fontBold, color: COLOR_DARK });

  const termsData = [
    { title: 'Physical Sampling Policy', desc: 'Pre-production counter-sample manufactured and courier-dispatched for fit, stitching and fabric validation before mass cutting.' },
    { title: 'Tech Pack & Design Assistance', desc: 'We accept Adobe Illustrator (.ai), PDF tech packs, hand sketches or reference brand samples to develop complete graded patterns.' },
    { title: 'Fabric Sourcing & Testing', desc: 'OEKO-TEX certified reactive dyeing, 4-way stretch interlock, 450 GSM French terry, moisture-wicking poly knits & cowhide leather.' },
    { title: 'Quality Assurance Protocol', desc: '100% inline inspection + MIL-STD-105E / AQL 2.5 final audit covering stitch density, tensile strength and dimensional stability.' },
    { title: 'Turnkey Private Label Trims', desc: 'High-density 50D damask woven neck labels, 600 GSM foil hangtags, matte frosted EVA polybags and custom branded cartons.' },
    { title: 'Worldwide Logistics & Customs', desc: 'Daily express air freight dispatches via DHL Express, FedEx and DDP cargo clearance directly into USA, UK, EU, UAE & Australia.' }
  ];

  let termY = PAGE_HEIGHT - 225;
  for (const t of termsData) {
    page2.drawRectangle({
      x: 48,
      y: termY - 42,
      width: PAGE_WIDTH - 96,
      height: 48,
      color: COLOR_WHITE,
      borderColor: COLOR_BORDER,
      borderWidth: 1,
    });
    // Accent bullet
    page2.drawRectangle({
      x: 48,
      y: termY - 42,
      width: 4,
      height: 48,
      color: COLOR_AMBER,
    });
    page2.drawText(t.title, { x: 62, y: termY - 14, size: 9.5, font: fontBold, color: COLOR_DARK });
    page2.drawText(t.desc, { x: 62, y: termY - 30, size: 8, font: fontRegular, color: COLOR_MUTED });
    termY -= 58;
  }

  // Branding Customization Methods
  page2.drawText('IN-HOUSE APPAREL BRANDING & DECORATION TECHNIQUES', { x: 48, y: termY - 15, size: 11, font: fontBold, color: COLOR_DARK });

  const methods = [
    { name: '3D High-Density Puff Printing', best: 'Streetwear Hoodies & Tees' },
    { name: 'Italian Dye-Sublimation', best: 'Sports Jerseys & Rashguards' },
    { name: 'Chenille & Chainstitch Embroidery', best: 'Varsity Jackets & Sweats' },
    { name: 'Direct-to-Film (DTF) & Screenprint', best: 'Multi-Color Complex Art' },
    { name: 'Raised Matte Silicone Transfers', best: 'Gymwear & Activewear Sets' },
    { name: 'Embossed & Debossed Leather', best: 'Boxing Gloves & Fight Gear' },
  ];

  let methX = 48;
  let methY = termY - 42;
  for (let i = 0; i < methods.length; i++) {
    const m = methods[i];
    page2.drawRectangle({
      x: methX,
      y: methY - 22,
      width: 240,
      height: 32,
      color: COLOR_GRAY_BG,
      borderColor: COLOR_BORDER,
      borderWidth: 1,
    });
    page2.drawText(m.name, { x: methX + 10, y: methY - 7, size: 8, font: fontBold, color: COLOR_DARK });
    page2.drawText(`Best for: ${m.best}`, { x: methX + 10, y: methY - 18, size: 7, font: fontRegular, color: COLOR_MUTED });

    if (i % 2 === 0) {
      methX += 256;
    } else {
      methX = 48;
      methY -= 40;
    }
  }

  drawPageFooter(page2, 2, 13);

  // =========================================================================
  // PAGES 3 TO 12: 10 CATEGORY LOOKBOOK PAGES
  // =========================================================================
  const categoryHeaders = {
    'Fitness & Activewear': {
      subtitle: 'Seamless squat-proof leggings, sports bras, ribbed workout sets, anti-chafe compression knits.',
      specs: '75/25 Nylon Spandex • 240–280 GSM • 4-Needle 6-Thread Flatlock • High-Waist Tummy Control'
    },
    'Heavyweight Hoodies & Fleece': {
      subtitle: '450–500 GSM luxury French terry hoodies, oversized streetwear fits, custom dyed fleece.',
      specs: '100% Combed Cotton French Terry • 450–500 GSM • Double-Layered Hood • Pre-Shrunk Reactive Dye'
    },
    'Boxing Gloves & Fight Gear': {
      subtitle: 'Professional competition sparring gloves, leather headgear, punch mitts, championship fight kits.',
      specs: 'A-Grade Cowhide Leather • Multi-Layer Latex Foam • Ergonomic Thumb Lock • Reinforced Wrist Wrap'
    },
    'Sportswear & Teamwear': {
      subtitle: 'Sublimated match jerseys, athletic training kits, basketball uniforms, club teamwear sets.',
      specs: 'Interlock Poly-Mesh • Italian Reactive Inks • Zero Fade Sublimation • Moisture-Wicking DryFit'
    },
    'Streetwear & Outerwear': {
      subtitle: 'Acid-washed tees, drop-shoulder silhouettes, utility cargo pants, varsity jackets.',
      specs: 'Vintage Mineral Enzyme Wash • 280 GSM Heavy Cotton • Boxy Drop-Shoulder • Custom Metal Hardware'
    },
    'Custom Denim & Jeans': {
      subtitle: '13–15 oz authentic raw selvedge denim, enzyme stone washes, relaxed skater fits, carpenter jeans.',
      specs: '14.5 oz Redline Selvedge Denim • Copper Rivets & Custom Shanks • YKK Zippers • 90s Relaxed Fit'
    },
    'Custom Tracksuits & Warmups': {
      subtitle: 'Poly-tricot athletic tracksuits, crinkle nylon windbreakers, vintage velour sets, travel warmups.',
      specs: 'Poly-Tricot & Crinkle Nylon • Custom Ribbed Collars • DWR Water-Repellent • Contrast Piping'
    },
    'Compression Wear & Baselayers': {
      subtitle: 'Graduated compression tights, ergonomic rashguards, thermal baselayers, recovery apparel.',
      specs: '80/20 Micro-Poly Spandex • Graduated Compression • Flatlock Stitching • UPF 50+ Sun Protection'
    },
    'MMA, BJJ Gis & Rashguards': {
      subtitle: 'IBJJF-compliant pearl weave kimonos, ripstop pants, 4-way stretch grappling rashguards.',
      specs: '450 GSM Pearl Weave Cotton • 10 oz Ripstop Pants • Sublimated Grappling Spats • Triple-Stitched'
    },
    'Private Label Trims & Packaging': {
      subtitle: 'High-density damask woven neck labels, 600 GSM foil hangtags, frosted EVA zipper polybags.',
      specs: '50D High-Density Woven • 600 GSM Foil Hangtags • Frosted EVA Zipper Bags • Custom Barcodes'
    }
  };

  let currentPageNum = 3;

  for (const catName of categoryNames) {
    console.log(`📄 Building Page ${currentPageNum}: Category "${catName}"...`);
    const page = pdfDoc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);

    const catInfo = categoryHeaders[catName] || {
      subtitle: 'Custom manufacturing division with OEM/ODM brand specifications.',
      specs: 'Custom GSM & Materials • Low MOQ from 50 pcs • Worldwide DHL Shipping'
    };

    // Category Page Header
    page.drawText(`DIVISION ${currentPageNum - 2} OF 10`, { x: 48, y: PAGE_HEIGHT - 55, size: 8, font: fontBold, color: COLOR_AMBER_DARK });
    page.drawText(catName.toUpperCase(), { x: 48, y: PAGE_HEIGHT - 75, size: 17, font: fontBold, color: COLOR_DARK });
    page.drawText(catInfo.subtitle, { x: 48, y: PAGE_HEIGHT - 92, size: 8.5, font: fontRegular, color: COLOR_MUTED });

    // Technical Specs Bar
    page.drawRectangle({
      x: 48,
      y: PAGE_HEIGHT - 122,
      width: PAGE_WIDTH - 96,
      height: 22,
      color: COLOR_GRAY_BG,
      borderColor: COLOR_BORDER,
      borderWidth: 1,
    });
    page.drawText('SPECIFICATIONS:', { x: 56, y: PAGE_HEIGHT - 114, size: 7, font: fontBold, color: COLOR_DARK });
    page.drawText(catInfo.specs, { x: 132, y: PAGE_HEIGHT - 114, size: 7, font: fontRegular, color: COLOR_AMBER_DARK });

    page.drawLine({
      start: { x: 48, y: PAGE_HEIGHT - 132 },
      end: { x: PAGE_WIDTH - 48, y: PAGE_HEIGHT - 132 },
      thickness: 1,
      color: COLOR_BORDER,
    });

    // 4 Featured Products in 2x2 Layout
    const catProducts = categoriesMap[catName] || [];
    const displayProducts = catProducts.slice(0, 4);

    const positions = [
      { x: 48, y: PAGE_HEIGHT - 430 },   // Top Left
      { x: 304, y: PAGE_HEIGHT - 430 },  // Top Right
      { x: 48, y: PAGE_HEIGHT - 745 },   // Bottom Left
      { x: 304, y: PAGE_HEIGHT - 745 },  // Bottom Right
    ];

    for (let pIdx = 0; pIdx < displayProducts.length; pIdx++) {
      const prod = displayProducts[pIdx];
      const pos = positions[pIdx];
      const cardWidth = 244;
      const cardHeight = 300;

      // Card Background
      page.drawRectangle({
        x: pos.x,
        y: pos.y,
        width: cardWidth,
        height: cardHeight,
        color: COLOR_WHITE,
        borderColor: COLOR_BORDER,
        borderWidth: 1,
      });

      // Product Image (Square Container: 180x180)
      const imgBuffer = await loadAndConvertImage(prod.image_url);
      if (imgBuffer) {
        try {
          const embeddedImg = await pdfDoc.embedJpg(imgBuffer);
          const imgSize = 160;
          const imgX = pos.x + (cardWidth - imgSize) / 2;
          const imgY = pos.y + cardHeight - imgSize - 12;

          page.drawImage(embeddedImg, {
            x: imgX,
            y: imgY,
            width: imgSize,
            height: imgSize,
          });

          // Subtle Image Border
          page.drawRectangle({
            x: imgX,
            y: imgY,
            width: imgSize,
            height: imgSize,
            borderColor: COLOR_BORDER,
            borderWidth: 0.5,
          });
        } catch (imgErr) {
          console.warn(`Could not embed image for ${prod.name}:`, imgErr.message);
        }
      }

      // Product Info Area
      const textStartY = pos.y + 110;

      // Category Tag
      page.drawText(catName.toUpperCase(), {
        x: pos.x + 12,
        y: textStartY,
        size: 7,
        font: fontBold,
        color: COLOR_AMBER_DARK,
      });

      // Product Name
      const nameLines = wrapText(prod.name, 28);
      let nameY = textStartY - 14;
      for (const nl of nameLines.slice(0, 2)) {
        page.drawText(nl, {
          x: pos.x + 12,
          y: nameY,
          size: 9.5,
          font: fontBold,
          color: COLOR_DARK,
        });
        nameY -= 12;
      }

      // Description
      const descLines = wrapText(prod.description, 36);
      let descY = nameY - 4;
      for (const dl of descLines.slice(0, 3)) {
        page.drawText(dl, {
          x: pos.x + 12,
          y: descY,
          size: 7.5,
          font: fontRegular,
          color: COLOR_MUTED,
        });
        descY -= 10;
      }

      // Card Bottom Bar (MOQ & Inquiry Tag)
      page.drawRectangle({
        x: pos.x,
        y: pos.y,
        width: cardWidth,
        height: 24,
        color: COLOR_GRAY_BG,
        borderColor: COLOR_BORDER,
        borderWidth: 0.5,
      });

      page.drawText('MOQ: 50 PCS • CUSTOM SAMPLES AVAILABLE', {
        x: pos.x + 12,
        y: pos.y + 8,
        size: 7,
        font: fontBold,
        color: COLOR_DARK,
      });
    }

    drawPageFooter(page, currentPageNum, 13);
    currentPageNum++;
  }

  // =========================================================================
  // PAGE 13: HOW TO ORDER & CUSTOM SAMPLING WORKFLOW
  // =========================================================================
  console.log('📄 Building Page 13: Order Guide & Direct Factory Contact (Back Cover)...');
  const backPage = pdfDoc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);

  backPage.drawText('ORDER PLACEMENT & WORKFLOW', { x: 48, y: PAGE_HEIGHT - 60, size: 9, font: fontBold, color: COLOR_AMBER_DARK });
  backPage.drawText('5-Step Sampling & Bulk Production Protocol', { x: 48, y: PAGE_HEIGHT - 80, size: 18, font: fontBold, color: COLOR_DARK });
  backPage.drawLine({
    start: { x: 48, y: PAGE_HEIGHT - 92 },
    end: { x: PAGE_WIDTH - 48, y: PAGE_HEIGHT - 92 },
    thickness: 1.5,
    color: COLOR_DARK,
  });

  const steps = [
    { num: '01', title: 'Submit Tech Pack or Reference Garment', desc: 'Send CAD drawings, spec sheets, high-res photos or physical samples with your target measurements, fabrics and branding placements.' },
    { num: '02', title: 'Formal Quotation & Material Sourcing', desc: 'Our merchandising team provides a detailed FOB/DDP unit price quote, fabric blend options, GSM validation and delivery timeline within 24 hours.' },
    { num: '03', title: 'Physical Counter-Sample Development (7–10 Days)', desc: 'We cut, sew and finish a complete branded prototype. High-res pre-shipment photos are shared followed by DHL Express international dispatch.' },
    { num: '04', title: 'Sample Approval & Bulk Production Run (18–25 Days)', desc: 'Upon sample approval and purchase order deposit, mass fabric rolls are knitted, dyed, laser-cut and stitched under continuous supervisor QC.' },
    { num: '05', title: 'AQL 2.5 Audit, Custom Packaging & Dispatch', desc: 'Every carton is polybagged, tagged and inspected according to international AQL 2.5 standards before direct air courier or ocean bill of lading.' },
  ];

  let stepY = PAGE_HEIGHT - 120;
  for (const s of steps) {
    backPage.drawRectangle({
      x: 48,
      y: stepY - 50,
      width: PAGE_WIDTH - 96,
      height: 56,
      color: COLOR_GRAY_BG,
      borderColor: COLOR_BORDER,
      borderWidth: 1,
    });

    // Step Number Badge
    backPage.drawRectangle({
      x: 60,
      y: stepY - 38,
      width: 32,
      height: 32,
      color: COLOR_DARK,
      borderRadius: 4,
    });
    backPage.drawText(s.num, {
      x: 67,
      y: stepY - 26,
      size: 13,
      font: fontBold,
      color: COLOR_AMBER,
    });

    backPage.drawText(s.title, {
      x: 104,
      y: stepY - 18,
      size: 10,
      font: fontBold,
      color: COLOR_DARK,
    });

    backPage.drawText(s.desc, {
      x: 104,
      y: stepY - 34,
      size: 8,
      font: fontRegular,
      color: COLOR_MUTED,
    });

    stepY -= 68;
  }

  // Final Call to Action Block
  backPage.drawRectangle({
    x: 48,
    y: 80,
    width: PAGE_WIDTH - 96,
    height: 190,
    color: COLOR_DARK,
    borderRadius: 10,
  });

  backPage.drawText('READY TO LAUNCH YOUR APPAREL COLLECTION?', {
    x: 72,
    y: 236,
    size: 14,
    font: fontBold,
    color: COLOR_AMBER,
  });

  backPage.drawText('Connect directly with an English-speaking production manager at our Sialkot manufacturing plant.', {
    x: 72,
    y: 218,
    size: 9.5,
    font: fontRegular,
    color: COLOR_WHITE,
  });

  backPage.drawLine({
    start: { x: 72, y: 206 },
    end: { x: PAGE_WIDTH - 72, y: 206 },
    thickness: 0.75,
    color: rgb(255 / 255, 255 / 255, 255 / 255, 0.2),
  });

  const contacts = [
    { label: 'DIRECT WHATSAPP LINE:', val: '+92 313 3599241 (24/7 Factory Fast Response)' },
    { label: 'EXPORT MERCHANDISING EMAIL:', val: 'contact@binrasoolenterprises.com' },
    { label: 'OFFICIAL PORTAL:', val: 'https://binrasoolenterprises.com' },
    { label: 'HEAD OFFICE & PLANT:', val: 'Capital Road, Sialkot 51310, Punjab, Pakistan' }
  ];

  let cY = 186;
  for (const c of contacts) {
    backPage.drawText(c.label, { x: 72, y: cY, size: 8, font: fontBold, color: COLOR_AMBER });
    backPage.drawText(c.val, { x: 230, y: cY, size: 8.5, font: fontRegular, color: COLOR_WHITE });
    cY -= 20;
  }

  drawPageFooter(backPage, 13, 13);

  // =========================================================================
  // SAVE OUTPUTS
  // =========================================================================
  const pdfBytes = await pdfDoc.save();

  const docsDir = path.join(process.cwd(), 'public', 'docs');
  if (!fs.existsSync(docsDir)) {
    fs.mkdirSync(docsDir, { recursive: true });
  }

  const outDocPath = path.join(docsDir, 'bin-rasool-enterprises-product-catalog-2026.pdf');
  fs.writeFileSync(outDocPath, pdfBytes);

  const outRootPath = path.join(process.cwd(), 'public', 'bin-rasool-enterprises-product-catalog.pdf');
  fs.writeFileSync(outRootPath, pdfBytes);

  const sizeKb = (pdfBytes.length / 1024).toFixed(1);
  const sizeMb = (pdfBytes.length / (1024 * 1024)).toFixed(2);
  console.log(`\n🎉 PDF GENERATION SUCCESSFUL!`);
  console.log(`📁 Saved to: public/docs/bin-rasool-enterprises-product-catalog-2026.pdf (${sizeMb} MB / ${sizeKb} KB)`);
  console.log(`📁 Saved to: public/bin-rasool-enterprises-product-catalog.pdf (${sizeMb} MB / ${sizeKb} KB)`);
  console.log(`📄 Total Pages: 13 Pages across all 10 factory categories.`);
}

buildCatalogPDF().catch(err => {
  console.error('❌ PDF Generation Failed:', err);
  process.exit(1);
});
