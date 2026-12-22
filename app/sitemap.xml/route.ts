import {db} from '../../lib/server';

// Built by hand (not app/sitemap.ts) so a database failure can never publish a cut-down sitemap.
// A good copy is cached for an hour, and a "last good" copy for 7 days is served if the database fails.
export const dynamic = 'force-dynamic';

const SITE = 'https://openshelfpress.com';
const staticPaths: string[] = ['/', '/bookstore', '/free-publishing', '/publish', '/services', '/about', '/contact', '/calculator', '/tools', '/tools/words-to-pages', '/tools/publishing-route-quiz', '/tools/isbn', '/tools/copyright-page', '/tools/book-templates', '/tools/writing-planner', '/tools/book-length', '/tools/title-generator', '/tools/writing-prompts', '/tools/picture-book-planner', '/tools/readability', '/tools/publisher-comparison', '/tools/publishing-timeline', '/tools/where-to-sell', '/tools/trim-size', '/tools/cover-template', '/tools/book-mockup', '/tools/manuscript-checker', '/tools/image-dpi', '/tools/author-copies', '/tools/break-even', '/tools/royalty-tax', '/tools/blurb-builder', '/tools/author-bio', '/tools/launch-plan', '/tools/quote-card', '/tools/qr-code', '/tools/review-requests', '/tools/book-fairs', '/tools/book-gift-finder', '/tools/isbn-lookup', '/tools/reading-challenge', '/tools/reading-time', '/tools/worksheet-maker', '/tools/question-paper', '/tools/lesson-plan', '/tools/school-book-planner', '/tools/citation-generator', '/tools/isbn-issn-doi', '/tools/academic-proposal', '/tools/thesis-to-book', '/tools/business-book-planner', '/plans', '/help', '/blog', '/privacy', '/terms', '/shipping', '/returns'];
const FRESH = 'https://openshelfpress.com/__cache/sitemap-fresh.xml';
const LAST_GOOD = 'https://openshelfpress.com/__cache/sitemap-last-good.xml';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
const day = (v: any) => { const d = new Date(v); return isNaN(d.getTime()) ? new Date().toISOString().slice(0, 10) : d.toISOString().slice(0, 10); };
const url = (loc: string, lastmod: string, freq: string, pri: number) => `<url><loc>${esc(loc)}</loc><lastmod>${lastmod}</lastmod><changefreq>${freq}</changefreq><priority>${pri.toFixed(1)}</priority></url>`;
const xmlResponse = (body: string, maxAge: number, extra: Record<string, string> = {}) => new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': `public, max-age=${Math.min(maxAge, 3600)}, s-maxage=${maxAge}`, ...extra } });

async function build(): Promise<{ xml: string, count: number }> {
  const today = new Date().toISOString().slice(0, 10);
  const out: string[] = staticPaths.map(p => url(SITE + p, today, p === '/' || p === '/bookstore' || p === '/blog' ? 'daily' : 'monthly', p === '/' ? 1 : 0.6));
  // No try/catch here on purpose: if either query fails, the whole build fails and the cached copy is used.
  const books = (await db().prepare("SELECT id,updated FROM records WHERE kind='Catalogue' AND status='Published'").all<any>()).results || [];
  const posts = (await db().prepare("SELECT json_extract(data,'$.slug') AS slug,updated FROM records WHERE kind='Blog' AND status='Published'").all<any>()).results || [];
  for (const b of books) out.push(url(SITE + '/book/' + encodeURIComponent(b.id), day(b.updated), 'weekly', 0.7));
  for (const p of posts) if (p.slug) out.push(url(SITE + '/blog/' + encodeURIComponent(p.slug), day(p.updated), 'monthly', 0.5));
  // Guard against an empty-but-successful read (e.g. a wrong database binding): never publish a sitemap without books and posts.
  if (books.length === 0 || posts.length === 0) throw new Error(`Sitemap looks incomplete: ${books.length} books, ${posts.length} posts`);
  return { xml: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${out.join('\n')}\n</urlset>\n`, count: out.length };
}

export async function GET() {
  const cache = (globalThis as any).caches?.default as Cache | undefined;
  if (cache) { try { const hit = await cache.match(FRESH); if (hit) return hit; } catch {} }
  try {
    const { xml, count } = await build();
    const res = xmlResponse(xml, 3600, { 'X-Sitemap-Urls': String(count) });
    if (cache) { try { await cache.put(FRESH, res.clone()); await cache.put(LAST_GOOD, xmlResponse(xml, 604800, { 'X-Sitemap-Urls': String(count), 'X-Sitemap-Source': 'last-good' })); } catch {} }
    return res;
  } catch (e) {
    console.error('sitemap build failed', e);
    if (cache) { try { const good = await cache.match(LAST_GOOD); if (good) return good; } catch {} }
    return new Response('Sitemap temporarily unavailable', { status: 503, headers: { 'Retry-After': '3600', 'Cache-Control': 'no-store' } });
  }
}
