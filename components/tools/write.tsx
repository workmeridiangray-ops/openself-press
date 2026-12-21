'use client';
import React,{useEffect,useMemo,useState} from 'react';
import {RefreshCw,Trash2} from 'lucide-react';
import {Field,CopyButton,PrintButton,Cta,Related,Head,Notes,num,pick,useLocal,pagesFor} from './shared';

/* ---------------- writing goal & deadline planner */
export function WritingPlanner(){
  const today=new Date().toISOString().slice(0,10);
  const inSix=new Date(Date.now()+182*864e5).toISOString().slice(0,10);
  const [p,setP]=useLocal('osp-writing-plan',{target:60000,done:0,deadline:inSix,days:[1,1,1,1,1,1,1] as number[],log:[] as {d:string,w:number}[]});
  const [add,setAdd]=useState('');
  const left=Math.max(0,p.target-p.done);
  const writingDays=useMemo(()=>{let n=0;const end=new Date(p.deadline+'T00:00:00');for(let d=new Date(today+'T00:00:00');d<=end;d=new Date(d.getTime()+864e5))if(p.days[d.getDay()])n++;return n},[p.deadline,p.days,today]);
  const perDay=writingDays?Math.ceil(left/writingDays):0;
  const pct=p.target?Math.min(100,Math.round(p.done/p.target*100)):0;
  const DAY=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const log=()=>{const w=Number(add);if(!Number.isFinite(w)||w<=0)return;setP({...p,done:p.done+w,log:[{d:today,w},...p.log].slice(0,60)});setAdd('')};
  return <main className="public-page-body"><Head title="Writing goal & deadline planner." lead="Set how many words you want to write and by when. We work out how much to write on each writing day, and keep your progress on this device."/>
  <div className="calculator"><section className="panel"><div className="form-grid">
    <Field label="Target word count"><input type="number" min={1000} step={1000} value={p.target} onChange={e=>setP({...p,target:Number(e.target.value)||0})}/></Field>
    <Field label="Words written so far"><input type="number" min={0} value={p.done} onChange={e=>setP({...p,done:Number(e.target.value)||0})}/></Field>
    <Field label="Finish by"><input type="date" min={today} value={p.deadline} onChange={e=>setP({...p,deadline:e.target.value})}/></Field>
  </div><p className="ost-label">Days I can write</p><div className="ost-chips">{DAY.map((d,i)=><button type="button" key={d} className={p.days[i]?'ost-chip on':'ost-chip'} onClick={()=>{const days=[...p.days];days[i]=days[i]?0:1;setP({...p,days})}}>{d}</button>)}</div></section>
  <section className="panel calculator-result"><p className="eyebrow">WRITE EACH DAY</p>{left===0?<><h2>Done!</h2><p>You have reached your target.</p></>:writingDays===0?<><h2>—</h2><p>Pick a later date or more writing days.</p></>:<><h2>{num(perDay)}</h2><p>words on each of {writingDays} writing days</p></>}<hr/><div className="ost-progress big"><span style={{width:pct+'%'}}/></div><p>{num(p.done)} of {num(p.target)} words ({pct}%) · about {pagesFor(Math.max(p.target,1000),'A5')} pages at A5</p></section></div>
  <section className="panel ost-block"><h2>Log today’s writing</h2><div className="ost-row"><input type="number" min={1} placeholder="Words written today" value={add} onChange={e=>setAdd(e.target.value)}/><button type="button" className="primary" onClick={log}>Add</button></div>{p.log.length>0&&<><ul className="ost-log">{p.log.slice(0,10).map((l,i)=><li key={i}><span>{l.d}</span><strong>+{num(l.w)}</strong></li>)}</ul><button type="button" className="ost-link" onClick={()=>setP({...p,log:[]})}>Clear log</button></>}</section>
  <Notes title="Tips for hitting your target"><p>Most writers find a small daily number easier to keep than a large weekly one. If you miss a day, the planner spreads the words over the days left instead of piling them onto tomorrow. Your plan is saved only in this browser.</p><p>Planning the finished size? Try the <a href="/tools/words-to-pages">words to pages tool</a>.</p></Notes>
  <Related skip="/tools/writing-planner"/></main>;
}

