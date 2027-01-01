'use client';
import {GUIDES} from './guides';
import React,{useEffect,useState} from 'react';
import {ArrowRight,Copy,Check,Printer,Calculator,BookOpen,Barcode,FileText,Compass,Download,Scale,Ruler,Box,Search,Target,Gift,PencilRuler,Truck,LayoutTemplate,PenLine,UserRound,Lightbulb,Baby,CalendarDays,Megaphone,Quote,FileCheck,ImageIcon,BookMarked,Fingerprint,Landmark,CalendarRange,Trophy,ClipboardList,School,Ruler as RulerIcon,Sparkles,Glasses,Coins,Store,QrCode,Mail,GraduationCap,ScrollText,Briefcase,Clock,Languages,ShieldCheck,Type,Award,Headphones,Bookmark,Globe,Tags,Handshake,Bot,ListChecks,Newspaper,FileSearch,Building2,Tablet,Accessibility,Feather,Images,TrendingUp,FileWarning,BadgeCheck,Copyright,BookType,FileCheck2,Scale as ScaleIcon} from 'lucide-react';
import {printCost} from '../../lib/printing-contract';

export const inr=(paise:number)=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2}).format(paise/100);
export const rupees=(r:number)=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2}).format(r);
export const num=(n:number)=>n.toLocaleString('en-IN');

export type Size='A5'|'6x9'|'B5'|'B6'|'A4';
export const SIZES:{id:Size,label:string,mm:string,w:number,h:number,wordsPerPage:number,use:string}[]=[
  {id:'B6',label:'B6 (pocket)',mm:'125 × 176 mm',w:125,h:176,wordsPerPage:220,use:'Poetry, short fiction, pocket books'},
  {id:'A5',label:'A5',mm:'148 × 210 mm',w:148,h:210,wordsPerPage:300,use:'Novels, memoirs, most fiction in India'},
  {id:'6x9',label:'6 × 9 in',mm:'152 × 229 mm',w:152.4,h:228.6,wordsPerPage:340,use:'Non-fiction, business and self-help'},
  {id:'B5',label:'B5',mm:'176 × 250 mm',w:176,h:250,wordsPerPage:400,use:'Textbooks, workbooks, guides'},
  {id:'A4',label:'A4',mm:'210 × 297 mm',w:210,h:297,wordsPerPage:600,use:'Workbooks, manuals, large-format books'},
];
export const FONT_FACTOR:Record<string,number>={'10':1.15,'11':1,'12':0.85};
export const FRONT_BACK_PAGES=8;
export const MM_PER_PAGE=0.05; // approximate for 70 GSM book paper
export function pagesFor(words:number,size:Size,font='11'){const s=SIZES.find(x=>x.id===size)!;let p=Math.max(24,Math.ceil(words/(s.wordsPerPage*FONT_FACTOR[font]))+FRONT_BACK_PAGES);if(p%2)p++;return p}
/** Estimated per-copy print cost in paise for a black-and-white paperback, from the site's own print rates. */
export function estimatePrint(size:Size,pages:number,copies=1){
  try{return printCost({size,paper:'Standard book paper',gsm:70,blackPages:pages%2?pages+1:pages,colourPages:0,lamination:'Matte',unitWeightGrams:1,approved:true},copies).unitPaise}catch{return null}
}
export function downloadBlob(data:BlobPart,name:string,type:string){const url=URL.createObjectURL(new Blob([data],{type}));const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500)}
/** Download or restore what a tool saved in this browser, so it survives clearing data or moving device. */
export function BackupButtons({keys,name}:{keys:string[],name:string}){
  const save=()=>{const o:Record<string,unknown>={};for(const k of keys){try{const v=window.localStorage.getItem(k);if(v!=null)o[k]=JSON.parse(v)}catch{}}downloadBlob(JSON.stringify({tool:name,saved:new Date().toISOString(),data:o},null,1),`${name}-backup.json`,'application/json')};
  const load=(f?:File)=>{if(!f)return;f.text().then(t=>{try{const j=JSON.parse(t);const d=j.data||{};let n=0;for(const k of keys)if(k in d){window.localStorage.setItem(k,JSON.stringify(d[k]));n++}if(!n){alert('This backup is for a different tool.');return}window.location.reload()}catch{alert('This file is not a valid backup.')}})};
  return <span className="ost-backup"><button type="button" className="ost-btn" onClick={save}>Download backup</button><label className="ost-btn">Restore backup<input type="file" accept="application/json,.json" hidden onChange={e=>load(e.target.files?.[0])}/></label></span>;
}

