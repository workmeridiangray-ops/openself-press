'use client';
import React,{useMemo,useState} from 'react';
import {ArrowRight,Calculator,BookOpen,Barcode,FileText,Compass,Download,Copy,Check} from 'lucide-react';
import {printCost} from '../lib/printing-contract';

/* ------------------------------------------------------------------ shared */
const inr=(paise:number)=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2}).format(paise/100);
const rupees=(r:number)=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2}).format(r);
type Size='A5'|'6x9'|'B5'|'B6'|'A4';
export const SIZES:{id:Size,label:string,mm:string,wordsPerPage:number,use:string}[]=[
  {id:'B6',label:'B6 (pocket)',mm:'125 × 176 mm',wordsPerPage:220,use:'Poetry, short fiction, pocket books'},
  {id:'A5',label:'A5',mm:'148 × 210 mm',wordsPerPage:300,use:'Novels, memoirs, most fiction in India'},
  {id:'6x9',label:'6 × 9 in',mm:'152 × 229 mm',wordsPerPage:340,use:'Non-fiction, business and self-help'},
  {id:'B5',label:'B5',mm:'176 × 250 mm',wordsPerPage:400,use:'Textbooks, workbooks, guides'},
  {id:'A4',label:'A4',mm:'210 × 297 mm',wordsPerPage:600,use:'Workbooks, manuals, large-format books'},
];
const FONT_FACTOR:Record<string,number>={'10':1.15,'11':1,'12':0.85};
const FRONT_BACK_PAGES=8;
const MM_PER_PAGE=0.05; // approximate for 70 GSM book paper
/** Estimated per-copy print cost in paise for a black-and-white paperback, from the site's own print rates. */
export function estimatePrint(size:Size,pages:number,copies=1){
  try{return printCost({size,paper:'Standard book paper',gsm:70,blackPages:pages,colourPages:0,lamination:'Matte',unitWeightGrams:1,approved:true},copies).unitPaise}catch{return null}
}
function Field({label,children,hint}:{label:string,children:React.ReactNode,hint?:React.ReactNode}){return <label>{label}{children}{hint&&<small className="muted ost-hint">{hint}</small>}</label>}
function CopyButton({text}:{text:string}){const [done,setDone]=useState(false);return <button type="button" className="ost-btn" onClick={async()=>{try{await navigator.clipboard.writeText(text);setDone(true);setTimeout(()=>setDone(false),2000)}catch{}}}>{done?<><Check size={16}/>Copied</>:<><Copy size={16}/>Copy text</>}</button>}
function Cta({title,body,href,label}:{title:string,body:string,href:string,label:string}){return <section className="ost-cta"><div><h2>{title}</h2><p>{body}</p></div><a className="primary" href={href}>{label}<ArrowRight size={16}/></a></section>}
function Related({skip}:{skip:string}){return <section className="ost-related"><p className="eyebrow">MORE FREE TOOLS</p><div className="ost-grid">{TOOLS.filter(t=>t.href!==skip).slice(0,3).map(t=><a key={t.href} className="ost-card" href={t.href}><t.Icon size={22}/><h3>{t.title}</h3><p>{t.blurb}</p></a>)}</div></section>}

export const TOOLS=[
  {href:'/tools/words-to-pages',title:'Words to pages & print cost',blurb:'Turn your word count into pages, spine width and a print cost in rupees.',Icon:BookOpen},
  {href:'/calculator',title:'Book price & royalty calculator',blurb:'Set your MRP and see what the store takes, what printing costs and what you keep.',Icon:Calculator},
  {href:'/tools/publishing-route-quiz',title:'Which publishing route fits me?',blurb:'Five quick questions to match you with free, self-guided or expert publishing.',Icon:Compass},
  {href:'/tools/isbn',title:'ISBN checker, converter & barcode',blurb:'Check an ISBN, convert ISBN-10 to 13, make a barcode, and learn how to get a free ISBN in India.',Icon:Barcode},
  {href:'/tools/copyright-page',title:'Copyright page generator',blurb:'Fill in a few details and copy a ready copyright page into your book.',Icon:FileText},
  {href:'/tools/book-templates',title:'Free Word book templates',blurb:'Download a Word template already set to your trim size, margins and chapter styles.',Icon:Download},
];

