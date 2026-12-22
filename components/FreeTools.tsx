'use client';
import React,{useState} from 'react';
import {ArrowRight,ChevronRight,LayoutGrid,Search,Sparkles} from 'lucide-react';
import {TOOLS,CATS,Cta,ToolCtx} from './tools/shared';
import {WordsToPages,MrpCalculator as Mrp,RouteQuiz,IsbnTools,CopyrightPage,BookTemplates} from './tools/core';
import {WritingPlanner,BookLength,TitleGenerator,WritingPrompts,PictureBookPlanner,Readability} from './tools/write';
import {TrimSize,CoverTemplate,BookMockup,ManuscriptChecker,ImageDpi} from './tools/produce';
import {PublisherComparison,PublishingTimeline,WhereToSell,AuthorCopies,BreakEven,RoyaltyTax} from './tools/decide';
import {BlurbBuilder,AuthorBio,LaunchPlan,QuoteCard,QrCode,ReviewRequests,BookFairs} from './tools/market';
import {GiftFinder,IsbnLookup,ReadingChallenge,ReadingTime} from './tools/readers';
import {WordToEpub,EpubChecker,PdfChecker,FontConverter,TypographyCleaner,CoverResizer} from './tools/convert';
import {LegalChecklist,ContractChecker,VanityChecker,PermissionLetter,AiDisclosure,CopyrightRegistration,CollabAgreements,AccessibilityChecklist} from './tools/legal';
import {PublisherDirectory,EbookPlatforms,PodVsOffset,PenName,MetadataBuilder,PriceConverter,SellSheet,PressRelease,Bookmarks,SalesTracker,LiteraryAwards,AudiobookPlanner,TranslationPlanner,PersonalChecklist} from './tools/extra';
import {WorksheetMaker,QuestionPaper,LessonPlan,SchoolBookPlanner,CitationGenerator,IsbnIssnDoi,AcademicProposal,ThesisToBook,BusinessBookPlanner} from './tools/branches';

const ROUTES:Record<string,()=>React.ReactElement>={
  'word-to-epub':WordToEpub,'epub-checker':EpubChecker,'pdf-checker':PdfChecker,'font-converter':FontConverter,'typography-cleaner':TypographyCleaner,'cover-resizer':CoverResizer,
  'legal-checklist':LegalChecklist,'contract-checker':ContractChecker,'is-this-publisher-legit':VanityChecker,'permission-letter':PermissionLetter,'ai-disclosure':AiDisclosure,'copyright-registration':CopyrightRegistration,'collaboration-agreements':CollabAgreements,'ebook-accessibility':AccessibilityChecklist,
  'publisher-directory':PublisherDirectory,'ebook-platforms':EbookPlatforms,'pod-vs-offset':PodVsOffset,'pen-name':PenName,'metadata-builder':MetadataBuilder,'price-converter':PriceConverter,'sell-sheet':SellSheet,'press-release':PressRelease,'bookmarks-posters':Bookmarks,'sales-tracker':SalesTracker,'literary-awards':LiteraryAwards,'audiobook-planner':AudiobookPlanner,'translation-planner':TranslationPlanner,'publishing-checklist':PersonalChecklist,
  'words-to-pages':WordsToPages,'publishing-route-quiz':RouteQuiz,'isbn':IsbnTools,'copyright-page':CopyrightPage,'book-templates':BookTemplates,
  'writing-planner':WritingPlanner,'book-length':BookLength,'title-generator':TitleGenerator,'writing-prompts':WritingPrompts,'picture-book-planner':PictureBookPlanner,'readability':Readability,
  'trim-size':TrimSize,'cover-template':CoverTemplate,'book-mockup':BookMockup,'manuscript-checker':ManuscriptChecker,'image-dpi':ImageDpi,
  'publisher-comparison':PublisherComparison,'publishing-timeline':PublishingTimeline,'where-to-sell':WhereToSell,'author-copies':AuthorCopies,'break-even':BreakEven,'royalty-tax':RoyaltyTax,
  'blurb-builder':BlurbBuilder,'author-bio':AuthorBio,'launch-plan':LaunchPlan,'quote-card':QuoteCard,'qr-code':QrCode,'review-requests':ReviewRequests,'book-fairs':BookFairs,
  'book-gift-finder':GiftFinder,'isbn-lookup':IsbnLookup,'reading-challenge':ReadingChallenge,'reading-time':ReadingTime,
  'worksheet-maker':WorksheetMaker,'question-paper':QuestionPaper,'lesson-plan':LessonPlan,'school-book-planner':SchoolBookPlanner,
  'citation-generator':CitationGenerator,'isbn-issn-doi':IsbnIssnDoi,'academic-proposal':AcademicProposal,'thesis-to-book':ThesisToBook,'business-book-planner':BusinessBookPlanner,
};
export const TOOL_SLUGS=Object.keys(ROUTES);
const slugOf=(c:string)=>c.toLowerCase().replace(/[^a-z]+/g,'-');

