'use client';
import React,{useEffect,useState} from 'react';
import {ArrowRight,Trash2} from 'lucide-react';
import {Field,CopyButton,Cta,Related,Head,Notes,num,rupees,useLocal} from './shared';
import {isbnCheck} from './core';

/* ---------------- gift finder */
type B={id:string,title:string,author:string,genre:string,description:string,cover:string,price:number,tag?:string};
const AGES:[string,string,RegExp][]=[['A child (under 8)','kids',/child|kids|picture|story ?book|nursery|activity|colou?ring|rhyme|early/i],['A child (8–12)','tween',/child|kids|junior|adventure|activity|workbook|puzzle|middle grade/i],['A teenager','teen',/young adult|teen|ya\b|fantasy|exam|class|board/i],['An adult','adult',/./]];
const LIKES:[string,RegExp][]=[['Stories and novels',/fiction|novel|story|romance|thriller|mystery|fantasy|literary/i],['Learning something new',/non.?fiction|general knowledge|science|history|guide|self.?help|business|education|workbook|maths?|english|exam/i],['Poetry',/poe/i],['Puzzles, colouring and activities',/activity|puzzle|colou?r|game|workbook|sudoku/i],['Spirituality and wellbeing',/spirit|wellbeing|wellness|mind|yoga|religio|astrolog/i],['Surprise me',/./]];
export function GiftFinder(){
  const [books,setBooks]=useState<B[]|null>(null);const [err,setErr]=useState('');const [age,setAge]=useState<number|null>(null);const [like,setLike]=useState<number|null>(null);const [budget,setBudget]=useState(1000);
  useEffect(()=>{fetch('/api/catalogue').then(r=>r.json() as Promise<{books?:B[]}>).then(d=>setBooks((d.books||[]).filter((b:B)=>b&&b.title&&b.price>0))).catch(()=>setErr('Our shelf could not be loaded. Please try again in a moment.'))},[]);
  const done=age!=null&&like!=null;
  const results=done&&books?books.filter(b=>{const hay=[b.genre,b.title,b.description,b.tag].join(' ');return AGES[age!][2].test(hay)&&LIKES[like!][1].test(hay)&&b.price<=budget}).sort((x,y)=>x.title.localeCompare(y.title)).slice(0,12):[];
  return <main className="public-page-body"><Head eyebrow="BOOK GIFT FINDER" title="Find the right book to gift." lead="Answer three quick questions and we’ll pick books from our shelf, printed in India and delivered to your door."/>
  <section className="panel ost-block"><p className="ost-label">1. Who is it for?</p><div className="ost-chips">{AGES.map((a,i)=><button type="button" key={a[0]} className={age===i?'ost-chip on':'ost-chip'} onClick={()=>setAge(i)}>{a[0]}</button>)}</div>
  <p className="ost-label">2. What do they enjoy?</p><div className="ost-chips">{LIKES.map((l,i)=><button type="button" key={l[0]} className={like===i?'ost-chip on':'ost-chip'} onClick={()=>setLike(i)}>{l[0]}</button>)}</div>
  <p className="ost-label">3. Budget per book: up to {rupees(budget)}</p><input type="range" min={100} max={2000} step={50} value={budget} onChange={e=>setBudget(Number(e.target.value))}/></section>
  {err&&<p className="ost-warn">{err}</p>}
  {done&&(books==null?<p>Loading our shelf…</p>:results.length===0?<section className="panel ost-block"><h3>No exact match on our shelf yet.</h3><p>Try a higher budget or “Surprise me”, or <a href="/bookstore">browse the whole bookstore</a>.</p></section>:<section className="ost-gifts">{results.map(b=><a key={b.id} className="ost-gift" href={'/book/'+b.id}><img src={b.cover} alt={`Cover of ${b.title}`} loading="lazy"/><div><h3>{b.title}</h3><p className="muted">{b.author}</p><strong>{rupees(b.price)}</strong></div></a>)}</section>)}
  <Notes title="Gifting tips"><p>For children, pick a book a little above their reading level with lots of pictures. For readers who have everything, try a genre they have never tried. Order early in festival season: printing on demand takes a few days before dispatch.</p></Notes>
  <Cta title="See every book" body="Browse the full Open Shelf Press bookstore." href="/bookstore" label="Go to the bookstore"/>
  <Related skip="/tools/book-gift-finder"/></main>;
}

