import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const distDir = path.join(root, 'dist');
const topics = JSON.parse(fs.readFileSync(path.join(root, 'src/data/software-topics.json'), 'utf8'));
const swDir = path.join(root, 'src/content/software');
const swFiles = fs.readdirSync(swDir).filter((f) => f.endsWith('.md'));

let failures = 0;

for (const t of topics) {
  const topicHtml = path.join(distDir, 'software', t.id, 'index.html');
  if (!fs.existsSync(topicHtml)) {
    console.error(`[FAIL] Missing topic homepage in dist: /software/${t.id}/`);
    failures++;
  }
}

for (const f of swFiles) {
  const raw = fs.readFileSync(path.join(swDir, f), 'utf8');
  const swId = (raw.match(/^softwareId:\s*"([^"]*)"/m) || [])[1];
  const subSlug = (raw.match(/^subSlug:\s*"([^"]*)"/m) || [])[1];
  const slug = f.replace(/\.md$/, '');
  const expectedPath =
    swId && subSlug
      ? path.join(distDir, 'software', swId, subSlug, 'index.html')
      : path.join(distDir, 'software', 'tutorials', slug, 'index.html');
  if (!fs.existsSync(expectedPath)) {
    console.error(`[FAIL] Missing built article HTML: ${expectedPath}`);
    failures++;
  }
}

if (failures > 0) process.exit(1);
console.log(`Software URLs check PASSED: ${topics.length} topic pages + ${swFiles.length} article pages exist in dist/.`);
