'use client';
import React,{useEffect,useMemo,useRef,useState} from 'react';
import {Download} from 'lucide-react';
import qrcode from '../../lib/vendor/qrcode-generator.js';
import {Field,CopyButton,PrintButton,Cta,Related,Head,Notes,downloadBlob} from './shared';

/* ---------------- blurb builder */
export function BlurbBuilder(){
  const [v,setV]=useState({hook:'',who:'',want:'',obstacle:'',stakes:'',question:'',comps:'',kind:'fiction'});
  const set=(k:string)=>(e:any)=>setV({...v,[k]:e.target.value});
  const fiction=v.kind==='fiction';
  const blurb=fiction?[v.hook,[v.who,v.want].filter(Boolean).join(' '),[v.obstacle,v.stakes].filter(Boolean).join(' '),v.question,v.comps?`Perfect for readers of ${v.comps}.`:''].filter(Boolean).join('\n\n')
    :[v.hook,v.who?`If you are ${v.who}, this book is for you.`:'',v.want?`In this book you will learn ${v.want}.`:'',v.obstacle?`Inside: ${v.obstacle}.`:'',v.stakes,v.comps?`For readers of ${v.comps}.`:''].filter(Boolean).join('\n\n');
  const words=(blurb.match(/\S+/g)||[]).length;
  const F=fiction?[['hook','Hook: one line that grabs attention','The year the river rose, Meera stopped speaking.'],['who','Who is your main character?','Meera, a 14-year-old in a fishing village near Puri,'],['want','What do they want?','wants only to find her missing father.'],['obstacle','What stands in their way?','But the village elders say he drowned, and someone is lying.'],['stakes','What happens if they fail?','If she cannot uncover the truth before the next storm, she will lose her home too.'],['question','End on a question or promise','What does the river remember that the village wants to forget?'],['comps','Comparable books or authors (optional)','Anita Desai and Delia Owens']]
    :[['hook','Hook: the problem your reader has','Most first-time authors spend more on publishing than they ever earn back.'],['who','Who is it for?','a first-time author in India'],['want','What will they learn? (a short list)','how to edit, design, print and sell your book for little or no money'],['obstacle','What is inside?','checklists, real costs and 30 worked examples'],['stakes','Why you? (your credibility)','Written by an editor who has helped publish 200 books.'],['question','—',''],['comps','Comparable books (optional)','Atomic Habits']];
  return <main className="public-page-body"><Head title="Book blurb builder." lead="Answer a few questions and get a back-cover blurb and store description. Aim for 150–200 words."/>
  <div className="calculator"><section className="panel"><div className="ost-chips">{['fiction','non-fiction'].map(k=><button type="button" key={k} className={v.kind===k?'ost-chip on':'ost-chip'} onClick={()=>setV({...v,kind:k})}>{k==='fiction'?'Fiction':'Non-fiction'}</button>)}</div><div className="form-grid ost-1">{F.filter(f=>f[1]!=='—').map(([k,l,ph])=><Field key={k} label={l}><textarea rows={2} placeholder={ph} value={(v as any)[k]} onChange={set(k)}/></Field>)}</div></section>
  <section className="panel ost-preview"><p className="eyebrow">YOUR BLURB · {words} WORDS</p><pre>{blurb||'Your blurb appears here as you type.'}</pre><CopyButton text={blurb}/>{words>220&&<p className="ost-warn">Over 220 words: try trimming. Readers decide in seconds.</p>}</section></div>
  <Notes title="What makes a blurb work"><p>Lead with the hook, not the backstory. Name one character and one problem. Do not give away the ending. For non-fiction, talk about the reader’s problem before you talk about yourself. Read it aloud: if you run out of breath, cut.</p></Notes>
  <Related skip="/tools/blurb-builder"/></main>;
}

