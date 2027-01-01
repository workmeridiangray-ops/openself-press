'use client';
import React,{useEffect,useMemo,useState} from 'react';
import {Download} from 'lucide-react';
import qrcode from '../../lib/vendor/qrcode-generator.js';
import {SIZES,Field,Cta,Related,Head,Notes,CopyButton,PrintButton,useLocal,rupees,num,inr,estimatePrint,downloadBlob,pick,BackupButtons,type Size} from './shared';

const Src=({href,children}:{href:string,children:React.ReactNode})=><a href={href} target="_blank" rel="noopener">{children}</a>;
function qrSvg(text:string,px=120){try{const q=qrcode(0,'M');q.addData(text||' ');q.make();const n=q.getModuleCount();let r='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))r+=`M${x+2} ${y+2}h1v1h-1z`;return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n+4} ${n+4}" width="${px}" height="${px}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="${r}" fill="#000"/></svg>`}catch{return ''}}
function useImage(){const [src,setSrc]=useState('');return [src,(f?:File|null)=>{if(!f)return setSrc('');const r=new FileReader();r.onload=()=>setSrc(String(r.result));r.readAsDataURL(f)}] as const}
const checked='January 2027';

/* =====================================================================
   Indian self-publishing companies directory
   ===================================================================== */
const COMPANIES:{name:string,url:string,model:string,best:string,check:string}[]=[
  {name:'Open Shelf Press',url:'https://openshelfpress.com/free-publishing',model:'Free publishing with print on demand; optional paid Expert packages',best:'Authors who want to publish free in India and keep everything after store charges',check:'Our own terms are on the free publishing page.'},
  {name:'Notion Press',url:'https://notionpress.com',model:'Free self-serve platform (some distribution charged) plus paid packages',best:'Authors who want a large Indian service with packages',check:'Which channels cost extra on the free platform; package contents and GST.'},
  {name:'Pothi.com',url:'https://pothi.com',model:'Print on demand with no upfront fee on its own store; wider distribution has a one-time setup fee (₹1,500 on the standard plan); paid services',best:'Low-cost print on demand and small runs',check:'Per-copy print cost and which stores are included.'},
  {name:'BlueRose Publishers',url:'https://bluerosepublishers.com',model:'Paid publishing packages',best:'Authors who want a done-for-you package',check:'Exactly what each package includes, royalty base and contract term.'},
  {name:'Clever Fox Publishing',url:'https://cleverfoxpublishing.com',model:'Paid publishing packages, plus a hybrid option where the company shares the cost for a share of royalty',best:'Done-for-you packages',check:'Whether you are on a package or the hybrid option, what each includes, royalty calculation and rights.'},
  {name:'Evincepub Publishing',url:'https://evincepub.com',model:'Paid self-publishing packages; also says it offers traditional publishing',best:'Done-for-you packages',check:'Which model you are offered, package contents, royalty calculation and rights.'},
  {name:'Zorba Books',url:'https://zorbabooks.com',model:'Paid publishing packages and services, plus a do-it-yourself free publishing route',best:'Done-for-you packages',check:'Package contents, distribution list, and what the free route includes.'},
  {name:'StoryMirror',url:'https://storymirror.com',model:'Writing platform with paid publishing options',best:'Writers already active on the platform',check:'Publishing package terms and rights.'},
  {name:'Amazon KDP',url:'https://kdp.amazon.com',model:'Free, do-it-yourself; ebooks and print',best:'Ebooks and print for Amazon stores abroad',check:'KDP print books are not sold on Amazon.in; from 26 February 2027 Kindle ebooks for Indian readers are sold on Amazon.com instead of Amazon.in.'},
  {name:'Google Play Books',url:'https://play.google.com/books/publish',model:'Free, do-it-yourself; ebooks only',best:'Reaching Android readers',check:'The 70% revenue share does not apply to sales in India.'},
  {name:'IngramSpark',url:'https://www.ingramspark.com',model:'Free setup; print and ebook distribution with fees per sale',best:'Wide bookshop distribution abroad',check:'Market access fee and printing costs in your currency.'},
  {name:'Draft2Digital',url:'https://www.draft2digital.com',model:'Ebook aggregator taking about 10% of list price, plus small account fees',best:'Reaching many ebook stores outside Amazon',check:'A one-time US$20 activation fee for new accounts, and a US$12 yearly fee for accounts earning under US$100 a year (waived in the first year).'},
];
export function PublisherDirectory(){
  const [q,setQ]=useState('');const list=COMPANIES.filter(c=>(c.name+c.model+c.best).toLowerCase().includes(q.toLowerCase()));
  return <main className="public-page-body"><Head title="Self-publishing companies in India compared." lead="How the main self-publishing companies and platforms available to Indian authors work, what each suits, and what to check before you choose."/>
  <section className="panel ost-block"><Field label="Filter"><input value={q} onChange={e=>setQ(e.target.value)} placeholder="free, packages, ebook…"/></Field></section>
  <section className="panel ost-block"><div className="ost-table-wrap"><table className="ost-table"><thead><tr><th>Company</th><th>How it works</th><th>Suits</th><th>Check before you sign</th></tr></thead><tbody>{list.map(c=><tr key={c.name}><td><Src href={c.url}>{c.name}</Src></td><td>{c.model}</td><td>{c.best}</td><td>{c.check}</td></tr>)}</tbody></table></div><p className="muted">Business models as described on each company's own site, checked {checked}. Prices and terms change often: confirm on the company's site before you decide.</p></section>
  <Notes title="Compare like with like"><ul><li>Put your own book into the <a href="/tools/publisher-comparison">publisher cost comparison</a> to see upfront cost and earnings per copy side by side.</li><li>Ask every company the same <a href="/blog/questions-to-ask-a-publisher-before-you-sign">questions before you sign</a>, and run any contract through the <a href="/tools/contract-checker">red-flag checker</a>.</li><li>Package prices usually exclude GST. Ask for the full amount.</li></ul></Notes>
  <Related skip="/tools/publisher-directory"/></main>;
}

/* =====================================================================
   Ebook platform comparison
   ===================================================================== */
export function EbookPlatforms(){
  const [price,setPrice]=useState('4.99');const p=Number(price)||0;
  const rows=[
    {name:'Amazon KDP',share:p>=2.99&&p<=12.99?0.7:0.35,note:'70% from $2.99 to $12.99 on Amazon.com since 7 July 2026 (a small delivery fee applies), 35% outside that range. On Amazon.in the 70% band is ₹99 to ₹599. In India, Japan, Brazil and Mexico the 70% rate needs KDP Select.',excl:'Only with KDP Select (90 days, renewable)',src:'https://kdp.amazon.com/help/topic/G200634500'},
    {name:'Google Play Books',share:0.7,note:'70% of list price in 60+ countries once you accept the current terms. India is not one of them: sales to Indian readers get the older, lower split.',excl:'No',src:'https://support.google.com/books/partner/answer/9331459'},
    {name:'Apple Books',share:0.7,note:'70% of list price, at any price. No file delivery fees.',excl:'No',src:'https://authors.apple.com'},
    {name:'Kobo Writing Life',share:p>=2.99?0.7:0.45,note:'70% at $2.99 (₹149.99) or more, 45% below. No upper price cap.',excl:'Only for Kobo Plus, if you choose',src:'https://kobowritinglife.zendesk.com/hc/en-us/articles/360058976032'},
    {name:'Draft2Digital (aggregator)',share:0.6,note:'Roughly 60% of list price after the store and D2D take their shares. New accounts pay a one-time US$20 activation fee; accounts earning under US$100 a year pay US$12 a year.',excl:'No',src:'https://draft2digital.freshdesk.com/support/solutions/articles/4000204125-10-list-versus-15-net-explained'},
  ];
  return <main className="public-page-body"><Head title="Ebook platform comparison." lead="KDP, Google Play Books, Apple Books, Kobo and Draft2Digital compared: what you earn per sale, exclusivity, and what is different for India."/>
  <section className="panel ost-block"><div className="form-grid"><Field label="Ebook list price (US$)" hint="Most platforms set rates in US dollars; local prices follow similar bands."><input type="number" step="0.01" min={0} value={price} onChange={e=>setPrice(e.target.value)}/></Field></div>
  <div className="ost-table-wrap"><table className="ost-table"><thead><tr><th>Platform</th><th>Approx. you earn</th><th>How the rate works</th><th>Exclusivity</th></tr></thead><tbody>{rows.map(r=><tr key={r.name}><td><Src href={r.src}>{r.name}</Src></td><td>${(p*r.share).toFixed(2)} ({Math.round(r.share*100)}%)</td><td>{r.note}</td><td>{r.excl}</td></tr>)}</tbody></table></div><p className="muted">Before tax and delivery fees. Rates from each platform's own help pages, checked {checked}.</p></section>
  <section className="panel ost-block"><h2>Big change for Indian readers</h2><p>Amazon is closing the Kindle ebook store on Amazon.in. From 1 December 2026 Indian readers can buy Kindle ebooks on Amazon.com, and after 26 February 2027 purchases on Amazon.in end and Kindle Unlimited is no longer available in India (<Src href="https://kdp.amazon.com/help/topic/GK7ZLSRK7P8B9TV7">KDP announcement</Src>). If you sell ebooks to Indian readers through KDP, make sure your book has US distribution rights so it stays visible on Amazon.com. Pre-orders on Amazon.in are cancelled. If your book is in KDP Select, exclusivity no longer applies to India after 26 February 2027. The last India royalty payment covers sales up to that date and arrives about 60 days after the end of February 2027.</p></section>
  <Notes title="Exclusive or wide?"><ul><li><strong>KDP Select</strong> pays from Kindle Unlimited page reads and unlocks 70% in India, but your ebook cannot be sold anywhere else while enrolled.</li><li><strong>Going wide</strong> means every store. It suits authors whose readers use Google Play, Apple or Kobo, and avoids depending on one store.</li><li>Our free publishing distributes ebooks to several stores for you. See <a href="/tools/where-to-sell">where to sell</a>.</li></ul></Notes>
  <Related skip="/tools/ebook-platforms"/></main>;
}

/* =====================================================================
   Print on demand vs offset
   ===================================================================== */
export function PodVsOffset(){
  const [size,setSize]=useState<Size>('A5');const [pages,setPages]=useState('200');const [setup,setSetup]=useState('25000');const [unit,setUnit]=useState('45');const [storage,setStorage]=useState('0');
  const pg=Math.max(24,Number(pages)||0);const pod=estimatePrint(size,pg,1);const podR=pod==null?null:pod/100;const s=Number(setup)||0,u=Number(unit)||0,st=Number(storage)||0;
  const breakEven=podR!=null&&podR>u?Math.ceil((s+st)/(podR-u)):null;
  const qs=[50,100,250,500,1000,2000];
  return <main className="public-page-body"><Head title="Print on demand vs offset printing calculator." lead="See when a bulk offset print run becomes cheaper than printing copies on demand, using our print rates and an offset quote you enter."/>
  <div className="calculator"><section className="panel"><div className="form-grid"><Field label="Trim size"><select value={size} onChange={e=>setSize(e.target.value as Size)}>{SIZES.map(x=><option key={x.id} value={x.id}>{x.label}</option>)}</select></Field><Field label="Pages"><input type="number" min={24} value={pages} onChange={e=>setPages(e.target.value)}/></Field><Field label="Offset: one-time setup (₹)" hint="Plates, make-ready and proofs from your offset quote."><input type="number" min={0} value={setup} onChange={e=>setSetup(e.target.value)}/></Field><Field label="Offset: cost per copy (₹)"><input type="number" min={0} value={unit} onChange={e=>setUnit(e.target.value)}/></Field><Field label="Storage and handling for the run (₹)"><input type="number" min={0} value={storage} onChange={e=>setStorage(e.target.value)}/></Field></div></section>
  <section className="panel calculator-result"><p className="eyebrow">OFFSET BECOMES CHEAPER AT</p><h2>{breakEven?num(breakEven)+' copies':'—'}</h2><p>{podR!=null?`Print on demand: ${rupees(podR)} a copy`:'—'}</p><hr/><p>{breakEven?'Below this, print on demand costs less and leaves no unsold stock.':'With these numbers, offset never beats print on demand.'}</p></section></div>
  <section className="panel ost-block"><table className="ost-table"><thead><tr><th>Copies</th><th>Print on demand</th><th>Offset (setup + copies + storage)</th></tr></thead><tbody>{qs.map(q=><tr key={q}><td>{num(q)}</td><td>{podR!=null?rupees(podR*q):'—'}</td><td>{rupees(s+u*q+st)}</td></tr>)}</tbody></table></section>
  <Notes title="Things the numbers leave out"><ul><li>Offset means paying for every copy upfront and storing them. Unsold boxes are a real cost.</li><li>Print on demand lets you fix typos and change prices at any time.</li><li>Get two or three offset quotes for the same specification: paper, cover, finish and quantity.</li></ul></Notes>
  <Related skip="/tools/pod-vs-offset"/></main>;
}

/* =====================================================================
   Pen name guide and generator
   ===================================================================== */
const FIRST=['Aarav','Meera','Kabir','Ira','Rohan','Anaya','Vikram','Tara','Neel','Riya','Aditya','Kavya','Arjun','Leela','Samar','Naina','Dev','Asha','Rahul','Zoya','Ishaan','Mira','Karan','Sana'];
const LAST=['Rao','Sen','Kapoor','Iyer','Bose','Mehta','Nair','Das','Varma','Khanna','Joshi','Menon','Bhatt','Sethi','Roy','Pillai','Chawla','Desai','Grover','Saxena'];
const STYLE:Record<string,()=>string>={
  'Simple and memorable':()=>`${pick(FIRST)} ${pick(LAST)}`,
  'Initials (genre fiction)':()=>`${pick(FIRST)[0]}. ${pick(FIRST)[0]}. ${pick(LAST)}`,
  'One name':()=>pick(['Tara','Ira','Kabir','Meera','Neel','Leela','Samar']),
  'Initial and surname':()=>`${pick(FIRST)[0]}. ${pick(LAST)}`,
};
export function PenName(){
  const [style,setStyle]=useState(Object.keys(STYLE)[0]);const [names,setNames]=useState<string[]>([]);
  useEffect(()=>{setNames(Array.from({length:8},()=>STYLE[style]()))},[style]);
  return <main className="public-page-body"><Head title="Pen name guide and generator." lead="Should you use a pen name, and how does it work with ISBNs, contracts and royalties? Plus name ideas to start from."/>
  <section className="panel ost-block"><div className="form-grid"><Field label="Style"><select value={style} onChange={e=>setStyle(e.target.value)}>{Object.keys(STYLE).map(s=><option key={s}>{s}</option>)}</select></Field></div><ul className="ost-ideas">{names.map((n,i)=><li key={i}>{n}</li>)}</ul><div className="ost-actions"><button type="button" className="ost-btn" onClick={()=>setNames(Array.from({length:8},()=>STYLE[style]()))}>More names</button></div></section>
  <Notes title="Pen names: what to know"><ul><li><strong>Why authors use one:</strong> privacy, keeping a day job separate, writing in a different genre, or a name that is hard to spell or search.</li><li><strong>Contracts, payments and tax stay in your legal name.</strong> Your publisher pays royalties to you, with your PAN, whatever name is on the cover.</li><li><strong>Copyright</strong> can be noted as "© [year] [pen name]"; keep records that link the pen name to you in case you need to prove ownership.</li><li><strong>Copyright lasts less under a pen name.</strong> In India, a work published under a pen name is protected for 60 years from publication, instead of your lifetime plus 60, unless your identity is disclosed. Registering the copyright in your real name, with the pen name noted, removes this gap.</li><li><strong>Check it is not taken.</strong> Search stores and social media, and avoid names close to a well-known author's.</li><li><strong>Be consistent:</strong> use the same pen name, spelled the same way, everywhere. Write a bio for it with the <a href="/tools/author-bio">author bio generator</a>.</li></ul></Notes>
  <Related skip="/tools/pen-name"/></main>;
}

/* =====================================================================
   Book metadata builder
   ===================================================================== */
type Meta={title:string,subtitle:string,series:string,seriesNo:string,contributors:string,isbnP:string,isbnE:string,language:string,categories:string,keywords:string,ageFrom:string,ageTo:string,description:string,price:string,pages:string,pubDate:string};
const META0:Meta={title:'',subtitle:'',series:'',seriesNo:'',contributors:'',isbnP:'',isbnE:'',language:'English',categories:'',keywords:'',ageFrom:'',ageTo:'',description:'',price:'',pages:'',pubDate:''};
function descHtml(d:string){return d.split(/\n{2,}/).map(p=>p.trim()).filter(Boolean).map(p=>{const lines=p.split('\n');if(lines.every(l=>/^\s*[-•*]\s+/.test(l)))return '<ul>'+lines.map(l=>'<li>'+l.replace(/^\s*[-•*]\s+/,'')+'</li>').join('')+'</ul>';return '<p>'+p.replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/_(.+?)_/g,'<i>$1</i>').replace(/\n/g,'<br>')+'</p>'}).join('')}
export function MetadataBuilder(){
  const [m,setM]=useLocal<Meta>('osp-metadata',META0);const s=(k:keyof Meta)=>(e:any)=>setM({...m,[k]:e.target.value});
  const kws=m.keywords.split(/[,\n]/).map(k=>k.trim()).filter(Boolean);const html=descHtml(m.description);
  const warn:string[]=[];if(m.title&&m.title.length>200)warn.push('Title is very long.');if(kws.length>7)warn.push('Many stores accept up to 7 keyword phrases.');if(m.description&&m.description.length>4000)warn.push('Description is over 4,000 characters, the limit on many stores.');if(/best ?seller|free|#1/i.test(m.title+m.subtitle))warn.push('Words like "bestseller" or "free" in the title or subtitle are usually not allowed.');
  const rows:[string,string][]=[['Title',m.title],['Subtitle',m.subtitle],['Series',m.series],['Series number',m.seriesNo],['Contributors',m.contributors],['Paperback ISBN',m.isbnP],['Ebook ISBN',m.isbnE],['Language',m.language],['Categories',m.categories],['Keywords',kws.join('; ')],['Age range',m.ageFrom||m.ageTo?`${m.ageFrom}–${m.ageTo}`:''],['Price (₹)',m.price],['Pages',m.pages],['Publication date',m.pubDate],['Description (HTML)',html]];
  const csv=rows.map(([k,v])=>`"${k}","${String(v).replace(/"/g,'""')}"`).join('\n');
  return <main className="public-page-body"><Head title="Book metadata builder." lead="Fill in your book's details once: title, contributors, categories, keywords, age range and description. Export a sheet and store-ready description HTML. Saved on this device."/>
  <div className="ost-two"><section className="panel ost-block"><div className="form-grid">
    <Field label="Title"><input value={m.title} onChange={s('title')}/></Field><Field label="Subtitle"><input value={m.subtitle} onChange={s('subtitle')}/></Field>
    <Field label="Series name"><input value={m.series} onChange={s('series')}/></Field><Field label="Number in series"><input value={m.seriesNo} onChange={s('seriesNo')}/></Field>
    <Field label="Contributors" hint="One per line, e.g. Riya Sharma (author), Aman Rao (illustrator)."><textarea rows={3} value={m.contributors} onChange={s('contributors')}/></Field>
    <Field label="Paperback ISBN"><input value={m.isbnP} onChange={s('isbnP')}/></Field><Field label="Ebook ISBN"><input value={m.isbnE} onChange={s('isbnE')}/></Field>
    <Field label="Language"><input value={m.language} onChange={s('language')}/></Field>
    <Field label="Categories" hint="Two or three, as specific as possible: Fiction / Thrillers / Psychological."><textarea rows={2} value={m.categories} onChange={s('categories')}/></Field>
    <Field label="Keywords" hint="Phrases readers would type, separated by commas."><textarea rows={2} value={m.keywords} onChange={s('keywords')}/></Field>
    <Field label="Age from (children's books)"><input type="number" value={m.ageFrom} onChange={s('ageFrom')}/></Field><Field label="Age to"><input type="number" value={m.ageTo} onChange={s('ageTo')}/></Field>
    <Field label="Price (₹)"><input type="number" value={m.price} onChange={s('price')}/></Field><Field label="Pages"><input type="number" value={m.pages} onChange={s('pages')}/></Field><Field label="Publication date"><input type="date" value={m.pubDate} onChange={s('pubDate')}/></Field>
    <Field label="Description" hint="Blank line = new paragraph. Lines starting with - become a list. **bold**, _italic_."><textarea rows={8} value={m.description} onChange={s('description')}/></Field>
  </div></section>
  <section className="panel ost-block"><p className="eyebrow">PREVIEW</p><h2>{m.title||'Your title'}</h2>{m.subtitle&&<p><strong>{m.subtitle}</strong></p>}<div className="ost-desc" dangerouslySetInnerHTML={{__html:html.replace(/<(?!\/?(p|b|i|br|ul|li)\b)[^>]*>/g,'')}}/>{kws.length>0&&<p className="muted">Keywords: {kws.join(' · ')}</p>}{warn.map(w=><p className="ost-warn" key={w}>{w}</p>)}
  <div className="ost-actions"><CopyButton text={html} label="Copy description HTML"/><button type="button" className="ost-btn" onClick={()=>downloadBlob('\ufeff'+csv,(m.title||'book')+'-metadata.csv','text/csv')}><Download size={16}/>Download sheet (CSV)</button><button type="button" className="ost-btn" onClick={()=>setM(META0)}>Clear</button><BackupButtons keys={['osp-metadata']} name="book-metadata"/></div></section></div>
  <Notes title="Tips"><ul><li>Use the same title, subtitle and contributor names everywhere. See <a href="/blog/book-metadata-consistent-details">why consistent metadata matters</a>.</li><li>Stores allow only simple formatting in descriptions: paragraphs, bold, italics and lists. This builder uses only those.</li><li>Write the description itself with the <a href="/tools/blurb-builder">book blurb builder</a>.</li></ul></Notes>
  <Cta title="Ready to publish?" body="The fields here match our submission form, so you can copy them straight in." href="/free-publishing" label="Publish for free"/>
  <Related skip="/tools/metadata-builder"/></main>;
}

/* =====================================================================
   International price converter
   ===================================================================== */
const CUR:{code:string,label:string,fallback:number}[]=[{code:'USD',label:'US dollar',fallback:0.0118},{code:'GBP',label:'British pound',fallback:0.0089},{code:'EUR',label:'Euro',fallback:0.0102},{code:'CAD',label:'Canadian dollar',fallback:0.0163},{code:'AUD',label:'Australian dollar',fallback:0.0181},{code:'SGD',label:'Singapore dollar',fallback:0.0153},{code:'AED',label:'UAE dirham',fallback:0.0433}];
function nice(x:number,how:'nearest'|'down'|'up'){if(x<=0)return 0;if(x<1)return 0.99;const base=Math.floor(x);const down=Math.max(0.99,base-0.01),up=base+0.99;if(how==='down')return x>=up?up:down;if(how==='up')return up;return x-base<0.5?down:up}
export function PriceConverter(){
  const [inr,setInr]=useState('299');const [how,setHow]=useState<'nearest'|'down'|'up'>('nearest');const [rates,setRates]=useState<Record<string,number>|null>(null);const [asOf,setAsOf]=useState('');
  useEffect(()=>{fetch('https://open.er-api.com/v6/latest/INR').then(r=>r.json() as Promise<{rates?:Record<string,number>,time_last_update_utc?:string}>).then(j=>{if(j?.rates){setRates(j.rates);setAsOf(j.time_last_update_utc?new Date(j.time_last_update_utc).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}):'')}}).catch(()=>{})},[]);
  const v=Number(inr)||0;
  return <main className="public-page-body"><Head title="International book price converter." lead="Turn your rupee price into dollar, pound, euro and other prices with tidy endings, using today's exchange rates."/>
  <section className="panel ost-block"><div className="form-grid"><Field label="Your price in India (₹)"><input type="number" min={0} value={inr} onChange={e=>setInr(e.target.value)}/></Field><Field label="Tidy ending"><select value={how} onChange={e=>setHow(e.target.value as any)}><option value="nearest">Nearest .99</option><option value="down">Round down to .99</option><option value="up">Round up to .99</option></select></Field></div>
  <table className="ost-table"><thead><tr><th>Currency</th><th>Exact</th><th>Suggested price</th></tr></thead><tbody>{CUR.map(c=>{const r=rates?.[c.code]??c.fallback;const x=v*r;return <tr key={c.code}><td>{c.label} ({c.code})</td><td>{x.toFixed(2)}</td><td><strong>{nice(x,how).toFixed(2)}</strong></td></tr>})}</tbody></table>
  <p className="muted">{rates?`Exchange rates from open.er-api.com${asOf?`, updated ${asOf}`:''}.`:'Live rates could not be loaded; using approximate rates.'}</p></section>
  <Notes title="Pricing abroad"><ul><li>A straight conversion of an Indian price is often low compared with what similar books cost abroad. Many authors set prices for each country separately.</li><li>Check royalty bands: on KDP, Kobo and others the 70% rate starts at about $2.99 (see the <a href="/tools/ebook-platforms">ebook platform comparison</a>).</li><li>Look at what similar books cost in each store before you decide.</li></ul></Notes>
  <Related skip="/tools/price-converter"/></main>;
}

