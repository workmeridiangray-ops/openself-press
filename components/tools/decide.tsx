'use client';
import React,{useState} from 'react';
import {Download} from 'lucide-react';
import {SIZES,Field,Cta,Related,Head,Notes,num,rupees,inr,estimatePrint,downloadBlob,type Size} from './shared';

/* ---------------- publisher comparison */
export function PublisherComparison(){
  const [size,setSize]=useState<Size>('A5');const [pages,setPages]=useState('200');const [mrp,setMrp]=useState('299');const [d,setD]=useState('40');
  const p=Number(pages),m=Number(mrp),dist=Number(d)/100;const pc=estimatePrint(size,Math.max(24,p),1);const print=pc==null?null:pc/100;
  const ok=print!=null&&m>0&&dist>=0&&dist<1;
  const r=(x:number)=>ok?rupees(Math.max(0,x)):'—';const loss=(x:number)=>ok&&x<0;
  const rows:{name:string,upfront:string,own:[string,number|null],dist:[string,number|null],note:string}[]=ok?[
    {name:'Open Shelf Press (free publishing)',upfront:'₹0',own:['Our bookstore: MRP − printing',m-print!],dist:['Other stores: MRP − store share − printing',m-m*dist-print!],note:'You keep 100% of what is left. Free ISBN included.'},
    {name:'Pothi.com',upfront:'₹0 for standard publishing; paid distribution and services extra',own:['Pothi store: 50% of (MRP − printing)',0.5*(m-print!)],dist:['Distribution: 80% of (MRP − margin − printing)',0.8*(m-m*dist-print!)],note:'Split as stated on Pothi’s own FAQ.'},
    {name:'Amazon KDP (paperback)',upfront:'₹0',own:['Amazon: 60% of MRP − printing',0.6*m-print!],dist:['Not applicable',null],note:'KDP offers a 50% or 60% rate depending on price and marketplace. Uses KDP’s print cost, not ours.'},
    {name:'Notion Press (managed plans)',upfront:'₹35,990 – ₹1,99,990 + GST',own:['See their royalty calculator',null],dist:['See their royalty calculator',null],note:'Self-serve route is free to start; India distribution is a ₹6,000 add-on.'},
  ]:[];
  return <main className="public-page-body"><Head title="Publisher cost comparison for Indian authors." lead="Compare what you pay upfront and what you earn per copy at Open Shelf Press, Pothi, Amazon KDP and Notion Press, for the same book."/>
  <section className="panel ost-block"><div className="form-grid ost-4">
    <Field label="Trim size"><select value={size} onChange={e=>setSize(e.target.value as Size)}>{SIZES.map(s=><option key={s.id} value={s.id}>{s.label}</option>)}</select></Field>
    <Field label="Pages"><input type="number" min={24} max={2000} value={pages} onChange={e=>setPages(e.target.value)}/></Field>
    <Field label="MRP (₹)"><input type="number" min={1} value={mrp} onChange={e=>setMrp(e.target.value)}/></Field>
    <Field label="Store / distribution share (%)" hint="An example rate to compare like with like. Real rates differ by store."><input type="number" min={0} max={90} value={d} onChange={e=>setD(e.target.value)}/></Field>
  </div><p className="muted">Printing used for every row: {print==null?'—':rupees(print)} per copy (our black-and-white estimate), so you compare the deal, not the printer.</p></section>
  {ok&&<section className="ost-table-wrap"><table className="ost-table"><thead><tr><th>Publisher</th><th>Upfront cost</th><th>Own store, per copy</th><th>Other stores, per copy</th><th>Note</th></tr></thead><tbody>{rows.map(x=><tr key={x.name} className={x.name.startsWith('Open Shelf')?'on':''}><td>{x.name}</td><td>{x.upfront}</td><td>{x.own[1]==null?x.own[0]:<>{r(x.own[1])}{loss(x.own[1])&&' (loss)'}<small>{x.own[0]}</small></>}</td><td>{x.dist[1]==null?x.dist[0]:<>{r(x.dist[1])}{loss(x.dist[1])&&' (loss)'}<small>{x.dist[0]}</small></>}</td><td>{x.note}</td></tr>)}</tbody></table></section>}
  <Notes title="How to read this"><p>This compares the royalty rules each publisher publishes, applied to one book. Real figures differ: each company has its own print prices, store discounts, minimum prices and add-ons. Prices and rules were checked in December 2026 from each company’s own pages and change over time, so confirm on their sites before you decide.</p><p>Sources: Pothi.com FAQ on printing and royalty; Amazon KDP help on paperback and ebook royalties; Notion Press plan pages as reported in December 2026.</p></Notes>
  <Cta title="Keep 100% of your royalty" body="Publish free with Open Shelf Press. No upfront fee, free ISBN, and every rupee after store charges goes to you." href="/free-publishing" label="Publish for free"/>
  <Related skip="/tools/publisher-comparison"/></main>;
}

