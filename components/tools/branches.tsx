'use client';
import React,{useEffect,useMemo,useState} from 'react';
import {RefreshCw,Plus,Trash2,ArrowRight} from 'lucide-react';
import {Field,CopyButton,PrintButton,Cta,Related,Head,Notes,num,inr,SIZES,estimatePrint,useLocal,type Size} from './shared';
type CrossrefDate={'date-parts'?:number[][]};
type CrossrefWork={issued?:CrossrefDate,published?:CrossrefDate,type?:string,author?:{family?:string,given?:string}[],title?:string[],'container-title'?:string[],publisher?:string,volume?:string,issue?:string,page?:string};

const rnd=(a:number,b:number)=>a+Math.floor(Math.random()*(b-a+1));
const shuffle=<T,>(a:T[])=>{const r=[...a];for(let i=r.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[r[i],r[j]]=[r[j],r[i]]}return r};
function SheetHeader({school,title,cls}:{school:string,title:string,cls?:string}){return <div className="ost-sheet-head">{school&&<p className="ost-sheet-school">{school}</p>}<h2>{title||'Worksheet'}</h2><div className="ost-sheet-lines"><span>Name: ______________________</span><span>Class: {cls||'________'}</span><span>Date: ____________</span></div></div>}

/* ---------------- worksheet maker */
type Q={q:string,a:string};
function maths(op:string,digits:number,count:number):Q[]{const lo=digits===1?1:10**(digits-1),hi=10**digits-1;const out:Q[]=[];for(let i=0;i<count;i++){const o=op==='mixed'?['+','−','×','÷'][rnd(0,3)]:op;let a=rnd(lo,hi),b=rnd(lo,hi);
  if(o==='+')out.push({q:`${a} + ${b} =`,a:String(a+b)});else if(o==='−'){if(b>a)[a,b]=[b,a];out.push({q:`${a} − ${b} =`,a:String(a-b)})}else if(o==='×'){b=rnd(2,digits===1?9:12);out.push({q:`${a} × ${b} =`,a:String(a*b)})}else{b=rnd(2,digits===1?9:12);const qn=Math.max(1,Math.floor(a/b));out.push({q:`${qn*b} ÷ ${b} =`,a:String(qn)})}}return out}
