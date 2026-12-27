// Pattern Lab — periodic geometric repeat generator.
// Every motif is built inside a repeat lattice and clipped to the tile.
// The SVG uses one compound filled path, so the artwork is a single layer.
const SIZE=480;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hashSeed=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;};
const random=a=>()=>{let t=a+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const f=n=>Number(n.toFixed(2));
const color=s=>/^#[0-9a-f]{6}$/i.test(s)?s:"#ffffff";
const pt=(x,y)=>[f(x),f(y)];
function polygon(cx,cy,rx,ry,n,rotation=0,inner=0){
 let d="";
 for(let i=0;i<n;i++){
  const a=rotation+i*Math.PI*2/n,rad=(inner&&i%2)?inner:1;
  const x=cx+Math.cos(a)*rx*rad,y=cy+Math.sin(a)*ry*rad;
  d+=(i?" L ":"M ")+f(x)+" "+f(y);
 }
 return d+" Z ";
}
function circle(cx,cy,rx,ry=rx){
 return "M "+f(cx-rx)+" "+f(cy)+" a "+f(rx)+" "+f(ry)+" 0 1 0 "+f(rx*2)+" 0 a "+f(rx)+" "+f(ry)+" 0 1 0 "+f(-rx*2)+" 0 Z ";
}
function petal(cx,cy,angle,length,width){
 const ux=Math.cos(angle),uy=Math.sin(angle),vx=-uy,vy=ux;
 const x1=cx+ux*length,y1=cy+uy*length;
 const a=cx+vx*width,b=cy+vy*width,c=cx-vx*width,d=cy-vy*width;
 return "M "+f(a)+" "+f(b)+" Q "+f(x1+vx*width*.35)+" "+f(y1+vy*width*.35)+" "+f(x1)+" "+f(y1)+
 " Q "+f(x1-vx*width*.35)+" "+f(y1-vy*width*.35)+" "+f(c)+" "+f(d)+
 " Q "+f(cx-ux*length*.15-vx*width*.3)+" "+f(cy-uy*length*.15-vy*width*.3)+" "+f(a)+" "+f(b)+" Z ";
}
function capsule(cx,cy,length,width,angle){
 const c=Math.cos(angle),s=Math.sin(angle),x=length/2-width;
 const p=(u,v)=>[f(cx+u*c-v*s),f(cy+u*s+v*c)];
 const a=p(-x,-width),b=p(x,-width),cc=p(x,width),d=p(-x,width);
 return "M "+a.join(" ")+" L "+b.join(" ")+" A "+width+" "+width+" 0 0 1 "+cc.join(" ")+" L "+d.join(" ")+" A "+width+" "+width+" 0 0 1 "+a.join(" ")+" Z ";
}
function motif(type,cx,cy,unit,rng){
 const s=unit,rot=rng()*Math.PI*2,variation=.88+rng()*.22;
 let d="";
 const add=(x)=>{d+=x;};
 if(type===0){ // radial floral rosette
  const count=6+Math.floor(rng()*3);
  for(let i=0;i<count;i++)add(petal(cx,cy,rot+i*Math.PI*2/count,s*.43*variation,s*.16));
  add(circle(cx,cy,s*.19));add(circle(cx,cy,s*.075));
 }else if(type===1){ // nested diamond geometry
  add(polygon(cx,cy,s*.47,s*.47,4,Math.PI/4+rot*.12));
  add(polygon(cx,cy,s*.31,s*.31,4,rot));
  add(polygon(cx,cy,s*.15,s*.15,4,Math.PI/4+rot*.12));
 }else if(type===2){ // triangular tessellation unit
  add(polygon(cx,cy-s*.18,s*.47,s*.36,3,Math.PI/2+rot*.08));
  add(polygon(cx,cy+s*.19,s*.47,s*.36,3,-Math.PI/2+rot*.08));
  add(polygon(cx,cy,s*.12,s*.12,4,Math.PI/4));
 }else if(type===3){ // hexagonal flower
  for(let i=0;i<6;i++)add(circle(cx+Math.cos(rot+i*Math.PI/3)*s*.22,cy+Math.sin(rot+i*Math.PI/3)*s*.22,s*.19));
  add(polygon(cx,cy,s*.14,s*.14,6,rot));
 }else if(type===4){ // quatrefoil ornamental unit
  for(let i=0;i<4;i++)add(petal(cx,cy,rot+i*Math.PI/2,s*.42,s*.2));
  add(polygon(cx,cy,s*.18,s*.18,4,rot+Math.PI/4));
 }else if(type===5){ // stretched lozenge / woven geometry
  add(polygon(cx,cy,s*.48,s*.2,4,rot));
  add(capsule(cx,cy,s*.72,s*.075,rot+Math.PI/2));
  add(circle(cx,cy,s*.09));
 }else if(type===6){ // radial star and ring
  add(polygon(cx,cy,s*.47,s*.47,12,rot,.48));
  add(polygon(cx,cy,s*.29,s*.29,12,rot+Math.PI/12,.48));
  add(circle(cx,cy,s*.105));
 }else if(type===7){ // paired ornamental leaves
  add(petal(cx-s*.12,cy,rot,s*.43,s*.18));
  add(petal(cx+s*.12,cy,rot+Math.PI,s*.43,s*.18));
  add(petal(cx,cy-s*.12,rot+Math.PI/2,s*.35,s*.14));
  add(petal(cx,cy+s*.12,rot-Math.PI/2,s*.35,s*.14));
 }else if(type===8){ // concentric square/circle construction
  add(polygon(cx,cy,s*.46,s*.46,4,rot));
  add(circle(cx,cy,s*.31));
  add(polygon(cx,cy,s*.2,s*.2,4,rot+Math.PI/4));
  add(circle(cx,cy,s*.075));
 }else{ // interlocking rounded geometry
  for(let i=0;i<4;i++)add(capsule(cx,cy,s*.76,s*.105,rot+i*Math.PI/2));
  add(polygon(cx,cy,s*.17,s*.17,4,rot));
 }
 return d;
}
const names=["radial flower","diamond lattice","triangle tessellation","hex flower","quatrefoil","woven lozenge","star geometry","ornamental leaves","concentric geometry","interlock"];
function svgDocument(bg,fg,d){
 return '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 480 480">'+
 '<rect width="480" height="480" fill="'+bg+'"/>'+
 '<defs><clipPath id="tile"><rect width="480" height="480"/></clipPath></defs>'+
 '<g clip-path="url(#tile)"><path d="'+d+'" fill="'+fg+'" fill-rule="evenodd"/></g></svg>';
}
export function generatePattern(seed,settings={},family="random",bg="#111111",fg="#f4f1eb",variant=0){
 const rng=random(hashSeed(String(seed)+"|"+variant));
 // A batch walks through all ten construction families in a shuffled order.
 const type=((variant%10)+10)%10;
 const columns=4,rows=4,unit=SIZE/columns,step=unit;
 let d="";
 const offset=type===2?step*.5:0;
 for(let j=-1;j<=rows;j++){
  for(let i=-1;i<=columns;i++){
   const cx=i*step+step/2+(j%2?offset:0),cy=j*step+step/2;
   d+=motif(type,cx,cy,unit*.98,rng);
  }
 }
 const svg=svgDocument(color(bg),color(fg),d);
 const fingerprint=hashSeed([type,seed].join("|")).toString(16);
 return {svg,fingerprint,seed:String(seed),family,motif:names[type],layout:"periodic-grid",createdAt:Date.now(),variant:type};
}
export function newSeed(){
 const b=new Uint32Array(2);
 if(globalThis.crypto&&globalThis.crypto.getRandomValues)globalThis.crypto.getRandomValues(b);
 else{b[0]=Math.random()*0xffffffff;b[1]=Date.now()>>>0;}
 return b[0].toString(16)+b[1].toString(16);
}
