const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const html=read('index.html'),md=read('skills/amb-veu-propia/SKILL.md');
const analyse=require('node:vm').runInNewContext(html.slice(html.indexOf('const variants='),html.indexOf('function isCatalan('))+'\nanalyse',{cards:[]});
const cases=[
 ['Van obrir el centre, demostrant així el compromís.',127,24],
 ['El pla va fracassar, deixant clar el problema.',127,24],
 ['Van acabar el mural, reflectint la diversitat del grup.',127,24],
 ['Horari: L’horari de la visita és de deu a dotze.',131,23],
 ['Guia de Lectura: Propostes per a Famílies',22,23]
];
for(const [text,main,also] of cases){
 const hits=analyse(text).filter(h=>!h.info);
 assert.equal(hits.length,1,text);assert.equal(hits[0].id,main);assert.equal(hits[0].also,also);
}
assert.equal(analyse(cases[0][0]+' '+cases[1][0]).length,2);
assert.equal(analyse(cases[0][0]+' La canonada es va trencar, provocant una inundació.').length,2);
assert.ok(!analyse('El debat va durar hores, fet que evidencia el desacord.').some(h=>h.id===127));
assert.ok(analyse('Van canviar la sala i van ajornar el concert, fet que evidencia el desacord.').some(h=>h.id===161));
let n=0,patterns=new Set();
for(const [,id,section] of html.matchAll(/<details class="caCase" id="([^"]+)">([\s\S]*?)<\/aside>/g)){
 for(const [,file] of section.split('<aside class="crossRead">').pop().matchAll(/href="(patrons\/[^"?]+)/g)){
  const page=read(file).split('<aside class="crossRead">')[1].split('</aside>')[0];
  assert.ok(page.includes('#'+id+'"'),file);
  assert.ok(md.includes('/'+file+')')&&md.includes('/index.html#'+id+')'));
  patterns.add(file);n++;
 }
}
assert.equal(n,14);assert.equal(patterns.size,12);
console.log(n+' relacions recíproques i '+cases.length+' casos amb un únic avís');

