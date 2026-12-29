// Builds the SQL that loads the expanded blog post bodies (records.data.body for kind='Blog'),
// plus an undo file that puts back the old bodies. Each UPDATE only runs if the post is still at the
// version it had when the new text was written, so a post edited since then is left alone.
// Usage: node scripts/expanded-posts/make-sql.mjs data/expanded-posts/short-posts-2026-12.json
import {readFileSync,writeFileSync} from 'node:fs';
const file=process.argv[2];
const rows=JSON.parse(readFileSync(file,'utf8'));
const old=JSON.parse(readFileSync(file.replace(/\.json$/,'.old-bodies.json'),'utf8'));
const q=s=>"'"+String(s).replace(/'/g,"''")+"'";
const now=new Date().toISOString();
const apply=[],undo=[];
for(const r of rows){
  if(!/^[a-f0-9-]{32,36}$/.test(r.id))throw Error('Bad id '+r.id);
  if(!r.body||r.body.length>50000)throw Error('Bad body '+r.slug);
  if(typeof old[r.id]!=='string')throw Error('No old body '+r.slug);
  apply.push(`UPDATE records SET data=json_set(data,'$.body',${q(r.body)}),version=version+1,updated=${q(now)} WHERE id=${q(r.id)} AND kind='Blog' AND version=${Number(r.version)} AND json_extract(data,'$.slug')=${q(r.slug)};`);
  undo.push(`UPDATE records SET data=json_set(data,'$.body',${q(old[r.id])}),version=version+1,updated=${q(now)} WHERE id=${q(r.id)} AND kind='Blog' AND json_extract(data,'$.body')=${q(r.body)};`);
}
const base=file.replace(/\.json$/,'');
writeFileSync(base+'.apply.sql',apply.join('\n')+'\n');
writeFileSync(base+'.undo.sql',undo.join('\n')+'\n');
console.log(rows.length+' rows ->',base+'.apply.sql',base+'.undo.sql');