/* ---------------- book length guide */
const LENGTHS:[string,number,number,string][]=[
  ['Literary or general fiction',70000,100000,'Debut novels usually sit nearer the lower end.'],
  ['Romance',50000,90000,'Category romance runs shorter; historical romance longer.'],
  ['Mystery, crime or thriller',70000,90000,'Pace matters more than length.'],
  ['Fantasy or science fiction',90000,120000,'World-building adds length; debuts over 130,000 are a hard sell.'],
  ['Young adult (YA)',55000,80000,'Fantasy YA can run longer.'],
  ['Middle grade (ages 8–12)',25000,50000,'Younger middle grade sits at the low end.'],
  ['Chapter books (ages 6–9)',6000,15000,'Short chapters with some illustrations.'],
  ['Picture books (ages 3–7)',300,800,'Usually 24 or 32 printed pages.'],
  ['Memoir or autobiography',60000,90000,'Focus on one story arc, not a whole life.'],
  ['Self-help or business',40000,60000,'Readers prefer short, practical books.'],
  ['Short story collection',40000,70000,'Usually 8–15 stories.'],
  ['Poetry collection',2000,10000,'Usually 40–80 poems, 60–120 pages.'],
  ['Novella',20000,40000,'Popular for ebooks and gift editions.'],
  ['Academic monograph',70000,110000,'Notes and references add length.'],
];
export function BookLength(){
  return <main className="public-page-body"><Head title="How long should my book be?" lead="Typical word counts for each kind of book, and how many printed pages that makes at A5."/>
  <section className="ost-table-wrap"><table className="ost-table"><thead><tr><th>Kind of book</th><th>Typical words</th><th>Pages at A5</th><th>Note</th></tr></thead><tbody>{LENGTHS.map(([k,a,b,n])=><tr key={k}><td>{k}</td><td>{num(a)}–{num(b)}</td><td>{a<2000?'24–32':`${pagesFor(a,'A5')}–${pagesFor(b,'A5')}`}</td><td>{n}</td></tr>)}</tbody></table></section>
  <Notes title="What these numbers mean"><p>These are common ranges, not rules. A book that is right for its story and its readers will do better than one stretched or cut to fit a number. Self-published books have more freedom, but very long books cost more to print, which pushes up the price readers pay.</p><p>Check your own book with the <a href="/tools/words-to-pages">words to pages tool</a>.</p></Notes>
  <Related skip="/tools/book-length"/></main>;
}