/* ---------------- app shell: sidebar + top bar */
function Shell({href,children}:{href:string,children:React.ReactNode}){
  const tool=TOOLS.find(t=>t.href===href);const [q,setQ]=useState('');
  const list=q?TOOLS.filter(t=>(t.title+' '+t.blurb).toLowerCase().includes(q.toLowerCase())):TOOLS;
  return <ToolCtx.Provider value={tool}><div className="ost-app">
    <aside className="ost-side ost-noprint">
      <a className={'ost-side-home'+(href==='/tools'?' on':'')} href="/tools"><LayoutGrid size={15}/><span>All free tools</span><em>{TOOLS.length}</em></a>
      <label className="ost-side-search"><Search size={14}/><input placeholder="Search tools" value={q} onChange={e=>setQ(e.target.value)}/></label>
      <div className="ost-side-scroll">{CATS.map(c=>{const items=list.filter(t=>t.cat===c);if(!items.length)return null;return <div key={c} className="ost-side-group"><p>{c}</p>{items.map(t=><a key={t.href} href={t.href} className={t.href===href?'on':''}><t.Icon size={15}/><span>{t.title}</span></a>)}</div>})}{list.length===0&&<p className="ost-side-empty">No tools match “{q}”.</p>}</div>
      <a className="ost-side-cta" href="/free-publishing"><Sparkles size={15}/><span><strong>Publish for free</strong>Free ISBN · 100% royalty</span></a>
    </aside>
    <div className="ost-main">
      <div className="ost-topbar ost-noprint">
        <nav className="ost-crumbs" aria-label="Breadcrumb"><a href="/tools">Free tools</a>{tool&&<><ChevronRight size={14}/><a href={'/tools#'+slugOf(tool.cat)}>{tool.cat}</a><ChevronRight size={14}/><span>{tool.title}</span></>}</nav>
        <select className="ost-jumpto" value={href} onChange={e=>{window.location.href=e.target.value}} aria-label="Jump to a tool"><option value="/tools">All free tools</option>{CATS.map(c=><optgroup key={c} label={c}>{TOOLS.filter(t=>t.cat===c).map(t=><option key={t.href} value={t.href}>{t.title}</option>)}</optgroup>)}</select>
        <span className="ost-pill">Free · No sign-up</span>
      </div>
      <div className="ost-surface">{children}</div>
    </div>
  </div></ToolCtx.Provider>;
}

