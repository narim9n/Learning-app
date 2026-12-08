// Mondmission mit der Saturn V – echte Zeiten von Apollo 11 (Start 16.07.1969, 13:32 UTC, LC-39A).
// Die Missionszeit (T+) läuft nur, während du lernst. Der Stand wird gespeichert, du kannst jederzeit pausieren.
(function(){
const $=i=>document.getElementById(i),tr=window.tr||((de)=>de);
// Ereignisse in Sekunden nach dem Start (Ground Elapsed Time laut NASA-Missionsbericht)
const PH=[
  {n:tr("Start & Aufstieg","Launch & ascent"),e:tr("Erdumlaufbahn erreicht","Earth orbit reached"),t:709},              // T+ 0:11:49
  {n:tr("Erdumlaufbahn","Earth orbit"),e:tr("TLI-Zündung: Kurs auf den Mond","TLI burn: heading for the Moon"),t:9856},        // T+ 2:44:16
  {n:tr("Andockmanöver","Docking"),e:tr("Columbia dockt an Eagle an","Columbia docks with Eagle"),t:12243},          // T+ 3:24:03
  {n:tr("Flug zum Mond","Coast to the Moon"),e:tr("Einschwenken in die Mondumlaufbahn","Lunar orbit insertion"),t:272990}, // T+ 75:49:50
  {n:tr("Mondumlaufbahn & Landung","Lunar orbit & landing"),e:tr("Eagle landet im Meer der Ruhe","Eagle lands in the Sea of Tranquility"),t:369940} // T+ 102:45:40
];
const TOTAL=PH[PH.length-1].t,KEY="lf_moon";
// Zwischenereignisse für die Anzeige (Stufentrennungen)
const EV=[[161,tr("S-IC-Trennung (1. Stufe)","S-IC separation (1st stage)")],[548,tr("S-II-Trennung (2. Stufe)","S-II separation (2nd stage)")],[709,tr("Erdumlaufbahn","Earth orbit")],[9856,tr("TLI-Zündung","TLI ignition")],[10203,tr("TLI-Brennschluss","TLI cutoff")],[12243,tr("Andocken an Eagle","Docking with Eagle")],[272990,tr("Mondumlaufbahn","Lunar orbit")],[369190,tr("Landeanflug beginnt","Powered descent begins")],[369940,tr("Landung","Landing")]];
let M={get:0,run:null,seen:0,done:false};
try{Object.assign(M,JSON.parse(localStorage.getItem(KEY)||"{}"))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(M))}catch(e){}};
const now=()=>Math.min(TOTAL,M.get+(M.run?(Date.now()-M.run)/1000:0));
const phaseOf=g=>{for(let i=0;i<PH.length;i++)if(g<PH[i].t)return i;return PH.length-1};
const clk=s=>{s=Math.max(0,Math.floor(s));return Math.floor(s/3600)+":"+String(Math.floor(s%3600/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0")};
const dur=s=>{s=Math.round(s);const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h?h+tr(" Std. "," h ")+String(m).padStart(2,"0")+tr(" Min."," min"):m+tr(" Min. "," min ")+String(s%60).padStart(2,"0")+" s"};

// ---------- Saturn V, Seitenansicht in Metern (y = Höhe über dem Boden, Nase oben) ----------
// Maße: 110,6 m hoch, 10,1 m Durchmesser; S-IC 42,1 m · S-II 24,9 m · S-IVB 17,8 m (6,6 m Ø) · Instrumentenring · Mondfähren-Adapter · Apollo-Raumschiff · Rettungsturm
function drawSaturn(g,stage){
  stage=stage||0;const W="#f4f5f2",K="#16181c";
  const seg=(y0,y1,r0,r1,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(-r0,y0);g.lineTo(-r1,y1);g.lineTo(r1,y1);g.lineTo(r0,y0);g.closePath();g.fill()};
  let b=0;
  if(stage<1){
    // F-1-Triebwerke (3 sichtbar) und Flossen
    g.fillStyle="#3a3d44";[-3,0,3].forEach(x=>{g.beginPath();g.moveTo(x-.9,0);g.lineTo(x-1.85,-5.8);g.lineTo(x+1.85,-5.8);g.lineTo(x+.9,0);g.fill()});
    g.fillStyle=K;[-1,1].forEach(m=>{g.beginPath();g.moveTo(m*5,9);g.lineTo(m*8.6,1.2);g.lineTo(m*8.6,0);g.lineTo(m*5,0);g.fill()});
    seg(0,42.1,5.05,5.05,W);
    g.fillStyle=K;g.fillRect(-5.05,0,5.05,17);g.fillRect(0,17,5.05,8.5);g.fillRect(-5.05,38.6,10.1,3.5);
    g.save();g.fillStyle="#1d2a55";g.font="bold 3.4px system-ui,sans-serif";g.textAlign="center";g.scale(1,-1);["U","S","A"].forEach((c,i)=>g.fillText(c,2.6,-(34-i*4)));g.restore();
    b=42.1}
  if(stage<2){
    if(b===0){g.fillStyle="#3a3d44";[-2,2].forEach(x=>{g.beginPath();g.moveTo(x-.6,0);g.lineTo(x-1,-3.3);g.lineTo(x+1,-3.3);g.lineTo(x+.6,0);g.fill()})}
    seg(b,b+24.9,5.05,5.05,W);g.fillStyle=K;g.fillRect(-5.05,b+21.5,10.1,1.2);b+=24.9}
  if(stage<3){
    if(b===0){g.fillStyle="#3a3d44";g.beginPath();g.moveTo(-.7,0);g.lineTo(-1.2,-2.8);g.lineTo(1.2,-2.8);g.lineTo(.7,0);g.fill()}
    const r=b?5.05:3.3;seg(b,b+5.6,r,3.3,W);g.fillStyle=K;g.fillRect(-3.3,b+5.6,3.3,4.4);seg(b+5.6,b+17.8,3.3,3.3,W);g.fillStyle=K;g.fillRect(-3.3,b+5.6,3.3,4.4);
    seg(b+17.8,b+18.7,3.3,3.3,"#cfd3d8");b+=18.7;
    seg(b,b+8.5,3.3,1.95,"#e9ebee");b+=8.5}
  // Apollo-Raumschiff: Servicemodul, Kommandokapsel (mit Schutzhülle), Rettungsturm (beim Start)
  if(stage>=3){g.fillStyle="#3a3d44";g.beginPath();g.moveTo(-.9,b);g.lineTo(-1.4,b-2.5);g.lineTo(1.4,b-2.5);g.lineTo(.9,b);g.fill()}
  seg(b,b+3.7,1.95,1.95,"#b9bec7");g.fillStyle="#8d939d";g.fillRect(-1.95,b+2.6,3.9,.35);b+=3.7;
  seg(b,b+3.3,1.95,.42,stage<2?W:"#c6cbd2");b+=3.3;
  if(stage<2){g.strokeStyle="#b8322d";g.lineWidth=.22;g.beginPath();g.moveTo(-.9,b-.6);g.lineTo(-.3,b+3.8);g.moveTo(.9,b-.6);g.lineTo(.3,b+3.8);g.moveTo(-.75,b+.6);g.lineTo(.6,b+1.8);g.moveTo(.75,b+.6);g.lineTo(-.6,b+1.8);g.stroke();
    seg(b+3.8,b+8.6,.38,.38,"#e8e8e8");seg(b+8.6,b+9.4,.38,0,"#b8322d")}
}

// ---------- Startszene: Saturn V hebt von LC-39A ab ----------
function launchScene(){return new Promise(res=>{
  const sc=$("sc"),g=sc.getContext("2d"),dpr=window.devicePixelRatio||1,W=sc.width/dpr,H=sc.height/dpr,t0=performance.now();let done=false;
  const fin=()=>{if(done)return;done=true;sc.style.opacity=0;setTimeout(()=>sc.style.display="none",600);res()};
  sc.style.display="block";sc.style.opacity=1;sc.onclick=fin;
  const smoke=[];for(let i=0;i<46;i++)smoke.push([(Math.random()-.5)*2,Math.random(),.6+Math.random()*.8]);
  (function loop(now){if(done)return;const t=(now-t0)/1000,s=H*.68/110.6,lift=Math.max(0,t-1.6),h=1.6*Math.pow(lift,2.5);
    // Kamera folgt der Rakete nach oben
    const camY=Math.max(0,h-12),gy=H*.9+camY*s,sky=g.createLinearGradient(0,0,0,H),dk=Math.min(1,camY/260);
    g.setTransform(dpr,0,0,dpr,0,0);sky.addColorStop(0,dk>.5?"#05081a":"#1b3570");sky.addColorStop(1,dk>.5?"#203a78":"#e9b38a");g.fillStyle=sky;g.fillRect(0,0,W,H);
    g.fillStyle="#4b5a4a";g.fillRect(0,gy,W,H);g.fillStyle="#7e8487";g.fillRect(W*.2,gy-4,W*.6,8);
    // Startturm (Launch Umbilical Tower, 120 m)
    const tx=W*.5-15*s,th=120*s;g.strokeStyle="#b23a2a";g.lineWidth=2;g.strokeRect(tx-8*s,gy-th,8*s,th);g.beginPath();for(let y=0;y<120;y+=6){g.moveTo(tx-8*s,gy-y*s);g.lineTo(tx,gy-(y+6)*s);g.moveTo(tx,gy-y*s);g.lineTo(tx-8*s,gy-(y+6)*s)}g.stroke();
    g.lineWidth=3;[[30,.2],[57,.6],[86,1]].forEach(a=>{g.beginPath();g.moveTo(tx,gy-a[0]*s);g.lineTo(tx+(10-Math.min(10,t*a[1]*6))*s,gy-a[0]*s);g.stroke()});
    // Flammen
    const ign=Math.min(1,t/1.2),fl=(18+30*ign+Math.sin(t*40)*2)*s,ry=gy-h*s;
    if(ign>0){const fg=g.createLinearGradient(0,ry,0,ry+fl+6*s);fg.addColorStop(0,"#fff6d0");fg.addColorStop(.4,"#ffb347");fg.addColorStop(1,"rgba(255,90,30,0)");g.fillStyle=fg;
      [-3,0,3].forEach(x=>{g.beginPath();g.moveTo(W/2+(x-1.8)*s,ry+5.8*s);g.quadraticCurveTo(W/2+x*s,ry+fl*1.3,W/2+(x+1.8)*s,ry+5.8*s);g.fill()})}
    // Rauch
    smoke.forEach(p=>{const a=Math.min(1,t/1.5)*Math.max(.15,1-h/300),x=W/2+p[0]*(30+t*28)*s*p[2],r=(6+t*7)*s*p[2];g.fillStyle="rgba(235,232,228,"+.55*a+")";g.beginPath();g.arc(x,gy-r*.35-p[1]*8*s,r,0,7);g.fill()});
    g.save();g.translate(W/2,ry);g.scale(s,-s);drawSaturn(g,0);g.restore();
    const T=lift>0?"T+ 0:00:0"+Math.floor(lift):"T− 0:00:0"+Math.ceil(8.9*(1.6-t)/1.6);
    g.textAlign="center";g.fillStyle="#fff";g.font="500 14px Plex,system-ui,sans-serif";g.fillText("Apollo 11 · Saturn V · LC-39A · "+T,W/2,H*.07);
    g.font="12px Plex,system-ui,sans-serif";g.fillStyle="rgba(255,255,255,.6)";g.fillText(lift>0?tr("Abheben · nach etwa 12 Sekunden ist der Turm passiert","Liftoff · the tower is cleared after about 12 seconds"):tr("Zündung der fünf F-1-Triebwerke …","Ignition of the five F-1 engines …"),W/2,H*.07+18);
    g.fillText(tr("Tippen zum Überspringen","Tap to skip"),W/2,H*.07+34);
    if(t>9)fin();else requestAnimationFrame(loop)})(t0)})}

// ---------- Landeszene: Mondfähre Eagle setzt im Meer der Ruhe auf ----------
function landScene(){return new Promise(res=>{
  const sc=$("sc"),g=sc.getContext("2d"),dpr=window.devicePixelRatio||1,W=sc.width/dpr,H=sc.height/dpr,t0=performance.now();let done=false;
  const fin=()=>{if(done)return;done=true;sc.style.opacity=0;setTimeout(()=>sc.style.display="none",600);res()};
  sc.style.display="block";sc.style.opacity=1;sc.onclick=fin;
  const cr=[];for(let i=0;i<14;i++)cr.push([Math.random()*W,Math.random(),4+Math.random()*26]);const st=[];for(let i=0;i<90;i++)st.push([Math.random()*W,Math.random()*H*.6,Math.random()]);
  (function loop(now){if(done)return;const t=(now-t0)/1000,s=H*.2/9.4,gy=H*.78,hh=Math.max(0,32*Math.pow(Math.max(0,1-t/6),1.6)),down=hh<=0;
    g.setTransform(dpr,0,0,dpr,0,0);g.fillStyle="#000";g.fillRect(0,0,W,H);
    st.forEach(p=>{g.fillStyle="rgba(255,255,255,"+(.3+p[2]*.6)+")";g.fillRect(p[0],p[1],1.2,1.2)});
    // Erde am schwarzen Mondhimmel
    const ex=W*.78,ey=H*.18,er=H*.06;g.fillStyle="#1d5a96";g.beginPath();g.arc(ex,ey,er,0,7);g.fill();g.fillStyle="rgba(80,150,90,.8)";g.beginPath();g.arc(ex-er*.2,ey-er*.1,er*.45,0,7);g.fill();
    g.fillStyle="rgba(0,0,0,.8)";g.beginPath();g.arc(ex,ey,er,-Math.PI/2,Math.PI/2);g.fill();
    g.fillStyle="#8b8b88";g.fillRect(0,gy,W,H);cr.forEach(c=>{g.fillStyle="#6f6f6c";g.beginPath();g.ellipse(c[0],gy+8+c[1]*(H-gy-16),c[2],c[2]*.28,0,0,7);g.fill()});
    const ly=gy-hh*s;
    // Staub beim Aufsetzen
    if(hh<12){const a=Math.min(1,(12-hh)/10)*(down?Math.max(0,1-(t-6)/1.5):1);g.fillStyle="rgba(190,188,182,"+.5*a+")";g.beginPath();g.ellipse(W/2,gy,W*.3*(1-hh/14),12,0,0,7);g.fill()}
    // Triebwerksstrahl
    if(!down){g.fillStyle="rgba(255,220,160,.5)";g.beginPath();g.moveTo(W/2-1.2*s,ly);g.lineTo(W/2,ly+(4+Math.random())*s);g.lineTo(W/2+1.2*s,ly);g.fill()}
    // Mondfähre: Abstiegsstufe (Goldfolie) mit Beinen, Aufstiegsstufe
    g.save();g.translate(W/2,ly);g.scale(s,-s);
    g.strokeStyle="#c9c3a8";g.lineWidth=.25;[-1,1].forEach(m=>{g.beginPath();g.moveTo(m*2,1.6);g.lineTo(m*4.4,.2);g.moveTo(m*2,3.2);g.lineTo(m*4.4,.2);g.stroke();g.fillStyle="#b8b39c";g.beginPath();g.ellipse(m*4.4,.15,.5,.15,0,0,7);g.fill()});
    g.fillStyle="#d8a23a";g.fillRect(-2.1,1.2,4.2,2.4);g.fillStyle="#a77a24";g.fillRect(-2.1,1.2,1,2.4);
    g.fillStyle="#3a3d44";g.beginPath();g.moveTo(-.6,1.2);g.lineTo(-.8,.6);g.lineTo(.8,.6);g.lineTo(.6,1.2);g.fill();
    g.fillStyle="#c5c7c9";g.beginPath();g.moveTo(-2,3.6);g.lineTo(-2.2,5.4);g.lineTo(-1.2,6.6);g.lineTo(1.4,6.6);g.lineTo(2.1,5.2);g.lineTo(1.8,3.6);g.fill();
    g.fillStyle="#2a2d36";g.beginPath();g.moveTo(-1.6,5.6);g.lineTo(-1,6.2);g.lineTo(-.2,6.2);g.lineTo(-.4,5.5);g.fill();
    g.strokeStyle="#9a9ca0";g.lineWidth=.12;g.beginPath();g.moveTo(.6,6.6);g.lineTo(.6,7.6);g.stroke();g.restore();
    g.textAlign="center";g.fillStyle="#fff";g.font="500 14px Plex,system-ui,sans-serif";
    g.fillText(down?"„The Eagle has landed.“ – Neil Armstrong":tr("Eagle im Landeanflug · Höhe ","Eagle on final approach · altitude ")+Math.round(hh*4)+" m",W/2,H*.07);
    g.font="12px Plex,system-ui,sans-serif";g.fillStyle="rgba(255,255,255,.6)";g.fillText(down?tr("Meer der Ruhe · 20. Juli 1969 · T+ 102:45:40","Sea of Tranquility · 20 July 1969 · T+ 102:45:40"):tr("Tippen zum Überspringen","Tap to skip"),W/2,H*.07+18);
    if(t>9)fin();else requestAnimationFrame(loop)})(t0)})}

// ---------- Oberfläche ----------
let iv=null,scene=false;
function ui(){
  const g=now(),i=phaseOf(g),p=PH[i],run=!!M.run;
  $("mClock").textContent="T+ "+clk(g);$("mBar").style.width=(g/TOTAL*100)+"%";
  $("mPhase").textContent=M.done?tr("Mission erfüllt","Mission accomplished"):"Phase "+(i+1)+"/"+PH.length+" · "+p.n;
  const ev=EV.find(e=>e[0]>g);
  $("mNext").textContent=M.done?tr("Gelandet im Meer der Ruhe, wie Apollo 11","Landed in the Sea of Tranquility, like Apollo 11"):ev?tr("Nächstes Ereignis: ","Next event: ")+ev[1]+tr(" in "," in ")+clk(ev[0]-g):"";
  $("mList").innerHTML=PH.map((q,k)=>{const a=k?PH[k-1].t:0;return "<li class='"+(k===i&&!M.done?"cur":g>=q.t?"ok":"")+"'><span>"+q.n+"</span><small>"+dur(q.t-a)+"</small></li>"}).join("");
  // Knopf nur neu beschriften, wenn sich der Zustand ändert (sonst geht ein Klick mitten im Neuzeichnen verloren)
  const b=$("mGo"),lb=M.done?["",tr("Gelandet","Landed")]:run?["pause","Pause"]:g>0?["play",tr("Weiter","Resume")]:["rocket","Start"];
  if(b.dataset.k!==lb.join()){b.dataset.k=lb.join();window.setIco?setIco(b,lb[0],lb[1]):b.textContent=lb[1]}b.disabled=M.done||scene;
  $("mReset").disabled=run||scene;
  // Kudos-Vorschau: 1 Kudo je 10 Minuten wie bei Flügen
  $("mInfo").textContent=tr("Gesamt ","Total ")+dur(TOTAL)+tr(" Lernzeit · "," study time · ")+Math.floor(TOTAL/600)+tr(" Kudos · bisher "," kudos · so far ")+Math.floor(g/600);
}
// Lernzeit und Kudos gutschreiben (für die Zeit seit dem letzten Gutschreiben)
function credit(from,to){if(to<=from)return;window.LF_credit&&window.LF_credit((to-from)/60,Math.floor(to/600)-Math.floor(from/600))}
function tick(){
  const g=now();M.seen=Date.now();
  if(g>=TOTAL&&M.run){stop(true);return}
  // Meldung bei jedem Missionsereignis (Stufentrennung, TLI, Andocken …)
  const ei=EV.filter(e=>e[0]<=g).length;if(tick.ei!==undefined&&ei>tick.ei&&window.LF_toast)window.LF_toast("T+ "+clk(EV[ei-1][0])+" · "+EV[ei-1][1]);tick.ei=ei;
  if(Math.floor(Date.now()/5000)!==tick.k){tick.k=Math.floor(Date.now()/5000);save()}
  ui()}
function start(){if(M.done||M.run||scene)return;
  const go=()=>{M.run=Date.now();M.seen=M.run;save();clearInterval(iv);iv=setInterval(tick,250);ui();window.LF_lock&&window.LF_lock(true)};
  if(M.get===0){scene=true;ui();launchScene().then(()=>{scene=false;go()})}else go()}
function stop(fin){if(!M.run)return;const from=M.get,g=now();M.get=g;M.run=null;clearInterval(iv);credit(from,g);
  if(fin||g>=TOTAL){M.done=true;save();scene=true;ui();landScene().then(()=>{scene=false;ui();window.LF_toast&&window.LF_toast(tr("Mondlandung geschafft · die Mission bringt "+Math.floor(TOTAL/600)+" Kudos","Moon landing complete · the mission earns "+Math.floor(TOTAL/600)+" kudos"))})}
  else save();
  window.LF_lock&&window.LF_lock(false);ui()}
function reset(){if(M.run)return;if(M.get>0&&!confirm(tr("Mission wirklich neu starten? Deine bisherige Missionszeit ist bereits als Lernzeit gutgeschrieben.","Really restart the mission? Your mission time so far has already been counted as study time.")))return;M={get:0,run:null,seen:0,done:false};save();ui()}
function preview(){const c=$("rv"),g=c.getContext("2d");g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);g.fillStyle="rgba(255,255,255,.15)";g.fillRect(0,116,240,1);
  // liegend, Nase rechts, auf die Breite der Vorschau verkleinert
  const k=1.65;g.translate(14,64);g.rotate(Math.PI/2);g.scale(k,-k);drawSaturn(g,0)}
function init(){
  $("mGo").onclick=()=>M.run?stop(false):start();$("mReset").onclick=reset;preview();
  // War die App zu, während die Mission lief: nur bis zum letzten Lebenszeichen zählen, gutschreiben und pausieren
  let resumed=false;
  if(M.run){const from=M.get,end=Math.max(M.run,Math.min(M.seen||M.run,Date.now()));M.get=Math.min(TOTAL,M.get+(end-M.run)/1000);M.run=null;save();credit(from,M.get);resumed=true}
  ui();
  if(resumed)setTimeout(()=>window.LF_toast&&window.LF_toast(tr("Deine Mondmission wurde pausiert, weil die App geschlossen war","Your Moon mission was paused because the app was closed")),1200);
  addEventListener("pagehide",()=>{if(M.run){M.seen=Date.now();save()}});
}
// Zustand für die 3D-Ansicht
window.MOON={PH,TOTAL,get:now,running:()=>!!M.run,done:()=>M.done,init,ui,drawSaturn};
})();