/* ---------------- title generator */
const T:Record<string,{a:string[],n:string[],p:string[]}>={
  'Literary fiction':{a:['Quiet','Borrowed','Unfinished','Monsoon','Paper','Salt','Distant','Small','Last','Inherited'],n:['Rooms','Rivers','Afternoons','Letters','Houses','Seasons','Shadows','Promises','Hours','Tides'],p:['What the {n} Remember','The {a} {n}','A House of {n}','After the {n}','Where the {a} Things Go','The Year of {a} {n}']},
  'Romance':{a:['Sweet','Stolen','Second','Monsoon','Midnight','Accidental','Sunlit','Perfect','Unexpected','Forever'],n:['Chances','Hearts','Kisses','Summers','Promises','Letters','Weddings','Sparks','Dates','Vows'],p:['{a} {n}','The {a} Proposal','Love in the Time of {n}','{n} and Other Disasters','Falling for {a} {n}','A {a} Kind of Love']},
  'Thriller or mystery':{a:['Silent','Dead','Final','Broken','Hidden','Cold','Missing','Burning','Dark','Last'],n:['Witness','Hours','Secrets','Lies','Ledger','Station','Signal','Alibi','Hour','Code'],p:['The {a} {n}','{n} in the Dark','No {a} {n}','The {n} Files','Before the {a} {n}','Who Took the {n}']},
  'Fantasy':{a:['Crimson','Shattered','Forgotten','Hollow','Ember','Starlit','Thorned','Ancient','Wild','Silver'],n:['Crown','Gate','Throne','Kingdom','Oath','Blade','Realm','Moon','Flame','Serpent'],p:['The {a} {n}','A {n} of {a} Stars','Heir of the {a} {n}','{n} and {n}','The Last {n}','Song of the {a} {n}']},
  'Self-help':{a:['Calm','Small','Brave','Clear','Simple','Daily','Quiet','Bold','Deep','Gentle'],n:['Habits','Steps','Wins','Minds','Mornings','Choices','Shifts','Rules','Ideas','Moves'],p:['{a} {n}','The Power of {a} {n}','{a} {n}, Big Change','The {a} Life','30 Days of {a} {n}','How {a} People Win']},
  'Business':{a:['Lean','Bold','Smart','Hidden','Simple','Unfair','Quiet','Next','Real','Growth'],n:['Advantage','Playbook','Rules','Edge','Moves','Leaders','Systems','Customers','Profit','Strategy'],p:['The {a} {n}','{n}: A Field Guide','Built to {a}','The {n} Playbook','From Zero to {n}','The {a} Founder']},
  'Children':{a:['Little','Brave','Sleepy','Curious','Giant','Tiny','Happy','Grumpy','Magic','Wobbly'],n:['Elephant','Mango','Rain','Monkey','Kite','Star','Tiger','Train','Moon','Bus'],p:['The {a} {n}','{n} Goes to School','Where Is My {n}?','A {n} for Diwali','The {n} Who Could','Goodnight, {a} {n}']},
  'Memoir':{a:['Ordinary','Long','Borrowed','Second','Home','Small','Unlikely','Bitter','Sweet','Untold'],n:['Roads','Years','Kitchens','Journeys','Lives','Lessons','Seasons','Stories','Streets','Homes'],p:['{a} {n}','Notes from {a} {n}','The {n} I Left Behind','What I Learned on {a} {n}','My {a} Life','All the {a} {n}']},
};
export function TitleGenerator(){
  const [g,setG]=useState('Literary fiction');const [kw,setKw]=useState('');const [seed,setSeed]=useState(0);
  const [list,setList]=useState<string[]>([]);useEffect(()=>{const b=T[g];const words=kw.split(',').map(s=>s.trim()).filter(Boolean).map(s=>s[0].toUpperCase()+s.slice(1));const out=new Set<string>();let guard=0;while(out.size<12&&guard++<200){const n=words.length&&Math.random()<.5?pick(words):pick(b.n);out.add(pick(b.p).replace(/\{a\}/g,()=>pick(b.a)).replace(/\{n\}/g,()=>n))}setList([...out])},[g,kw,seed]);
  return <main className="public-page-body"><Head title="Book title generator." lead="Pick a genre and add a few words about your book. Use the ideas as a starting point and make them your own."/>
  <div className="calculator"><section className="panel"><div className="form-grid"><Field label="Genre"><select value={g} onChange={e=>setG(e.target.value)}>{Object.keys(T).map(k=><option key={k}>{k}</option>)}</select></Field><Field label="Words from your book (optional)" hint="Separate with commas, e.g. river, sister, Kolkata"><input value={kw} onChange={e=>setKw(e.target.value)}/></Field></div><button type="button" className="ost-btn" onClick={()=>setSeed(seed+1)}><RefreshCw size={16}/>More ideas</button></section>
  <section className="panel ost-list"><p className="eyebrow">TITLE IDEAS</p><ol>{list.map(t=><li key={t}>{t}</li>)}</ol></section></div>
  <Notes title="Before you choose"><p>Search your shortlist on Amazon and Google to see whether a well-known book already uses it. Titles cannot be copyrighted, but a distinct title is easier for readers to find. Say it out loud: readers should be able to remember it and spell it after hearing it once.</p></Notes>
  <Related skip="/tools/title-generator"/></main>;
}

