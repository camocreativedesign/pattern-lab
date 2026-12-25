// Pattern Lab — single-ink, single-path seamless pattern engine.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hashSeed=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;};
const random=a=>()=>{let t=a+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};
const choose=(r,a)=>a[Math.floor(r()*a.length)];
const fmt=n=>Number(n.toFixed(2));
function pathSvg(w,h,bg,fg,d,sw){
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${bg}"/><path d="${d}" fill="none" stroke="${fg}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
function wave(r,u,spacing,amp,phase,slant){
 let d="";
 for(let row=-8;row<18;row++){
  const y=row*spacing, x0=-u, x1=2*u;
  const p=phase+row*.23;
  d+=`M ${x0} ${fmt(y+Math.sin(p)*amp)} C ${fmt(x0+u*.25)} ${fmt(y+amp+Math.sin(p)*amp)} ${fmt(x0+u*.25)} ${fmt(y-amp+Math.sin(p)*amp)} ${fmt(x0+u*.5)} ${fmt(y+Math.sin(p)*amp)} S ${fmt(x0+u*.75)} ${fmt(y+amp+Math.sin(p)*amp)} ${fmt(x0+u)} ${fmt(y+Math.sin(p)*amp)} S ${fmt(x0+u*1.5)} ${fmt(y+amp+Math.sin(p)*amp)} ${x1} ${fmt(y+Math.sin(p)*amp)}`;
 }
 return d;
}
function ogee(r,u,spacing,amp,phase){
 let d="";
 for(let row=-7;row<16;row++)for(let col=-3;col<7;col++){
  const x=col*u*.5+(row%2?u*.25:0),y=row*spacing;
  d+=`M ${fmt(x)} ${fmt(y)} C ${fmt(x+amp)} ${fmt(y-amp)} ${fmt(x+amp)} ${fmt(y-amp)} ${fmt(x+amp*1.5)} ${fmt(y)} C ${fmt(x+amp*2)} ${fmt(y+amp)} ${fmt(x+amp*2)} ${fmt(y+amp)} ${fmt(x+amp*2.5)} ${fmt(y)}`;
 }
 return d;
}
function chevron(r,u,spacing,amp,phase){
 let d="";
 for(let row=-8;row<18;row++){
  const y=row*spacing+(row%2?spacing*.5:0);
  d+=`M -${u} ${fmt(y)} `;
  for(let x=-u;x<2*u;x+=u*.5)d+=`L ${fmt(x+u*.25)} ${fmt(y+((Math.round(x/(u*.5))%2)?-amp:amp))} L ${fmt(x+u*.5)} ${fmt(y)} `;
 }
 return d;
}
function scallop(r,u,spacing,amp,phase){
 let d="";
 for(let row=-8;row<18;row++){
  const y=row*spacing;
  for(let x=-u;x<2*u;x+=u){
   const sign=(row%2===0?1:-1);
   d+=`M ${x} ${fmt(y)} C ${fmt(x+u*.12)} ${fmt(y+sign*amp)} ${fmt(x+u*.38)} ${fmt(y+sign*amp)} ${fmt(x+u*.5)} ${fmt(y)} C ${fmt(x+u*.62)} ${fmt(y-sign*amp)} ${fmt(x+u*.88)} ${fmt(y-sign*amp)} ${x+u} ${fmt(y)}`;
  }
 }
 return d;
}
function labyrinth(r,u,spacing,amp,phase){
 let d="";
 const step=spacing, inset=amp*.28;
 for(let row=-5;row<12;row++)for(let col=-5;col<12;col++){
  const x=col*step*1.5,y=row*step*1.5,rad=step*.58;
  const variant=(row+col+Math.floor(phase*10))%2;
  d+=variant===0
   ?`M ${fmt(x-rad)} ${fmt(y-rad)} H ${fmt(x+rad)} V ${fmt(y+rad)} H ${fmt(x-inset)} V ${fmt(y-inset)} H ${fmt(x+inset)}`
   :`M ${fmt(x+rad)} ${fmt(y-rad)} V ${fmt(y+rad)} H ${fmt(x-rad)} V ${fmt(y-inset)} H ${fmt(x+inset)}`;
 }
 return d;
}
function diamonds(r,u,spacing,amp,phase){
 let d="";
 for(let row=-8;row<18;row++)for(let col=-8;col<18;col++){
  const x=col*spacing+(row%2?spacing*.5:0),y=row*spacing*.75;
  const k=amp*(.65+r()*.25);
  d+=`M ${fmt(x)} ${fmt(y-k)} Q ${fmt(x+k)} ${fmt(y-k)} ${fmt(x+k)} ${fmt(y)} Q ${fmt(x+k)} ${fmt(y+k)} ${fmt(x)} ${fmt(y+k)} Q ${fmt(x-k)} ${fmt(y+k)} ${fmt(x-k)} ${fmt(y)} Q ${fmt(x-k)} ${fmt(y-k)} ${fmt(x)} ${fmt(y-k)}`;
 }
 return d;
}
function interlock(r,u,spacing,amp,phase){
 let d="";
 for(let row=-8;row<18;row++)for(let col=-5;col<10;col++){
  const x=col*u*.5,y=row*spacing+(col%2?spacing*.5:0),a=amp*(.8+r()*.2);
  d+=`M ${fmt(x)} ${fmt(y-a)} C ${fmt(x+a)} ${fmt(y-a)} ${fmt(x+a)} ${fmt(y+a)} ${fmt(x)} ${fmt(y+a)} C ${fmt(x-a)} ${fmt(y+a)} ${fmt(x-a)} ${fmt(y-a)} ${fmt(x)} ${fmt(y-a)}`;
 }
 return d;
}
function gridWave(r,u,spacing,amp,phase){
 let d="";
 for(let row=-8;row<18;row++){
  const y=row*spacing;
  d+=`M -${u} ${y} `;
  for(let x=-u;x<2*u;x+=u*.5){
   const sign=((Math.round(x/(u*.5))+row)%2)?-1:1;
   d+=`C ${fmt(x+u*.12)} ${fmt(y)} ${fmt(x+u*.12)} ${fmt(y+amp*sign)} ${fmt(x+u*.25)} ${fmt(y+amp*sign)} C ${fmt(x+u*.38)} ${fmt(y+amp*sign)} ${fmt(x+u*.38)} ${fmt(y)} ${fmt(x+u*.5)} ${y} `;
  }
 }
 return d;
}
const generators={flowing:wave,ogee,chevron,scallop,labyrinth,diamond:diamonds,interlock,gridwave:gridWave};
const names=Object.keys(generators);
export function generatePattern(seed,settings,family,bg,fg){
 const rng=random(hashSeed(seed));
 const requested=settings.motif||"auto";
 const pool=family==="geometric"?["chevron","labyrinth","diamond","gridwave"]:family==="organic"?["flowing","ogee","scallop","interlock"]:names;
 const motif=requested==="auto"?choose(rng,pool):requested;
 const scale=clamp(Number(settings.scale)||65,25,100)/65;
 const thickness=clamp(Number(settings.thickness)||50,10,100);
 const spacing=clamp(34*scale*(.75+rng()*.65),18,70);
 const amp=clamp(spacing*(.35+rng()*.38),8,spacing*.72);
 const phase=rng()*Math.PI*2;
 const sw=clamp(1.2+thickness*.105,2.2,12);
 const layout=settings.layout||"grid";
 const shift=layout==="half-drop"?spacing*.5:layout==="brick"?spacing*.25:0;
 // All generated marks are consolidated into one SVG path element and one ink layer.
 const d=generators[motif](rng,480,spacing,amp,phase+shift);
 const svg=pathSvg(480,480,bg,fg,d,sw);
 const fingerprint=hashSeed([motif,spacing,amp,phase,sw,layout,seed].join("|")).toString(16);
 return {svg,fingerprint,seed:String(seed),family,motif,layout,createdAt:Date.now()};
}
export function newSeed(){
 const b=new Uint32Array(2);
 if(globalThis.crypto?.getRandomValues)globalThis.crypto.getRandomValues(b);
 else{b[0]=Math.random()*0xffffffff;b[1]=Date.now()>>>0;}
 return `${b[0].toString(16)}${b[1].toString(16)}`;
}
