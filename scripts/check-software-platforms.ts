import fs from 'node:fs';
import path from 'node:path';

interface SoftwareTopic {
  id: string;
  legacyArticleSlug: string;
  platforms: string[];
}

const root = process.cwd();
const topics: SoftwareTopic[] = JSON.parse(
  fs.readFileSync(path.join(root, 'src/data/software-topics.json'), 'utf8')
);
const swDir = path.join(root, 'src/content/software');
const swFiles = fs.readdirSync(swDir).filter((f) => f.endsWith('.md'));
const topicMap = new Map<string, SoftwareTopic>(topics.map((t) => [t.id, t]));
const legacyMap = new Map<string, SoftwareTopic>(topics.map((t) => [t.legacyArticleSlug, t]));

let failures = 0;

for (const f of swFiles) {
  const raw = fs.readFileSync(path.join(swDir, f), 'utf8');
  const swId = (raw.match(/^softwareId:\s*"([^"]*)"/m) || [])[1];
  const slug = f.replace(/\.md$/, '');
  const topic = swId ? topicMap.get(swId) : legacyMap.get(slug);
  if (!topic) {
    console.error(`[FAIL] Article ${f} is not mapped to any software topic.`);
    failures++;
    continue;
  }
  const platMatch = raw.match(/^platforms:\s*(\[[^\]]*\])/m);
  const artPlats: string[] = platMatch ? JSON.parse(platMatch[1]) : [];
  const expected = [...topic.platforms].sort().join(',');
  const actual = [...artPlats].sort().join(',');
  if (expected !== actual) {
    console.error(`[FAIL] Platform mismatch in ${f}: expected [${expected}], got [${actual}]`);
    failures++;
  }
}

if (failures > 0) process.exit(1);
console.log(`Software platforms check PASSED across all ${swFiles.length} articles.`);
