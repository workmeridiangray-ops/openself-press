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
  '/calculator': ['Book price and royalty calculator (India)', 'Set your book price and see the store charge, the printing cost in rupees and the royalty you keep.'],
  '/tools': ['Publishing resource library: 71 free tools for authors', 'Free publishing tools for Indian authors: print cost and royalty calculators, ISBN barcodes, cover templates, worksheet maker, citation generator and more.'],
  '/tools/words-to-pages': ['Words to pages calculator with print cost in rupees', 'How many pages will my book be? Turn your word count into pages, spine width and print cost for A5, 6x9, B5, B6 and A4.'],
  '/tools/publishing-route-quiz': ['Which publishing route is right for me? Quiz', 'Answer five questions to find out whether free, self-guided or expert publishing fits your book.'],
  '/tools/isbn': ['ISBN checker, ISBN-10 to 13 converter and barcode generator', 'Check an ISBN, convert ISBN-10 and ISBN-13, download a free EAN-13 barcode, and learn how to get a free ISBN in India.'],
  '/tools/copyright-page': ['Copyright page generator for books', 'Create a copyright page for your book in seconds: title, ISBN, edition, rights notice and publisher.'],
  '/tools/book-templates': ['Free Word book templates (A5, 6x9, B5, B6, A4)', 'Download free Microsoft Word book templates set to print sizes, with mirrored margins and chapter styles.'],
  '/tools/writing-planner': ['Writing goal and deadline planner', 'Set a word count target and a finish date. Get words per day and track your progress.'],
  '/tools/book-length': ['How long should a book be? Word counts by genre', 'Typical word counts and page counts for novels, memoirs, children’s books, self-help and more.'],
  '/tools/title-generator': ['Book title generator', 'Free book title ideas for fiction, romance, thrillers, fantasy, self-help, business, children’s books and memoir.'],
  '/tools/writing-prompts': ['Writing prompts and memoir prompts', 'Free writing prompts for fiction, memoir, poetry and children’s stories.'],
  '/tools/picture-book-planner': ['Picture book planner (24 and 32 pages)', 'Plan a children’s picture book spread by spread, with page numbers and word count.'],
  '/tools/readability': ['Readability checker', 'Check reading ease, grade level, long sentences and passive voice in your writing.'],
  '/tools/publisher-comparison': ['Publisher cost comparison: Open Shelf vs Pothi vs KDP vs Notion Press', 'Compare upfront cost and royalty per copy for self-publishing in India.'],
  '/tools/publishing-timeline': ['Book publishing timeline planner', 'Work back from your launch date to a step-by-step publishing schedule.'],
  '/tools/where-to-sell': ['Where to sell your book online', 'Stores and library platforms that sell self-published books, with formats and regions.'],
  '/tools/trim-size': ['Book trim size picker', 'Find the best book size (A5, 6x9, B5, B6 or A4) for your book.'],
  '/tools/cover-template': ['Spine width calculator and book cover template', 'Calculate spine width and download a full-wrap cover template with bleed.'],
  '/tools/book-mockup': ['Free 3D book mockup maker', 'Upload your cover and download a 3D book mockup image.'],
  '/tools/manuscript-checker': ['Manuscript formatting checker for Word files', 'Check your .docx for page size, margins, styles, tracked changes and more before printing.'],
  '/tools/image-dpi': ['Image DPI checker for print', 'Check whether an image is 300 DPI at its printed size.'],
  '/tools/author-copies': ['Author copies and bulk book printing cost (India)', 'Estimate the cost of printing 1 to 500 copies of your book, plus delivery.'],
  '/tools/break-even': ['Book break-even calculator', 'How many copies you need to sell to earn back your publishing costs.'],
  '/tools/royalty-tax': ['TDS on royalty for authors in India', 'How TDS is deducted from book royalties, with a calculator and worked example.'],
  '/tools/blurb-builder': ['Book blurb builder', 'Write a back-cover blurb and book description step by step.'],
  '/tools/author-bio': ['Author bio generator', 'Create short, medium and long author bios in the third person.'],
  '/tools/launch-plan': ['Book launch plan and 30-day marketing calendar', 'A day-by-day book launch plan for your channels and budget.'],
  '/tools/quote-card': ['Book quote card maker', 'Turn a quote from your book into an Instagram post or story image.'],
  '/tools/qr-code': ['Free QR code generator for books', 'Make a QR code for your book page in SVG or PNG.'],
  '/tools/review-requests': ['Book review request templates', 'Email and WhatsApp templates to ask readers and bloggers for book reviews.'],
  '/tools/book-fairs': ['India book fairs and literature festivals 2027', 'Dates and venues for the New Delhi World Book Fair, Kolkata Book Fair and more in 2027.'],
  '/tools/book-gift-finder': ['Book gift finder', 'Find the right book to gift by age, interest and budget.'],
  '/tools/isbn-lookup': ['ISBN lookup: find a book by ISBN', 'Look up a book’s title, author, publisher and cover from its ISBN.'],
  '/tools/reading-challenge': ['Reading challenge 2027 tracker', 'Set a reading goal for 2027 and track every book you finish.'],
  '/tools/word-to-epub': ['Word to EPUB converter (free, private)', 'Convert a .docx manuscript into an EPUB 3 ebook in your browser, with chapters, cover, contents and accessibility metadata.'],
  '/tools/pdf-checker': ['Print-ready PDF checker', 'Check a book PDF for page size, bleed, embedded fonts, image resolution and blank pages before printing.'],
  '/tools/epub-checker': ['EPUB checker', 'Check an EPUB file for metadata, cover, table of contents, accessibility fields and broken links.'],
  '/tools/font-converter': ['Kruti Dev to Unicode converter', 'Convert Kruti Dev, Bijoy, Bamini and Preeti text to Unicode and back, free and in your browser.'],
  '/tools/typography-cleaner': ['Typography cleaner: smart quotes and dashes', 'Fix straight quotes, dashes, ellipses, double spaces and rupee signs in your manuscript text.'],
  '/tools/cover-resizer': ['Book cover resizer for Kindle and social media', 'Resize one book cover for Kindle, Google Play, Instagram, WhatsApp and your website.'],
  '/tools/legal-checklist': ['Legal checklist before publishing a book in India', 'Quotes, lyrics, images, defamation, legal deposit, ISBNs and AI disclosure: what to check before you publish.'],
  '/tools/contract-checker': ['Publishing contract red-flag checker', 'Paste a publishing contract to highlight rights term, exclusivity, subsidiary rights, options, fees and exit clauses.'],
  '/tools/is-this-publisher-legit': ['Is this publisher legit? Vanity press checker', 'Ten questions to spot vanity publishing warning signs before you pay or sign.'],
  '/tools/permission-letter': ['Permission request letter for lyrics, quotes and photos', 'Generate a letter asking permission to use song lyrics, quotations, photos or artwork in your book.'],
  '/tools/ai-disclosure': ['AI disclosure for books: generated or assisted?', 'Find out whether your AI use counts as AI-generated or AI-assisted, and what KDP asks you to declare.'],
  '/tools/copyright-registration': ['How to register copyright for a book in India', 'Step-by-step copyright registration for a literary work at the Copyright Office (now on ipindia.gov.in): Form XIV, fee and timeline.'],
  '/tools/collaboration-agreements': ['Co-author and illustrator agreements, royalty split', 'Templates for co-author, illustrator, ghostwriter and translator agreements, with a royalty split calculator.'],
  '/tools/ebook-accessibility': ['Ebook accessibility checklist', 'What an accessible ebook needs: headings, alt text, reading order, contrast and accessibility metadata.'],
  '/tools/publisher-directory': ['Self-publishing companies in India compared', 'How Notion Press, Pothi, BlueRose, KDP, Google Play Books and others work, and what to check.'],
  '/tools/ebook-platforms': ['Ebook platform comparison: KDP vs Google Play vs Kobo', 'Royalty per sale, exclusivity and India-specific rules across the main ebook platforms.'],
  '/tools/pod-vs-offset': ['Print on demand vs offset printing calculator', 'When does a bulk offset print run become cheaper than print on demand? Compare with your own quote.'],
  '/tools/pen-name': ['Pen name generator and guide', 'Should you use a pen name? How it works with contracts and royalties, plus name ideas.'],
  '/tools/metadata-builder': ['Book metadata and description builder', 'Build your title, categories, keywords and store description HTML in one place.'],
  '/tools/price-converter': ['Book price converter: rupees to dollars, pounds, euros', 'Convert your book price with live exchange rates and tidy price endings.'],
  '/tools/sell-sheet': ['Book sell sheet and media kit maker', 'Make a printable one-page sell sheet for bookshops, libraries and press.'],
  '/tools/press-release': ['Book launch press release generator', 'Write a book launch press release in the standard format.'],
  '/tools/bookmarks-posters': ['Printable book bookmarks and posters', 'Make bookmarks and A4 or A3 posters with your cover and a QR code.'],
  '/tools/sales-tracker': ['Book royalty and sales tracker', 'Log book sales by store and month and see your totals and best channels.'],
  '/tools/literary-awards': ['Literary awards and writing contests in India', 'Awards, prizes and contests open to Indian writers, with who can enter and when.'],
  '/tools/audiobook-planner': ['Audiobook planner: length and narration cost', 'Estimate audiobook length from word count and plan narration cost and options.'],
  '/tools/translation-planner': ['Book translation planner for Indian languages', 'Plan the cost, time and steps for a Hindi, Bengali, Marathi or other regional edition.'],
  '/tools/publishing-checklist': ['Personalised publishing checklist', 'Your publishing route and launch date turned into a dated checklist with calendar reminders.'],
  '/tools/reading-time': ['Reading time calculator', 'How long it takes to read a book, and the audiobook length.'],
  '/tools/worksheet-maker': ['Free worksheet maker for teachers', 'Make printable maths, times tables, handwriting, fill-in-the-blank and matching worksheets with answer keys.'],
  '/tools/question-paper': ['Question paper builder for teachers', 'Create a printable question paper with sections and automatic mark totals.'],
  '/tools/lesson-plan': ['Lesson plan builder (5E format)', 'Create and print a lesson plan using the 5E model.'],
  '/tools/school-book-planner': ['School book planner', 'Plan chapters, page count and print cost for a school book or coaching guide.'],
  '/tools/citation-generator': ['Free citation generator (APA, MLA, Chicago)', 'Create citations for books, journal articles and websites, with DOI lookup.'],
  '/tools/isbn-issn-doi': ['ISBN vs ISSN vs DOI: which do you need?', 'Which identifier your publication needs and how to get it in India.'],
  '/tools/academic-proposal': ['Academic book proposal template', 'Build an academic or professional book proposal section by section.'],
  '/tools/thesis-to-book': ['How to turn a thesis into a book: checklist', 'A step-by-step checklist for turning a PhD thesis into a book.'],
  '/tools/business-book-planner': ['Business book planner', 'Plan a business book that wins clients, authority or speaking invitations.'],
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
// Google cannot read /api for long (robots.txt used to block it), so everything a page needs to show is put in the HTML here.
const BLOG_PAGE = 48;
const pageNumber = (v: any) => { const n = parseInt(String(Array.isArray(v) ? v[0] : v || '1'), 10); return Number.isFinite(n) && n > 1 ? Math.min(n, 1000) : 1; };
async function blogData(slug: string[], page: number): Promise<{posts?: any[]; post?: any; related?: any[]; page?: number; total?: number; missing?: boolean} | undefined> {
  if (slug[0] !== 'blog') return undefined;
  try {
    if (slug.length === 1) {
      const total = Number((await db().prepare("SELECT count(*) AS n FROM records WHERE kind='Blog' AND status='Published'").first<any>())?.n || 0);
      const rows = (await db().prepare("SELECT id,status,data FROM records WHERE kind='Blog' AND status='Published' ORDER BY created DESC LIMIT ? OFFSET ?").bind(BLOG_PAGE, (page - 1) * BLOG_PAGE).all<any>()).results;
      return { page, total, posts: rows.map((r: any) => { const { body, ...d } = JSON.parse(r.data); return { id: r.id, status: r.status, ...d }; }) };
    }
    if (slug.length === 2) {
      let s = slug[1];
      try { s = decodeURIComponent(s); } catch {}
      const row = await db().prepare("SELECT id,status,data FROM records WHERE kind='Blog' AND status='Published' AND json_extract(data,'$.slug')=?").bind(s).first<any>();
      if (!row) return { missing: true };
      const post = { id: row.id, status: row.status, ...JSON.parse(row.data) };
      // Links to related posts give Google a path to every post, not only the ones in the sitemap.
      let related: any[] = [];
      try {
        const tags = (post.tags || []).filter((t: string) => !/^(free tools|how-to)$/i.test(t));
        const tag = tags[0] || (post.tags || [])[0];
        const pick = "SELECT DISTINCT json_extract(r.data,'$.slug') AS slug, json_extract(r.data,'$.title') AS title FROM records r";
        if (tag) related = (await db().prepare(pick + ", json_each(json_extract(r.data,'$.tags')) t WHERE r.kind='Blog' AND r.status='Published' AND t.value=? AND r.id<>? ORDER BY r.created DESC LIMIT 6").bind(tag, row.id).all<any>()).results || [];
        if (related.length < 6) {
          const more = (await db().prepare(pick + " WHERE r.kind='Blog' AND r.status='Published' AND r.id<>? AND r.created<=(SELECT created FROM records WHERE id=?) ORDER BY r.created DESC LIMIT 12").bind(row.id, row.id).all<any>()).results || [];
          for (const m of more) if (related.length < 6 && !related.some(x => x.slug === m.slug)) related.push(m);
        }
      } catch {}
      return { post, related };
    }
  } catch {}
  return undefined;
}

