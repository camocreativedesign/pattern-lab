// Pattern Lab — seeded seamless repeat engine. All artwork is consolidated into one SVG path.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hashSeed=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;};
const random=a=>()=>{let t=a+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};
const choose=(r,a)=>a[Math.floor(r()*a.length)];
const f=n=>Number(n.toFixed(2)),pt=(x,y)=>`${f(x)} ${f(y)}`;
function pathSvg(bg,fg,d,sw){return `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 480 480"><rect width="480" height="480" fill="${bg}"/><path d="${d}" fill="none" stroke="${fg}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;}
const motifs={
 quatrefoil:(x,y,s,v)=>{let a=s*.5,k=.22+v*.24;return `M ${pt(x,y-a)} C ${pt(x+a*k,y-a)} ${pt(x+a,y-a*k)} ${pt(x+a,y)} C ${pt(x+a,y+a*k)} ${pt(x+a*k,y+a)} ${pt(x,y+a)} C ${pt(x-a*k,y+a)} ${pt(x-a,y+a*k)} ${pt(x-a,y)} C ${pt(x-a,y-a*k)} ${pt(x-a*k,y-a)} ${pt(x,y-a)}`;},
 diamond:(x,y,s,v)=>{let a=s*(.42+v*.07),b=s*(.12+v*.13);return `M ${pt(x,y-a)} Q ${pt(x+b,y-b)} ${pt(x+a,y)} Q ${pt(x+b,y+b)} ${pt(x,y+a)} Q ${pt(x-b,y+b)} ${pt(x-a,y)} Q ${pt(x-b,y-b)} ${pt(x,y-a)}`;},
 ogee:(x,y,s,v)=>{let a=s*.5,k=s*(.12+v*.18);return `M ${pt(x-a,y)} C ${pt(x-a,y-k)} ${pt(x-k,y-a)} ${pt(x,y-a)} C ${pt(x+k,y-a)} ${pt(x+a,y-k)} ${pt(x+a,y)} C ${pt(x+a,y+k)} ${pt(x+k,y+a)} ${pt(x,y+a)} C ${pt(x-k,y+a)} ${pt(x-a,y+k)} ${pt(x-a,y)}`;},
 scallop:(x,y,s,v)=>{let a=s*.5,h=s*(.18+v*.3);return `M ${pt(x-a,y)} C ${pt(x-a*.8,y-h)} ${pt(x-a*.2,y-h)} ${pt(x,y)} C ${pt(x+a*.2,y+h)} ${pt(x+a*.8,y+h)} ${pt(x+a,y)}`;},
 star:(x,y,s,v)=>{let n=4+Math.round(v*4),d="";for(let i=0;i<n*2;i++){let a=-Math.PI/2+i*Math.PI/n,r=s*(i%2?.16+v*.12:.42);d+=(i?"L":"M")+pt(x+Math.cos(a)*r,y+Math.sin(a)*r)+" ";}return d+"Z";},
 arcs:(x,y,s,v)=>{let r=s*(.28+v*.18),d="";for(let i=0;i<4;i++){let a=i*Math.PI/2;d+=`M ${pt(x+Math.cos(a)*r,y+Math.sin(a)*r)} Q ${pt(x+Math.cos(a+Math.PI/4)*r*1.7,y+Math.sin(a+Math.PI/4)*r*1.7)} ${pt(x+Math.cos(a+Math.PI/2)*r,y+Math.sin(a+Math.PI/2)*r)} `; }return d;},
 weave:(x,y,s,v)=>{let a=s*.5,h=s*(.08+v*.28);return `M ${pt(x-a,y-a)} C ${pt(x-a+h,y-a)} ${pt(x+a-h,y+a)} ${pt(x+a,y+a)} M ${pt(x-a,y+a)} C ${pt(x-a+h,y+a)} ${pt(x+a-h,y-a)} ${pt(x+a,y-a)}`;},
 hex:(x,y,s,v)=>{let r=s*(.4+v*.08),d="";for(let i=0;i<6;i++){let a=Math.PI/3*i;d+=(i?"L":"M")+pt(x+Math.cos(a)*r,y+Math.sin(a)*r)+" ";}return d+"Z";},
 chain:(x,y,s,v)=>{let rx=s*(.18+v*.1),ry=s*.48;return `M ${pt(x-rx,y-ry)} C ${pt(x+rx,y-ry)} ${pt(x+rx,y+ry)} ${pt(x-rx,y+ry)} C ${pt(x-rx-s*.22,y+ry)} ${pt(x-rx-s*.22,y-ry)} ${pt(x-rx,y-ry)}`;},
 fan:(x,y,s,v)=>{let r=s*.48,n=3+Math.round(v*5),d="";for(let i=0;i<=n;i++){let a=-Math.PI/2+i*Math.PI/n;d+=`M ${pt(x,y)} L ${pt(x+Math.cos(a)*r,y+Math.sin(a)*r)} `;}return d;},
 maze:(x,y,s,v)=>{let a=s*.46,b=s*(.08+v*.22);return `M ${pt(x-a,y-a)} H ${f(x+a)} V ${f(y+a)} H ${f(x-a)} V ${f(y-b)} H ${f(x+b)} V ${f(y+b)}`;},
 petals:(x,y,s,v)=>{let r=s*.46,c=s*(.12+v*.18),d="";for(let i=0;i<4;i++){let a=i*Math.PI/2,dx=Math.cos(a),dy=Math.sin(a);d+=`M ${pt(x,y)} Q ${pt(x+dx*c-dy*c,y+dy*c+dx*c)} ${pt(x+dx*r,y+dy*r)} Q ${pt(x+dx*c+dy*c,y+dy*c-dx*c)} ${pt(x,y)} `;}return d;}
};
const names=Object.keys(motifs);
export function generatePattern(seed,settings,family,bg,fg){
 const rng=random(hashSeed(seed)),requested=settings.motif||"auto";
 const geo=["diamond","star","hex","weave","maze","arcs"],org=["quatrefoil","ogee","scallop","fan","petals","chain"];
 const pool=family==="geometric"?geo:family==="organic"?org:names;
 const motif=requested==="auto"?choose(rng,pool):(motifs[requested]?requested:choose(rng,pool));
 const density=choose(rng,[4,6,8,10]),step=480/density;
 const scale=clamp(Number(settings.scale)||65,25,100)/65,cell=step*scale;
 const v=.08+rng()*.92,sw=clamp(1.2+clamp(Number(settings.thickness)||50,10,100)*.105,2.2,12);
 const layout=settings.layout||"grid",stagger=layout==="half-drop"?.5:layout==="brick"?.25:0;
 let d="";
 // Repeat one designed unit across an even supertile. Staggering repeats on both axes.
 for(let row=-1;row<=density;row++){const y=(row+.5)*step,offset=row%2?stagger*step:0;
  for(let col=-1;col<=density;col++){const x=(col+.5)*step+offset;d+=motifs[motif](x,y,cell,v)+" ";}}
 const svg=pathSvg(bg,fg,d,sw),fingerprint=hashSeed([motif,density,scale,v,sw,layout,seed].join("|")).toString(16);
 return {svg,fingerprint,seed:String(seed),family,motif,layout,createdAt:Date.now()};
}
export function newSeed(){const b=new Uint32Array(2);if(globalThis.crypto?.getRandomValues)globalThis.crypto.getRandomValues(b);else{b[0]=Math.random()*0xffffffff;b[1]=Date.now()>>>0;}return `${b[0].toString(16)}${b[1].toString(16)}`;}