export function WorksheetMaker(){
  const [kind,setKind]=useState('maths');const [school,setSchool]=useLocal('osp-ws-school','');const [cls,setCls]=useState('');
  const [op,setOp]=useState('+');const [digits,setDigits]=useState(2);const [count,setCount]=useState(20);const [tables,setTables]=useState('2,3,4');const [upto,setUpto]=useState(10);
  const [step,setStep]=useState(2);const [start,setStart]=useState(2);const [trace,setTrace]=useState('The quick brown fox jumps over the lazy dog.');
  const [blanks,setBlanks]=useState('The *sun* rises in the *east*.\nWater boils at *100* degrees Celsius.\nThe capital of India is *New Delhi*.');const [pairs,setPairs]=useState('Cat = Kitten\nDog = Puppy\nCow = Calf\nHen = Chick\nHorse = Foal');
  const [key,setKey]=useState(true);const [seed,setSeed]=useState(0);const [qs,setQs]=useState<Q[]>([]);const [extra,setExtra]=useState<string[]>([]);
  useEffect(()=>{if(kind==='maths')setQs(maths(op,digits,count));else if(kind==='tables'){const t=tables.split(/[ ,]+/).map(Number).filter(n=>n>0&&n<100);const out:Q[]=[];t.forEach(n=>{for(let i=1;i<=upto;i++)out.push(Math.random()<.4?{q:`${n} × ${i} = ____`,a:String(n*i)}:{q:`${n} × ${i} = ${n*i}`,a:''})});setQs(out)}else if(kind==='sequence'){const out:Q[]=[];for(let r=0;r<8;r++){const s0=start+r*step*rnd(1,4);const row=Array.from({length:8},(_,i)=>s0+i*step);const hide=new Set(shuffle([...Array(8).keys()]).slice(0,3));out.push({q:row.map((n,i)=>hide.has(i)?'____':String(n)).join(',  '),a:row.filter((_,i)=>hide.has(i)).join(', ')})}setQs(out)}else if(kind==='blanks'){const lines=blanks.split('\n').filter(l=>l.trim());const words:string[]=[];setQs(lines.map(l=>{const a:string[]=[];const q=l.replace(/\*([^*]+)\*/g,(_,w)=>{a.push(w);words.push(w);return '__________'});return {q,a:a.join(', ')}}));setExtra(shuffle(words))}else if(kind==='matching'){const p=pairs.split('\n').map(l=>l.split('=').map(s=>s.trim())).filter(x=>x.length===2&&x[0]&&x[1]);setQs(p.map(([l,r])=>({q:l,a:r})));setExtra(shuffle(p.map(x=>x[1])))}else setQs([])},[kind,op,digits,count,tables,upto,step,start,blanks,pairs,seed]);
  const titles:Record<string,string>={maths:`Maths practice: ${op==='mixed'?'mixed operations':op==='+'?'addition':op==='−'?'subtraction':op==='×'?'multiplication':'division'}`,tables:`Times tables: ${tables}`,sequence:'Fill in the missing numbers',tracing:'Handwriting practice',blanks:'Fill in the blanks',matching:'Match the pairs'};
  const [title,setTitle]=useState('');const T=title||titles[kind];
  return <main className="public-page-body"><Head eyebrow="KOKO NEST · FREE FOR TEACHERS" title="Free worksheet maker." lead="Make printable worksheets in seconds: maths drills, times tables, number patterns, handwriting, fill in the blanks and matching. Print or save as PDF, with an answer key."/>
  <section className="panel ost-block ost-noprint"><div className="ost-chips">{[['maths','Maths practice'],['tables','Times tables'],['sequence','Number patterns'],['tracing','Handwriting'],['blanks','Fill in the blanks'],['matching','Matching']].map(([k,l])=><button type="button" key={k} className={kind===k?'ost-chip on':'ost-chip'} onClick={()=>{setKind(k);setTitle('')}}>{l}</button>)}</div>
  <div className="form-grid ost-4"><Field label="School name (saved)"><input value={school} onChange={e=>setSchool(e.target.value)}/></Field><Field label="Class"><input value={cls} onChange={e=>setCls(e.target.value)} placeholder="3 B"/></Field><Field label="Title"><input value={title} placeholder={titles[kind]} onChange={e=>setTitle(e.target.value)}/></Field>
  {kind==='maths'&&<><Field label="Operation"><select value={op} onChange={e=>setOp(e.target.value)}><option value="+">Addition</option><option value="−">Subtraction</option><option value="×">Multiplication</option><option value="÷">Division</option><option value="mixed">Mixed</option></select></Field><Field label="Digits"><select value={digits} onChange={e=>setDigits(Number(e.target.value))}><option value={1}>1 digit</option><option value={2}>2 digits</option><option value={3}>3 digits</option><option value={4}>4 digits</option></select></Field><Field label="Questions"><input type="number" min={5} max={60} value={count} onChange={e=>setCount(Math.min(60,Math.max(5,Number(e.target.value)||5)))}/></Field></>}
  {kind==='tables'&&<><Field label="Tables" hint="e.g. 2,3,4 or 12"><input value={tables} onChange={e=>setTables(e.target.value)}/></Field><Field label="Up to"><select value={upto} onChange={e=>setUpto(Number(e.target.value))}><option value={10}>× 10</option><option value={12}>× 12</option><option value={20}>× 20</option></select></Field></>}
  {kind==='sequence'&&<><Field label="Count by"><input type="number" min={1} max={100} value={step} onChange={e=>setStep(Number(e.target.value)||1)}/></Field><Field label="Start near"><input type="number" min={0} value={start} onChange={e=>setStart(Number(e.target.value)||0)}/></Field></>}
  </div>
  {kind==='tracing'&&<Field label="Text to trace"><textarea rows={3} value={trace} onChange={e=>setTrace(e.target.value)}/></Field>}
  {kind==='blanks'&&<Field label="Sentences: put the hidden word between *stars*"><textarea rows={5} value={blanks} onChange={e=>setBlanks(e.target.value)}/></Field>}
  {kind==='matching'&&<Field label="One pair per line: left = right"><textarea rows={6} value={pairs} onChange={e=>setPairs(e.target.value)}/></Field>}
  <div className="ost-row"><label className="ost-check"><input type="checkbox" checked={key} onChange={e=>setKey(e.target.checked)}/>Answer key on a separate page</label>{['maths','tables','sequence','blanks','matching'].includes(kind)&&<button type="button" className="ost-btn" onClick={()=>setSeed(seed+1)}><RefreshCw size={16}/>New questions</button>}<PrintButton/></div></section>
  <section className="ost-sheet"><SheetHeader school={school} title={T} cls={cls}/>
    {kind==='maths'&&<ol className="ost-sheet-grid">{qs.map((q,i)=><li key={i}>{q.q} <span className="ost-ans-line"/></li>)}</ol>}
    {kind==='tables'&&<ol className="ost-sheet-grid three">{qs.map((q,i)=><li key={i}>{q.q}</li>)}</ol>}
    {kind==='sequence'&&<ol className="ost-sheet-rows">{qs.map((q,i)=><li key={i}>{q.q}</li>)}</ol>}
    {kind==='tracing'&&<div className="ost-trace">{Array.from({length:4},(_,i)=><div key={i}><svg viewBox="0 0 1000 90" preserveAspectRatio="xMinYMid meet"><line x1="0" y1="20" x2="1000" y2="20" stroke="#bbb"/><line x1="0" y1="50" x2="1000" y2="50" stroke="#ddd" strokeDasharray="6 6"/><line x1="0" y1="80" x2="1000" y2="80" stroke="#bbb"/><text x="10" y="76" fontFamily="Arial, sans-serif" fontSize="62" fill="none" stroke="#9a9a9a" strokeWidth="1.4" strokeDasharray="4 4" textLength={Math.min(980,trace.length*30)} lengthAdjust="spacingAndGlyphs">{trace.slice(0,40)}</text></svg><svg viewBox="0 0 1000 90"><line x1="0" y1="20" x2="1000" y2="20" stroke="#bbb"/><line x1="0" y1="50" x2="1000" y2="50" stroke="#ddd" strokeDasharray="6 6"/><line x1="0" y1="80" x2="1000" y2="80" stroke="#bbb"/></svg></div>)}</div>}
    {kind==='blanks'&&<>{extra.length>0&&<p className="ost-wordbank"><strong>Word bank:</strong> {extra.join(' · ')}</p>}<ol className="ost-sheet-rows">{qs.map((q,i)=><li key={i}>{q.q}</li>)}</ol></>}
    {kind==='matching'&&<div className="ost-match"><ol>{qs.map((q,i)=><li key={i}>{q.q} <span>●</span></li>)}</ol><ol type="a">{extra.map((w,i)=><li key={i}><span>●</span> {w}</li>)}</ol></div>}
    <p className="ost-sheet-foot">Made free at openshelfpress.com/tools/worksheet-maker</p>
  </section>
  {key&&['maths','tables','sequence','blanks','matching'].includes(kind)&&qs.some(q=>q.a)&&<section className="ost-sheet ost-key"><h3>Answer key: {T}</h3><ol className="ost-sheet-grid three">{qs.map((q,i)=>q.a?<li key={i}>{kind==='matching'?`${q.q} → ${q.a}`:q.a}</li>:null)}</ol></section>}
  <Cta title="Turn your worksheets into a published workbook" body="Koko Nest is Open Shelf Press’s imprint for teachers. Publish your workbook free, with an ISBN, and sell it to schools and parents." href="/free-publishing" label="Publish with Koko Nest"/>
  <Related skip="/tools/worksheet-maker"/></main>;
}

