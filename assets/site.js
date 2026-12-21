(()=>{'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],root=document.documentElement;
const ruhig=matchMedia('(prefers-reduced-motion: reduce)').matches;
const klemm=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),teil=(p,a,b)=>klemm((p-a)/(b-a)),weich=x=>1-Math.pow(1-x,3);

/* Eine Kachel ist ein Viertel-Medaillon. Vier davon, richtig gedreht, ergeben eine Blüte. */
function kachel(px,f){
  const c=document.createElement('canvas');c.width=c.height=px;const g=c.getContext('2d');g.scale(px,px);
  const kreis=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
  const blatt=(w,d,l,b,col)=>{g.save();g.translate(1,1);g.rotate(w*Math.PI/180);g.fillStyle=col;g.beginPath();g.moveTo(d-l,0);g.quadraticCurveTo(d,-b*2,d+l,0);g.quadraticCurveTo(d,b*2,d-l,0);g.fill();g.restore()};
  g.fillStyle=f.g;g.fillRect(0,0,1,1);
  kreis(1,1,.95,f.a);kreis(1,1,.85,f.g);
  for(const w of [180,225,270]){blatt(w,.52,.31,.125,f.a);blatt(w,.52,.2,.055,f.g)}
  for(const w of [202.5,247.5])blatt(w,.6,.2,.075,f.r);
  kreis(1,1,.2,f.t);kreis(1,1,.1,f.g);
  kreis(0,0,.42,f.t);kreis(0,0,.32,f.g);kreis(0,0,.22,f.r);kreis(0,0,.09,f.g);
  const l=g.createLinearGradient(0,0,1,1);l.addColorStop(0,'rgba(255,255,255,.22)');l.addColorStop(.5,'rgba(255,255,255,0)');l.addColorStop(1,'rgba(10,20,60,.1)');g.fillStyle=l;g.fillRect(0,0,1,1);
  g.strokeStyle=f.f;g.lineWidth=.022;g.strokeRect(0,0,1,1);
  return c;
}
const TAG={g:'#ffffff',a:'#1E3FA4',t:'#17A398',r:'#C6402F',f:'#cdd3dc'},MOND={g:'#1E3FA4',a:'#ffffff',t:'#17A398',r:'#E8A33D',f:'#16317f'};
const NACHT={g:'#16204a',a:'#5f7fe0',t:'#17A398',r:'#C6402F',f:'#0b1230'},NMOND={g:'#F3D58A',a:'#101a3a',t:'#17A398',r:'#C6402F',f:'#c9a654'};
root.style.setProperty('--kachel',`url(${kachel(208,TAG).toDataURL()})`);

/* Klang: Hicaz, eine Tonleiter der türkischen Musik. Aus, bis jemand den Ton einschaltet. */
let ton=null,letzter=0;const HICAZ=[0,1,4,5,7,8,10,12,13,16,17,19];
function klang(x,laut=.09){
  if(!ton||ton.state!=='running'||ton.currentTime-letzter<.045)return;const t=letzter=ton.currentTime;
  const f=293.66*Math.pow(2,HICAZ[Math.floor(klemm(x,0,.999)*HICAZ.length)]/12);
  [[1,1],[2.76,.35],[5.4,.12]].forEach(([m,v])=>{const o=ton.createOscillator(),a=ton.createGain();o.frequency.value=f*m;a.gain.setValueAtTime(laut*v,t);a.gain.exponentialRampToValueAtTime(.0001,t+.9/m);o.connect(a).connect(ton.destination);o.start(t);o.stop(t+1)});
}
const tonKnopf=$('#ton');
tonKnopf.addEventListener('click',async()=>{
  const an=tonKnopf.getAttribute('aria-pressed')!=='true';tonKnopf.setAttribute('aria-pressed',an);
  if(an){ton=ton||new AudioContext();await ton.resume();[0,.25,.5,.75].forEach((x,i)=>setTimeout(()=>klang(x),i*110))}else ton?.suspend();
});

class Wand{
  constructor(c,haupt){
    this.c=c;this.g=c.getContext('2d');this.haupt=haupt;this.start=performance.now();this.sicht=true;this.l=[];
    new ResizeObserver(()=>this.mass()).observe(c);
    new IntersectionObserver(e=>{
      this.sicht=e[0].isIntersecting;
      if(this.sicht){if(!haupt&&!this.da){this.da=true;this.start=performance.now()}this.los()}
    }).observe(c);
    const ort=e=>{const r=c.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
    const flaeche=c.parentElement;
    flaeche.addEventListener('pointermove',e=>{const [x,y]=ort(e);this.licht=[x,y];this.stoer(x,y,this.s*1.15)},{passive:true});
    flaeche.addEventListener('pointerdown',e=>{if(!e.target.closest('a,button'))this.welle(...ort(e))});
  }
  mass(){
    const w=this.c.clientWidth,h=this.c.clientHeight;
    if(!w||(w===this.w&&h===this.h))return;
    this.w=w;this.h=h;
    const d=this.d=Math.min(devicePixelRatio||1,2);this.c.width=w*d;this.c.height=h*d;
    const schmal=w<=760,s=this.s=Math.round(schmal?w/6:Math.max(62,w/19)),txt=$('.held-text'),H=this.haupt;
    const abX=H&&!schmal?w*.47:-1e4,abY=H&&schmal?txt.offsetTop+txt.offsetHeight+18:-1e4;
    const n=Math.ceil(w/s),m=Math.ceil(h/s)+1;
    const mx=H?(schmal?w*.5:w*.755):w*.82,my=H?(schmal?(abY+h)/2:h*.52):h*.55,mr=H?(schmal?w*.42:Math.min(w*.21,h*.4)):h*.42;
    this.l=[];
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){
      const x=w-(i+.5)*s,y=h-(j+.5)*s,frei=x-s/2<abX-s*.3||y-s/2<abY;
      const mond=Math.hypot(x-mx,y-my)<mr&&Math.hypot(x-mx-mr*.42,y-my+mr*.3)>mr*.8;
      const k=i%2?(j%2?0:3):(j%2?1:2);
      this.l.push({x,y,b:k*Math.PI/2,w:ruhig?0:(1+Math.floor(Math.random()*3))*Math.PI/2*(Math.random()<.5?-1:1),z:0,
        ab:ruhig?0:500+Math.hypot(x-mx,y-my)*1.5+Math.random()*350,mond,frei,fall:300+Math.random()*380-(y/h)*250,fw:(Math.random()-.5)*5});
    }
    this.farben();
  }
  farben(){
    if(!this.s)return;
    const n=root.classList.contains('nacht'),p=Math.round(this.s*this.d);
    this.n=this.eigen||kachel(p,n?NACHT:TAG);this.m=kachel(p,n?NMOND:MOND);
    this.mal(performance.now());
  }
  stoer(x,y,r){
    if(ruhig)return;const t=performance.now()-this.start;
    for(const k of this.l){if(k.frei||t<k.ab||k.z||Math.abs(k.w)>.05)continue;
      if(Math.hypot(k.x-x,k.y-y)<r){klang(k.x/this.w);k.z=(Math.random()<.5?-1:1)*Math.PI/2;k.ab2=t+650+Math.random()*500}}
    this.los();
  }
  welle(x,y){
    if(ruhig)return;const t=performance.now()-this.start;
    for(const k of this.l){if(k.frei)continue;k.an=t+Math.hypot(k.x-x,k.y-y)*.9;k.ab2=k.an+420}
    this.los();
  }
  los(){if(!this.r&&this.sicht&&!document.hidden)this.r=requestAnimationFrame(t=>{this.r=0;this.mal(t)})}
  mal(jetzt){
    if(!this.n)return;
    const t=jetzt-this.start,{g,s,d}=this,oben=[];let wach=false;
    g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,this.w,this.h);
    const setz=(k,x,y,w,gr)=>{g.save();g.translate(x,y);g.rotate(k.b+w);g.scale(gr,gr);g.drawImage(k.mond?this.m:this.n,-s/2,-s/2,s+.6,s+.6);g.restore()};
    for(const k of this.l){
      if(k.frei){
        if(ruhig)continue;
        const f=t-k.fall;
        if(f<0){setz(k,k.x,k.y,k.w,1);wach=true}
        else{const y=k.y+f*f*.0021;if(y<this.h+s){oben.push([k,k.x,y,k.w+f*.001*k.fw,1]);wach=true}}
        continue;
      }
      if(k.an&&t>k.an){k.an=0;k.z=Math.PI;klang(k.x/this.w,.05)}
      let ziel=t>k.ab?0:k.w;
      if(k.z){if(t>k.ab2)k.z=0;else ziel=k.z}
      const v=ziel-k.w;
      if(Math.abs(v)>.002){k.w+=v*.13;wach=true}else k.w=ziel;
      if(t<k.ab||k.z||k.an)wach=true;
      const schief=Math.abs(Math.sin(k.w*2));
      if(schief>.03)oben.push([k,k.x,k.y,k.w,1+schief*.13]);else setz(k,k.x,k.y,k.w,1);
    }
    g.shadowColor='rgba(10,18,50,.35)';g.shadowBlur=14*d;g.shadowOffsetY=6*d;
    for(const o of oben)setz(...o);
    g.shadowColor='transparent';
    if(this.licht&&!ruhig){const [x,y]=this.licht,v=g.createRadialGradient(x,y,0,x,y,s*3.2);v.addColorStop(0,'rgba(255,255,255,.42)');v.addColorStop(1,'rgba(255,255,255,0)');g.globalCompositeOperation='source-atop';g.fillStyle=v;g.fillRect(0,0,this.w,this.h);g.globalCompositeOperation='source-over'}
    if(wach)this.los();
  }
}
const waende=[new Wand($('#wand'),true),new Wand($('#wand2'),false)];
document.addEventListener('visibilitychange',()=>waende.forEach(w=>w.los()));

