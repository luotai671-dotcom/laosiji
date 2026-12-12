import fs from 'node:fs';
import path from 'node:path';
import { parseMarkdown, countNetChineseChars } from '../src/lib/content-quality.ts';

const root = process.cwd();
const rules = [
  { dir: 'src/content/reviews', min: 2000, label: '23家机场测评' },
  { dir: 'src/content/ai-tools', min: 2000, label: 'AI工具文章' },
  { dir: 'src/content/software', min: 2000, label: '全平台软件教程' },
  { dir: 'src/content/articles', min: 1500, label: 'Q1-Q20专题文章' },
];

let failed = 0;
for (const r of rules) {
  const full = path.join(root, r.dir);
  let minFound = Infinity;
  let under = 0;
  const files = fs.readdirSync(full).filter((x) => x.endsWith('.md'));
  for (const f of files) {
    const raw = fs.readFileSync(path.join(full, f), 'utf8');
    const parsed = parseMarkdown(raw);
    const netCn = countNetChineseChars(parsed.body);
    if (netCn < minFound) minFound = netCn;
    if (netCn < r.min) {
      under++;
      failed++;
      console.log(`[FAIL] ${r.dir}/${f}: netCn=${netCn} < ${r.min}`);
    }
  }
  console.log(`[${r.label}] count=${files.length}, minNetCn=${minFound}, underTarget=${under}`);
}

if (failed > 0) process.exit(1);
console.log('All articles meet net Chinese character length requirements.');