/* ---------------- question paper */
type Sec={title:string,marks:number,qs:string[]};
export function QuestionPaper(){
  const [h,setH]=useLocal('osp-qp-head',{school:'',exam:'Half-yearly examination',cls:'',subject:'',time:'2 hours'});
  const [secs,setSecs]=useLocal<Sec[]>('osp-qp-secs',[{title:'Section A: Multiple choice',marks:1,qs:['Which planet is closest to the Sun?\n(a) Venus (b) Mercury (c) Mars (d) Earth']},{title:'Section B: Short answer',marks:3,qs:['Explain why we see different phases of the Moon.']}]);
  const total=secs.reduce((s,x)=>s+x.marks*x.qs.filter(q=>q.trim()).length,0);
  const upd=(i:number,v:Partial<Sec>)=>setSecs(secs.map((s,j)=>j===i?{...s,...v}:s));
  let n=0;
  return <main className="public-page-body"><Head eyebrow="FREE FOR TEACHERS" title="Question paper builder." lead="Add sections and questions; we number them and add up the marks. Print it or save as PDF. Your paper is saved on this device."/>
  <section className="panel ost-block ost-noprint"><div className="form-grid ost-4">{([['school','School'],['exam','Exam'],['cls','Class'],['subject','Subject'],['time','Time allowed']] as [keyof typeof h,string][]).map(([k,l])=><Field key={k} label={l}><input value={h[k]} onChange={e=>setH({...h,[k]:e.target.value})}/></Field>)}</div>
  {secs.map((s,i)=><div key={i} className="ost-sec-edit"><div className="ost-row"><input value={s.title} onChange={e=>upd(i,{title:e.target.value})}/><label>Marks each <input type="number" min={0} value={s.marks} onChange={e=>upd(i,{marks:Number(e.target.value)||0})} style={{width:70}}/></label><button type="button" className="ost-icon" aria-label="Delete section" onClick={()=>setSecs(secs.filter((_,j)=>j!==i))}><Trash2 size={16}/></button></div>
    {s.qs.map((q,k)=><div key={k} className="ost-row"><textarea rows={2} value={q} onChange={e=>upd(i,{qs:s.qs.map((x,m)=>m===k?e.target.value:x)})}/><button type="button" className="ost-icon" aria-label="Delete question" onClick={()=>upd(i,{qs:s.qs.filter((_,m)=>m!==k)})}><Trash2 size={16}/></button></div>)}
    <button type="button" className="ost-link" onClick={()=>upd(i,{qs:[...s.qs,'']})}>+ Add question</button></div>)}
  <div className="ost-row"><button type="button" className="ost-btn" onClick={()=>setSecs([...secs,{title:`Section ${String.fromCharCode(65+secs.length)}`,marks:2,qs:['']}])}><Plus size={16}/>Add section</button><PrintButton/></div></section>
  <section className="ost-sheet"><div className="ost-sheet-head">{h.school&&<p className="ost-sheet-school">{h.school}</p>}<h2>{h.exam}</h2><div className="ost-sheet-lines"><span>Class: {h.cls}</span><span>Subject: {h.subject}</span><span>Time: {h.time}</span><span>Maximum marks: {total}</span></div><p className="ost-sheet-note">General instructions: All questions are compulsory. Marks are shown against each section.</p></div>
    {secs.map((s,i)=><div key={i} className="ost-paper-sec"><h3>{s.title} <span>({s.qs.filter(q=>q.trim()).length} × {s.marks} = {s.marks*s.qs.filter(q=>q.trim()).length} marks)</span></h3><ol start={n+1}>{s.qs.filter(q=>q.trim()).map((q,k)=>{n++;return <li key={k}><pre>{q}</pre></li>})}</ol></div>)}
  </section>
  <Related skip="/tools/question-paper"/></main>;
}

