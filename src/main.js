import "./style.css";
import { generatePattern, newSeed } from "./pattern.js";

const $ = (id) => document.getElementById(id);
let current = null;
let family = "random";
let colorMode = "bw";
let zoom = 1;
let tileMode = true;
let memoryHistory = [];
const HISTORY_KEY = "pattern-lab-history-v3";
const HISTORY_LIMIT = 10;

function readHistory() {
  try {
    const stored = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
    return Array.isArray(stored) ? stored.filter(item => item && typeof item.svg === "string") : [];
  } catch {
    return memoryHistory;
  }
}
function writeHistory(items) {
  memoryHistory = items.slice(0, HISTORY_LIMIT);
  // Storage is optional: a quota/security error must never block pattern generation.
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(memoryHistory));
  } catch (error) {
    let reduced = memoryHistory.slice(0, 4);
    try { localStorage.setItem(HISTORY_KEY, JSON.stringify(reduced)); memoryHistory = reduced; }
    catch { console.warn("Pattern history could not be saved; generation remains available.", error); }
  }
}

function settings() {
  return {
    complexity: +$("complexity").value,
    density: +$("density").value,
    scale: +$("scale").value,
    variation: +$("variation").value,
    motif: $("motifSelect").value,
    layout: $("layoutSelect").value,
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
  items.slice(0, 12).forEach(item => {
    const b = document.createElement("button");
    b.className = "history-item";
    b.title = `${item.motif || "Pattern"} · Seed ${item.seed}`;
    b.style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(item.svg)}")`;
    b.onclick = () => {
      current = item; renderPreview(); $("seedInput").value = item.seed;
      $("seedStatus").textContent = `${item.motif || "Pattern"} · Seed: ${item.seed}`;
      setStatus(`Loaded saved pattern · ${item.seed}`);
    };
    grid.appendChild(b);
  });
}
function setStatus(message, error = false) {
  $("statusText").textContent = message;
  $("footerStatus").textContent = message;
  $("statusText").style.color = error ? "#ff8d8d" : "";
  $("footerStatus").style.color = error ? "#ff8d8d" : "";
}
function generate(forceNewSeed = false) {
  const button = $("generateBtn");
  button.disabled = true;
  button.textContent = "Generating…";
  try {
    const avoid = $("avoidSimilar").checked;
    const history = readHistory();
    let seed = forceNewSeed ? newSeed() : ($("seedInput").value.trim() || newSeed());
    let result, attempts = 0;
    do {
      result = generatePattern(seed, settings(), family, $("bgColor").value, $("fgColor").value);
      attempts++;
      if (!avoid || !history.some(h => h.fingerprint === result.fingerprint)) break;
      seed = newSeed();
    } while (attempts < 30);

    $("seedInput").value = seed;
    current = result;
    const next = [result, ...history.filter(h => h.fingerprint !== result.fingerprint)].slice(0, HISTORY_LIMIT);
    writeHistory(next);
    renderPreview();
    renderHistory();
    $("seedStatus").textContent = `${result.motif} · Seed: ${seed}${attempts > 1 ? ` · ${attempts-1} repeat(s) avoided` : ""}`;
    setStatus("Pattern generated");
  } catch (error) {
    console.error("Pattern generation failed:", error);
    setStatus(`Generation failed: ${error?.message || "unknown error"}`, true);
  } finally {
    button.disabled = false;
    button.textContent = "✦ Generate pattern";
  }
}
function download(name, blob) {
  // WebView-based desktop shells are more reliable when the download link is
  // attached to the document before it is activated.
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.style.display = "none";
  document.body.appendChild(a);
  try {
    a.click();
    setStatus(`Export started: ${name}`);
  } catch (error) {
    console.error("Download activation failed:", error);
    setStatus("Export failed: " + (error?.message || "download could not start"), true);
  } finally {
    a.remove();
    // Keep the object URL alive long enough for the WebView download manager.
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
}
function exportPattern() {
  if (!current) generate(true);
  if (!current) return;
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
    if (!ctx) { URL.revokeObjectURL(url); setStatus("PNG export failed: canvas unavailable", true); return; }
    ctx.drawImage(img,0,0,2400,2400);
    canvas.toBlob(blob => {
      if (blob) download(`pattern-${current.motif || "design"}-${safeSeed}.png`,blob);
      else setStatus("PNG export failed", true);
      URL.revokeObjectURL(url);
    },"image/png");
  };
  img.onerror = () => { URL.revokeObjectURL(url); setStatus("PNG export failed", true); };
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
  generate(true);
}));
document.querySelectorAll("[data-colors]").forEach(b => b.addEventListener("click", () => {
  document.querySelectorAll("[data-colors]").forEach(x=>x.classList.remove("selected"));
  b.classList.add("selected"); colorMode = b.dataset.colors; generate(true);
}));
$("motifSelect").addEventListener("change", () => generate(true));
$("layoutSelect").addEventListener("change", generate);
$("generateBtn").addEventListener("click", () => generate(true));
$("randomSeed").onclick = () => { $("seedInput").value = newSeed(); generate(); };
$("exportBtn").onclick = exportPattern;
$("zoomIn").onclick = () => { zoom = Math.min(2, zoom+.1); renderPreview(); };
$("zoomOut").onclick = () => { zoom = Math.max(.3, zoom-.1); renderPreview(); };
$("tileToggle").onclick = () => { tileMode = !tileMode; $("tileToggle").classList.toggle("active",tileMode); renderPreview(); };
$("clearHistory").onclick = () => {
  if (confirm("Clear generated pattern history on this device?")) {
    memoryHistory = [];
    try { localStorage.removeItem(HISTORY_KEY); localStorage.removeItem("pattern-lab-history-v2"); } catch {}
    renderHistory();
  }
};
["complexity","density","scale","variation","bgColor","fgColor"].forEach(id => $(id).addEventListener("change", () => generate(true)));
generate();
renderHistory();
