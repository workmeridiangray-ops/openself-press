'use client';
import React,{useMemo,useState} from 'react';
import {Field,Cta,Related,Head,Notes,CopyButton,PrintButton,useLocal,rupees,BackupButtons} from './shared';

const Src=({href,children}:{href:string,children:React.ReactNode})=><a href={href} target="_blank" rel="noopener">{children}</a>;
const NotAdvice=()=><p className="muted">This is general information for authors in India, not legal advice. For a specific contract or dispute, speak to a lawyer.</p>;

/* ---------------- shared tick list, saved on the device */
function TickList({storeKey,groups}:{storeKey:string,groups:{title:string,items:[string,React.ReactNode][]}[]}){
  const [done,setDone]=useLocal<string[]>(storeKey,[]);const total=groups.reduce((a,g)=>a+g.items.length,0);const n=done.length;
  const toggle=(id:string)=>setDone(done.includes(id)?done.filter(x=>x!==id):[...done,id]);
  return <><section className="panel ost-block"><p className="eyebrow">YOUR PROGRESS</p><h2>{n} of {total} done</h2><div className="ost-progress"><span style={{width:`${Math.round(n/total*100)}%`}}/></div><div className="ost-actions"><BackupButtons keys={[storeKey]} name={storeKey}/></div></section>
  {groups.map(g=><section className="panel ost-block" key={g.title}><h2>{g.title}</h2><ul className="ost-ticks">{g.items.map(([id,body])=><li key={id}><label className="ost-check"><input type="checkbox" checked={done.includes(id)} onChange={()=>toggle(id)}/><span>{body}</span></label></li>)}</ul></section>)}</>;
}

/* =====================================================================
   Pre-publication legal checklist (India)
   ===================================================================== */
