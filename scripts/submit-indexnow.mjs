/**
 * IndexNow 批量提交脚本（仅在正式上线且环境变量已配置 INDEXNOW_KEY 时使用）
 * 严禁在代码中硬编码任何密钥。
 */
import fs from 'node:fs';
import path from 'node:path';

const key = process.env.INDEXNOW_KEY;
const keyLocation = process.env.INDEXNOW_KEY_LOCATION;
const host = 'laosijibj.click';

if (!key || !keyLocation) {
  console.error('Missing INDEXNOW_KEY or INDEXNOW_KEY_LOCATION environment variable. Aborting.');
  process.exit(1);
}

const sitemapPath = path.join(process.cwd(), 'dist', 'sitemap.xml');
if (!fs.existsSync(sitemapPath)) {
  console.error('dist/sitemap.xml not found. Run npm run build first.');
  process.exit(1);
}

const xml = fs.readFileSync(sitemapPath, 'utf8');
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

const payload = {
  host,
  key,
  keyLocation,
  urlList,
};

console.log(`Prepared IndexNow payload for ${urlList.length} URLs on ${host}.`);

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(payload),
});

console.log(`IndexNow response status: ${res.status}`);
if (!res.ok) {
  console.error(await res.text());
  process.exit(1);
}
