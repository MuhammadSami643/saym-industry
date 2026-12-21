import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const ROOT = process.cwd();
const PORT = 3197;
const BASE_URL = `http://127.0.0.1:${PORT}`;

function decode(str) {
  return String(str || '')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#x27;|&#39;|&apos;/gi, "'")
    .replace(/&ndash;/gi, '–')
    .replace(/&mdash;/gi, '—')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getMeta(head, attr, value) {
  const tags = head.match(/<meta\b[^>]*>/gi) || [];
  for (const tag of tags) {
    const aRe = new RegExp(`\\b${attr}=["']${value}["']`, 'i');
    if (aRe.test(tag)) {
      const cM = tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)')/i);
      if (cM) return decode(cM[1] ?? cM[2] ?? '');
    }
  }
  return '';
}

function extractBodyText(html) {
  const body = (html.match(/<body[^>]*>([\s\S]*?)<\/body>/i) || [, html])[1];
  return decode(
    body
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
      .replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
  );
}

function discoverRoutes() {
  const routes = new Set(['/']);
  const serverApp = path.join(ROOT, '.next', 'server', 'app');

  function walk(dir, rel) {
    if (!fs.existsSync(dir)) return;
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, e.name);
      const next = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) {
        if (['api', 'admin', '_next'].includes(e.name)) continue;
        walk(full, next);
      } else if (e.name.endsWith('.html')) {
        let r = '/' + next.replace(/\.html$/, '');
        if (r === '/index') r = '/';
        r = r.replace(/\/index$/, '') || '/';
        if (r.startsWith('/_') || r.includes('[')) continue;
        routes.add(r);
      }
    }
  }
  walk(serverApp, '');

  for (const e of fs.readdirSync(path.join(ROOT, 'app'), { withFileTypes: true })) {
    if (!e.isDirectory()) continue;
    if (['api', 'admin', 'components', 'lib', '[slug]'].includes(e.name)) continue;
    if (fs.existsSync(path.join(ROOT, 'app', e.name, 'page.tsx'))) {
      routes.add(`/${e.name}`);
    }
  }
  return routes;
}

const child = spawn(process.execPath, [path.resolve(ROOT, 'node_modules/next/dist/bin/next'), 'start', '-p', String(PORT)], {
  stdio: ['ignore', 'pipe', 'pipe'],
});

