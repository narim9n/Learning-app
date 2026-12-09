// Start- und Landeszene in 3D: Landebahn mit Befeuerung, Abendhimmel, Hügel, Terminal und Tower,
// das gewählte Flugzeugmodell mit Fahrwerk und eine Planespotter-Kamera neben der Bahn.
import * as THREE from "three";
import {buildPlane} from "./flugzeuge3d.js?v=6";

let R=null,cv=null,txt=null;
const ease=t=>t<0?0:t>1?1:t*t*(3-2*t);
function canvasTex(w,h,draw,rep){const c=document.createElement("canvas");c.width=w;c.height=h;draw(c.getContext("2d"),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
  if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1])}return t}
const noise=(g,w,h,base,amt,n)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<n;i++){const v=(Math.random()-.5)*amt;g.fillStyle=v>0?`rgba(255,255,255,${v})`:`rgba(0,0,0,${-v})`;g.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*2,1+Math.random()*2)}};

function world(){
  const S=new THREE.Scene();
  S.background=canvasTex(4,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,"#0d1730");gr.addColorStop(.42,"#34467e");gr.addColorStop(.62,"#9a7f9a");gr.addColorStop(.74,"#e9a878");gr.addColorStop(1,"#f2c79a");g.fillStyle=gr;g.fillRect(0,0,w,h)});
  S.fog=new THREE.Fog(0xc39b8c,600,9000);
  S.add(new THREE.HemisphereLight(0xb9c6ee,0x3a3326,1.1));
  const sun=new THREE.DirectionalLight(0xffd2a6,2.6);sun.position.set(-900,320,700);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;S.add(sun);S.add(sun.target);
  // Gras und Landebahn (Bahn liegt entlang +Z, 45 m breit, 3,2 km lang)
  const grass=new THREE.Mesh(new THREE.PlaneGeometry(24000,24000),new THREE.MeshStandardMaterial({map:canvasTex(256,256,(g,w,h)=>noise(g,w,h,"#3f5a34",.18,5000),[600,600]),roughness:1}));
  grass.rotation.x=-Math.PI/2;grass.position.y=-.05;grass.receiveShadow=true;S.add(grass);
  const rwTex=canvasTex(256,4096,(g,w,h)=>{noise(g,w,h,"#2b2e33",.1,30000);g.fillStyle="#e9ebee";
    g.fillRect(8,0,5,h);g.fillRect(w-13,0,5,h);                                   // Randlinien
    for(let y=300;y<h-300;y+=90)g.fillRect(w/2-2,y,4,46);                        // Mittellinie
    [0,h-150].forEach(y0=>{for(let k=0;k<12;k++)if(k!==5&&k!==6)g.fillRect(22+k*18.5,y0+20,10,110)}); // Schwellen
    [520,h-620].forEach(y0=>{g.fillRect(48,y0,30,90);g.fillRect(w-78,y0,30,90)})},null); // Aufsetzzonen
  const rw=new THREE.Mesh(new THREE.PlaneGeometry(45,3200),new THREE.MeshStandardMaterial({map:rwTex,roughness:.85}));rw.rotation.x=-Math.PI/2;rw.position.set(0,0,1400);rw.receiveShadow=true;S.add(rw);
  // Rollweg und Vorfeld
  const tw=new THREE.Mesh(new THREE.PlaneGeometry(23,3200),new THREE.MeshStandardMaterial({color:0x34373c,roughness:.9}));tw.rotation.x=-Math.PI/2;tw.position.set(-140,-.02,1400);tw.receiveShadow=true;S.add(tw);
  const ap=new THREE.Mesh(new THREE.PlaneGeometry(260,600),new THREE.MeshStandardMaterial({color:0x3a3d42,roughness:.9}));ap.rotation.x=-Math.PI/2;ap.position.set(-320,-.03,900);S.add(ap);
  // Bahnbefeuerung alle 60 m, Anflugbefeuerung vor der Schwelle
  const lightG=new THREE.SphereGeometry(.45,8,6),lm=new THREE.MeshBasicMaterial({color:0xfff1c8}),n=Math.floor(3200/60)+1,inst=new THREE.InstancedMesh(lightG,lm,n*2),M=new THREE.Matrix4();
  for(let i=0;i<n;i++){M.makeTranslation(-23.5,.3,-200+i*60);inst.setMatrixAt(i*2,M);M.makeTranslation(23.5,.3,-200+i*60);inst.setMatrixAt(i*2+1,M)}S.add(inst);
  const app=new THREE.InstancedMesh(lightG,new THREE.MeshBasicMaterial({color:0xffffff}),30);for(let i=0;i<30;i++){M.makeTranslation((i%5-2)*3,.4,-230-Math.floor(i/5)*60);app.setMatrixAt(i,M)}S.add(app);
  // Terminal und Tower
  const bm=new THREE.MeshStandardMaterial({color:0x8c929c,roughness:.7}),win=new THREE.MeshStandardMaterial({color:0x223048,emissive:0xffc58a,emissiveIntensity:.35,roughness:.3});
  const term=new THREE.Mesh(new THREE.BoxGeometry(60,18,420),bm);term.position.set(-470,9,900);term.castShadow=true;S.add(term);
  const band=new THREE.Mesh(new THREE.BoxGeometry(60.4,5,414),win);band.position.set(-470,11,900);S.add(band);
  const tower=new THREE.Mesh(new THREE.CylinderGeometry(5,7,62,16),bm);tower.position.set(-380,31,1260);tower.castShadow=true;S.add(tower);
  const cab=new THREE.Mesh(new THREE.CylinderGeometry(10,8,8,12),win);cab.position.set(-380,66,1260);S.add(cab);
  // Hügel am Horizont
  // flache, weit entfernte Hügelketten (Kegel mit vielen Seiten, im Dunst)
  const hm=new THREE.MeshStandardMaterial({color:0x2c3350,roughness:1});
  for(let i=0;i<70;i++){const a=i/70*Math.PI*2,d=6200+((i*577)%2200),h=70+((i*131)%170);const c=new THREE.Mesh(new THREE.ConeGeometry(h*7,h,24),hm);c.position.set(Math.cos(a)*d,h/2-8,1400+Math.sin(a)*d);S.add(c)}
  // Baumgruppen und Felder für Tiefe am Boden
  const tm=new THREE.MeshStandardMaterial({color:0x2b3f2a,roughness:1}),tg=new THREE.ConeGeometry(4,11,6);
  const trees=new THREE.InstancedMesh(tg,tm,900),TM=new THREE.Matrix4();for(let i=0;i<900;i++){const x=(i%2?1:-1)*(140+((i*733)%1600)),z=((i*389)%5200)-1200,k=.7+((i*37)%60)/60;TM.compose(new THREE.Vector3(x,5.5*k,z),new THREE.Quaternion(),new THREE.Vector3(k,k,k));trees.setMatrixAt(i,TM)}trees.castShadow=true;S.add(trees);
  // ein paar Wolken als weiche Sprites
  const ct=canvasTex(256,128,(g,w,h)=>{[[.5,.56,.2],[.36,.6,.15],[.64,.6,.16],[.47,.46,.15]].forEach(b=>{const r=g.createRadialGradient(b[0]*w,b[1]*h,0,b[0]*w,b[1]*h,b[2]*w);r.addColorStop(0,"rgba(255,236,222,.9)");r.addColorStop(1,"rgba(255,236,222,0)");g.fillStyle=r;g.fillRect(0,0,w,h)})});
  for(let i=0;i<18;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:ct,transparent:true,depthWrite:false,opacity:.75}));const s=380+((i*97)%420);sp.scale.set(s,s/2,1);
    sp.position.set(((i*733)%3000)-1500+600,420+((i*211)%700),((i*419)%4200)-400);S.add(sp)}
  return {S,sun}}

