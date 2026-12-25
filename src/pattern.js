// Pattern Lab — repeat-first vector geometry. Each design is a complete seamless tile.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hashSeed=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;};
const rand=a=>()=>{let t=a+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};
const pts=(cx,cy,r,n,rot=-Math.PI/2)=>Array.from({length:n},(_,i)=>{const a=rot+i*2*Math.PI/n;return `${(cx+r*Math.cos(a)).toFixed(2)},${(cy+r*Math.sin(a)).toFixed(2)}`;}).join(" ");
const poly=(cx,cy,r,n,color,w=0)=>`<polygon points="${pts(cx,cy,r,n)}" fill="none" stroke="${color}" stroke-width="${w}"/>`;
function rosette(cx,cy,r,fg,bg,sw){
 let petals="";
 for(let i=0;i<8;i++)petals+=`<ellipse cx="${cx}" cy="${cy-r*.43}" rx="${r*.19}" ry="${r*.34}" transform="rotate(${i*45} ${cx} ${cy})" fill="${fg}" stroke="${bg}" stroke-width="${sw*.65}"/>`;
 let inner="";
 for(let i=0;i<8;i++)inner+=`<ellipse cx="${cx}" cy="${cy-r*.24}" rx="${r*.095}" ry="${r*.21}" transform="rotate(${i*45} ${cx} ${cy})" fill="${bg}" stroke="${fg}" stroke-width="${sw*.65}"/>`;
 return `<g>${poly(cx,cy,r*1.14,8,fg,sw)}${poly(cx,cy,r*1.04,8,bg,sw*.38)}${petals}${inner}<circle cx="${cx}" cy="${cy}" r="${r*.12}" fill="${fg}"/></g>`;
}
function ornamental(bg,fg,accent,s,sw,layout){
 const u=600, R=105*s, centers=[];
 if(layout==="half-drop")centers.push([150,150],[450,450],[150,450],[450,150]);
 else if(layout==="brick")centers.push([150,150],[450,150],[300,450],[600,450],[0,450]);
 else centers.push([150,150],[450,150],[150,450],[450,450]);
 let art=`<rect width="600" height="600" fill="${bg}"/>`;
 for(const [x,y] of centers){
  art+=`<polygon points="${pts(x,y,R*1.25,8,-Math.PI/8)}" fill="none" stroke="${fg}" stroke-width="${sw*1.5}"/><polygon points="${pts(x,y,R*1.13,8,-Math.PI/8)}" fill="none" stroke="${accent}" stroke-width="${sw*.55}"/>`;
  art+=rosette(x,y,R*.78,fg,bg,sw);
 }
 // Small rosettes occupy the interstitial squares and visually lock the frames together.
 for(const [x,y] of [[300,0],[0,300],[600,300],[300,600],[300,300]]) {
  art+=`<rect x="${x-43}" y="${y-43}" width="86" height="86" fill="${bg}" stroke="${fg}" stroke-width="${sw}"/>`;
  for(let i=0;i<8;i++)art+=`<ellipse cx="${x}" cy="${y-24}" rx="8" ry="17" transform="rotate(${i*45} ${x} ${y})" fill="${accent}"/>`;
  art+=`<circle cx="${x}" cy="${y}" r="9" fill="${fg}"/>`;
 }
 return svg(u,u,art);
}
function hexWeave(bg,fg,accent,s,sw,layout){
 const u=480,R=68*s, shift=layout==="half-drop"?120:layout==="brick"?80:0;
 let art=`<rect width="${u}" height="${u}" fill="${bg}"/>`;
 // Connected diagonal rails are drawn first; the hexagonal hubs interrupt and weave through them.
 for(let k=-4;k<14;k++){
  const x=k*40+shift;
  art+=`<path d="M ${x-220} -30 L ${x+260} 510 M ${x+260} -30 L ${x-220} 510" fill="none" stroke="${accent}" stroke-width="${sw*1.5}"/>`;
 }
 for(let y=-120;y<650;y+=160)for(let x=-120;x<650;x+=160){
  art+=poly(x,y,R*1.25,6,fg,sw*1.6)+poly(x,y,R*.98,6,accent,sw)+poly(x,y,R*.7,6,fg,sw);
  art+=`<circle cx="${x}" cy="${y}" r="${R*.2}" fill="${fg}"/>`;
 }
 return svg(u,u,art);
}
function flowing(bg,fg,accent,s,sw,layout){
 const u=240, gap=clamp(30*s,16,48), amp=clamp(58*s,30,90);
 let art=`<rect width="${u}" height="${u}" fill="${bg}"/>`;
 const offset=layout==="half-drop"?gap/2:layout==="brick"?gap/3:0;
 // Every ribbon is periodic: equal position and tangent at both tile edges.
 for(let row=-8;row<18;row++){
  const y=row*gap+offset;
  const d=`M -240 ${y} C -180 ${y} -180 ${y+amp} -120 ${y+amp} S -60 ${y} 0 ${y} S 60 ${y+amp} 120 ${y+amp} S 180 ${y} 240 ${y} S 300 ${y+amp} 360 ${y+amp} S 420 ${y} 480 ${y}`;
  art+=`<path d="${d}" fill="none" stroke="${row%2?accent:fg}" stroke-width="${sw}" stroke-linecap="square"/>`;
 }
 return svg(u,u,art);
}
function svg(w,h,art){return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${art}</svg>`;}
export function generatePattern(seed,settings,family,bg,fg){
 const rng=rand(hashSeed(seed)), requested=settings.motif||"auto";
 const available=family==="geometric"?["hex-weave","flowing"]:family==="organic"?["ornamental","flowing"]:["ornamental","hex-weave","flowing"];
 const motif=requested==="auto"?available[Math.floor(rng()*available.length)]:requested;
 const scale=clamp(Number(settings.scale)||65,25,100)/65;
 const thickness=clamp(Number(settings.thickness)||50,10,100);
 const sw=1.8+thickness*.105, layout=settings.layout||"grid";
 const accent=settings.colorMode==="bw"?fg:(settings.accent||"#7560ff");
 let art;
 if(["ornamental","flower","rosette","quatrefoil","petal","scallop"].includes(motif))art=ornamental(bg,fg,accent,scale,sw,layout);
 else if(["hex-weave","hexagon","diamond","maze","greek","checker"].includes(motif))art=hexWeave(bg,fg,accent,scale,sw,layout);
 else art=flowing(bg,fg,accent,scale,sw,layout);
 const fingerprint=hashSeed([motif,scale,thickness,layout,seed].join("|")).toString(16);
 return {svg:art,fingerprint,seed:String(seed),family,motif,layout,createdAt:Date.now()};
}
export function newSeed(){const b=new Uint32Array(2);if(globalThis.crypto?.getRandomValues)globalThis.crypto.getRandomValues(b);else{b[0]=Math.random()*0xffffffff;b[1]=Date.now()>>>0;}return `${b[0].toString(16)}${b[1].toString(16)}`;}
