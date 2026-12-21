'use client';
import React from 'react';
import {ArrowRight} from 'lucide-react';
import {TOOLS,CATS,Cta} from './tools/shared';
import {WordsToPages,MrpCalculator,RouteQuiz,IsbnTools,CopyrightPage,BookTemplates} from './tools/core';
import {WritingPlanner,BookLength,TitleGenerator,WritingPrompts,PictureBookPlanner,Readability} from './tools/write';
import {TrimSize,CoverTemplate,BookMockup,ManuscriptChecker,ImageDpi} from './tools/produce';
import {PublisherComparison,PublishingTimeline,WhereToSell,AuthorCopies,BreakEven,RoyaltyTax} from './tools/decide';
import {BlurbBuilder,AuthorBio,LaunchPlan,QuoteCard,QrCode,ReviewRequests,BookFairs} from './tools/market';
import {GiftFinder,IsbnLookup,ReadingChallenge,ReadingTime} from './tools/readers';
import {WorksheetMaker,QuestionPaper,LessonPlan,SchoolBookPlanner,CitationGenerator,IsbnIssnDoi,AcademicProposal,ThesisToBook,BusinessBookPlanner} from './tools/branches';
export {MrpCalculator};

const ROUTES:Record<string,()=>React.ReactElement>={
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

export function ToolsIndex(){return <main className="public-page-body"><p className="eyebrow">FREE AUTHOR TOOLS</p><h1>{TOOLS.length} free tools for writing, publishing and selling your book.</h1><p className="lead">No sign-up, no cost. Built for Indian authors, teachers and readers, with prices in rupees and print sizes we actually print.</p>
  <nav className="ost-chips ost-jump">{CATS.map(c=><a key={c} className="ost-chip" href={'#'+c.toLowerCase().replace(/[^a-z]+/g,'-')}>{c}</a>)}</nav>
  {CATS.map(c=><section key={c} id={c.toLowerCase().replace(/[^a-z]+/g,'-')} className="ost-cat"><h2>{c}</h2><div className="ost-grid">{TOOLS.filter(t=>t.cat===c).map(t=><a key={t.href} className="ost-card" href={t.href}><t.Icon size={24}/><h3>{t.title}</h3><p>{t.blurb}</p><span className="text-link">Open tool<ArrowRight size={15}/></span></a>)}</div></section>)}
  <Cta title="Ready to publish?" body="Publishing with Open Shelf Press is free, including your ISBN, and you keep 100% of your royalties." href="/free-publishing" label="Publish for free"/></main>}

export default function FreeTools({path}:{path:string}){const C=ROUTES[path.replace(/^\/tools\/?/,'').replace(/\/$/,'')];return C?<C/>:<ToolsIndex/>}