/* ---------------- lesson plan */
export function LessonPlan(){
  const [v,setV]=useLocal('osp-lesson',{teacher:'',cls:'',subject:'',topic:'',duration:'40 minutes',objectives:'',materials:'',engage:'',explore:'',explain:'',elaborate:'',evaluate:'',homework:''});
  const set=(k:string)=>(e:any)=>setV({...v,[k]:e.target.value});
  const F:[string,string,string][]=[['objectives','Learning objectives','By the end of the lesson, students will be able to…'],['materials','Materials','Textbook p. 42, chart paper, a torch and a ball'],['engage','Engage (5 min)','A question or short activity to spark curiosity'],['explore','Explore (10 min)','Students try, observe or discuss in groups'],['explain','Explain (10 min)','You explain the concept, using what they found'],['elaborate','Elaborate (10 min)','Students apply it to a new problem'],['evaluate','Evaluate (5 min)','Quick check: exit ticket, quiz or questions'],['homework','Homework','']];
  return <main className="public-page-body"><Head eyebrow="FREE FOR TEACHERS" title="Lesson plan builder." lead="Plan a lesson in the 5E format (Engage, Explore, Explain, Elaborate, Evaluate) and print it. Saved on this device."/>
  <div className="calculator"><section className="panel ost-noprint"><div className="form-grid">{[['teacher','Teacher'],['cls','Class'],['subject','Subject'],['topic','Topic'],['duration','Duration']].map(([k,l])=><Field key={k} label={l}><input value={(v as any)[k]} onChange={set(k)}/></Field>)}</div><div className="form-grid ost-1">{F.map(([k,l,ph])=><Field key={k} label={l}><textarea rows={2} placeholder={ph} value={(v as any)[k]} onChange={set(k)}/></Field>)}</div><PrintButton/></section>
  <section className="ost-sheet"><div className="ost-sheet-head"><h2>Lesson plan: {v.topic||'—'}</h2><div className="ost-sheet-lines"><span>Teacher: {v.teacher}</span><span>Class: {v.cls}</span><span>Subject: {v.subject}</span><span>Duration: {v.duration}</span></div></div>{F.map(([k,l])=>(v as any)[k]?<div key={k} className="ost-lp"><h4>{l}</h4><pre>{(v as any)[k]}</pre></div>:null)}</section></div>
  <Related skip="/tools/lesson-plan"/></main>;
}

/* ---------------- school book planner */
export function SchoolBookPlanner(){
  const [v,setV]=useState({title:'',cls:'',subject:'',chapters:12,pages:10,ex:2,front:8,size:'B5' as Size,colour:false,copies:500});
  const set=(k:string,n=false)=>(e:any)=>setV({...v,[k]:n?Number(e.target.value)||0:e.target.value});
  const body=v.chapters*(v.pages+v.ex);let total=body+v.front+4;if(total%2)total++;
  const unit=estimatePrint(v.size,Math.max(24,total),v.copies);
  return <main className="public-page-body"><Head eyebrow="FOR SCHOOLS & COACHING CENTRES" title="School book planner." lead="Plan the chapters, page count and print cost for a school book, workbook or coaching guide."/>
  <div className="calculator"><section className="panel"><div className="form-grid">
    <Field label="Book title"><input value={v.title} onChange={set('title')}/></Field><Field label="Class / level"><input value={v.cls} onChange={set('cls')}/></Field><Field label="Subject"><input value={v.subject} onChange={set('subject')}/></Field>
    <Field label="Chapters"><input type="number" min={1} value={v.chapters} onChange={set('chapters',true)}/></Field><Field label="Pages per chapter (lesson)"><input type="number" min={1} value={v.pages} onChange={set('pages',true)}/></Field><Field label="Exercise pages per chapter"><input type="number" min={0} value={v.ex} onChange={set('ex',true)}/></Field>
    <Field label="Front pages (title, contents, syllabus map)"><input type="number" min={0} value={v.front} onChange={set('front',true)}/></Field><Field label="Trim size"><select value={v.size} onChange={set('size')}>{SIZES.map(s=><option key={s.id} value={s.id}>{s.label}</option>)}</select></Field><Field label="Copies to print"><input type="number" min={1} max={5000} value={v.copies} onChange={set('copies',true)}/></Field>
  </div></section>
  <section className="panel calculator-result"><p className="eyebrow">YOUR BOOK</p><h2>{total} pages</h2><p>{v.chapters} chapters · {num(body)} pages of lessons and exercises</p><hr/><h3>{unit==null?'Ask us':inr(unit)}</h3><p>per copy for {num(v.copies)} copies (black and white){unit!=null&&<> · {inr(unit*v.copies)} in total</>}</p><a className="primary" href="/submit">Get a school quote<ArrowRight size={16}/></a></section></div>
  <section className="ost-table-wrap"><table className="ost-table"><thead><tr><th>Chapter</th><th>Lesson pages</th><th>Exercise pages</th><th>Starts on page</th></tr></thead><tbody>{Array.from({length:Math.min(60,v.chapters)},(_,i)=><tr key={i}><td>Chapter {i+1}</td><td>{v.pages}</td><td>{v.ex}</td><td>{v.front+1+i*(v.pages+v.ex)}</td></tr>)}</tbody></table></section>
  <Notes title="Planning a school book"><p>Map each chapter to the board syllabus (CBSE, ICSE or your state board) before writing, and keep the same lesson structure in every chapter. Colour printing costs much more than black and white: ask us for a colour quote if you need it.</p></Notes>
  <Related skip="/tools/school-book-planner"/></main>;
}

