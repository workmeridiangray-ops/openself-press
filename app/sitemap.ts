import type {MetadataRoute} from 'next';
import {db} from '../lib/server';

const SITE = 'https://openshelfpress.com';
const staticPaths = ['/', '/bookstore', '/free-publishing', '/publish', '/services', '/about', '/contact', '/calculator', '/tools', '/tools/words-to-pages', '/tools/publishing-route-quiz', '/tools/isbn', '/tools/copyright-page', '/tools/book-templates', '/tools/writing-planner', '/tools/book-length', '/tools/title-generator', '/tools/writing-prompts', '/tools/picture-book-planner', '/tools/readability', '/tools/publisher-comparison', '/tools/publishing-timeline', '/tools/where-to-sell', '/tools/trim-size', '/tools/cover-template', '/tools/book-mockup', '/tools/manuscript-checker', '/tools/image-dpi', '/tools/author-copies', '/tools/break-even', '/tools/royalty-tax', '/tools/blurb-builder', '/tools/author-bio', '/tools/launch-plan', '/tools/quote-card', '/tools/qr-code', '/tools/review-requests', '/tools/book-fairs', '/tools/book-gift-finder', '/tools/isbn-lookup', '/tools/reading-challenge', '/tools/reading-time', '/tools/worksheet-maker', '/tools/question-paper', '/tools/lesson-plan', '/tools/school-book-planner', '/tools/citation-generator', '/tools/isbn-issn-doi', '/tools/academic-proposal', '/tools/thesis-to-book', '/tools/business-book-planner', '/tools/word-to-epub', '/tools/pdf-checker', '/tools/epub-checker', '/tools/font-converter', '/tools/typography-cleaner', '/tools/cover-resizer', '/tools/legal-checklist', '/tools/contract-checker', '/tools/is-this-publisher-legit', '/tools/permission-letter', '/tools/ai-disclosure', '/tools/copyright-registration', '/tools/collaboration-agreements', '/tools/ebook-accessibility', '/tools/publisher-directory', '/tools/ebook-platforms', '/tools/pod-vs-offset', '/tools/pen-name', '/tools/metadata-builder', '/tools/price-converter', '/tools/sell-sheet', '/tools/press-release', '/tools/bookmarks-posters', '/tools/sales-tracker', '/tools/literary-awards', '/tools/audiobook-planner', '/tools/translation-planner', '/tools/publishing-checklist', '/plans', '/help', '/blog', '/privacy', '/terms', '/shipping', '/returns'];

// The book and blog part of the sitemap comes from the database. It used to swallow database errors and
// quietly publish only the static pages (58 URLs) while the database was over its daily limit.
// Now: a good copy is cached for an hour, a "last good" copy for 7 days, and if the database fails we serve
// the last good copy. With neither, we fail loudly so search engines retry instead of seeing a shrunken site.
type Dyn = {books: {id: string, updated: string}[], posts: {slug: string, updated: string}[]};
const FRESH = SITE + '/__cache/sitemap-dynamic-fresh';
const LAST_GOOD = SITE + '/__cache/sitemap-dynamic-last-good';
const store = () => (globalThis as any).caches?.default as Cache | undefined;
async function readCache(key: string): Promise<Dyn | null> { try { const r = await store()?.match(key); return r ? await r.json() as Dyn : null; } catch { return null; } }
async function writeCache(key: string, d: Dyn, seconds: number) { try { await store()?.put(key, new Response(JSON.stringify(d), {headers: {'Content-Type': 'application/json', 'Cache-Control': `public, s-maxage=${seconds}`}})); } catch {} }

async function dynamicEntries(): Promise<Dyn> {
  const fresh = await readCache(FRESH);
  if (fresh) return fresh;
  try {
    const books = ((await db().prepare("SELECT id,updated FROM records WHERE kind='Catalogue' AND status='Published'").all<any>()).results || []) as Dyn['books'];
    const posts = ((await db().prepare("SELECT json_extract(data,'$.slug') AS slug,updated FROM records WHERE kind='Blog' AND status='Published'").all<any>()).results || []).filter((p: any) => p.slug) as Dyn['posts'];
    if (!books.length || !posts.length) throw new Error(`sitemap looks incomplete: ${books.length} books, ${posts.length} posts`);
    const d = {books, posts};
    await writeCache(FRESH, d, 3600);
    await writeCache(LAST_GOOD, d, 604800);
    return d;
  } catch (e) {
    console.error('sitemap: database read failed, using last good copy', e);
    const good = await readCache(LAST_GOOD);
    if (good) return good;
    throw e;
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = staticPaths.map(p => ({ url: SITE + p, lastModified: now, changeFrequency: p === '/' || p === '/bookstore' || p === '/blog' ? 'daily' : 'monthly', priority: p === '/' ? 1 : 0.6 }));
  const {books, posts} = await dynamicEntries();
  for (const b of books) entries.push({ url: SITE + '/book/' + b.id, lastModified: new Date(b.updated), changeFrequency: 'weekly', priority: 0.7 });
  for (const p of posts) entries.push({ url: SITE + '/blog/' + p.slug, lastModified: new Date(p.updated), changeFrequency: 'monthly', priority: 0.5 });
  return entries;
}