/* ---------------- author bio */
export function AuthorBio(){
  const [v,setV]=useState({name:'',city:'',job:'',books:'',genre:'',award:'',fun:'',site:''});const set=(k:string)=>(e:any)=>setV({...v,[k]:e.target.value});
  const n=v.name||'[Your name]';
  const short=[`${n} is ${v.genre?`a ${v.genre} writer`:'a writer'}${v.city?` from ${v.city}`:''}.`,v.books?`${v.books}`:''].filter(Boolean).join(' ');
  const medium=[short,v.job?`When not writing, ${n.split(' ')[0]} works as ${v.job}.`:'',v.award,v.site?`Find more at ${v.site}.`:''].filter(Boolean).join(' ');
  const long=[medium,v.fun].filter(Boolean).join(' ');
  return <main className="public-page-body"><Head title="Author bio generator." lead="Fill in a few details and copy a short, medium or long author bio in the third person."/>
  <div className="calculator"><section className="panel"><div className="form-grid">
    <Field label="Your name"><input value={v.name} onChange={set('name')}/></Field>
    <Field label="Where you live or grew up"><input value={v.city} onChange={set('city')} placeholder="Pune"/></Field>
    <Field label="Kind of writing"><input value={v.genre} onChange={set('genre')} placeholder="crime fiction"/></Field>
    <Field label="Day job (optional)"><input value={v.job} onChange={set('job')} placeholder="a school teacher"/></Field>
    <Field label="Your books (a sentence)"><input value={v.books} onChange={set('books')} placeholder="Her debut novel, The Salt Line, came out in 2026."/></Field>
    <Field label="Award or credential (optional)"><input value={v.award} onChange={set('award')}/></Field>
    <Field label="Something personal (optional)"><input value={v.fun} onChange={set('fun')} placeholder="She lives with two cats and too many notebooks."/></Field>
    <Field label="Website or social handle (optional)"><input value={v.site} onChange={set('site')}/></Field>
  </div></section>
  <section className="panel ost-preview">{[['SHORT (store and social)',short],['MEDIUM (back cover)',medium],['LONG (website and press)',long]].map(([k,t])=><div key={k} className="ost-bio"><p className="eyebrow">{k}</p><pre>{t}</pre><CopyButton text={t}/></div>)}</section></div>
  <Notes title="Bio tips"><p>Write in the third person for covers and stores. Keep the short version under 50 words. Mention only what helps a reader trust you or warm to you. Update it with each new book.</p></Notes>
  <Related skip="/tools/author-bio"/></main>;
}

/* ---------------- launch plan */
const CH:Record<string,string>={insta:'Instagram',whatsapp:'WhatsApp',email:'Email list',events:'Events and book fairs',ads:'Amazon ads',press:'Local press and bloggers'};
export function LaunchPlan(){
  const def=new Date(Date.now()+30*864e5).toISOString().slice(0,10);
  const [date,setDate]=useState(def);const [budget,setBudget]=useState('0');const [ch,setCh]=useState<string[]>(['insta','whatsapp']);
  const plan=useMemo(()=>{const L=new Date(date+'T00:00:00').getTime();const has=(k:string)=>ch.includes(k);const b=Number(budget)||0;const items:[number,string][]=[
    [-30,'Finalise your blurb, author bio and author photo'],[-28,'Make a 3D mockup and quote cards from your book'],[-25,'List 20 people who will read an early copy and post a review'],[-21,'Send early copies (PDF or print) to your review list'],
    ...(has('insta')?[[-20,'Instagram: reveal the cover with a short story behind it'],[-14,'Instagram: post a quote card'],[-7,'Instagram: a reel of you with the proof copy'],[-1,'Instagram: countdown story with the buy link']] as [number,string][]:[]),
    ...(has('whatsapp')?[[-10,'WhatsApp: tell your close contacts the date, ask them to save it'],[0,'WhatsApp: send the buy link with a personal note (not a group blast)']] as [number,string][]:[]),
    ...(has('email')?[[-14,'Email: announce the date and invite readers to the launch'],[0,'Email: “It’s out today” with the buy link'],[7,'Email: thank readers and ask for reviews']] as [number,string][]:[]),
    ...(has('press')?[[-18,'Pitch 10 local newspapers, bloggers and BookTok/Bookstagram creators'],[-5,'Follow up with anyone who has not replied']] as [number,string][]:[]),
    ...(has('events')?[[-21,'Book a launch: a café, library, college or book fair stall'],[3,'Hold your launch event; take photos for social media']] as [number,string][]:[]),
    ...(has('ads')&&b>0?[[2,`Start Amazon ads on 10–20 keywords, about ₹${Math.max(100,Math.round(b/30))} a day`],[16,'Check ads: pause keywords with clicks and no sales']] as [number,string][]:[]),
    [0,'Launch day: post everywhere, reply to every message'],[5,'Share your first reviews'],[10,'Ask readers who finished the book for a review'],[14,'Post a behind-the-scenes story about writing the book'],[21,'Run a small giveaway or a reading in a local group'],[30,'Look at what worked; plan the next month'],
  ];return items.sort((a,b)=>a[0]-b[0]).map(([d,t])=>({d,t,date:new Date(L+d*864e5)}))},[date,budget,ch]);
  const fmt=(d:Date)=>d.toLocaleDateString('en-IN',{day:'numeric',month:'short'});
  const text=plan.map(p=>`${fmt(p.date)} (${p.d===0?'launch day':p.d<0?`${-p.d} days before`:`${p.d} days after`}): ${p.t}`).join('\n');
  return <main className="public-page-body"><Head title="Book launch & 30-day marketing plan." lead="Pick your launch date, budget and channels for a day-by-day plan, from a month before launch to a month after."/>
  <section className="panel ost-block ost-noprint"><div className="form-grid ost-4"><Field label="Launch date"><input type="date" value={date} onChange={e=>setDate(e.target.value)}/></Field><Field label="Ad budget for the month (₹)"><input type="number" min={0} step={500} value={budget} onChange={e=>setBudget(e.target.value)}/></Field></div><p className="ost-label">Channels you will use</p><div className="ost-chips">{Object.entries(CH).map(([k,l])=><button type="button" key={k} className={ch.includes(k)?'ost-chip on':'ost-chip'} onClick={()=>setCh(ch.includes(k)?ch.filter(x=>x!==k):[...ch,k])}>{l}</button>)}</div></section>
  <section className="panel ost-block"><ol className="ost-timeline">{plan.map((p,i)=><li key={i} className={p.d===0?'on':''}><span>{fmt(p.date)}</span><strong>{p.t}</strong></li>)}</ol><div className="ost-row ost-noprint"><CopyButton text={text} label="Copy plan"/><PrintButton/></div></section>
  <Notes title="Keep it personal"><p>For a first book, personal messages to people who know you sell more copies than ads. Ask each early reader directly for a review: reviews help every later sale.</p></Notes>
  <Related skip="/tools/launch-plan"/></main>;
}