// Reifenqualm beim Aufsetzen
function puffs(S){const tex=canvasTex(64,64,(g,w,h)=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,"rgba(220,218,214,.9)");r.addColorStop(1,"rgba(220,218,214,0)");g.fillStyle=r;g.fillRect(0,0,w,h)}),list=[];
  return {spawn(x,z){for(let i=0;i<6;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));s.position.set(x+(Math.random()-.5),.6,z-Math.random()*2);s.userData={t:0,v:Math.random()*.6+.3};s.scale.setScalar(1.5);S.add(s);list.push(s)}},
    step(dt){list.forEach(s=>{s.userData.t+=dt;const t=s.userData.t;s.scale.setScalar(1.5+t*9);s.position.y+=dt*s.userData.v*2;s.material.opacity=Math.max(0,.8-t*.5)})}}}

export function playScene(kind,a,title,sub){return new Promise(res=>{
  if(!cv){cv=document.createElement("canvas");cv.style.cssText="position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:30;cursor:pointer;opacity:0;transition:opacity .4s cubic-bezier(.22,1,.36,1)";document.body.appendChild(cv);
    txt=document.createElement("div");txt.style.cssText="position:fixed;left:0;right:0;top:calc(env(safe-area-inset-top,0px) + 20px);z-index:31;text-align:center;pointer-events:none;color:#eef0f5;font:500 15px/22px Plex,system-ui,sans-serif;text-shadow:0 1px 6px rgba(7,8,13,.6);opacity:0;transition:opacity .4s";document.body.appendChild(txt);
    R=new THREE.WebGLRenderer({canvas:cv,antialias:true});R.setPixelRatio(Math.min(2,devicePixelRatio||1));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05}
  R.setSize(innerWidth,innerHeight,false);
  txt.innerHTML=title+'<div style="font:400 12px/16px Plex,system-ui,sans-serif;color:rgba(238,240,245,.65);margin-top:4px">'+sub+'</div>';
  const {S,sun}=world(),land=kind==="land",fx=puffs(S);
  const plane=buildPlane(a,{gear:true}),gy=-plane.userData.groundY,mz=plane.userData.mainZ,props=plane.userData.props||[],gear=plane.userData.gear;
  plane.traverse(o=>{if(o.isMesh){o.castShadow=true}});
  // Drehpunkt am Hauptfahrwerk, damit das Flugzeug beim Rotieren um die Räder kippt
  const pivot=new THREE.Group();plane.position.set(0,gy,-mz);pivot.add(plane);S.add(pivot);
  const L=a.L,vr=a.v>1500?95:a.v>700?78:a.v>400?58:30,maxPitch=a.id==="concorde"?.24:a.id==="cessna172"?.12:.16;
  const cam=new THREE.PerspectiveCamera(30,innerWidth/innerHeight,.5,20000),side=L*1.3+40;
  // Startszene: Rollen bis zur Rotation (t≈5 s), Abheben, Fahrwerk ein, Steigflug. Landung: Anflug, Abfangen, Aufsetzen (t≈5,6 s), Ausrollen.
  const T=land?10.5:10.2,tTD=5.6,zTD=120;
  const at=t=>{let z,y=0,p=0;
    if(!land){const tr=5;z=t<tr?.5*(vr/tr)*t*t:.5*vr*tr+vr*(t-tr)*(1+.12*(t-tr));
      p=maxPitch*ease((t-4.6)/1.1);if(t>5.6)y=Math.pow(t-5.6,1.55)*vr*.11;return {z,y,p}}
    const vA=vr*1.08;if(t<tTD){z=zTD-vA*(tTD-t);const d=zTD-z;y=Math.max(0,d*Math.tan(.07))*(1-.55*ease((t-(tTD-1.6))/1.6));p=.05+(.085-.05)*ease((t-(tTD-1.4))/1.2)}
    else{const tt=t-tTD,dec=vA/4.6;z=zTD+vA*tt-.5*dec*Math.min(tt,4.6)**2-(tt>4.6?0:0);p=.085*(1-ease(tt/1.1))}
    return {z,y,p}};
  const startZ=land?zTD:.5*vr*5;cam.position.set(side,5+L*.08,startZ+(land?-L*.6:-L*.2));
  let done=false,t0=performance.now(),last=t0,touched=false;const look=new THREE.Vector3();
  const fin=()=>{if(done)return;done=true;cv.style.opacity=0;txt.style.opacity=0;setTimeout(()=>{cv.style.display="none";txt.style.display="none";S.traverse(o=>{o.geometry&&o.geometry.dispose()})},450);res()};
  cv.onclick=fin;cv.style.display="block";txt.style.display="block";requestAnimationFrame(()=>{cv.style.opacity=1;txt.style.opacity=1});
  (function loop(now){if(done)return;const t=(now-t0)/1000,dt=Math.min(.05,(now-last)/1000);last=now;
    const s=at(t);pivot.position.set(0,s.y,s.z);pivot.rotation.x=-s.p;
    props.forEach(p=>p.rotation.z+=dt*40);
    if(gear){if(!land){const k=1-ease((t-6.6)/.8);gear.scale.y=Math.max(.02,k);gear.visible=k>.03}else{gear.scale.y=1;gear.visible=true}}
    if(land&&!touched&&t>=tTD){touched=true;[1,-1].forEach(sd=>fx.spawn(sd*Math.max(a.w*.6,2.2),s.z))}
    fx.step(dt);
    // Kamera: Planespotter neben der Bahn, folgt weich, Teleobjektiv hält das Flugzeug groß im Bild
    look.lerp(new THREE.Vector3(0,s.y+gy*.6+L*.08,s.z),t<.05?1:.12);cam.lookAt(look);
    const dist=cam.position.distanceTo(look),asp=innerWidth/innerHeight;
    // Hochformat (Handy, Video): an der Bildbreite ausrichten, damit das Flugzeug die Breite füllt
    const want=asp<1?THREE.MathUtils.radToDeg(2*Math.atan(Math.tan(Math.atan(L*.58/dist))/asp)):THREE.MathUtils.radToDeg(2*Math.atan(L*1.25/dist));cam.fov+= (Math.min(55,Math.max(9,want))-cam.fov)*.08;cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();
    sun.target.position.copy(look);sun.position.copy(look).add(new THREE.Vector3(-260,140,200));const sc=sun.shadow.camera,e=L*1.2;sc.left=-e;sc.right=e;sc.top=e;sc.bottom=-e;sc.near=10;sc.far=900;sc.updateProjectionMatrix();
    R.render(S,cam);
    if(t>T)fin();else requestAnimationFrame(loop)})(t0)})}
