(async()=>{'use strict';
const $=i=>document.getElementById(i),ruhig=matchMedia('(prefers-reduced-motion: reduce)').matches;
const neu=(t,text,kl)=>{const e=document.createElement(t);if(text!=null)e.textContent=text;if(kl)e.className=kl;return e};
const warte=ms=>new Promise(r=>setTimeout(r,ruhig?0:ms));
const FARBEN=['#C6402F','#17A398','#E8A33D','#1E3FA4'];
const ARTEN={schaden:'Schadensmeldung',zahlung:'Zahlung',kuendigung:'Kündigung',termin:'Termin',eigentuemer:'Eigentümeranliegen',beschwerde:'Beschwerde',handwerker_rechnung:'Rechnung einer Firma',werbung:'Werbung',anderes:'Sonstiges'};
const STUFEN={normal:'Normal',hoch:'Dringend',notfall:'Notfall'};
const FAECHER=[['Technik','#C6402F'],['Buchhaltung','#17A398'],['Vermietung','#E8A33D'],['WEG-Verwaltung','#9fb4f0'],['Objektbetreuung','#17A398'],['Ablage','#6b7591']];
const RANG={notfall:1,betrug:2,hoch:3,schaden:4};
const D=await(await fetch('/posteingang/daten.json')).json();
const ALLE=[...D.beispiele.map(b=>({...b,kanal:'mail'})),...(D.anrufe||[]).map(a=>({titel:a.titel,text:a.ergebnis.text,sekunden:a.sekunden,ergebnis:a.ergebnis,datei:a.datei,kanal:'anruf'}))];
let hoerer=null;
$('modell').textContent=D.modell;
let nr=0,lauf=0;const zaehler=Object.fromEntries(FAECHER.map(([n])=>[n,0]));

let ton=null;const HICAZ=[0,1,4,5,7,8,10,12,13,16,17,19];
function klang(stufe,laut=.08){if(!ton||ton.state!=='running')return;const t=ton.currentTime,f=293.66*2**(HICAZ[stufe%12]/12);
  for(const [m,v] of [[1,1],[2.76,.35]]){const o=ton.createOscillator(),a=ton.createGain();o.frequency.value=f*m;a.gain.setValueAtTime(laut*v,t);a.gain.exponentialRampToValueAtTime(.0001,t+.8/m);o.connect(a).connect(ton.destination);o.start(t);o.stop(t+1)}}
function rumms(){if(!ton||ton.state!=='running')return;const t=ton.currentTime,o=ton.createOscillator(),a=ton.createGain();o.type='triangle';o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(48,t+.25);a.gain.setValueAtTime(.22,t);a.gain.exponentialRampToValueAtTime(.0001,t+.3);o.connect(a).connect(ton.destination);o.start(t);o.stop(t+.35)}
$('ton').onclick=async()=>{const an=$('ton').getAttribute('aria-pressed')!=='true';$('ton').setAttribute('aria-pressed',an);if(an){ton=ton||new AudioContext();await ton.resume();klang(0);setTimeout(()=>klang(4),120)}else ton?.suspend()};

ALLE.forEach((b,i)=>{const k=neu('button',b.kanal==='anruf'?b.titel.replace(/^Anruf: /,''):b.titel,b.kanal==='anruf'?'anruf':'');k.type='button';k.style.setProperty('--farbe',FARBEN[i%4]);k.onclick=()=>{waehle(i);$('buehne').scrollIntoView({behavior:ruhig?'auto':'smooth'})};$('stapel').append(k)});
$('faecher').replaceChildren(...FAECHER.map(([n,f])=>{const x=neu('div',null,'fach');x.style.setProperty('--farbe',f);x.dataset.fach=n;x.append(neu('span',n.replace('Objektbetreuung','Objekt\u00adbetreuung').replace('Buchhaltung','Buch\u00adhaltung').replace('Vermietung','Ver\u00admietung')),neu('b','0'));return x}));

function setzeText(text,stellen){
  const z=$('text'),wo=new Array(text.length).fill(null);
  [...stellen].sort((a,b)=>(RANG[a.ziel]||9)-(RANG[b.ziel]||9)).forEach(s=>{const m=new RegExp(s.text.trim().split(/\s+/).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('\\s+'),'i').exec(text);if(m)for(let i=m.index;i<m.index+m[0].length;i++)if(!wo[i])wo[i]=s.ziel});
  z.replaceChildren();
  for(let i=0;i<text.length;){let j=i;while(j<text.length&&wo[j]===wo[i])j++;const t=text.slice(i,j);if(!wo[i])z.append(t);else{const m=neu('mark',t,RANG[wo[i]]?wo[i]:'');m.dataset.ziel=wo[i];z.append(m)}i=j}
}
function waehle(i){
  lauf++;nr=i;const b=ALLE[i];if(hoerer){hoerer.pause();hoerer=null}
  [...$('stapel').children].forEach((k,j)=>k.setAttribute('aria-pressed',j===i));
  document.querySelectorAll('.flugbrief').forEach(x=>x.remove());
  $('brief').getAnimations({subtree:true}).forEach(a=>a.cancel());
  $('stempel').className='stempel';$('stempel').textContent='';
  if(!ruhig)$('brief').animate([{transform:'translateX(-60px) rotate(-4deg)',opacity:0},{transform:'none',opacity:1}],{duration:420,easing:'cubic-bezier(.2,.9,.2,1)'});
  $('betreff').textContent=b.titel;$('kanal').textContent=b.kanal==='anruf'?'Anrufbeantworter':'Posteingang';$('brief').classList.toggle('telefon',b.kanal==='anruf');
  if(b.kanal==='anruf'){$('text').replaceChildren(b.text.split('\n')[0]+'\n\n',band(),neu('span',`Neue Nachricht, ${Math.round(b.ergebnis.woerter.at(-1).bis)} Sekunden. Klick unten, dann hört die KI zu.`,'hinweisanruf'))}else setzeText(b.text,b.ergebnis.stellen||[]);
  $('los').textContent=b.kanal==='anruf'?'Anruf abhören lassen':'Sortieren lassen';
  $('bogen').hidden=$('weiter').hidden=true;$('wartet').hidden=$('los').hidden=false;$('los').disabled=false;$('dauer').textContent='';
  $('entwuerfe').replaceChildren();$('wartetext').textContent='Hier entsteht gleich das Ticket.';
  document.querySelectorAll('.fach').forEach(f=>f.classList.remove('ziel'));
}

async function zeig(){
  const ich=++lauf,b=ALLE[nr],e=b.ergebnis,t=e.ticket,weiter=()=>ich===lauf;
  $('los').disabled=true;
  if(b.kanal==='anruf'){await hoeren(b,weiter);if(!weiter())return;setzeText(b.text,e.stellen||[])}
  const marken=[...$('text').querySelectorAll('mark')],brief=$('brief'),strahl=$('strahl');
  if(!ruhig){
    const h=brief.offsetHeight,dauer=1500,start=performance.now();
    strahl.animate([{transform:'translateY(-90px)',opacity:1},{transform:`translateY(${h-60}px)`,opacity:1,offset:.95},{transform:`translateY(${h}px)`,opacity:0}],{duration:dauer});
    await new Promise(fertig=>{const s=setInterval(()=>{const y=(performance.now()-start)/dauer*h;marken.forEach((m,n)=>{if(!m.classList.contains('an')&&m.offsetTop<y){m.classList.add('an');klang(RANG[m.dataset.ziel]?0:n+2,.04)}});if(!weiter()||y>=h){clearInterval(s);fertig()}},30)});
  }else marken.forEach(m=>m.classList.add('an'));
  if(!weiter())return;
  const betrug=e.stellen.some(s=>s.ziel==='betrug'),stempel=t.stufe!=='normal'?[STUFEN[t.stufe],t.stufe]:betrug?['Betrug?','betrug']:t.art==='werbung'?['Ablage','ablage']:null;
  if(stempel){
    const s=$('stempel');s.textContent=stempel[0];s.className='stempel '+stempel[1];
    rumms();
    if(ruhig)s.style.opacity=1;else{s.animate([{transform:'rotate(-9deg) scale(3.2)',opacity:0},{transform:'rotate(-9deg) scale(.92)',opacity:1,offset:.7},{transform:'rotate(-9deg) scale(1)',opacity:1}],{duration:380,easing:'cubic-bezier(.3,0,.4,1)',fill:'forwards'});brief.animate([{transform:'none'},{transform:'translate(3px,4px)'},{transform:'translate(-2px,-1px)'},{transform:'none'}],{duration:240,delay:260})}
    await warte(700);if(!weiter())return;
  }
  const fach=document.querySelector(`[data-fach="${t.an}"]`)||document.querySelector('[data-fach="Ablage"]');
  if(innerWidth<=900){$('rechts').scrollIntoView({behavior:ruhig?'auto':'smooth'});await warte(550);if(!weiter())return}
  if(!ruhig&&fach){
    const a=brief.getBoundingClientRect(),z=fach.getBoundingClientRect(),k=brief.cloneNode(true);
    k.removeAttribute('id');k.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));k.classList.add('flugbrief');k.style.width=a.width+'px';k.style.height=a.height+'px';document.body.append(k);
    const sx=z.width/a.width,sy=z.height/a.height;
    await k.animate([{transform:`translate(${a.left}px,${a.top}px)`},{transform:`translate(${(a.left+z.left)/2}px,${Math.min(a.top,z.top)-80}px) rotate(-5deg) scale(.45)`,offset:.55},{transform:`translate(${z.left}px,${z.top}px) scale(${sx},${sy})`,opacity:.2}],{duration:820,easing:'cubic-bezier(.45,0,.25,1)',fill:'forwards'}).finished.catch(()=>{});
    k.remove();if(!weiter())return;
  }
  if(fach){zaehler[fach.dataset.fach]++;fach.querySelector('b').textContent=zaehler[fach.dataset.fach];fach.classList.add('ziel');klang(5);if(!ruhig)fach.animate([{transform:'scale(1)'},{transform:'scale(1.12)'},{transform:'scale(1)'}],{duration:360,easing:'cubic-bezier(.2,1.6,.4,1)'})}
  $('dauer').textContent=`Die KI brauchte dafür im echten Durchlauf ${b.sekunden.toLocaleString('de-DE')} Sekunden.`;$('los').hidden=true;$('weiter').hidden=false;
  baue(e);
  for(const z of document.querySelectorAll('#bogen [data-ziel]')){lande(z);await warte(90);if(!weiter())return}
  for(const k of ['hinweise','fragen']){const x=$(k);if(x.hidden)continue;x.style.visibility='';if(!ruhig)x.animate([{transform:'translateX(50px) rotate(2deg)',opacity:0},{transform:'none',opacity:1}],{duration:420,easing:'cubic-bezier(.2,.9,.2,1)'});klang(7);await warte(220);if(!weiter())return}
  entwuerfe(e,t);
}
function band(){const b=neu('span',null,'pegel');b.setAttribute('aria-hidden','true');for(let i=0;i<24;i++){const x=neu('i');x.style.setProperty('--h',(.25+Math.abs(Math.sin(i*1.7))*.75).toFixed(2));b.append(x)}return b}
async function hoeren(b,weiter){
  const z=$('text'),kopf=b.text.split('\n')[0]+'\n\n',w=b.ergebnis.woerter,schrift=neu('span',null,'abschrift'),pegel=z.querySelector('.pegel')||band();
  z.replaceChildren(kopf,pegel,schrift);pegel.classList.add('laeuft');
  const zeige=t=>{const n=w.filter(x=>x.von<=t).length;if(n!==schrift.dataset.n){schrift.dataset.n=n;schrift.textContent=w.slice(0,n).map(x=>x.wort).join(' ')}};
  if(ruhig){zeige(1e9);pegel.classList.remove('laeuft');return}
  hoerer=new Audio(`/posteingang/anrufe/${b.datei}.mp3`);
  const ende=w.at(-1).bis+.4;let start=performance.now(),spielt=false;
  hoerer.play().then(()=>{spielt=true}).catch(()=>{});
  await new Promise(fertig=>{const s=()=>{if(!weiter()){fertig();return}const t=spielt&&hoerer&&!hoerer.paused?hoerer.currentTime:(performance.now()-start)/1000;zeige(t);if(t>=ende||(hoerer&&hoerer.ended))fertig();else requestAnimationFrame(s)};requestAnimationFrame(s)});
  zeige(1e9);pegel.classList.remove('laeuft');await warte(350);
}
function lande(z){z.style.visibility='';if(!ruhig)z.animate([{transform:'rotateX(-90deg)',opacity:0},{transform:'rotateX(18deg)',opacity:1,offset:.7},{transform:'none'}],{duration:420,easing:'ease-out'})}