/* ---------------- ISBN lookup */
export function IsbnLookup(){
  const [raw,setRaw]=useState('');const [res,setRes]=useState<any>(null);const [busy,setBusy]=useState(false);const [msg,setMsg]=useState('');
  const go=async()=>{const c=isbnCheck(raw);if(!c.ok){setMsg(c.msg);setRes(null);return}setMsg('');setBusy(true);const d=raw.toUpperCase().replace(/[^0-9X]/g,'');
    try{const r=await fetch(`https://openlibrary.org/api/books?bibkeys=ISBN:${d}&format=json&jscmd=data`);const j=(await r.json()) as Record<string,unknown>;const b=j[`ISBN:${d}`];
      let ours:any=null;try{const cr=await fetch('/api/catalogue');const cj=(await cr.json()) as {books?:{isbn?:string}[]};ours=(cj.books||[]).find((x:any)=>String(x.isbn||'').replace(/\D/g,'')===d.replace(/\D/g,''))}catch{}
      if(!b&&!ours){setRes(null);setMsg('No record found for this ISBN. New or small-press books are often missing from public catalogues.')}else setRes({b,ours,isbn:d})}catch{setMsg('The lookup service did not answer. Try again in a moment.')}setBusy(false)};
  const b=res?.b;
  return <main className="public-page-body"><Head title="ISBN book lookup." lead="Type an ISBN to find the book’s title, author, publisher and cover. Data comes from Open Library and our own catalogue."/>
  <section className="panel ost-block"><div className="ost-row"><input placeholder="978-…" value={raw} onChange={e=>setRaw(e.target.value)} onKeyDown={e=>e.key==='Enter'&&go()}/><button type="button" className="primary" onClick={go} disabled={busy}>{busy?'Searching…':'Look up'}</button></div>{msg&&<p className="muted">{msg}</p>}</section>
  {res&&<section className="panel ost-block ost-lookup">{(b?.cover?.medium||res.ours?.cover)&&<img src={b?.cover?.medium||res.ours?.cover} alt=""/>}<div><h2>{b?.title||res.ours?.title}</h2>{b?.subtitle&&<p>{b.subtitle}</p>}<dl className="ost-dl"><dt>Author</dt><dd>{(b?.authors||[]).map((a:any)=>a.name).join(', ')||res.ours?.author||'—'}</dd><dt>Publisher</dt><dd>{(b?.publishers||[]).map((a:any)=>a.name).join(', ')||(res.ours?'Open Shelf Press':'—')}</dd><dt>Published</dt><dd>{b?.publish_date||'—'}</dd><dt>Pages</dt><dd>{b?.number_of_pages||res.ours?.pageCount||'—'}</dd><dt>ISBN</dt><dd>{res.isbn}</dd></dl>{res.ours?<a className="primary" href={'/book/'+res.ours.id}>Buy from Open Shelf Press<ArrowRight size={16}/></a>:b?.url&&<a className="text-link" href={b.url} target="_blank" rel="noopener">View on Open Library</a>}</div></section>}
  <Notes title="About ISBNs"><p>An ISBN identifies one edition and format of a book, so the paperback and ebook of the same title have different numbers. To check that an ISBN is valid, convert it or make a barcode, use the <a href="/tools/isbn">ISBN tool</a>.</p></Notes>
  <Related skip="/tools/isbn-lookup"/></main>;
}

