// Himmel zur echten Uhrzeit: Sterne, Sonne, Mond und Planeten.
// Alle Positionen werden als Punkt über der Erde angegeben ([Länge, Breite] im erdfesten System),
// d. h. als die Stelle der Erde, über der das Objekt gerade senkrecht steht.
(function(){
const D2R=Math.PI/180,R2D=180/Math.PI,EPS=23.43928*D2R;
const jd=date=>date.getTime()/86400000+2440587.5;
// mittlere Sternzeit Greenwich in Grad
const gmst=J=>((280.46061837+360.98564736629*(J-2451545))%360+360)%360;
const norm=a=>((a%360)+360)%360;
// RA/Dec (Grad) -> Unterpunkt [Länge, Breite]
const sub=(ra,dec,J)=>[((ra-gmst(J)+540)%360)-180,dec];
// ekliptikal -> äquatorial (Vektor)
const ecl2eq=(x,y,z)=>[x,y*Math.cos(EPS)-z*Math.sin(EPS),y*Math.sin(EPS)+z*Math.cos(EPS)];
const radec=v=>{const r=Math.hypot(v[0],v[1],v[2]);return [norm(Math.atan2(v[1],v[0])*R2D),Math.asin(v[2]/r)*R2D,r]};

// Bahnelemente (JPL, gültig 1800–2050): a, e, I, L, ϖ (Länge Perihel), Ω — jeweils Wert bei J2000 und Änderung pro Jahrhundert
const EL={
  Merkur:[0.38709927,0.00000037,0.20563593,0.00001906,7.00497902,-0.00594749,252.25032350,149472.67411175,77.45779628,0.16047689,48.33076593,-0.12534081],
  Venus:[0.72333566,0.00000390,0.00677672,-0.00004107,3.39467605,-0.00078890,181.97909950,58517.81538729,131.60246718,0.00268329,76.67984255,-0.27769418],
  Erde:[1.00000261,0.00000562,0.01671123,-0.00004392,-0.00001531,-0.01294668,100.46457166,35999.37244981,102.93768193,0.32327364,0,0],
  Mars:[1.52371034,0.00001847,0.09339410,0.00007882,1.84969142,-0.00813131,-4.55343205,19140.30268499,-23.94362959,0.44441088,49.55953891,-0.29257343],
  Jupiter:[5.20288700,-0.00011607,0.04838624,-0.00013253,1.30439695,-0.00183714,34.39644051,3034.74612775,14.72847983,0.21252668,100.47390909,0.20469106],
  Saturn:[9.53667594,-0.00125060,0.05386179,-0.00050991,2.48599187,0.00193609,49.95424423,1222.49362201,92.59887831,-0.41897216,113.66242448,-0.28867794],
  Uranus:[19.18916464,-0.00196176,0.04725744,-0.00004397,0.77263783,-0.00242939,313.23810451,428.48202785,170.95427630,0.40805281,74.01692503,0.04240589],
  Neptun:[30.06992276,0.00026291,0.00859048,0.00005105,1.77004347,0.00035372,-55.12002969,218.45945325,44.96476227,-0.32241464,131.78422574,-0.00508664]
};
// heliozentrische ekliptikale Koordinaten (AE)
function helio(n,T){const k=EL[n],a=k[0]+k[1]*T,e=k[2]+k[3]*T,I=(k[4]+k[5]*T)*D2R,L=k[6]+k[7]*T,w=k[8]+k[9]*T,O=(k[10]+k[11]*T)*D2R;
  const om=(w-(k[10]+k[11]*T))*D2R,M=norm(L-w)*D2R;let E=M+e*Math.sin(M);
  for(let i=0;i<8;i++)E-=(E-e*Math.sin(E)-M)/(1-e*Math.cos(E));
  const xp=a*(Math.cos(E)-e),yp=a*Math.sqrt(1-e*e)*Math.sin(E),co=Math.cos(om),so=Math.sin(om),cO=Math.cos(O),sO=Math.sin(O),cI=Math.cos(I),sI=Math.sin(I);
  return [(co*cO-so*sO*cI)*xp+(-so*cO-co*sO*cI)*yp,(co*sO+so*cO*cI)*xp+(-so*sO+co*cO*cI)*yp,so*sI*xp+co*sI*yp]}
// Mond (vereinfachte Meeus-Formel, Genauigkeit etwa 0,3°)
function moon(J){const d=J-2451545,L=218.316+13.176396*d,M=(134.963+13.064993*d)*D2R,F=(93.272+13.229350*d)*D2R;
  const lam=(L+6.289*Math.sin(M))*D2R,bet=5.128*Math.sin(F)*D2R,dist=385001-20905*Math.cos(M);
  return {v:ecl2eq(Math.cos(bet)*Math.cos(lam),Math.cos(bet)*Math.sin(lam),Math.sin(bet)),km:dist,lam:lam*R2D}}

// hellste Sterne: Name, Rektaszension (Stunden), Deklination (Grad), Helligkeit (mag)
const ST="Sirius,6.752,-16.716,-1.46;Canopus,6.399,-52.696,-0.74;Arktur,14.261,19.182,-0.05;Alpha Centauri,14.660,-60.834,-0.27;Wega,18.616,38.784,0.03;Kapella,5.278,45.998,0.08;Rigel,5.242,-8.202,0.13;Prokyon,7.655,5.225,0.34;Achernar,1.629,-57.237,0.46;Beteigeuze,5.919,7.407,0.5;Hadar,14.064,-60.373,0.61;Atair,19.846,8.868,0.76;Acrux,12.443,-63.099,0.76;Aldebaran,4.599,16.509,0.86;Antares,16.490,-26.432,0.96;Spica,13.420,-11.161,0.97;Pollux,7.755,28.026,1.14;Fomalhaut,22.961,-29.622,1.16;Deneb,20.690,45.280,1.25;Mimosa,12.795,-59.689,1.25;Regulus,10.139,11.967,1.35;Adhara,6.977,-28.972,1.5;Kastor,7.577,31.888,1.58;Gacrux,12.519,-57.113,1.63;Shaula,17.560,-37.104,1.62;Bellatrix,5.419,6.350,1.64;Elnath,5.438,28.608,1.65;Miaplacidus,9.220,-69.717,1.67;Alnilam,5.604,-1.202,1.69;Alnair,22.137,-46.961,1.74;Alnitak,5.679,-1.943,1.77;Alioth,12.900,55.960,1.77;Dubhe,11.062,61.751,1.79;Mirfak,3.405,49.861,1.79;Wezen,7.140,-26.393,1.84;Sargas,17.622,-42.998,1.86;Kaus Australis,18.403,-34.385,1.85;Avior,8.375,-59.510,1.86;Alkaid,13.792,49.313,1.86;Menkalinan,5.992,44.948,1.9;Atria,16.811,-69.028,1.91;Alhena,6.629,16.399,1.92;Peacock,20.427,-56.735,1.94;Polarstern,2.530,89.264,1.98;Mirzam,6.378,-17.956,1.98;Alphard,9.460,-8.659,1.98;Hamal,2.120,23.462,2.0;Diphda,0.727,-17.987,2.02;Nunki,18.921,-26.297,2.05;Menkent,14.111,-36.370,2.06;Mirach,1.162,35.621,2.06;Alpheratz,0.140,29.091,2.06;Ras Alhague,17.582,12.560,2.07;Kochab,14.845,74.156,2.08;Saiph,5.796,-9.670,2.09;Denebola,11.818,14.572,2.13;Algol,3.136,40.956,2.1;Mizar,13.399,54.925,2.23;Merak,11.031,56.383,2.37;Phecda,11.897,53.695,2.44;Megrez,12.257,57.033,3.31;Mintaka,5.533,-0.299,2.23;Schedar,0.675,56.537,2.24;Caph,0.153,59.150,2.28;Gamma Cas,0.945,60.717,2.15;Ruchbah,1.430,60.235,2.66;Segin,1.907,63.670,3.35;Sadr,20.370,40.257,2.23;Gienah,20.770,33.970,2.48;Albireo,19.512,27.960,3.05;Delta Cyg,19.750,45.131,2.87;Eltanin,17.943,51.489,2.24;Enif,21.736,9.875,2.39;Scheat,23.063,28.083,2.42;Markab,23.079,15.205,2.49;Algenib,0.221,15.184,2.83;Dschubba,16.006,-22.622,2.29;Acrab,16.091,-19.806,2.62;Lesath,17.513,-37.296,2.7;Sabik,17.173,-15.725,2.43;Kaus Media,18.350,-29.828,2.7;Ascella,19.044,-29.880,2.6;Zubenelgenubi,14.848,-16.042,2.75;Algieba,10.333,19.842,2.08;Zosma,11.235,20.524,2.56;Alnasl,18.097,-30.424,2.98;Kaus Borealis,18.466,-25.421,2.81;Alcyone,3.791,24.105,2.87;Delta Cru,12.252,-58.749,2.79;Epsilon Sco,16.836,-34.293,2.29;Tau Sco,16.598,-28.216,2.82;Sigma Sco,16.353,-25.593,2.89;Mu Sco,16.864,-38.047,3.0;Zeta Sco,16.910,-42.362,3.6;Eta Sco,17.203,-43.239,3.3;Theta Sco,17.622,-42.998,1.86;Kappa Sco,17.708,-39.030,2.4;Iota Sco,17.793,-40.127,3.0".split(";").map(s=>{const p=s.split(",");return {n:p[0],ra:+p[1]*15,dec:+p[2],mag:+p[3]}});
// Sternbildlinien (Sternnamen paarweise)
const LINES=[["Beteigeuze","Bellatrix"],["Bellatrix","Mintaka"],["Mintaka","Alnilam"],["Alnilam","Alnitak"],["Alnitak","Saiph"],["Saiph","Rigel"],["Rigel","Mintaka"],["Beteigeuze","Alnitak"],
  ["Dubhe","Merak"],["Merak","Phecda"],["Phecda","Megrez"],["Megrez","Dubhe"],["Megrez","Alioth"],["Alioth","Mizar"],["Mizar","Alkaid"],
  ["Caph","Schedar"],["Schedar","Gamma Cas"],["Gamma Cas","Ruchbah"],["Ruchbah","Segin"],
  ["Acrux","Gacrux"],["Mimosa","Delta Cru"],
  ["Deneb","Sadr"],["Sadr","Albireo"],["Gienah","Sadr"],["Sadr","Delta Cyg"],
  ["Acrab","Dschubba"],["Dschubba","Sigma Sco"],["Sigma Sco","Antares"],["Antares","Tau Sco"],["Tau Sco","Epsilon Sco"],["Epsilon Sco","Mu Sco"],["Mu Sco","Zeta Sco"],["Zeta Sco","Eta Sco"],["Eta Sco","Theta Sco"],["Theta Sco","Iota Sco"],["Iota Sco","Kappa Sco"],["Kappa Sco","Shaula"],["Shaula","Lesath"],
  ["Scheat","Markab"],["Markab","Algenib"],["Algenib","Alpheratz"],["Alpheratz","Scheat"],
  ["Kastor","Pollux"],["Regulus","Algieba"],["Algieba","Zosma"],["Zosma","Denebola"]];
// schwache Hintergrundsterne (fester Zufall), dichter entlang der Milchstraße
const FAINT=(()=>{let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647,out=[];
  const gp=[192.86*D2R,27.13*D2R],gn=[Math.cos(gp[1])*Math.cos(gp[0]),Math.cos(gp[1])*Math.sin(gp[0]),Math.sin(gp[1])];
  while(out.length<1800){const z=rnd()*2-1,t=rnd()*2*Math.PI,r=Math.sqrt(1-z*z),v=[r*Math.cos(t),r*Math.sin(t),z],b=Math.abs(v[0]*gn[0]+v[1]*gn[1]+v[2]*gn[2]);
    if(rnd()<.35+.65*Math.exp(-b*b*30))out.push({ra:norm(Math.atan2(v[1],v[0])*R2D),dec:Math.asin(v[2])*R2D,mag:3.5+rnd()*2.6,mw:b<.18})}
  return out})();
// englische Namen für die Beschriftung
const EN={Sonne:"Sun",Mond:"Moon",Merkur:"Mercury",Neptun:"Neptune"};
const PC={Merkur:"#c9b8a0",Venus:"#fff3d6",Mars:"#ff8a5c",Jupiter:"#f2dcb8",Saturn:"#ead6a0",Uranus:"#a8e3ef",Neptun:"#7fa6ff"};

// alle Himmelsobjekte für einen Zeitpunkt
function sky(date){const J=jd(date||new Date()),T=(J-2451545)/36525,E=helio("Erde",T),out={stars:[],faint:[],bodies:[],lines:[]};
  STARS.forEach(s=>out.stars.push({n:s.n,p:sub(s.ra,s.dec,J),mag:s.mag}));
  FAINT.forEach(s=>out.faint.push({p:sub(s.ra,s.dec,J),mag:s.mag,mw:s.mw}));
  const byN={};out.stars.forEach(s=>byN[s.n]=s.p);LINES.forEach(l=>byN[l[0]]&&byN[l[1]]&&out.lines.push([byN[l[0]],byN[l[1]]]));
  const sv=radec(ecl2eq(-E[0],-E[1],-E[2]));out.bodies.push({n:"Sonne",p:sub(sv[0],sv[1],J),c:"#fff4c2",r:9,sun:1});
  const m=moon(J),mv=radec(m.v),sunLam=norm(Math.atan2(-E[1],-E[0])*R2D);
  out.bodies.push({n:"Mond",p:sub(mv[0],mv[1],J),c:"#e8e6df",r:7,moon:1,km:m.km,phase:norm(m.lam-sunLam)});
  Object.keys(PC).forEach(n=>{const h=helio(n,T),v=radec(ecl2eq(h[0]-E[0],h[1]-E[1],h[2]-E[2]));out.bodies.push({n,p:sub(v[0],v[1],J),c:PC[n],r:n==="Venus"||n==="Jupiter"?3.6:n==="Mars"||n==="Saturn"?3:2.2,au:v[2]})});
  return out}
const STARS=ST;
// Hilfen für Tests: ekliptikale Länge eines Planeten (geozentrisch)
function eclLon(n,date){const T=(jd(date)-2451545)/36525,E=helio("Erde",T),h=helio(n,T);return norm(Math.atan2(h[1]-E[1],h[0]-E[0])*R2D)}
// Hintergrund zeichnen: der Himmel, der von außen gesehen hinter der Erde liegt.
// rot = d3-Drehung des Globus, (cx,cy) = Bildschirmmitte des Globus. Blick von außen auf die Himmelskugel = Spiegelung (reflectX).
let cache=null,cacheT=0,blob=null;
function drawSky(g,W,H,rot,cx,cy){
  const now=Date.now();if(!cache||now-cacheT>30000){cache=sky(new Date());cacheT=now}
  const k=Math.max(W,H)*.32,P=d3.geoStereographic().reflectX(true).rotate([rot[0]-180,-rot[1]]).translate([cx,cy]).scale(k).clipAngle(150);
  let gr=g.createRadialGradient(cx,cy,0,cx,cy,Math.max(W,H));gr.addColorStop(0,"#0b1430");gr.addColorStop(.6,"#050814");gr.addColorStop(1,"#020309");
  g.fillStyle=gr;g.fillRect(0,0,W,H);
  // Milchstraße: weicher Schimmer um die Sterne nahe der galaktischen Ebene
  const bs=Math.round(k*.12);if(!blob||blob.width!==bs*2){blob=document.createElement("canvas");blob.width=blob.height=bs*2;const bg=blob.getContext("2d"),r=bg.createRadialGradient(bs,bs,0,bs,bs,bs);r.addColorStop(0,"rgba(150,170,235,.05)");r.addColorStop(1,"rgba(150,170,235,0)");bg.fillStyle=r;bg.fillRect(0,0,bs*2,bs*2)}
  cache.faint.forEach(s=>{if(!s.mw)return;const q=P(s.p);if(q)g.drawImage(blob,q[0]-bs,q[1]-bs)});
  cache.faint.forEach(s=>{const q=P(s.p);if(!q)return;const a=Math.max(.12,.85-(s.mag-3.5)*.3);g.fillStyle="rgba(220,230,255,"+a+")";const z=s.mag<4.3?1.4:1;g.fillRect(q[0],q[1],z,z)});
  g.strokeStyle="rgba(140,170,255,.13)";g.lineWidth=.7;g.beginPath();cache.lines.forEach(l=>{const a=P(l[0]),b=P(l[1]);if(a&&b&&Math.hypot(a[0]-b[0],a[1]-b[1])<k*.8){g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1])}});g.stroke();
  cache.stars.forEach(s=>{const q=P(s.p);if(!q)return;const r=Math.max(.7,2.3-s.mag*.55);g.fillStyle="rgba(255,255,255,"+Math.min(1,1.1-s.mag*.18)+")";g.beginPath();g.arc(q[0],q[1],r,0,7);g.fill()});
  g.font="12px Plex,system-ui,sans-serif";g.textAlign="left";
  cache.bodies.forEach(b=>{const q=P(b.p);if(!q)return;
    if(b.sun){gr=g.createRadialGradient(q[0],q[1],0,q[0],q[1],k*.18);gr.addColorStop(0,"rgba(255,244,200,.9)");gr.addColorStop(.12,"rgba(255,220,150,.35)");gr.addColorStop(1,"rgba(255,200,120,0)");g.fillStyle=gr;g.beginPath();g.arc(q[0],q[1],k*.18,0,7);g.fill();g.fillStyle="#fffbe8";g.beginPath();g.arc(q[0],q[1],b.r,0,7);g.fill()}
    else if(b.moon){// Mond mit echter Phase: beleuchtete Seite zeigt zur Sonne
      const sn=cache.bodies[0],t=P(d3.geoInterpolate(b.p,sn.p)(.02)),ang=t?Math.atan2(t[1]-q[1],t[0]-q[0]):0,ph=b.phase*Math.PI/180,r=b.r;
      g.save();g.translate(q[0],q[1]);g.rotate(ang);g.fillStyle="#2a2d36";g.beginPath();g.arc(0,0,r,0,7);g.fill();
      g.fillStyle=b.c;g.beginPath();g.arc(0,0,r,-Math.PI/2,Math.PI/2);g.ellipse(0,0,Math.abs(Math.cos(ph))*r,r,0,Math.PI/2,-Math.PI/2,Math.cos(ph)>0);g.fill();g.restore()}
    else{g.fillStyle=b.c;g.shadowColor=b.c;g.shadowBlur=8;g.beginPath();g.arc(q[0],q[1],b.r,0,7);g.fill();g.shadowBlur=0}
    g.fillStyle="rgba(230,236,250,.75)";g.fillText(window.LANG==="en"?(EN[b.n]||b.n):b.n,q[0]+b.r+4,q[1]+4)});
}
window.HIMMEL={sky,jd,gmst,moon,eclLon,sub,drawSky};
})();
