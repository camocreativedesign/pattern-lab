// Pattern Lab — periodic single-stroke pattern engine.
// Each repeat is one continuous curve on a torus: its endpoint lands on an
// integer-translated copy of its start, so tiled copies join into one line.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hashSeed=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;};
const random=a=>()=>{let t=a+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const f=n=>Number(n.toFixed(2));
const validColor=s=>/^#[0-9a-f]{6}$/i.test(s)?s:"#ffffff";

function wave(t,kind,phase){
 const a=2*Math.PI*t+phase;
 if(kind==="chevron") return 2/Math.PI*Math.asin(Math.sin(a));
 if(kind==="labyrinth") return Math.sign(Math.sin(a))*.82+Math.sin(a*2)*.12;
 if(kind==="diamond") return 1-2*Math.abs(2*(t-Math.floor(t+.5)));
 if(kind==="scallop") return Math.cos(a);
 if(kind==="ogee") return Math.sin(a)+.28*Math.sin(2*a);
 if(kind==="interlock") return Math.sin(a)+.38*Math.sin(3*a);
 if(kind==="gridwave") return Math.sin(a)*.7+Math.sin(a*2)*.3;
 return Math.sin(a)+.18*Math.sin(3*a);
}

function makePath(rng,style,scale){
 const size=480;
 const pairs=pick(rng,[[2,3],[3,2],[3,4],[4,3],[3,5]]);
 const [wx,wy]=pairs;
 const cycles=pick(rng,[3,4,5,6]);
 const phase=rng()*Math.PI*2;
 const amplitude=clamp((34+rng()*34)/scale,12,76);
 const samples=360;
 let d="";
 for(let i=0;i<=samples;i++){
  const t=i/samples;
  const w=wave(t*cycles,style,phase);
  // The curve winds wx tiles horizontally and wy vertically. The endpoint
  // is exactly (wx*size, wy*size), equivalent to the start in the tiled plane.
  const x=wx*size*t+amplitude*w;
  const y=wy*size*t-amplitude*w;
  d+=(i?" L ":"M ")+f(x)+" "+f(y);
 }
 return {d,wx,wy,cycles,amplitude};
}
function svgDocument(bg,fg,d,sw,scale){
 return '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 480 480">'+
 '<rect width="480" height="480" fill="'+bg+'"/>'+
 '<g transform="translate(240 240) scale('+(1/scale)+') translate(-240 -240)">'+
 '<path d="'+d+'" fill="none" stroke="'+fg+'" stroke-width="'+sw+
 '" stroke-linecap="round" stroke-linejoin="round"/></g></svg>';
}
export function generatePattern(seed,settings,family,bg,fg){
 const rng=random(hashSeed(seed));
 const requested=settings.motif||"auto";
 const all=["flowing","ogee","chevron","scallop","labyrinth","diamond","interlock","gridwave"];
 const geometric=["chevron","labyrinth","diamond","gridwave"];
 const organic=["flowing","ogee","scallop","interlock"];
 const pool=requested!=="auto"?[requested]:family==="geometric"?geometric:family==="organic"?organic:all;
 const style=pick(rng,pool);
 const scale=clamp(Number(settings.scale)||65,25,100)/65;
 const thickness=clamp(1.5+(clamp(Number(settings.thickness)||50,10,100)*.075),2.2,9);
 const shape=makePath(rng,style,scale);
 const svg=svgDocument(validColor(bg),validColor(fg),shape.d,thickness,scale);
 const fingerprint=hashSeed([style,shape.wx,shape.wy,shape.cycles,shape.amplitude,scale,thickness,seed].join("|")).toString(16);
 return {svg,fingerprint,seed:String(seed),family,motif:style,layout:settings.layout||"grid",createdAt:Date.now()};
}
export function newSeed(){
 const b=new Uint32Array(2);
 if(globalThis.crypto&&globalThis.crypto.getRandomValues)globalThis.crypto.getRandomValues(b);
 else{b[0]=Math.random()*0xffffffff;b[1]=Date.now()>>>0;}
 return b[0].toString(16)+b[1].toString(16);
}
