(async()=>{'use strict';
const $=i=>document.getElementById(i),ruhig=matchMedia('(prefers-reduced-motion: reduce)').matches;
const neu=(t,text,kl)=>{const e=document.createElement(t);if(text!=null)e.textContent=text;if(kl)e.className=kl;return e};
const warte=ms=>new Promise(r=>setTimeout(r,ruhig?0:ms));
const geld=cent=>(cent/100).toLocaleString('de-DE',{style:'currency',currency:'EUR'});
const FARBEN=['#C6402F','#17A398','#E8A33D','#1E3FA4'];
const D=await(await fetch('/demo/daten.json')).json();
$('modell').textContent=D.modell;$('ustname').textContent=`Umsatzsteuer ${D.ust_prozent} %`;
const preise=Object.fromEntries(Object.entries(D.artikel).map(([k,a])=>[k,Math.round(a.preis*100)]));
let nr=0,lauf=0,gezeigt=0;

/* Klang wie auf der Startseite: Hicaz, aus bis zum Klick */
let ton=null;const HICAZ=[0,1,4,5,7,8,10,12,13,16,17,19];
function klang(stufe,laut=.08){if(!ton||ton.state!=='running')return;const t=ton.currentTime,f=293.66*2**(HICAZ[stufe%12]/12);
  for(const [m,v] of [[1,1],[2.76,.35]]){const o=ton.createOscillator(),a=ton.createGain();o.frequency.value=f*m;a.gain.setValueAtTime(laut*v,t);a.gain.exponentialRampToValueAtTime(.0001,t+.8/m);o.connect(a).connect(ton.destination);o.start(t);o.stop(t+1)}}
$('ton').onclick=async()=>{const an=$('ton').getAttribute('aria-pressed')!=='true';$('ton').setAttribute('aria-pressed',an);if(an){ton=ton||new AudioContext();await ton.resume();klang(0);setTimeout(()=>klang(4),120)}else ton?.suspend()};

/* Auswahl */
D.beispiele.forEach((b,i)=>{const k=neu('button',b.titel);k.type='button';k.style.setProperty('--farbe',FARBEN[i%4]);k.onclick=()=>{waehle(i);$('buehne').scrollIntoView({behavior:ruhig?'auto':'smooth'})};$('stapel').append(k)});

/* Fundstellen als <mark> in den Text setzen */
function setzeText(text,stellen){
  const z=$('text'),wo=new Array(text.length).fill(-1);
  stellen.forEach((s,n)=>{const m=new RegExp(s.text.trim().split(/\s+/).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('\\s+')).exec(text);if(m)for(let i=m.index;i<m.index+m[0].length;i++)if(wo[i]<0)wo[i]=n});
  z.replaceChildren();
  for(let i=0;i<text.length;){let j=i;while(j<text.length&&wo[j]===wo[i])j++;const t=text.slice(i,j);if(wo[i]<0)z.append(t);else{const m=neu('mark',t);m.dataset.n=wo[i];z.append(m)}i=j}
}
function waehle(i){
  lauf++;nr=i;const b=D.beispiele[i];
  [...$('stapel').children].forEach((k,j)=>k.setAttribute('aria-pressed',j===i));
  document.querySelectorAll('.flieger').forEach(x=>x.remove());
  $('brief').getAnimations().forEach(a=>a.cancel());
  if(!ruhig)$('brief').animate([{transform:'translateX(-60px) rotate(-4deg)',opacity:0},{transform:'none',opacity:1}],{duration:420,easing:'cubic-bezier(.2,.9,.2,1)'});
  $('betreff').textContent=b.titel;setzeText(b.text,b.ergebnis.stellen||[]);
  $('bogen').hidden=$('antwortkasten').hidden=$('weiter').hidden=true;$('wartet').hidden=$('los').hidden=false;$('los').disabled=false;$('dauer').textContent='';$('melde').textContent='';
  $('wartetext').textContent='Hier entsteht gleich das Angebot.';
}

/* Ablauf */
async function zeig(){
  const ich=++lauf,b=D.beispiele[nr],e=b.ergebnis,weiter=()=>ich===lauf;
  $('los').disabled=true;const marken=[...$('text').querySelectorAll('mark')],brief=$('brief'),strahl=$('strahl');
  if(!ruhig){
    const h=brief.offsetHeight,dauer=1500,start=performance.now();
    strahl.animate([{transform:'translateY(-90px)',opacity:1},{transform:`translateY(${h-60}px)`,opacity:1,offset:.95},{transform:`translateY(${h}px)`,opacity:0}],{duration:dauer});
    await new Promise(fertig=>{const s=setInterval(()=>{const y=(performance.now()-start)/dauer*h;marken.forEach(m=>{if(!m.classList.contains('an')&&m.offsetTop<y){m.classList.add('an');klang(+m.dataset.n,.04)}});if(!weiter()||y>=h){clearInterval(s);fertig()}},30)});
  }else marken.forEach(m=>m.classList.add('an'));
  if(!weiter())return;
  $('dauer').textContent=`Die KI brauchte dafür im echten Durchlauf ${b.sekunden.toLocaleString('de-DE')} Sekunden.`;$('los').hidden=true;$('weiter').hidden=false;
  if(!e.ist_anfrage){
    if(!ruhig)brief.animate([{transform:'none'},{transform:'translate(30px,-26px) rotate(5deg)',offset:.3},{transform:'translate(-20px,60px) rotate(-7deg)',opacity:.45}],{duration:750,easing:'cubic-bezier(.5,0,.3,1)',fill:'forwards'});
    klang(1);$('wartetext').textContent='Aussortiert. Darin steckt kein Auftrag, also entsteht auch kein Angebot. Ein Mensch schaut kurz drüber.';
    if(innerWidth<=900)$('rechts').scrollIntoView({behavior:ruhig?'auto':'smooth',block:'center'});return;
  }
  baue(e);
  if(innerWidth<=900){$('rechts').scrollIntoView({behavior:ruhig?'auto':'smooth'});await warte(500)}
  const flieg=async(s,n)=>{
    const ziel=document.querySelector(`[data-ziel="${s.ziel}"]`),m=marken.find(x=>+x.dataset.n===n);
    if(!ziel)return;
    if(!ruhig&&m){
      const a=m.getClientRects()[0],z=ziel.getBoundingClientRect(),f=neu('span',s.text,'flieger');document.body.append(f);m.classList.add('weg');
      await f.animate([{transform:`translate(${a.left}px,${a.top}px)`},{transform:`translate(${(a.left+z.left)/2}px,${Math.min(a.top,z.top)-90}px) rotate(-6deg) scale(1.25)`,offset:.5},{transform:`translate(${z.left}px,${z.top}px)`}],{duration:720,easing:'cubic-bezier(.45,0,.25,1)',fill:'forwards'}).finished.catch(()=>{});
      f.remove();if(!weiter())return;
    }
    klang(n+2);lande(ziel);
  };
  await Promise.all(e.stellen.map((s,n)=>warte(n*210).then(()=>weiter()&&flieg(s,n))));
  if(!weiter())return;
  for(const z of document.querySelectorAll('#bogen [data-ziel]'))if(z.style.visibility==='hidden'){lande(z);await warte(120);if(!weiter())return}
  await zaehle(weiter);if(!weiter())return;
  notizen();$('frei').disabled=false;
}
function lande(z){if(z.style.visibility!=='hidden')return;z.style.visibility='';if(!ruhig)z.animate([{transform:'rotateX(-90deg)',opacity:0},{transform:'rotateX(18deg)',opacity:1,offset:.7},{transform:'none'}],{duration:480,easing:'ease-out'})}

let stand;
function baue(e){
  stand={kunde:e.kontakt.kunde,fragen:e.fragen,hinweise:e.warnungen};
  $('wartet').hidden=true;$('bogen').hidden=false;$('bogen').classList.remove('ok');$('stand').textContent='Entwurf';$('frei').hidden=false;$('frei').disabled=true;$('druck').hidden=true;$('fragen').hidden=$('hinweise').hidden=true;
  $('kontakt').replaceChildren(...[['kunde','Kunde'],['telefon','Telefon'],['adresse','Adresse'],['termin','Wunschtermin']].flatMap(([k,n])=>{const w=e.kontakt[k],d=neu('dd',w||'fehlt in der E-Mail',w?'':'fehlt');d.dataset.ziel=k;d.style.visibility='hidden';return [neu('dt',n),d]}));
  $('posten').replaceChildren(...e.rechnung.zeilen.map(z=>{
    const r=neu('div',null,'zeile'),a=D.artikel[z.artikel];r.dataset.ziel=r.dataset.artikel=z.artikel;r.style.visibility='hidden';
    const feld=(wert,name,einheit,schritt,kl)=>{const l=neu('label',null,kl),f=neu('input');f.type='number';f.min=0;f.max=99999;f.step=schritt;f.value=wert;f.setAttribute('aria-label',`${name}, ${a.name}`);f.oninput=()=>{offen();rechne();notizen()};l.append(f,einheit);return l};
    r.append(neu('span',a.name),feld(z.menge,'Menge',a.einheit,'any','menge'),feld((preise[z.artikel]/100).toFixed(2),'Einzelpreis','€','0.01','preis'),neu('b'));return r}));
  rechne();$('netto').textContent=$('ust').textContent=$('brutto').textContent=geld(0);
}
const wert=f=>{const x=parseFloat(f.value);return Number.isFinite(x)&&x>0?Math.min(x,99999):0};
let summe={netto:0,ust:0,brutto:0};
function rechne(){
  let netto=0;for(const r of $('posten').children){const [m,p]=r.querySelectorAll('input'),s=Math.round(wert(m)*Math.round(wert(p)*100));netto+=s;r.querySelector('b').textContent=geld(s);m.classList.toggle('null',!wert(m))}
  const ust=Math.round(netto*D.ust_prozent/100);summe={netto,ust,brutto:netto+ust};schreib(1);
}
function schreib(q){for(const k in summe)$(k).textContent=geld(Math.round(summe[k]*q))}
async function zaehle(weiter){if(ruhig)return schreib(1);const s=performance.now();for(let i=0;;){const q=Math.min(1,(performance.now()-s)/900),v=1-(1-q)**3;schreib(v);if(v*8>i)klang(i++,.03);if(q===1||!weiter())return;await new Promise(requestAnimationFrame)}}
function notizen(){
  const da=new Set([...$('posten').children].filter(r=>wert(r.querySelector('input'))).map(r=>r.dataset.artikel)),offeneFragen=stand.fragen.filter(f=>!da.has(f.artikel)).map(f=>f.text);
  for(const [k,x] of [['fragen',offeneFragen],['hinweise',stand.hinweise]]){const vorher=$(k).hidden;$(k).hidden=!x.length;$(k).querySelector('ul').replaceChildren(...x.map(t=>neu('li',t)));if(vorher&&x.length&&!ruhig)$(k).animate([{transform:'translateX(50px) rotate(2deg)',opacity:0},{transform:'none',opacity:1}],{duration:420,easing:'cubic-bezier(.2,.9,.2,1)'})}
  $('antwortkasten').hidden=false;
  $('antwort').textContent=`Guten Tag${stand.kunde?' '+stand.kunde:''},\n\nvielen Dank für Ihre Anfrage.`+(offeneFragen.length?' Damit wir Ihnen ein genaues Angebot machen können, fehlt uns noch etwas:\n\n'+offeneFragen.map(x=>'- '+x).join('\n'):' Im Anhang finden Sie unser Angebot.')+'\n\nMit freundlichen Grüßen\nElektro Muster';
}
function offen(){$('bogen').classList.remove('ok');$('stand').textContent='Entwurf';$('frei').hidden=false;$('druck').hidden=true;$('melde').textContent=''}

/* Kachelwelle bei der Freigabe */
function kachel(px){const c=document.createElement('canvas');c.width=c.height=px;const g=c.getContext('2d');g.scale(px,px);
  const kreis=(x,y,r,f)=>{g.fillStyle=f;g.beginPath();g.arc(x,y,r,0,7);g.fill()},blatt=(w,d,l,b,f)=>{g.save();g.translate(1,1);g.rotate(w*Math.PI/180);g.fillStyle=f;g.beginPath();g.moveTo(d-l,0);g.quadraticCurveTo(d,-b*2,d+l,0);g.quadraticCurveTo(d,b*2,d-l,0);g.fill();g.restore()};
  g.fillStyle='#fff';g.fillRect(0,0,1,1);kreis(1,1,.95,'#1E3FA4');kreis(1,1,.85,'#fff');for(const w of [180,225,270]){blatt(w,.52,.31,.125,'#1E3FA4');blatt(w,.52,.2,.055,'#fff')}for(const w of [202.5,247.5])blatt(w,.6,.2,.075,'#C6402F');
  kreis(1,1,.2,'#17A398');kreis(1,1,.1,'#fff');kreis(0,0,.42,'#17A398');kreis(0,0,.32,'#fff');kreis(0,0,.22,'#C6402F');kreis(0,0,.09,'#fff');return c}
function welle(x,y,mitte){return new Promise(fertig=>{
  if(ruhig){mitte();return fertig()}
  const c=$('welle'),g=c.getContext('2d'),d=Math.min(devicePixelRatio||1,2),W=innerWidth,H=innerHeight,s=Math.max(62,W/16),b=kachel(Math.round(s*d));c.width=W*d;c.height=H*d;c.style.display='block';
  const n=Math.ceil(W/s),m=Math.ceil(H/s),weit=Math.hypot(Math.max(x,W-x),Math.max(y,H-y)),start=performance.now(),T=.75;let gewechselt=false,ton=0;
  const bild=j=>{const t=j-start;g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,W,H);
    for(let q=0;q<m;q++)for(let p=0;p<n;p++){const cx=(p+.5)*s,cy=(q+.5)*s,v=Math.hypot(cx-x,cy-y)*T,rein=Math.min(1,Math.max(0,(t-v)/320)),raus=Math.min(1,Math.max(0,(t-v-weit*T-560)/320)),z=rein*(1-raus);if(z<=0)continue;
      const k=p%2?(q%2?2:1):(q%2?3:0);g.save();g.translate(cx,cy);g.rotate(k*Math.PI/2+(1-rein)*2.4-raus*2.4);g.scale(z,z);g.drawImage(b,-s/2,-s/2,s+.7,s+.7);g.restore()}
    if(t/90>ton&&ton<9)klang(ton++,.05);
    if(!gewechselt&&t>weit*T+330){gewechselt=true;mitte()}
    if(t<weit*T*2+900)requestAnimationFrame(bild);else{c.style.display='none';fertig()}};
  requestAnimationFrame(bild)})}
$('frei').onclick=async()=>{
  const leer=[...$('posten').querySelectorAll('.menge input')].find(f=>!wert(f));
  if(leer){$('melde').textContent='Hier fehlt noch eine Menge. Trag sie ein, zum Beispiel 9.';leer.focus();if(!ruhig)leer.animate([0,-9,9,-6,6,0].map(x=>({transform:`translateX(${x}px)`})),{duration:380});return}
  $('melde').textContent='';$('frei').disabled=true;const r=$('frei').getBoundingClientRect(),ich=lauf;
  await welle(r.left+r.width/2,r.top+r.height/2,()=>{if(ich!==lauf)return;$('bogen').classList.add('ok');$('stand').textContent='Freigegeben';$('frei').hidden=true;$('druck').hidden=false;$('bogen').scrollIntoView({block:'center',behavior:'auto'})});
  $('frei').disabled=false;
};
$('druck').onclick=()=>print();
$('los').onclick=zeig;
$('weiter').onclick=()=>{waehle((nr+1)%D.beispiele.length);$('stapel').children[nr].scrollIntoView({block:'nearest',inline:'center'});$('buehne').scrollIntoView({behavior:ruhig?'auto':'smooth'})};
waehle(0);
})();
