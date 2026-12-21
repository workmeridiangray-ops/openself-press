'use client';
import React,{useEffect,useMemo,useRef,useState} from 'react';
import {ArrowRight,Download,Upload} from 'lucide-react';
import {SIZES,MM_PER_PAGE,Field,Cta,Related,Head,Notes,num,downloadBlob,type Size} from './shared';

/* ---------------- trim size picker */
const TQ:{q:string,a:[string,Partial<Record<Size,number>>][]}[]=[
  {q:'What kind of book is it?',a:[['Novel, memoir or short stories',{A5:3,B6:1,'6x9':1}],['Non-fiction, self-help or business',{'6x9':3,A5:2}],['Textbook, workbook or guide',{B5:3,A4:2}],['Poetry or a small gift book',{B6:3,A5:2}],['Children’s picture book or activity book',{A4:3,B5:2}]]},
  {q:'About how many words?',a:[['Under 20,000',{B6:2,A5:1}],['20,000 – 60,000',{A5:2,B6:1,'6x9':1}],['60,000 – 120,000',{A5:1,'6x9':2,B5:1}],['More than 120,000',{'6x9':2,B5:2}]]},
  {q:'Does it have many images, tables or diagrams?',a:[['No, almost all text',{A5:1,B6:1}],['Some',{'6x9':1,B5:1}],['Yes, a lot',{B5:2,A4:2}]]},
  {q:'What matters most to you?',a:[['A low price per copy',{A5:2,B6:1}],['Easy to carry and read on the go',{B6:2,A5:1}],['Looks like books in its genre',{}],['Room for wide pages and diagrams',{B5:1,A4:2}]]},
];
export function TrimSize(){
  const [ans,setAns]=useState<number[]>([]);const done=ans.length===TQ.length;
  const score:Record<string,number>={A5:0,'6x9':0,B5:0,B6:0,A4:0};ans.forEach((a,q)=>{Object.entries(TQ[q].a[a][1]).forEach(([k,v])=>{score[k]+=v as number})});
  const best=(Object.entries(score).sort((a,b)=>b[1]-a[1])[0][0]) as Size;const s=SIZES.find(x=>x.id===best)!;
  return <main className="public-page-body narrow-tool"><Head title="Which trim size should my book be?" lead="Four questions to pick a book size. Every size here is one we print."/>
  {!done?<section className="panel ost-quiz"><p className="muted">Question {ans.length+1} of {TQ.length}</p><div className="ost-progress"><span style={{width:`${ans.length/TQ.length*100}%`}}/></div><h2>{TQ[ans.length].q}</h2><div className="ost-options">{TQ[ans.length].a.map((a,i)=><button type="button" key={a[0]} className="ost-option" onClick={()=>setAns([...ans,i])}>{a[0]}<ArrowRight size={16}/></button>)}</div>{ans.length>0&&<button type="button" className="ost-link" onClick={()=>setAns(ans.slice(0,-1))}>← Back</button>}</section>
  :<section className="panel ost-quiz"><p className="eyebrow">OUR SUGGESTION</p><h2>{s.label} · {s.mm}</h2><p>{s.use}.</p><div className="ost-size-demo"><div style={{width:s.w*0.9,height:s.h*0.9}}>{s.label}</div></div><div className="ost-row"><a className="primary" href={`/tools/book-templates`}>Get the {s.label} Word template<ArrowRight size={16}/></a><a className="ost-btn" href="/tools/words-to-pages">See page count & cost</a></div><button type="button" className="ost-link" onClick={()=>setAns([])}>Start again</button></section>}
  <Notes title="Common sizes in India"><ul>{SIZES.map(x=><li key={x.id}><strong>{x.label}</strong> ({x.mm}): {x.use}.</li>)}</ul><p>A larger page fits more words, so a thick novel can become thinner and cheaper at 6 × 9 than at A5, but it may look unusual on a fiction shelf.</p></Notes>
  <Related skip="/tools/trim-size"/></main>;
}

