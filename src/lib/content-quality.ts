export interface ParsedMarkdown {
  frontmatterRaw: string;
  title: string;
  category: string;
  primaryKeyword: string;
  body: string;
}

export function parseMarkdown(raw: string): ParsedMarkdown {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  const fm = m ? m[1] : '';
  const body = m ? m[2] : raw;

  const titleMatch = fm.match(/^title:\s*"([^"]*)"/m);
  const catMatch = fm.match(/^category:\s*"([^"]*)"/m);
  const kwMatch = fm.match(/^primaryKeyword:\s*"([^"]*)"/m);

  return {
    frontmatterRaw: fm,
    title: titleMatch ? titleMatch[1] : '',
    category: catMatch ? catMatch[1] : '',
    primaryKeyword: kwMatch ? kwMatch[1] : '',
    body,
  };
}

export function countChineseChars(text: string): number {
  return (text.match(/[\u4e00-\u9fa5]/g) || []).length;
}

/**
 * 计算正文净中文字符数（排除 Markdown 链接 URL、代码块、分割线、纯免责声明重复行等）。
 */
export function countNetChineseChars(body: string): number {
  const cleaned = body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/^---$/gm, ' ')
    .replace(/商业推广声明：[^\n]+/g, ' ');
  return countChineseChars(cleaned);
}

export function extractHeadings(body: string): string[] {
  return [...body.matchAll(/^#{2,3}\s+(.+)$/gm)].map((m) => m[1].trim());
}

export function extractParagraphs(body: string): string[] {
  return body
    .split(/\r?\n\r?\n+/)
    .map((p) => p.trim())
    .filter(
      (p) =>
        p.length >= 35 &&
        !p.startsWith('#') &&
        !p.startsWith('|') &&
        !p.startsWith('```')
    );
}

export function normalizeText(text: string): string {
  return text
    .replace(/[`*_>#|\[\]()]/g, '')
    .replace(/\s+/g, '')
    .toLowerCase();
}

export function getShingles(text: string, size = 5): Set<string> {
  const norm = normalizeText(text);
  const set = new Set<string>();
  if (norm.length < size) {
    if (norm.length > 0) set.add(norm);
    return set;
  }
  for (let i = 0; i <= norm.length - size; i++) {
    set.add(norm.slice(i, i + size));
  }
  return set;
}

export function jaccardSimilarity(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let intersection = 0;
  for (const item of a) {
    if (b.has(item)) intersection++;
  }
  const union = a.size + b.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

export function extractTitleTokens(title: string): string[] {
  const chineseChunks = title.match(/[\u4e00-\u9fa5]{2,}/g) || [];
  const latinWords = title.match(/[A-Za-z0-9][A-Za-z0-9._-]{1,}/g) || [];
  return [...new Set([...chineseChunks, ...latinWords.map((w) => w.toLowerCase())])];
}