/* ---------------- citation generator */
type Cite={type:'book'|'article'|'web',authors:string,year:string,title:string,container:string,publisher:string,volume:string,issue:string,pages:string,doi:string,url:string,accessed:string,city:string};
const blank:Cite={type:'book',authors:'',year:'',title:'',container:'',publisher:'',volume:'',issue:'',pages:'',doi:'',url:'',accessed:'',city:''};
function people(s:string){return s.split(/;|\n/).map(x=>x.trim()).filter(Boolean).map(x=>{if(x.includes(','))return {last:x.split(',')[0].trim(),first:x.split(',').slice(1).join(',').trim()};const p=x.split(/\s+/);return {last:p[p.length-1],first:p.slice(0,-1).join(' ')}})}
const ini=(f:string)=>f.split(/[\s-]+/).filter(Boolean).map(w=>w[0].toUpperCase()+'.').join(' ');
function apa(c:Cite){const a=people(c.authors);const au=a.length===0?'':a.length===1?`${a[0].last}, ${ini(a[0].first)}`:a.length<=20?a.slice(0,-1).map(p=>`${p.last}, ${ini(p.first)}`).join(', ')+`, & ${a[a.length-1].last}, ${ini(a[a.length-1].first)}`:'';const y=`(${c.year||'n.d.'}).`;const doi=c.doi?` https://doi.org/${c.doi.replace(/^https?:\/\/doi.org\//,'')}`:c.url?` ${c.url}`:'';
  if(c.type==='book')return `${au} ${y} *${c.title}*. ${c.publisher}.${doi}`.trim();if(c.type==='article')return `${au} ${y} ${c.title}. *${c.container}*${c.volume?`, *${c.volume}*`:''}${c.issue?`(${c.issue})`:''}${c.pages?`, ${c.pages}`:''}.${doi}`.trim();return `${au} ${y} *${c.title}*. ${c.container}.${doi}`.trim()}
function mla(c:Cite){const a=people(c.authors);const au=a.length===0?'':a.length===1?`${a[0].last}, ${a[0].first}. `:a.length===2?`${a[0].last}, ${a[0].first}, and ${a[1].first} ${a[1].last}. `:`${a[0].last}, ${a[0].first}, et al. `;const loc=c.doi?` https://doi.org/${c.doi.replace(/^https?:\/\/doi.org\//,'')}.`:c.url?` ${c.url.replace(/^https?:\/\//,'')}.`:'';
  if(c.type==='book')return `${au}*${c.title}*. ${c.publisher}, ${c.year}.${loc}`.trim();if(c.type==='article')return `${au}“${c.title}.” *${c.container}*${c.volume?`, vol. ${c.volume}`:''}${c.issue?`, no. ${c.issue}`:''}, ${c.year}${c.pages?`, pp. ${c.pages}`:''}.${loc}`.trim();return `${au}“${c.title}.” *${c.container}*, ${c.year}.${loc}${c.accessed?` Accessed ${c.accessed}.`:''}`.trim()}
function chicago(c:Cite){const a=people(c.authors);const au=a.length===0?'':a.length===1?`${a[0].last}, ${a[0].first}. `:a.length<=3?`${a[0].last}, ${a[0].first}, `+a.slice(1,-1).map(p=>`${p.first} ${p.last}, `).join('')+`and ${a[a.length-1].first} ${a[a.length-1].last}. `:`${a[0].last}, ${a[0].first}, et al. `;const loc=c.doi?` https://doi.org/${c.doi.replace(/^https?:\/\/doi.org\//,'')}.`:c.url?` ${c.url}.`:'';
  if(c.type==='book')return `${au}${c.year}. *${c.title}*. ${c.city?c.city+': ':''}${c.publisher}.${loc}`.trim();if(c.type==='article')return `${au}${c.year}. “${c.title}.” *${c.container}*${c.volume?` ${c.volume}`:''}${c.issue?` (${c.issue})`:''}${c.pages?`: ${c.pages}`:''}.${loc}`.trim();return `${au}${c.year}. “${c.title}.” ${c.container}.${loc}`.trim()}
