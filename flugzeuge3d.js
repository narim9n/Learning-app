// Detaillierte 3D-Flugzeugmodelle, gebaut aus den echten Maßen jedes Typs (Meter, Nase = +Z, oben = +Y).
// Rumpf mit echtem Querschnitt und Lackierung (Fenster, Cockpit, Zierstreifen), Flügel und Leitwerk mit Profil,
// Pfeilung und V-Stellung, Triebwerksgondeln mit Pylon, Propeller, typische Besonderheiten.
import * as THREE from "three";

// Besonderheiten je Typ: H = Rumpfhöhe/Breite, dih = V-Stellung (Grad), t = Profildicke, nac = Gondeldurchmesser,
// wl = Winglet [Höhe, Art], hump = Oberdeck vorn (747), prop = Propeller [Blätter, Durchmesser]
const TYPE={
  cessna172:{H:1.25,dih:1.7,t:.15,high:1,strut:1,gear:1,tailFrac:.58,noseFrac:.14,prop:[2,1.9],cabinWin:1},
  atr72:{H:1.0,dih:0,t:.15,high:1,ttail:1,tailFrac:.24,noseFrac:.1,prop:[6,3.9],nac:1.25,turboprop:1},
  a320:{H:1.04,dih:5,t:.12,wl:[2.4,"up"],nac:2.2,tailFrac:.24,noseFrac:.11},
  b737:{H:1.05,dih:6,t:.12,wl:[2.5,"up"],nac:2.0,flatNac:1,tailFrac:.25,noseFrac:.1},
  b787:{H:1.0,dih:7,t:.11,raked:1,nac:3.0,tailFrac:.22,noseFrac:.09},
  b747:{H:1.0,dih:7,t:.11,wl:[1.8,"up"],nac:2.5,hump:1,tailFrac:.22,noseFrac:.09},
  a380:{H:1.2,dih:5.6,t:.11,wl:[1.2,"fence"],nac:3.0,tailFrac:.22,noseFrac:.09},
  concorde:{H:1.12,dih:-1.5,t:.035,delta:1,tailFrac:.14,noseFrac:.2}
};
const smooth=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};

// Lackierung als Textur: x = Länge (Nase links), y = Umfang (0 = rechte Seite, 1/4 = oben, 1/2 = links, 3/4 = unten)
function livery(a,T){
  const W=2048,H=512,c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d");
  const tn=T.noseFrac,tt=T.tailFrac,X=f=>f*W,band=(th1,th2,col)=>{g.fillStyle=col;const y=th=>((th/(2*Math.PI))%1+1)%1*H;
    let a1=y(th1),a2=y(th2);if(a2<a1){g.fillRect(0,a1,W,H-a1);g.fillRect(0,0,W,a2)}else g.fillRect(0,a1,W,a2-a1)};
  g.fillStyle="#f3f5f7";g.fillRect(0,0,W,H);
  band(Math.PI+.45,2*Math.PI-.45,"#cfd4db");                       // Bauch
  if(a.id!=="concorde"&&a.id!=="cessna172"){band(-.13,-.06,a.liv);band(Math.PI+.06,Math.PI+.13,a.liv)} // Zierstreifen
  // Passagierfenster (beide Seiten), Abstand etwa 0,5 m
  const win=(th)=>{const y=((th/(2*Math.PI))%1+1)%1*H,step=(T.cabinWin?.55:.53)/a.L*W,h=T.cabinWin?22:9,w=T.cabinWin?Math.max(6,step*.7):Math.max(3,step*.38);
    g.fillStyle="#26324a";for(let x=X(tn+.04);x<X(1-tt-.03);x+=step){g.beginPath();g.roundRect(x,y-h/2,w,h,Math.min(w,h)/2);g.fill()}};
  if(a.id==="cessna172"){win(.22);win(Math.PI-.22)}else{win(.16);win(Math.PI-.16);if(a.id==="a380"){win(.62);win(Math.PI-.62)}}
  // Türen als feine Umrisse
  if(a.id!=="cessna172"){g.strokeStyle="rgba(60,70,90,.35)";g.lineWidth=2;[tn+.05,1-tt-.06].forEach(f=>[.02,Math.PI-.3].forEach(th=>{const y=((th/(2*Math.PI))%1+1)%1*H;g.strokeRect(X(f),y-8,X(.022),34)}))}
  // Cockpitscheiben
  g.fillStyle="#1b2233";const cx1=X(tn*.6),cx2=X(tn*.86),cy1=((.22/(2*Math.PI)))*H,cy2=((Math.PI-.22)/(2*Math.PI))*H;
  g.beginPath();g.moveTo(cx1+12,cy1);g.lineTo(cx2,cy1-6);g.lineTo(cx2,cy2+6);g.lineTo(cx1+12,cy2);g.lineTo(cx1,(cy1+cy2)/2);g.closePath();g.fill();
  g.fillStyle="#f3f5f7";for(let k=1;k<5;k++){const y=cy1+(cy2-cy1)*k/5;g.fillRect(cx1,y-2,cx2-cx1,4)}
  // Heck in Leitwerksfarbe
  g.fillStyle=a.liv;g.fillRect(X(1-tt*.55),((.35)/(2*Math.PI))*H,X(tt*.55),((Math.PI-.7)/(2*Math.PI))*H);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}