/* ------------------------------------------------------------------ index */
export function ToolsIndex(){return <main className="public-page-body"><p className="eyebrow">FREE AUTHOR TOOLS</p><h1>Free tools for writing, printing and publishing your book.</h1><p className="lead">No sign-up, no cost. Built for Indian authors, with prices in rupees and print sizes we actually print.</p><div className="ost-grid">{TOOLS.map(t=><a key={t.href} className="ost-card" href={t.href}><t.Icon size={24}/><h3>{t.title}</h3><p>{t.blurb}</p><span className="text-link">Open tool<ArrowRight size={15}/></span></a>)}</div><Cta title="Ready to publish?" body="Publishing with Open Shelf Press is free, including your ISBN, and you keep 100% of your royalties." href="/free-publishing" label="Publish for free"/></main>}

/* ------------------------------------------------------------------ words to pages */
export function WordsToPages(){
  const [words,setWords]=useState('60000');const [size,setSize]=useState<Size>('A5');const [font,setFont]=useState('11');
  const w=Number(words);const ready=Number.isFinite(w)&&w>=1000&&w<=1000000;
  const rows=useMemo(()=>SIZES.map(s=>{const body=Math.ceil(w/(s.wordsPerPage*FONT_FACTOR[font]));let pages=Math.max(24,body+FRONT_BACK_PAGES);if(pages%2)pages++;return {...s,pages,spine:pages*MM_PER_PAGE,one:estimatePrint(s.id,pages,1),ten:estimatePrint(s.id,pages,10)}}),[w,font]);
  const r=rows.find(x=>x.id===size)!;
  return <main className="public-page-body"><p className="eyebrow">FREE TOOL</p><h1>How many pages will my book be?</h1><p className="lead">Enter your word count to see your page count, spine width and what a printed copy costs, for every size we print.</p>
  <div className="calculator"><section className="panel"><div className="form-grid">
    <Field label="Word count" hint="In Word: Review → Word Count. Leave out notes and deleted drafts."><input type="number" min={1000} max={1000000} step={500} value={words} onChange={e=>setWords(e.target.value)}/></Field>
    <Field label="Trim size"><select value={size} onChange={e=>setSize(e.target.value as Size)}>{SIZES.map(s=><option key={s.id} value={s.id}>{s.label} — {s.mm}</option>)}</select></Field>
    <Field label="Body font size"><select value={font} onChange={e=>setFont(e.target.value)}><option value="10">10 pt (more words per page)</option><option value="11">11 pt (typical novel)</option><option value="12">12 pt (large print feel)</option></select></Field>
  </div><p className="muted">{r.use}.</p></section>
  <section className="panel calculator-result"><p className="eyebrow">ESTIMATE</p>{!ready?<><h2>—</h2><p>Enter a word count between 1,000 and 10,00,000.</p></>:<><h2>{r.pages}</h2><p>printed pages at {r.label}</p><hr/><h3>{r.spine.toFixed(1)} mm</h3><p>approximate spine width</p><hr/><h3>{r.one==null?'Ask us':inr(r.one)}</h3><p>to print one paperback copy{r.ten!=null&&<> · {inr(r.ten)} each for 10+</>}</p></>}<a className="primary" href="/free-publishing">Publish it free<ArrowRight size={16}/></a></section></div>
  {ready&&<section className="ost-table-wrap"><h2>Every size side by side</h2><table className="ost-table"><thead><tr><th>Size</th><th>Pages</th><th>Spine</th><th>1 copy</th><th>Each, 10+ copies</th></tr></thead><tbody>{rows.map(x=><tr key={x.id} className={x.id===size?'on':''}><td>{x.label}<small>{x.mm}</small></td><td>{x.pages}</td><td>{x.spine.toFixed(1)} mm</td><td>{x.one==null?'—':inr(x.one)}</td><td>{x.ten==null?'—':inr(x.ten)}</td></tr>)}</tbody></table>
  <p className="muted">Estimates for a black-and-white paperback on 70 GSM paper with a matte cover, using Open Shelf Press print rates. Shipping and GST are extra. Your exact page count comes from your final formatted PDF, and the printer confirms the price before anything is charged.</p></section>}
  <section className="ost-notes"><h2>How this is worked out</h2><p>A printed page holds far fewer words than a double-spaced manuscript page. We use typical book typesetting for each size (for example about 300 words a page at A5 with an 11 pt font), add {FRONT_BACK_PAGES} pages for the title, copyright, contents and blank pages, and round up to an even number of pages. A larger trim size fits more words on each page, so the same book gets thinner and often cheaper to print.</p><p>Related reading: <a href="/blog/best-trim-sizes-for-self-published-paperbacks-in-india">Best trim sizes for self-published paperbacks in India</a> · <a href="/blog/trim-size-page-count-paper-weight-how-book-specs-change-your-print-bill">How book specs change your print bill</a></p></section>
  <Related skip="/tools/words-to-pages"/></main>;
}