const plain=(s:string)=>s.replace(/\*/g,'');const rich=(s:string)=>s.split(/\*([^*]+)\*/g).map((p,i)=>i%2?<em key={i}>{p}</em>:p);
export function CitationGenerator(){
  const [c,setC]=useState<Cite>(blank);const [doi,setDoi]=useState('');const [msg,setMsg]=useState('');const set=(k:keyof Cite)=>(e:any)=>setC({...c,[k]:e.target.value});
  const look=async()=>{const d=doi.trim().replace(/^https?:\/\/(dx\.)?doi\.org\//,'');if(!/^10\.\d{4,9}\//.test(d)){setMsg('A DOI starts with 10. and contains a slash, e.g. 10.1038/nature12373');return}setMsg('Looking up…');try{const r=await fetch(`https://api.crossref.org/works/${encodeURIComponent(d)}`);if(!r.ok)throw 0;const m=((await r.json()) as {message:CrossrefWork}).message;const y=(m.issued?.['date-parts']?.[0]?.[0]||m.published?.['date-parts']?.[0]?.[0]||'')+'';const isBook=/book/.test(m.type||'');
    setC({...blank,type:isBook?'book':'article',authors:(m.author||[]).map((a:any)=>`${a.family||''}, ${a.given||''}`).join('; '),year:y,title:(m.title||[''])[0],container:(m['container-title']||[''])[0],publisher:m.publisher||'',volume:m.volume||'',issue:m.issue||'',pages:(m.page||'').replace('-','–'),doi:d,url:'',accessed:'',city:''});setMsg('Filled from Crossref. Check the details.')}catch{setMsg('No record found for that DOI.')}};
  const out:[string,string][]=[['APA (7th edition)',apa(c)],['MLA (9th edition)',mla(c)],['Chicago (author-date)',chicago(c)]];
  return <main className="public-page-body"><Head title="Free citation generator." lead="Make APA, MLA and Chicago citations for books, journal articles and websites. Paste a DOI to fill in the details automatically."/>
  <section className="panel ost-block"><div className="ost-row"><input placeholder="Paste a DOI, e.g. 10.1038/nature12373" value={doi} onChange={e=>setDoi(e.target.value)} onKeyDown={e=>e.key==='Enter'&&look()}/><button type="button" className="primary" onClick={look}>Fill from DOI</button></div>{msg&&<p className="muted">{msg}</p>}</section>
  <div className="calculator"><section className="panel"><div className="ost-chips">{(['book','article','web'] as const).map(t=><button type="button" key={t} className={c.type===t?'ost-chip on':'ost-chip'} onClick={()=>setC({...c,type:t})}>{t==='book'?'Book':t==='article'?'Journal article':'Website'}</button>)}</div><div className="form-grid">
    <Field label="Authors" hint="Separate with semicolons: Sharma, Anita; Rao, Vikram"><input value={c.authors} onChange={set('authors')}/></Field><Field label="Year"><input value={c.year} onChange={set('year')}/></Field><Field label="Title"><input value={c.title} onChange={set('title')}/></Field>
    {c.type!=='book'&&<Field label={c.type==='article'?'Journal':'Website name'}><input value={c.container} onChange={set('container')}/></Field>}
    {c.type==='book'&&<><Field label="Publisher"><input value={c.publisher} onChange={set('publisher')}/></Field><Field label="City (Chicago only)"><input value={c.city} onChange={set('city')}/></Field></>}
    {c.type==='article'&&<><Field label="Volume"><input value={c.volume} onChange={set('volume')}/></Field><Field label="Issue"><input value={c.issue} onChange={set('issue')}/></Field><Field label="Pages"><input value={c.pages} onChange={set('pages')} placeholder="45–67"/></Field></>}
    <Field label="DOI (optional)"><input value={c.doi} onChange={set('doi')}/></Field><Field label="URL (optional)"><input value={c.url} onChange={set('url')}/></Field>{c.type==='web'&&<Field label="Date accessed (MLA)"><input value={c.accessed} onChange={set('accessed')} placeholder="21 Dec. 2026"/></Field>}
  </div></section>
  <section className="panel ost-preview">{out.map(([k,t])=><div key={k} className="ost-bio"><p className="eyebrow">{k}</p><p className="ost-cite">{rich(t)}</p><CopyButton text={plain(t)}/></div>)}</section></div>
  <Notes title="Check before you submit"><p>Citation styles have many special cases (editors, translations, editions, chapters). Use this as a strong first draft and check it against your institution’s guide. Italics show here; copied text is plain, so italicise titles in your document.</p></Notes>
  <Related skip="/tools/citation-generator"/></main>;
}

