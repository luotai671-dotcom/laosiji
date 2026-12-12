import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const topics = JSON.parse(fs.readFileSync(path.join(root, 'src/data/software-topics.json'), 'utf8'));
const swDir = path.join(root, 'src/content/software');
const swFiles = fs.readdirSync(swDir).filter((f) => f.endsWith('.md'));

let failures = 0;
const validGroups = new Set(['网络与代理软件', '系统与效率软件', '开发与运维软件', '安全与隐私软件']);

for (const t of topics) {
  if (!validGroups.has(t.group)) {
    console.error(`[FAIL] Topic ${t.id} has invalid group: ${t.group}`);
    failures++;
  }
  const matched = swFiles.filter((f) => {
    const raw = fs.readFileSync(path.join(swDir, f), 'utf8');
    const swId = (raw.match(/^softwareId:\s*"([^"]*)"/m) || [])[1];
    return swId === t.id || f === `${t.legacyArticleSlug}.md`;
  });
  if (matched.length < 2) {
    console.error(`[FAIL] Topic ${t.id} (${t.name}) has only ${matched.length} articles (expected >= 2, no blank topics).`);
    failures++;
  } else {
    console.log(`[PASS] Topic ${t.id} (${t.name}) [${t.group}]: ${matched.length} articles`);
  }
}

if (failures > 0) process.exit(1);
console.log(`Software categories check PASSED for all ${topics.length} topics.`);
