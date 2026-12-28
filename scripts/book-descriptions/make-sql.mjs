// Builds the SQL that loads new book descriptions into the catalogue (records.data.description and .metaDescription),
// plus an undo file that puts back the old one-line placeholders ("Title. N pages. Collection: Genre.").
// Usage: node scripts/book-descriptions/make-sql.mjs data/book-descriptions/koko-nest-2026-12.json
import {readFileSync,writeFileSync} from 'node:fs';
const file=process.argv[2];
const rows=JSON.parse(readFileSync(file,'utf8'));
const q=s=>"'"+String(s).replace(/'/g,"''")+"'";
const now=new Date().toISOString();
const apply=[],undo=[];
for(const r of rows){
  if(!/^catalogue-[a-z0-9-]+$/.test(r.id))throw Error('Bad id '+r.id);
  apply.push(`UPDATE records SET data=json_set(data,'$.description',${q(r.description)},'$.metaDescription',${q(r.metaDescription)}),version=version+1,updated=${q(now)} WHERE id=${q(r.id)} AND kind='Catalogue';`);
  undo.push(`UPDATE records SET data=json_remove(json_set(data,'$.description',json_extract(data,'$.title')||'. '||json_extract(data,'$.pageCount')||' pages. Collection: '||json_extract(data,'$.genre')||'.'),'$.metaDescription'),version=version+1,updated=${q(now)} WHERE id=${q(r.id)} AND kind='Catalogue';`);
}
const base=file.replace(/\.json$/,'');
writeFileSync(base+'.apply.sql',apply.join('\n')+'\n');
writeFileSync(base+'.undo.sql',undo.join('\n')+'\n');
console.log(rows.length+' rows ->',base+'.apply.sql',base+'.undo.sql');
