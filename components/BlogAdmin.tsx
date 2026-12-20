import React, {useState, useEffect} from 'react';
import {Plus, ArrowRight} from 'lucide-react';

const empty = {id: '', title: '', slug: '', excerpt: '', body: '', coverImage: '', tags: '', status: 'Draft'};

export default function BlogAdmin() {
  const [posts, setPosts] = useState<any[] | null>(null);
  const [form, setForm] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = () => fetch('/api/blog').then(r => r.json()).then((d: any) => setPosts(d.posts || [])).catch(() => setError('Could not load posts'));
  useEffect(() => { load(); }, []);

  // Prepared posts shipped with the site in /public/blog-import. Posts whose slug already exists are skipped.
  const [pack, setPack] = useState<any>(null);
  const [progress, setProgress] = useState('');
  useEffect(() => { fetch('/blog-import/manifest.json').then(r => r.ok ? r.json() : null).then(setPack).catch(() => setPack(null)); }, []);
  const known = new Set((posts || []).map(p => p.slug));
  const pending = pack && posts ? Math.max(0, pack.count - (pack.slugs || []).filter((s: string) => known.has(s)).length) : 0;
  const importAll = async () => {
    setBusy(true); setError(''); setNotice('');
    let imported = 0, skipped = 0, offset = 0;
    const startedAt = new Date().toISOString();
    try {
      for (const part of pack.parts) {
        const list: any[] = await (await fetch('/blog-import/' + part)).json();
        for (let i = 0; i < list.length; i += 50) {
          const chunk = list.slice(i, i + 50);
          setProgress('Importing ' + (offset + 1) + '–' + (offset + chunk.length) + ' of ' + pack.count + '…');
          const res = await fetch('/api/blog', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'import', posts: chunk, offset, startedAt }) });
          const d: any = await res.json();
          if (!res.ok) throw Error(d.error);
          imported += d.imported; skipped += d.skipped; offset += chunk.length;
        }
      }
      setNotice(imported + ' posts published' + (skipped ? ', ' + skipped + ' already on the blog' : '') + '.');
    } catch (e: any) { setError('Import stopped after ' + imported + ' posts: ' + e.message + '. Run it again to continue; published posts are skipped.'); }
    finally { setProgress(''); setBusy(false); load(); }
  };
  const edit = async (p: any) => {
    setBusy(true); setError('');
    try {
      const d: any = await (await fetch('/api/blog?slug=' + encodeURIComponent(p.slug))).json();
      if (d.error) throw Error(d.error);
      const full = d.post;
      setForm({ id: full.id, title: full.title, slug: full.slug, excerpt: full.excerpt || '', body: full.body || '', coverImage: full.coverImage || '', tags: (full.tags || []).join(', '), status: full.status });
    } catch (e: any) { setError(e.message); } finally { setBusy(false); }
  };

  const save = async () => {
    setBusy(true); setError(''); setNotice('');
    try {
      const body = { action: 'save', id: form.id || undefined, title: form.title, slug: form.slug, excerpt: form.excerpt, body: form.body, coverImage: form.coverImage, tags: form.tags.split(',').map((t: string) => t.trim()).filter(Boolean), status: form.status };
      const res = await fetch('/api/blog', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const d: any = await res.json();
      if (!res.ok) throw Error(d.error);
      setNotice(form.status === 'Published' ? 'Post published' : 'Draft saved');
      setForm(null); load();
    } catch (e: any) { setError(e.message); } finally { setBusy(false); }
  };

  const remove = async (id: string) => {
    if (!confirm('Delete this post? This cannot be undone.')) return;
    setBusy(true);
    try { const res = await fetch('/api/blog', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'delete', id }) }); const d: any = await res.json(); if (!res.ok) throw Error(d.error); load(); } catch (e: any) { setError(e.message); } finally { setBusy(false); }
  };

  if (form) return <div className="page-heading">
    <div><p className="eyebrow">BLOG</p><h1>{form.id ? 'Edit post' : 'New post'}</h1></div>
    <section className="panel" style={{ width: '100%', marginTop: 16 }}>
      {error && <p className="muted" style={{ color: '#b04545' }}>{error}</p>}
      <div className="form-grid">
        <label>Title<input value={form.title} onChange={e => setForm({ ...form, title: e.target.value, slug: form.slug || e.target.value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') })} /></label>
        <label>Slug<input value={form.slug} onChange={e => setForm({ ...form, slug: e.target.value })} /></label>
        <label className="full">Excerpt<textarea rows={2} value={form.excerpt} onChange={e => setForm({ ...form, excerpt: e.target.value })} /></label>
        <label className="full">Body<textarea rows={14} value={form.body} onChange={e => setForm({ ...form, body: e.target.value })} placeholder="Separate paragraphs with a blank line." /></label>
        <label>Cover image URL (https, optional)<input value={form.coverImage} onChange={e => setForm({ ...form, coverImage: e.target.value })} /></label>
        <label>Tags (comma separated)<input value={form.tags} onChange={e => setForm({ ...form, tags: e.target.value })} /></label>
        <label>Status<select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}><option>Draft</option><option>Published</option></select></label>
      </div>
      <div className="button-row" style={{ marginTop: 16 }}>
        <button className="primary" disabled={busy} onClick={save}>{form.status === 'Published' ? 'Publish' : 'Save draft'}</button>
        <button disabled={busy} onClick={() => setForm(null)}>Cancel</button>
      </div>
    </section>
  </div>;

  return <>
    <div className="page-heading">
      <div><p className="eyebrow">MARKETING</p><h1>Blog</h1><p>Write posts for authors and readers. Published posts appear at /blog and in the sitemap.</p></div>
      <button className="primary" onClick={() => setForm({ ...empty })}><Plus size={17} />New post</button>
    </div>
    {pack && pending > 0 && <section className="panel" style={{ marginBottom: 16 }}>
      <h2 style={{ marginTop: 0 }}>{pending} prepared posts are ready to publish</h2>
      <p className="muted">These posts ship with the site. Importing publishes them straight to /blog; any post whose address is already on the blog is skipped, so it is safe to run again.</p>
      <button className="primary" disabled={busy} onClick={importAll}>{busy && progress ? progress : 'Publish ' + pending + ' posts'}</button>
    </section>}
    {notice && <p className="muted">{notice}</p>}
    {error && <p className="muted" style={{ color: '#b04545' }}>{error}</p>}
    <section className="panel">
      {posts === null ? <p className="muted">Loading…</p> : !posts.length ? <p className="muted">No posts yet.</p> : <div className="table-wrap"><table><thead><tr><th>Title</th><th>Status</th><th>Updated</th><th>Actions</th></tr></thead><tbody>
        {posts.map(p => <tr key={p.id}>
          <td><strong>{p.title}</strong><small>/blog/{p.slug}</small></td>
          <td><span className={'badge ' + (p.status === 'Published' ? 'success' : '')}>{p.status}</span></td>
          <td>{p.publishedAt ? new Date(p.publishedAt).toLocaleDateString('en-IN') : '—'}</td>
          <td><div className="row-actions">
            <button disabled={busy} onClick={() => edit(p)}>Edit</button>
            {p.status === 'Published' && <a className="table-action-link" href={'/blog/' + p.slug} target="_blank" rel="noreferrer">View<ArrowRight size={14} /></a>}
            <button onClick={() => remove(p.id)}>Delete</button>
          </div></td>
        </tr>)}
      </tbody></table></div>}
    </section>
  </>;
}