// Catalogue data for the first render. Book pages used to show "This chapter hasn't been written" until the
// browser loaded /api/catalogue, which Google could not do, so every book page looked like a missing page.
const bookOf = (id: string, d: any, edition: any = {}) => ({ id, title: d.title, subtitle: d.subtitle, author: d.author, genre: d.genre, description: d.description, tag: d.tag, cover: d.cover, color: d.color, accent: d.accent, price: (Number(d.pricePaise) || 0) / 100, stock: d.stock, bookReference: d.bookReference, isbn: edition.isbn || d.isbn, language: edition.language || d.language, binding: edition.binding || d.binding, trimSize: edition.trimSize || d.trimSize, pageCount: edition.pageCount || d.pageCount, publishedAt: edition.publishedAt || d.publishedAt });
const shelfOf = (id: string, d: any) => ({ id, title: d.title, author: d.author, genre: d.genre, tag: d.tag, cover: d.cover, color: d.color, accent: d.accent, price: (Number(d.pricePaise) || 0) / 100, stock: d.stock, language: d.language, publishedAt: d.publishedAt, bookReference: d.bookReference });
const rank = (b: any) => /^koko nest$/i.test(String(b.author || '').trim()) ? 2 : String(b.id).startsWith('catalogue-restored-') ? 1 : 0;
async function catalogueData(slug: string[]): Promise<{books?: any[]; missing?: boolean} | undefined> {
  const shelf = slug[0] === 'bookstore' || slug[0] === 'authors' || slug[0] === 'author';
  if (!(slug[0] === 'book' && slug.length === 2) && !(shelf && slug.length <= 2)) return undefined;
  try {
    if (slug[0] === 'book') {
      const row = await db().prepare("SELECT id,data FROM records WHERE kind='Catalogue' AND status='Published' AND id=?").bind(slug[1]).first<any>();
      if (!row) return (books as any[]).some(b => b.id === slug[1]) ? undefined : { missing: true };
      const d = JSON.parse(row.data);
      let edition: any = {};
      if (d.bookReference) { try { const src = await db().prepare('SELECT kind,data FROM records WHERE id=?').bind(d.bookReference).first<any>(); if (src?.kind === 'Publishing') edition = JSON.parse(src.data); } catch {} }
      const book = bookOf(row.id, d, edition);
      // A few books in the same genre or by the same author, so the page links on to other books.
      const near = (await db().prepare("SELECT id,data FROM records WHERE kind='Catalogue' AND status='Published' AND id<>? AND (json_extract(data,'$.genre')=? OR json_extract(data,'$.author')=? OR json_extract(data,'$.bookReference')=?) LIMIT 12").bind(row.id, d.genre || '', d.author || '', d.bookReference || '-').all<any>()).results || [];
      return { books: [book, ...near.map((r: any) => shelfOf(r.id, JSON.parse(r.data)))] };
    }
    const rows = (await db().prepare("SELECT id,data FROM records WHERE kind='Catalogue' AND status='Published' ORDER BY created DESC").all<any>()).results || [];
    if (!rows.length) return undefined;
    const list = rows.map((r: any) => shelfOf(r.id, JSON.parse(r.data)));
    list.sort((a: any, b: any) => rank(a) - rank(b));
    return { books: list };
  } catch {}
  return undefined;
}