export function useLocal<T>(key:string,initial:T):[T,(v:T)=>void]{
  const [v,setV]=useState<T>(initial);
  useEffect(()=>{try{const s=window.localStorage.getItem(key);if(s)setV(JSON.parse(s))}catch{}},[key]);
  return [v,(n:T)=>{setV(n);try{window.localStorage.setItem(key,JSON.stringify(n))}catch{}}];
}
export const pick=<T,>(a:T[])=>a[Math.floor(Math.random()*a.length)];

export function Field({label,children,hint}:{label:string,children:React.ReactNode,hint?:React.ReactNode}){return <label>{label}{children}{hint&&<small className="muted ost-hint">{hint}</small>}</label>}
export function CopyButton({text,label='Copy text'}:{text:string,label?:string}){const [done,setDone]=useState(false);return <button type="button" className="ost-btn" onClick={async()=>{try{await navigator.clipboard.writeText(text);setDone(true);setTimeout(()=>setDone(false),2000)}catch{}}}>{done?<><Check size={16}/>Copied</>:<><Copy size={16}/>{label}</>}</button>}
export function PrintButton({label='Print or save as PDF'}:{label?:string}){return <button type="button" className="ost-btn" onClick={()=>window.print()}><Printer size={16}/>{label}</button>}
export function Cta({title,body,href,label}:{title:string,body:string,href:string,label:string}){return <section className="ost-cta ost-noprint"><div><h2>{title}</h2><p>{body}</p></div><a className="primary" href={href}>{label}<ArrowRight size={16}/></a></section>}
export const ToolCtx=React.createContext<Tool|undefined>(undefined);
export function Head({eyebrow='FREE TOOL',title,lead}:{eyebrow?:string,title:string,lead:string}){const t=React.useContext(ToolCtx);const Icon=t?.Icon;return <div className="ost-head ost-noprint">{Icon&&<span className="ost-head-icon"><Icon size={20}/></span>}<div><p className="eyebrow">{eyebrow}</p><h1>{title.replace(/\.$/,'')}</h1><p className="lead">{lead}</p></div></div>}
export function Notes({title,children}:{title:string,children:React.ReactNode}){return <section className="ost-notes ost-noprint"><h2>{title}</h2>{children}</section>}