/* ---------------- reading challenge */
export function ReadingChallenge(){
  const [s,setS]=useLocal('osp-reading-2027',{goal:24,books:[] as {t:string,a:string,d:string}[]});const [t,setT]=useState('');const [a,setA]=useState('');
  const n=s.books.length,pct=Math.min(100,Math.round(n/Math.max(1,s.goal)*100));
  const start=new Date('2027-01-01T00:00:00').getTime(),end=new Date('2028-01-01T00:00:00').getTime();const frac=Math.min(1,Math.max(0,(Date.now()-start)/(end-start)));const expected=Math.round(s.goal*frac);
  const share=`I’ve read ${n} of ${s.goal} books in my 2027 reading challenge 📚 Track yours free at openshelfpress.com/tools/reading-challenge`;
  return <main className="public-page-body"><Head eyebrow="READING CHALLENGE 2027" title="Set a reading goal for 2027." lead="Pick how many books you want to read this year and log each one you finish. Everything is saved on this device."/>
  <div className="calculator"><section className="panel"><div className="form-grid"><Field label="My goal for 2027 (books)"><input type="number" min={1} max={500} value={s.goal} onChange={e=>setS({...s,goal:Number(e.target.value)||1})}/></Field></div><p className="ost-label">Add a book I finished</p><div className="ost-row"><input placeholder="Title" value={t} onChange={e=>setT(e.target.value)}/><input placeholder="Author" value={a} onChange={e=>setA(e.target.value)}/><button type="button" className="primary" onClick={()=>{if(!t.trim())return;setS({...s,books:[{t:t.trim(),a:a.trim(),d:new Date().toISOString().slice(0,10)},...s.books]});setT('');setA('')}}>Add</button></div></section>
  <section className="panel calculator-result"><p className="eyebrow">PROGRESS</p><h2>{n} / {s.goal}</h2><div className="ost-progress big"><span style={{width:pct+'%'}}/></div><p>{frac>0?(n>=expected?`On track: ${n-expected} ahead of schedule.`:`${expected-n} behind schedule. Time for a short one?`):'The challenge starts on 1 January 2027.'}</p><CopyButton text={share} label="Copy to share"/></section></div>
  {n>0&&<section className="panel ost-block"><ol className="ost-log">{s.books.map((b,i)=><li key={i}><span>{b.d}</span><strong>{b.t}</strong><em>{b.a}</em><button type="button" aria-label="Remove" className="ost-icon" onClick={()=>setS({...s,books:s.books.filter((_,j)=>j!==i)})}><Trash2 size={15}/></button></li>)}</ol></section>}
  <Cta title="Need your next read?" body="Find books by Indian authors in our bookstore." href="/bookstore" label="Browse books"/>
  <Related skip="/tools/reading-challenge"/></main>;
}

/* ---------------- reading time */
export function ReadingTime(){
  const [mode,setMode]=useState<'pages'|'words'>('pages');const [val,setVal]=useState('250');const [speed,setSpeed]=useState('230');const [daily,setDaily]=useState('30');
  const words=mode==='pages'?Number(val)*280:Number(val);const mins=words/Math.max(50,Number(speed));const audio=words/150;const days=Math.ceil(mins/Math.max(5,Number(daily)));
  const h=(m:number)=>m<60?`${Math.round(m)} min`:`${Math.floor(m/60)} h ${Math.round(m%60)} min`;
  return <main className="public-page-body"><Head title="How long does it take to read a book?" lead="Enter a page or word count to see the reading time, the audiobook length and how many days it takes at your pace."/>
  <div className="calculator"><section className="panel"><div className="form-grid"><Field label="I know the…"><select value={mode} onChange={e=>setMode(e.target.value as any)}><option value="pages">Number of pages</option><option value="words">Number of words</option></select></Field><Field label={mode==='pages'?'Pages':'Words'}><input type="number" min={1} value={val} onChange={e=>setVal(e.target.value)}/></Field><Field label="Reading speed" hint="Most adults read 200–260 words a minute."><select value={speed} onChange={e=>setSpeed(e.target.value)}><option value="150">Slow (150 wpm)</option><option value="230">Average (230 wpm)</option><option value="300">Fast (300 wpm)</option><option value="400">Very fast (400 wpm)</option></select></Field><Field label="Minutes I read a day"><input type="number" min={5} value={daily} onChange={e=>setDaily(e.target.value)}/></Field></div></section>
  <section className="panel calculator-result"><p className="eyebrow">READING TIME</p><h2>{words>0?h(mins):'—'}</h2><p>about {num(Math.round(words))} words</p><hr/><p>Audiobook: about {h(audio)}</p><p>Finished in about {days} {days===1?'day':'days'} at {daily} minutes a day</p></section></div>
  <Notes title="How we estimate"><p>We assume about 280 words on a typical paperback page and 150 words a minute for narration. Dense non-fiction, textbooks and poetry take longer than the estimate.</p></Notes>
  <Related skip="/tools/reading-time"/></main>;
}