/* ---------------- ISBN / ISSN / DOI */
export function IsbnIssnDoi(){
  const [a,setA]=useState<string|null>(null);
  const R:Record<string,{h:string,p:React.ReactNode}>={
    book:{h:'You need an ISBN',p:<>An ISBN identifies a book: one number for each format and edition. In India it is free from the Raja Rammohun Roy National Agency at <a href="https://isbn.gov.in" target="_blank" rel="noopener">isbn.gov.in</a>. See our <a href="/tools/isbn">ISBN guide and barcode maker</a>, or publish with us and get it free.</>},
    serial:{h:'You need an ISSN',p:<>An ISSN identifies a journal, magazine, newsletter, annual report or book series that keeps coming out. In India, ISSNs are assigned free by the ISSN National Centre at the National Science Library, CSIR-NIScPR. Apply online at <a href="https://nsl.niscpr.res.in" target="_blank" rel="noopener">nsl.niscpr.res.in</a>. The centre says it has no agents or brokers.</>},
    article:{h:'You need a DOI',p:<>A DOI gives an article, chapter, dataset or report a permanent link that still works if the web address changes. DOIs are issued through registration agencies such as Crossref, usually to publishers and journals that are members. If you publish in a journal, it normally assigns the DOI for you.</>},
    both:{h:'You may need more than one',p:<>An edited book series can have an ISSN for the series and an ISBN for each volume. A journal has an ISSN, and each article in it can have a DOI. A book can have an ISBN, and its chapters DOIs.</>},
  };
  return <main className="public-page-body narrow-tool"><Head title="ISBN, ISSN or DOI: which do I need?" lead="Pick what you are publishing to see which identifier you need and how to get it in India."/>
  <div className="ost-options">{[['book','A book (print or ebook), one-off'],['serial','A journal, magazine, newsletter or annual series'],['article','A research article, chapter, report or dataset'],['both','A book series or a journal with articles']].map(([k,l])=><button type="button" key={k} className={a===k?'ost-option on':'ost-option'} onClick={()=>setA(k)}>{l}<ArrowRight size={16}/></button>)}</div>
  {a&&<section className="panel ost-block"><h2>{R[a].h}</h2><p>{R[a].p}</p></section>}
  <Notes title="The three at a glance"><ul><li><strong>ISBN</strong>: 13 digits, for books. Free in India.</li><li><strong>ISSN</strong>: 8 digits (e.g. 1234-5678), for publications that continue in issues. Free in India.</li><li><strong>DOI</strong>: starts with 10., for a single piece of scholarly work, via an agency such as Crossref.</li></ul></Notes>
  <Related skip="/tools/isbn-issn-doi"/></main>;
}

/* ---------------- academic proposal */
export function AcademicProposal(){
  const [v,setV]=useLocal('osp-acad',{title:'',author:'',affiliation:'',summary:'',audience:'',why:'',competitors:'',toc:'',length:'',status:'',timeline:'',bio:''});
  const set=(k:string)=>(e:any)=>setV({...v,[k]:e.target.value});
  const F:[string,string,string][]=[['summary','Summary (200–300 words)','What the book argues or covers, and why now.'],['audience','Who will read it?','Postgraduate students in…, researchers in…, practitioners…'],['why','What is new or different?','The gap in existing literature this book fills.'],['competitors','Comparable books','Title, author, year, and how yours differs (3–5 books).'],['toc','Table of contents','Chapter titles with 2–3 lines on each.'],['length','Length and features','Approx. words, figures, tables, appendices.'],['status','Manuscript status','e.g. 6 of 10 chapters drafted; based on PhD thesis (2024).'],['timeline','Delivery timeline','When the full manuscript will be ready.'],['bio','About the author(s)','Position, research, relevant publications.']];
  const text=[`BOOK PROPOSAL\n${v.title}\n${v.author}${v.affiliation?', '+v.affiliation:''}`,...F.map(([k,l])=>(v as any)[k]?`${l.toUpperCase()}\n${(v as any)[k]}`:'')].filter(Boolean).join('\n\n');
  return <main className="public-page-body"><Head eyebrow="FOR PROFESSORS & RESEARCHERS" title="Academic book proposal builder." lead="The sections publishers ask for, in order. Fill them in, then copy or print your proposal. Saved on this device."/>
  <div className="calculator"><section className="panel ost-noprint"><div className="form-grid">{[['title','Working title'],['author','Author(s)'],['affiliation','Institution']].map(([k,l])=><Field key={k} label={l}><input value={(v as any)[k]} onChange={set(k)}/></Field>)}</div><div className="form-grid ost-1">{F.map(([k,l,ph])=><Field key={k} label={l}><textarea rows={3} placeholder={ph} value={(v as any)[k]} onChange={set(k)}/></Field>)}</div></section>
  <section className="panel ost-preview ost-sheet-plain"><pre>{text}</pre><div className="ost-row ost-noprint"><CopyButton text={text}/><PrintButton/></div></section></div>
  <Cta title="Publish your academic book with us" body="Free publishing with an ISBN, print and ebook editions, and 100% of royalties." href="/free-publishing" label="Publish for free"/>
  <Related skip="/tools/academic-proposal"/></main>;
}