/* ------------------------------------------------------------------ MRP & royalty */
export function MrpCalculator(){
  const [format,setFormat]=useState<'paperback'|'ebook'>('paperback');const [size,setSize]=useState<Size>('A5');const [pages,setPages]=useState('200');const [mrp,setMrp]=useState('299');const [fee,setFee]=useState('');const [units,setUnits]=useState('100');
  const p=Number(pages),price=Number(mrp),f=Number(fee),u=Number(units);
  const auto=format==='ebook'?0:(Number.isInteger(p)&&p>=24&&p<=2000?estimatePrint(size,p%2?p+1:p,1):null);
  const printR=auto==null?null:auto/100;
  const ready=fee!==''&&Number.isFinite(price)&&price>0&&Number.isFinite(f)&&f>=0&&f<100&&printR!=null&&Number.isFinite(u)&&u>=1;
  const storeCut=ready?price*f/100:0;const royalty=ready?price-storeCut-(printR as number):0;const minMrp=ready?Math.ceil((printR as number)/(1-f/100)):0;
  return <main className="public-page-body"><p className="eyebrow">FREE TOOL</p><h1>Book price & royalty calculator.</h1><p className="lead">Set your price (MRP) and see what the store takes, what printing costs and what you keep. With Open Shelf Press you keep 100% of what is left.</p>
  <div className="calculator"><section className="panel"><div className="form-grid">
    <Field label="Format"><select value={format} onChange={e=>setFormat(e.target.value as any)}><option value="paperback">Paperback</option><option value="ebook">Ebook</option></select></Field>
    {format==='paperback'&&<><Field label="Trim size"><select value={size} onChange={e=>setSize(e.target.value as Size)}>{SIZES.map(s=><option key={s.id} value={s.id}>{s.label} — {s.mm}</option>)}</select></Field>
    <Field label="Page count" hint={<>Don't know it? Use the <a href="/tools/words-to-pages">words to pages tool</a>.</>}><input type="number" min={24} max={2000} value={pages} onChange={e=>setPages(e.target.value)}/></Field></>}
    <Field label="Price / MRP (₹)"><input type="number" min={1} max={100000} value={mrp} onChange={e=>setMrp(e.target.value)}/></Field>
    <Field label="Store or platform charge (%)" hint="The share the store keeps from each sale. Check the store's current rate; it differs by store and format."><input type="number" min={0} max={99} step="0.5" placeholder="e.g. 40" value={fee} onChange={e=>setFee(e.target.value)}/></Field>
    <Field label="Copies sold"><input type="number" min={1} max={1000000} value={units} onChange={e=>setUnits(e.target.value)}/></Field>
  </div><p className="muted">{format==='paperback'?(printR==null?'Enter 24–2,000 pages to estimate printing.':`Estimated print cost: ${rupees(printR)} per copy (black and white, ${size}).`):'Ebooks have no printing cost.'}</p></section>
  <section className="panel calculator-result"><p className="eyebrow">YOU KEEP</p>{!ready?<><h2>—</h2><p>Enter the store charge to see your royalty.</p></>:<><h2>{rupees(Math.max(0,royalty))}</h2><p>per copy{royalty<0&&<> — <strong>this price loses money</strong></>}</p><hr/><h3>{rupees(Math.max(0,royalty)*u)}</h3><p>for {u.toLocaleString('en-IN')} copies</p><hr/><p className="ost-breakdown">MRP {rupees(price)} − store {rupees(storeCut)}{format==='paperback'&&<> − printing {rupees(printR as number)}</>} = {rupees(royalty)}</p>{format==='paperback'&&<p className="muted">Lowest MRP that covers printing at this store charge: <strong>{rupees(minMrp)}</strong></p>}</>}<a className="primary" href="/free-publishing">Publish free, keep 100%<ArrowRight size={16}/></a></section></div>
  <section className="ost-notes"><h2>How royalties work at Open Shelf Press</h2><p>Each store or platform deducts its own charges from a sale. For printed copies the printing cost is part of that. Everything left is paid to you, and Open Shelf Press keeps nothing. You can see every sale and royalty in your author dashboard.</p><p className="muted">This is an estimate. It does not include taxes such as TDS, discounts a store runs on its own, or shipping charged to the reader.</p></section>
  <Related skip="/calculator"/></main>;
}

/* ------------------------------------------------------------------ route quiz */
const QUIZ:{q:string,a:[string,number,number,number][]}[]=[ // [answer, free, self, expert]
  {q:'Is your manuscript finished?',a:[['Yes, edited and final',2,1,0],['Yes, but it still needs editing',0,1,2],['Not yet, I am still writing',1,0,0]]},
  {q:'Do you have a cover?',a:[['Yes, a print-ready cover file',2,1,0],['I have an idea but no file',0,1,2],['No, I need one made',0,0,3]]},
  {q:'What can you spend on publishing?',a:[['Nothing — I want it free',3,0,0],['Up to about ₹5,000',0,3,0],['More, for professional help',0,0,3]]},
  {q:'How hands-on do you want to be?',a:[['I will do it myself',2,1,0],['Some guidance would help',0,2,1],['I want experts to handle it',0,0,3]]},
  {q:'What matters most for this book?',a:[['Getting it published and on sale',2,1,0],['Reaching more stores and readers',0,2,1],['A polished, professional launch',0,0,3]]},
];
const RESULTS={
  free:{title:'Free publishing',body:'Your book is ready or nearly ready, and you want to publish without paying. We check your files, give you a free ISBN and barcode, list your book and you keep 100% of royalties.',href:'/free-publishing',label:'Apply for free publishing'},
  self:{title:'Self-Publish Plus',body:'You are happy to do most of the work, but a formatting pass and wider listing (Flipkart, ebook stores worldwide) would help. It is a small one-time fee and still self-guided.',href:'/plans',label:'See Self-Publish Plus'},
  expert:{title:'Expert publishing',body:'You want editing, cover design or a launch handled by professionals. Our Expert packages are priced up front, and single services get a fixed written quote.',href:'/services',label:'See Expert packages'},
};
export function RouteQuiz(){
  const [answers,setAnswers]=useState<number[]>([]);const step=answers.length;const done=step===QUIZ.length;
  const score=answers.reduce((s,ai,qi)=>{const a=QUIZ[qi].a[ai];return [s[0]+a[1],s[1]+a[2],s[2]+a[3]]},[0,0,0]);
  const best=(['free','self','expert'] as const)[score.indexOf(Math.max(...score))];const res=RESULTS[best];
  const writing=answers[0]===2;
  return <main className="public-page-body narrow-tool"><p className="eyebrow">FREE TOOL · 1 MINUTE</p><h1>Which publishing route fits your book?</h1><p className="lead">Answer five quick questions. There are no wrong answers.</p>
  {!done?<section className="panel ost-quiz"><p className="muted">Question {step+1} of {QUIZ.length}</p><div className="ost-progress"><span style={{width:`${step/QUIZ.length*100}%`}}/></div><h2>{QUIZ[step].q}</h2><div className="ost-options">{QUIZ[step].a.map((a,i)=><button type="button" key={a[0]} className="ost-option" onClick={()=>setAnswers([...answers,i])}>{a[0]}<ArrowRight size={16}/></button>)}</div>{step>0&&<button type="button" className="ost-link" onClick={()=>setAnswers(answers.slice(0,-1))}>← Back</button>}</section>
  :<section className="panel ost-quiz"><p className="eyebrow">OUR SUGGESTION</p><h2>{res.title}</h2><p>{res.body}</p>{writing&&<p className="ost-note">Still writing? Start with our <a href="/tools/words-to-pages">words to pages tool</a> and <a href="/tools/book-templates">free Word templates</a>, and come back when your draft is done.</p>}<a className="primary" href={res.href}>{res.label}<ArrowRight size={16}/></a><button type="button" className="ost-link" onClick={()=>setAnswers([])}>Start again</button></section>}
  <section className="ost-notes"><h2>What about traditional publishing?</h2><p>Traditional publishers pay for editing, design and printing, but they accept few manuscripts, often only through a literary agent, and it can take a year or more to reach shelves. Authors usually earn a smaller royalty and give the publisher their rights for a set period. Self-publishing is faster and you keep your rights and more of each sale, but you choose and pay for any help you need. Many authors self-publish first and still approach traditional publishers later.</p></section>
  <Related skip="/tools/publishing-route-quiz"/></main>;
}

/* ------------------------------------------------------------------ ISBN */
const digits=(s:string)=>s.toUpperCase().replace(/[^0-9X]/g,'');
export function isbnCheck(raw:string):{ok:boolean,kind?:10|13,msg:string}{
  const d=digits(raw);
  if(d.length===10){if(!/^\d{9}[\dX]$/.test(d))return {ok:false,msg:'An ISBN-10 has 9 digits and then a digit or X.'};const sum=d.split('').reduce((s,c,i)=>s+(c==='X'?10:Number(c))*(10-i),0);return sum%11===0?{ok:true,kind:10,msg:'Valid ISBN-10.'}:{ok:false,kind:10,msg:'The check digit is wrong, so this ISBN-10 is not valid. Check for a typing mistake.'}}
  if(d.length===13){if(!/^\d{13}$/.test(d))return {ok:false,msg:'An ISBN-13 has 13 digits.'};if(!/^97[89]/.test(d))return {ok:false,kind:13,msg:'An ISBN-13 starts with 978 or 979.'};return ean13Check(d.slice(0,12))===Number(d[12])?{ok:true,kind:13,msg:'Valid ISBN-13.'}:{ok:false,kind:13,msg:'The check digit is wrong, so this ISBN-13 is not valid. Check for a typing mistake.'}}
  return {ok:false,msg:d.length?`That has ${d.length} digits. An ISBN has 10 or 13.`:'Type or paste an ISBN.'};
}
function ean13Check(twelve:string){const s=twelve.split('').reduce((a,c,i)=>a+Number(c)*(i%2?3:1),0);return (10-s%10)%10}
function to13(ten:string){const b='978'+ten.slice(0,9);return b+ean13Check(b)}
function to10(thirteen:string){if(!thirteen.startsWith('978'))return null;const b=thirteen.slice(3,12);const s=b.split('').reduce((a,c,i)=>a+Number(c)*(10-i),0);const c=(11-s%11)%11;return b+(c===10?'X':String(c))}
const L=['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011'];
const G=['0100111','0110011','0011011','0100001','0011101','0111001','0000101','0010001','0001001','0010111'];
const Rc=['1110010','1100110','1101100','1000010','1011100','1001110','1010000','1000100','1001000','1110100'];
const PARITY=['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG','LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL'];
/** EAN-13 barcode as an SVG string, with the number printed under it. */
export function ean13Svg(code:string,label:string){
  const par=PARITY[Number(code[0])];let bits='101';
  for(let i=1;i<=6;i++)bits+=(par[i-1]==='L'?L:G)[Number(code[i])];
  bits+='01010';for(let i=7;i<=12;i++)bits+=Rc[Number(code[i])];bits+='101';
  const m=2,q=11*m,h=70,w=bits.length*m+q*2;let bars='';
  for(let i=0;i<bits.length;i++)if(bits[i]==='1'){const guard=i<3||(i>=45&&i<50)||i>=92;bars+=`<rect x="${q+i*m}" y="20" width="${m}" height="${guard?h+8:h}"/>`}
  const t=(x:number,s:string)=>`<text x="${x}" y="${20+h+18}" font-family="monospace" font-size="15" text-anchor="middle">${s}</text>`;
  const fmt=`ISBN ${code.slice(0,3)}-${code.slice(3,12)}-${code[12]}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${20+h+26}" viewBox="0 0 ${w} ${20+h+26}"><rect width="100%" height="100%" fill="#fff"/><text x="${w/2}" y="14" font-family="monospace" font-size="13" text-anchor="middle">${label||fmt}</text><g fill="#000">${bars}</g>${t(q-8,code[0])}${t(q+(3+21)*m,code.slice(1,7))}${t(q+(50+21)*m,code.slice(7))}</svg>`;
}
export function IsbnTools(){
  const [raw,setRaw]=useState('');const res=isbnCheck(raw);const d=digits(raw);
  const thirteen=res.ok?(res.kind===13?d:to13(d)):null;const ten=res.ok?(res.kind===10?d:to10(d)):null;
  const svg=thirteen?ean13Svg(thirteen,''):'';
  const download=()=>{const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));const a=document.createElement('a');a.href=url;a.download=`isbn-${thirteen}-barcode.svg`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
  return <main className="public-page-body"><p className="eyebrow">FREE TOOL</p><h1>ISBN checker, converter and barcode maker.</h1><p className="lead">Paste an ISBN to check it, convert between ISBN-10 and ISBN-13, and download a print-ready barcode for your back cover.</p>
  <div className="calculator"><section className="panel"><div className="form-grid"><Field label="ISBN (10 or 13 digits, hyphens are fine)"><input value={raw} onChange={e=>setRaw(e.target.value)} placeholder="978-93-xxxxx-xx-x" inputMode="numeric"/></Field></div><p className={res.ok?'ost-ok':'muted'}>{res.msg}</p>{res.ok&&<dl className="ost-dl"><dt>ISBN-13</dt><dd>{thirteen}</dd><dt>ISBN-10</dt><dd>{ten??'None — ISBNs starting 979 have no ISBN-10'}</dd></dl>}</section>
  <section className="panel calculator-result">{thirteen?<><p className="eyebrow">YOUR BARCODE</p><div className="ost-barcode" dangerouslySetInnerHTML={{__html:svg}}/><button type="button" className="primary" onClick={download}><Download size={16}/>Download SVG</button><p className="muted">SVG scales without blurring. Place it on the back cover at about 38 × 25 mm or larger, on a white background.</p></>:<><p className="eyebrow">BARCODE</p><h3>Enter a valid ISBN</h3><p>Your EAN-13 barcode appears here.</p></>}</section></div>
  <section className="ost-notes"><h2>How to get a free ISBN in India</h2><p>In India, ISBNs are issued by the Raja Rammohun Roy National Agency for ISBN, under the Ministry of Education. Applications are made online at <a href="https://isbn.gov.in" target="_blank" rel="noopener">isbn.gov.in</a>, and the ISBN itself costs nothing. Be careful of agents who charge for the number itself.</p>
  <ol className="ost-steps"><li><strong>Register.</strong> On isbn.gov.in choose New Applicant Registration and pick the category that fits you, such as Self Published by Author or Individual Publisher.</li><li><strong>Upload your documents.</strong> The agency asks for proof of identity and address, and details of your publishing. Keep clear scans ready.</li><li><strong>Wait for approval.</strong> The agency reviews and approves your registration.</li><li><strong>Apply for the ISBN.</strong> Log in and add your book's details: title, author, format, language and planned publication date.</li><li><strong>Receive your ISBN.</strong> Once allotted, put it on your copyright page and use this tool to make the barcode.</li></ol>
  <p>Each format needs its own ISBN: a paperback, a hardback and an ebook each get a different number, and so does a new edition. For questions, the agency's help desk is isbnhelp@inflibnet.ac.in.</p><p>Read more: <a href="/blog/how-to-get-a-free-isbn-for-your-book-in-india">How to get a free ISBN for your book in India</a> · <a href="/blog/difference-between-isbn-and-asin-explained-for-indian-authors">ISBN vs ASIN</a></p></section>
  <Cta title="Rather skip the paperwork?" body="When you publish free with Open Shelf Press, your ISBN and barcode are included at no cost." href="/free-publishing" label="Publish free with an ISBN"/>
  <Related skip="/tools/isbn"/></main>;
}

/* ------------------------------------------------------------------ copyright page */
export function CopyrightPage(){
  const year=String(new Date().getFullYear());
  const [v,setV]=useState<any>({title:'',subtitle:'',author:'',holder:'',year,edition:'First edition',isbnPb:'',isbnEb:'',publisher:'Open Shelf Press',cover:'',editor:'',fiction:true,india:true});
  const set=(k:string)=>(e:any)=>setV({...v,[k]:e.target.type==='checkbox'?e.target.checked:e.target.value});
  const holder=(v.holder||v.author||'[Author name]').trim();
  const lines=[
    `${v.title||'[Book title]'}${v.subtitle?': '+v.subtitle:''}`,
    `${v.edition||'First edition'}${v.year?', '+v.year:''}`,
    '',
    `Copyright © ${v.year||year} ${holder}. All rights reserved.`,
    '',
    'No part of this book may be reproduced, stored in a retrieval system or transmitted in any form or by any means, electronic, mechanical, photocopying, recording or otherwise, without the prior written permission of the copyright holder, except for brief quotations in reviews and articles.',
    ...(v.fiction?['','This is a work of fiction. Names, characters, places and incidents are either the products of the author\'s imagination or are used fictitiously. Any resemblance to actual persons, living or dead, events or places is entirely coincidental.']:['','The views and opinions expressed in this book are the author\'s own. The author and publisher have made every effort to ensure the information is accurate, but accept no responsibility for any loss arising from its use.']),
    '',
    ...(v.isbnPb?[`ISBN ${v.isbnPb} (paperback)`]:[]),...(v.isbnEb?[`ISBN ${v.isbnEb} (ebook)`]:[]),
    ...(v.cover?[`Cover design by ${v.cover}`]:[]),...(v.editor?[`Edited by ${v.editor}`]:[]),
    ...(v.publisher?['',`Published by ${v.publisher}`]:[]),...(v.india?['Printed in India']:[]),
  ];
  const text=lines.join('\n').replace(/\n{3,}/g,'\n\n');
  return <main className="public-page-body"><p className="eyebrow">FREE TOOL</p><h1>Copyright page generator.</h1><p className="lead">Fill in your book's details and copy a ready copyright page. It usually sits on the back of the title page.</p>
  <div className="calculator"><section className="panel"><div className="form-grid">
    <Field label="Book title"><input value={v.title} onChange={set('title')}/></Field>
    <Field label="Subtitle (optional)"><input value={v.subtitle} onChange={set('subtitle')}/></Field>
    <Field label="Author name"><input value={v.author} onChange={set('author')}/></Field>
    <Field label="Copyright holder" hint="Leave blank if it is the author."><input value={v.holder} onChange={set('holder')}/></Field>
    <Field label="Year"><input value={v.year} onChange={set('year')} inputMode="numeric"/></Field>
    <Field label="Edition"><input value={v.edition} onChange={set('edition')}/></Field>
    <Field label="Paperback ISBN"><input value={v.isbnPb} onChange={set('isbnPb')} placeholder="978-..."/></Field>
    <Field label="Ebook ISBN (optional)"><input value={v.isbnEb} onChange={set('isbnEb')}/></Field>
    <Field label="Publisher"><input value={v.publisher} onChange={set('publisher')}/></Field>
    <Field label="Cover designer (optional)"><input value={v.cover} onChange={set('cover')}/></Field>
    <Field label="Editor (optional)"><input value={v.editor} onChange={set('editor')}/></Field>
  </div><label className="ost-check"><input type="checkbox" checked={v.fiction} onChange={set('fiction')}/>This is fiction (adds the "work of fiction" notice; untick for non-fiction)</label><label className="ost-check"><input type="checkbox" checked={v.india} onChange={set('india')}/>Add "Printed in India"</label></section>
  <section className="panel ost-preview"><p className="eyebrow">YOUR COPYRIGHT PAGE</p><pre>{text}</pre><CopyButton text={text}/>{v.isbnPb&&!isbnCheck(v.isbnPb).ok&&<p className="ost-warn">Check the paperback ISBN: {isbnCheck(v.isbnPb).msg}</p>}</section></div>
  <section className="ost-notes"><h2>Good to know</h2><p>In India, copyright belongs to the author from the moment the work is created; the notice tells readers who holds it. Registering with the Copyright Office is optional, but it gives you official proof if there is ever a dispute. This page is a template, not legal advice.</p><p>Read more: <a href="/blog/copyright-registration-for-self-published-authors-in-india">Copyright registration for self-published authors in India</a></p></section>
  <Related skip="/tools/copyright-page"/></main>;
}

/* ------------------------------------------------------------------ templates */
export function BookTemplates(){return <main className="public-page-body"><p className="eyebrow">FREE DOWNLOAD</p><h1>Free Word templates for your book.</h1><p className="lead">Write straight into a file that is already set to a real book size, with mirrored margins, chapter styles and front pages in place.</p>
  <div className="ost-grid">{SIZES.map(s=><a key={s.id} className="ost-card" href={`/templates/open-shelf-book-template-${s.id}.docx`} download><Download size={22}/><h3>{s.label}</h3><p>{s.mm}<br/>{s.use}</p><span className="text-link">Download .docx<ArrowRight size={15}/></span></a>)}</div>
  <section className="ost-notes"><h2>What is inside</h2><ul><li>Page size and mirrored margins set for printing, with extra room on the inside edge for the binding.</li><li>A title page, a copyright page, a contents page and sample chapters.</li><li>Styles for chapter titles, body text and scene breaks: each chapter starts on a new page.</li><li>Works in Microsoft Word and opens in Google Docs and LibreOffice.</li></ul><p>Tip: use the Heading 1 style for every chapter title so Word can build your contents page automatically (References → Update Table). Not sure which size? See <a href="/tools/words-to-pages">how many pages each size gives you</a>.</p></section>
  <Cta title="Finished writing?" body="Send us your manuscript. Free publishing includes a file check, an ISBN and listing in stores." href="/free-publishing" label="Publish for free"/>
  <Related skip="/tools/book-templates"/></main>}

export default function FreeTools({path}:{path:string}){
  if(path==='/tools/words-to-pages')return <WordsToPages/>;
  if(path==='/tools/publishing-route-quiz')return <RouteQuiz/>;
  if(path==='/tools/isbn')return <IsbnTools/>;
  if(path==='/tools/copyright-page')return <CopyrightPage/>;
  if(path==='/tools/book-templates')return <BookTemplates/>;
  return <ToolsIndex/>;
}