/* ---------------- spine & cover template */
export function CoverTemplate(){
  const [size,setSize]=useState<Size>('A5');const [pages,setPages]=useState('200');const [bleed,setBleed]=useState('3');
  const s=SIZES.find(x=>x.id===size)!;const p=Math.max(24,Number(pages)||0);const b=Number(bleed)||0;
  const spine=Math.max(1,+(p*MM_PER_PAGE).toFixed(1));const W=+(s.w*2+spine+b*2).toFixed(1);const H=+(s.h+b*2).toFixed(1);const safe=5;
  const svg=useMemo(()=>{const x1=b,x2=b+s.w,x3=b+s.w+spine,x4=W-b;const t=(x:number,y:number,txt:string,sz=5,c='#555')=>`<text x="${x}" y="${y}" font-family="Arial" font-size="${sz}" fill="${c}" text-anchor="middle">${txt}</text>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#fff"/><rect x="0" y="0" width="${W}" height="${H}" fill="#ffe3e3"/><rect x="${b}" y="${b}" width="${W-2*b}" height="${H-2*b}" fill="#fff" stroke="#000" stroke-width="0.3"/><rect x="${x3}" y="${b}" width="0" height="0"/><rect x="${x1+safe}" y="${b+safe}" width="${s.w-2*safe}" height="${s.h-2*safe}" fill="none" stroke="#3b82f6" stroke-width="0.3" stroke-dasharray="2 1"/><rect x="${x3+safe}" y="${b+safe}" width="${s.w-2*safe}" height="${s.h-2*safe}" fill="none" stroke="#3b82f6" stroke-width="0.3" stroke-dasharray="2 1"/><rect x="${x2}" y="${b}" width="${spine}" height="${s.h}" fill="#eef3e8" stroke="#1E3A2B" stroke-width="0.3"/>${t((x1+x2)/2,H/2-6,'BACK COVER',7,'#999')}${t((x1+x2)/2,H/2+2,`${s.w} × ${s.h} mm`,4)}${t((x3+x4)/2,H/2-6,'FRONT COVER',7,'#999')}${t((x3+x4)/2,H/2+2,`${s.w} × ${s.h} mm`,4)}${t((x1+x2)/2,b+s.h-safe-14,'Barcode area (about 38 × 25 mm)',3.5)}<rect x="${(x1+x2)/2-19}" y="${b+s.h-safe-12}" width="38" height="25" fill="none" stroke="#999" stroke-width="0.3" stroke-dasharray="1 1"/><g transform="translate(${x2+spine/2} ${H/2}) rotate(90)">${t(0,1.5,`SPINE ${spine} mm`,Math.min(4,spine*0.6),'#1E3A2B')}</g>${t(W/2,b-0.8,`Full cover ${W} × ${H} mm with ${b} mm bleed · red = bleed (trimmed off) · blue dashes = keep text inside`,2.6,'#a33')}</svg>`},[s,spine,W,H,b]);
  const png=()=>{const img=new Image();const scale=300/25.4;const c=document.createElement('canvas');c.width=Math.round(W*scale);c.height=Math.round(H*scale);img.onload=()=>{const x=c.getContext('2d')!;x.drawImage(img,0,0,c.width,c.height);c.toBlob(bl=>bl&&downloadBlob(bl,`cover-template-${size}-${p}pages.png`,'image/png'),'image/png')};img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.replace(`width="${W}mm" height="${H}mm"`,`width="${c.width}" height="${c.height}"`))};
  return <main className="public-page-body"><Head title="Spine width & cover template." lead="Enter your trim size and page count. Download a full-wrap template (back, spine and front) to design your cover on."/>
  <div className="calculator"><section className="panel"><div className="form-grid">
    <Field label="Trim size"><select value={size} onChange={e=>setSize(e.target.value as Size)}>{SIZES.map(x=><option key={x.id} value={x.id}>{x.label} — {x.mm}</option>)}</select></Field>
    <Field label="Page count" hint={<>Not sure? Use the <a href="/tools/words-to-pages">words to pages tool</a>.</>}><input type="number" min={24} max={2000} value={pages} onChange={e=>setPages(e.target.value)}/></Field>
    <Field label="Bleed (mm)" hint="3 mm is standard. The bleed is cut off after printing."><input type="number" min={0} max={6} step="0.5" value={bleed} onChange={e=>setBleed(e.target.value)}/></Field>
  </div></section>
  <section className="panel calculator-result"><p className="eyebrow">YOUR COVER</p><h2>{spine} mm</h2><p>spine width (approximate, 70 GSM paper)</p><hr/><h3>{W} × {H} mm</h3><p>full cover with bleed</p>{spine<6&&<p className="muted">Spines under about 6 mm are too thin for text. Leave the spine plain.</p>}<div className="ost-row"><button type="button" className="primary" onClick={()=>downloadBlob(svg,`cover-template-${size}-${p}pages.svg`,'image/svg+xml')}><Download size={16}/>SVG</button><button type="button" className="ost-btn" onClick={png}><Download size={16}/>PNG (300 DPI)</button></div></section></div>
  <section className="ost-preview-wide" dangerouslySetInnerHTML={{__html:svg.replace(/width="[\d.]+mm" height="[\d.]+mm"/,'width="100%"')}}/>
  <Notes title="Using the template"><p>Put the template on its own layer in Canva, Photoshop, Affinity or Illustrator, design over it, then hide it before you export. Export a PDF at 300 DPI. The spine width depends on the paper, so when you publish with us we confirm the exact width from your final page count before printing.</p></Notes>
  <Related skip="/tools/cover-template"/></main>;
}

