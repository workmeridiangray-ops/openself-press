'use client';
import React,{useEffect,useRef,useState} from 'react';
import {Download,Upload} from 'lucide-react';
import {Field,Cta,Related,Head,Notes,CopyButton,downloadBlob,SIZES,num,type Size} from './shared';
import {readZip,writeZip,esc,type ZipEntry} from './zip';

/* =====================================================================
   Word (.docx) to EPUB 3
   ===================================================================== */
type Block={kind:'h1'|'h2'|'h3'|'p'|'li'|'oli'|'img'|'hr'|'table',html:string,img?:string};
const W='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const ln=(e:Element)=>(e.localName||e.nodeName||'').replace(/^.*:/,'');
function attr(el:Element,name:string){return el.getAttribute('w:'+name)??el.getAttributeNS(W,name)}
function kids(el:Element,local:string){return Array.from(el.getElementsByTagName('*')).filter(e=>ln(e)===local)}
function directKids(el:Element,local:string){return Array.from(el.children).filter(e=>ln(e)===local)}

export async function docxToBlocks(files:Record<string,ZipEntry>){
  const P=new DOMParser();
  const doc=P.parseFromString(await files['word/document.xml'].text(),'application/xml');
  // style id -> heading level, from styles.xml names ("heading 1"), so localized style ids still work
  const level:Record<string,number>={};
  if(files['word/styles.xml']){const st=P.parseFromString(await files['word/styles.xml'].text(),'application/xml');for(const s of kids(st.documentElement,'style')){const id=attr(s,'styleId')||'';const nm=(directKids(s,'name')[0]&&attr(directKids(s,'name')[0],'val')||'').toLowerCase();const m=nm.match(/^heading ([1-3])$/)||id.toLowerCase().match(/^heading([1-3])$/);if(m)level[id]=Number(m[1]);if(nm==='title')level[id]=1}}
  // numbering: numId -> ordered list or bullets
  const ordered:Record<string,boolean>={};
  if(files['word/numbering.xml']){const nd=P.parseFromString(await files['word/numbering.xml'].text(),'application/xml');const absFmt:Record<string,string>={};for(const an of kids(nd.documentElement,'abstractNum')){const lvl=directKids(an,'lvl').find(l=>attr(l,'ilvl')==='0')||directKids(an,'lvl')[0];const f=lvl&&directKids(lvl,'numFmt')[0];absFmt[attr(an,'abstractNumId')||'']=f?attr(f,'val')||'':''}
    for(const n of kids(nd.documentElement,'num')){const ab=directKids(n,'abstractNumId')[0];const fmt=ab?absFmt[attr(ab,'val')||'']:'';ordered[attr(n,'numId')||'']=!!fmt&&fmt!=='bullet'&&fmt!=='none'}}
  const rels:Record<string,string>={};
  if(files['word/_rels/document.xml.rels']){const r=P.parseFromString(await files['word/_rels/document.xml.rels'].text(),'application/xml');for(const x of Array.from(r.getElementsByTagName('Relationship')))rels[x.getAttribute('Id')||'']=x.getAttribute('Target')||''}
  const blocks:Block[]=[];const images:{name:string,path:string,alt:string}[]=[];const notes:Record<string,string>={};let noteNo=0;const noteNum:Record<string,number>={};
  // runs -> inline html; footnote references become numbered links
  const runs=(p:Element)=>{let html='';
    const rs=Array.from(p.children).flatMap(c=>ln(c)==='r'?[c]:ln(c)==='hyperlink'||ln(c)==='ins'||ln(c)==='smartTag'?directKids(c,'r'):[]);
    for(const r of rs){
      const rpr=directKids(r,'rPr')[0];const on=(tag:string)=>{const e=rpr&&directKids(rpr,tag)[0];return !!e&&attr(e,'val')!=='0'&&attr(e,'val')!=='false'};
      let t='';for(const c of Array.from(r.children)){const k=ln(c);if(k==='t')t+=esc(c.textContent||'');else if(k==='tab')t+=' ';else if(k==='br')t+=attr(c,'type')==='page'?'':'<br/>';
        else if(k==='footnoteReference'){const id=attr(c,'id')||'';if(!noteNum[id])noteNum[id]=++noteNo;t+=`<a epub:type="noteref" role="doc-noteref" href="#fn${noteNum[id]}" id="ref${noteNum[id]}"><sup>${noteNum[id]}</sup></a>`}
        else if(k==='drawing'){const blip=Array.from(c.getElementsByTagName('*')).find(e=>ln(e)==='blip');const id=blip&&(blip.getAttribute('r:embed')||blip.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','embed'));const pr=Array.from(c.getElementsByTagName('*')).find(e=>ln(e)==='docPr');const alt=(pr&&(pr.getAttribute('descr')||pr.getAttribute('title')))||'';if(id&&rels[id]){const path='word/'+rels[id].replace(/^\.?\//,'').replace(/^word\//,'');const name='img'+(images.length+1)+(path.match(/\.\w+$/)?.[0]||'.png').toLowerCase();images.push({name,path,alt});blocks.push({kind:'img',html:esc(alt),img:name})}}}
      if(!t)continue;if(on('b'))t='<strong>'+t+'</strong>';if(on('i'))t='<em>'+t+'</em>';if(on('u'))t='<u>'+t+'</u>';html+=t;
    }return html};
  const body=kids(doc.documentElement,'body')[0];if(!body)throw new Error('No document body found.');
  for(const el of Array.from(body.children)){
    if(ln(el)==='tbl'){
      let rowsHtml='';directKids(el,'tr').forEach((tr,ri)=>{const cells=directKids(tr,'tc').map(tc=>directKids(tc,'p').map(runs).filter(Boolean).join('<br/>'));const tag=ri===0?'th':'td';rowsHtml+='<tr>'+cells.map(c=>`<${tag}>${c}</${tag}>`).join('')+'</tr>'});
      if(rowsHtml)blocks.push({kind:'table',html:rowsHtml});continue}
    if(ln(el)!=='p')continue;
    const p=el;const ppr=directKids(p,'pPr')[0];const sid=ppr&&directKids(ppr,'pStyle')[0]?attr(directKids(ppr,'pStyle')[0],'val')||'':'';
    const numPr=ppr&&directKids(ppr,'numPr')[0];const numId=numPr&&directKids(numPr,'numId')[0]?attr(directKids(numPr,'numId')[0],'val')||'':'';
    const html=runs(p);
    const lv=level[sid];
    if(lv)blocks.push({kind:('h'+lv) as Block['kind'],html});
    else if(html.trim()==='***'||html.trim()==='* * *')blocks.push({kind:'hr',html:''});
    else if(html.trim())blocks.push({kind:numPr?(ordered[numId]?'oli':'li'):'p',html});
  }
  // footnotes
  if(files['word/footnotes.xml']&&noteNo){const fd=P.parseFromString(await files['word/footnotes.xml'].text(),'application/xml');for(const fn of kids(fd.documentElement,'footnote')){const id=attr(fn,'id')||'';if(noteNum[id])notes[noteNum[id]]=directKids(fn,'p').map(runs).filter(Boolean).join(' ')}}
  // no Heading 1 styles used: treat short lines like "Chapter 3" or "Prologue" as chapter titles
  let guessed=false;
  if(!blocks.some(b=>b.kind==='h1')){for(const b of blocks){const t=b.html.replace(/<[^>]+>/g,'').trim();if(b.kind==='p'&&t.length<=80&&/^(chapter|part|prologue|epilogue|introduction|preface|afterword|अध्याय|भाग|প্রথম|অধ্যায়)\b/i.test(t)){b.kind='h1';guessed=true}}}
  return {blocks,images,notes,guessed};
}

export async function makeEpub(o:{notes?:Record<string,string>,blocks:Block[],images:{name:string,path:string,alt:string}[],files:Record<string,ZipEntry>,title:string,author:string,lang:string,publisher:string,isbn:string,cover?:File}){
  const uid=o.isbn?'urn:isbn:'+o.isbn.replace(/[^0-9X]/gi,''):'urn:uuid:'+crypto.randomUUID();
  // split into chapters at Heading 1
  const chapters:{title:string,blocks:Block[]}[]=[];
  for(const b of o.blocks){if(b.kind==='h1'||!chapters.length)chapters.push({title:b.kind==='h1'?b.html.replace(/<[^>]+>/g,''):'Start',blocks:[]});chapters[chapters.length-1].blocks.push(b)}
  const xhtml=(title:string,body:string)=>`<?xml version="1.0" encoding="utf-8"?>\n<!DOCTYPE html>\n<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="${esc(o.lang)}" xml:lang="${esc(o.lang)}"><head><meta charset="utf-8"/><title>${esc(title)}</title><link rel="stylesheet" type="text/css" href="style.css"/></head><body>${body}</body></html>`;
  const render=(bs:Block[])=>{let s='',list='';const close=()=>{if(list){s+=`</${list}>`;list=''}};
    for(const b of bs){const want=b.kind==='li'?'ul':b.kind==='oli'?'ol':'';if(want!==list){close();if(want){s+=`<${want}>`;list=want}}
      if(want)s+=`<li>${b.html}</li>`;else if(b.kind==='img')s+=`<figure><img src="images/${b.img}" alt="${b.html}"/></figure>`;else if(b.kind==='hr')s+='<hr class="scene"/>';else if(b.kind==='table')s+=`<table>${b.html}</table>`;else if(b.kind==='p')s+=`<p>${b.html}</p>`;else s+=`<${b.kind}>${b.html}</${b.kind}>`}
    close();
    // footnotes referenced in this chapter go at its end
    const refs=[...s.matchAll(/href="#fn(\d+)"/g)].map(m=>m[1]);
    if(refs.length&&o.notes)s+=`<section class="notes" epub:type="footnotes" role="doc-endnotes"><hr/><ol>${refs.map(n=>`<li><aside epub:type="footnote" role="doc-footnote" id="fn${n}"><p>${o.notes![n]||''} <a href="#ref${n}" role="doc-backlink">↩</a></p></aside></li>`).join('')}</ol></section>`;
    return s};
  const files:{name:string,data:Uint8Array|string}[]=[{name:'mimetype',data:'application/epub+zip'},{name:'META-INF/container.xml',data:'<?xml version="1.0"?>\n<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>'}];
  const css='body{font-family:serif;line-height:1.5;margin:0 5%}h1,h2,h3{font-family:sans-serif;line-height:1.25;page-break-after:avoid}h1{margin:2em 0 1em;text-align:center}p{margin:0;text-indent:1.2em;text-align:justify}h1+p,h2+p,h3+p,hr+p,figure+p{text-indent:0}hr.scene{border:0;text-align:center;margin:1em 0}hr.scene::after{content:"* * *"}figure{margin:1em 0;text-align:center}img{max-width:100%}ul,ol{margin:.5em 0 .5em 1.5em}table{border-collapse:collapse;width:100%;margin:1em 0;font-size:.9em}th,td{border:1px solid #999;padding:.3em .5em;text-align:left;vertical-align:top}.notes{font-size:.85em;margin-top:2em}.notes ol{padding-left:1.2em}.notes p{text-indent:0}.cover{text-align:center;margin:0;padding:0}.cover img{max-height:100%}';
  files.push({name:'OEBPS/style.css',data:css});
  const manifest:string[]=['<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>','<item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>','<item id="css" href="style.css" media-type="text/css"/>'];const spine:string[]=[];
  const mime=(n:string)=>n.endsWith('.png')?'image/png':n.endsWith('.gif')?'image/gif':n.endsWith('.svg')?'image/svg+xml':'image/jpeg';
  if(o.cover){const ext=o.cover.type==='image/png'?'.png':'.jpg';const name='cover'+ext;files.push({name:'OEBPS/images/'+name,data:new Uint8Array(await o.cover.arrayBuffer())});manifest.push(`<item id="cover-image" href="images/${name}" media-type="${mime(name)}" properties="cover-image"/>`);files.push({name:'OEBPS/cover.xhtml',data:xhtml('Cover',`<section class="cover" epub:type="cover"><img src="images/${name}" alt="Cover of ${esc(o.title)}"/></section>`)});manifest.push('<item id="cover" href="cover.xhtml" media-type="application/xhtml+xml"/>');spine.push('<itemref idref="cover" linear="yes"/>')}
  files.push({name:'OEBPS/title.xhtml',data:xhtml(o.title,`<section epub:type="titlepage" style="text-align:center;margin-top:30%"><h1>${esc(o.title)}</h1><p style="text-indent:0">${esc(o.author)}</p>${o.publisher?`<p style="text-indent:0;margin-top:3em">${esc(o.publisher)}</p>`:''}</section>`)});manifest.push('<item id="titlepage" href="title.xhtml" media-type="application/xhtml+xml"/>');spine.push('<itemref idref="titlepage"/>');
  chapters.forEach((c,i)=>{const n=`chapter${String(i+1).padStart(3,'0')}.xhtml`;files.push({name:'OEBPS/'+n,data:xhtml(c.title,`<section epub:type="chapter">${render(c.blocks)}</section>`)});manifest.push(`<item id="c${i+1}" href="${n}" media-type="application/xhtml+xml"/>`);spine.push(`<itemref idref="c${i+1}"/>`)});
  for(const im of o.images){const f=o.files[im.path];if(!f)continue;files.push({name:'OEBPS/images/'+im.name,data:await f.bytes()});manifest.push(`<item id="${im.name.replace(/\W/g,'_')}" href="images/${im.name}" media-type="${mime(im.name)}"/>`)}
  const navList=chapters.map((c,i)=>`<li><a href="chapter${String(i+1).padStart(3,'0')}.xhtml">${esc(c.title)}</a></li>`).join('');
  files.push({name:'OEBPS/nav.xhtml',data:xhtml('Contents',`<nav epub:type="toc" id="toc" role="doc-toc"><h1>Contents</h1><ol>${navList}</ol></nav><nav epub:type="landmarks" hidden=""><ol><li><a epub:type="bodymatter" href="chapter001.xhtml">Start of content</a></li></ol></nav>`)});
  files.push({name:'OEBPS/toc.ncx',data:`<?xml version="1.0" encoding="utf-8"?>\n<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1"><head><meta name="dtb:uid" content="${esc(uid)}"/></head><docTitle><text>${esc(o.title)}</text></docTitle><navMap>${chapters.map((c,i)=>`<navPoint id="n${i+1}" playOrder="${i+1}"><navLabel><text>${esc(c.title)}</text></navLabel><content src="chapter${String(i+1).padStart(3,'0')}.xhtml"/></navPoint>`).join('')}</navMap></ncx>`});
  const hasImg=o.images.length>0;const allAlt=o.images.every(i=>i.alt.trim());
  const opf=`<?xml version="1.0" encoding="utf-8"?>\n<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="uid" xml:lang="${esc(o.lang)}"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="uid">${esc(uid)}</dc:identifier><dc:title>${esc(o.title)}</dc:title><dc:creator>${esc(o.author)}</dc:creator><dc:language>${esc(o.lang)}</dc:language>${o.publisher?`<dc:publisher>${esc(o.publisher)}</dc:publisher>`:''}<meta property="dcterms:modified">${new Date().toISOString().replace(/\.\d+Z$/,'Z')}</meta>${o.cover?'<meta name="cover" content="cover-image"/>':''}<meta property="schema:accessMode">textual</meta>${hasImg?'<meta property="schema:accessMode">visual</meta>':''}<meta property="schema:accessModeSufficient">textual</meta><meta property="schema:accessibilityFeature">structuralNavigation</meta><meta property="schema:accessibilityFeature">tableOfContents</meta><meta property="schema:accessibilityFeature">readingOrder</meta>${hasImg&&allAlt?'<meta property="schema:accessibilityFeature">alternativeText</meta>':''}<meta property="schema:accessibilityHazard">none</meta><meta property="schema:accessibilitySummary">This ebook has a navigable table of contents and chapter headings, and its reading order follows the text.${hasImg?(allAlt?' Images have text descriptions.':' Some images may not have text descriptions.'):''}</meta></metadata><manifest>${manifest.join('')}</manifest><spine toc="ncx">${spine.join('')}</spine></package>`;
  files.push({name:'OEBPS/content.opf',data:opf});
  return {epub:writeZip(files),chapters:chapters.length,images:o.images.length,missingAlt:o.images.filter(i=>!i.alt.trim()).length};
}

export function WordToEpub(){
  const [file,setFile]=useState<File|null>(null);const [cover,setCover]=useState<File|null>(null);
  const [title,setTitle]=useState('');const [author,setAuthor]=useState('');const [lang,setLang]=useState('en');const [publisher,setPublisher]=useState('');const [isbn,setIsbn]=useState('');
  const [busy,setBusy]=useState(false);const [err,setErr]=useState('');const [done,setDone]=useState<null|{chapters:number,images:number,missingAlt:number,size:number,guessed:boolean}>(null);
  async function load(f:File){setFile(f);setErr('');setDone(null);try{const z=await readZip(await f.arrayBuffer());if(!z['word/document.xml'])throw new Error('No Word document found inside. Save the file as .docx and try again.');if(z['docProps/core.xml']){const c=new DOMParser().parseFromString(await z['docProps/core.xml'].text(),'application/xml');const t=Array.from(c.getElementsByTagName('*')).find(e=>ln(e)==='title')?.textContent||'';const a=Array.from(c.getElementsByTagName('*')).find(e=>ln(e)==='creator')?.textContent||'';if(t&&!title)setTitle(t);if(a&&!author)setAuthor(a)}}catch(e:any){setErr(e.message||'Could not read this file.')}}
  async function convert(){if(!file)return;setBusy(true);setErr('');try{const z=await readZip(await file.arrayBuffer());const {blocks,images,notes,guessed}=await docxToBlocks(z);if(!blocks.some(b=>b.kind!=='img'))throw new Error('No text found in this document.');const t=title||file.name.replace(/\.docx$/i,'');const r=await makeEpub({notes,blocks,images,files:z,title:t,author:author||'Unknown author',lang,publisher,isbn,cover:cover||undefined});downloadBlob(r.epub.buffer as ArrayBuffer,t.replace(/[^\p{L}\p{N} _-]/gu,'').trim().replace(/\s+/g,'-')+'.epub','application/epub+zip');setDone({chapters:r.chapters,images:r.images,missingAlt:r.missingAlt,size:r.epub.length,guessed})}catch(e:any){setErr(e.message||'Conversion failed.')}setBusy(false)}
  return <main className="public-page-body"><Head title="Word to EPUB converter." lead="Turn a .docx manuscript into an EPUB 3 ebook in your browser: chapters from Heading 1, cover, contents and accessibility details. Your file is never uploaded."/>
  <div className="calculator"><section className="panel"><div className="form-grid">
    <Field label="Manuscript (.docx)"><input type="file" accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={e=>e.target.files?.[0]&&load(e.target.files[0])}/></Field>
    <Field label="Cover image (JPG or PNG, optional)" hint="1600 × 2560 px works on every store."><input type="file" accept="image/jpeg,image/png" onChange={e=>setCover(e.target.files?.[0]||null)}/></Field>
    <Field label="Title"><input value={title} onChange={e=>setTitle(e.target.value)} placeholder="From the file if left blank"/></Field>
    <Field label="Author"><input value={author} onChange={e=>setAuthor(e.target.value)}/></Field>
    <Field label="Language"><select value={lang} onChange={e=>setLang(e.target.value)}>{[['en','English'],['hi','Hindi'],['bn','Bengali'],['mr','Marathi'],['ta','Tamil'],['te','Telugu'],['gu','Gujarati'],['kn','Kannada'],['ml','Malayalam'],['pa','Punjabi'],['ur','Urdu']].map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></Field>
    <Field label="Publisher (optional)"><input value={publisher} onChange={e=>setPublisher(e.target.value)}/></Field>
    <Field label="Ebook ISBN (optional)" hint="Use the ebook's own ISBN, not the paperback's."><input value={isbn} onChange={e=>setIsbn(e.target.value)} placeholder="978-..."/></Field>
  </div><div className="ost-actions"><button type="button" className="primary" disabled={!file||busy} onClick={convert}><Download size={16}/>{busy?'Converting…':'Make my EPUB'}</button></div>{err&&<p className="ost-error">{err}</p>}</section>
  <section className="panel calculator-result"><p className="eyebrow">YOUR EBOOK</p>{done?<><h2>{done.chapters} chapters</h2><p>{num(Math.round(done.size/1024))} KB · {done.images} images</p><hr/>{done.guessed&&<p>Your file uses no Heading 1 style, so we started a new chapter at lines like "Chapter 1" and "Prologue". For exact control, apply Heading 1 to each chapter title in Word.</p>}{done.chapters===1&&!done.guessed&&<p>Only one chapter was found. Apply the Heading 1 style to each chapter title in Word and convert again.</p>}{done.missingAlt>0&&<p>{done.missingAlt} image{done.missingAlt>1?'s have':' has'} no alt text. Add it in Word (right-click the picture → Edit Alt Text) and convert again.</p>}<p>Check it in the <a href="/tools/epub-checker">EPUB checker</a>, then open it in an ebook reader before you publish.</p></>:<><h2>—</h2><p>Choose a .docx file to start.</p></>}</section></div>
  <Notes title="How to get a clean EPUB"><ul><li>Use the <strong>Heading 1</strong> style for every chapter title. Each one starts a new chapter and appears in the contents. Heading 2 and 3 become subheadings.</li><li>Bold, italics, underline, line breaks, bulleted and numbered lists, tables, footnotes and pictures carry over. Footnotes appear at the end of each chapter, linked both ways. A line with only <code>***</code> becomes a scene break.</li><li>No Heading 1 styles? Lines such as "Chapter 1" or "Prologue" start new chapters instead.</li><li>Text boxes, headers, footers and page numbers do not carry over. Page numbers mean nothing in an ebook, which reflows to fit the screen.</li><li>Add alt text to pictures for readers who use screen readers. Ebooks sold in the EU must meet accessibility rules.</li><li>Start from one of our <a href="/tools/book-templates">Word book templates</a> and the styles are already set.</li></ul></Notes>
  <Cta title="Want us to make and distribute your ebook?" body="Free publishing includes ebook files checked by our team and listed on major ebook stores." href="/free-publishing" label="Publish for free"/>
  <Related skip="/tools/word-to-epub"/></main>;
}

/* =====================================================================
   EPUB checker
   ===================================================================== */
type Check={ok:boolean|'warn',label:string,detail?:string};
export function EpubChecker(){
  const [checks,setChecks]=useState<Check[]|null>(null);const [meta,setMeta]=useState<Record<string,string>>({});const [err,setErr]=useState('');const [busy,setBusy]=useState(false);
  async function run(f:File){setBusy(true);setErr('');setChecks(null);try{
    const z=await readZip(await f.arrayBuffer());const P=new DOMParser();const out:Check[]=[];
    const names=Object.keys(z);
    const mt=z['mimetype']?(await z['mimetype'].text()).trim():'';
    out.push({ok:mt==='application/epub+zip'&&names[0]==='mimetype',label:'mimetype file',detail:mt!=='application/epub+zip'?'Missing or wrong. It must say application/epub+zip.':names[0]!=='mimetype'?'Present, but it should be the first file in the zip.':undefined});
    if(!z['META-INF/container.xml'])throw new Error('META-INF/container.xml is missing, so readers cannot find the book.');
    const cont=P.parseFromString(await z['META-INF/container.xml'].text(),'application/xml');const opfPath=cont.getElementsByTagName('rootfile')[0]?.getAttribute('full-path')||'';
    if(!z[opfPath])throw new Error('The package file named in container.xml ('+opfPath+') is missing.');
    out.push({ok:true,label:'Package file found',detail:opfPath});
    const base=opfPath.includes('/')?opfPath.slice(0,opfPath.lastIndexOf('/')+1):'';
    const opf=P.parseFromString(await z[opfPath].text(),'application/xml');const pk=opf.documentElement;const version=pk.getAttribute('version')||'';
    const all=(local:string)=>Array.from(opf.getElementsByTagName('*')).filter(e=>e.localName===local);
    const dc=(n:string)=>all(n)[0]?.textContent?.trim()||'';
    const m:Record<string,string>={Version:version,Title:dc('title'),Author:dc('creator'),Language:dc('language'),Identifier:dc('identifier'),Publisher:dc('publisher')};setMeta(m);
    out.push({ok:version.startsWith('3')?true:'warn',label:'EPUB version',detail:version.startsWith('3')?'EPUB '+version:'EPUB '+(version||'unknown')+'. Most stores now prefer EPUB 3.'});
    for(const [k,v] of [['Title',m.Title],['Author',m.Author],['Language',m.Language],['Identifier',m.Identifier]] as const)out.push({ok:!!v,label:k,detail:v||'Missing from the metadata.'});
    const modified=all('meta').find(e=>e.getAttribute('property')==='dcterms:modified');if(version.startsWith('3'))out.push({ok:!!modified,label:'Last-modified date',detail:modified?.textContent||'EPUB 3 requires dcterms:modified.'});
    const items=all('item');const byId:Record<string,Element>={};items.forEach(i=>byId[i.getAttribute('id')||'']=i);
    const missing=items.map(i=>base+decodeURIComponent(i.getAttribute('href')||'')).filter(h=>!z[h]);
    out.push({ok:missing.length===0,label:'Every listed file is present',detail:missing.length?missing.slice(0,5).join(', ')+(missing.length>5?` and ${missing.length-5} more`:''):`${items.length} files`});
    const coverItem=items.find(i=>(i.getAttribute('properties')||'').includes('cover-image'))||(()=>{const mc=all('meta').find(e=>e.getAttribute('name')==='cover');return mc?byId[mc.getAttribute('content')||'']:undefined})();
    out.push({ok:coverItem?true:'warn',label:'Cover image',detail:coverItem?coverItem.getAttribute('href')||'':'No cover is marked. Stores usually take the cover separately, but readers show it in libraries.'});
    const nav=items.find(i=>(i.getAttribute('properties')||'').split(' ').includes('nav'));
    out.push({ok:version.startsWith('3')?!!nav:'warn',label:'Table of contents (nav)',detail:nav?nav.getAttribute('href')||'':'No navigation document found.'});
    const spine=all('itemref');out.push({ok:spine.length>0,label:'Reading order (spine)',detail:spine.length+' items'});
    const acc=all('meta').filter(e=>(e.getAttribute('property')||'').startsWith('schema:'));const has=(p:string)=>acc.some(e=>e.getAttribute('property')===p);
    out.push({ok:has('schema:accessMode')&&has('schema:accessibilityFeature')&&has('schema:accessibilityHazard')&&has('schema:accessibilitySummary')?true:'warn',label:'Accessibility metadata',detail:['accessMode','accessModeSufficient','accessibilityFeature','accessibilityHazard','accessibilitySummary'].filter(p=>!has('schema:'+p)).map(p=>'missing '+p).join(', ')||'All the main fields are present.'});
    // links and images inside the content documents
    let broken:string[]=[];let imgs=0,noAlt=0;
    for(const it of items.filter(i=>i.getAttribute('media-type')==='application/xhtml+xml')){const path=base+decodeURIComponent(it.getAttribute('href')||'');if(!z[path])continue;const dir=path.includes('/')?path.slice(0,path.lastIndexOf('/')+1):'';const html=await z[path].text();
      const d=P.parseFromString(html,'application/xhtml+xml');if(d.getElementsByTagName('parsererror').length){broken.push(path+' (not valid XHTML)');continue}
      const resolve=(h:string)=>{const parts=(dir+h.split('#')[0]).split('/');const st:string[]=[];for(const p of parts){if(p==='..')st.pop();else if(p&&p!=='.')st.push(p)}return st.join('/')};
      for(const a of Array.from(d.getElementsByTagName('a'))){const h=a.getAttribute('href')||'';if(!h||/^[a-z]+:/i.test(h)||h.startsWith('#'))continue;if(!z[resolve(decodeURIComponent(h))])broken.push(path+' → '+h)}
      for(const im of Array.from(d.getElementsByTagName('img'))){imgs++;if(!(im.getAttribute('alt')||'').trim())noAlt++;const s=im.getAttribute('src')||'';if(s&&!/^[a-z]+:/i.test(s)&&!z[resolve(decodeURIComponent(s))])broken.push(path+' → image '+s)}}
    out.push({ok:broken.length===0,label:'Links and images resolve',detail:broken.length?broken.slice(0,6).join('; ')+(broken.length>6?` and ${broken.length-6} more`:''):'No broken internal links found.'});
    if(imgs)out.push({ok:noAlt===0?true:'warn',label:'Image descriptions (alt text)',detail:noAlt?`${noAlt} of ${imgs} images have no alt text.`:`All ${imgs} images have alt text.`});
    setChecks(out);
  }catch(e:any){setErr(e.message||'Could not read this EPUB.')}setBusy(false)}
  const fails=checks?.filter(c=>c.ok===false).length??0,warns=checks?.filter(c=>c.ok==='warn').length??0;
  return <main className="public-page-body"><Head title="EPUB checker." lead="Open an EPUB to check its metadata, cover, contents, accessibility details and internal links. It runs in your browser; nothing is uploaded."/>
  <section className="panel ost-block"><Field label="EPUB file"><input type="file" accept=".epub,application/epub+zip" onChange={e=>e.target.files?.[0]&&run(e.target.files[0])}/></Field>{busy&&<p className="muted">Checking…</p>}{err&&<p className="ost-error">{err}</p>}</section>
  {checks&&<><section className="panel ost-block"><p className="eyebrow">RESULT</p><h2>{fails?`${fails} problem${fails>1?'s':''} to fix`:warns?`Looks good, with ${warns} thing${warns>1?'s':''} to review`:'No problems found'}</h2>{meta.Title&&<p className="muted">{meta.Title}{meta.Author?` · ${meta.Author}`:''}{meta.Language?` · ${meta.Language}`:''}</p>}</section>
  <section className="panel ost-block"><table className="ost-table"><thead><tr><th>Check</th><th>Result</th><th>Details</th></tr></thead><tbody>{checks.map(c=><tr key={c.label}><td>{c.label}</td><td>{c.ok===true?'✓ OK':c.ok==='warn'?'Review':'✗ Fix'}</td><td>{c.detail}</td></tr>)}</tbody></table></section></>}
  <Notes title="What this checks, and what it does not"><p>This is a quick structural check: the files a reader needs, the metadata stores ask for, the contents, accessibility fields and broken links. It is not a full validation. Before you publish, you can also run the free official EPUBCheck from the <a href="https://www.w3.org/publishing/epubcheck/" target="_blank" rel="noopener">W3C</a>.</p><p>Need an EPUB first? Use the <a href="/tools/word-to-epub">Word to EPUB converter</a>.</p></Notes>
  <Related skip="/tools/epub-checker"/></main>;
}

/* =====================================================================
   Print-ready PDF checker (pdf.js loaded from cdnjs on demand)
   ===================================================================== */
const PDFJS='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.4.168/';
let pdfjsPromise:Promise<any>|null=null;
function loadPdfjs(){if(!pdfjsPromise)pdfjsPromise=import(/* webpackIgnore: true */ PDFJS+'pdf.min.mjs').then((m:any)=>{m.GlobalWorkerOptions.workerSrc=PDFJS+'pdf.worker.min.mjs';return m});return pdfjsPromise}
const PT=25.4/72;
export function PdfChecker(){
  const [size,setSize]=useState<Size>('A5');const [kind,setKind]=useState<'interior'|'cover'>('interior');const [bleed,setBleed]=useState(false);
  const [res,setRes]=useState<null|{pages:number,checks:Check[],sizes:string}>(null);const [err,setErr]=useState('');const [busy,setBusy]=useState('');
  async function run(f:File){setErr('');setRes(null);setBusy('Loading the PDF reader…');try{
    const pdfjs=await loadPdfjs();setBusy('Reading your PDF…');
    const doc=await pdfjs.getDocument({data:new Uint8Array(await f.arrayBuffer())}).promise;const n=doc.numPages;const s=SIZES.find(x=>x.id===size)!;
    const want=kind==='interior'?{w:s.w+(bleed?3:0),h:s.h+(bleed?6:0)}:null;
    const sizeCount:Record<string,number>={};const wrong:number[]=[];const blank:number[]=[];const lowImg:string[]=[];const fonts=new Map<string,boolean>();
    const OPS=pdfjs.OPS;
    if(n>600)setBusy(`This PDF has ${n} pages; checking may take a few minutes…`);
    for(let i=1;i<=n;i++){if(i%10===0)setBusy(`Checking page ${i} of ${n}…`);const pg=await doc.getPage(i);const vp=pg.getViewport({scale:1});const w=vp.width*PT,h=vp.height*PT;const key=`${Math.round(w)} × ${Math.round(h)} mm`;sizeCount[key]=(sizeCount[key]||0)+1;
      if(want&&(Math.abs(w-want.w)>1.5||Math.abs(h-want.h)>1.5))wrong.push(i);
      const ops=await pg.getOperatorList();const tc=await pg.getTextContent();
      const hasText=tc.items.some((t:any)=>(t.str||'').trim());let hasImg=false;let painted=0;const PAINT=new Set([OPS.fill,OPS.eoFill,OPS.stroke,OPS.fillStroke,OPS.eoFillStroke,OPS.closeStroke,OPS.closeFillStroke,OPS.closeEOFillStroke,OPS.shadingFill].filter((x:any)=>x!=null));
      // walk the operator list keeping the current transform so we know each image's printed size
      const stack:number[][]=[];let ctm=[1,0,0,1,0,0];const mul=(a:number[],b:number[])=>[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];
      for(let k=0;k<ops.fnArray.length;k++){const fn=ops.fnArray[k],args=ops.argsArray[k];
        if(fn===OPS.save)stack.push(ctm);else if(fn===OPS.restore)ctm=stack.pop()||[1,0,0,1,0,0];else if(fn===OPS.transform)ctm=mul(ctm,args);
        else if(PAINT.has(fn))painted++;
        else if(fn===OPS.paintImageXObject||fn===OPS.paintInlineImageXObject||fn===OPS.paintImageXObjectRepeat){hasImg=true;let iw=0,ih=0;if(fn===OPS.paintInlineImageXObject){iw=args[0]?.width;ih=args[0]?.height}else{iw=args[1];ih=args[2]}
          const dw=Math.hypot(ctm[0],ctm[1])/72,dh=Math.hypot(ctm[2],ctm[3])/72;if(iw&&ih&&dw>0.4&&dh>0.4){const dpi=Math.min(iw/dw,ih/dh);if(dpi<240)lowImg.push(`page ${i}: about ${Math.round(dpi)} DPI`)}}}
      if(!hasText&&!hasImg&&painted===0)blank.push(i);
      for(const k of (ops.fnArray as number[]).map((f,idx)=>f===OPS.setFont?ops.argsArray[idx][0]:null).filter(Boolean)){try{const font=pg.commonObjs.get(k);if(font&&!fonts.has(font.name))fonts.set(font.name||k,!!font.missingFile)}catch{}}
      pg.cleanup();
    }
    const checks:Check[]=[];
    if(kind==='interior'){
      checks.push({ok:wrong.length===0,label:`Page size ${want!.w} × ${want!.h} mm${bleed?' (with 3 mm bleed)':''}`,detail:wrong.length?`${wrong.length} page${wrong.length>1?'s are':' is'} a different size (first: page ${wrong[0]}). Export the PDF at your trim size.`:'Every page matches.'});
      checks.push({ok:n%2===0?true:'warn',label:'Even page count',detail:n%2?`${n} pages. Printed books need an even count; a blank page will be added at the end.`:`${n} pages`});
    }else{
      checks.push({ok:n===1?true:'warn',label:'One page for the full cover',detail:n===1?'Back, spine and front on one page.':`${n} pages. A print cover is usually one page with back, spine and front side by side.`});
    }
    const missing=[...fonts].filter(([,m])=>m).map(([f])=>f);
    checks.push({ok:missing.length===0?(fonts.size?true:'warn'):false,label:'Fonts embedded',detail:missing.length?`Not embedded: ${missing.slice(0,5).join(', ')}. Export again with "embed all fonts" turned on.`:fonts.size?`${fonts.size} fonts, all embedded.`:'No fonts found (the pages may be images).'});
    checks.push({ok:lowImg.length===0,label:'Image resolution (about 300 DPI)',detail:lowImg.length?`${lowImg.length} low-resolution image${lowImg.length>1?'s':''}: ${lowImg.slice(0,4).join('; ')}${lowImg.length>4?'…':''}`:'No low-resolution images found.'});
    checks.push({ok:blank.length===0?true:'warn',label:'Blank pages',detail:blank.length?`Pages ${blank.slice(0,10).join(', ')}${blank.length>10?'…':''} look blank. That is fine for intentional blanks, like the back of a title page.`:'None found.'});
    setRes({pages:n,checks,sizes:Object.entries(sizeCount).map(([k,v])=>`${k} (${v})`).join(', ')});
  }catch(e:any){setErr(e?.name==='PasswordException'?'This PDF is password-protected. Remove the password and try again.':(e.message||'Could not read this PDF.'))}setBusy('')}
  const fails=res?.checks.filter(c=>c.ok===false).length??0;
  return <main className="public-page-body"><Head title="Print-ready PDF checker." lead="Check a PDF the way a printer does: page size, page count, bleed, embedded fonts, image resolution and blank pages. Your file stays in your browser."/>
  <section className="panel ost-block"><div className="form-grid"><Field label="This PDF is the…"><select value={kind} onChange={e=>setKind(e.target.value as any)}><option value="interior">Inside pages (interior)</option><option value="cover">Cover</option></select></Field><Field label="Trim size"><select value={size} onChange={e=>setSize(e.target.value as Size)}>{SIZES.map(s=><option key={s.id} value={s.id}>{s.label} · {s.mm}</option>)}</select></Field>{kind==='interior'&&<label className="ost-check"><input type="checkbox" checked={bleed} onChange={e=>setBleed(e.target.checked)}/>My pages include 3 mm bleed (pictures run to the edge)</label>}<Field label="PDF file"><input type="file" accept="application/pdf,.pdf" onChange={e=>e.target.files?.[0]&&run(e.target.files[0])}/></Field></div>{busy&&<p className="muted">{busy}</p>}{err&&<p className="ost-error">{err}</p>}</section>
  {res&&<><section className="panel ost-block"><p className="eyebrow">RESULT</p><h2>{fails?`${fails} problem${fails>1?'s':''} to fix`:'Ready for a closer look'}</h2><p className="muted">{num(res.pages)} pages · page sizes: {res.sizes}</p></section>
  <section className="panel ost-block"><table className="ost-table"><thead><tr><th>Check</th><th>Result</th><th>Details</th></tr></thead><tbody>{res.checks.map(c=><tr key={c.label}><td>{c.label}</td><td>{c.ok===true?'✓ OK':c.ok==='warn'?'Review':'✗ Fix'}</td><td>{c.detail}</td></tr>)}</tbody></table></section></>}
  <Notes title="Before you send it to print"><ul><li>Inside pages are exported at the trim size. Add 3 mm bleed on the outer edges only if pictures run off the page.</li><li>Covers need the full spread: back, spine and front. Get the exact size from the <a href="/tools/cover-template">cover template tool</a>.</li><li>Turn on "embed all fonts" when exporting from Word, InDesign or Canva.</li><li>Image resolution here is an estimate from how large each picture is drawn on the page.</li></ul></Notes>
  <Cta title="Let our team check it too" body="Free publishing includes a file check by our team before anything is printed." href="/free-publishing" label="Publish for free"/>
  <Related skip="/tools/pdf-checker"/></main>;
}

/* =====================================================================
   Indian-language font converter (vendored, MIT)
   ===================================================================== */
const ENCODINGS={krutidev:{label:'Kruti Dev (Hindi, Marathi)',script:'Devanagari',load:()=>import('../../lib/vendor/legacy-fonts/krutidev.js')},bijoy:{label:'Bijoy / SutonnyMJ (Bengali)',script:'Bengali',load:()=>import('../../lib/vendor/legacy-fonts/bijoy.js')},bamini:{label:'Bamini (Tamil)',script:'Tamil',load:()=>import('../../lib/vendor/legacy-fonts/bamini.js')},preeti:{label:'Preeti (Nepali)',script:'Devanagari',load:()=>import('../../lib/vendor/legacy-fonts/preeti.js')}} as const;
type Enc=keyof typeof ENCODINGS;
export function FontConverter(){
  const [enc,setEnc]=useState<Enc>('krutidev');const [dir,setDir]=useState<'to'|'from'>('to');const [input,setInput]=useState('');const [out,setOut]=useState('');const mod=useRef<any>(null);
  useEffect(()=>{let live=true;ENCODINGS[enc].load().then(m=>{if(live){mod.current=m;setOut(input?(dir==='to'?m.toUnicode(input):m.fromUnicode(input)):'')}});return()=>{live=false}},[enc]);
  useEffect(()=>{const m=mod.current;if(m)setOut(input?(dir==='to'?m.toUnicode(input):m.fromUnicode(input)):'')},[input,dir]);
  const E=ENCODINGS[enc];
  return <main className="public-page-body"><Head title="Kruti Dev to Unicode converter." lead="Convert Kruti Dev, Bijoy, Bamini and Preeti text to Unicode, and back. Unicode text works in ebooks, websites, stores and search."/>
  <section className="panel ost-block"><div className="form-grid"><Field label="Old font"><select value={enc} onChange={e=>setEnc(e.target.value as Enc)}>{(Object.keys(ENCODINGS) as Enc[]).map(k=><option key={k} value={k}>{ENCODINGS[k].label}</option>)}</select></Field><Field label="Direction"><select value={dir} onChange={e=>setDir(e.target.value as any)}><option value="to">{E.label.split(' (')[0]} → Unicode</option><option value="from">Unicode → {E.label.split(' (')[0]}</option></select></Field></div></section>
  <div className="ost-two"><section className="panel ost-block"><p className="eyebrow">{dir==='to'?'PASTE '+E.label.split(' (')[0].toUpperCase()+' TEXT':'PASTE UNICODE TEXT'}</p><textarea rows={12} value={input} onChange={e=>setInput(e.target.value)} placeholder={dir==='to'&&enc==='krutidev'?'fgUnh':dir==='to'?'':'हिन्दी'} style={dir==='to'?{fontFamily:'monospace'}:undefined}/></section>
  <section className="panel ost-block"><p className="eyebrow">{dir==='to'?'UNICODE ('+E.script.toUpperCase()+')':E.label.split(' (')[0].toUpperCase()}</p><textarea rows={12} readOnly value={out}/><div className="ost-actions"><CopyButton text={out} label="Copy result"/></div></section></div>
  <Notes title="Good to know"><ul><li>Old fonts like Kruti Dev and Chanakya store Hindi as English letters that only look right in that one font. Unicode stores real Devanagari, so the text shows correctly in any Unicode font, such as Mangal, Nirmala UI or Noto Sans Devanagari.</li><li>Ebook stores, websites and search engines need Unicode. A book typed in Kruti Dev shows as gibberish in an ebook.</li><li>Always proofread converted text: rare conjuncts and unusual spacing can convert imperfectly.</li><li>Chanakya is not supported yet.</li></ul><p className="muted">Conversion tables come from the open-source <a href="https://github.com/osamamumtaz01/legacy-fonts-to-unicode" target="_blank" rel="noopener">legacy-fonts-to-unicode</a> project (MIT), which credits its own sources. Your text never leaves your browser.</p></Notes>
  <Cta title="Publishing in Hindi or another Indian language?" body="We publish books in Indian languages free, with an ISBN, and you keep 100% of royalties." href="/free-publishing" label="Publish for free"/>
  <Related skip="/tools/font-converter"/></main>;
}

/* =====================================================================
   Typography cleaner
   ===================================================================== */
function indianNumber(s:string){return s.replace(/\b\d{5,}\b/g,m=>Number(m).toLocaleString('en-IN'))}
export function TypographyCleaner(){
  const [text,setText]=useState('');const [o,setO]=useState({quotes:true,dashes:true,ellipsis:true,spaces:true,rupee:true,indian:false,blankLines:true});
  // protect URLs, e-mail addresses and `code` from changes
  const kept:string[]=[];let out=text.replace(/`[^`\n]*`|\b(?:https?:\/\/|www\.)\S+|\S+@\S+\.\w+/g,m=>{kept.push(m);return `\u0000${kept.length-1}\u0000`});const fixes:string[]=[];const n=(re:RegExp)=>(out.match(re)||[]).length;
  if(o.spaces){const c=n(/ {2,}/g);out=out.replace(/[ \t]{2,}/g,' ').replace(/ +\n/g,'\n').replace(/ +([,.;:!?])/g,'$1');if(c)fixes.push(`${c} double spaces`)}
  if(o.blankLines){const c=n(/\n{3,}/g);out=out.replace(/\n{3,}/g,'\n\n');if(c)fixes.push(`${c} extra blank lines`)}
  if(o.ellipsis){const c=n(/\.\s?\.\s?\./g);out=out.replace(/\.\s?\.\s?\./g,'…');if(c)fixes.push(`${c} ellipses`)}
  if(o.dashes){const c=n(/\S ?-- ?\S|\S - \S/g);out=out.replace(/(\S) ?-- ?(\S)/g,'$1—$2').replace(/(\S) - (\S)/g,'$1 – $2');if(c)fixes.push(`${c} dashes`)}
  if(o.quotes){const c=n(/["']/g);out=out
    .replace(/(^|[\s(\[{—–-])'(?=(\d0s|\d\ds|tis|twas|em|cause|til|n|round)\b)/gi,'$1’')
    .replace(/(^|[\s(\[{—–-])"/g,'$1“').replace(/"/g,'”').replace(/(^|[\s(\[{—–-])'/g,'$1‘').replace(/'/g,'’');if(c)fixes.push(`${c} straight quotes`)}
  if(o.rupee){const c=n(/\b(Rs\.?|INR)\s?(?=\d)/g);out=out.replace(/\b(?:Rs\.?|INR)\s?(?=\d)/g,'₹');if(c)fixes.push(`${c} rupee signs`)}
  if(o.indian){const c=n(/\b\d{5,}\b/g);out=indianNumber(out);if(c)fixes.push(`${c} numbers in Indian format`)}
  out=out.replace(/\u0000(\d+)\u0000/g,(_,i)=>kept[Number(i)]);
  const opt=(k:keyof typeof o,l:string)=><label className="ost-check" key={k}><input type="checkbox" checked={o[k]} onChange={e=>setO({...o,[k]:e.target.checked})}/>{l}</label>;
  return <main className="public-page-body"><Head title="Typography cleaner." lead="Paste your text to fix straight quotes, dashes, ellipses, double spaces and rupee signs in one go."/>
  <section className="panel ost-block"><div className="ost-checks">{opt('quotes','Curly quotes and apostrophes (“ ” ‘ ’)')}{opt('dashes','Em dashes for -- and en dashes for spaced hyphens')}{opt('ellipsis','Ellipsis character for ...')}{opt('spaces','Single spaces; no space before punctuation')}{opt('blankLines','At most one blank line between paragraphs')}{opt('rupee','Rs. and INR before a number → ₹')}{opt('indian','Long numbers in Indian format (12,34,567)')}</div></section>
  <div className="ost-two"><section className="panel ost-block"><p className="eyebrow">PASTE YOUR TEXT</p><textarea rows={14} value={text} onChange={e=>setText(e.target.value)} placeholder={'She said "it costs Rs. 1500000" -- and left...'}/></section>
  <section className="panel ost-block"><p className="eyebrow">CLEANED{fixes.length?' · '+fixes.join(', '):''}</p><textarea rows={14} readOnly value={out}/><div className="ost-actions"><CopyButton text={out} label="Copy cleaned text"/></div></section></div>
  <Notes title="Notes"><ul><li>Curly quotes follow the usual rule: an opening quote after a space or bracket, a closing one otherwise. Common words that start with an apostrophe, like ’90s, ’tis and rock ’n’ roll, get the right mark.</li><li>Web addresses, e-mail addresses and text inside `backticks` are left untouched.</li><li>The Indian number format is off by default, because years and phone numbers should stay as they are.</li><li>Runs entirely in your browser.</li></ul></Notes>
  <Related skip="/tools/typography-cleaner"/></main>;
}

/* =====================================================================
   Cover resizer for stores and social
   ===================================================================== */
const TARGETS=[
  {id:'kindle',label:'Kindle ebook cover',w:1600,h:2560,mode:'cover'},
  {id:'play',label:'Google Play Books / Apple Books',w:1600,h:2400,mode:'cover'},
  {id:'web',label:'Website book page',w:800,h:1200,mode:'cover'},
  {id:'ig',label:'Instagram post (square)',w:1080,h:1080,mode:'fit'},
  {id:'igp',label:'Instagram post (portrait)',w:1080,h:1350,mode:'fit'},
  {id:'story',label:'Instagram story / WhatsApp status',w:1080,h:1920,mode:'fit'},
  {id:'og',label:'Link preview (Facebook, WhatsApp, LinkedIn)',w:1200,h:630,mode:'fit'},
] as const;
export function CoverResizer(){
  const [img,setImg]=useState<HTMLImageElement|null>(null);const [bg,setBg]=useState('#f3efe6');const [storeFit,setStoreFit]=useState<'fill'|'fit'>('fill');const [name,setName]=useState('cover');
  function load(f:File){const r=new FileReader();r.onload=()=>{const i=new Image();i.onload=()=>setImg(i);i.src=String(r.result)};r.readAsDataURL(f);setName(f.name.replace(/\.\w+$/,''))}
  function render(t:typeof TARGETS[number]){const c=document.createElement('canvas');c.width=t.w;c.height=t.h;const x=c.getContext('2d')!;x.fillStyle=bg;x.fillRect(0,0,t.w,t.h);if(!img)return c;
    if(t.mode==='cover'&&storeFit==='fit'){const s=Math.min(t.w/img.width,t.h/img.height);const w=img.width*s,h=img.height*s;x.drawImage(img,(t.w-w)/2,(t.h-h)/2,w,h)}
    else if(t.mode==='cover'){const s=Math.max(t.w/img.width,t.h/img.height);const w=img.width*s,h=img.height*s;x.drawImage(img,(t.w-w)/2,(t.h-h)/2,w,h)}
    else{const pad=0.08;const s=Math.min(t.w*(1-2*pad)/img.width,t.h*(1-2*pad)/img.height);const w=img.width*s,h=img.height*s;x.shadowColor='rgba(0,0,0,.25)';x.shadowBlur=t.w*0.03;x.shadowOffsetY=t.w*0.012;x.drawImage(img,(t.w-w)/2,(t.h-h)/2,w,h)}
    return c}
  function save(t:typeof TARGETS[number]){render(t).toBlob(b=>b&&downloadBlob(b,`${name}-${t.id}-${t.w}x${t.h}.jpg`,'image/jpeg'),'image/jpeg',0.92)}
  const ratio=img?img.height/img.width:0;
  return <main className="public-page-body"><Head title="Cover resizer for stores and social." lead="Upload your front cover once and download it at the right size for Kindle, Google Play, Instagram, WhatsApp and your website."/>
  <section className="panel ost-block"><div className="form-grid"><Field label="Front cover (JPG or PNG)"><input type="file" accept="image/*" onChange={e=>e.target.files?.[0]&&load(e.target.files[0])}/></Field><Field label="Background colour"><input type="color" value={bg} onChange={e=>setBg(e.target.value)}/></Field><Field label="Store sizes"><select value={storeFit} onChange={e=>setStoreFit(e.target.value as any)}><option value="fill">Fill the frame (may trim edges)</option><option value="fit">Show the whole cover (adds bands of background colour)</option></select></Field></div>{img&&<p className="muted">Your cover is {num(img.width)} × {num(img.height)} px (ratio 1 : {ratio.toFixed(2)}).{img.width<1600?' It is smaller than 1,600 px wide, so store sizes will be enlarged and may look soft.':''}{Math.abs(ratio-1.6)>0.04?' Its shape is not 1 : 1.6, so with "Fill the frame" the Kindle size trims the edges; choose "Show the whole cover" to avoid that.':''}</p>}</section>
  <section className="panel ost-block"><table className="ost-table"><thead><tr><th>Use</th><th>Size (px)</th><th>How it is made</th><th></th></tr></thead><tbody>{TARGETS.map(t=><tr key={t.id}><td>{t.label}</td><td>{num(t.w)} × {num(t.h)}</td><td>{t.mode==='cover'?(storeFit==='fill'?'Fills the frame; edges may be trimmed if your ratio differs':'Whole cover; bands of background colour if your ratio differs'):'Whole cover on your background colour'}</td><td><button type="button" className="ost-btn" disabled={!img} onClick={()=>save(t)}><Download size={16}/>Download</button></td></tr>)}</tbody></table></section>
  <Notes title="Notes"><ul><li>Store cover rules change from time to time. Check each store's current guidelines before uploading; Kindle currently recommends 1,600 × 2,560 px.</li><li>If your cover's shape is not 1 : 1.6, the Kindle size trims the edges. Keep text away from the edges of your design.</li><li>Everything happens in your browser; your cover is not uploaded.</li></ul></Notes>
  <Related skip="/tools/cover-resizer"/></main>;
}
