import fs from 'node:fs';
import path from 'node:path';
import { parseMarkdown, extractTitleTokens, extractHeadings } from '../src/lib/content-quality.ts';

const root = process.cwd();
const dirs = [
  'src/content/reviews',
  'src/content/ai-tools',
  'src/content/software',
  'src/content/articles',
];

let mismatch = 0;
let total = 0;

for (const dir of dirs) {
  const full = path.join(root, dir);
  for (const f of fs.readdirSync(full).filter((x) => x.endsWith('.md'))) {
    total++;
    const raw = fs.readFileSync(path.join(full, f), 'utf8');
    const parsed = parseMarkdown(raw);
    const tokens = extractTitleTokens(parsed.title);
    const bodyLower = parsed.body.toLowerCase();
    const headingsText = extractHeadings(parsed.body).join(' ').toLowerCase();

    const matched = tokens.filter((t) => bodyLower.includes(t));
    const ratio = tokens.length > 0 ? matched.length / tokens.length : 1;
    const headingHit = tokens.some((t) => headingsText.includes(t));

    if (ratio < 0.5 || !headingHit) {
      mismatch++;
      console.log(`[FAIL] ${dir}/${f}: title="${parsed.title}" hitRatio=${(ratio * 100).toFixed(0)}%`);
    }
  }
}

console.log(`Title relevance checked ${total} articles. Mismatches: ${mismatch}`);
if (mismatch > 0) process.exit(1);
