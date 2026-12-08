// Stellt die Desktop-Version zusammen: kopiert die App nach desktop/app/ und lädt alle
// Bibliotheken, Karten und Texturen von jsDelivr nach desktop/app/vendor/, damit die .exe offline läuft.
// Aufruf (im Repo-Hauptordner): node desktop/prepare.mjs
import {mkdirSync,readFileSync,writeFileSync,copyFileSync,existsSync,rmSync,readdirSync} from "node:fs";
import {dirname,join} from "node:path";
import {fileURLToPath} from "node:url";

const root=join(dirname(fileURLToPath(import.meta.url)),"..");
const app=join(root,"desktop","app");
const CDN="https://cdn.jsdelivr.net/";
// alles, was die App aus dem Netz lädt (GLTFLoader holt BufferGeometryUtils selbst nach)
const FILES=[
  "npm/three@0.160.0/build/three.module.js",
  "npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js",
  "npm/three@0.160.0/examples/jsm/utils/BufferGeometryUtils.js",
  "npm/d3@7.9.0/dist/d3.min.js",
  "npm/topojson-client@3.1.0/dist/topojson-client.min.js",
  "npm/world-atlas@2.0.2/countries-110m.json",
  "npm/world-atlas@2.0.2/countries-50m.json",
  "npm/three-globe@2.41.12/example/img/earth-blue-marble.jpg",
  "npm/three-globe@2.41.12/example/img/earth-topology.png",
  "npm/three-globe@2.41.12/example/img/earth-water.png",
  "gh/mrdoob/three.js@r160/examples/textures/planets/moon_1024.jpg",
  "gh/mrdoob/three.js@r160/examples/textures/planets/earth_clouds_1024.png",
  "npm/@fontsource/ibm-plex-sans@5.1.1/files/ibm-plex-sans-latin-400-normal.woff2",
  "npm/@fontsource/ibm-plex-sans@5.1.1/files/ibm-plex-sans-latin-500-normal.woff2",
  "npm/@fontsource/ibm-plex-mono@5.1.1/files/ibm-plex-mono-latin-400-normal.woff2",
  "npm/@fontsource/ibm-plex-mono@5.1.1/files/ibm-plex-mono-latin-500-normal.woff2"
];

if(existsSync(app))rmSync(app,{recursive:true,force:true});
mkdirSync(join(app,"models"),{recursive:true});

// App-Dateien; CDN-Adressen auf die mitgelieferten Dateien umbiegen
let html=readFileSync(join(root,"index.html"),"utf8");
const missing=[...html.matchAll(/https:\/\/cdn\.jsdelivr\.net\/([^"'\s)]+)/g)].map(m=>m[1]).filter(u=>!FILES.some(f=>f.startsWith(u)||u.startsWith(f)));
if(missing.length){console.error("Nicht in FILES eingetragen:",missing);process.exit(1)}
// "./" ist Pflicht: relative Pfade ohne ./ sind in der Importmap ungültig
html=html.replaceAll(CDN,"./vendor/");
// Desktop: Neutralino-Client laden (für Vollbild); die Datei legt "neu update" nach desktop/app/ ab
html=html.replace("</head>",'<script src="neutralino.js"></script></head>');
writeFileSync(join(app,"index.html"),html);
for(const f of ["himmel.js","mond.js","flugzeuge3d.js","flughafen3d.js","icon.png"])copyFileSync(join(root,f),join(app,f));
for(const f of readdirSync(join(root,"models")))copyFileSync(join(root,"models",f),join(app,"models",f));

for(const f of FILES){
  const out=join(app,"vendor",f);mkdirSync(dirname(out),{recursive:true});
  const r=await fetch(CDN+f);if(!r.ok){console.error("Download fehlgeschlagen:",f,r.status);process.exit(1)}
  writeFileSync(out,Buffer.from(await r.arrayBuffer()));console.log("✓",f);
}
console.log("Fertig: desktop/app/");
