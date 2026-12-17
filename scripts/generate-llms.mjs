import fs from 'node:fs';
import path from 'node:path';

const POSTS_DIR = path.resolve('public/posts');
const OUT_MD_DIR = path.resolve('public/blog');
const OUT_LLMS = path.resolve('public/llms.txt');
const SITE_URL = 'https://aicontenidosyseo.com';

function htmlToMarkdown(html = '') {
  return html
    .replace(/<h2[^>]*>(.*?)<\/h2>/gi, '\n\n## $1\n\n')
    .replace(/<h3[^>]*>(.*?)<\/h3>/gi, '\n\n### $1\n\n')
    .replace(/<strong[^>]*>(.*?)<\/strong>/gi, '**$1**')
    .replace(/<em[^>]*>(.*?)<\/em>/gi, '*$1*')
    .replace(/<code[^>]*>(.*?)<\/code>/gi, '`$1`')
    .replace(/<a[^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/gi, (_, href, text) => {
      const fullUrl = href.startsWith('http') ? href : `${SITE_URL}${href}`;
      return `[${text}](${fullUrl})`;
    })
    .replace(/<li[^>]*>(.*?)<\/li>/gi, '- $1\n')
    .replace(/<\/?(ul|ol)[^>]*>/gi, '\n')
    .replace(/<p[^>]*>(.*?)<\/p>/gi, '$1\n\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

fs.mkdirSync(OUT_MD_DIR, { recursive: true });

const files = fs
  .readdirSync(POSTS_DIR)
  .filter((f) => f.endsWith('.json'));

const entries = [];

for (const file of files) {
  const raw = fs.readFileSync(path.join(POSTS_DIR, file), 'utf-8');
  const post = JSON.parse(raw);

  // Ignora archivos índice o JSON que no sean un artículo individual
  if (!post.slug || !post.content) continue;

  const md = [
    `# ${post.title}`,
    '',
    `> ${post.description}`,
    '',
    `- URL: ${SITE_URL}/blog/${post.slug}/`,
    `- Publicado: ${post.datePublished ?? ''}`,
    `- Actualizado: ${post.dateModified ?? ''}`,
    `- Categoría: ${post.category ?? ''}`,
    '',
    htmlToMarkdown(post.content),
    ''
  ].join('\n');

  fs.writeFileSync(path.join(OUT_MD_DIR, `${post.slug}.md`), md, 'utf-8');
  entries.push(`- [${post.title}](${SITE_URL}/blog/${post.slug}.md): ${post.description}`);
}

const llmsTxt = [
  '# AI Contenidos y SEO',
  '',
  '> Consultoría de SEO, contenidos optimizados para IA (AEO/GEO) y desarrollo web a medida.',
  '',
  '## Servicios',
  `- [Desarrollo web y sistemas](${SITE_URL}/services/desarrollo-web-y-sistemas/)`,
  `- [Contacto](${SITE_URL}/contact/)`,
  '',
  '## Artículos del Blog (Markdown)',
  ...entries,
  ''
].join('\n');

fs.writeFileSync(OUT_LLMS, llmsTxt, 'utf-8');
console.log(`Generados ${entries.length} archivos .md en public/blog/ y public/llms.txt`);