/* Beispiel: markierte Angaben fliegen aus der E-Mail ins Angebot */
const str=$('.strecke'),bue=$('.buehne'),mail=$('.mail'),bl=$('.blatt'),frei=$('#frei'),status=$('.warten');
const marken=$$('mark').sort((a,b)=>a.dataset.i-b.dataset.i),felder=$$('dd[data-i]');
const boten=marken.map(m=>{const b=document.createElement('span');b.className='bote';b.setAttribute('aria-hidden','true');b.textContent=m.textContent;bue.append(b);return b});
const lauf=$$('.lauf'),quer=$('.quer'),schiene=$('.schiene');let querWeg=0;
function masse(){
  const hoch=!ruhig&&innerHeight>=560,breit=hoch&&innerWidth>760;
  str.classList.toggle('fahrt',hoch);
  /* Passt das Beispiel nicht auf den Bildschirm, bleibt es ein normaler Abschnitt */
  if(hoch&&$('.buehne h2').offsetTop<62)str.classList.remove('fahrt');
  quer.classList.toggle('fahrt',breit);schiene.style.transform='';
  querWeg=breit?Math.max(0,schiene.offsetWidth-root.clientWidth):0;
  quer.style.height=breit?innerHeight+querWeg+'px':'';
  roll();
}
const fort=e=>{const r=e.getBoundingClientRect();return klemm(-r.top/Math.max(1,r.height-innerHeight))};
function roll(){
  if(ruhig)return;
  const r0=str.getBoundingClientRect();
  if(!str.classList.contains('fahrt')){
    mail.style.transform=bl.style.transform='';felder.forEach(f=>f.style.opacity=1);boten.forEach(b=>b.style.visibility='hidden');frei.style.visibility=status.style.visibility='visible';
  }else if(r0.top<innerHeight&&r0.bottom>0){
    const p=fort(str),vor=klemm(1-r0.top/innerHeight),ein=weich(teil(vor,.35,1)),ein2=weich(teil(p,.02,.2));
    mail.style.transform=`translateX(${(ein-1)*70}vw) rotate(${(ein-1)*14}deg)`;
    bl.style.transform=`translateX(${(1-ein2)*70}vw) rotate(${(1-ein2)*14}deg)`;
    const o=bue.getBoundingClientRect();
    marken.forEach((m,i)=>{
      const q=teil(p,.24+i*.12,.42+i*.12),b=boten[i],f=felder[i];
      m.classList.toggle('an',q>0);f.style.opacity=q>=1?1:0;
      if(q>0&&q<1){
        const a=m.getBoundingClientRect(),z=f.getBoundingClientRect(),k=q*q*(3-2*q),bogen=Math.sin(q*Math.PI);
        const x=a.left+(z.right-b.offsetWidth-a.left)*k-o.left,y=a.top+(z.top-a.top)*k-o.top-bogen*innerHeight*.13;
        b.style.visibility='visible';b.style.transform=`translate(${x}px,${y}px) rotate(${bogen*-7}deg) scale(${1+bogen*klemm(innerWidth*.8/b.offsetWidth-1,-.2,.35)})`;
      }else b.style.visibility='hidden';
    });
    frei.style.visibility=status.style.visibility=p>.8?'visible':'hidden';
  }
  lauf.forEach((l,i)=>{
    const r=l.parentElement.getBoundingClientRect(),p=klemm((innerHeight-r.top)/(innerHeight+r.height)),weg=Math.max(0,l.scrollWidth-innerWidth*.9);
    l.style.transform=`translateX(${-(i?1-p:p)*weg}px)`;
  });
  if(querWeg)schiene.style.transform=`translateX(${-fort(quer)*querWeg}px)`;
}
let tick=0;
addEventListener('scroll',()=>{if(!tick)tick=requestAnimationFrame(()=>{tick=0;roll()})},{passive:true});
addEventListener('resize',masse);document.fonts.ready.then(masse);masse();
frei.addEventListener('click',()=>{bl.classList.add('ok');status.textContent=status.dataset.fertig;frei.remove()});