// Rumpf aus elliptischen Querschnitten: Nase spitz zulaufend, Heck nach oben gezogen
function fuselage(a,T){
  const L=a.L,rx=a.w/2,ry0=a.w*T.H/2,N=64,M=32,pos=[],uv=[],idx=[],tn=T.noseFrac,tt=T.tailFrac;
  for(let i=0;i<=N;i++){const t=i/N,z=L/2-t*L;let f=1,cy=0,ry=ry0;
    if(t<tn){const u=t/tn;f=Math.pow(1-Math.pow(1-u,2),a.id==="concorde"?.85:.55);cy=-ry0*.18*(1-u)}
    if(t>1-tt){const u=(t-(1-tt))/tt;f=1-u*(a.id==="cessna172"?.8:.86);cy=ry0*(1-f)*.92}
    if(T.hump){const h=smooth(.05,.12,t)*(1-smooth(.3,.4,t))*ry0*.2;cy+=h;ry+=h}
    for(let j=0;j<=M;j++){const th=2*Math.PI*j/M;pos.push(rx*f*Math.cos(th),cy+ry*f*Math.sin(th),z);uv.push(t,j/M)}}
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a0=i*(M+1)+j,b0=a0+M+1;idx.push(a0,b0,a0+1,b0,b0+1,a0+1)}
  const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));geo.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
  // Textur-Koordinaten: Canvas x = Länge, y = Umfang → u/v tauschen
  const tex=livery(a,T);
  const uvA=geo.attributes.uv;for(let k=0;k<uvA.count;k++){const u=uvA.getX(k),v=uvA.getY(k);uvA.setXY(k,u,1-v)}
  return new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:tex,roughness:.42,metalness:.12}))}

// Flügelprofil (NACA 4-stellig, symmetrisch), als geschlossene Schleife
const AF=(()=>{const yt=c=>5*(.2969*Math.sqrt(c)-.126*c-.3516*c*c+.2843*c**3-.1036*c**4),p=[],h=12;
  for(let i=0;i<=h;i++){const c=(1+Math.cos(Math.PI*i/h))/2;p.push([c,yt(c)])}for(let i=1;i<h;i++){const c=(1-Math.cos(Math.PI*i/h))/2;p.push([c,-yt(c)])}return p})();