/* ---------------- thesis to book */
const THESIS:[string,string[]][]=[['Reframe it',['Write a new introduction for readers, not examiners: start with the question, not the literature.','Choose a title a general reader would search for.','Decide who the book is for: students, specialists or a wider audience.']],['Cut',['Shorten or remove the literature review; weave key sources into the chapters.','Move the methodology chapter to an appendix or a short section.','Remove repetition: theses repeat arguments at the start and end of every chapter.','Cut “In this chapter I will…” signposting.']],['Restructure',['Make each chapter able to stand alone.','Turn the conclusion into a forward-looking final chapter.','Replace dense tables with fewer, clearer figures.']],['Update and check',['Add research published since you submitted.','Get permission for any images, quotations or data you do not own.','Check your university’s rules on publishing your thesis, and any repository embargo.']],['Prepare to publish',['Write a book proposal (try our proposal builder).','Format the manuscript with a book template.','Get an ISBN, or publish with a publisher that provides one.']]];
export function ThesisToBook(){
  const [done,setDone]=useLocal<string[]>('osp-thesis',[]);const all=THESIS.flatMap(x=>x[1]);const pct=Math.round(done.length/all.length*100);
  return <main className="public-page-body narrow-tool"><Head eyebrow="FOR RESEARCHERS" title="Thesis to book checklist." lead="A thesis proves you can do research. A book has to hold a reader. Tick off each step as you revise."/>
  <div className="ost-progress big"><span style={{width:pct+'%'}}/></div><p className="muted">{done.length} of {all.length} done</p>
  {THESIS.map(([h,items])=><section key={h} className="panel ost-block"><h3>{h}</h3>{items.map(it=><label key={it} className="ost-check"><input type="checkbox" checked={done.includes(it)} onChange={e=>setDone(e.target.checked?[...done,it]:done.filter(x=>x!==it))}/>{it}</label>)}</section>)}
  <Notes title="Next steps"><p>Use the <a href="/tools/academic-proposal">academic proposal builder</a> and the <a href="/tools/citation-generator">citation generator</a>, then format your manuscript with a <a href="/tools/book-templates">free template</a>.</p></Notes>
  <Related skip="/tools/thesis-to-book"/></main>;
}

/* ---------------- business book planner */
const GOALS:Record<string,{type:string,words:string,chapters:string[],tip:string}>={
  clients:{type:'A practical “how-to” book that shows your method',words:'30,000 – 45,000',chapters:['The problem your clients face','Why the usual fixes fail','Your method, in one picture','Step 1 of your method','Step 2','Step 3','Case study: a client before and after','Common mistakes','How to get started (and how to work with you)'],tip:'End each chapter with a free worksheet or checklist readers download from your site: this turns readers into leads.'},
  authority:{type:'An idea-led book with a clear argument',words:'45,000 – 60,000',chapters:['The big idea','What everyone gets wrong','The evidence','Principle 1','Principle 2','Principle 3','What this means for leaders','The road ahead'],tip:'Pitch chapters as articles to newspapers and LinkedIn before launch.'},
  speaking:{type:'A story-led book built around your talk',words:'35,000 – 50,000',chapters:['Your story','The turning point','Lesson 1','Lesson 2','Lesson 3','Lessons in action','Your challenge to the reader'],tip:'Sell signed copies in bulk to event organisers as part of your speaking fee.'},
  legacy:{type:'A company or founder story',words:'50,000 – 70,000',chapters:['Where it began','The early struggle','The first break','Growth and mistakes','The people','What we learned','What comes next'],tip:'Collect photos and interviews early; they take the longest.'},
};
export function BusinessBookPlanner(){
  const [g,setG]=useState('clients');const [field,setField]=useState('');const P=GOALS[g];
  const text=`${P.type}${field?` for ${field}`:''}\nLength: ${P.words} words\n\nChapter plan:\n${P.chapters.map((c,i)=>`${i+1}. ${c}`).join('\n')}\n\nTip: ${P.tip}`;
  return <main className="public-page-body"><Head eyebrow="FOR ENTREPRENEURS" title="Business book planner." lead="Pick what you want the book to do for your business. Get the right kind of book, a length and a chapter plan."/>
  <section className="panel ost-block"><div className="ost-chips">{[['clients','Win clients'],['authority','Build authority'],['speaking','Get speaking gigs'],['legacy','Tell the company story']].map(([k,l])=><button type="button" key={k} className={g===k?'ost-chip on':'ost-chip'} onClick={()=>setG(k)}>{l}</button>)}</div><Field label="Your field (optional)"><input value={field} onChange={e=>setField(e.target.value)} placeholder="small restaurant owners"/></Field></section>
  <section className="panel ost-preview"><p className="eyebrow">YOUR PLAN</p><h2>{P.type}</h2><p>{P.words} words</p><ol>{P.chapters.map(c=><li key={c}>{c}</li>)}</ol><p className="ost-note">{P.tip}</p><CopyButton text={text} label="Copy plan"/></section>
  <Cta title="Want it done for you?" body="Our Expert packages cover editing, design and launch, priced up front." href="/services" label="See Expert packages"/>
  <Related skip="/tools/business-book-planner"/></main>;
}