/* ---------------- 3D mockup */
export function BookMockup(){
  const [img,setImg]=useState<HTMLImageElement|null>(null);const [bg,setBg]=useState('#ede8df');const [thick,setThick]=useState(28);const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{const c=ref.current;if(!c)return;const x=c.getContext('2d')!;const W=1600,H=1200;c.width=W;c.height=H;x.fillStyle=bg;x.fillRect(0,0,W,H);
    const ch=820,cw=img?Math.round(ch*img.width/img.height):560;const bx=(W-cw)/2+thick/2,by=(H-ch)/2;
    // shadow
    x.save();x.filter='blur(28px)';x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.ellipse(W/2+40,by+ch+12,cw*0.62,26,0,0,Math.PI*2);x.fill();x.restore();
    // page block on the right
    x.fillStyle='#f7f3ea';x.beginPath();x.moveTo(bx+cw,by+6);x.lineTo(bx+cw+thick*0.55,by+14);x.lineTo(bx+cw+thick*0.55,by+ch+2);x.lineTo(bx+cw,by+ch-4);x.closePath();x.fill();
    x.strokeStyle='rgba(0,0,0,.08)';for(let i=1;i<9;i++){const xx=bx+cw+i*thick*0.06;x.beginPath();x.moveTo(xx,by+8+i);x.lineTo(xx,by+ch-2);x.stroke()}
    // spine
    x.fillStyle='#222';x.beginPath();x.moveTo(bx-thick,by+10);x.lineTo(bx,by);x.lineTo(bx,by+ch);x.lineTo(bx-thick,by+ch-6);x.closePath();x.fill();
    if(img){x.save();x.beginPath();x.moveTo(bx-thick,by+10);x.lineTo(bx,by);x.lineTo(bx,by+ch);x.lineTo(bx-thick,by+ch-6);x.closePath();x.clip();x.globalAlpha=.55;x.drawImage(img,0,0,Math.max(1,img.width*0.04),img.height,bx-thick,by,thick,ch);x.restore()}
    // front
    if(img)x.drawImage(img,bx,by,cw,ch);else{x.fillStyle='#1E3A2B';x.fillRect(bx,by,cw,ch);x.fillStyle='#F6F1E3';x.font='600 54px Georgia';x.textAlign='center';x.fillText('Your cover here',bx+cw/2,by+ch/2)}
    const g=x.createLinearGradient(bx,0,bx+40,0);g.addColorStop(0,'rgba(0,0,0,.35)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(bx,by,40,ch);
    const gl=x.createLinearGradient(bx,by,bx+cw,by+ch);gl.addColorStop(0,'rgba(255,255,255,.12)');gl.addColorStop(.5,'rgba(255,255,255,0)');x.fillStyle=gl;x.fillRect(bx,by,cw,ch);
    x.fillStyle='rgba(0,0,0,.45)';x.font='22px Arial';x.textAlign='right';x.fillText('Made with openshelfpress.com',W-30,H-28);
  },[img,bg,thick]);
  const load=(f?:File)=>{if(!f)return;const r=new FileReader();r.onload=()=>{const i=new Image();i.onload=()=>setImg(i);i.src=String(r.result)};r.readAsDataURL(f)};
  return <main className="public-page-body"><Head title="3D book mockup maker." lead="Upload your front cover and download a 3D mockup for Instagram, WhatsApp or your website. Your image stays in your browser."/>
  <div className="calculator"><section className="panel"><div className="form-grid"><Field label="Front cover image (JPG or PNG)"><input type="file" accept="image/*" onChange={e=>load(e.target.files?.[0])}/></Field><Field label="Background colour"><input type="color" value={bg} onChange={e=>setBg(e.target.value)}/></Field><Field label="Book thickness"><input type="range" min={10} max={60} value={thick} onChange={e=>setThick(Number(e.target.value))}/></Field></div><button type="button" className="primary" onClick={()=>ref.current?.toBlob(b=>b&&downloadBlob(b,'book-mockup.png','image/png'))}><Download size={16}/>Download PNG</button></section>
  <section className="panel"><canvas ref={ref} className="ost-canvas"/></section></div>
  <Notes title="Tips"><p>Use the same file you will print, at least 1,600 pixels tall. A plain background in one of your cover’s colours usually looks best. Share the mockup before launch to build interest.</p></Notes>
  <Related skip="/tools/book-mockup"/></main>;
}

