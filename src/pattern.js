// Pattern Lab — one continuous, edge-matched repeat stroke.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hashSeed=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;};
const random=a=>()=>{let t=a+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const f=n=>Number(n.toFixed(2));
const color=s=>/^#[0-9a-f]{6}$/i.test(s)?s:"#ffffff";
function wave(a,style){
 if(style==="chevron")return (2/Math.PI)*Math.asin(Math.sin(a));
 if(style==="diamond")return 1-2*Math.abs(2*(a/(2*Math.PI)-Math.floor(a/(2*Math.PI)+.5)));
 if(style==="scallop")return Math.cos(a);
 if(style==="ogee")return Math.sin(a)+.3*Math.sin(2*a);
 if(style==="labyrinth")return .78*Math.sign(Math.sin(a))+.12*Math.sin(2*a);
 if(style==="interlock")return Math.sin(a)+.42*Math.sin(3*a);
 if(style==="gridwave")return .68*Math.sin(a)+.32*Math.sin(2*a);
 return Math.sin(a)+.22*Math.sin(3*a);
}
function makePath(rng,style,scale){
 const size=480,cycles=pick(rng,[4,5,6,7,8]),phase=rng()*Math.PI*2;
 const amp=clamp((66+rng()*28)/scale,42,112),samples=720;
 let d="";
 for(let i=0;i<=samples;i++){
  const t=i/samples,a=2*Math.PI*cycles*t+phase;
  const u=wave(a,style),v=wave(a+Math.PI*.5,style);
  const x=size*t+amp*u,y=size*t+amp*v;
  d+=(i?" L ":"M ")+f(x)+" "+f(y);
 }
 return {d,cycles,amp,phase};
}
function svgDocument(bg,fg,d,sw,scale){
 return '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 480 480">'+
 '<rect width="480" height="480" fill="'+bg+'"/>'+
 '<g transform="translate(240 240) scale('+(1/scale)+') translate(-240 -240)">'+
 '<path d="'+d+'" fill="none" stroke="'+fg+'" stroke-width="'+sw+
 '" stroke-linecap="round" stroke-linejoin="round"/></g></svg>';
}
export function generatePattern(seed,settings,family,bg,fg){
 const rng=random(hashSeed(seed)),requested=settings.motif||"auto";
 const all=["flowing","ogee","chevron","scallop","labyrinth","diamond","interlock","gridwave"];
 const geometric=["chevron","labyrinth","diamond","gridwave"],organic=["flowing","ogee","scallop","interlock"];
 const pool=requested!=="auto"?[requested]:family==="geometric"?geometric:family==="organic"?organic:all;
 const style=pick(rng,pool),scale=clamp(Number(settings.scale)||65,25,100)/65;
 const thickness=clamp(1.5+clamp(Number(settings.thickness)||50,10,100)*.075,2.2,9);
 const shape=makePath(rng,style,scale),svg=svgDocument(color(bg),color(fg),shape.d,thickness,scale);
 const fingerprint=hashSeed([style,shape.cycles,shape.amp,shape.phase,scale,thickness,seed].join("|")).toString(16);
 return {svg,fingerprint,seed:String(seed),family,motif:style,layout:settings.layout||"grid",createdAt:Date.now()};
}
export function newSeed(){
 const b=new Uint32Array(2);
 if(globalThis.crypto&&globalThis.crypto.getRandomValues)globalThis.crypto.getRandomValues(b);
 else{b[0]=Math.random()*0xffffffff;b[1]=Date.now()>>>0;}
 return b[0].toString(16)+b[1].toString(16);
}