/* ---------------- writing prompts */
const PROMPTS:Record<string,string[]>={
  'Fiction':['A letter arrives 20 years late. Who opens it?','Two strangers share an umbrella at a bus stop during the first monsoon rain.','Someone finds their grandmother’s diary and learns she had another name.','A shopkeeper notices the same customer buys one item every day at 4 pm.','The power goes out in a building during a wedding. Write the next hour.','A child is sure the family dog can talk, and is right.','A message in a train compartment changes a passenger’s plans.','Write a story that begins with a lie and ends with the truth.','Someone returns to their old school as a teacher.','A street vendor knows everyone’s secrets.'],
  'Memoir':['Describe the kitchen you grew up in, using every sense.','Write about a time you were sure you were right, and were not.','Who taught you something without meaning to?','Describe a journey you took alone for the first time.','What did your family argue about at the dinner table?','Write about an object you still keep, and why.','Describe the day you left home.','What did a festival look and smell like when you were ten?','Write a letter to yourself at 18.','Describe a smell that takes you straight back to childhood.'],
  'Poetry':['Write a poem using only words you heard today.','Write about rain without using the word rain.','Write a poem in the voice of a city.','Write a poem that is a list of things you have lost.','Write about your mother tongue.','Write a poem to a stranger you saw once.','Write a poem that begins with “I was told”.','Write about the colour of an hour.','Write a poem for someone who will read it in 50 years.','Write about a door.'],
  'Children':['A mango falls from a tree and wants to get back up.','A shy elephant joins a new school.','The moon goes missing one night.','A child and a grandparent swap jobs for a day.','A lost slipper goes on an adventure.','A monsoon cloud is afraid of thunder.','A bicycle that only goes backwards.','The night the toys hold a festival.','A tiger who is scared of cats.','A train that does not want to leave the station.'],
};
export function WritingPrompts(){
  const [k,setK]=useState('Fiction');const [i,setI]=useState(0);const list=PROMPTS[k];
  return <main className="public-page-body narrow-tool"><Head title="Writing & memoir prompts." lead="Stuck? Pick a kind of writing and take a prompt. Write for 15 minutes without stopping."/>
  <div className="ost-chips">{Object.keys(PROMPTS).map(c=><button type="button" key={c} className={c===k?'ost-chip on':'ost-chip'} onClick={()=>{setK(c);setI(Math.floor(Math.random()*PROMPTS[c].length))}}>{c}</button>)}</div>
  <section className="panel ost-prompt"><p className="eyebrow">YOUR PROMPT</p><h2>{list[i%list.length]}</h2><div className="ost-row"><button type="button" className="primary" onClick={()=>setI(i+1+Math.floor(Math.random()*(list.length-1)))}><RefreshCw size={16}/>Another prompt</button><CopyButton text={list[i%list.length]} label="Copy prompt"/></div></section>
  <Notes title="Make prompts work for you"><p>Set a timer and do not edit while you write. Many memoirs start as a pile of short prompted pieces that are later put in order. Keep everything you write: even the pieces you do not use teach you what your book is about.</p></Notes>
  <Related skip="/tools/writing-prompts"/></main>;
}

/* ---------------- picture book planner */
export function PictureBookPlanner(){
  const [pages,setPages]=useLocal<number>('osp-pb-pages',32);
  const front=pages===32?4:3;const spreads=Math.floor((pages-front)/2);
  const [text,setText]=useLocal<string[]>('osp-pb-text',[]);
  const words=text.join(' ').split(/\s+/).filter(Boolean).length;
  return <main className="public-page-body"><Head title="Kids' picture book planner." lead="Plan your picture book spread by spread. A spread is two facing pages, and the page turn is where the surprises go. Your plan is saved on this device."/>
  <section className="panel ost-block ost-noprint"><div className="ost-row"><Field label="Book length"><select value={pages} onChange={e=>setPages(Number(e.target.value))}><option value={24}>24 pages</option><option value={32}>32 pages (most common)</option></select></Field><p className="muted">{spreads} story spreads after {front} pages of title, copyright and dedication · {num(words)} words so far (aim for 300–800)</p><PrintButton/><button type="button" className="ost-btn" onClick={()=>setText([])}><Trash2 size={16}/>Clear</button></div></section>
  <section className="ost-spreads">{Array.from({length:spreads},(_,i)=><div key={i} className="ost-spread"><div className="ost-spread-head"><strong>Spread {i+1}</strong><span>pages {front+1+i*2}–{front+2+i*2}</span></div><textarea rows={4} placeholder={i===0?'Introduce your character and their world.':i===spreads-1?'The ending: a feeling, a twist or a quiet close.':i===Math.floor(spreads/2)?'The big turn: things go wrong or change.':'Text and picture notes for this spread'} value={text[i]||''} onChange={e=>{const t=[...text];t[i]=e.target.value;setText(t)}}/></div>)}</section>
  <Notes title="How picture books are built"><p>Picture books are printed on sheets that fold into multiples of 8 pages, which is why 24 and 32 pages are standard. Keep text short: the pictures tell half the story. End most spreads with a reason to turn the page, such as a question or a small cliffhanger.</p></Notes>
  <Cta title="Ready to publish your picture book?" body="We publish children’s books free, including an ISBN, and you keep 100% of royalties." href="/free-publishing" label="Publish for free"/>
  <Related skip="/tools/picture-book-planner"/></main>;
}