/* Versteckt: der Mond schaltet die Nacht an */
const mond=$('#mond');
mond.addEventListener('click',()=>{
  const um=()=>{mond.setAttribute('aria-pressed',root.classList.toggle('nacht'));waende.forEach(w=>w.farben())};
  if(!document.startViewTransition||ruhig)return um();
  const r=mond.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
  root.classList.add('mondwechsel');const wechsel=document.startViewTransition(um);wechsel.finished.finally(()=>root.classList.remove('mondwechsel'));
  wechsel.ready.then(()=>root.animate(
    {clipPath:[`circle(0 at ${x}px ${y}px)`,`circle(${Math.hypot(innerWidth,innerHeight)}px at ${x}px ${y}px)`]},
    {duration:850,easing:'cubic-bezier(.6,0,.2,1)',pseudoElement:'::view-transition-new(root)'})).catch(()=>{});
});

/* Versteckt: „çay“, „tee“ oder „tea“ tippen */
const tee=$('#tee'),fakten=JSON.parse($('#fakten').textContent);let n=Math.floor(Math.random()*fakten.length),wort='';
const auf=()=>{if(tee.open)return;$('#fakt').textContent=fakten[n++%fakten.length];tee.showModal()};
$('#tee-auf').addEventListener('click',auf);$('.taste',tee).addEventListener('click',()=>tee.close());
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.key.length!==1)return;
  wort=(wort+e.key.toLowerCase()).slice(-3);
  if(['çay','cay','tee','tea'].includes(wort)){wort='';auf()}
});
/* Zeitrechner: eine Kachel je Stunde im Jahr */
{
  const c=$('#stunden'),g=c.getContext('2d'),a=$('#r1'),b=$('#r2'),MAX=1150;let platz=330,ist=0,soll=0,lauft=0,bild,s,n,da=false;
  const zahl=x=>x.toLocaleString(root.lang);
  const masse2=()=>{const w=c.clientWidth,h=c.clientHeight,d=Math.min(devicePixelRatio||1,2);if(!w)return;c.width=w*d;c.height=h*d;g.setTransform(d,0,0,d,0,0);bild=kachel(Math.round(Math.sqrt(w*h/330)*d),TAG);groesse();mal()};
  const groesse=()=>{const w=c.clientWidth,h=c.clientHeight;s=Math.sqrt(w*h/platz);while(Math.floor(w/s)*Math.floor(h/s)<platz)s-=.1;n=Math.floor(w/s)};
  const mal=()=>{g.clearRect(0,0,c.clientWidth,c.clientHeight);const m=Math.ceil(ist);
    for(let i=0;i<m;i++){const x=i%n,y=Math.floor(i/n),k=x%2?(y%2?2:1):(y%2?3:0),z=ist!==soll&&i>ist-14?klemm((ist-i)/14,.15,1):1;g.save();g.translate((x+.5)*s,(y+.5)*s);g.rotate(k*Math.PI/2+(1-z)*2);g.scale(z,z);g.drawImage(bild,-s/2,-s/2,s+.4,s+.4);g.restore()}
    $('#std').textContent=zahl(Math.round(ist))};
  const schritt=()=>{lauft=0;const v=soll-ist,z=Math.max(330,soll)-platz;platz+=Math.abs(z)<1||ruhig?z:z*.12;groesse();if(Math.abs(v)<.5||ruhig)ist=soll;else ist+=v*.09;mal();if(ist!==soll||platz!==Math.max(330,soll)){klang((ist/MAX)%1,.03);lauft=requestAnimationFrame(schritt)}};
  const rechne=()=>{$('#r1o').textContent=a.value;$('#r2o').textContent=b.value;soll=Math.round(a.value*b.value*46/60);$('#tage').textContent=zahl(Math.round(soll/8));if(da&&!lauft)lauft=requestAnimationFrame(schritt)};
  a.addEventListener('input',rechne);b.addEventListener('input',rechne);new ResizeObserver(masse2).observe(c);
  new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){da=true;o.disconnect();rechne()}},{threshold:.25}).observe(c);
}