/* ---------------- quote card */
const THEMES=[['#1E3A2B','#F6F1E3'],['#F6F1E3','#201F18'],['#7a2e2e','#fff4e6'],['#203a5c','#ffffff'],['#000000','#f5d76e']];
export function QuoteCard(){
  const [q,setQ]=useState('The river remembers everything we choose to forget.');const [by,setBy]=useState('Meera Rao, The Salt Line');const [t,setT]=useState(0);const [fmt,setFmt]=useState('square');const [cover,setCover]=useState<HTMLImageElement|null>(null);const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{const c=ref.current;if(!c)return;const W=1080,H=fmt==='square'?1080:1920;c.width=W;c.height=H;const x=c.getContext('2d')!;const [bg,fg]=THEMES[t];x.fillStyle=bg;x.fillRect(0,0,W,H);
    let top=H*0.18;if(cover){const ch=fmt==='square'?300:520,cw=ch*cover.width/cover.height;x.save();x.shadowColor='rgba(0,0,0,.35)';x.shadowBlur=30;x.drawImage(cover,(W-cw)/2,fmt==='square'?60:160,cw,ch);x.restore();top=(fmt==='square'?60:160)+ch+80}
    x.fillStyle=fg;x.textAlign='center';let fs=q.length>160?44:q.length>90?54:64;x.font=`italic ${fs}px Georgia`;
    const lines:string[]=[];let line='';for(const w of `“${q}”`.split(' ')){const tryL=line?line+' '+w:w;if(x.measureText(tryL).width>W-180){lines.push(line);line=w}else line=tryL}lines.push(line);
    const lh=fs*1.35;const blockH=lines.length*lh;let y=cover?top:Math.max(top,(H-blockH)/2);lines.forEach(l=>{x.fillText(l,W/2,y+fs);y+=lh});
    x.font='30px Arial';x.globalAlpha=.85;x.fillText('— '+by,W/2,y+70);x.globalAlpha=.55;x.font='24px Arial';x.fillText('openshelfpress.com',W/2,H-50);x.globalAlpha=1;
  },[q,by,t,fmt,cover]);
  const load=(f?:File)=>{if(!f)return;const r=new FileReader();r.onload=()=>{const i=new Image();i.onload=()=>setCover(i);i.src=String(r.result)};r.readAsDataURL(f)};
  return <main className="public-page-body"><Head title="Book quote card maker." lead="Turn a favourite line from your book into an image for Instagram, WhatsApp status or a post."/>
  <div className="calculator"><section className="panel"><div className="form-grid ost-1"><Field label="Quote"><textarea rows={4} maxLength={260} value={q} onChange={e=>setQ(e.target.value)}/></Field><Field label="Author and book"><input value={by} onChange={e=>setBy(e.target.value)}/></Field><Field label="Size"><select value={fmt} onChange={e=>setFmt(e.target.value)}><option value="square">Square post (1080 × 1080)</option><option value="story">Story / status (1080 × 1920)</option></select></Field><Field label="Book cover (optional)"><input type="file" accept="image/*" onChange={e=>load(e.target.files?.[0])}/></Field></div><p className="ost-label">Colours</p><div className="ost-chips">{THEMES.map((th,i)=><button type="button" key={i} className={i===t?'ost-swatch on':'ost-swatch'} style={{background:th[0],color:th[1]}} onClick={()=>setT(i)}>Aa</button>)}</div><button type="button" className="primary" onClick={()=>ref.current?.toBlob(b=>b&&downloadBlob(b,'quote-card.png','image/png'))}><Download size={16}/>Download PNG</button></section>
  <section className="panel"><canvas ref={ref} className="ost-canvas"/></section></div>
  <Notes title="Pick the right line"><p>Short lines work best: one or two sentences that make sense on their own, without spoilers. Post one a week before launch, and add the buy link in your caption or bio.</p></Notes>
  <Related skip="/tools/quote-card"/></main>;
}