/* ---------------- readability */
function syllables(w:string){w=w.toLowerCase().replace(/[^a-z]/g,'');if(w.length<=3)return 1;w=w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/,'').replace(/^y/,'');const m=w.match(/[aeiouy]{1,2}/g);return m?m.length:1}
export function Readability(){
  const [t,setT]=useState('');
  const r=useMemo(()=>{const sents=t.split(/(?<=[.!?])\s+/).map(s=>s.trim()).filter(s=>/[a-zA-Z]/.test(s));const words=t.match(/[A-Za-z’']+/g)||[];if(words.length<20||!sents.length)return null;const syl=words.reduce((a,w)=>a+syllables(w),0);const ease=206.835-1.015*(words.length/sents.length)-84.6*(syl/words.length);const grade=0.39*(words.length/sents.length)+11.8*(syl/words.length)-15.59;const long=sents.filter(s=>(s.match(/\S+/g)||[]).length>25);const passive=sents.filter(s=>/\b(am|is|are|was|were|be|been|being)\s+\w+(ed|en)\b/i.test(s));const adverbs=words.filter(w=>/ly$/i.test(w)&&w.length>4).length;return {words:words.length,sents:sents.length,ease:Math.round(ease),grade:Math.max(1,Math.round(grade)),long,passive,adverbs,minutes:Math.max(1,Math.round(words.length/230))}},[t]);
  const label=(e:number)=>e>=80?'Very easy':e>=70?'Easy':e>=60?'Plain English':e>=50?'Fairly hard':e>=30?'Hard':'Very hard';
  return <main className="public-page-body"><Head title="Readability checker." lead="Paste a chapter or a page. See how easy it is to read, and which sentences to look at again. Nothing you paste leaves your browser."/>
  <div className="calculator"><section className="panel"><textarea className="ost-big" rows={16} placeholder="Paste at least a paragraph of English text…" value={t} onChange={e=>setT(e.target.value)}/></section>
  <section className="panel calculator-result"><p className="eyebrow">READING EASE</p>{!r?<><h2>—</h2><p>Paste at least 20 words.</p></>:<><h2>{r.ease}</h2><p>{label(r.ease)} · about school grade {r.grade}</p><hr/><p>{num(r.words)} words · {r.sents} sentences · about {r.minutes} min to read</p><p>{r.long.length} long sentences · {r.passive.length} possibly passive · {r.adverbs} -ly adverbs</p></>}</section></div>
  {r&&(r.long.length>0||r.passive.length>0)&&<section className="panel ost-block">{r.long.length>0&&<><h3>Long sentences (over 25 words)</h3><ul className="ost-flag">{r.long.slice(0,8).map((s,i)=><li key={i}>{s}</li>)}</ul></>}{r.passive.length>0&&<><h3>Possibly passive</h3><ul className="ost-flag">{r.passive.slice(0,8).map((s,i)=><li key={i}>{s}</li>)}</ul></>}</section>}
  <Notes title="How to read the score"><p>The reading ease score (Flesch) runs from 0 to 100: higher is easier. Most popular fiction scores 70–80, and most non-fiction 50–70. Children’s books should score higher still. The score only counts sentence and word length, so treat it as a guide, not a grade.</p></Notes>
  <Related skip="/tools/readability"/></main>;
}
