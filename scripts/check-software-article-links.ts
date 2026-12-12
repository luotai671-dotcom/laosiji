import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const distDir = path.join(root, 'dist');
const topics = JSON.parse(fs.readFileSync(path.join(root, 'src/data/software-topics.json'), 'utf8'));

let failures = 0;
const hubHtml = fs.readFileSync(path.join(distDir, 'software', 'index.html'), 'utf8');

for (const t of topics) {
  if (!hubHtml.includes(`/software/${t.id}/`)) {
    console.error(`[FAIL] /software/ hub missing link to /software/${t.id}/`);
    failures++;
  }
  const topicHtml = fs.readFileSync(path.join(distDir, 'software', t.id, 'index.html'), 'utf8');
  if (!topicHtml.includes(`/software/tutorials/${t.legacyArticleSlug}/`)) {
    console.error(`[FAIL] Topic /software/${t.id}/ missing link to legacy article /software/tutorials/${t.legacyArticleSlug}/`);
    failures++;
  }
}

if (failures > 0) process.exit(1);
console.log(`Software internal links check PASSED across hub and ${topics.length} topic pages.`);