/* ---------------- QR code */
export function QrCode(){
  const [url,setUrl]=useState('https://openshelfpress.com/bookstore');const [label,setLabel]=useState('Scan to buy the book');
  const svg=useMemo(()=>{try{const q=qrcode(0,'M');q.addData(url||' ');q.make();const n=q.getModuleCount(),cell=10,m=4*cell,size=n*cell+2*m,lab=label?40:0;let r='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))r+=`<rect x="${m+x*cell}" y="${m+y*cell}" width="${cell}" height="${cell}"/>`;const esc=label.replace(/[<&>]/g,(c:string)=>({'<':'&lt;','>':'&gt;','&':'&amp;'} as any)[c]);return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size+lab}" viewBox="0 0 ${size} ${size+lab}"><rect width="100%" height="100%" fill="#fff"/><g fill="#000">${r}</g>${label?`<text x="${size/2}" y="${size+14}" font-family="Arial" font-size="22" text-anchor="middle">${esc}</text>`:''}</svg>`}catch{return ''}},[url,label]);
  const png=()=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=i.width*3;c.height=i.height*3;const x=c.getContext('2d')!;x.imageSmoothingEnabled=false;x.drawImage(i,0,0,c.width,c.height);c.toBlob(b=>b&&downloadBlob(b,'book-qr-code.png','image/png'))};i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)};
  return <main className="public-page-body"><Head title="Book QR code generator." lead="Make a QR code that opens your book’s page, for posters, bookmarks, visiting cards and the back cover."/>
  <div className="calculator"><section className="panel"><div className="form-grid ost-1"><Field label="Link" hint="Your Open Shelf Press book page, an Amazon link or a Books2Read link."><input value={url} onChange={e=>setUrl(e.target.value)}/></Field><Field label="Text under the code (optional)"><input value={label} onChange={e=>setLabel(e.target.value)}/></Field></div><div className="ost-row"><button type="button" className="primary" onClick={()=>downloadBlob(svg,'book-qr-code.svg','image/svg+xml')}><Download size={16}/>SVG</button><button type="button" className="ost-btn" onClick={png}><Download size={16}/>PNG</button></div></section>
  <section className="panel calculator-result"><div className="ost-barcode" dangerouslySetInnerHTML={{__html:svg}}/></section></div>
  <Notes title="Printing QR codes"><p>Print it at least 2 × 2 cm, dark on a light background, and test it with your phone before printing a batch. Short links make simpler, easier-to-scan codes.</p></Notes>
  <Related skip="/tools/qr-code"/></main>;
}