/* ---------------- manuscript checker (reads .docx in the browser) */
async function unzip(buf:ArrayBuffer){const v=new DataView(buf);let e=buf.byteLength-22;while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw new Error('This is not a .docx file.');const count=v.getUint16(e+10,true);let p=v.getUint32(e+16,true);const files:Record<string,()=>Promise<string>>={};const dec=new TextDecoder();
  for(let i=0;i<count;i++){const method=v.getUint16(p+10,true),csize=v.getUint32(p+20,true),nl=v.getUint16(p+28,true),xl=v.getUint16(p+30,true),cl=v.getUint16(p+32,true),off=v.getUint32(p+42,true);const name=dec.decode(new Uint8Array(buf,p+46,nl));
    files[name]=async()=>{const lnl=v.getUint16(off+26,true),lxl=v.getUint16(off+28,true);const data=new Uint8Array(buf,off+30+lnl+lxl,csize);if(method===0)return dec.decode(data);const ds=new (window as any).DecompressionStream('deflate-raw');const out=await new Response(new Blob([data]).stream().pipeThrough(ds)).arrayBuffer();return dec.decode(out)};p+=46+nl+xl+cl}
  return files}
type Finding={level:'ok'|'warn'|'fix',text:string};
export function ManuscriptChecker(){
  const [res,setRes]=useState<{name:string,facts:[string,string][],items:Finding[]}|null>(null);const [err,setErr]=useState('');const [busy,setBusy]=useState(false);
  const run=async(f?:File)=>{if(!f)return;setErr('');setRes(null);setBusy(true);try{
    const files=await unzip(await f.arrayBuffer());if(!files['word/document.xml'])throw new Error('No document found inside. Save the file as .docx from Word and try again.');
    const doc=await files['word/document.xml']();const styles=files['word/styles.xml']?await files['word/styles.xml']():'';
    const text=(doc.match(/<w:t[^>]*>([^<]*)<\/w:t>/g)||[]).map(t=>t.replace(/<[^>]+>/g,'')).join(' ');
    const words=(text.match(/\S+/g)||[]).length;
    const pg=doc.match(/<w:pgSz[^>]*w:w="(\d+)"[^>]*w:h="(\d+)"/);const mar=doc.match(/<w:pgMar[^>]*\/>/)?.[0]||'';const m=(k:string)=>{const r=mar.match(new RegExp(`w:${k}="(-?\\d+)"`));return r?Math.round(Number(r[1])/56.7):null};
    const wmm=pg?Math.round(Number(pg[1])/56.7):null,hmm=pg?Math.round(Number(pg[2])/56.7):null;
    const match=SIZES.find(s=>wmm!=null&&Math.abs(s.w-wmm)<=2&&Math.abs(s.h-(hmm||0))<=2);
    const fonts=new Set<string>();(doc+styles).replace(/w:ascii="([^"]+)"/g,(_,f)=>{fonts.add(f);return ''});
    const paras=doc.split('</w:p>');const h1=(doc.match(/<w:pStyle w:val="(Heading1|heading1|Heading 1)"\/>/g)||[]).length;
    let emptyRuns=0,run=0;for(const pp of paras){const has=/<w:t[^>]*>[^<]*\S/.test(pp)||/<w:drawing/.test(pp);if(!has){run++;if(run===3)emptyRuns++}else run=0}
    const pageBreaks=(doc.match(/<w:br w:type="page"\/>/g)||[]).length;const images=(doc.match(/<w:drawing>/g)||[]).length;
    const tracked=(doc.match(/<w:(ins|del) /g)||[]).length;const comments=!!files['word/comments.xml'];const highlight=(doc.match(/<w:highlight /g)||[]).length;
    const dbl=(text.match(/\S {2,}\S/g)||[]).length;const straight=(text.match(/["']/g)||[]).length,curly=(text.match(/[“”‘’]/g)||[]).length;const tabs=(doc.match(/<w:tab\/>/g)||[]).length;
    const items:Finding[]=[];
    if(!pg)items.push({level:'warn',text:'No page size found. Set the page size in Layout → Size.'});else if(match)items.push({level:'ok',text:`Page size is ${match.label} (${match.mm}), a size we print.`});else items.push({level:'fix',text:`Page size is ${wmm} × ${hmm} mm, which is not a book trim size. Set it to your trim size (for example A5, 148 × 210 mm) or use one of our free templates.`});
    const ml=[m('top'),m('bottom'),m('left'),m('right')];if(ml.some(x=>x!=null&&x<12))items.push({level:'fix',text:`Some margins are under 12 mm (top ${ml[0]}, bottom ${ml[1]}, inside/left ${ml[2]}, outside/right ${ml[3]} mm). Text may be cut or lost in the binding. Aim for 15–20 mm, with extra on the inside.`});else if(ml[0]!=null)items.push({level:'ok',text:`Margins look safe (top ${ml[0]}, bottom ${ml[1]}, left ${ml[2]}, right ${ml[3]} mm).`});
    if(h1===0)items.push({level:'warn',text:'No chapter titles use the Heading 1 style. Using it gives you an automatic contents page and consistent chapter starts.'});else items.push({level:'ok',text:`${h1} chapter titles use the Heading 1 style.`});
    if(fonts.size>4)items.push({level:'warn',text:`${fonts.size} different fonts are used (${[...fonts].slice(0,6).join(', ')}). Most books use one font for body text and at most one more for headings.`});
    if(emptyRuns)items.push({level:'fix',text:`${emptyRuns} places use 3 or more empty lines for spacing. Use “Page break before” or paragraph spacing instead, or layout will shift.`});
    if(tracked)items.push({level:'fix',text:`${tracked} tracked changes are still in the file. Accept or reject them all (Review → Accept) before submitting.`});
    if(comments)items.push({level:'fix',text:'The file contains comments. Delete them (Review → Delete all comments).'});
    if(highlight)items.push({level:'warn',text:`${highlight} highlighted passages. Highlights will not print well; remove them.`});
    if(dbl>5)items.push({level:'warn',text:`${dbl} places have double spaces between words or sentences. Use Find and Replace to change two spaces to one.`});
    if(straight>20&&curly>20)items.push({level:'warn',text:'Both straight (" \') and curly (“ ”) quotation marks are used. Pick one style throughout.'});
    if(tabs>20)items.push({level:'warn',text:`${tabs} tab characters. If they indent paragraphs, use a first-line indent in the paragraph style instead.`});
    if(images)items.push({level:'warn',text:`${images} images. Check each is at least 300 DPI at its printed size with the image DPI checker.`});
    if(pageBreaks)items.push({level:'ok',text:`${pageBreaks} manual page breaks.`});
    setRes({name:f.name,facts:[['Words',num(words)],['Page size',wmm?`${wmm} × ${hmm} mm`:'—'],['Chapters (Heading 1)',String(h1)],['Images',String(images)],['Fonts',[...fonts].slice(0,4).join(', ')||'—']],items});
  }catch(e:any){setErr(e.message||'Could not read this file.')}setBusy(false)};
  return <main className="public-page-body"><Head title="Manuscript readiness checker." lead="Upload your Word file (.docx) and get a fix list before you submit it for printing. The file is checked in your browser and never uploaded."/>
  <section className="panel ost-block"><label className="ost-drop"><Upload size={22}/><span>{busy?'Checking…':'Choose a .docx file'}</span><input type="file" accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={e=>run(e.target.files?.[0])}/></label>{err&&<p className="ost-warn">{err}</p>}</section>
  {res&&<section className="panel ost-block"><h2>{res.name}</h2><dl className="ost-dl">{res.facts.map(([k,v])=><React.Fragment key={k}><dt>{k}</dt><dd>{v}</dd></React.Fragment>)}</dl><ul className="ost-findings">{res.items.map((it,i)=><li key={i} className={it.level}>{it.text}</li>)}</ul></section>}
  <Notes title="What we check"><p>Page size and margins, chapter heading styles, fonts, leftover tracked changes and comments, highlights, empty lines used for spacing, double spaces, mixed quotation marks, tab indents and images. It does not judge your writing. Start with a clean file from our <a href="/tools/book-templates">free Word templates</a>.</p></Notes>
  <Cta title="Let us check it properly" body="Free publishing includes a file check by our team before anything is printed." href="/free-publishing" label="Publish for free"/>
  <Related skip="/tools/manuscript-checker"/></main>;
}

/* ---------------- image DPI */
export function ImageDpi(){
  const [im,setIm]=useState<{w:number,h:number,name:string}|null>(null);const [size,setSize]=useState<string>('A5');const [cw,setCw]=useState('148');const [chh,setChh]=useState('210');
  const w=size==='custom'?Number(cw):SIZES.find(s=>s.id===size)!.w;const h=size==='custom'?Number(chh):SIZES.find(s=>s.id===size)!.h;
  const dpi=im&&w&&h?Math.floor(Math.min(im.w/(w/25.4),im.h/(h/25.4))):0;
  const load=(f?:File)=>{if(!f)return;const u=URL.createObjectURL(f);const i=new Image();i.onload=()=>{setIm({w:i.naturalWidth,h:i.naturalHeight,name:f.name});URL.revokeObjectURL(u)};i.src=u};
  return <main className="public-page-body"><Head title="Image DPI checker." lead="Check whether a cover or photo has enough pixels to print sharply at its size. Your image never leaves your browser."/>
  <div className="calculator"><section className="panel"><div className="form-grid"><Field label="Image"><input type="file" accept="image/*" onChange={e=>load(e.target.files?.[0])}/></Field><Field label="Printed size"><select value={size} onChange={e=>setSize(e.target.value)}>{SIZES.map(s=><option key={s.id} value={s.id}>Full page / front cover {s.label} ({s.mm})</option>)}<option value="custom">Custom size</option></select></Field>{size==='custom'&&<><Field label="Width (mm)"><input type="number" value={cw} onChange={e=>setCw(e.target.value)}/></Field><Field label="Height (mm)"><input type="number" value={chh} onChange={e=>setChh(e.target.value)}/></Field></>}</div></section>
  <section className="panel calculator-result"><p className="eyebrow">PRINT RESOLUTION</p>{!im?<><h2>—</h2><p>Choose an image.</p></>:<><h2>{dpi} DPI</h2><p className={dpi>=300?'ost-ok':dpi>=200?'':'ost-warn'}>{dpi>=300?'Sharp: good for print.':dpi>=200?'Acceptable for photos inside the book, but soft for a cover.':'Too low: it will look blurry or pixelated in print.'}</p><hr/><p>{im.name}: {num(im.w)} × {num(im.h)} px</p><p className="muted">For 300 DPI at {w} × {h} mm you need {num(Math.ceil(w/25.4*300))} × {num(Math.ceil(h/25.4*300))} px.</p></>}</section></div>
  <Notes title="Why DPI matters"><p>Screens show about 100 pixels per inch, but print needs about 300 for sharp results. Enlarging a small image in an editor does not add detail. Use the original photo or a higher-resolution download instead. For a cover with bleed, add 3 mm on each side.</p></Notes>
  <Related skip="/tools/image-dpi"/></main>;
}
