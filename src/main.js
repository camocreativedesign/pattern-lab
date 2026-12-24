import "./style.css";
import { generatePattern, newSeed } from "./pattern.js";

const $ = (id) => document.getElementById(id);
let current = null;
let family = "random";
let colorMode = "bw";
let zoom = 1;
let tileMode = true;
const HISTORY_KEY = "pattern-lab-history-v2";
const readHistory = () => { try { return JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]"); } catch { return []; } };
const writeHistory = (items) => localStorage.setItem(HISTORY_KEY, JSON.stringify(items.slice(0,100)));

function settings() {
  return {
    complexity: +$("complexity").value,
    density: +$("density").value,
    scale: +$("scale").value,
    variation: +$("variation").value,
    motif: $("motifSelect").value,
    colorMode,
    accent: "#7560ff"
  };
}
function renderPreview() {
  if (!current) return;
  const stage = $("patternPreview");
  stage.style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(current.svg)}")`;
  stage.style.backgroundSize = `${600*zoom}px ${600*zoom}px`;
  stage.classList.toggle("single", !tileMode);
  $("zoomLabel").textContent = `${Math.round(zoom*100)}%`;
}
function renderHistory() {
  const grid = $("historyGrid"), items = readHistory();
  if (!items.length) { grid.innerHTML = '<p class="empty">Your generated patterns will appear here.</p>'; return; }
  grid.innerHTML = "";
  items.slice(0,12).forEach(item => {
    const b = document.createElement("button");
    b.className = "history-item";
    b.title = `${item.motif || "Pattern"} · Seed ${item.seed}`;
    b.style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(item.svg)}")`;
    b.onclick = () => { current = item; renderPreview(); $("seedInput").value = item.seed; setStatus(`Loaded saved pattern · ${item.seed}`); };
    grid.appendChild(b);
  });
}
function setStatus(message) {
  $("statusText").textContent = message;
  $("footerStatus").textContent = message;
}
function generate() {
  const avoid = $("avoidSimilar").checked;
  let seed = $("seedInput").value.trim() || newSeed();
  const history = readHistory();
  let result, attempts = 0;
  do {
    result = generatePattern(seed, settings(), family, $("bgColor").value, $("fgColor").value);
    attempts++;
    if (!avoid || !history.some(h => h.fingerprint === result.fingerprint)) break;
    seed = newSeed();
  } while (attempts < 100);
  $("seedInput").value = seed;
  current = result;
  const next = [result, ...history.filter(h => h.fingerprint !== result.fingerprint)].slice(0,100);
  writeHistory(next);
  renderPreview(); renderHistory();
  $("seedStatus").textContent = `${result.motif} · Seed: ${seed}${attempts > 1 ? ` · ${attempts-1} repeat(s) avoided` : ""}`;
  setStatus("Pattern generated");
}
function download(name, blob) {
  const url = URL.createObjectURL(blob), a = document.createElement("a");
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function exportPattern() {
  if (!current) generate();
  const format = $("exportFormat").value;
  const safeSeed = String(current.seed).replace(/[^a-z0-9_-]/gi,"-");
  if (format === "svg") {
    download(`pattern-${current.motif || "design"}-${safeSeed}.svg`, new Blob([current.svg], {type:"image/svg+xml;charset=utf-8"}));
    return;
  }
  const img = new Image(), url = URL.createObjectURL(new Blob([current.svg], {type:"image/svg+xml"}));
  img.onload = () => {
    const canvas = document.createElement("canvas"); canvas.width = 2400; canvas.height = 2400;
    const ctx = canvas.getContext("2d");
    if (!ctx) { URL.revokeObjectURL(url); setStatus("PNG export failed: canvas unavailable"); return; }
    ctx.drawImage(img,0,0,2400,2400);
    canvas.toBlob(blob => {
      if (blob) download(`pattern-${current.motif || "design"}-${safeSeed}.png`,blob);
      else setStatus("PNG export failed");
      URL.revokeObjectURL(url);
    },"image/png");
  };
  img.onerror = () => { URL.revokeObjectURL(url); setStatus("PNG export failed"); };
  img.src = url;
}
document.querySelectorAll("input[type=range]").forEach(el => {
  const out = $(el.id+"Out");
  const update = () => out.textContent = `${el.value}%`;
  el.addEventListener("input", update);
});
document.querySelectorAll("[data-family]").forEach(b => b.addEventListener("click", () => {
  document.querySelectorAll("[data-family]").forEach(x=>x.classList.remove("active"));
  b.classList.add("active"); family = b.dataset.family;
  if ($("motifSelect").value !== "auto") $("motifSelect").value = "auto";
  generate();
}));
document.querySelectorAll("[data-colors]").forEach(b => b.addEventListener("click", () => {
  document.querySelectorAll("[data-colors]").forEach(x=>x.classList.remove("selected"));
  b.classList.add("selected"); colorMode = b.dataset.colors; generate();
}));
$("motifSelect").addEventListener("change", generate);
$("generateBtn").onclick = generate;
$("randomSeed").onclick = () => { $("seedInput").value = newSeed(); generate(); };
$("exportBtn").onclick = exportPattern;
$("zoomIn").onclick = () => { zoom = Math.min(2, zoom+.1); renderPreview(); };
$("zoomOut").onclick = () => { zoom = Math.max(.3, zoom-.1); renderPreview(); };
$("tileToggle").onclick = () => { tileMode = !tileMode; $("tileToggle").classList.toggle("active",tileMode); renderPreview(); };
$("clearHistory").onclick = () => { if(confirm("Clear generated pattern history on this device?")) { writeHistory([]); renderHistory(); } };
["complexity","density","scale","variation","bgColor","fgColor"].forEach(id => $(id).addEventListener("change", generate));
generate(); renderHistory();
