// Executeu-ho amb node tests/series.cjs des de l'arrel del projecte.
// Llegeix les regles i els exemples locals. No cal connexió.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const source=read('index.html').split('function seriesInText(text){')[1].split('function analyse(raw){')[0];
const scan=require('node:vm').runInNewContext('(function seriesInText(text){'+source+')');
let count=0;
function check(s,expected){
 const hits=Array.from(scan(s.normalize('NFC').replaceAll("'",'’')));
 assert.deepEqual(hits.map(h=>[h.id,h.series||1]),expected,s);
 for(const h of hits)assert(h.start>=0&&h.end<=s.length&&h.end>h.start);
 count++;
}
for(const [i,n] of [[201,[3,2]],[202,[3,3]],[203,[3,3]],[204,[1,1]]]){
 const slug=read('index.html').split('id="fitxa-'+i+'" href="')[1].split('"')[0];
 const cases=Array.from(read(slug).matchAll(/<blockquote>(.*?)<\/blockquote>/gs),m=>m[1].replace(/<[^>]+>/g,''));
 assert.equal(cases.length,6);
 cases.forEach((s,j)=>check(s,j===0||j===2?[[i,n[j/2]]]:[]));
}
for(const [t,i,n] of [
 ['Podem reduir el soroll? Podem recuperar el silenci? Les cortines ens hi ajuden.',201,2],
 ['Com? On? Per què? Ningú ens ho ha dit.',201,3],
 ['També llegim poemes. També escrivim. També recitem. També improvisem.',202,4],
 ['Cal obrir el sobre. Cal llegir el nom. Cal anotar la data.',202,3],
 ['Sense cap cost, sense despeses, sense comissions.',203,3],
 ['No hi ha obstacles. No hi ha entrebancs.',203,2],
 ['Ni por, ni temor, ni pànic.',203,3],
 ['Com tots ja sabeu, la distància es mesura en metres.',204,1],
 ['Ja saps com funciona el sensor.',204,1],
 ["Com ja deus saber, l'aigua és un dissolvent.",204,1]
])check(t,[[i,n]]);
for(const t of [
 'Quin material heu utilitzat? Quina massa té?', 'Podeu venir? Podeu trucar?',
 'Qüestionari: Podem escalfar el tub? Podem pesar-lo? Expliqueu cada resposta.',
 'Quina novel·la llegim? Qui la va escriure? Quan va néixer?',
 'El gat dorm. El gos menja. El conill salta.',
 'La coral canta. La mare l’escolta. La sala aplaudeix.',
 'Cal desar el rebut. Cal lliurar la còpia.',
 'Cal fer silenci. Cal apagar el mòbil.\n\nCal deixar lliure la sortida.',
 'Llegiu el primer paràgraf. Llegiu el segon. Llegiu el tercer.',
 'Manifest: Volem una escola amb pati. Volem un jardí per jugar. Volem ombra a l’estiu.',
 'Sense gluten, sense llet, sense fruits secs.',
 'No encengueu el foc. No toqueu els endolls. No obriu la finestra.',
 'No hi ha connexió. No hi ha llum. No hi ha calefacció.',
 'No es pot fumar. No es pot menjar.',
 'Ja sabeu què passa si escalfem la mostra?', 'Com ja sabeu de la sessió anterior, demà farem la prova.',
 'Com ja sabeu, ahir vam mesurar el pati.', 'No sé si ja sabeu què passarà.',
 '—Ja saps què toca.', 'La tutora va dir: "Ja sabeu què toca".',
 'Com ja sabeu, a la primera prova vam recollir quatre mostres.'
])check(t,[]);
check('Cal comprar paper. Cal trobar tinta. Cal reservar la sala.\n\nNo toqueu el quadre. No obriu la porta.\n\nCom ja sabeu, tindrem visita. Sense presses, sense córrer, comencem.\n\nVolem llegir? Volem conversar? La biblioteca és oberta.',[[202,3],[204,1],[203,2],[201,2]]);
console.log(count+' proves superades');