export function LegalChecklist(){
  return <main className="public-page-body"><Head title="Legal checklist before you publish a book in India." lead="Ten minutes now saves a takedown later. Tick each item as you check your manuscript; your ticks are saved on this device."/>
  <TickList storeKey="osp-legal-check" groups={[
    {title:'Other people\'s words and pictures',items:[
      ['quotes',<><strong>Quotations.</strong> Short quotes used for review or criticism, with credit, are usually fine. Long passages, epigraphs from modern books and anything used as decoration need permission. <a href="/tools/permission-letter">Ask with a permission letter</a>.</>],
      ['lyrics',<><strong>Song lyrics and poems.</strong> Even a few lines of a modern song or poem usually need the rights holder's permission. Song titles alone are fine.</>],
      ['images',<><strong>Images.</strong> Use your own photos, licensed stock, commissioned art or public-domain images. Pictures found on Google or social media are not free to use.</>],
      ['credits',<><strong>Credits.</strong> Credit every photographer, illustrator and quoted source as agreed, on the <a href="/tools/copyright-page">copyright page</a> or beside the work.</>],
    ]},
    {title:'Real people and organisations',items:[
      ['defamation',<><strong>Defamation.</strong> Stating something false that harms a real person's or company's reputation can lead to a civil suit or a criminal complaint in India. Stick to facts you can prove, and present opinion as opinion.</>],
      ['privacy',<><strong>Privacy.</strong> In memoir, change names and identifying details where people did not agree to appear, especially children, health details and private family matters.</>],
      ['fiction',<><strong>Fiction based on real events.</strong> Add a fiction disclaimer, but do not rely on it: a recognisable real person portrayed badly can still complain.</>],
      ['trademarks',<><strong>Trademarks and brands.</strong> Mentioning brands is fine. Do not use a brand's logo or a famous series' name in your title or cover in a way that suggests a link.</>],
    ]},
    {title:'Sensitive content',items:[
      ['religion',<><strong>Religion, caste and communities.</strong> Indian law has provisions on content that deliberately outrages religious feelings or promotes enmity between groups. Have a careful reader check sensitive passages.</>],
      ['children',<><strong>Children's books.</strong> Check facts, safety advice and age suitability carefully. Schools and parents expect it.</>],
      ['advice',<><strong>Health, money and legal advice.</strong> Add a clear disclaimer, and make sure claims are accurate and sourced.</>],
    ]},
    {title:'Identifiers, deposit and disclosures',items:[
      ['isbn',<><strong>One ISBN per format.</strong> The paperback, hardback and ebook each need their own. They are free in India from the national ISBN agency. <a href="/tools/isbn">Check your ISBN</a>.</>],
      ['deposit',<><strong>Legal deposit.</strong> Under the Delivery of Books and Newspapers (Public Libraries) Act, 1954, the publisher delivers a copy of every new book to the National Library in Kolkata and one each to three other public libraries within 30 days of publication. <Src href="https://www.indiacode.nic.in/handle/123456789/1422">Read the Act</Src>.</>],
      ['ai',<><strong>AI disclosure.</strong> Some stores, including Amazon KDP, ask whether text, images or translations were AI-generated. <a href="/tools/ai-disclosure">Check what you need to declare</a>.</>],
      ['copyright',<><strong>Copyright.</strong> Your copyright exists automatically. Registering it is optional but gives you official evidence. <a href="/tools/copyright-registration">See how to register</a>.</>],
    ]},
    {title:'Agreements',items:[
      ['contract',<><strong>Publishing contract.</strong> Read it fully before you sign: rights, term, territory, royalty base and how to leave. <a href="/tools/contract-checker">Run it through the red-flag checker</a>.</>],
      ['collab',<><strong>Co-authors, illustrators and ghostwriters.</strong> Put credit, ownership and royalty splits in writing before the work starts. <a href="/tools/collaboration-agreements">Use our templates</a>.</>],
      ['assign',<><strong>Rights in writing, with duration and territory.</strong> Any assignment or licence of copyright must be in writing. If it leaves out how long or where, Indian law treats it as 5 years and India only.</>],
      ['pen',<><strong>Pen names.</strong> Copyright in a book published under a pen name lasts 60 years from publication, not the author's life plus 60, unless the author's identity is disclosed. Registering copyright in your real name fixes this. <a href="/tools/pen-name">More on pen names</a>.</>],
    ]},
  ]}/>
  <Notes title="About this checklist"><NotAdvice/></Notes>
  <Cta title="Publish with a team that checks the basics" body="Every book we publish free gets a file and metadata check before it goes to print." href="/free-publishing" label="Publish for free"/>
  <Related skip="/tools/legal-checklist"/></main>;
}

/* =====================================================================
   Publishing contract red-flag checker
   ===================================================================== */
const FLAGS:{id:string,title:string,re:RegExp,why:string,ask:string}[]=[
  {id:'term',title:'Long or lifetime rights term',re:/(term of copyright|life of the author|in perpetuity|perpetual|for (the )?(full )?term of|for a period of (?:[1-9]\d|[5-9]) years|irrevocabl)/i,why:'The publisher may keep your rights for decades, even if the book stops selling.',ask:'Ask for a short term (for example 2–5 years) or a right to leave with notice.'},
  {id:'exclusive',title:'Exclusive rights',re:/\bexclusiv/i,why:'You may not be able to publish the same book anywhere else, including ebooks or other countries.',ask:'Ask exactly which formats and places are exclusive, and for how long.'},
  {id:'territory',title:'Worldwide territory',re:/(throughout the (world|universe)|worldwide|world rights|all territories)/i,why:'One company controls the book everywhere, even where it does not sell it.',ask:'Limit the territory to where they actually distribute.'},
  {id:'subsidiary',title:'Subsidiary rights (film, audio, translation)',re:/(subsidiary rights|film|motion picture|television|audio ?book|audio rights|translation rights|dramati[sz]ation|merchandis)/i,why:'These can be worth more than the book. Signing them away by default is common in weak contracts.',ask:'Keep subsidiary rights, or agree a fair split for each one in writing.'},
  {id:'option',title:'Option or first refusal on your next book',re:/(option (on|to publish|period|clause|for)|first refusal|right of first (look|negotiation|refusal)|next (book|work)|subsequent (book|work))/i,why:'You may have to offer your next book to them first, on their terms.',ask:'Remove it, or limit it to a short time and the same series.'},
  {id:'royalty',title:'Royalty base',re:/(net (receipts|revenue|profit|proceeds|income)|after deduct|less (the )?cost|profit share)/i,why:'Royalties on "net" amounts can shrink after deductions you cannot see.',ask:'Ask for a worked example with real numbers and a list of every deduction.'},
  {id:'fees',title:'Fees you pay',re:/(publishing fee|package fee|author shall pay|author will pay|payable by the author|registration fee|processing fee|setup fee|non[- ]refundable)/i,why:'Upfront fees are normal for paid services, but not for a "traditional" deal.',ask:'Get a written list of exactly what each fee buys.'},
  {id:'buyback',title:'Buying your own copies',re:/(purchase .{0,30}copies|buy .{0,30}copies|minimum (order|purchase)|author copies at)/i,why:'Forced purchases are a classic vanity-press trick.',ask:'Remove any minimum purchase and check the author-copy price.'},
  {id:'assign',title:'Copyright transfer',re:/(assigns?|transfer(s|red)?) (all |the )?(right,? title|copyright)|hereby assign/i,why:'Assigning copyright means you no longer own your work.',ask:'Grant a licence instead, and keep the copyright in your name.'},
  {id:'termination',title:'How you can leave',re:/(terminat|out of print|revert|reversion)/i,why:'Good contracts explain how rights come back to you. Weak ones make leaving hard or costly.',ask:'Ask for rights to revert if sales fall below a set level or the book goes out of print.'},
  {id:'changes',title:'Editorial control',re:/(sole discretion|final (say|decision|approval)|right to (edit|alter|change) the (work|title|cover))/i,why:'The publisher may change your title, cover or text without your agreement.',ask:'Ask for approval, or at least consultation, on title, cover and edits.'},
  {id:'noncompete',title:'Non-compete clause',re:/(non[- ]?compet|competing work|shall not (write|publish))/i,why:'You may be barred from publishing similar books elsewhere.',ask:'Narrow it to directly competing editions and a short time.'},
];
export function ContractChecker(){
  const [text,setText]=useState('');
  const found=useMemo(()=>{if(text.trim().length<40)return [];const sentences=text.replace(/\s+/g,' ').split(/(?<=[.;:])\s+(?=[A-Z0-9(])/);return FLAGS.map(f=>({...f,hits:sentences.filter(s=>f.re.test(s)).slice(0,3)})).filter(f=>f.hits.length)},[text]);
  const missingExit=text.trim().length>200&&!found.some(f=>f.id==='termination');
  const assignNoScope=found.some(f=>f.id==='assign')&&!/(years?|term of copyright|perpetu)/i.test(text)&&!/(territor|world|india)/i.test(text);
  return <main className="public-page-body"><Head title="Publishing contract red-flag checker." lead="Paste a publishing contract to highlight the clauses authors most often regret: rights term, exclusivity, subsidiary rights, options, royalty base, fees and copyright transfer. Nothing is uploaded."/>
  <section className="panel ost-block"><Field label="Contract text"><textarea rows={12} value={text} onChange={e=>setText(e.target.value)} placeholder="Paste the full agreement here…"/></Field></section>
  {text.trim().length>=40&&<section className="panel ost-block"><p className="eyebrow">WHAT WE FOUND</p><h2>{found.length?`${found.length} clause type${found.length>1?'s':''} worth a closer look`:'No common red-flag wording found'}</h2>{assignNoScope&&<p className="ost-warn">The contract transfers copyright but we could not find a duration or territory. Under Section 19 of the Copyright Act, that defaults to 5 years and India only, which may not be what either side intends. Ask for both to be written in.</p>}{missingExit&&<p className="ost-warn">We could not find any termination or rights-reversion wording. Ask how you can leave and get your rights back.</p>}
    {found.map(f=><article className="ost-flag" key={f.id}><h3>{f.title}</h3><p>{f.why}</p>{f.hits.map((h,i)=><blockquote key={i}>{h.length>320?h.slice(0,320)+'…':h}</blockquote>)}<p><strong>What to ask:</strong> {f.ask}</p></article>)}</section>}
  <Notes title="How to use this"><p>This tool looks for common wording, so it can miss clauses phrased differently and can flag harmless ones. Read every clause yourself, and ask the publisher to explain anything unclear in writing. Our <a href="/blog/questions-to-ask-a-publisher-before-you-sign">questions to ask before you sign</a> help.</p><NotAdvice/></Notes>
  <Cta title="Our terms are short" body="With free publishing you keep your copyright and receive 100% of what's left after each store's charges." href="/terms" label="Read our terms"/>
  <Related skip="/tools/contract-checker"/></main>;
}

/* =====================================================================
   Is this publisher legit? (vanity press checker)
   ===================================================================== */
const VQ:[string,number,string][]=[
  ['They contacted you first, out of the blue, praising your book.',2,'Real publishers rarely cold-call unknown authors.'],
  ['They accepted your book within days, with little or no editorial feedback.',2,'Selective publishers take time and suggest changes.'],
  ['You must pay before anything is published, and the fee is not itemised.',3,'Paying for services is normal; paying for vague promises is not.'],
  ['The contract takes your rights for many years or for the life of copyright.',3,'Long rights grabs trap your book.'],
  ['You must buy a minimum number of your own copies.',3,'Forced purchases are a classic vanity-press income stream.'],
  ['They promise bestseller status, bookshop placement or film deals.',2,'Nobody can promise sales or a film.'],
  ['Royalties are vague, or calculated after deductions you cannot see.',2,'Honest publishers show a worked example.'],
  ['You cannot easily see sales reports.',2,'You should be able to check sales at any time.'],
  ['Pressure to sign quickly: limited-time discounts or "slots closing".',2,'Pressure tactics are a warning sign.'],
  ['Few real, findable authors vouch for them; reviews look copied or paid.',2,'Talk to two or three of their authors yourself.'],
];
export function VanityChecker(){
  const [a,setA]=useState<Record<number,boolean>>({});const answered=Object.keys(a).length;const score=VQ.reduce((s,[,w],i)=>s+(a[i]?w:0),0);const max=VQ.reduce((s,[,w])=>s+w,0);
  const level=score>=8?{t:'High risk',d:'Several serious warning signs. Do not sign or pay until you have checked this publisher carefully.'}:score>=4?{t:'Some warning signs',d:'Get clear written answers before you go further.'}:{t:'Low risk so far',d:'No major warning signs from your answers. Still read the full contract.'};
  return <main className="public-page-body"><Head title="Is this publisher legit?" lead="Answer ten yes-or-no questions about a publisher's offer to see how many vanity-press warning signs it shows."/>
  <section className="panel ost-block"><table className="ost-table"><tbody>{VQ.map(([q,,why],i)=><tr key={i}><td><strong>{q}</strong><br/><span className="muted">{why}</span></td><td style={{whiteSpace:'nowrap'}}><div className="ost-chips"><button type="button" className={a[i]===true?'ost-chip on':'ost-chip'} onClick={()=>setA(x=>({...x,[i]:true}))}>Yes</button><button type="button" className={a[i]===false?'ost-chip on':'ost-chip'} onClick={()=>setA(x=>({...x,[i]:false}))}>No</button></div></td></tr>)}</tbody></table></section>
  <section className="panel ost-block"><p className="eyebrow">RESULT · {answered} OF 10 ANSWERED</p><h2>{answered?level.t:'—'}</h2><p>{answered?level.d:'Answer the questions above.'}</p>{answered>0&&<><div className="ost-progress"><span style={{width:`${Math.round(score/max*100)}%`}}/></div><p className="muted">Warning score {score} of {max}</p></>}</section>
  <Notes title="Next steps"><ul><li>Read <a href="/blog/vanity-publishing-how-to-spot-it">how to spot vanity publishing</a>.</li><li>Paste the contract into the <a href="/tools/contract-checker">contract red-flag checker</a>.</li><li>Compare real costs with the <a href="/tools/publisher-comparison">publisher cost comparison</a>.</li></ul><p className="muted">This tool scores your answers only; it does not rate any named company.</p></Notes>
  <Related skip="/tools/is-this-publisher-legit"/></main>;
}

/* =====================================================================
   Permission request letter generator
   ===================================================================== */
const PERM_KINDS={lyrics:'song lyrics',quote:'a quotation',photo:'a photograph',art:'artwork or an illustration',interview:'interview material'} as const;
export function PermissionLetter(){
  const [k,setK]=useState<keyof typeof PERM_KINDS>('quote');const [f,setF]=useState({to:'',me:'',book:'',publisher:'',work:'',extent:'',where:'',run:'',format:'paperback and ebook',territory:'worldwide',credit:'',date:''});
  const s=(key:keyof typeof f)=>(e:any)=>setF({...f,[key]:e.target.value});
  const what=k==='interview'?`material from my interview with you${f.work?` (${f.work})`:''}`:`${PERM_KINDS[k]}${f.work?` from ${f.work}`:''}`;
  const letter=`Dear ${f.to||'[name]'},

I am writing to ask for permission to include ${what} in my forthcoming book${f.book?`, ${f.book}`:''}${f.publisher?`, to be published by ${f.publisher}`:''}${f.date?` in ${f.date}`:''}.

The material I would like to use is:
${f.extent||'[exact extract, lines, or a description of the image]'}

It will appear ${f.where||'[where in the book, e.g. at the start of chapter 3]'}.

Details of use:
• Formats: ${f.format}
• Territory: ${f.territory}
• Expected print run or sales: ${f.run||'[number]'}

I will credit the work as follows, or in any other form you prefer:
${f.credit||'[credit line]'}

If you agree, please reply to confirm, and let me know if there is a fee or any condition. If you are not the right person to grant this permission, I would be grateful if you could point me to them.

Thank you for considering this request.

Yours sincerely,
${f.me||'[your name]'}`;
  return <main className="public-page-body"><Head title="Permission request letter generator." lead="Write a clear request to use lyrics, quotations, photos, artwork or interview material in your book."/>
  <div className="ost-two"><section className="panel ost-block"><div className="form-grid">
    <Field label="I want to use…"><select value={k} onChange={e=>setK(e.target.value as any)}>{Object.entries(PERM_KINDS).map(([v,l])=><option key={v} value={v}>{l[0].toUpperCase()+l.slice(1)}</option>)}</select></Field>
    <Field label="Addressed to"><input value={f.to} onChange={s('to')} placeholder="Rights department / the photographer"/></Field>
    <Field label="Source (title, creator)"><input value={f.work} onChange={s('work')}/></Field>
    <Field label="Exactly what you will use"><textarea rows={3} value={f.extent} onChange={s('extent')}/></Field>
    <Field label="Where it appears in your book"><input value={f.where} onChange={s('where')}/></Field>
    <Field label="Your book's title"><input value={f.book} onChange={s('book')}/></Field>
    <Field label="Publisher (optional)"><input value={f.publisher} onChange={s('publisher')}/></Field>
    <Field label="Publication month (optional)"><input value={f.date} onChange={s('date')} placeholder="March 2027"/></Field>
    <Field label="Formats"><input value={f.format} onChange={s('format')}/></Field>
    <Field label="Territory"><input value={f.territory} onChange={s('territory')}/></Field>
    <Field label="Expected copies"><input value={f.run} onChange={s('run')}/></Field>
    <Field label="Credit line"><input value={f.credit} onChange={s('credit')}/></Field>
    <Field label="Your name"><input value={f.me} onChange={s('me')}/></Field>
  </div></section>
  <section className="panel ost-block"><p className="eyebrow">YOUR LETTER</p><pre className="ost-letter">{letter}</pre><div className="ost-actions"><CopyButton text={letter} label="Copy letter"/></div></section></div>
  <Notes title="Tips"><ul><li>Song lyrics are usually controlled by the music publisher, not the singer. For photos, ask the photographer or the agency that licenses them.</li><li>Keep every reply. A permission is only as good as the written record of it.</li><li>No reply is not a yes. If you cannot get permission, paraphrase, cut or replace the material.</li></ul><NotAdvice/></Notes>
  <Related skip="/tools/permission-letter"/></main>;
}

/* =====================================================================
   AI use disclosure helper
   ===================================================================== */
const AIQ:{id:string,q:string,gen:boolean}[]=[
  {id:'text',q:'An AI tool wrote passages, chapters or the whole text, even if you edited them afterwards.',gen:true},
  {id:'images',q:'An AI tool created the cover or interior images.',gen:true},
  {id:'translation',q:'An AI tool translated the book.',gen:true},
  {id:'edit',q:'You wrote the text yourself and used AI to edit, check grammar or improve it.',gen:false},
  {id:'ideas',q:'You used AI to brainstorm ideas or outlines, but wrote the book yourself.',gen:false},
];
export function AiDisclosure(){
  const [a,setA]=useState<Record<string,boolean>>({});
  const gen=AIQ.filter(q=>q.gen&&a[q.id]);const assisted=AIQ.filter(q=>!q.gen&&a[q.id]);
  return <main className="public-page-body"><Head title="AI use disclosure helper." lead="Find out whether your use of AI counts as AI-generated or AI-assisted, and what to declare when you publish."/>
  <section className="panel ost-block"><p className="eyebrow">TICK EVERYTHING THAT APPLIES</p>{AIQ.map(q=><label className="ost-check" key={q.id}><input type="checkbox" checked={!!a[q.id]} onChange={e=>{const v=e.target.checked;setA(x=>({...x,[q.id]:v}))}}/>{q.q}</label>)}</section>
  <section className="panel ost-block"><p className="eyebrow">RESULT</p>{gen.length?<><h2>Declare AI-generated content</h2><p>Your book includes AI-generated {gen.map(g=>g.id==='text'?'text':g.id==='images'?'images':'translation').join(', ')}. Amazon KDP asks you to tell it about AI-generated text, images and translations when you publish or republish, and counts content as AI-generated even if you edited it substantially afterwards.</p></>:assisted.length?<><h2>AI-assisted: no KDP declaration needed</h2><p>KDP does not require you to disclose AI-assisted work, where you created the content yourself and used AI to edit, refine, check or brainstorm.</p></>:<><h2>Nothing to declare</h2><p>Tick what applies above.</p></>}
  <p>Either way, you are responsible for the whole book: check that AI output does not copy anyone else's work, and that facts are correct.</p></section>
  <Notes title="Other stores and the law"><ul><li>Store rules differ and change. Check each store's current content guidelines before you publish. Read <Src href="https://kdp.amazon.com/help/topic/G200672390">KDP's content guidelines</Src>.</li><li>Some stores restrict or reject books that are mostly AI-generated. Being open about your process protects your account.</li><li>Whether purely AI-generated text can be protected by copyright is unsettled in many countries, including India. Your own writing and creative choices are what copyright protects.</li></ul><p className="muted">Checked against KDP's published guidelines in December 2026.</p></Notes>
  <Related skip="/tools/ai-disclosure"/></main>;
}

/* =====================================================================
   Copyright registration walkthrough (India)
   ===================================================================== */
export function CopyrightRegistration(){
  const steps:[string,React.ReactNode][]=[
    ['Decide whether to register',<>Copyright in your book exists automatically from the moment you write it. Registration is optional; it gives you an official record that courts accept as evidence. Many authors register books they expect to be copied, adapted or disputed.</>],
    ['Create an account',<>Copyright filing has moved to the IP India website, <Src href="https://ipindia.gov.in">ipindia.gov.in</Src>. The old copyright.gov.in site was due to close after 31 July 2026. Create an account there for copyright e-filing.</>],
    ['Fill Form XIV',<>Each application covers one work. Choose "literary/dramatic" for a book. You give the title, language, author and owner details, whether it is published, and the date and place of first publication.</>],
    ['Prepare documents',<>Keep ready: copies of the work (a PDF for online filing; some cases need printed copies), ID proof, a no-objection certificate from the author if you are the publisher rather than the author, and a power of attorney if an agent files for you.</>],
    ['Pay the fee',<>The government fee for a literary work is ₹500 per work, according to the official fee schedule (<Src href="https://ipindia.gov.in/forms-official-fees">check the current fee</Src>). Pay online at the end of the form; you get a diary number.</>],
    ['Send notices if needed',<>If other people have an interest in the work (for example a co-author or the publisher), the rules ask you to send them copies of the application.</>],
    ['Wait for objections',<>There is a waiting period of 30 days for anyone to object. If nobody objects, the application goes to examination.</>],
    ['Respond to queries',<>The examiner may raise a discrepancy. Reply by the deadline given, through your account.</>],
    ['Get your certificate',<>Once approved, the work is entered in the Register of Copyrights and you can download the extract. Track status online with your diary number.</>],
  ];
  return <main className="public-page-body"><Head title="How to register copyright for a book in India." lead="A step-by-step walkthrough of copyright registration for a literary work at the Copyright Office."/>
  <section className="panel ost-block"><ol className="ost-steps">{steps.map(([t,b],i)=><li key={t}><h3>{i+1}. {t}</h3><p>{b}</p></li>)}</ol></section>
  <Notes title="Good to know"><ul><li>Timelines vary and processing can take months.</li><li>The cover art and illustrations are artistic works, registered separately if you want them registered too.</li><li>Fees and forms change. Always confirm on the official Copyright Office and IP India pages before you apply; this guide was checked in January 2027.</li></ul><NotAdvice/></Notes>
  <Related skip="/tools/copyright-registration"/></main>;
}

/* =====================================================================
   Collaboration agreements and royalty splits
   ===================================================================== */
type Person={name:string,role:string,share:string};
const TEMPLATES={coauthor:'Co-author agreement',illustrator:'Illustrator agreement',ghost:'Ghostwriter agreement',translator:'Translator agreement'} as const;
export function CollabAgreements(){
  const [people,setPeople]=useState<Person[]>([{name:'Author A',role:'Co-author',share:'50'},{name:'Author B',role:'Co-author',share:'50'}]);const [royalty,setRoyalty]=useState('10000');
  const [t,setT]=useState<keyof typeof TEMPLATES>('coauthor');const [book,setBook]=useState('');
  const total=people.reduce((a,p)=>a+(Number(p.share)||0),0);const r=Number(royalty)||0;
  const upd=(i:number,k:keyof Person,v:string)=>setPeople(people.map((p,j)=>j===i?{...p,[k]:v}:p));
  const names=people.map(p=>p.name).join(' and ');const title=book||'[book title]';
  const text=t==='coauthor'?`CO-AUTHOR AGREEMENT

Book: ${title}
Parties: ${names}

1. Credit. The book will be credited as: ${people.map(p=>p.name).join(' and ')}, in that order.
2. Ownership. The parties jointly own the copyright in the book.
3. Royalties. Net royalties will be shared: ${people.map(p=>`${p.name} ${p.share}%`).join(', ')}.
4. Decisions. Title, cover, price and publisher need the written agreement of all parties.
5. Costs. Agreed publishing costs are shared in the same proportions as royalties.
6. Deadlines. Each party will deliver their chapters by [date].
7. If a party leaves. The remaining parties may complete the book; credit and shares will be adjusted fairly in writing.
8. Future editions, translations and adaptations need the agreement of all parties.
9. Disputes will first be discussed in good faith; if unresolved, [mediation / courts of city]. This agreement is governed by the laws of India.

Signed: ${people.map(p=>`\n${p.name} ________  Date ________`).join('')}`:t==='illustrator'?`ILLUSTRATOR AGREEMENT

Book: ${title}
Author: [author]   Illustrator: [illustrator]

1. Work. The illustrator will create [number] illustrations and the cover, to the brief attached.
2. Schedule. Sketches by [date]; final art by [date]. Up to [two] rounds of changes are included.
3. Files. Final art delivered at 300 DPI at print size, with bleed, as [format].
4. Payment. [Fee of ₹_____ / royalty share of __%]. Payment terms: [__% on signing, __% on delivery].
5. Rights. The illustrator grants the author a licence to use the illustrations in all editions and formats of the book and its promotion, [worldwide / in India], [exclusively / non-exclusively], for [the full term of copyright / __ years]. The illustrator keeps copyright [and may show the work in their portfolio]. (Under Indian law, if a licence or assignment does not state its duration and territory, it is treated as 5 years and India only, so fill both in.)
6. Credit. "Illustrated by [illustrator]" on the cover/title page and copyright page.
7. Originality. The illustrator confirms the work is original and does not copy anyone else's.
8. Cancellation. If the project is cancelled, the illustrator keeps payment for work done to date.

Signed: Author ________  Illustrator ________  Date ________`:t==='translator'?`TRANSLATOR AGREEMENT

Book: ${title}
Author / rights holder: [author]   Translator: [translator]
Translation: from [source language] into [target language]

1. Work. The translator will translate the complete book, about [number] words, faithfully and in natural, publishable [target language].
2. Schedule. Sample chapter by [date]; full draft by [date]; corrections after editing by [date].
3. Payment. [Fee of ₹_____ per word / ₹_____ for the book] [and / or a royalty share of __% of net royalties from the translated edition]. Payment terms: [__% on signing, __% on delivery].
4. Rights. The translator [assigns to the author all copyright in the translation / grants the author an exclusive licence to publish the translation] in all formats, [worldwide / in India], for [the full term of copyright / __ years]. (Under Indian law, if an assignment or licence does not state its duration and territory, it is treated as 5 years and India only, so fill both in.)
5. Credit. "Translated from the [source language] by [translator]" on the cover and title page.
6. Editing. The author may have the translation edited; the translator will see substantial changes before publication.
7. Originality. The translator will not use machine translation without telling the author, and confirms the translation is their own work.
8. Cancellation. If the project is cancelled, the translator keeps payment for work done to date.

Signed: Author ________  Translator ________  Date ________`:`GHOSTWRITER AGREEMENT

Book: ${title}
Client: [client]   Writer: [ghostwriter]

1. Work. The writer will write a manuscript of about [number] words based on interviews and material from the client.
2. Schedule. Outline by [date]; first draft by [date]; up to [two] rounds of revisions.
3. Fee. ₹_____, paid [__% on signing, __% on draft, __% on final].
4. Ownership. On full payment, the writer assigns to the client all copyright in the manuscript, in all languages, formats and media, worldwide, for the full term of copyright. This assignment is made in writing under Section 19 of the Copyright Act, 1957.
5. Credit. The writer [will not be credited / will be credited as "with [name]"].
6. Confidentiality. The writer will keep the client's material and the arrangement confidential.
7. Accuracy. The client is responsible for the accuracy of facts they supply.
8. Cancellation. If either party cancels, payment is due for work completed to date.

Signed: Client ________  Writer ________  Date ________`;
  return <main className="public-page-body"><Head title="Collaboration agreements and royalty splits." lead="Templates for co-authors, illustrators, ghostwriters and translators, plus a calculator that splits royalties fairly."/>
  <section className="panel ost-block"><p className="eyebrow">ROYALTY SPLIT</p><div className="form-grid"><Field label="Royalty to share (₹)"><input type="number" min={0} value={royalty} onChange={e=>setRoyalty(e.target.value)}/></Field></div>
  <table className="ost-table"><thead><tr><th>Name</th><th>Role</th><th>Share (%)</th><th>Amount</th><th></th></tr></thead><tbody>{people.map((p,i)=><tr key={i}><td><input value={p.name} onChange={e=>upd(i,'name',e.target.value)}/></td><td><input value={p.role} onChange={e=>upd(i,'role',e.target.value)}/></td><td><input type="number" min={0} max={100} value={p.share} onChange={e=>upd(i,'share',e.target.value)}/></td><td>{rupees(r*(Number(p.share)||0)/100)}</td><td>{people.length>1&&<button type="button" className="ost-btn" onClick={()=>setPeople(people.filter((_,j)=>j!==i))}>Remove</button>}</td></tr>)}</tbody></table>
  <div className="ost-actions"><button type="button" className="ost-btn" onClick={()=>setPeople([...people,{name:'Person '+(people.length+1),role:'Illustrator',share:'0'}])}>Add person</button><span className={total===100?'muted':'ost-error'}>Total {total}%{total!==100?' — shares should add up to 100%':''}</span></div></section>
  <section className="panel ost-block"><div className="form-grid"><Field label="Template"><select value={t} onChange={e=>setT(e.target.value as any)}>{Object.entries(TEMPLATES).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></Field><Field label="Book title"><input value={book} onChange={e=>setBook(e.target.value)}/></Field></div><pre className="ost-letter">{text}</pre><div className="ost-actions"><CopyButton text={text} label="Copy template"/><PrintButton/></div></section>
  <Notes title="Before you sign"><ul><li>These are starting templates, not legal advice. Fill every bracket, and have a lawyer review anything involving large sums.</li><li>Under the Copyright Act, any transfer or licence of copyright must be in writing and should state the rights, the duration and the territory. Where duration is not stated it is treated as 5 years, and where territory is not stated, India only. Rights not used within a year of an assignment can lapse unless the agreement says otherwise.</li><li>Agreements in India may need to be printed on stamp paper or e-stamped under your state's stamp law to be admissible in court. Check the rate for your state.</li><li>Agree splits before the work starts. Most disputes begin with nothing in writing.</li><li>Our author dashboard can show each contributor's share once the book is published.</li></ul></Notes>
  <Related skip="/tools/collaboration-agreements"/></main>;
}

/* =====================================================================
   Ebook accessibility checklist
   ===================================================================== */
export function AccessibilityChecklist(){
  return <main className="public-page-body"><Head title="Ebook accessibility checklist." lead="What an accessible ebook needs, so readers using screen readers, large text or other aids can read it. Ticks are saved on this device."/>
  <TickList storeKey="osp-a11y-check" groups={[
    {title:'Structure',items:[
      ['headings',<><strong>Real headings.</strong> Chapter titles use heading styles (Heading 1, 2, 3), not just big bold text, so readers can jump between them.</>],
      ['toc',<><strong>A linked table of contents</strong> that matches the headings.</>],
      ['order',<><strong>Logical reading order.</strong> Text boxes, sidebars and captions appear where they make sense when read aloud.</>],
      ['lists',<><strong>Real lists and tables.</strong> Use list and table features, not tabs and spaces, and give tables a header row.</>],
      ['lang',<><strong>Language set</strong> for the book, and for passages in another language, so screen readers pronounce them correctly.</>],
    ]},
    {title:'Images and colour',items:[
      ['alt',<><strong>Alt text for every meaningful image</strong>: one or two sentences describing what matters. Decorative images can be marked as decorative.</>],
      ['complex',<><strong>Charts and diagrams</strong> also explained in the text or a longer description.</>],
      ['contrast',<><strong>Good contrast</strong> between text and background; do not use colour alone to carry meaning.</>],
      ['textimg',<><strong>No text inside images</strong>, except logos. Text in pictures cannot be resized or read aloud.</>],
    ]},
    {title:'Files and metadata',items:[
      ['reflow',<><strong>Reflowable EPUB 3</strong> for text books, so readers can change the text size. Fixed layout only where the design needs it.</>],
      ['meta',<><strong>Accessibility metadata</strong> in the EPUB: access modes, features, hazards and a short summary. Our <a href="/tools/word-to-epub">Word to EPUB converter</a> adds it.</>],
      ['links',<><strong>Descriptive links</strong> ("download the worksheet", not "click here").</>],
      ['check',<><strong>Checked</strong> with the <a href="/tools/epub-checker">EPUB checker</a> and the free <Src href="https://daisy.org/activities/software/ace/">DAISY Ace</Src> accessibility checker.</>],
    ]},
  ]}/>
  <Notes title="Why it matters"><p>The European Accessibility Act has applied to ebooks sold in the EU since June 2025, and accessible books also reach more readers everywhere, including older readers and people with low vision or dyslexia.</p></Notes>
  <Related skip="/tools/ebook-accessibility"/></main>;
}
