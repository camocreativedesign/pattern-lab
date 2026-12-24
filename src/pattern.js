// Pattern Lab procedural engine.
// All geometry is generated in a periodic coordinate space. Each shape is
// repeated at x +/- TILE and y +/- TILE, so crossing shapes wrap seamlessly.
export const TILE = 600;

function mulberry32(a) {
  return function () {
    let t = a += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function hashSeed(value) {
  let h = 2166136261;
  for (const c of String(value)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
const randRange = (r, a, b) => a + r() * (b - a);
const choose = (r, arr) => arr[Math.floor(r() * arr.length)];

function polygonPoints(r, cx, cy, radius, sides, irregularity, rotation) {
  const pts = [];
  for (let i = 0; i < sides; i++) {
    const a = rotation + (Math.PI * 2 * i / sides);
    const rr = radius * randRange(r, 1 - irregularity, 1 + irregularity);
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  return pts.map(p => p.map(v => v.toFixed(2)).join(",")).join(" ");
}

function makeShape(r, family, settings, colors) {
  const { complexity, scale, organicFlow } = settings;
  const x = randRange(r, 0, TILE), y = randRange(r, 0, TILE);
  const size = randRange(r, 18, 45) * (0.35 + scale / 100 * 1.45);
  const rotation = randRange(r, 0, Math.PI * 2);
  const color = colors[Math.floor(r() * colors.length)];
  const type = family === "random"
    ? choose(r, ["blob", "circle", "polygon", "ring", "stripe", "cross", "star"])
    : family === "geometric"
      ? choose(r, ["circle", "polygon", "ring", "stripe", "cross", "star"])
      : family === "organic"
        ? choose(r, ["blob", "blob", "blob", "circle"])
        : choose(r, ["star", "polygon", "cross", "ring", "stripe"]);
  const rot = rotation * 180 / Math.PI;
  if (type === "circle") return `<circle cx="${x}" cy="${y}" r="${size}" fill="${color}"/>`;
  if (type === "ring") return `<circle cx="${x}" cy="${y}" r="${size}" fill="none" stroke="${color}" stroke-width="${Math.max(3,size*.18)}"/>`;
  if (type === "cross") {
    const w = size * .42, h = size * 1.25;
    return `<path d="M ${x-w} ${y-h} H ${x+w} V ${y-w} H ${x+h} V ${y+w} H ${x+w} V ${y+h} H ${x-w} V ${y+w} H ${x-h} V ${y-w} H ${x-w} Z" fill="${color}" transform="rotate(${rot} ${x} ${y})"/>`;
  }
  if (type === "stripe") return `<path d="M ${x-size} ${y-size*.35} L ${x+size} ${y+size*.35}" stroke="${color}" stroke-width="${Math.max(4,size*.35)}" stroke-linecap="round"/>`;
  if (type === "star") {
    const pts = [];
    const n = 4 + Math.floor(complexity / 25);
    for (let i=0;i<n*2;i++){const a=-Math.PI/2+i*Math.PI/n;const rr=i%2?size*.38:size;pts.push(`${x+Math.cos(a)*rr},${y+Math.sin(a)*rr}`);}
    return `<polygon points="${pts.join(" ")}" fill="${color}" transform="rotate(${rot} ${x} ${y})"/>`;
  }
  if (type === "polygon") {
    const sides = 3 + Math.floor(r() * (3 + complexity / 12));
    return `<polygon points="${polygonPoints(r,x,y,size,sides,settings.variation/220,rotation)}" fill="${color}"/>`;
  }
  // Organic closed Bézier blob, with deterministic random control points.
  const k = size * randRange(r, .48, .9);
  const d = `M ${x} ${y-size} C ${x+k} ${y-size} ${x+size} ${y-k} ${x+size} ${y} C ${x+size} ${y+k} ${x+k} ${y+size} ${x} ${y+size} C ${x-k} ${y+size} ${x-size} ${y+k} ${x-size} ${y} C ${x-size} ${y-k} ${x-k} ${y-size} ${x} ${y-size} Z`;
  return `<path d="${d}" fill="${color}" transform="rotate(${rot} ${x} ${y}) scale(${randRange(r,.65,1.35)})"/>`;
}

export function generatePattern(seed, settings, family, bg, fg) {
  const r = mulberry32(hashSeed(seed));
  const count = Math.round(16 + settings.density * 1.35);
  const colors = settings.colorMode === "bw" ? [fg] : [fg, settings.accent || "#7560ff"];
  const shapes = [];
  for (let i=0;i<count;i++) shapes.push(makeShape(r, family, settings, colors));
  // Repeat every base shape in all neighboring cells. This creates a periodic
  // infinite plane, including shapes that cross any of the four tile edges.
  const repeated = [];
  for (const shape of shapes) {
    for (const dx of [-TILE,0,TILE]) for (const dy of [-TILE,0,TILE]) {
      repeated.push(`<g transform="translate(${dx} ${dy})">${shape}</g>`);
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${TILE}" height="${TILE}" viewBox="0 0 ${TILE} ${TILE}"><defs><clipPath id="tile"><rect width="${TILE}" height="${TILE}"/></clipPath></defs><rect width="${TILE}" height="${TILE}" fill="${bg}"/><g clip-path="url(#tile)">${repeated.join("")}</g></svg>`;
  // Fingerprint is based on actual SVG geometry, not seed alone.
  const fingerprint = hashSeed(shapes.join("|")).toString(16);
  return { svg, fingerprint, seed: String(seed), family, createdAt: Date.now() };
}

export function newSeed() {
  const bytes = new Uint32Array(2);
  if (globalThis.crypto?.getRandomValues) crypto.getRandomValues(bytes);
  else { bytes[0] = Math.floor(Math.random()*0xffffffff); bytes[1] = Date.now() >>> 0; }
  return `${bytes[0].toString(16)}${bytes[1].toString(16)}`;
}
