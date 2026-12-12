import fs from 'node:fs';
import path from 'node:path';
import { parseMarkdown, extractHeadings } from '../src/lib/content-quality.ts';

const root = process.cwd();
const dirs = [
  'src/content/reviews',
  'src/content/ai-tools',
  'src/content/software',
  'src/content/articles',
];

const structureMap = new Map<string, string[]>();
let total = 0;
let missingHeadings = 0;

for (const dir of dirs) {
  const full = path.join(root, dir);
  for (const f of fs.readdirSync(full).filter((x) => x.endsWith('.md'))) {
    total++;
    const raw = fs.readFileSync(path.join(full, f), 'utf8');
    const parsed = parseMarkdown(raw);
    const h2s = extractHeadings(parsed.body);
    if (h2s.length < 3) {
      missingHeadings++;
      console.log(`[FAIL] ${dir}/${f}: fewer than 3 headings`);
    }
    const sig = h2s.map((h) => h.replace(/[0-9一二三四五六七八九十、.：\s]/g, '')).join('|');
    const arr = structureMap.get(sig) ?? [];
    arr.push(`${dir}/${f}`);
    structureMap.set(sig, arr);
  }
}

let identicalGroups = 0;
for (const [, files] of structureMap.entries()) {
  if (files.length >= 4) {
    identicalGroups++;
    console.log(`[WARN] ${files.length} articles share identical H2 structure: ${files[0]} ...`);
  }
}

console.log(`Structure check across ${total} articles: missingHeadings=${missingHeadings}, identicalStructureGroups(>=4)=${identicalGroups}`);
if (missingHeadings > 0 || identicalGroups > 0) process.exit(1);