/* =====================================================================
   Sell sheet and media kit
   ===================================================================== */
export function SellSheet(){
  const [cover,setCover]=useImage();const [f,setF]=useLocal('osp-sellsheet',{title:'',subtitle:'',author:'',blurb:'',bio:'',isbn:'',price:'',pages:'',size:'A5',pub:'',category:'',audience:'',quote:'',contact:'',link:''});
  const s=(k:keyof typeof f)=>(e:any)=>setF({...f,[k]:e.target.value});
  return <main className="public-page-body"><Head title="Book sell sheet and media kit." lead="A printable one-page sheet for bookshops, libraries, schools and press: cover, description, ISBN, price and a QR code to your book."/>
  <section className="panel ost-block ost-noprint"><div className="form-grid">
    <Field label="Cover image"><input type="file" accept="image/*" onChange={e=>setCover(e.target.files?.[0])}/></Field>
    <Field label="Title"><input value={f.title} onChange={s('title')}/></Field><Field label="Subtitle"><input value={f.subtitle} onChange={s('subtitle')}/></Field><Field label="Author"><input value={f.author} onChange={s('author')}/></Field>
    <Field label="Description"><textarea rows={4} value={f.blurb} onChange={s('blurb')}/></Field><Field label="Author bio"><textarea rows={3} value={f.bio} onChange={s('bio')}/></Field>
    <Field label="Praise or review quote (optional)"><input value={f.quote} onChange={s('quote')}/></Field>
    <Field label="ISBN"><input value={f.isbn} onChange={s('isbn')}/></Field><Field label="Price (₹)"><input value={f.price} onChange={s('price')}/></Field><Field label="Pages"><input value={f.pages} onChange={s('pages')}/></Field><Field label="Size"><input value={f.size} onChange={s('size')}/></Field>
    <Field label="Publication date"><input value={f.pub} onChange={s('pub')}/></Field><Field label="Category"><input value={f.category} onChange={s('category')}/></Field><Field label="Audience / age"><input value={f.audience} onChange={s('audience')}/></Field>
    <Field label="Order and press contact"><input value={f.contact} onChange={s('contact')}/></Field><Field label="Book link (for the QR code)"><input value={f.link} onChange={s('link')} placeholder="https://openshelfpress.com/book/…"/></Field>
  </div><div className="ost-actions"><PrintButton label="Print or save as PDF"/><BackupButtons keys={['osp-sellsheet']} name="sell-sheet"/></div></section>
  <section className="ost-sheet ost-sellsheet"><div className="ost-ss-top">{cover?<img src={cover} alt=""/>:<div className="ost-ss-cover">Cover</div>}<div><h1>{f.title||'Book title'}</h1>{f.subtitle&&<h2>{f.subtitle}</h2>}<p className="ost-ss-author">{f.author||'Author name'}</p>{f.quote&&<blockquote>{f.quote}</blockquote>}<p>{f.blurb||'Your book description goes here.'}</p></div></div>
  <div className="ost-ss-bottom"><dl>{([['ISBN',f.isbn],['Price',f.price&&'₹'+f.price],['Pages',f.pages],['Size',f.size],['Published',f.pub],['Category',f.category],['Audience',f.audience]] as [string,string][]).filter(([,v])=>v).map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl><div><h3>About the author</h3><p>{f.bio||'A short author bio.'}</p>{f.contact&&<p><strong>Orders and press:</strong> {f.contact}</p>}</div>{f.link&&<div className="ost-ss-qr" dangerouslySetInnerHTML={{__html:qrSvg(f.link,110)}}/>}</div></section>
  <Notes title="Using your sell sheet"><ul><li>Hand it to bookshop owners and librarians with a sample copy, or attach the PDF to emails.</li><li>Add a strong review line as soon as you have one.</li><li>For school visits, add the class range and links to worksheets.</li></ul></Notes>
  <Related skip="/tools/sell-sheet"/></main>;
}

/* =====================================================================
   Press release generator
   ===================================================================== */
export function PressRelease(){
  const [f,setF]=useState({city:'',date:'',author:'',title:'',genre:'',hook:'',about:'',authorBio:'',quote:'',event:'',where:'',isbn:'',price:'',contact:''});const s=(k:keyof typeof f)=>(e:any)=>setF({...f,[k]:e.target.value});
  const t=`FOR IMMEDIATE RELEASE

${f.author||'[Author]'} launches ${f.genre?f.genre+' ':''}${f.title||'[Book title]'}${f.hook?': '+f.hook:''}

${(f.city||'[CITY]').toUpperCase()}, ${f.date||'[date]'} — ${f.author||'[Author]'} has published ${f.title||'[Book title]'}, ${f.about||'[one or two sentences on what the book is about and who it is for]'}.

${f.quote?`"${f.quote}," says ${f.author||'the author'}.`:'"[A short quote from the author about why they wrote the book]," says [Author].'}

${f.event?`The book will be launched ${f.event}.`:'[Launch event details, if any: date, time, venue.]'}

${f.title||'[Book title]'} is available ${f.where||'[where to buy]'}${f.price?` at ₹${f.price}`:''}.${f.isbn?` ISBN: ${f.isbn}.`:''}

About the author
${f.authorBio||'[Two or three sentences about the author.]'}

Media contact
${f.contact||'[Name, phone, email]'}
Review copies and interviews are available on request.

###`;
  return <main className="public-page-body"><Head title="Book launch press release generator." lead="Fill in the details and get a press release in the standard format for local newspapers, magazines and websites."/>
  <div className="ost-two"><section className="panel ost-block"><div className="form-grid">
    <Field label="City"><input value={f.city} onChange={s('city')}/></Field><Field label="Release date"><input value={f.date} onChange={s('date')}/></Field>
    <Field label="Author"><input value={f.author} onChange={s('author')}/></Field><Field label="Book title"><input value={f.title} onChange={s('title')}/></Field><Field label="Genre (optional)"><input value={f.genre} onChange={s('genre')} placeholder="debut novel"/></Field>
    <Field label="Headline hook (optional)"><input value={f.hook} onChange={s('hook')} placeholder="a mystery set in 1940s Bombay"/></Field>
    <Field label="What the book is about"><textarea rows={3} value={f.about} onChange={s('about')}/></Field><Field label="Author quote"><textarea rows={2} value={f.quote} onChange={s('quote')}/></Field>
    <Field label="Launch event (optional)"><input value={f.event} onChange={s('event')} placeholder="on 12 March at Crossword, Pune"/></Field><Field label="Where to buy"><input value={f.where} onChange={s('where')} placeholder="on Amazon, Flipkart and openshelfpress.com"/></Field>
    <Field label="Price (₹)"><input value={f.price} onChange={s('price')}/></Field><Field label="ISBN"><input value={f.isbn} onChange={s('isbn')}/></Field>
    <Field label="About the author"><textarea rows={3} value={f.authorBio} onChange={s('authorBio')}/></Field><Field label="Media contact"><input value={f.contact} onChange={s('contact')}/></Field>
  </div></section>
  <section className="panel ost-block"><p className="eyebrow">YOUR PRESS RELEASE</p><pre className="ost-letter">{t}</pre><div className="ost-actions"><CopyButton text={t} label="Copy press release"/></div></section></div>
  <Notes title="Getting coverage"><ul><li>Local angles work best: your town, your school, your job, a local setting in the book.</li><li>Send it to a named journalist with a two-line personal note, and attach a cover image and author photo.</li><li>Send one polite follow-up after a week. See <a href="/tools/launch-plan">the launch plan</a> for timing.</li></ul></Notes>
  <Related skip="/tools/press-release"/></main>;
}

/* =====================================================================
   Printable bookmarks and posters
   ===================================================================== */
export function Bookmarks(){
  const [cover,setCover]=useImage();const [kind,setKind]=useState<'bookmarks'|'a4'|'a3'>('bookmarks');
  const [f,setF]=useState({title:'',author:'',line:'',link:'',event:'',bg:'#1f3d35',fg:'#ffffff'});const s=(k:keyof typeof f)=>(e:any)=>setF({...f,[k]:e.target.value});
  const qr=f.link?qrSvg(f.link,kind==='bookmarks'?70:160):'';
  const Mark=()=><div className="ost-bm" style={{background:f.bg,color:f.fg}}>{cover&&<img src={cover} alt=""/>}<h3>{f.title||'Book title'}</h3><p>{f.author||'Author'}</p>{f.line&&<p className="ost-bm-line">{f.line}</p>}{qr&&<div className="ost-bm-qr" dangerouslySetInnerHTML={{__html:qr}}/>}</div>;
  return <main className="public-page-body"><Head title="Printable bookmarks and posters." lead="Make bookmarks and A4 or A3 posters with your cover and a QR code, ready to print for launches, fairs and bookshops."/>
  <section className="panel ost-block ost-noprint"><div className="form-grid">
    <Field label="Make"><select value={kind} onChange={e=>setKind(e.target.value as any)}><option value="bookmarks">Bookmarks (4 on an A4 sheet)</option><option value="a4">A4 poster</option><option value="a3">A3 poster</option></select></Field>
    <Field label="Cover image"><input type="file" accept="image/*" onChange={e=>setCover(e.target.files?.[0])}/></Field>
    <Field label="Title"><input value={f.title} onChange={s('title')}/></Field><Field label="Author"><input value={f.author} onChange={s('author')}/></Field>
    <Field label="Tagline or quote"><input value={f.line} onChange={s('line')}/></Field><Field label="Link for the QR code"><input value={f.link} onChange={s('link')}/></Field>
    {kind!=='bookmarks'&&<Field label="Event line (posters)"><input value={f.event} onChange={s('event')} placeholder="Launch · 12 March · 6 pm · City Library"/></Field>}
    <Field label="Background"><input type="color" value={f.bg} onChange={s('bg')}/></Field><Field label="Text colour"><input type="color" value={f.fg} onChange={s('fg')}/></Field>
  </div><div className="ost-actions"><PrintButton/></div><p className="muted">{kind==='a3'?'Choose A3 paper in the print dialog.':'Print on A4, ideally on thick card. Cut bookmarks along the lines.'}</p></section>
  {kind==='bookmarks'?<section className="ost-sheet ost-bm-sheet">{[0,1,2,3].map(i=><Mark key={i}/>)}</section>:
  <section className={'ost-sheet ost-poster '+kind} style={{background:f.bg,color:f.fg}}>{cover&&<img src={cover} alt=""/>}<h1>{f.title||'Book title'}</h1><p className="ost-poster-author">{f.author||'Author'}</p>{f.line&&<p className="ost-poster-line">{f.line}</p>}{f.event&&<p className="ost-poster-event">{f.event}</p>}{qr&&<div className="ost-poster-qr"><div dangerouslySetInnerHTML={{__html:qr}}/><span>Scan to buy</span></div>}</section>}
  <Notes title="Printing tips"><ul><li>Set margins to "none" or "minimum" in the print dialog and turn on background graphics so colours print.</li><li>Test the QR code from a printed copy before printing many.</li><li>Order copies for the event in time with the <a href="/tools/author-copies">author copy calculator</a>.</li></ul></Notes>
  <Related skip="/tools/bookmarks-posters"/></main>;
}

/* =====================================================================
   Royalty and sales tracker
   ===================================================================== */
type Sale={id:string,month:string,store:string,format:string,units:string,amount:string};
export function SalesTracker(){
  const [rows,setRows]=useLocal<Sale[]>('osp-sales',[]);const [d,setD]=useState<Sale>({id:'',month:new Date().toISOString().slice(0,7),store:'',format:'Paperback',units:'',amount:''});
  const add=()=>{if(!d.store||!(Number(d.amount)||Number(d.units)))return;setRows([{...d,id:crypto.randomUUID()},...rows]);setD({...d,store:'',units:'',amount:''})};
  const tot=rows.reduce((a,r)=>({u:a.u+(Number(r.units)||0),m:a.m+(Number(r.amount)||0)}),{u:0,m:0});
  const by=(k:'store'|'month'|'format')=>Object.entries(rows.reduce((a:Record<string,{u:number,m:number}>,r)=>{const x=a[r[k]]||{u:0,m:0};x.u+=Number(r.units)||0;x.m+=Number(r.amount)||0;a[r[k]]=x;return a},{})).sort((a,b)=>k==='month'?b[0].localeCompare(a[0]):b[1].m-a[1].m);
  const csv='Month,Store,Format,Units,Amount\n'+rows.map(r=>[r.month,r.store,r.format,r.units,r.amount].map(x=>`"${String(x).replace(/"/g,'""')}"`).join(',')).join('\n');
  const stores=by('store');const best=stores[0];
  return <main className="public-page-body"><Head title="Book royalty and sales tracker." lead="Log sales from every store in one place and see totals by month, store and format. Saved privately on this device."/>
  <section className="panel ost-block"><div className="form-grid">
    <Field label="Month"><input type="month" value={d.month} onChange={e=>setD({...d,month:e.target.value})}/></Field>
    <Field label="Store or channel"><input list="osp-stores" value={d.store} onChange={e=>setD({...d,store:e.target.value})}/><datalist id="osp-stores">{['Open Shelf Press','Amazon','Flipkart','Kindle','Google Play Books','Apple Books','Kobo','Events','Direct sales','Schools'].map(x=><option key={x} value={x}/>)}</datalist></Field>
    <Field label="Format"><select value={d.format} onChange={e=>setD({...d,format:e.target.value})}>{['Paperback','Hardback','Ebook','Audiobook'].map(x=><option key={x}>{x}</option>)}</select></Field>
    <Field label="Copies sold"><input type="number" min={0} value={d.units} onChange={e=>setD({...d,units:e.target.value})}/></Field>
    <Field label="Royalty earned (₹)"><input type="number" min={0} value={d.amount} onChange={e=>setD({...d,amount:e.target.value})}/></Field>
  </div><div className="ost-actions"><button type="button" className="primary" onClick={add}>Add entry</button></div></section>
  <div className="calculator"><section className="panel calculator-result"><p className="eyebrow">TOTAL ROYALTY</p><h2>{rupees(tot.m)}</h2><p>{num(tot.u)} copies · {rows.length} entries</p><hr/><p>{best?`Best channel: ${best[0]} (${rupees(best[1].m)})`:'Add your first entry.'}</p></section>
  <section className="panel"><p className="eyebrow">BY STORE</p><table className="ost-table"><tbody>{stores.map(([k,v])=><tr key={k}><td>{k}</td><td>{num(v.u)} copies</td><td>{rupees(v.m)}</td></tr>)}</tbody></table></section></div>
  {rows.length>0&&<section className="panel ost-block"><p className="eyebrow">BY MONTH</p><table className="ost-table"><tbody>{by('month').map(([k,v])=><tr key={k}><td>{k}</td><td>{num(v.u)} copies</td><td>{rupees(v.m)}</td></tr>)}</tbody></table>
  <p className="eyebrow">ALL ENTRIES</p><table className="ost-table"><thead><tr><th>Month</th><th>Store</th><th>Format</th><th>Copies</th><th>Royalty</th><th></th></tr></thead><tbody>{rows.map(r=><tr key={r.id}><td>{r.month}</td><td>{r.store}</td><td>{r.format}</td><td>{r.units}</td><td>{rupees(Number(r.amount)||0)}</td><td><button type="button" className="ost-btn" onClick={()=>setRows(rows.filter(x=>x.id!==r.id))}>Delete</button></td></tr>)}</tbody></table>
  <div className="ost-actions"><button type="button" className="ost-btn" onClick={()=>downloadBlob('\ufeff'+csv,'book-sales.csv','text/csv')}><Download size={16}/>Download CSV</button></div></section>}
  <div className="ost-actions"><BackupButtons keys={['osp-sales']} name="sales-tracker"/></div>
  <Notes title="Notes"><ul><li>Your entries stay in this browser. Use Download backup regularly, and Restore backup to move them to another device or browser.</li><li>Books published with us show sales and royalties on your author dashboard automatically.</li><li>Keep these records for tax time; see <a href="/blog/record-keeping-for-authors">record-keeping for authors</a>.</li></ul></Notes>
  <Related skip="/tools/sales-tracker"/></main>;
}

/* =====================================================================
   Literary awards, grants and contests
   ===================================================================== */
const AWARDS:{name:string,url:string,who:string,when:string,note:string}[]=[
  {name:'Sahitya Akademi Yuva Puraskar',url:'https://sahitya-akademi.gov.in',who:'Writers aged 35 or under, in the 24 languages the Akademi recognises',when:'Announced yearly; check the Akademi for the current notice',note:'National award from India\'s academy of letters.'},
  {name:'Sahitya Akademi Bal Sahitya Puraskar',url:'https://sahitya-akademi.gov.in',who:'Writers of children\'s literature in recognised Indian languages',when:'Announced yearly',note:'For books for children.'},
  {name:'Sahitya Akademi Award and Translation Prize',url:'https://sahitya-akademi.gov.in',who:'Published books and translations in recognised Indian languages',when:'Announced yearly',note:'Books are considered through the Akademi\'s own process.'},
  {name:'Commonwealth Short Story Prize',url:'https://www.commonwealthwriters.org',who:'Unpublished short stories by citizens of Commonwealth countries, including India',when:'Usually opens in September and closes on 1 November',note:'Accepts stories in several languages and in translation.'},
  {name:'Tata Literature Live! Book of the Year awards',url:'https://www.tataliteraturelive.com',who:'Books published in India, including a first-book category',when:'Shortlists around the Mumbai festival, usually November',note:'Publishers often submit; ask yours.'},
  {name:'Atta Galatta–Bangalore Literature Festival Book Prize',url:'https://bangaloreliteraturefestival.org',who:'Books in English and Kannada, fiction and non-fiction',when:'Around the festival, usually December',note:'Check the festival site for eligibility.'},
  {name:'Valley of Words Book Awards',url:'https://valleyofwords.org',who:'Books in English and Hindi, several categories including children\'s and translation',when:'Nominations for the 2027 awards are open from 15 December 2026 to 28 February 2027',note:'Publisher or author submissions. Eight categories.'},
];
export function LiteraryAwards(){
  return <main className="public-page-body"><Head title="Literary awards, prizes and contests for Indian writers." lead="Awards, prizes and writing contests open to Indian authors, with who can enter and when they usually run."/>
  <section className="panel ost-block"><div className="ost-table-wrap"><table className="ost-table"><thead><tr><th>Award</th><th>Who can enter</th><th>Usual timing</th><th>Notes</th></tr></thead><tbody>{AWARDS.map(a=><tr key={a.name}><td><Src href={a.url}>{a.name}</Src></td><td>{a.who}</td><td>{a.when}</td><td>{a.note}</td></tr>)}</tbody></table></div><p className="muted">Rules, dates and categories change every year. Always read the current call for entries on the official site. List reviewed {checked}.</p></section>
  <Notes title="Entering awards"><ul><li>Many book prizes only accept entries from publishers. If you publish with us, tell us which prizes you want to enter.</li><li>Check the publication-date window carefully; it is the most common reason entries are rejected.</li><li>Beware of "awards" that charge high entry fees and give everyone a certificate.</li></ul></Notes>
  <Related skip="/tools/literary-awards"/></main>;
}

/* =====================================================================
   Audiobook planner
   ===================================================================== */
export function AudiobookPlanner(){
  const [words,setWords]=useState('60000');const [wpm,setWpm]=useState('155');const [lo,setLo]=useState('2000');const [hi,setHi]=useState('8000');
  const w=Number(words)||0;const hours=w/(Number(wpm)||155)/60;const fh=Math.ceil(hours*10)/10;
  const h=(x:number)=>`${Math.floor(x)} h ${Math.round((x%1)*60)} min`;
  return <main className="public-page-body"><Head title="Audiobook planner." lead="Estimate your audiobook's length from the word count, what narration might cost per finished hour, and the routes to making one."/>
  <div className="calculator"><section className="panel"><div className="form-grid"><Field label="Word count"><input type="number" min={0} value={words} onChange={e=>setWords(e.target.value)}/></Field><Field label="Narration speed (words a minute)" hint="Professional narration is usually about 150–160."><input type="number" min={80} value={wpm} onChange={e=>setWpm(e.target.value)}/></Field><Field label="Narrator rate, low (₹ per finished hour)" hint="Replace with real quotes."><input type="number" min={0} value={lo} onChange={e=>setLo(e.target.value)}/></Field><Field label="Narrator rate, high (₹ per finished hour)"><input type="number" min={0} value={hi} onChange={e=>setHi(e.target.value)}/></Field></div></section>
  <section className="panel calculator-result"><p className="eyebrow">AUDIOBOOK LENGTH</p><h2>{w?h(hours):'—'}</h2><p>about {fh} finished hours</p><hr/><p>Narration: {rupees(fh*(Number(lo)||0))} – {rupees(fh*(Number(hi)||0))}</p></section></div>
  <section className="panel ost-block"><h2>Ways to make an audiobook</h2><table className="ost-table"><thead><tr><th>Route</th><th>Good for</th><th>Watch out for</th></tr></thead><tbody>
    <tr><td>Professional narrator</td><td>Fiction, memoir, anything with voices and emotion</td><td>Cost per finished hour; agree who owns the recording</td></tr>
    <tr><td>Narrate it yourself</td><td>Memoir and non-fiction where your voice matters</td><td>A quiet room, a good microphone and editing time</td></tr>
    <tr><td>AI voice</td><td>Low-cost non-fiction and reference</td><td>Some platforms limit AI narration; check each platform's rules and disclose it</td></tr>
    <tr><td>Audio platform deal</td><td>Authors approached by audio apps</td><td>Read the rights clauses carefully; audio rights can be valuable</td></tr>
  </tbody></table></section>
  <Notes title="Notes"><ul><li>Narrator rates vary widely with experience and language. The rate fields are placeholders for your own quotes.</li><li>An audiobook needs its own ISBN if you distribute it widely.</li><li>Keep audio rights in your publishing contract unless you are paid for them. See the <a href="/tools/contract-checker">contract checker</a>.</li></ul></Notes>
  <Related skip="/tools/audiobook-planner"/></main>;
}

/* =====================================================================
   Translation and regional edition planner
   ===================================================================== */
const LANGS=['Hindi','Bengali','Marathi','Telugu','Tamil','Gujarati','Kannada','Malayalam','Odia','Punjabi','Urdu','Assamese'];
export function TranslationPlanner(){
  const [words,setWords]=useState('50000');const [rate,setRate]=useState('1.5');const [wpd,setWpd]=useState('2000');const [sel,setSel]=useState<string[]>(['Hindi']);
  const w=Number(words)||0,r=Number(rate)||0;const per=w*r;const days=Math.ceil(w/(Number(wpd)||2000));
  return <main className="public-page-body"><Head title="Translation and regional edition planner." lead="Plan a Hindi, Bengali, Marathi or other Indian-language edition of your book: cost, time and the steps to take."/>
  <section className="panel ost-block"><p className="eyebrow">LANGUAGES</p><div className="ost-chips">{LANGS.map(l=><button type="button" key={l} className={sel.includes(l)?'ost-chip on':'ost-chip'} onClick={()=>setSel(sel.includes(l)?sel.filter(x=>x!==l):[...sel,l])}>{l}</button>)}</div>
  <div className="form-grid"><Field label="Words in your book"><input type="number" min={0} value={words} onChange={e=>setWords(e.target.value)}/></Field><Field label="Translator rate (₹ per word)" hint="Replace with real quotes; rates vary by language and subject."><input type="number" step="0.1" min={0} value={rate} onChange={e=>setRate(e.target.value)}/></Field><Field label="Words translated per working day"><input type="number" min={100} value={wpd} onChange={e=>setWpd(e.target.value)}/></Field></div></section>
  <div className="calculator"><section className="panel calculator-result"><p className="eyebrow">TRANSLATION COST</p><h2>{rupees(per*sel.length)}</h2><p>{rupees(per)} per language × {sel.length}</p><hr/><p>About {days} working days of translation per language, plus editing.</p></section>
  <section className="panel"><p className="eyebrow">STEPS</p><ol className="ost-steps-plain"><li>Check you hold translation rights (you do if you self-published and kept them).</li><li>Find a translator who writes well in the target language, and ask for a sample chapter.</li><li>Sign a translation agreement: fee or royalty share, credit and ownership.</li><li>Have the translation edited by a second native speaker.</li><li>Type it in Unicode, not legacy fonts; convert old files with the <a href="/tools/font-converter">font converter</a>.</li><li>Get a new ISBN for each language edition.</li><li>Publish, and market to readers in that language.</li></ol></section></div>
  <Notes title="Notes"><ul><li>Translators are often credited on the cover and may receive a royalty share as well as, or instead of, a fee. Put it in writing; our <a href="/tools/collaboration-agreements">collaboration templates</a> help.</li><li>A translation is a new edition: it needs its own ISBN, cover text and metadata.</li></ul></Notes>
  <Cta title="Publish your regional edition free" body="We publish books in Indian languages with an ISBN, and you keep 100% of royalties after store charges." href="/free-publishing" label="Publish for free"/>
  <Related skip="/tools/translation-planner"/></main>;
}

/* =====================================================================
   Personalised publishing checklist
   ===================================================================== */
type Route='free'|'plus'|'expert';
const CL:{id:string,stage:string,task:string,routes:Route[],weeks:number,link?:string}[]=[
  {id:'finish',stage:'Write',task:'Finish the full draft',routes:['free','plus','expert'],weeks:12,link:'/tools/writing-planner'},
  {id:'selfedit',stage:'Write',task:'Self-edit and get feedback from two or three readers',routes:['free','plus','expert'],weeks:10,link:'/blog/editing-checklist-before-you-publish'},
  {id:'legal',stage:'Write',task:'Run the legal checklist (quotes, images, real people)',routes:['free','plus','expert'],weeks:9,link:'/tools/legal-checklist'},
  {id:'edit',stage:'Prepare',task:'Professional editing (included in Expert)',routes:['plus','expert'],weeks:8},
  {id:'size',stage:'Prepare',task:'Choose your trim size',routes:['free','plus'],weeks:7,link:'/tools/trim-size'},
  {id:'format',stage:'Prepare',task:'Format the interior in a Word template',routes:['free','plus'],weeks:6,link:'/tools/book-templates'},
  {id:'cover',stage:'Prepare',task:'Cover design (included in Expert)',routes:['free','plus','expert'],weeks:6,link:'/tools/cover-template'},
  {id:'copyright',stage:'Prepare',task:'Write the copyright page',routes:['free','plus'],weeks:5,link:'/tools/copyright-page'},
  {id:'meta',stage:'Prepare',task:'Write the blurb, bio and metadata',routes:['free','plus','expert'],weeks:5,link:'/tools/metadata-builder'},
  {id:'check',stage:'Submit',task:'Check your files',routes:['free','plus'],weeks:4,link:'/tools/manuscript-checker'},
  {id:'submit',stage:'Submit',task:'Submit your book',routes:['free','plus','expert'],weeks:4,link:'/free-publishing'},
  {id:'proof',stage:'Submit',task:'Approve the final proof',routes:['free','plus','expert'],weeks:3},
  {id:'reviews',stage:'Launch',task:'Send early copies to reviewers',routes:['free','plus','expert'],weeks:3,link:'/tools/review-requests'},
  {id:'launchplan',stage:'Launch',task:'Plan launch week',routes:['free','plus','expert'],weeks:2,link:'/tools/launch-plan'},
  {id:'copies',stage:'Launch',task:'Order author copies for events',routes:['free','plus','expert'],weeks:2,link:'/tools/author-copies'},
  {id:'launch',stage:'Launch',task:'Launch day: share the buy link',routes:['free','plus','expert'],weeks:0},
];
export function PersonalChecklist(){
  const [route,setRoute]=useLocal<Route>('osp-cl-route','free');const [date,setDate]=useLocal('osp-cl-date','');const [done,setDone]=useLocal<string[]>('osp-cl-done',[]);
  const items=CL.filter(c=>c.routes.includes(route));const n=items.filter(i=>done.includes(i.id)).length;
  const due=(w:number)=>{if(!date)return null;const d=new Date(date+'T00:00:00');d.setDate(d.getDate()-w*7);return d};
  const ics=()=>{const pad=(x:number)=>String(x).padStart(2,'0');const ds=(d:Date)=>`${d.getFullYear()}${pad(d.getMonth()+1)}${pad(d.getDate())}`;const ev=items.filter(i=>!done.includes(i.id)).map(i=>{const d=due(i.weeks)!;return `BEGIN:VEVENT\r\nUID:${i.id}-${ds(d)}@openshelfpress.com\r\nDTSTAMP:${ds(new Date())}T000000Z\r\nDTSTART;VALUE=DATE:${ds(d)}\r\nSUMMARY:${i.task}\r\nDESCRIPTION:Open Shelf Press publishing checklist${i.link?' - https://openshelfpress.com'+i.link:''}\r\nBEGIN:VALARM\r\nTRIGGER:-P1D\r\nACTION:DISPLAY\r\nDESCRIPTION:${i.task}\r\nEND:VALARM\r\nEND:VEVENT`}).join('\r\n');downloadBlob(`BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Open Shelf Press//Checklist//EN\r\n${ev}\r\nEND:VCALENDAR`,'publishing-checklist.ics','text/calendar')};
  return <main className="public-page-body"><Head title="Your personalised publishing checklist." lead="Pick your publishing route and launch date to get your own checklist with due dates. Tick items as you go and add reminders to your calendar."/>
  <section className="panel ost-block"><div className="form-grid"><Field label="My route"><select value={route} onChange={e=>setRoute(e.target.value as Route)}><option value="free">Free publishing (I prepare the files)</option><option value="plus">Self-Publish Plus (some help)</option><option value="expert">Expert package (done for me)</option></select></Field><Field label="Target launch date"><input type="date" value={date} onChange={e=>setDate(e.target.value)}/></Field></div>
  <p className="eyebrow">{n} OF {items.length} DONE</p><div className="ost-progress"><span style={{width:`${Math.round(n/items.length*100)}%`}}/></div>
  <div className="ost-actions"><button type="button" className="ost-btn" disabled={!date} onClick={ics}><Download size={16}/>Add reminders to my calendar (.ics)</button><PrintButton/><BackupButtons keys={['osp-cl-route','osp-cl-date','osp-cl-done']} name="publishing-checklist"/></div>{!date&&<p className="muted">Set a launch date to see due dates and download reminders.</p>}</section>
  {['Write','Prepare','Submit','Launch'].map(st=>{const list=items.filter(i=>i.stage===st);return list.length?<section className="panel ost-block" key={st}><h2>{st}</h2><ul className="ost-ticks">{list.map(i=>{const d=due(i.weeks);return <li key={i.id}><label className="ost-check"><input type="checkbox" checked={done.includes(i.id)} onChange={()=>setDone(done.includes(i.id)?done.filter(x=>x!==i.id):[...done,i.id])}/><span>{i.task}{i.link&&<> · <a href={i.link}>open</a></>}{d&&<span className="muted"> · by {d.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}</span>}</span></label></li>})}</ul></section>:null})}
  <Notes title="How the dates work"><p>Due dates count back from your launch date using typical times for each step. Printing usually takes 3 to 5 working days and delivery 7 to 9 days, so order event copies at least two weeks ahead. Your ticks are saved on this device.</p></Notes>
  <Cta title="Ready when you are" body="Start free publishing whenever your files are ready." href="/free-publishing" label="Publish for free"/>
  <Related skip="/tools/publishing-checklist"/></main>;
}
