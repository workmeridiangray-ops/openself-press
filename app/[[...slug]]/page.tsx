import type {Metadata} from 'next';
import {settings,db} from '../../lib/server';
import {books} from '../../lib/catalogue';
import Platform from '../platform';

const SITE = 'https://openshelfpress.com';

// Title and description for each public page. Every route used to share one generic title.
const PAGES: Record<string, [string, string]> = {
  '/publish': ['Publish your book', 'Choose how to publish: free publishing, self-guided tools or expert help.'],
  '/free-publishing': ['Free publishing for Indian authors', 'Apply for free publishing with a free ISBN and barcode, and paperback and ebook distribution.'],
  '/plans': ['Publishing plans and prices', 'Compare publishing plans, from free to full service, and see what each one includes.'],
  '/services': ['Author services', 'Editing, cover design, layout, distribution and marketing services for authors.'],
  '/bookstore': ['Bookstore', 'Browse books by Open Shelf Press authors.'],
  '/authors': ['Our authors', 'Meet the authors published by Open Shelf Press.'],
  '/about': ['About us', 'Learn about Open Shelf Press, an independent publisher for Indian authors.'],
  '/blog': ['Blog: notes on publishing, printing and selling books', 'Guidance for authors on manuscripts, ISBNs, distribution and royalties.'],
  '/calculator': ['Royalty calculator', 'Estimate what you earn from each book sale.'],
  '/help': ['Help and FAQ', 'Answers about files, ISBNs, royalties, payouts and support.'],
  '/faq': ['Help and FAQ', 'Answers about files, ISBNs, royalties, payouts and support.'],
  '/contact': ['Contact us', 'Get in touch with the Open Shelf Press team.'],
  '/publishing-checklist': ['Publishing checklist', 'A step-by-step checklist to get your book ready to publish.'],
  '/submit': ['Submit your manuscript', 'Tell us about your book and send your manuscript for review.'],
  '/shipping': ['Shipping information', 'How shipping works for Open Shelf Press orders.'],
  '/returns': ['Returns and cancellations', 'How returns and cancellations work for Open Shelf Press orders.'],
  '/privacy': ['Privacy', 'How Open Shelf Press handles your information.'],
  '/terms': ['Terms of use', 'The terms for using Open Shelf Press.'],
};

const HOME_DESCRIPTION = 'Write, publish and share your story. Publishing tools for authors, readers and staff.';
const clip = (s: any, n: number) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, n);

function build(brand: string, path: string, title: string, description: string, type: 'website' | 'article' = 'website', published?: string): Metadata {
  const full = path === '/' ? title : title + ' | ' + brand;
  const url = SITE + (path === '/' ? '' : path);
  return {
    title: { absolute: full },
    description,
    alternates: { canonical: url },
    openGraph: { title: full, description, url, siteName: brand, type, ...(published ? { publishedTime: published } : {}) },
    twitter: { card: 'summary', title: full, description },
  };
}

// Blog data for the first render, so posts are in the page itself instead of appearing after a browser request.
async function blogData(slug: string[]): Promise<{posts?: any[]; post?: any} | undefined> {
  if (slug[0] !== 'blog') return undefined;
  try {
    if (slug.length === 1) {
      const rows = (await db().prepare("SELECT id,status,data FROM records WHERE kind='Blog' AND status='Published' ORDER BY created DESC LIMIT 48").all<any>()).results;
      return { posts: rows.map((r: any) => { const { body, ...d } = JSON.parse(r.data); return { id: r.id, status: r.status, ...d }; }) };
    }
    if (slug.length === 2) {
      let s = slug[1];
      try { s = decodeURIComponent(s); } catch {}
      const row = await db().prepare("SELECT id,status,data FROM records WHERE kind='Blog' AND status='Published' AND json_extract(data,'$.slug')=?").bind(s).first<any>();
      if (row) return { post: { id: row.id, status: row.status, ...JSON.parse(row.data) } };
    }
  } catch {}
  return undefined;
}

export default async function Page({params}:{params:Promise<{slug?:string[]}>}){const {slug=[]}=await params;const initialBlog=await blogData(slug);return <Platform initialPath={'/'+slug.join('/')} initialBlog={initialBlog}/>}

export async function generateMetadata({params}:{params:Promise<{slug?:string[]}>}): Promise<Metadata> {
  const {slug = []} = await params;
  const config = await settings();
  const brand = config.brand || 'Open Shelf Press';
  const path = '/' + slug.join('/');

  if (path === '/') return build(brand, '/', brand + ' | Independent publishing', HOME_DESCRIPTION);

  // A blog post: use its own title and excerpt.
  if (slug[0] === 'blog' && slug[1] && slug.length === 2) {
    try {
      const row = await db().prepare("SELECT data FROM records WHERE kind='Blog' AND status='Published' AND json_extract(data,'$.slug')=?").bind(decodeURIComponent(slug[1])).first<any>();
      if (row) {
        const d = JSON.parse(row.data);
        if (d.title) return build(brand, path, clip(d.title, 90), clip(d.excerpt, 160) || PAGES['/blog'][1], 'article', d.publishedAt);
      }
    } catch {}
  }

  // A book page: use the catalogue listing, or the sample book before launch.
  if (slug[0] === 'book' && slug[1] && slug.length === 2) {
    try {
      const row = await db().prepare("SELECT data FROM records WHERE kind='Catalogue' AND status='Published' AND id=?").bind(slug[1]).first<any>();
      const d = row ? JSON.parse(row.data) : (books as any[]).find(b => b.id === slug[1]);
      if (d && d.title) {
        const by = d.author ? ' by ' + d.author : '';
        return build(brand, path, clip(d.title + by, 90), clip(d.description || d.tag, 160) || PAGES['/bookstore'][1]);
      }
    } catch {}
  }

  // An author page.
  if (slug[0] === 'author' && slug[1] && slug.length === 2) {
    let name = slug[1];
    try { name = decodeURIComponent(slug[1]); } catch {}
    return build(brand, path, clip(name, 80) + ': books and author page', 'Books by ' + clip(name, 80) + ' at ' + brand + '.');
  }

  const page = PAGES[path];
  if (page) return build(brand, path === '/faq' ? '/help' : path, page[0], page[1]);

  return build(brand, path, brand + ' | Independent publishing', HOME_DESCRIPTION);
}
