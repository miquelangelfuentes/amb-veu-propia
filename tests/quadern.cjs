const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const html=read('index.html'),md=read('skills/amb-veu-propia/SKILL.md');
const analyse=require('node:vm').runInNewContext(html.slice(html.indexOf('const variants='),html.indexOf('function isCatalan('))+'\nanalyse',{cards:[]});
const rows=JSON.parse(html.split('const exercises=')[1].split(';\n')[0]);
assert.equal(rows.length,47);
let count=0,combined=0;
const pairs=new Set();
for(const [n,[title,text,expected,reason,links]] of rows.entries()){
 const hits=analyse(text).filter(h=>!h.info);
 assert.equal(hits.length,expected.length,title);
 for(const [id,start,end,also] of expected){
  const pos=hits.findIndex(h=>(h.rules?.includes(id)??((h.caRule??h.id)===id))&&h.start<end&&h.end>start);
  assert.ok(pos>=0,title+' '+id);
  const [hit]=hits.splice(pos,1);
  if(n>=33)assert.equal(hit.also,also,title);
  if(also)combined++;
  count++;
 }
 if(n>=33){
  assert.ok(reason&&links.length===2);
  const file=links[0][1].split('?')[0],ref=links[1][1].split('#')[1];
  assert.ok(read(file).includes('#'+ref+'"'),title);
  pairs.add(file+'#'+ref);
 }
}
assert.equal(count,83);assert.equal(combined,3);assert.equal(pairs.size,14);
console.log('47 textos, 83 fragments, 3 amb dos criteris i 14 relacions');


const display=require('node:vm').runInNewContext(html.slice(html.indexOf('function gerundSyntax('),html.indexOf('function labCard('))+'\n({gerundSyntax,gerundComment})');
const bridge=analyse(rows[36][1]);
assert.equal(bridge.length,2);
assert.ok(bridge.every(h=>display.gerundSyntax(h.id)&&display.gerundComment(h.id)));
assert.equal(display.gerundComment(28),false);
assert.equal(display.gerundComment(29),false);