const LIB_META:Record<string,[string,string,string,string]>={
  'Plan and write':['Writing studio','Create your manuscript','Find the right words, plan your chapters, and get a manuscript ready to share.','Write & plan'],
  'Decide how to publish':['Publishing desk','Find your publishing route','Understand your options, compare costs, and plan your path to publication.','Publishing'],
  'Prepare your book':['Production studio','Make it print-ready','Get your book files, cover, ISBN and technical specifications ready.','Book production'],
  'Convert and check files':['File room','Convert and check your files','Turn Word into EPUB, fix fonts and typography, and check PDFs and EPUBs before you submit.','Convert & check'],
  'Legal and rights':['Rights desk','Publish with confidence','Contracts, permissions, copyright and agreements, explained for Indian authors.','Legal & rights'],
  'Price and earn':['Business desk','Price your book','Understand your printing costs, sales price, and earnings before you publish.','Price & earn'],
  'Market your book':['Launch studio','Reach your readers','Build your author profile and plan a book launch that people can discover.','Book marketing'],
  'For readers':['Reading room','A better reading life','Discover books, track your reading and choose books for someone else.','Readers'],
  'Teachers and schools':['Classroom','Create learning materials','Build worksheets, lesson plans and classroom resources that are ready to print.','Education'],
  'Academic and business authors':['Research desk','Publish your expertise','Prepare citations, proposals and books based on your research or experience.','Academic & business'],
};
const LIB_KEY='osp-resource-library-v3-saved';
export function ToolsIndex(){
  const [q,setQ]=useState('');const [sel,setSel]=useState(-1);const [savedOnly,setSavedOnly]=useState(false);const [saved,setSaved]=useState<string[]>([]);
  const searchRef=React.useRef<HTMLInputElement>(null);
  React.useEffect(()=>{try{const v=JSON.parse(localStorage.getItem(LIB_KEY)||'[]');if(Array.isArray(v))setSaved(v.filter((x:string)=>TOOLS.some(t=>t.href===x)))}catch{}
    const k=(e:KeyboardEvent)=>{const a=document.activeElement?.tagName;if(e.key==='/'&&a!=='INPUT'&&a!=='TEXTAREA'&&a!=='SELECT'){e.preventDefault();searchRef.current?.focus()}};document.addEventListener('keydown',k);return()=>document.removeEventListener('keydown',k)},[]);
  const toggle=(h:string)=>{const n=saved.includes(h)?saved.filter(x=>x!==h):[...saved,h];setSaved(n);try{localStorage.setItem(LIB_KEY,JSON.stringify(n))}catch{}};
  const words=q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const groups=CATS.map((c,i)=>({c,i,items:TOOLS.filter(t=>t.cat===c&&(sel===-1||sel===i)&&(!savedOnly||saved.includes(t.href))&&words.every(w=>(c+' '+(LIB_META[c]?.[3]||'')+' '+t.title+' '+t.blurb).toLowerCase().includes(w)))})).filter(g=>g.items.length);
  const count=groups.reduce((n,g)=>n+g.items.length,0);const filtered=!!q||sel!==-1||savedOnly;
  const clear=()=>{setQ('');setSel(-1);setSavedOnly(false)};
  const quick=(v:string)=>{setQ(v);setSel(-1);setSavedOnly(false);document.getElementById('collections')?.scrollIntoView({block:'start'})};
  return <main className="osp-lib">
    <section className="lib-intro"><div><nav className="lib-crumb" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><b>Publishing resources</b></nav><h1>The publishing<br/><em>resource library.</em></h1><p>Every practical tool you need to take a book from idea to publication, plus resources for readers, educators and researchers.</p></div>
      <div className="lib-intro-right"><div className="lib-metrics"><strong>{TOOLS.length}</strong><div><b>Tools. Zero access cost.</b>{CATS.length} collections · No sign-up required</div></div>
        <label className="lib-search"><span className="lib-glass" aria-hidden="true"/><input ref={searchRef} type="search" aria-label="Search the resource library" placeholder="What would you like to do?" autoComplete="off" value={q} onChange={e=>{setQ(e.target.value);setSel(-1)}}/><span className="lib-key" aria-hidden="true">/</span></label>
        <div className="lib-searchhelp">Try: {[['ISBN','ISBN'],['royalty','Royalty'],['cover','Cover design'],['epub','EPUB'],['contract','Contracts'],['worksheet','Worksheets']].map(([v,l])=><button key={v} type="button" onClick={()=>quick(v)}>{l}</button>)}</div></div></section>
    <section id="collections" aria-label="Publishing resource collections">
      <div className="lib-index-top"><h2>{savedOnly?'Your saved tools':sel===-1?'Explore the collections':LIB_META[CATS[sel]][0]}</h2><button type="button" className="lib-saved" aria-pressed={savedOnly} onClick={()=>{setSavedOnly(!savedOnly);setSel(-1);setQ('')}}><span aria-hidden="true">{savedOnly?'★':'☆'}</span> Saved tools <b>{saved.length}</b></button></div>
      <nav className="lib-filters" aria-label="Filter collections">{[['All collections',TOOLS.length,-1] as const,...CATS.map((c,i)=>[LIB_META[c][3],TOOLS.filter(t=>t.cat===c).length,i] as const)].map(([n,k,i])=><button key={i} type="button" className={'lib-filter'+(sel===i&&!savedOnly?' on':'')} aria-pressed={sel===i&&!savedOnly} onClick={()=>{setSel(i);setSavedOnly(false)}}>{n} <span>{k}</span></button>)}</nav>
      <div className="lib-results"><span aria-live="polite">{count} {count===1?'tool':'tools'} across {groups.length} {groups.length===1?'collection':'collections'}</span>{filtered&&<button type="button" onClick={clear}>Clear filters</button>}</div>
      <div className="lib-collections">{groups.map(({c,i,items})=>{const m=LIB_META[c];return <article key={c} id={slugOf(c)} className="lib-collection" data-category={i}>
        <div className="lib-col-head"><div><div className="lib-label">{m[0]}</div><h3>{m[1]}</h3><p>{m[2]}</p></div><div className="lib-count">{items.length} {items.length===1?'tool':'tools'}</div></div>
        <div className="lib-list">{items.map(t=>{const on=saved.includes(t.href);return <div key={t.href} className="lib-row"><a className="lib-link" href={t.href}><div><h4>{t.title}</h4><p>{t.blurb}</p></div><span className="lib-arrow" aria-hidden="true">↗</span></a><button type="button" className="lib-bookmark" aria-pressed={on} aria-label={(on?'Remove saved tool: ':'Save tool: ')+t.title} title={on?'Remove saved tool':'Save for later'} onClick={()=>toggle(t.href)}>{on?'★':'☆'}</button></div>})}</div></article>})}
        {!count&&<div className="lib-empty"><h3>{savedOnly?'Your shortlist starts here.':'No matching tools'}</h3><p>{savedOnly?'Save tools using the star next to each resource.':'Try a different phrase or browse all collections.'}</p><button type="button" onClick={clear}>Explore all tools</button></div>}</div>
    </section>
    <section className="lib-banner"><div><h2>Turn your manuscript into a book.</h2><p>Publishing with Open Shelf Press is free, including your ISBN, and you keep everything after store charges.</p></div><a className="lib-button" href="/free-publishing">Publish for free ↗</a></section>
  </main>;
}

export function MrpCalculator(){return <Shell href="/calculator"><Mrp/></Shell>}

export default function FreeTools({path}:{path:string}){
  const slug=path.replace(/^\/tools\/?/,'').replace(/\/$/,'');const C=ROUTES[slug];
  return C?<Shell href={'/tools/'+slug}><C/></Shell>:<ToolsIndex/>;
}