/* ---------------- review requests */
const REVIEW_T:[string,string][]=[
  ['Friend or family (WhatsApp)','Hi {name}! Thank you so much for buying {title}. It means a lot. When you finish it, could you leave a short review on {store}? Even two lines helps other readers find it. Here is the link: {link}'],
  ['Early reader (email)','Subject: A free early copy of {title}\n\nHi {name},\n\nMy book {title} comes out on {date}. I would love to send you a free early copy in exchange for an honest review on {store} around launch. There is no obligation to be kind, only to be honest.\n\nWould you like a PDF or a printed copy?\n\nThank you,\n{author}'],
  ['Book blogger or creator','Subject: Review copy: {title} ({genre})\n\nHi {name},\n\nI enjoyed your recent post on {recent}. I am the author of {title}, a {genre} novel that I think your readers may like: {oneline}\n\nWould you be open to a free review copy? I am happy to send a printed copy anywhere in India.\n\nThanks for your time,\n{author}\n{link}'],
  ['Follow-up after a sale','Hi {name}, I hope you are enjoying {title}! If you have finished it, a quick review on {store} would really help: {link}. Thank you for reading.'],
];
export function ReviewRequests(){
  const [v,setV]=useState({name:'',title:'',author:'',store:'Amazon',link:'',date:'',genre:'',recent:'',oneline:''});const set=(k:string)=>(e:any)=>setV({...v,[k]:e.target.value});
  const fill=(t:string)=>t.replace(/\{(\w+)\}/g,(_,k)=>(v as any)[k]||`[${k}]`);
  return <main className="public-page-body"><Head title="Review request templates." lead="Ready-to-send messages asking readers, friends and creators for reviews. Fill in your details once and copy any template."/>
  <section className="panel ost-block"><div className="form-grid ost-4">{[['title','Book title'],['author','Your name'],['name','Reader’s name'],['store','Review site'],['link','Review link'],['date','Launch date'],['genre','Genre'],['oneline','One-line pitch']].map(([k,l])=><Field key={k} label={l}><input value={(v as any)[k]} onChange={set(k)}/></Field>)}</div></section>
  {REVIEW_T.map(([k,t])=><section key={k} className="panel ost-block ost-preview"><p className="eyebrow">{k}</p><pre>{fill(t)}</pre><CopyButton text={fill(t)}/></section>)}
  <Notes title="Asking the right way"><p>Ask people one by one, never in a group blast. Ask for an honest review, not a good one. Never pay for reviews or swap reviews with other authors: stores remove them and may penalise your book.</p></Notes>
  <Related skip="/tools/review-requests"/></main>;
}

/* ---------------- book fairs */
const FAIRS:[string,string,string,string,boolean][]=[
  ['New Delhi World Book Fair','16–24 January 2027','Bharat Mandapam, New Delhi','https://nbtindia.gov.in',true],
  ['International Kolkata Book Fair (50th edition)','22 January – 3 February 2027','Boimela Prangan, Central Park Mela Ground, Bidhannagar (Salt Lake), Kolkata','https://ikbf2027.org',true],
  ['Jaipur Literature Festival','Usually late January','Jaipur','https://jaipurliteraturefestival.org',false],
  ['Chennai Book Fair (BAPASI)','7–19 January 2027','Chennai','https://bapasi.com',true],
  ['Kerala Literature Festival','Usually January','Kozhikode','https://keralaliteraturefestival.com',false],
  ['Tata Literature Live!','Usually November','Mumbai','https://www.tataliteraturelive.com',false],
  ['Bangalore Literature Festival','4–5 December 2027','Bengaluru','https://bangaloreliteraturefestival.org',true],
  ['Hyderabad Book Fair','Usually December','Hyderabad','https://www.hyderabadbookfair.com',false],
  ['Pune Book Festival','Usually December','Pune','https://www.punebookfestival.com',false],
];
export function BookFairs(){
  return <main className="public-page-body"><Head title="India book fair & literature festival calendar 2027." lead="Book fairs and festivals worth planning a launch, a signing or a stall around."/>
  <section className="ost-table-wrap"><table className="ost-table"><thead><tr><th>Event</th><th>Dates</th><th>Where</th><th>Website</th></tr></thead><tbody>{FAIRS.map(f=><tr key={f[0]} className={f[4]?'on':''}><td>{f[0]}</td><td>{f[1]}{f[4]&&<small>Announced by organisers</small>}</td><td>{f[2]}</td><td><a href={f[3]} target="_blank" rel="noopener">Official site</a></td></tr>)}</tbody></table></section>
  <Notes title="Using fairs for your book"><p>Highlighted dates are confirmed for 2027. Others are typical months: check the official site before you plan. Many publishers and author groups share stall space, which is far cheaper than your own stall. Plan your print run with the <a href="/tools/author-copies">author copies tool</a> and work back from the date with the <a href="/tools/publishing-timeline">timeline planner</a>.</p></Notes>
  <Related skip="/tools/book-fairs"/></main>;
}
