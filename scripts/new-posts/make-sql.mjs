// Builds SQL to add new blog posts (records kind='Blog') and an undo file that removes them.
// Inserts are guarded: a post is added only if no row has the same id and no Blog row has the same slug,
// so running the file twice, or over existing posts, changes nothing. Undo deletes only rows this file
// added and nobody has edited since (version=1 and body unchanged).
// Usage: node scripts/new-posts/make-sql.mjs data/new-posts/author-posts-2026-12.json 2026-12-31T05:00:00.000Z
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const [file,start]=process.argv.slice(2);
const rows=JSON.parse(readFileSync(file,'utf8'));
const q=s=>"'"+String(s).replace(/'/g,"''")+"'";
const t0=Date.parse(start||new Date().toISOString());
const ins=[],undo=[],seen=new Set();
rows.forEach((r,i)=>{
  if(!/^[a-z0-9-]+$/.test(r.slug)||seen.has(r.slug))throw Error('Bad or repeated slug '+r.slug);seen.add(r.slug);
  const id=createHash('md5').update('osp-blog:'+r.slug).digest('hex');
  const when=new Date(t0-i*60000).toISOString();
  const data=JSON.stringify({title:r.title,slug:r.slug,excerpt:r.excerpt,body:r.body,tags:r.tags,authorName:'Open Shelf Press Editorial Team',coverImage:'',publishedAt:when});
  ins.push(`INSERT INTO records (id,owner,kind,status,data,created,updated,version) SELECT ${q(id)},'system','Blog','Published',${q(data)},${q(when)},${q(when)},1 WHERE NOT EXISTS (SELECT 1 FROM records WHERE id=${q(id)}) AND NOT EXISTS (SELECT 1 FROM records WHERE kind='Blog' AND json_extract(data,'$.slug')=${q(r.slug)});`);
  undo.push(`DELETE FROM records WHERE id=${q(id)} AND kind='Blog' AND version=1 AND json_extract(data,'$.slug')=${q(r.slug)} AND json_extract(data,'$.body')=${q(r.body)};`);
});
const base=file.replace(/\.json$/,'');
writeFileSync(base+'.insert.sql',ins.join('\n')+'\n');
writeFileSync(base+'.undo.sql',undo.join('\n')+'\n');
console.log(rows.length+' posts ->',base+'.insert.sql',base+'.undo.sql');