function baue(e){
  const t=e.ticket,k=e.kontakt;
  $('wartet').hidden=true;$('bogen').hidden=false;$('bogen').className='bogen ticket '+t.stufe;
  $('tnummer').textContent=`Ticket ${t.nummer} · an ${t.an}`;$('tart').textContent=ARTEN[t.art];$('tstufe').textContent=STUFEN[t.stufe];
  const quelle=e.kanal==='anruf'&&t.objekt_quelle==='E-Mail'?'Anruf':t.objekt_quelle;
  const zeilen=t.objekt||t.art==='schaden'?[['Haus',t.objekt,quelle&&`aus ${quelle}${t.objekt_art?', '+t.objekt_art:''}`]]:[];
  if(k.wohnung||t.art==='schaden')zeilen.push(['Wohnung',k.wohnung,t.bekannt&&k.wohnung&&!e.stellen.some(s=>s.ziel==='wohnung')?'aus Mieterliste':'']);
  zeilen.push(['Absender',k.name||t.absender,t.bekannt?`${t.rolle} laut Liste`:t.absender?'nicht in der Liste':'']);
  if(k.telefon)zeilen.push(['Telefon',k.telefon]);
  if(k.erreichbar)zeilen.push(['Erreichbar',k.erreichbar]);
  if(t.art==='schaden'){
    zeilen.push(['Mangel',e.schaeden.map(s=>s.beleg+(s.ort?` (${s.ort})`:'')).join(' · ')]);
    zeilen.push(['Gewerk',t.gewerke.map(g=>`${g.name}: ${g.firma}`).join(' · ')]);
    if(t.hausmeister)zeilen.push(['Hausmeister',t.hausmeister]);
  }else if(t.anliegen)zeilen.push(['Anliegen',t.anliegen.length>150?t.anliegen.slice(0,t.anliegen.lastIndexOf(' ',145))+' …':t.anliegen]);
  $('felder').replaceChildren(...zeilen.flatMap(([n,w,h])=>{const d=neu('dd',w||'fehlt',w?'':'fehlt');if(h){d.append(' ');d.append(neu('small',`(${h})`))}d.dataset.ziel=n;d.style.visibility='hidden';const dt=neu('dt',n);dt.dataset.ziel=n;dt.style.visibility='hidden';return [dt,d]}));
  for(const [id,x] of [['hinweise',e.warnungen],['fragen',e.fragen]]){$(id).hidden=!x.length;$(id).style.visibility='hidden';$(id).querySelector('ul').replaceChildren(...x.map(s=>neu('li',s)))}
  const still=!e.antwort&&!e.auftraege.length;$('still').hidden=!still;
  $('still').textContent=t.art==='werbung'?'Werbung: keine Antwort, direkt abgelegt.':'Keine automatische Antwort. Ein Mensch prüft zuerst, siehe oben.';
}
function entwuerfe(e,t){
  const liste=[];
  if(e.antwort)liste.push(['',`Antwort an ${e.kontakt.name||'den Absender'}`+(e.sprache==='tr'?' (Türkisch)':e.sprache==='en'?' (Englisch)':''),e.antwort]);
  for(const a of e.auftraege)liste.push(['auftrag',`Auftrag an ${a.gewerk}`,a.text]);
  $('entwuerfe').replaceChildren(...liste.map(([kl,titel,text],i)=>{
    const x=neu('article',null,'entwurf '+kl),knopf=neu('button','Freigeben','taste');knopf.type='button';
    const tasten=neu('div',null,'tasten');tasten.append(knopf,neu('span','Freigegeben','gut'));
    x.append(neu('h2',titel),neu('pre',text),tasten);
    knopf.onclick=async()=>{knopf.disabled=true;const r=knopf.getBoundingClientRect();await welle(r.left+r.width/2,r.top+r.height/2,()=>{x.classList.add('frei');x.querySelector('.gut').textContent=t.stufe==='notfall'&&kl?'Freigegeben, Notdienst informiert (Demo)':'Freigegeben (Demo: nichts verschickt)'});knopf.disabled=false};
    if(!ruhig)x.animate([{transform:'translateY(40px)',opacity:0},{transform:'none',opacity:1}],{duration:480,delay:i*160,easing:'cubic-bezier(.2,.9,.2,1)',fill:'backwards'});
    return x}));
}

