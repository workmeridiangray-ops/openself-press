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

export function ToolsIndex(){
  const [q,setQ]=useState('');const list=q?TOOLS.filter(t=>(t.title+' '+t.blurb+' '+t.cat).toLowerCase().includes(q.toLowerCase())):TOOLS;
  return <main className="public-page-body ost-index">
    <div className="ost-index-head"><div><p className="eyebrow">FREE AUTHOR TOOLS</p><h1>Tools for writing, publishing and selling your book</h1><p className="lead">{TOOLS.length} free tools for Indian authors, teachers and readers. No sign-up, prices in rupees, and print sizes we actually print.</p></div>
      <div className="ost-stats"><div><strong>{TOOLS.length}</strong><span>Free tools</span></div><div><strong>₹0</strong><span>Cost to use</span></div><div><strong>{CATS.length}</strong><span>Categories</span></div></div></div>
    <label className="ost-index-search"><Search size={16}/><input placeholder="Search tools, e.g. ISBN, royalty, worksheet" value={q} onChange={e=>setQ(e.target.value)}/>{q&&<span>{list.length} found</span>}</label>
    {CATS.map(c=>{const items=list.filter(t=>t.cat===c);if(!items.length)return null;return <section key={c} id={slugOf(c)} className="ost-cat"><div className="ost-cat-head"><h2>{c}</h2><span>{items.length}</span></div><div className="ost-grid">{items.map(t=><a key={t.href} className="ost-card" href={t.href}><span className="ost-card-icon"><t.Icon size={18}/></span><h3>{t.title}</h3><p>{t.blurb}</p><span className="ost-card-go">Open<ArrowRight size={14}/></span></a>)}</div></section>})}
    <Cta title="Ready to publish?" body="Publishing with Open Shelf Press is free, including your ISBN, and you keep 100% of your royalties." href="/free-publishing" label="Publish for free"/>
  </main>;
}

export function MrpCalculator(){return <Shell href="/calculator"><Mrp/></Shell>}

export default function FreeTools({path}:{path:string}){
  const slug=path.replace(/^\/tools\/?/,'').replace(/\/$/,'');const C=ROUTES[slug];
  return C?<Shell href={'/tools/'+slug}><C/></Shell>:<Shell href="/tools"><ToolsIndex/></Shell>;
}
