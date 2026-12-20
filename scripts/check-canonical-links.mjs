import fs from 'node:fs';
import path from 'node:path';

const OLD_SLUGS = [
  '/custom-hoodies',
  '/streetwear',
  '/fitness-wear',
  '/tracksuits',
  '/sportswear',
  '/custom-jeans',
  '/sportswear-manufacturer-exporter',
  '/products',
  '/contact',
];

const SLUG_PATTERN = new RegExp(
  `(?<!\\.|/productData|/images/catalog|/api|/admin)(${OLD_SLUGS.map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?![A-Za-z0-9_-])`,
  'g'
);

const ROOT = path.resolve(process.cwd(), 'app');
const EXTENSIONS = new Set(['.ts', '.tsx', '.js', '.jsx']);

function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walk(fullPath));
    } else if (EXTENSIONS.has(path.extname(entry.name))) {
      files.push(fullPath);
    }
  }
  return files;
}

const violations = [];

for (const file of walk(ROOT)) {
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
  lines.forEach((line, idx) => {
    const matches = line.match(SLUG_PATTERN);
    if (matches) {
      violations.push({
        file: path.relative(process.cwd(), file),
        line: idx + 1,
        matches: [...new Set(matches)],
      });
    }
  });
}

if (violations.length > 0) {
  console.error('❌ Found non-canonical T2 slugs in app/:');
  for (const v of violations) {
    console.error(`  ${v.file}:${v.line} -> ${v.matches.join(', ')}`);
  }
  process.exit(1);
}

console.log('✅ No non-canonical T2 slugs found in app/.');