function kachel(px){const c=document.createElement('canvas');c.width=c.height=px;const g=c.getContext('2d');g.scale(px,px);
  const kreis=(x,y,r,f)=>{g.fillStyle=f;g.beginPath();g.arc(x,y,r,0,7);g.fill()},blatt=(w,d,l,b,f)=>{g.save();g.translate(1,1);g.rotate(w*Math.PI/180);g.fillStyle=f;g.beginPath();g.moveTo(d-l,0);g.quadraticCurveTo(d,-b*2,d+l,0);g.quadraticCurveTo(d,b*2,d-l,0);g.fill();g.restore()};
  g.fillStyle='#fff';g.fillRect(0,0,1,1);kreis(1,1,.95,'#1E3FA4');kreis(1,1,.85,'#fff');for(const w of [180,225,270]){blatt(w,.52,.31,.125,'#1E3FA4');blatt(w,.52,.2,.055,'#fff')}for(const w of [202.5,247.5])blatt(w,.6,.2,.075,'#C6402F');
  kreis(1,1,.2,'#17A398');kreis(1,1,.1,'#fff');kreis(0,0,.42,'#17A398');kreis(0,0,.32,'#fff');kreis(0,0,.22,'#C6402F');kreis(0,0,.09,'#fff');return c}
function welle(x,y,mitte){return new Promise(fertig=>{
  if(ruhig){mitte();return fertig()}
  const c=$('welle'),g=c.getContext('2d'),d=Math.min(devicePixelRatio||1,2),W=innerWidth,H=innerHeight,s=Math.max(62,W/16),b=kachel(Math.round(s*d));c.width=W*d;c.height=H*d;c.style.display='block';
  const n=Math.ceil(W/s),m=Math.ceil(H/s),weit=Math.hypot(Math.max(x,W-x),Math.max(y,H-y)),start=performance.now(),T=.75;let gewechselt=false,tn=0;
  const bild=j=>{const t=j-start;g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,W,H);
    for(let q=0;q<m;q++)for(let p=0;p<n;p++){const cx=(p+.5)*s,cy=(q+.5)*s,v=Math.hypot(cx-x,cy-y)*T,rein=Math.min(1,Math.max(0,(t-v)/320)),raus=Math.min(1,Math.max(0,(t-v-weit*T-560)/320)),z=rein*(1-raus);if(z<=0)continue;
      const k=p%2?(q%2?2:1):(q%2?3:0);g.save();g.translate(cx,cy);g.rotate(k*Math.PI/2+(1-rein)*2.4-raus*2.4);g.scale(z,z);g.drawImage(b,-s/2,-s/2,s+.7,s+.7);g.restore()}
    if(t/90>tn&&tn<9)klang(tn++,.05);
    if(!gewechselt&&t>weit*T+330){gewechselt=true;mitte()}
    if(t<weit*T*2+900)requestAnimationFrame(bild);else{c.style.display='none';fertig()}};
  requestAnimationFrame(bild)})}

$('los').onclick=zeig;
$('weiter').onclick=()=>{waehle((nr+1)%ALLE.length);$('stapel').children[nr].scrollIntoView({block:'nearest',inline:'center'});$('buehne').scrollIntoView({behavior:ruhig?'auto':'smooth'})};
waehle(0);
})();
