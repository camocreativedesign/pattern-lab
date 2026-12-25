// Pattern Lab — connected, mathematically tileable vector pattern engine.
export const TILE = 600;

function hashSeed(value) {
  let h = 2166136261;
  for (const c of String(value)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function mulberry32(a) {
  return () => { let t = a += 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
const polygon = (cx,cy,r,n,rotation=-Math.PI/2) => Array.from({length:n},(_,i)=>{const a=rotation+i*Math.PI*2/n;return `${(cx+Math.cos(a)*r).toFixed(2)},${(cy+Math.sin(a)*r).toFixed(2)}`;}).join(" ");
const path = (d,stroke,width,fill="none") => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;

function ornamental(bg,fg,accent,scale,complexity) {
  const unit=300, c=150, R=112*scale, sw=clamp(5+complexity*.07,5,12);
  const oct=`<polygon points="${polygon(c,c,R,8,-Math.PI/8)}" fill="none" stroke="${fg}" stroke-width="${sw}"/><polygon points="${polygon(c,c,R-9,8,-Math.PI/8)}" fill="none" stroke="${accent}" stroke-width="${Math.max(2,sw*.42)}"/>`;
  const petals=[];
  for(let i=0;i<8;i++) petals.push(`<ellipse cx="${c}" cy="${c-R*.43}" rx="${R*.19}" ry="${R*.34}" transform="rotate(${i*45} ${c} ${c})" fill="${fg}" stroke="${bg}" stroke-width="${sw*.62}"/>`);
  const inner=[];
  for(let i=0;i<8;i++) inner.push(`<ellipse cx="${c}" cy="${c-R*.25}" rx="${R*.105}" ry="${R*.23}" transform="rotate(${i*45} ${c} ${c})" fill="${bg}" stroke="${fg}" stroke-width="${sw*.7}"/>`);
  const cornerSquares=[[0,0],[unit,0],[0,unit],[unit,unit]].map(([x,y])=>`<rect x="${x-28}" y="${y-28}" width="56" height="56" fill="${bg}" stroke="${fg}" stroke-width="${sw}"/><g transform="translate(${x} ${y})">${Array.from({length:8},(_,i)=>`<ellipse cx="0" cy="-17" rx="6" ry="13" transform="rotate(${i*45})" fill="${accent}"/>`).join("")}<circle r="6" fill="${fg}"/></g>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${unit}" height="${unit}" viewBox="0 0 ${unit} ${unit}"><rect width="300" height="300" fill="${bg}"/><defs><pattern id="orn" width="300" height="300" patternUnits="userSpaceOnUse"><rect width="300" height="300" fill="${bg}"/>${cornerSquares}<g>${oct}${petals.join("")}<circle cx="${c}" cy="${c}" r="${R*.13}" fill="${accent}" stroke="${fg}" stroke-width="${sw}"/>${inner.join("")}</g></pattern></defs><rect width="300" height="300" fill="url(#orn)"/></svg>`;
}

function hexWeave(bg,fg,accent,scale,complexity) {
  const u=240, c=120, R=82*scale, sw=clamp(4+complexity*.065,4,11);
  const rings=Array.from({length:4},(_,i)=>`<polygon points="${polygon(c,c,R-i*12,6,Math.PI/6)}" fill="none" stroke="${i%2?accent:fg}" stroke-width="${sw}"/>`).join("");
  const spokes=Array.from({length:6},(_,i)=>{const a=i*Math.PI/3;return path(`M ${c+Math.cos(a)*R*.9} ${c+Math.sin(a)*R*.9} L ${c+Math.cos(a)*R*1.45} ${c+Math.sin(a)*R*1.45}`,fg,sw);}).join("");
  const bands=Array.from({length:6},(_,i)=>{const y=20+i*40;return path(`M 0 ${y} H 42 L 60 ${y-12} H 180 L 198 ${y} H 240`,i%2?accent:fg,sw);}).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${u}" height="${u}" viewBox="0 0 ${u} ${u}"><defs><pattern id="hex" width="${u}" height="${u}" patternUnits="userSpaceOnUse"><rect width="${u}" height="${u}" fill="${bg}"/>${bands}<g>${rings}${spokes}<circle cx="${c}" cy="${c}" r="${R*.13}" fill="${accent}" stroke="${fg}" stroke-width="${sw}"/></g></pattern></defs><rect width="${u}" height="${u}" fill="url(#hex)"/></svg>`;
}

function flowing(bg,fg,accent,scale,complexity) {
  const u=200, gap=clamp(12/scale,8,22), sw=clamp(5+complexity*.06,5,11), paths=[];
  // Each ribbon is a continuous periodic S-curve. Its endpoints and tangents
  // match at the tile boundaries, so neighboring repeat units join cleanly.
  for(let row=-2;row<4;row++) for(let band=0;band<3;band++) {
    const y=row*u/2+band*gap*1.35;
    const d=`M -200 ${y} C -150 ${y} -150 ${y+u/2} -100 ${y+u/2} S -50 ${y} 0 ${y} S 50 ${y+u/2} 100 ${y+u/2} S 150 ${y} 200 ${y} S 250 ${y+u/2} 300 ${y+u/2} S 350 ${y} 400 ${y}`;
    paths.push(path(d,band%2?accent:fg,sw));
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${u}" height="${u}" viewBox="0 0 ${u} ${u}"><defs><pattern id="flow" width="${u}" height="${u}" patternUnits="userSpaceOnUse"><rect width="${u}" height="${u}" fill="${bg}"/>${paths.join("")}</pattern></defs><rect width="${u}" height="${u}" fill="url(#flow)"/></svg>`;
}

export function generatePattern(seed, settings, family, bg, fg) {
  const r=mulberry32(hashSeed(seed));
  const requested=settings.motif||"auto";
  const choices=family==="geometric"?["hex-weave","flowing"]:family==="organic"?["ornamental","flowing"]:["ornamental","hex-weave","flowing"];
  const motif=requested==="auto"?choices[Math.floor(r()*choices.length)]:requested;
  const scale=clamp(Number(settings.scale)||55,20,100)/65;
  const complexity=clamp(Number(settings.complexity)||55,10,100);
  const accent=settings.colorMode==="bw"?fg:(settings.accent||"#7560ff");
  let svg,layout="connected-repeat";
  if(["ornamental","flower","rosette","quatrefoil","petal","scallop"].includes(motif)) svg=ornamental(bg,fg,accent,scale,complexity);
  else if(["hex-weave","hexagon","diamond","maze","greek","checker"].includes(motif)) svg=hexWeave(bg,fg,accent,scale,complexity);
  else svg=flowing(bg,fg,accent,scale,complexity);
  const fingerprint=hashSeed([motif,scale,complexity,seed].join("|")).toString(16);
  return {svg,fingerprint,seed:String(seed),family,motif,layout,createdAt:Date.now()};
}

export function newSeed() {
  const bytes=new Uint32Array(2);
  if(globalThis.crypto?.getRandomValues) globalThis.crypto.getRandomValues(bytes);
  else {bytes[0]=Math.floor(Math.random()*0xffffffff);bytes[1]=Date.now()>>>0;}
  return `${bytes[0].toString(16)}${bytes[1].toString(16)}`;
}