/* ---------------- publishing timeline */
const STEPS:Record<string,[string,number][]>={
  free:[['Finish your final draft',0],['Self-edit and get 2–3 beta readers',21],['Format the inside with our Word template',7],['Prepare a print-ready cover',14],['Apply for free publishing and send files',3],['File check, ISBN and proof (7–15 days)',15],['Pre-launch: announce, collect early reviews',21],['Launch day',0]],
  self:[['Finish your final draft',0],['Self-edit and beta readers',21],['Formatting pass (Self-Publish Plus)',10],['Cover ready',14],['Submit files and choose stores',3],['File check, ISBN and proof',15],['Pre-launch marketing',21],['Launch day',0]],
  expert:[['Finish your final draft',0],['Professional editing',35],['Cover design',21],['Typesetting and proofreading',14],['ISBN, metadata and store setup',7],['Proof copy and corrections',10],['Pre-launch marketing campaign',28],['Launch day',0]],
};
export function PublishingTimeline(){
  const def=new Date(Date.now()+120*864e5).toISOString().slice(0,10);
  const [launch,setLaunch]=useState(def);const [route,setRoute]=useState('free');
  const steps=STEPS[route];const end=new Date(launch+'T00:00:00');let t=end.getTime();const out:{name:string,date:Date}[]=[];
  for(let i=steps.length-1;i>=0;i--){out.unshift({name:steps[i][0],date:new Date(t)});t-=steps[i][1]*864e5}
  const start=out[0].date;const late=start.getTime()<Date.now()-864e5;
  const fmt=(d:Date)=>d.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
  const ics=()=>{const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Open Shelf Press//Timeline//EN',...out.map((o,i)=>{const d=o.date.toISOString().slice(0,10).replace(/-/g,'');return ['BEGIN:VEVENT',`UID:osp-${d}-${i}@openshelfpress.com`,`DTSTAMP:${new Date().toISOString().replace(/[-:]/g,'').slice(0,15)}Z`,`DTSTART;VALUE=DATE:${d}`,`SUMMARY:${o.name}`,'END:VEVENT'].join('\r\n')}),'END:VCALENDAR'];downloadBlob(lines.join('\r\n'),'book-launch-timeline.ics','text/calendar')};
  return <main className="public-page-body"><Head title="Publishing timeline planner." lead="Pick your launch date and route. We work backwards to show when each step needs to start."/>
  <section className="panel ost-block"><div className="form-grid ost-4"><Field label="Launch date"><input type="date" value={launch} onChange={e=>setLaunch(e.target.value)}/></Field><Field label="Route"><select value={route} onChange={e=>setRoute(e.target.value)}><option value="free">Free publishing</option><option value="self">Self-Publish Plus</option><option value="expert">Expert package</option></select></Field></div>{late&&<p className="ost-warn">The first step should have started on {fmt(start)}. Choose a later launch date or a faster route.</p>}</section>
  <section className="panel ost-block"><ol className="ost-timeline">{out.map((o,i)=><li key={i}><span>{fmt(o.date)}</span><strong>{o.name}</strong></li>)}</ol><button type="button" className="ost-btn" onClick={ics}><Download size={16}/>Add to my calendar (.ics)</button></section>
  <Notes title="Plan around a big date"><p>Launching at a book fair or festival? See the <a href="/tools/book-fairs">India book fair calendar</a>. Leave extra time around Diwali and year-end, when printers and couriers are busiest.</p></Notes>
  <Related skip="/tools/publishing-timeline"/></main>;
}

/* ---------------- where to sell */
const STORES:[string,string,string,string][]=[
  ['Amazon','Paperback and Kindle ebook','India and worldwide','The biggest bookstore in India for both print and ebooks.'],
  ['Kindle','Ebook','Worldwide','Kindle ebooks and Kindle Unlimited readers.'],
  ['Google Play Books','Ebook','Worldwide, including India','Popular on Android phones.'],
  ['Apple Books','Ebook','Worldwide','iPhone, iPad and Mac readers.'],
  ['Rakuten Kobo','Ebook','Worldwide, strong in Canada, Japan, Europe','Also supplies many library and partner stores.'],
  ['Barnes & Noble','Ebook (Nook)','USA','The largest US bookstore chain’s ebook store.'],
  ['Everand','Ebook subscription','Worldwide','Readers pay a subscription; you earn per read.'],
  ['Bookshop.org','Print','USA and UK','Supports independent bookshops.'],
  ['OverDrive','Library ebooks','Worldwide','Lets public and school libraries lend your ebook (Libby app).'],
  ['hoopla','Library ebooks','USA and Canada','Library lending, paid per borrow.'],
  ['BorrowBox','Library ebooks','UK, Ireland, Australia','Library lending.'],
  ['cloudLibrary','Library ebooks','USA, Canada and others','Library lending.'],
  ['Tolino','Ebook','Germany and Europe','A major German ebook platform.'],
  ['Vivlio','Ebook','France','French ebook retailer.'],
  ['Gardners','Print and ebook wholesale','UK','Supplies bookshops and online stores.'],
  ['Smashwords','Ebook','Worldwide','Ebook store now part of Draft2Digital.'],
  ['Fable','Ebook','Worldwide','A social reading and book-club app.'],
  ['Books2Read','Universal link','Worldwide','One link that sends readers to their favourite store.'],
];
export function WhereToSell(){
  const [q,setQ]=useState('');const list=STORES.filter(s=>(s.join(' ')).toLowerCase().includes(q.toLowerCase()));
  return <main className="public-page-body"><Head title="Where can I sell my book?" lead={`Free publishing with Open Shelf Press lists your book on ${STORES.length} stores and library platforms. Here is what each one reaches.`}/>
  <section className="panel ost-block ost-noprint"><Field label="Filter"><input placeholder="e.g. library, ebook, USA" value={q} onChange={e=>setQ(e.target.value)}/></Field></section>
  <section className="ost-table-wrap"><table className="ost-table"><thead><tr><th>Store</th><th>Formats</th><th>Where</th><th>Why it matters</th></tr></thead><tbody>{list.map(s=><tr key={s[0]}><td>{s[0]}</td><td>{s[1]}</td><td>{s[2]}</td><td>{s[3]}</td></tr>)}</tbody></table></section>
  <Notes title="Good to know"><p>Ebook stores reach readers in many countries at no printing cost. Library platforms pay you when libraries buy or lend your book. Paperbacks in India sell mostly through Amazon and our own bookstore.</p></Notes>
  <Cta title="Get on all of them, free" body="Free publishing includes distribution to every store above." href="/free-publishing" label="Publish for free"/>
  <Related skip="/tools/where-to-sell"/></main>;
}

/* ---------------- author copies */
export function AuthorCopies(){
  const [size,setSize]=useState<Size>('A5');const [pages,setPages]=useState('200');const [copies,setCopies]=useState('25');const [pin,setPin]=useState('');const [ship,setShip]=useState<any>(null);const [busy,setBusy]=useState(false);
  const c=Math.max(1,Math.min(500,Number(copies)||1));const unit=estimatePrint(size,Math.max(24,Number(pages)||24),c);
  const check=async()=>{if(!/^\d{6}$/.test(pin)){setShip({ok:false,error:'Enter a 6-digit PIN code.'});return}if(c>50){setShip({ok:false,error:'For more than 50 copies we quote delivery by email, as it goes as a bulk parcel.'});return}setBusy(true);try{const r=await fetch(`/api/shipping?pin=${pin}&qty=${c}`);setShip(await r.json())}catch{setShip({ok:false,error:'Could not reach the courier. Try again.'})}setBusy(false)};
  return <main className="public-page-body"><Head title="Author copies & bulk printing cost." lead="See what your own copies cost to print, from one copy up to 500, and what delivery costs to your PIN code."/>
  <div className="calculator"><section className="panel"><div className="form-grid">
    <Field label="Trim size"><select value={size} onChange={e=>setSize(e.target.value as Size)}>{SIZES.map(s=><option key={s.id} value={s.id}>{s.label} — {s.mm}</option>)}</select></Field>
    <Field label="Pages"><input type="number" min={24} max={2000} value={pages} onChange={e=>setPages(e.target.value)}/></Field>
    <Field label="Copies"><input type="number" min={1} max={500} value={copies} onChange={e=>setCopies(e.target.value)}/></Field>
    <Field label="Delivery PIN code"><input inputMode="numeric" maxLength={6} value={pin} onChange={e=>setPin(e.target.value.replace(/\D/g,''))}/></Field>
  </div><button type="button" className="ost-btn" onClick={check} disabled={busy}>{busy?'Checking…':'Check delivery'}</button>{ship&&(ship.ok?<p className="ost-ok">Delivery: {rupees(Number(ship.rate)||0)}{ship.etaDays?` · about ${ship.etaDays} days`:''}{ship.courier?` · ${ship.courier}`:''}</p>:<p className="ost-warn">{ship.error||'Delivery is not available to this PIN code.'}</p>)}</section>
  <section className="panel calculator-result"><p className="eyebrow">PRINTING</p>{unit==null?<><h2>—</h2><p>Enter 24–2,000 pages.</p></>:<><h2>{inr(unit*c)}</h2><p>for {num(c)} {c===1?'copy':'copies'} · {inr(unit)} each</p><hr/><p className="muted">Black-and-white paperback, 70 GSM, matte cover. GST and delivery extra. The printer confirms the final price before you pay.</p></>}<a className="primary" href="/submit">Order author copies</a></section></div>
  <Notes title="Cheaper per copy in bulk"><p>Printing one copy at a time costs more per book than printing in a batch. If you plan a launch event, a school order or a book fair stall, ordering together usually saves money.</p></Notes>
  <Related skip="/tools/author-copies"/></main>;
}

/* ---------------- break-even */
export function BreakEven(){
  const [spend,setSpend]=useState('7999');const [roy,setRoy]=useState('80');const [per,setPer]=useState('10');
  const s=Number(spend),r=Number(roy),pm=Number(per);const copies=r>0?Math.ceil(s/r):0;const months=pm>0?Math.ceil(copies/pm):0;
  return <main className="public-page-body"><Head title="Break-even calculator for your book." lead="How many copies do you need to sell to earn back what you spend on publishing?"/>
  <div className="calculator"><section className="panel"><div className="form-grid">
    <Field label="What you spend (₹)" hint="Package price, editing, cover, ads: everything you pay."><select value={['0','2999','7999','27999','54999'].includes(spend)?spend:'custom'} onChange={e=>e.target.value!=='custom'&&setSpend(e.target.value)}><option value="0">Free publishing (₹0)</option><option value="2999">Self-Publish Plus (₹2,999)</option><option value="7999">Essential (₹7,999)</option><option value="27999">Signature (₹27,999)</option><option value="54999">Premier (₹54,999)</option><option value="custom">Other amount</option></select><input type="number" min={0} value={spend} onChange={e=>setSpend(e.target.value)}/></Field>
    <Field label="Royalty per copy (₹)" hint={<>Work it out with the <a href="/calculator">royalty calculator</a>.</>}><input type="number" min={1} value={roy} onChange={e=>setRoy(e.target.value)}/></Field>
    <Field label="Copies you expect to sell per month"><input type="number" min={1} value={per} onChange={e=>setPer(e.target.value)}/></Field>
  </div></section>
  <section className="panel calculator-result"><p className="eyebrow">BREAK EVEN AT</p>{s===0?<><h2>Copy 1</h2><p>With free publishing, you earn from your first sale.</p></>:r>0?<><h2>{num(copies)} copies</h2><p>about {months} {months===1?'month':'months'} at {num(pm)} a month</p></>:<><h2>—</h2><p>Enter your royalty per copy.</p></>}</section></div>
  <Notes title="Make the numbers work"><p>Most self-published books sell a few copies a month without marketing. A higher royalty, a lower spend or steady promotion all bring the break-even point closer. If you are not sure the book will sell, start with free publishing and add paid services later.</p></Notes>
  <Related skip="/tools/break-even"/></main>;
}

/* ---------------- TDS on royalty */
export function RoyaltyTax(){
  const [amt,setAmt]=useState('80000');const [pan,setPan]=useState(true);const a=Number(amt)||0;
  const applies=a>50000;const rate=pan?0.10:0.20;const tds=applies?a*rate:0;
  return <main className="public-page-body"><Head title="TDS on book royalty in India, explained." lead="How tax is deducted at source from royalty paid to authors who live in India, with a worked example."/>
  <div className="calculator"><section className="panel"><div className="form-grid"><Field label="Royalty from one publisher this financial year (₹)"><input type="number" min={0} value={amt} onChange={e=>setAmt(e.target.value)}/></Field></div><label className="ost-check"><input type="checkbox" checked={pan} onChange={e=>setPan(e.target.checked)}/>I have given my PAN to the publisher</label></section>
  <section className="panel calculator-result"><p className="eyebrow">TDS DEDUCTED</p><h2>{rupees(tds)}</h2><p>{applies?`at ${rate*100}% because the total is over ₹50,000`:'No TDS: the total is ₹50,000 or less'}</p><hr/><p>You receive {rupees(a-tds)}</p></section></div>
  <Notes title="How it works"><p>Royalty paid to a resident author falls under the TDS rules for professional fees and royalty (Section 393 of the Income-tax Act, 2025, which replaced Section 194J from April 2026). The usual rate is 10%, and the publisher deducts it once the royalty it pays you in a financial year goes above ₹50,000. Without a PAN, the rate is higher (20%).</p><p>TDS is not an extra tax. It is an advance on your income tax, shows up in your Form 26AS / AIS, and you claim it when you file your return. Your actual tax depends on your total income. GST rules for authors are separate.</p><p><strong>If your total income is low:</strong> you can apply to the Income Tax Department for a certificate of lower or nil deduction and give it to the publisher. Otherwise, claim any excess TDS back as a refund when you file.</p><p><strong>Royalties from abroad</strong> (for example Amazon KDP, Google Play or Apple): Indian publishers do not deduct Indian TDS on these, but the US store may withhold US tax. Completing the store's tax interview (form W-8BEN) as an Indian resident usually cuts US withholding on book royalties from 30% to the India–US tax treaty rate, commonly 15%. Report the full foreign royalty in your Indian return; you can usually claim credit for the foreign tax withheld by filing Form 67 before your return.</p><p className="muted">This is general information, not tax advice. Rules change; check with a chartered accountant or the <a href="https://www.incometaxindia.gov.in" target="_blank" rel="noopener">Income Tax Department</a>.</p></Notes>
  <Related skip="/tools/royalty-tax"/></main>;
}
