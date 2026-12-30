// Executeu node tests/claudismes.cjs des de l'arrel del projecte.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const html=read('index.html');
const analyse=require('node:vm').runInNewContext(html.slice(html.indexOf('const hints=['),html.indexOf('function isCatalan('))+'\nanalyse',{cards:[]});
const cases=[
 ['Molt bona pregunta! Dilluns hi haurà classe.','Teniu raó perquè heu comparat les dates.'],
 ['Em demanes que et resumeixi el debat. Hi va haver acord.','Em demanes ajuda amb el calendari.'],
 ['Pareu un instant a pensar-hi.','Atureu-vos a pensar-hi i dibuixeu un esquema.'],
 ['En un món que canvia constantment, fem lectura.','En un món de ficció, els animals parlen.'],
 ['En comptes de quedar-me de braços plegats, vaig insistir.','En lloc de caminar, van nedar.'],
 ['Encara que feia sol, però teníem fred.','Encara que feia sol, teníem fred.'],
 ['Calen quatre documents: carta, rebut i certificat.','Prepareu dos documents: rebut i permís.'],
 ['Segons les estimacions, han comptat 24 visites per a demà.','Segons la projecció, hem registrat 24 inscripcions per a demà.'],
 ['El taller dura poc. En altres paraules, el taller dura poc.','El taller dura poc. És a dir, uns deu minuts.'],
 ['Per llegir la memòria, premeu aquí.','Feu clic sobre la fotografia.'],
 ['# Jornada esportiva\nJornada esportiva. Hi haurà curses.','Jornada esportiva\nLa jornada esportiva comença dilluns.'],
 ['Quasi totes les famílies van venir: 20 de 30.','Quasi totes les famílies van venir: 29 de 30.'],
 ['Han sortit tard i han perdut el tren. Això ha provocat un retard.','Han perdut el tren. Això ha provocat un retard.'],
 ['Recordeu seguir-nos a les xarxes.','Si voleu, recordeu seguir-nos a les xarxes.'],
 ['Primer, recollir les fitxes. Segon, revisar les dades.','Passos\nPrimer, recollir les fitxes. Segon, revisar les dades.'],
 ['Completeu, en cas que encara no hàgiu fet la inscripció al seminari, el document.','Completeu, si escau, el document.']
];
let n=0;
function check(s,id,want){
 assert.equal(analyse(s).some(h=>h.id===id),want,id+' '+s);
 n++;
}
function plain(s){return s.replace(/<br>/g,'\n').replace(/<[^>]+>/g,'').trim()}
for(const [i,[yes,no]] of cases.entries()){
 const id=301+i;
 check(yes,id,true);check(no,id,false);
 const file=html.split('id="fitxa-'+id+'" href="')[1].split('?')[0];
 const page=read(file);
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
for (const s of ['La pantalla va petar.', 'Tot va petar.', 'L’aplicació va petar.', 'El navegador es va penjar.', 'El projector funciona sense configurar res perquè el centre ja ho ha fet.', 'La pissarra fa màgia amb els contes.'])check(s,120,false);
for(const s of ['El corrector fa màgia.', 'La plataforma funciona amb zero configuració.', 'El sistema simplement funciona.'])check(s,120,true);
console.log(n+' comprovacions superades');