// Fläche zwischen Profilschnitten; jeder Schnitt: Vorderkante [x,y,z], Tiefe, Dicke, Achse der Dicke ("y" waagerecht, "x" senkrecht)
function surface(secs,axis){
  const K=AF.length,pos=[],idx=[];
  secs.forEach(s=>AF.forEach(([c,y])=>{const o=y*s.t*s.c,p=[s.le[0],s.le[1],s.le[2]-c*s.c];if(axis==="y")p[1]+=o;else p[0]+=o;pos.push(...p)}));
  for(let i=0;i<secs.length-1;i++)for(let k=0;k<K;k++){const a0=i*K+k,a1=i*K+(k+1)%K,b0=a0+K,b1=a1+K;idx.push(a0,b0,a1,a1,b0,b1)}
  // Spitze schließen
  const base=(secs.length-1)*K,cen=pos.length/3;let cx=0,cy=0,cz=0;for(let k=0;k<K;k++){cx+=pos[(base+k)*3];cy+=pos[(base+k)*3+1];cz+=pos[(base+k)*3+2]}pos.push(cx/K,cy/K,cz/K);
  for(let k=0;k<K;k++)idx.push(base+k,base+(k+1)%K,cen);
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g}
// Spiegeln an der Längsachse; Dreiecke umdrehen, damit die Vorderseiten nach dem Spiegeln wieder außen liegen
const mirrorX=g=>{const m=g.clone();m.scale(-1,1,1);const ix=m.index.array;for(let i=0;i<ix.length;i+=3){const t=ix[i+1];ix[i+1]=ix[i+2];ix[i+2]=t}m.index.needsUpdate=true;m.computeVertexNormals();return m};

function nacelle(D,len,flat,col){
  const R=D/2,g=new THREE.Group(),pts=[[R*.86,0],[R,-len*.06],[R*1.02,-len*.3],[R*.92,-len*.7],[R*.7,-len*.92],[R*.5,-len]].map(p=>new THREE.Vector2(p[0],p[1]));
  const body=new THREE.Mesh(new THREE.LatheGeometry(pts,28),new THREE.MeshStandardMaterial({color:col,roughness:.35,metalness:.35,side:THREE.DoubleSide}));
  body.geometry.rotateX(Math.PI/2);if(flat)body.scale.y=.86;g.add(body);
  const fan=new THREE.Mesh(new THREE.CircleGeometry(R*.84,28),new THREE.MeshStandardMaterial({color:0x2a2f38,roughness:.6,metalness:.4}));fan.position.z=-len*.05;g.add(fan);
  const cone=new THREE.Mesh(new THREE.ConeGeometry(R*.45,len*.22,20),new THREE.MeshStandardMaterial({color:0x6b7280,roughness:.4,metalness:.5}));cone.rotation.x=-Math.PI/2;cone.position.z=-len*1.08;g.add(cone);
  return g}
function propeller(blades,D,col){
  const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:col,roughness:.5,metalness:.3});
  const sp=new THREE.Mesh(new THREE.ConeGeometry(D*.09,D*.22,18),m);sp.rotation.x=Math.PI/2;sp.position.z=D*.08;g.add(sp);
  for(let b=0;b<blades;b++){const bl=new THREE.Mesh(new THREE.BoxGeometry(D*.075,D*.47,D*.018),new THREE.MeshStandardMaterial({color:0x22262e,roughness:.6}));bl.geometry.translate(0,D*.25,0);bl.rotation.z=b*2*Math.PI/blades;bl.rotation.y=.25;g.add(bl)}
  return g}

