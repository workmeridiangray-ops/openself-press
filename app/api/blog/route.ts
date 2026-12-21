import {edgeCached,user,staff,isStaff,db,create,change,record,audit,reply,origin} from '../../../lib/server';
export const dynamic='force-dynamic';
const text=(v:any,n=2000)=>String(v||'').trim().slice(0,n);
const slugify=(s:string)=>String(s||'').toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'').slice(0,100);

export async function GET(req: Request) {
  if (!req.headers.get('cookie')) return edgeCached(req, 600, () => loadBlog(req));
  return loadBlog(req);
}
async function loadBlog(req: Request) {
  try {
    const url = new URL(req.url);
    const slug = url.searchParams.get('slug');
    let staffMode = false;
    try { const u = await user(); staffMode = isStaff(u); } catch {}
    if (slug) {
      const row = await db().prepare("SELECT * FROM records WHERE kind='Blog' AND json_extract(data,'$.slug')=?").bind(slug).first<any>();
      if (!row) return reply({ error: 'Post not found' }, 404);
      const d = JSON.parse(row.data);
      if (row.status !== 'Published' && !staffMode) return reply({ error: 'Post not found' }, 404);
      return reply({ post: { id: row.id, status: row.status, ...d } });
    }
    // The list never carries post bodies: with hundreds of posts they would make the blog page slow.
    const rows = (await db().prepare("SELECT * FROM records WHERE kind='Blog' ORDER BY created DESC").all<any>()).results
      .map((r: any) => { const { body, ...d } = JSON.parse(r.data); return { id: r.id, status: r.status, ...d }; })
      .filter((p: any) => staffMode || p.status === 'Published');
    return reply({ posts: rows });
  } catch (e: any) { return reply({ error: e.message || 'Unable to load posts' }, 400); }
}

export async function POST(req: Request) {
  try {
    origin(req);
    const u = await user();
    staff(u);
    const b: any = await req.json();
    if (b.action === 'save') {
      const title = text(b.title, 200);
      if (!title) throw Error('Enter a title');
      const body = text(b.body, 50000);
      if (!body) throw Error('Write the post body');
      let slug = slugify(b.slug || title);
      if (!slug) throw Error('Enter a valid slug');
      const existingBySlug = await db().prepare("SELECT id FROM records WHERE kind='Blog' AND json_extract(data,'$.slug')=? AND id!=?").bind(slug, b.id || '').first<any>();
      if (existingBySlug) throw Error('A post with this slug already exists');
      const status = ['Draft', 'Published'].includes(b.status) ? b.status : 'Draft';
      const data = {
        title, slug, excerpt: text(b.excerpt, 400), body,
        coverImage: /^https:\/\//.test(b.coverImage || '') ? b.coverImage : '',
        tags: Array.isArray(b.tags) ? b.tags.map((t: any) => text(t, 40)).filter(Boolean).slice(0, 8) : [],
        authorName: text(b.authorName, 100) || u.displayName || 'Open Shelf Press',
        publishedAt: status === 'Published' ? (b.id ? undefined : new Date().toISOString()) : undefined,
      };
      if (b.id) {
        const r = await record(b.id, u);
        if (r.kind !== 'Blog') throw Error('Invalid post');
        const next = { ...r.data, ...data, publishedAt: status === 'Published' ? (r.data.publishedAt || new Date().toISOString()) : r.data.publishedAt };
        await change(r, status, next);
        await audit(r.id, u.email, 'Blog post saved: ' + title);
        return reply({ ok: true, id: r.id });
      }
      const id = await create(u.userId, 'Blog', status, data);
      await audit(id, u.email, 'Blog post created: ' + title);
      return reply({ ok: true, id });
    }
    if (b.action === 'import') {
      // Staff-only bulk import of prepared posts (the files in /public/blog-import, sent by the Blog admin page).
      const posts: any[] = Array.isArray(b.posts) ? b.posts.slice(0, 100) : [];
      if (!posts.length) throw Error('No posts to import');
      const offset = Math.max(0, Number(b.offset) || 0);
      const base = Number.isFinite(Date.parse(b.startedAt)) ? Date.parse(b.startedAt) : Date.now();
      const slugs = posts.map(p => slugify(p.slug || p.title)).filter(Boolean);
      const existing = new Set<string>();
      for (let i = 0; i < slugs.length; i += 50) {
        const chunk = slugs.slice(i, i + 50);
        const found = (await db().prepare(`SELECT json_extract(data,'$.slug') AS s FROM records WHERE kind='Blog' AND json_extract(data,'$.slug') IN (${chunk.map(() => '?').join(',')})`).bind(...chunk).all<any>()).results;
        found.forEach((r: any) => existing.add(r.s));
      }
      const statements: any[] = [];
      let skipped = 0;
      posts.forEach((p: any, i: number) => {
        const title = text(p.title, 200), body = text(p.body, 50000), slug = slugify(p.slug || p.title);
        if (!title || !body || !slug || existing.has(slug)) { skipped++; return; }
        existing.add(slug);
        const at = new Date(base - (offset + i) * 60000).toISOString();
        const data = {
          title, slug, excerpt: text(p.excerpt, 400), body, coverImage: '',
          tags: Array.isArray(p.tags) ? p.tags.map((t: any) => text(t, 40)).filter(Boolean).slice(0, 8) : [],
          authorName: text(p.authorName, 100) || 'Open Shelf Press Editorial Team', publishedAt: at,
        };
        statements.push(db().prepare('INSERT INTO records VALUES(?,?,?,?,?,?,?,1)').bind(crypto.randomUUID(), 'system', 'Blog', 'Published', JSON.stringify(data), at, at));
      });
      for (let i = 0; i < statements.length; i += 50) await db().batch(statements.slice(i, i + 50));
      if (statements.length) await audit('blog-import', u.email, 'Blog posts imported: ' + statements.length);
      return reply({ ok: true, imported: statements.length, skipped });
    }
    if (b.action === 'delete') {
      const r = await record(b.id, u);
      if (r.kind !== 'Blog') throw Error('Invalid post');
      await db().prepare('DELETE FROM records WHERE id=?').bind(r.id).run();
      await audit(r.id, u.email, 'Blog post deleted: ' + r.data.title);
      return reply({ ok: true });
    }
    throw Error('Unknown action');
  } catch (e: any) { return reply({ error: e.message || 'Unable to save post' }, 400); }
}