export type Tool={href:string,title:string,blurb:string,Icon:any,cat:string};
export const CATS=['Plan and write','Decide how to publish','Prepare your book','Convert and check files','Legal and rights','Price and earn','Market your book','For readers','Teachers and schools','Academic and business authors'];
export const TOOLS:Tool[]=[
  // Plan and write
  {cat:'Plan and write',href:'/tools/words-to-pages',title:'Words to pages & print cost',blurb:'Turn your word count into pages, spine width and a print cost in rupees.',Icon:BookOpen},
  {cat:'Plan and write',href:'/tools/book-templates',title:'Free Word book templates',blurb:'Word templates already set to your trim size, margins and chapter styles.',Icon:Download},
  {cat:'Plan and write',href:'/tools/writing-planner',title:'Writing goal & deadline planner',blurb:'Set a word target and a date; get words a day and a progress tracker.',Icon:Target},
  {cat:'Plan and write',href:'/tools/book-length',title:'How long should my book be?',blurb:'Typical word counts and page ranges for each genre.',Icon:RulerIcon},
  {cat:'Plan and write',href:'/tools/title-generator',title:'Book title generator',blurb:'Title ideas for your genre and themes.',Icon:Lightbulb},
  {cat:'Plan and write',href:'/tools/writing-prompts',title:'Writing & memoir prompts',blurb:'Fresh prompts for fiction, memoir and poetry.',Icon:Sparkles},
  {cat:'Plan and write',href:'/tools/picture-book-planner',title:"Kids' picture book planner",blurb:'Plan a 24 or 32-page picture book spread by spread.',Icon:Baby},
  {cat:'Plan and write',href:'/tools/readability',title:'Readability checker',blurb:'Reading level, long sentences and passive voice in your text.',Icon:Glasses},
  // Decide
  {cat:'Decide how to publish',href:'/tools/publishing-route-quiz',title:'Which publishing route fits me?',blurb:'Five questions to match you with free, self-guided or expert publishing.',Icon:Compass},
  {cat:'Decide how to publish',href:'/tools/publisher-comparison',title:'Publisher cost comparison',blurb:'Open Shelf vs Pothi vs KDP vs Notion Press: upfront cost and royalty per copy.',Icon:Scale},
  {cat:'Decide how to publish',href:'/tools/publishing-timeline',title:'Publishing timeline planner',blurb:'Work back from your launch date to a week-by-week plan.',Icon:CalendarDays},
  {cat:'Decide how to publish',href:'/tools/where-to-sell',title:'Where can I sell my book?',blurb:'Every store we distribute to, with formats and regions.',Icon:Store},
  {cat:'Decide how to publish',href:'/tools/is-this-publisher-legit',title:'Is this publisher legit?',blurb:'Ten questions to spot vanity-press warning signs.',Icon:BadgeCheck},
  {cat:'Decide how to publish',href:'/tools/publisher-directory',title:'Self-publishing companies in India',blurb:'How the main Indian and global options work, and what to check.',Icon:Building2},
  {cat:'Decide how to publish',href:'/tools/ebook-platforms',title:'Ebook platform comparison',blurb:'KDP, Google Play, Apple, Kobo and Draft2Digital, with the India changes.',Icon:Tablet},
  {cat:'Decide how to publish',href:'/tools/publishing-checklist',title:'Personalised publishing checklist',blurb:'Your route and launch date turned into a dated checklist with reminders.',Icon:ListChecks},
  // Prepare
  {cat:'Prepare your book',href:'/tools/trim-size',title:'Trim size picker',blurb:'Answer four questions and get the best book size for you.',Icon:Ruler},
  {cat:'Prepare your book',href:'/tools/cover-template',title:'Spine width & cover template',blurb:'Download a full-wrap cover template sized to your book.',Icon:LayoutTemplate},
  {cat:'Prepare your book',href:'/tools/book-mockup',title:'3D book mockup maker',blurb:'Upload your cover and download a 3D mockup to share.',Icon:Box},
  {cat:'Prepare your book',href:'/tools/isbn',title:'ISBN checker, converter & barcode',blurb:'Check an ISBN, convert 10↔13, make a barcode, and get a free ISBN in India.',Icon:Barcode},
  {cat:'Prepare your book',href:'/tools/copyright-page',title:'Copyright page generator',blurb:'Fill in a few details and copy a ready copyright page.',Icon:FileText},
  {cat:'Prepare your book',href:'/tools/manuscript-checker',title:'Manuscript readiness checker',blurb:'Upload your .docx and get a fix list before you submit.',Icon:FileCheck},
  {cat:'Prepare your book',href:'/tools/image-dpi',title:'Image DPI checker',blurb:'Will your cover or photo print sharply at its size?',Icon:ImageIcon},
  // Convert and check files
  {cat:'Convert and check files',href:'/tools/word-to-epub',title:'Word to EPUB converter',blurb:'Turn a .docx into an EPUB 3 ebook in your browser, with contents and accessibility details.',Icon:BookType},
  {cat:'Convert and check files',href:'/tools/pdf-checker',title:'Print-ready PDF checker',blurb:'Page size, bleed, fonts, image resolution and blank pages, checked like a printer does.',Icon:FileSearch},
  {cat:'Convert and check files',href:'/tools/epub-checker',title:'EPUB checker',blurb:'Metadata, cover, contents, accessibility fields and broken links in an EPUB.',Icon:FileCheck2},
  {cat:'Convert and check files',href:'/tools/font-converter',title:'Kruti Dev to Unicode converter',blurb:'Convert Kruti Dev, Bijoy, Bamini and Preeti text to Unicode and back.',Icon:Languages},
  {cat:'Convert and check files',href:'/tools/typography-cleaner',title:'Typography cleaner',blurb:'Fix quotes, dashes, ellipses, double spaces and rupee signs in one go.',Icon:Type},
  {cat:'Convert and check files',href:'/tools/cover-resizer',title:'Cover resizer for stores & social',blurb:'One cover, resized for Kindle, Google Play, Instagram, WhatsApp and your website.',Icon:Images},
  // Legal and rights
  {cat:'Legal and rights',href:'/tools/legal-checklist',title:'Legal checklist before publishing',blurb:'Quotes, lyrics, images, real people, legal deposit and AI disclosure, checked off.',Icon:ShieldCheck},
  {cat:'Legal and rights',href:'/tools/contract-checker',title:'Publishing contract red-flag checker',blurb:'Paste a contract to highlight rights grabs, fees, options and exit terms.',Icon:FileWarning},
  {cat:'Legal and rights',href:'/tools/permission-letter',title:'Permission request letter',blurb:'Ask to use lyrics, quotes, photos or artwork in your book.',Icon:Mail},
  {cat:'Legal and rights',href:'/tools/ai-disclosure',title:'AI use disclosure helper',blurb:'AI-generated or AI-assisted? What to declare when you publish.',Icon:Bot},
  {cat:'Legal and rights',href:'/tools/copyright-registration',title:'Copyright registration in India',blurb:'Step by step through copyright registration for a book, now on ipindia.gov.in.',Icon:Copyright},
  {cat:'Legal and rights',href:'/tools/collaboration-agreements',title:'Collaboration agreements & royalty splits',blurb:'Co-author, illustrator, ghostwriter and translator templates with a split calculator.',Icon:Handshake},
  {cat:'Legal and rights',href:'/tools/ebook-accessibility',title:'Ebook accessibility checklist',blurb:'Headings, alt text, reading order and accessibility metadata.',Icon:Accessibility},
  // Earn
  {cat:'Price and earn',href:'/calculator',title:'Book price & royalty calculator',blurb:'Set your MRP and see the store charge, printing cost and what you keep.',Icon:Calculator},
  {cat:'Price and earn',href:'/tools/author-copies',title:'Author copies & bulk print estimate',blurb:'Print cost for 1 to 500 copies, plus delivery to your PIN code.',Icon:Truck},
  {cat:'Price and earn',href:'/tools/break-even',title:'Break-even calculator',blurb:'How many copies to earn back what you spend on publishing.',Icon:Coins},
  {cat:'Price and earn',href:'/tools/royalty-tax',title:'TDS on royalty explained',blurb:'How tax is deducted from royalties in India, with a worked example.',Icon:Landmark},
  {cat:'Price and earn',href:'/tools/pod-vs-offset',title:'Print on demand vs offset',blurb:'When a bulk offset print run beats printing on demand.',Icon:Box},
  {cat:'Price and earn',href:'/tools/price-converter',title:'International price converter',blurb:'Your ₹ price in dollars, pounds and euros, with tidy endings.',Icon:Globe},
  {cat:'Price and earn',href:'/tools/sales-tracker',title:'Royalty & sales tracker',blurb:'Log sales by store and month; see totals and your best channels.',Icon:TrendingUp},
  // Market
  {cat:'Market your book',href:'/tools/blurb-builder',title:'Book blurb builder',blurb:'Build a back-cover blurb and store description step by step.',Icon:PenLine},
  {cat:'Market your book',href:'/tools/author-bio',title:'Author bio generator',blurb:'Short, medium and long author bios from a few details.',Icon:UserRound},
  {cat:'Market your book',href:'/tools/launch-plan',title:'Book launch & 30-day plan',blurb:'A day-by-day launch plan for your budget and channels.',Icon:Megaphone},
  {cat:'Market your book',href:'/tools/quote-card',title:'Book quote card maker',blurb:'Turn a line from your book into an Instagram image.',Icon:Quote},
  {cat:'Market your book',href:'/tools/qr-code',title:'Book QR code generator',blurb:'A QR code for your book page, for posters and back covers.',Icon:QrCode},
  {cat:'Market your book',href:'/tools/review-requests',title:'Review request templates',blurb:'Messages to ask readers, bloggers and creators for reviews.',Icon:Mail},
  {cat:'Market your book',href:'/tools/book-fairs',title:'India book fair calendar 2027',blurb:'Book fairs and literature festivals worth planning a launch around.',Icon:CalendarRange},
  {cat:'Market your book',href:'/tools/metadata-builder',title:'Book metadata builder',blurb:'Title, categories, keywords and description, exported for stores.',Icon:Tags},
  {cat:'Market your book',href:'/tools/sell-sheet',title:'Sell sheet & media kit',blurb:'A printable one-pager for bookshops, libraries and press.',Icon:FileText},
  {cat:'Market your book',href:'/tools/press-release',title:'Press release generator',blurb:'A book launch press release in the standard format.',Icon:Newspaper},
  {cat:'Market your book',href:'/tools/bookmarks-posters',title:'Bookmarks & posters',blurb:'Printable bookmarks and A4/A3 posters with your cover and a QR code.',Icon:Bookmark},
  {cat:'Market your book',href:'/tools/literary-awards',title:'Literary awards & contests',blurb:'Prizes and writing contests open to Indian writers.',Icon:Award},
  {cat:'Market your book',href:'/tools/audiobook-planner',title:'Audiobook planner',blurb:'Audio length, narration cost and the routes to an audiobook.',Icon:Headphones},
  {cat:'Market your book',href:'/tools/translation-planner',title:'Translation & regional edition planner',blurb:'Cost, time and steps for Hindi, Bengali, Marathi and other editions.',Icon:Languages},
  {cat:'Plan and write',href:'/tools/pen-name',title:'Pen name guide & generator',blurb:'Whether to use a pen name, how it works, and name ideas.',Icon:Feather},
  // Readers
  {cat:'For readers',href:'/tools/book-gift-finder',title:'Book gift finder',blurb:'Three questions and we suggest books from our shelf.',Icon:Gift},
  {cat:'For readers',href:'/tools/isbn-lookup',title:'ISBN book lookup',blurb:'Find a book’s title, author and cover from its ISBN.',Icon:Search},
  {cat:'For readers',href:'/tools/reading-challenge',title:'Reading challenge tracker 2027',blurb:'Set a yearly goal and log every book you finish.',Icon:Trophy},
  {cat:'For readers',href:'/tools/reading-time',title:'Reading time calculator',blurb:'How long a book takes to read, or to listen to.',Icon:Clock},
  // Teachers
  {cat:'Teachers and schools',href:'/tools/worksheet-maker',title:'Worksheet maker (Koko Nest)',blurb:'Printable maths, tables, tracing and fill-in worksheets with answer keys.',Icon:PencilRuler},
  {cat:'Teachers and schools',href:'/tools/question-paper',title:'Question paper builder',blurb:'Sections, marks and a print-ready paper with totals worked out.',Icon:ClipboardList},
  {cat:'Teachers and schools',href:'/tools/lesson-plan',title:'Lesson plan builder',blurb:'A printable lesson plan in the 5E format.',Icon:BookMarked},
  {cat:'Teachers and schools',href:'/tools/school-book-planner',title:'School book planner',blurb:'Plan chapters, pages and cost for a school or coaching book.',Icon:School},
  // Academic & business
  {cat:'Academic and business authors',href:'/tools/citation-generator',title:'Citation generator',blurb:'APA, MLA and Chicago citations, with DOI lookup.',Icon:Quote},
  {cat:'Academic and business authors',href:'/tools/isbn-issn-doi',title:'ISBN, ISSN or DOI?',blurb:'Find out which identifier you need and how to get it in India.',Icon:Fingerprint},
  {cat:'Academic and business authors',href:'/tools/academic-proposal',title:'Academic book proposal builder',blurb:'Build a proposal for an academic or professional book.',Icon:GraduationCap},
  {cat:'Academic and business authors',href:'/tools/thesis-to-book',title:'Thesis to book checklist',blurb:'What to cut and change to turn a thesis into a book.',Icon:ScrollText},
  {cat:'Academic and business authors',href:'/tools/business-book-planner',title:'Business book planner',blurb:'Plan a book that wins clients, talks and authority.',Icon:Briefcase},
];
export function Related({skip}:{skip:string}){const me=TOOLS.find(t=>t.href===skip);const same=TOOLS.filter(t=>t.href!==skip&&t.cat===me?.cat);const rest=TOOLS.filter(t=>t.href!==skip&&t.cat!==me?.cat);const list=[...same,...rest].slice(0,3);const guides=GUIDES[skip]||[];return <>{guides.length>0&&<section className="ost-related ost-guides ost-noprint"><p className="eyebrow">GUIDES FOR THIS TOOL</p><ul className="ost-guide-list">{guides.map(([slug,title])=><li key={slug}><a href={`/blog/${slug}`}>{title}<ArrowRight size={14}/></a></li>)}</ul></section>}<section className="ost-related ost-noprint"><p className="eyebrow">MORE FREE TOOLS</p><div className="ost-grid">{list.map(t=><a key={t.href} className="ost-card" href={t.href}><t.Icon size={22}/><h3>{t.title}</h3><p>{t.blurb}</p></a>)}</div><a className="text-link" href="/tools">See all {TOOLS.length} free tools<ArrowRight size={15}/></a></section></>}
