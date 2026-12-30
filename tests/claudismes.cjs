// Executeu node tests/claudismes.cjs des de l'arrel del projecte.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const html=read('index.html');
const {analyse,variants,groupHits}=require('node:vm').runInNewContext(html.slice(html.indexOf('const variants='),html.indexOf('function isCatalan('))+'\n({analyse,variants,groupHits})',{cards:[]});
const cases=[
 ['Molt bona pregunta! Dilluns hi haurà classe.','Teniu raó perquè heu comparat les dates.'],
 ['Em demanes que et resumeixi el debat. Hi va haver acord.','Em demanes ajuda amb el calendari.'],
 ['Pareu un instant a pensar-hi.','Atureu-vos a pensar-hi i dibuixeu un esquema.'],
 ['En un món que canvia constantment, fem lectura.','En un món de ficció, els animals parlen.'],
 ['En comptes de quedar-me de braços plegats, vaig insistir.','En lloc de caminar, van nedar.'],
 ['Faltava una monitora. Després van decidir tancar el taller.','Encara que feia sol, teníem fred.'],
 ['Calen quatre documents: carta, rebut i certificat.','Prepareu dos documents: rebut i permís.'],
 ['Segons les estimacions, han comptat 24 visites per a demà.','Segons la projecció, hem registrat 24 inscripcions per a demà.'],
 ['El taller dura poc. En altres paraules, el taller dura poc.','El taller dura poc. És a dir, uns deu minuts.'],
 ['Vegeu el document de suport.','Feu clic sobre la fotografia.'],
 ['# Jornada esportiva\nJornada esportiva. Hi haurà curses.','Jornada esportiva\nLa jornada esportiva comença dilluns.'],
 ['Segons el cens, gairebé tothom hi participa.','Segons el cens, gairebé tothom hi participa (29 de 30).'],
 ['Han sortit tard i han perdut el tren. Això ha provocat un retard.','Han perdut el tren. Això ha provocat un retard.'],
 ['Recordeu seguir-nos a les xarxes.','Si voleu, recordeu seguir-nos a les xarxes.'],
 ['Primer, recollir les fitxes. Segon, revisar les dades.','Passos\nPrimer, recollir les fitxes. Segon, revisar les dades.'],
 ['Completeu, en cas que encara no hàgiu fet la inscripció al seminari, el document.','Completeu, si escau, el document.']
];
let n=0;
function check(s,id,want){
 assert.equal(analyse(s).some(h=>h.rules?.includes(id)??(h.id===id)),want,id+' '+s);
 n++;
}
function plain(s){return s.replace(/<br>/g,'\n').replace(/<[^>]+>/g,'').trim()}
for(const [i,[yes,no]] of cases.entries()){
 const id=301+i;
 check(yes,id,true);check(no,id,false);
 const v=variants[id];
 const file=html.split('id="fitxa-'+(v?.group??id)+'"')[1].split('href="')[1].split('?')[0];
 const page=v?read(file).split('id="'+v.anchor+'"')[1].split('</section>')[0]:read(file);
 const quotes=[...page.matchAll(/<blockquote>(.*?)<\/blockquote>/gs)].map(m=>plain(m[1]));
 assert.equal(quotes.length,4);
 quotes.forEach((s,j)=>check(s,id,j%2===0));
 const controls=page.split('<ul class="justified">')[1].split('</ul>')[0].match(/<li>.*?<\/li>/gs);
 assert.equal(controls.length,2);
 controls.forEach(s=>check(plain(s),id,false));
}
for(const [id,yes,no] of [
 [317,'📘 Llegiu el text\n📐 Mesureu el full','📘 Llegiu el text'],
 [165,'[Pendent de confirmar la data]','Ja hem confirmat la data.'],
 [47,'Siguem francs, falta temps.','Ens falta temps.'],
 [13,'Val la pena esmentar que obrim dilluns.','Obrim dilluns.'],
 [4,'Com a model de llenguatge, no puc venir.','No puc venir.']
]){check(yes,id,true);check(no,id,false)}
for (const [id,s] of [[120,'El corrector fa màgia.'],[153,'La Joana va marxar. En Pol no.'],[149,'Dades verificades a mà.'],[138,'Una tasca basada-en-projectes.'],[148,'El programa es nega a respondre.'],[158,'Cal calendaritzar les visites.']])check(s,id,false);
check('Us demanem porteu una fotografia de casa.',25,true);
check('El pati estava tancat. Després vam decidir tornar perquè plovia.',306,false);
check('La classe acaba divendres. És a dir, divendres acaba la classe.',309,true);
check('Consulteu la guia per revisar les dades.',310,false);
check('Segons el recompte, la majoria dels grups (6 de 8) van votar.',312,false);
const combined=groupHits([{id:141,start:0,end:23},{id:5,start:5,end:25},{id:141,start:25,end:36}]);
assert.equal(combined.length,2);
assert.deepEqual([...combined[0].rules],[141,5]);
assert.equal(combined[0].end,25);
assert.equal(combined[1].id,5);
for(const [id,v] of Object.entries(variants)){
 const file=html.split('id="fitxa-'+v.group+'"')[1].split('href="')[1].split('?')[0];
 const variant=read(file).split('id="'+v.anchor+'"')[1].split('</section>')[0];
 const pairs=[...variant.matchAll(/<blockquote>(.*?)<\/blockquote>/gs)].map(m=>plain(m[1]));
 assert.equal(pairs.length,4);
 pairs.forEach((s,j)=>check(s,+id,j%2===0));
}
console.log(n+' comprovacions superades');