export default async function Page({params,searchParams}:{params:Promise<{slug?:string[]}>;searchParams?:Promise<Record<string,any>>}){
  const {slug=[]}=await params;
  const query=(await searchParams)||{};
  const page=pageNumber(query.page);
  const [initialBlog,initialCatalogue]=await Promise.all([blogData(slug,page),catalogueData(slug)]);
  return <Platform initialPath={'/'+slug.join('/')} initialBlog={initialBlog} initialBooks={initialCatalogue?.books} initialPage={page}/>
}

export async function generateMetadata({params,searchParams}:{params:Promise<{slug?:string[]}>;searchParams?:Promise<Record<string,any>>}): Promise<Metadata> {
  const {slug = []} = await params;
  const page = pageNumber(((await searchParams) || {}).page);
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
      } else {
        // The database answered and there is no such post: tell Google not to index it, so it is not a "soft 404".
        return { ...build(brand, path, 'Page not found', 'This page could not be found.'), robots: { index: false, follow: true } };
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
        return build(brand, path, clip(d.title + by, 90), clip(d.metaDescription || d.description || d.tag, 160) || PAGES['/bookstore'][1]);
      }
      if (!d) return { ...build(brand, path, 'Page not found', 'This page could not be found.'), robots: { index: false, follow: true } };
    } catch {}
  }

  // An author page.
  if (slug[0] === 'author' && slug[1] && slug.length === 2) {
    let name = slug[1];
    try { name = decodeURIComponent(slug[1]); } catch {}
    return build(brand, path, clip(name, 80) + ': books and author page', 'Books by ' + clip(name, 80) + ' at ' + brand + '.');
  }

  // Later pages of the blog list and the bookstore get their own address and title, so Google follows them to older posts.
  if (path === '/blog' && page > 1) return build(brand, '/blog?page=' + page, PAGES['/blog'][0] + ' (page ' + page + ')', PAGES['/blog'][1]);
  if (path === '/bookstore' && page > 1) return build(brand, '/bookstore?page=' + page, PAGES['/bookstore'][0] + ' (page ' + page + ')', PAGES['/bookstore'][1]);

  const known = PAGES[path];
  if (known) return build(brand, path === '/faq' ? '/help' : path, known[0], known[1]);

  return build(brand, path, brand + ' | Independent publishing', HOME_DESCRIPTION);
}
