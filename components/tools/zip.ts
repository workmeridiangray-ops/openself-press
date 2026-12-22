// Small zip helpers that run in the browser: read entries (stored or deflated) and write a stored (uncompressed) zip.

export type ZipEntry={name:string,bytes:()=>Promise<Uint8Array>,text:()=>Promise<string>};

export async function readZip(buf:ArrayBuffer):Promise<Record<string,ZipEntry>>{
  const v=new DataView(buf);let e=buf.byteLength-22;
  while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;
  if(e<0)throw new Error('This file is not a valid zip-based file.');
  const count=v.getUint16(e+10,true);let p=v.getUint32(e+16,true);const out:Record<string,ZipEntry>={};const dec=new TextDecoder();
  for(let i=0;i<count;i++){
    if(v.getUint32(p,true)!==0x02014b50)break;
    const method=v.getUint16(p+10,true),csize=v.getUint32(p+20,true),nl=v.getUint16(p+28,true),xl=v.getUint16(p+30,true),cl=v.getUint16(p+32,true),off=v.getUint32(p+42,true);
    const name=dec.decode(new Uint8Array(buf,p+46,nl));
    const bytes=async()=>{const lnl=v.getUint16(off+26,true),lxl=v.getUint16(off+28,true);const data=new Uint8Array(buf,off+30+lnl+lxl,csize);if(method===0)return new Uint8Array(data);const ds=new (window as any).DecompressionStream('deflate-raw');return new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(ds)).arrayBuffer())};
    out[name]={name,bytes,text:async()=>dec.decode(await bytes())};
    p+=46+nl+xl+cl;
  }
  return out;
}

const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
function crc32(b:Uint8Array){let c=0xffffffff;for(let i=0;i<b.length;i++)c=CRC[(c^b[i])&0xff]^(c>>>8);return (c^0xffffffff)>>>0}

/** Writes a zip with every entry stored (no compression). Entries keep their order, so an EPUB's mimetype can go first. */
export function writeZip(files:{name:string,data:Uint8Array|string}[]):Uint8Array{
  const enc=new TextEncoder();const parts:Uint8Array[]=[];const central:Uint8Array[]=[];let offset=0;
  for(const f of files){
    const name=enc.encode(f.name);const data=typeof f.data==='string'?enc.encode(f.data):f.data;const crc=crc32(data);
    const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(8,0,true);h.setUint32(14,crc,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);h.setUint16(26,name.length,true);
    parts.push(new Uint8Array(h.buffer),name,data);
    const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint16(10,0,true);c.setUint32(16,crc,true);c.setUint32(20,data.length,true);c.setUint32(24,data.length,true);c.setUint16(28,name.length,true);c.setUint32(42,offset,true);
    central.push(new Uint8Array(c.buffer),name);
    offset+=30+name.length+data.length;
  }
  const cdSize=central.reduce((a,b)=>a+b.length,0);
  const end=new DataView(new ArrayBuffer(22));end.setUint32(0,0x06054b50,true);end.setUint16(8,files.length,true);end.setUint16(10,files.length,true);end.setUint32(12,cdSize,true);end.setUint32(16,offset,true);
  const all=[...parts,...central,new Uint8Array(end.buffer)];const total=all.reduce((a,b)=>a+b.length,0);const out=new Uint8Array(total);let o=0;for(const a of all){out.set(a,o);o+=a.length}
  return out;
}

export const esc=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