/* Atelier: ein Strich wird an der Diagonale gespiegelt, vier Drehungen machen daraus ein Muster */
{
  const m=$('#malen'),g=m.getContext('2d'),w=$('#wand3'),h=w.getContext('2d'),N=640;let farbe='#1E3FA4',vor=null,plan=0;
  const satz=(px)=>{const c=document.createElement('canvas');c.width=c.height=px*2;const k=c.getContext('2d');for(let i=0;i<4;i++){k.save();k.translate(px,px);k.rotate(i*Math.PI/2);k.drawImage(m,-px,-px,px+.5,px+.5);k.restore()}return c};
  const wand=(k,W,H,px)=>{k.fillStyle=k.createPattern(satz(px),'repeat');k.fillRect(0,0,W,H)};
  const zeig=()=>{plan=0;const d=Math.min(devicePixelRatio||1,2);w.width=w.clientWidth*d;w.height=w.clientHeight*d;if(w.width)wand(h,w.width,w.height,Math.round((innerWidth>760?92:62)*d))};
  const bald=()=>{plan=plan||requestAnimationFrame(zeig)};
  const strich=(x,y,u,v,b=30,f=farbe)=>{g.strokeStyle=f;g.lineWidth=b;g.lineCap='round';for(const q of [[x,y,u,v],[y,x,v,u]]){g.beginPath();g.moveTo(q[0],q[1]);g.lineTo(q[2],q[3]);g.stroke()}bald()};
  const leer=()=>{g.fillStyle='#fff';g.fillRect(0,0,N,N);g.strokeStyle='#cdd3dc';g.lineWidth=6;g.strokeRect(0,0,N,N);bald()};
  const anfang=()=>{g.drawImage(kachel(N,TAG),0,0);bald()};
  const F=['#1E3FA4','#17A398','#C6402F','#E8A33D','#101a3a'];
  const zufall=()=>{const z=(a,b)=>a+Math.random()*(b-a),wahl=()=>F[Math.floor(Math.random()*F.length)],grund=Math.random()<.4?wahl():'#ffffff';g.fillStyle=grund;g.fillRect(0,0,N,N);
    const andere=()=>{let f;do f=Math.random()<.2?'#ffffff':wahl();while(f===grund);return f};
    for(const [ex,ey] of [[N,N],[0,0]]){let r=z(.35,ex?.95:.5)*N;while(r>40){g.fillStyle=Math.random()<.4?grund:andere();g.beginPath();g.arc(ex,ey,r,0,7);g.fill();r-=z(30,130)}}
    for(let i=0;i<3+Math.random()*4;i++){let x=z(0,N),y=z(0,N),a=z(0,7);const f=andere(),b=z(12,46),k=z(-.5,.5);for(let j=0;j<z(5,14);j++){const u=x+Math.cos(a)*40,v=y+Math.sin(a)*40;strich(x,y,u,v,b,f);x=u;y=v;a+=k}}
    [0,.3,.6].forEach((x,i)=>setTimeout(()=>klang(x+Math.random()*.3),i*90));uebernimm()};
  const uebernimm=()=>{for(const q of waende){const c=document.createElement('canvas');c.width=c.height=256;c.getContext('2d').drawImage(m,0,0,256,256);q.eigen=c;if(q.haupt)continue;q.farben()}waende[0].farben()};
  const ort=e=>{const r=m.getBoundingClientRect();return [(e.clientX-r.left)/r.width*N,(e.clientY-r.top)/r.height*N]};
  m.addEventListener('pointerdown',e=>{m.setPointerCapture(e.pointerId);vor=ort(e);strich(...vor,...vor)});
  m.addEventListener('pointermove',e=>{if(!vor)return;for(const q of (e.getCoalescedEvents?.()||[e])){const p=ort(q);strich(...vor,...p);vor=p}klang(vor[0]/N,.05)});
  const ende=()=>{if(vor){vor=null;uebernimm()}};m.addEventListener('pointerup',ende);m.addEventListener('pointercancel',ende);
  $$('.farben button').forEach(b=>b.addEventListener('click',()=>{farbe=b.dataset.f;$$('.farben button').forEach(x=>x.setAttribute('aria-pressed',x===b))}));
  $('#leeren').addEventListener('click',leer);$('#zufall').addEventListener('click',zufall);
  $('#speichern').addEventListener('click',()=>{const c=document.createElement('canvas'),hoch=innerWidth<=760;c.width=hoch?1440:2560;c.height=hoch?3120:1440;wand(c.getContext('2d'),c.width,c.height,hoch?180:160);c.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='ay-tea-kachel.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)})});
  new ResizeObserver(bald).observe(w);anfang();
}

console.log('%cAY-TEA','font:900 40px Archivo,sans-serif;color:#1E3FA4','\nAy = Mond. Tippe „çay“ auf der Seite.');
})();