export function buildPlane(a,opt){
  opt=opt||{};
  const T=TYPE[a.id]||TYPE.a320,g=new THREE.Group(),L=a.L,w=a.w,ry=w*T.H/2,props=[];
  const metal=new THREE.MeshStandardMaterial({color:new THREE.Color(a.id==="cessna172"?"#f1f0ea":a.id==="concorde"?"#eef1f5":"#d3d8df"),roughness:.45,metalness:.3,side:THREE.DoubleSide});
  const tailMat=new THREE.MeshStandardMaterial({color:new THREE.Color(a.liv),roughness:.5,metalness:.15,side:THREE.DoubleSide});
  g.add(fuselage(a,T));
  const Z=d=>L/2-d,dih=T.dih*Math.PI/180;
  // Tragflügel
  const yw=T.high?ry*.88:-ry*.52,half=a.sp/2,tip=[half,yw+half*Math.tan(dih),Z(a.d+a.sw)];
  let secs=[{le:[0,yw,Z(a.d)],c:a.ch,t:T.t},{le:tip,c:a.tc,t:T.t*.8}];
  if(T.delta){// Concorde: Ogival-Delta, Vorderkante gekrümmt, sehr dünn
    secs=[{le:[0,yw,Z(a.d)],c:a.ch,t:T.t},{le:[half*.45,yw-.15,Z(a.d+a.sw*.62)],c:a.ch*.42,t:T.t},{le:[half,yw-.35,Z(a.d+a.sw)],c:a.tc,t:T.t}]}
  if(T.raked)secs[1]={le:[half,tip[1],Z(a.d+a.sw*1.08)],c:a.tc*.8,t:T.t*.8};
  const wingG=surface(secs,"y");g.add(new THREE.Mesh(wingG,metal),new THREE.Mesh(mirrorX(wingG),metal));
  // Winglets / Sharklets / Wingtip-Fences
  if(T.wl){const [h,kind]=T.wl,s0={le:[tip[0],tip[1],tip[2]],c:a.tc*.95,t:.1},up={le:[tip[0]+h*.12,tip[1]+h,tip[2]-h*.55],c:a.tc*.45,t:.1};
    const add=s1=>{const wg=surface([s0,s1],"x");g.add(new THREE.Mesh(wg,tailMat),new THREE.Mesh(mirrorX(wg),tailMat))};
    add(up);if(kind==="fence")add({le:[tip[0],tip[1]-h*.6,tip[2]-h*.2],c:a.tc*.45,t:.1})}
  // Höhenleitwerk (T-Leitwerk bei der ATR)
  const fp=window.finPts(a),fh=fp[1][1],finTop=ry+fh-w*.1;
  if(a.ts){const yh=T.ttail?finTop-.1:ry*.15,hh=a.ts/2;
    const hg=surface([{le:[0,yh,Z(a.td)],c:a.tt*1.5,t:.1},{le:[hh,yh+hh*Math.tan(T.ttail?0:dih*.8),Z(a.td+a.ts*.12)],c:a.tt*.7,t:.09}],"y");
    g.add(new THREE.Mesh(hg,metal),new THREE.Mesh(mirrorX(hg),metal))}
  // Seitenleitwerk aus den Leitwerkspunkten der Seitenansicht
  const fin=surface([{le:[0,ry-w*.1,fp[0][0]],c:fp[0][0]-fp[3][0],t:.11},{le:[0,finTop,fp[1][0]],c:fp[1][0]-fp[2][0],t:.1}],"x");g.add(new THREE.Mesh(fin,tailMat));
  // Triebwerke
  const engCol=0xdfe3e8;
  if(a.id==="concorde"){[1,-1].forEach(sd=>{const box=new THREE.Mesh(new THREE.BoxGeometry(2.6,1.25,11),new THREE.MeshStandardMaterial({color:0xd6dbe2,roughness:.4,metalness:.4}));
      box.position.set(sd*5.6,yw-.85,Z(48)-5.5);g.add(box);
      [-.65,.65].forEach(o=>{const intake=new THREE.Mesh(new THREE.PlaneGeometry(1.1,.9),new THREE.MeshStandardMaterial({color:0x1d222b}));intake.position.set(sd*5.6+o,yw-.85,Z(48)+.01);g.add(intake)})})}
  else if(T.turboprop){a.e.forEach(e=>{const n=nacelle(T.nac,e[2]+2,0,0xeef0f3);n.position.set(e[1],yw-T.nac*.35,Z(e[0])+1.4);g.add(n);
      const p=propeller(T.prop[0],T.prop[1],0xd0d4da);p.position.set(e[1],yw-T.nac*.35,Z(e[0])+1.5);g.add(p);props.push(p)})}
  else a.e.forEach(e=>{const D=T.nac,len=e[2]*1.05,n=nacelle(D,len,T.flatNac,engCol),y=yw+Math.abs(e[1])*Math.tan(dih)-D*.62;
    // Gondel sitzt relativ zur Flügelvorderkante an ihrer Spannweite: gut eine halbe Länge davor, Pylon bis unter den Flügel
    const zLE=Z(a.d+a.sw*Math.abs(e[1])/half),zf=zLE+len*.6;
    n.position.set(e[1],y,zf);g.add(n);
    const py=new THREE.Mesh(new THREE.BoxGeometry(D*.14,D*.6,len*.85),new THREE.MeshStandardMaterial({color:engCol,roughness:.45,metalness:.3}));py.position.set(e[1],y+D*.45,zLE-len*.05);g.add(py)});
  // Cessna: Propeller an der Nase, Flügelstreben, festes Fahrwerk
  if(a.id==="cessna172"){const p=propeller(2,1.9,0xc0392b);p.position.set(0,-ry*.1,L/2+.05);g.add(p);props.push(p);
    const strutMat=new THREE.MeshStandardMaterial({color:0xd8d2b8,roughness:.5});
    [1,-1].forEach(sd=>{const from=new THREE.Vector3(sd*w*.45,-ry*.55,Z(a.d+.5)),to=new THREE.Vector3(sd*half*.42,yw,Z(a.d+.6)),len=from.distanceTo(to);
      const st=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,len,8),strutMat);st.position.copy(from).add(to).multiplyScalar(.5);st.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),to.clone().sub(from).normalize());g.add(st)});
    const tyre=new THREE.MeshStandardMaterial({color:0x1b1b1b,roughness:.8}),wheel=(x,y,z)=>{const wh=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.14,16),tyre);wh.rotation.z=Math.PI/2;wh.position.set(x,y,z);g.add(wh);
      const leg=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.55,6),strutMat);leg.position.set(x*.8,y+.3,z);leg.rotation.z=x?-Math.sign(x)*.5:0;g.add(leg)};
    wheel(1.15,-ry-.55,Z(3.3));wheel(-1.15,-ry-.55,Z(3.3));wheel(0,-ry-.5,Z(.9))}
  // Einziehfahrwerk (nur für Start und Landung): Hauptfahrwerk unter der Flügelwurzel, Bugfahrwerk vorn
  let groundY=-ry-.75;
  if(a.id==="cessna172")groundY=-ry-.75;
  else if(opt.gear){const gear=new THREE.Group(),gh=.5+w*.25,r=.3+w*.05,yG=-ry-gh+r,metalG=new THREE.MeshStandardMaterial({color:0xb7bdc6,roughness:.4,metalness:.6}),tyre=new THREE.MeshStandardMaterial({color:0x17181a,roughness:.85});
    const leg=(x,z,y0)=>{const l=new THREE.Mesh(new THREE.CylinderGeometry(r*.18,r*.18,y0-yG,8),metalG);l.position.set(x,(y0+yG)/2,z);gear.add(l)};
    const wheels=(x,z,n,tw)=>{for(let k=0;k<n;k++)[-1,1].slice(0,tw).forEach(sd=>{const wh=new THREE.Mesh(new THREE.CylinderGeometry(r,r,r*.7,18),tyre);wh.rotation.z=Math.PI/2;wh.position.set(x+(tw>1?sd*r*.45:0),yG,z+(k-(n-1)/2)*r*2.2);gear.add(wh)})};
    const zMain=L/2-a.d-a.ch*.55,mx=a.id==="atr72"?w*.55:Math.max(w*.6,2.2),bog=a.id==="b747"||a.id==="a380"||a.id==="b787"?2:1;
    [1,-1].forEach(sd=>{leg(sd*mx,zMain,a.id==="atr72"?-ry*.4:yw);wheels(sd*mx,zMain,bog,2)});
    if(a.id==="b747"||a.id==="a380")[1,-1].forEach(sd=>{leg(sd*w*.3,zMain-r*3,-ry*.6);wheels(sd*w*.3,zMain-r*3,2,2)});
    const zN=L/2-L*.12;leg(0,zN,-ry*.5);wheels(0,zN,1,2);
    g.add(gear);g.userData.gear=gear;groundY=yG-r}
  g.userData.groundY=groundY;g.userData.mainZ=L/2-a.d-a.ch*.55;
  g.userData.props=props;
  return g}
