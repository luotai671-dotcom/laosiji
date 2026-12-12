import fs from 'node:fs';
import path from 'node:path';
import {
  parseMarkdown,
  extractParagraphs,
  getShingles,
  jaccardSimilarity,
} from '../src/lib/content-quality.ts';

const root = process.cwd();
const dirs = [
  'src/content/reviews',
  'src/content/ai-tools',
  'src/content/software',
  'src/content/articles',
];

const docs = [];
for (const dir of dirs) {
  const full = path.join(root, dir);
  for (const f of fs.readdirSync(full).filter((x) => x.endsWith('.md'))) {
    const raw = fs.readFileSync(path.join(full, f), 'utf8');
    const parsed = parseMarkdown(raw);
    const paras = extractParagraphs(parsed.body);
    docs.push({
      id: `${dir}/${f}`,
      title: parsed.title,
      shingles: getShingles(parsed.body, 6),
      paraShingles: paras.map((p) => getShingles(p, 5)),
    });
  }
}

let highDup = 0;
for (let i = 0; i < docs.length; i++) {
  let maxSim = 0;
  let dupParas = 0;
  for (let j = 0; j < docs.length; j++) {
    if (i === j) continue;
    const sim = jaccardSimilarity(docs[i].shingles, docs[j].shingles);
    if (sim > maxSim) maxSim = sim;
  }
  for (const ps of docs[i].paraShingles) {
    let found = false;
    for (let j = 0; j < docs.length; j++) {
      if (i === j) continue;
      for (const ops of docs[j].paraShingles) {
        if (jaccardSimilarity(ps, ops) >= 0.72) {
          found = true;
          break;
        }
      }
      if (found) break;
    }
    if (found) dupParas++;
  }
  const paraRatio = docs[i].paraShingles.length > 0 ? dupParas / docs[i].paraShingles.length : 0;
  if (maxSim >= 0.35 || paraRatio >= 0.35) {
    highDup++;
    console.log(`[WARN] ${docs[i].id}: maxSim=${(maxSim * 100).toFixed(1)}%, dupParas=${dupParas}/${docs[i].paraShingles.length}`);
  }
}

console.log(`Uniqueness check complete across ${docs.length} articles. High-duplication articles: ${highDup}`);
if (highDup > 0) process.exit(1);
