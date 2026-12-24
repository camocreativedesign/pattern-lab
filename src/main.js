import "./style.css";
import { generatePattern, newSeed } from "./pattern.js";

const $ = (id) => document.getElementById(id);
let current = null;
let family = "random";
let colorMode = "bw";
let zoom = 1;
let tileMode = true;
const HISTORY_KEY = "pattern-lab-history-v1";
const readHistory = () => { try { return JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]"); } catch { return []; } };
const writeHistory = (items) => localStorage.setItem(HISTORY_KEY, JSON.stringify(items.slice(0,100)));

function settings() {
  return {
    complexity: +$("complexity").value,
    density: +$("density").value,
    scale: +$("scale").value,
    variation: +$("variation").value,
    colorMode,
    organicFlow: $("organicFlow").checked,
    accent: "#7560ff"
  };
}
function renderPreview() {
  if (!current) return;
  const stage = $("patternPreview");
  stage.innerHTML = "";
  stage.style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(current.svg)}")`;
  stage.style.backgroundSize = `${600*zoom}px ${600*zoom}px`;
  stage.classList.toggle("single", !tileMode);
  $("zoomLabel").textContent = `${Math.round(zoom*100)}%`;
}
function renderHistory() {
  const grid = $("historyGrid"), items = readHistory();
  if (!items.length) { grid.innerHTML = '<p class="empty">Your saved patterns will appear here.</p>'; return; }
  grid.innerHTML = "";
  items.slice(0,12).forEach(item => {
    const b = document.createElement("button");
    b.className = "history-item";
    b.title = `Seed ${item.seed}`;
    b.style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(item.svg)}")`;
    b.onclick = () => { current = item; renderPreview(); setStatus(`Loaded saved pattern · ${item.seed}`); };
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
  // Record generated patterns locally so the next generation can avoid exact
  // structural duplicates. User can still save/export independently.
  const next = [result, ...history.filter(h => h.fingerprint !== result.fingerprint)].slice(0,100);
  writeHistory(next);
  renderPreview(); renderHistory();
  $("seedStatus").textContent = `Seed: ${seed} · ${attempts > 1 ? `Duplicate avoided (${attempts-1})` : "New generation"}`;
  setStatus("New pattern generated");
}
function download(name, blob) {
  const url = URL.createObjectURL(blob), a = document.createElement("a");
  a.href = url; a.download = name; a.click(); URL.revokeObjectURL(url);
}
function exportPattern() {
  if (!current) generate();
  const format = $("exportFormat").value;
  if (format === "svg") {
    download(`pattern-${current.seed}.svg`, new Blob([current.svg], {type:"image/svg+xml;charset=utf-8"}));
  } else {
    const img = new Image(), blob = new Blob([current.svg], {type:"image/svg+xml"});
    const url = URL.createObjectURL(blob);
    img.onload = () => {
      const canvas = document.createElement("canvas"); canvas.width = 2400; canvas.height = 2400;
      const ctx = canvas.getContext("2d"); ctx.drawImage(img,0,0,2400,2400);
      canvas.toBlob(b => download(`pattern-${current.seed}.png`,b),"image/png");
      URL.revokeObjectURL(url);
    };
    img.src = url;
  }
}
document.querySelectorAll("input[type=range]").forEach(el => {
  const out = $(el.id+"Out");
  const update = () => out.textContent = `${el.value}%`;
  el.addEventListener("input", update);
});
document.querySelectorAll("[data-family]").forEach(b => b.addEventListener("click", () => {
  document.querySelectorAll("[data-family]").forEach(x=>x.classList.remove("active"));
  b.classList.add("active"); family = b.dataset.family; generate();
}));
document.querySelectorAll("[data-colors]").forEach(b => b.addEventListener("click", () => {
  document.querySelectorAll("[data-colors]").forEach(x=>x.classList.remove("selected"));
  b.classList.add("selected"); colorMode = b.dataset.colors; generate();
}));
$("generateBtn").onclick = generate;
$("randomSeed").onclick = () => { $("seedInput").value = newSeed(); generate(); };
$("exportBtn").onclick = exportPattern;
$("zoomIn").onclick = () => { zoom = Math.min(2, zoom+.1); renderPreview(); };
$("zoomOut").onclick = () => { zoom = Math.max(.3, zoom-.1); renderPreview(); };
$("tileToggle").onclick = () => { tileMode = !tileMode; $("tileToggle").classList.toggle("active",tileMode); renderPreview(); };
$("clearHistory").onclick = () => { if(confirm("Clear generated pattern history on this device?")) { writeHistory([]); renderHistory(); } };
["complexity","density","scale","variation","bgColor","fgColor","organicFlow"].forEach(id => $(id).addEventListener("change", generate));
generate(); renderHistory();
