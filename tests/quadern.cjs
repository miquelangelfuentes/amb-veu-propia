const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const html=read('index.html'),md=read('skills/amb-veu-propia/SKILL.md');
const analyse=require('node:vm').runInNewContext(html.slice(html.indexOf('const variants='),html.indexOf('function isCatalan('))+'\nanalyse',{cards:[]});
const rows=JSON.parse(html.split('const exercises=')[1].split(';\n')[0]);
assert.equal(rows.length,72);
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
 if(n>=33&&n<47){
  assert.ok(reason&&links.length===2);
  const file=links[0][1].split('?')[0],ref=links[1][1].split('#')[1];
  assert.ok(read(file).includes('#'+ref+'"'),title);
  pairs.add(file+'#'+ref);
 }
}
assert.equal(count,124);assert.equal(combined,6);assert.equal(pairs.size,14);
const {reviewGroups,bothScopes}=require('node:vm').runInNewContext(html.slice(html.indexOf('function gerundSyntax('),html.indexOf('function labCard('))+'\n({reviewGroups,bothScopes})');
const book=read('quadern-de-proves.html');
let total=0;
for(const [i,[title,text,expected]] of rows.entries()){
 const hits=analyse(text).filter(h=>!h.info);
 const reviews=reviewGroups(hits);
 if(i>=47){
  const [, , ,why,links,controls,sizes]=rows[i];
  assert.ok(why&&links.length>=1&&(i>=52||text.split(/\s+/).length>=150),title);
  assert.deepEqual(Array.from(reviews.values(),group=>group.length),sizes,title);
  for(const control of controls){
   if(i>=52)assert.equal(analyse(control).filter(h=>!h.info).length,0,control);
   const start=text.indexOf(control);
   assert.ok(start>=0&&!hits.some(h=>h.start<start+control.length&&h.end>start),control);
  }
  for(const [,url] of links)assert.ok(url.includes('#')?html.includes('id="'+url.split('#')[1]+'"'):read(url).includes('<h1>'),url);
 }
 const count=i>=47?rows[i][6].length:expected.length-Number([5,37,40,41].includes(i+1));
 assert.equal(reviews.size,count,title);
 const card=book.split('id="text-'+(i+1)+'"')[1].split('</article>')[0];
 assert.equal((card.match(/<li>/g)||[]).length,count,title);
 if([34,36,37,40,41].includes(i+1))assert.ok(hits.every(bothScopes),title);
 total+=reviews.size;
}
assert.equal(total,111);
const mixed=reviewGroups([{id:28},{id:25},{id:127},{id:25},{id:31}]);
assert.equal(mixed.size,3);
assert.equal(mixed.get(24).length,2);
assert.equal(mixed.get(25).length,2);
console.log('72 textos, 124 fragments, 111 avisos i 14 relacions');
