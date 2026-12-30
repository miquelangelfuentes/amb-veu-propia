// Executeu node tests/categories.cjs des de l'arrel del projecte.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const index=read('index.html'),md=read('skills/amb-veu-propia/SKILL.md'),skill=read('skill.html');
const topics=[...index.matchAll(/<a class="topic" href="#(grup-\d+)" data-tone="([^"]+)">(<svg.*?<\/svg>)<b>(.*?)<\/b>.*?<span class="total">(\d+) patrons/gs)];
assert.equal(topics.length,12);
const files=new Set(),icons=new Set();
for(const [n,[,group,tone,icon,name,count]] of topics.entries()){
 const family=index.split('id="'+group+'">')[1].split('</div>')[0];
 assert.ok(family.includes(icon+name+'</h3>'),name);
 const entries=[...family.matchAll(/<a class="entry"[^>]*href="([^"?]+)[^"]*"[^>]*>.*?<b>(.*?)<\/b>/gs)];
 assert.equal(entries.length,+count,name);
 const section=md.split('\n## '+name+'\n')[1].split('\n## ')[0];
 assert.deepEqual([...section.matchAll(/^### (.+)$/gm)].map(m=>m[1]),entries.map(e=>e[2]),name);
 assert.ok(skill.includes('<option value="'+n+'">'+name+'</option>'));
 icons.add(icon);
 for(const [j,[,file,title]] of entries.entries()){
  assert.ok(!files.has(file),file);files.add(file);
  const page=read(file);
  assert.ok(page.includes('<h1>'+title+'</h1>'),file);
  assert.ok(page.includes('data-tone="'+tone+'"'),file);
  assert.ok(page.includes('#'+group+'">'+icon+name+'</a>'),file);
  assert.ok(page.includes('Patró '+(j+1)+' de '+count+' dins la categoria'),file);
  const names=[...page.matchAll(/<option value="[^"]+"(?: selected)?>(.*?)<\/option>/g)].map(m=>m[1]);
  assert.deepEqual(names,entries.map(e=>e[2]),file);
 }
}
assert.equal(icons.size,12);assert.equal(files.size,72);
console.log('12 categories i 72 fitxes comprovades');

