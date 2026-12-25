import "./style.css";
import { generatePattern, newSeed } from "./pattern.js";
import { save } from "@tauri-apps/plugin-dialog";
import { writeFile } from "@tauri-apps/plugin-fs";

const $ = id => document.getElementById(id);
let current=null, family="random", colorMode="bw", zoom=1, tileMode=true, memoryHistory=[];
const HISTORY_KEY="pattern-lab-history-v4", HISTORY_LIMIT=12;
function readHistory(){try{const v=JSON.parse(localStorage.getItem(HISTORY_KEY)||"[]");return Array.isArray(v)?v.filter(x=>x&&typeof x.svg==="string"):memoryHistory;}catch{return memoryHistory;}}
function writeHistory(items){memoryHistory=items.slice(0,HISTORY_LIMIT);try{localStorage.setItem(HISTORY_KEY,JSON.stringify(memoryHistory));}catch{memoryHistory=memoryHistory.slice(0,4);}}
function settings(){return {scale:+$("scale").value,thickness:+$("thickness").value,motif:$("motifSelect").value,layout:$("layoutSelect").value,colorMode,accent:"#7560ff"};}
function tileDimensions(svg){const m=svg.match(/<svg[^>]*width="(\d+)"[^>]*height="(\d+)"/);return m?{w:+m[1],h:+m[2]}:{w:300,h:300};}
function renderPreview(){
 if(!current)return;
 const stage=$("patternPreview"),d=tileDimensions(current.svg);
 stage.style.backgroundImage=`url("data:image/svg+xml,${encodeURIComponent(current.svg)}")`;
 stage.style.backgroundSize=tileMode?`${Math.round(d.w*zoom*.42)}px ${Math.round(d.h*zoom*.42)}px`:"100% 100%";
 stage.style.backgroundRepeat=tileMode?"repeat":"no-repeat";
 stage.classList.toggle("single",!tileMode);
 $("zoomLabel").textContent=`${Math.round(zoom*100)}%`;
}
function setStatus(msg,error=false){$("statusText").textContent=msg;$("footerStatus").textContent=msg;$("statusText").style.color=error?"#ff8d8d":"";$("footerStatus").style.color=error?"#ff8d8d":"";}
function renderHistory(){
 const grid=$("historyGrid"),items=readHistory();grid.innerHTML="";
 if(!items.length){grid.innerHTML='<p class="empty">Your generated patterns will appear here.</p>';return;}
 items.forEach(item=>{const b=document.createElement("button");b.className="history-item";b.title=`${item.motif} · ${item.seed}`;b.style.backgroundImage=`url("data:image/svg+xml,${encodeURIComponent(item.svg)}")`;b.onclick=()=>{current=item;$("seedInput").value=item.seed;renderPreview();$("seedStatus").textContent=`${item.motif} · Seed: ${item.seed}`;setStatus("Loaded saved pattern");};grid.appendChild(b);});
}
function generate(forceNew=true){
 const button=$("generateBtn");button.disabled=true;button.textContent="Generating…";
 try{
  const history=readHistory(),avoid=$("avoidSimilar").checked;let seed=forceNew?newSeed():($("seedInput").value.trim()||newSeed()),result,tries=0;
  do{result=generatePattern(seed,settings(),family,$("bgColor").value,$("fgColor").value);tries++;if(!avoid||!history.some(x=>x.fingerprint===result.fingerprint))break;seed=newSeed();}while(tries<50);
  $("seedInput").value=seed;current=result;writeHistory([result,...history.filter(x=>x.fingerprint!==result.fingerprint)]);renderPreview();renderHistory();
  $("seedStatus").textContent=`${result.motif} · Seed: ${seed}`;setStatus("Pattern generated");
 }catch(e){console.error(e);setStatus(`Generation failed: ${e.message||e}`,true);}
 finally{button.disabled=false;button.textContent="✦ Generate pattern";}
}
async function saveExport(blob,filename,extensions){
 try{
  const path=await save({title:"Export pattern",defaultPath:filename,filters:[{name:extensions[0].name,extensions:extensions.map(x=>x.ext)}]});
  if(!path){setStatus("Export cancelled");return;}
  await writeFile(path,new Uint8Array(await blob.arrayBuffer()));
  setStatus(`Saved: ${path.split(/[\\\\/]/).pop()}`);
 }catch(e){console.error("Save failed",e);setStatus(`Export failed: ${e.message||e}`,true);}
}
function exportPattern(){
 if(!current){setStatus("Generate a pattern before exporting",true);return;}
 const d=tileDimensions(current.svg),safe=String(current.seed).replace(/[^a-z0-9_-]/gi,"-"),one=$("includeTile").checked;
 const svg=one?current.svg:makeRepeatSheet(current.svg,d.w,d.h);
 const base=`pattern-${current.motif}-${safe}`;
 if($("exportFormat").value==="svg"){saveExport(new Blob([svg],{type:"image/svg+xml;charset=utf-8"}),base+".svg",[{name:"SVG vector",ext:"svg"}]);return;}
 const img=new Image(),url=URL.createObjectURL(new Blob([svg],{type:"image/svg+xml"}));
 img.onload=()=>{const canvas=document.createElement("canvas");canvas.width=2400;canvas.height=2400;const ctx=canvas.getContext("2d");if(!ctx){URL.revokeObjectURL(url);setStatus("PNG export failed: canvas unavailable",true);return;}ctx.drawImage(img,0,0,2400,2400);canvas.toBlob(blob=>{URL.revokeObjectURL(url);if(blob)saveExport(blob,base+".png",[{name:"PNG image",ext:"png"}]);else setStatus("PNG export failed",true);},"image/png");};
 img.onerror=()=>{URL.revokeObjectURL(url);setStatus("PNG export failed",true);};img.src=url;
}
function makeRepeatSheet(svg,w,h){
 const count=4,patternId="repeatExport";return `<svg xmlns="http://www.w3.org/2000/svg" width="${w*count}" height="${h*count}" viewBox="0 0 ${w*count} ${h*count}"><defs><pattern id="${patternId}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${svg.replace(/^[\s\S]*?<svg[^>]*>/,"").replace(/<\/svg>\s*$/,"")}</pattern></defs><rect width="100%" height="100%" fill="url(#${patternId})"/></svg>`;
}
document.querySelectorAll("[data-family]").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll("[data-family]").forEach(x=>x.classList.remove("active"));b.classList.add("active");family=b.dataset.family;generate(true);}));
document.querySelectorAll("[data-colors]").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll("[data-colors]").forEach(x=>x.classList.remove("selected"));b.classList.add("selected");colorMode=b.dataset.colors;generate(true);}));
$("motifSelect").addEventListener("change",()=>generate(true));$("layoutSelect").addEventListener("change",()=>generate(true));
$("generateBtn").addEventListener("click",()=>generate(true));$("randomSeed").onclick=()=>{ $("seedInput").value=newSeed();generate(false);};
$("exportBtn").onclick=exportPattern;
$("scale").addEventListener("input",()=>{$("scaleOut").textContent=$("scale").value+"%";generate(true);});
$("thickness").addEventListener("input",()=>{$("thicknessOut").textContent=$("thickness").value+"%";generate(true);});
["bgColor","fgColor"].forEach(id=>$(id).addEventListener("input",()=>generate(true)));
$("zoomIn").onclick=()=>{zoom=Math.min(2,zoom+.1);renderPreview();};$("zoomOut").onclick=()=>{zoom=Math.max(.3,zoom-.1);renderPreview();};
$("tileToggle").onclick=()=>{tileMode=!tileMode;$("tileToggle").classList.toggle("active",tileMode);$("tileToggle").textContent=tileMode?"Tile preview":"Single tile";renderPreview();};
$("clearHistory").onclick=()=>{if(confirm("Clear generated pattern history on this device?")){memoryHistory=[];try{localStorage.removeItem(HISTORY_KEY);}catch{}renderHistory();}};
generate(true);renderHistory();
