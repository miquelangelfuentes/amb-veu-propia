const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const html=read('index.html');
const md=read('skills/amb-veu-propia/SKILL.md').split('\n## Ús del català\n').pop();
const analyse=require('node:vm').runInNewContext(html.slice(html.indexOf('const variants='),html.indexOf('function isCatalan('))+'\nanalyse',{cards:[]});
const ids=[22,23,24,27,28,29,30,31,26,32,25,33];
assert.equal((md.match(/^### /gm)||[]).length,11);
const blocks=md.split(/^####? /m).filter(a=>a.includes('**Esborrany.**'));
assert.equal(blocks.length,12);
let n=0;
for(const [i,b] of blocks.entries()){
 const rows=[...b.matchAll(/\*\*(Esborrany|Revisió possible|Ús justificat)\.\*\* (.+)/g)];
 assert.equal(rows.length,6);
 for(const [,type,text] of rows){
 const hits=analyse(text).filter(h=>!h.info);
 if(type==='Esborrany')assert.ok(hits.some(h=>(h.caRule??h.id)===ids[i]),text+JSON.stringify(hits));
 else assert.equal(hits.length,0,text+JSON.stringify(hits));
 n++;
 }
}
const pair=analyse('Vam lliurar el treball divendres, rebent la nota dilluns. Vaig tancar la porta atrapant-me els dits.').filter(h=>h.id===24);
assert.deepEqual(Array.from(pair,h=>h.caRule),[24,27]);
console.log(n+' comprovacions d’ús del català i dues variants del gerundi');