try {
  let ready = false;
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`${BASE_URL}/robots.txt`);
      if (r.ok) { ready = true; break; }
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  if (!ready) throw new Error('Server failed to start on port ' + PORT);

  const routes = discoverRoutes();
  // Also include every URL listed in /sitemap.xml
  const smXml = await (await fetch(`${BASE_URL}/sitemap.xml`)).text();
  for (const m of smXml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const p = new URL(m[1]).pathname.replace(/\/+$/, '') || '/';
    routes.add(p);
  }

  const allRoutes = [...routes].sort();
  console.log(`Auditing ${allRoutes.length} built HTML pages...\n`);

  const issues = {
    home: [],
    social: [],
    mmaOfficial: [],
    brandClaims: [],
    timelines: [],
    ogTwitter: [],
    hoodies: [],
  };

  for (const route of allRoutes) {
    const res = await fetch(`${BASE_URL}${route}`, { redirect: 'manual' });
    if (res.status >= 300 && res.status < 400) continue;
    if (res.status !== 200) continue;
    const html = await res.text();
    const head = (html.match(/<head[^>]*>([\s\S]*?)<\/head>/i) || [, html])[1];
    const title = decode((head.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [, ''])[1]);
    const desc = getMeta(head, 'name', 'description');
    const ogTitle = getMeta(head, 'property', 'og:title');
    const ogDesc = getMeta(head, 'property', 'og:description');
    const twTitle = getMeta(head, 'name', 'twitter:title');
    const twDesc = getMeta(head, 'name', 'twitter:description');
    const text = extractBodyText(html);

    // Item 1: Home page
    if (route === '/') {
      const h1 = decode((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || [, ''])[1].replace(/<[^>]+>/g, ''));
      if (!/custom clothing manufacturer in pakistan/i.test(title) || title.length < 50 || title.length > 60) {
        issues.home.push(`Home title invalid (${title.length}): "${title}"`);
      }
      if (!/sialkot/i.test(desc) || !/sportswear/i.test(desc) || !/activewear/i.test(desc)) {
        issues.home.push(`Home desc missing Sialkot/sportswear/activewear: "${desc}"`);
      }
      if (!/custom clothing manufacturer in pakistan/i.test(h1)) {
        issues.home.push(`Home H1 missing primary keyword: "${h1}"`);
      }
    }

    // Item 2: Bare LinkedIn / Facebook links
    if (/href=["']https?:\/\/(www\.)?(linkedin|facebook)\.com\/?["']/i.test(html)) {
      issues.social.push(`${route}: bare linkedin/facebook URL found`);
    }

    // Item 3: MMA 4 oz gloves "Official" check (title, H1, body, alt text, JSON-LD)
    if (route === '/mma-gear/pro-mma-competition-fight-gloves-4-oz') {
      const jsonLd = [...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]).join(' ');
      const alts = [...html.matchAll(/\balt=["']([^"']*)["']/gi)].map((m) => m[1]).join(' ');
      if (/\bofficial\b/i.test(title) || /\bofficial\b/i.test(desc) || /\bofficial\b/i.test(text) || /\bofficial\b/i.test(jsonLd) || /\bofficial\b/i.test(alts)) {
        issues.mmaOfficial.push(`${route}: contains "Official" in rendered HTML/JSON-LD/alt`);
      }
      if (!/competition-weight 4 oz/i.test(text)) {
        issues.mmaOfficial.push(`${route}: missing "competition-weight 4 oz"`);
      }
    }

    // Item 4: YKK / 3M / Italian sublimation / IBJJF-compliant
    if (/\bYKK\b(?! or equivalent metal zipper)/i.test(text)) {
      issues.brandClaims.push(`${route}: bare "YKK" without "or equivalent metal zipper"`);
    }
    if (/\b3M\b/.test(text)) {
      issues.brandClaims.push(`${route}: contains "3M" in visible text`);
    }
    if (/\bitalian\s+(ink|sublimation|dye)/i.test(text)) {
      issues.brandClaims.push(`${route}: contains "Italian" inks/sublimation in visible text`);
    }
    if (/ibjjf[- ]compliant/i.test(text)) {
      issues.brandClaims.push(`${route}: contains "IBJJF-compliant" in visible text`);
    }

    // Item 5: Timeline consistency
    if (/\b1\s*[-–]\s*2\s*weeks?\b/i.test(text)) issues.timelines.push(`${route}: "1-2 weeks"`);
    if (/18\s*[-–]\s*25\s*business\s*days/i.test(text)) issues.timelines.push(`${route}: "18-25 business days"`);
    if (/7\s*[-–]\s*10\s*d\s*(dhl|fedex|express)/i.test(text)) issues.timelines.push(`${route}: "7-10d DHL/FedEx Express"`);
    if (/\b10\s*[-–]\s*12\s*d\s*sample/i.test(text)) issues.timelines.push(`${route}: "10-12d Sample"`);
    if (/\b4\s*[-–]\s*5\s*w\s*bulk/i.test(text)) issues.timelines.push(`${route}: "4-5w Bulk"`);
    if (/\b2\s*to\s*3\s*weeks?\b/i.test(text)) issues.timelines.push(`${route}: "2 to 3 weeks"`);
    if (/\b4\s*to\s*5\s*weeks?\b/i.test(text)) issues.timelines.push(`${route}: "4 to 5 weeks"`);

    // Item 6: og:title, og:description, twitter:title, twitter:description === meta title & description
    if (ogTitle !== title) issues.ogTwitter.push(`${route}: og:title="${ogTitle}" != title="${title}"`);
    if (ogDesc !== desc) issues.ogTwitter.push(`${route}: og:desc="${ogDesc.slice(0, 60)}" != desc="${desc.slice(0, 60)}"`);
    if (twTitle !== title) issues.ogTwitter.push(`${route}: tw:title="${twTitle}" != title="${title}"`);
    if (twDesc !== desc) issues.ogTwitter.push(`${route}: tw:desc="${twDesc.slice(0, 60)}" != desc="${desc.slice(0, 60)}"`);

    // Item 7: Hoodies page GSM & CVC consistency
    if (route === '/hoodies-manufacturer') {
      if (/380\s*[-–]\s*500|380\s*gsm\s*to\s*500/i.test(text)) {
        issues.hoodies.push(`${route}: still mentions "380–500" GSM`);
      }
      if (!/400\s*[-–]\s*500\s*gsm/i.test(text)) {
        issues.hoodies.push(`${route}: missing "400–500 GSM"`);
      }
    }
  }

  let total = 0;
  for (const [k, list] of Object.entries(issues)) {
    total += list.length;
    console.log(`${list.length === 0 ? '✅' : '❌'} ${k}: ${list.length} issue(s)`);
    list.slice(0, 25).forEach((m) => console.log('   -', m));
    if (list.length > 25) console.log(`   ... +${list.length - 25} more`);
  }
  console.log(`\nTOTAL ISSUES: ${total}`);
  if (total > 0) process.exit(1);
} finally {
  child.kill();
}
