// Pattern Lab — deterministic, tileable vector pattern engine.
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
const range = (r, a, b) => a + r() * (b - a);
const pick = (r, values) => values[Math.floor(r() * values.length)];
const esc = (value) => String(value).replace(/[^a-zA-Z0-9_-]/g, "");

function polygon(cx, cy, radius, sides, rotation = 0, inner = null) {
  const points = [];
  for (let i = 0; i < sides; i++) {
    const a = rotation + i * Math.PI * 2 / sides;
    points.push(`${(cx + Math.cos(a) * radius).toFixed(2)},${(cy + Math.sin(a) * radius).toFixed(2)}`);
    if (inner) {
      const b = a + Math.PI / sides;
      points.push(`${(cx + Math.cos(b) * inner).toFixed(2)},${(cy + Math.sin(b) * inner).toFixed(2)}`);
    }
  }
  return points.join(" ");
}

function motifMarkup(r, type, x, y, size, color, secondary, complexity) {
  const s = size, sw = Math.max(2.5, s * .055), rot = range(r, -18, 18);
  const group = (body) => `<g transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rot.toFixed(2)})">${body}</g>`;
  if (type === "flower") {
    const petals = 5 + Math.floor(r() * 4), petalsSvg = [];
    for (let i = 0; i < petals; i++) {
      const a = i * 360 / petals;
      petalsSvg.push(`<ellipse cx="0" cy="${-s * .47}" rx="${s * .19}" ry="${s * .34}" fill="${color}" transform="rotate(${a})"/>`);
    }
    return group(`${petalsSvg.join("")}<circle r="${s * .19}" fill="${secondary}"/>`);
  }
  if (type === "leaves") {
    const d = `M 0 ${-s} C ${s*.9} ${-s*.45} ${s*.72} ${s*.5} 0 ${s} C ${-s*.72} ${s*.5} ${-s*.9} ${-s*.45} 0 ${-s} Z`;
    return group(`<path d="${d}" fill="${color}"/><path d="M 0 ${-s*.78} Q ${s*.12} 0 0 ${s*.78}" fill="none" stroke="${secondary}" stroke-width="${sw}" />`);
  }
  if (type === "arches") {
    const lines = [];
    const n = 3 + Math.floor(complexity / 30);
    for (let i = 0; i < n; i++) {
      const rr = s * (1 - i / (n + 1) * .72);
      lines.push(`<path d="M ${-rr} ${s*.58} V 0 A ${rr} ${rr} 0 0 1 ${rr} 0 V ${s*.58}" fill="none" stroke="${i % 2 ? secondary : color}" stroke-width="${sw}" />`);
    }
    return group(lines.join(""));
  }
  if (type === "diamonds") {
    return group(`<polygon points="${polygon(0,0,s,4,Math.PI/4)}" fill="${color}"/><polygon points="${polygon(0,0,s*.62,4,Math.PI/4)}" fill="${secondary}"/><polygon points="${polygon(0,0,s*.27,4,Math.PI/4)}" fill="${color}"/>`);
  }
  if (type === "waves") {
    const paths = [];
    for (let i = -2; i <= 2; i++) {
      const yy = i * s * .32;
      paths.push(`<path d="M ${-s} ${yy} C ${-s*.5} ${yy-s*.42} ${s*.5} ${yy+s*.42} ${s} ${yy}" fill="none" stroke="${i % 2 ? secondary : color}" stroke-width="${sw}" stroke-linecap="round"/>`);
    }
    return group(paths.join(""));
  }
  if (type === "scallops") {
    const arcs = [];
    for (let i = 0; i < 4; i++) {
      const rr = s * (1 - i * .19);
      arcs.push(`<circle r="${rr}" fill="none" stroke="${i % 2 ? secondary : color}" stroke-width="${sw}"/>`);
    }
    return group(arcs.join(""));
  }
  if (type === "starburst") {
    const points = polygon(0,0,s,8,Math.PI/8,s*.42);
    return group(`<polygon points="${points}" fill="${color}"/><circle r="${s*.15}" fill="${secondary}"/>`);
  }
  if (type === "terrazzo") {
    const pieces = [];
    for (let i = 0; i < 7; i++) {
      const px = range(r,-s*.65,s*.65), py = range(r,-s*.65,s*.65), rr = range(r,s*.12,s*.34);
      pieces.push(`<polygon points="${polygon(px,py,rr,3+Math.floor(r()*3),range(r,0,6))}" fill="${i%3===0?secondary:color}" opacity="${range(r,.65,1).toFixed(2)}"/>`);
    }
    return group(pieces.join(""));
  }
  if (type === "chain") {
    return group(`<ellipse cx="${-s*.32}" cy="0" rx="${s*.47}" ry="${s*.72}" fill="none" stroke="${color}" stroke-width="${sw*2.2}"/><ellipse cx="${s*.32}" cy="0" rx="${s*.47}" ry="${s*.72}" fill="none" stroke="${secondary}" stroke-width="${sw*2.2}"/>`);
  }
  if (type === "grid") {
    const lines = [];
    for (let i=-2;i<=2;i++) {
      lines.push(`<path d="M ${i*s*.35} ${-s} V ${s} M ${-s} ${i*s*.35} H ${s}" stroke="${color}" stroke-width="${sw*.8}" fill="none"/>`);
    }
    return group(`${lines.join("")}<circle r="${s*.12}" fill="${secondary}"/>`);
  }
  if (type === "checker") {
    const blocks = [];
    const n = 4;
    for (let row=0;row<n;row++) for (let col=0;col<n;col++) {
      if ((row+col)%2===0) blocks.push(`<rect x="${-s+col*s*2/n}" y="${-s+row*s*2/n}" width="${s*2/n}" height="${s*2/n}" fill="${color}"/>`);
    }
    return group(blocks.join(""));
  }
  if (type === "stripes") {
    const lines = [];
    for (let i=-3;i<=3;i++) lines.push(`<path d="M ${-s} ${i*s*.3} L ${s} ${i*s*.3}" stroke="${i%2?secondary:color}" stroke-width="${sw*2}" />`);
    return group(lines.join(""));
  }
  // Geometric fallback: varied solid and outlined forms rather than generic blobs.
  const sides = 3 + Math.floor(r()*6);
  return group(`<polygon points="${polygon(0,0,s,sides,range(r,0,6))}" fill="${color}"/><polygon points="${polygon(0,0,s*.48,sides,range(r,0,6))}" fill="${secondary}"/>`);
}

export function generatePattern(seed, settings, family, bg, fg) {
  const r = mulberry32(hashSeed(seed));
  const familyStyles = {
    random: ["flower","leaves","arches","diamonds","waves","scallops","starburst","terrazzo","chain","grid","checker","stripes"],
    geometric: ["diamonds","arches","grid","checker","starburst","scallops","chain","stripes"],
    organic: ["flower","leaves","waves","scallops","terrazzo"],
    decorative: ["flower","leaves","arches","starburst","chain","diamonds"]
  };
  const available = familyStyles[family] || familyStyles.random;
  const requested = settings.motif || "auto";
  const type = requested === "auto" ? pick(r, available) : requested;
  const density = Math.max(10, Math.min(100, Number(settings.density) || 50)) / 100;
  const scale = Math.max(15, Math.min(100, Number(settings.scale) || 50)) / 100;
  const complexity = Math.max(10, Math.min(100, Number(settings.complexity) || 50));
  const variation = Math.max(0, Math.min(100, Number(settings.variation) || 0)) / 100;
  const layout = settings.layout && settings.layout !== "auto" ? settings.layout : pick(r, ["tossed","grid","diagonal","rows","medallion","bands"]);
  const count = Math.round(8 + density * 46);
  const secondary = settings.colorMode === "bw" ? bg : (settings.accent || "#7560ff");
  const baseSize = 16 + scale * 48;
  const shapes = [];
  const cols = Math.max(2, Math.ceil(Math.sqrt(count * (TILE / 600))));
  const rows = Math.ceil(count / cols);
  const cellW = TILE / cols, cellH = TILE / rows;

  for (let i = 0; i < count; i++) {
    let x, y;
    const row = Math.floor(i / cols), col = i % cols;
    if (layout === "grid") {
      x = (col + .5) * cellW + range(r, -cellW * .08, cellW * .08);
      y = (row + .5) * cellH + range(r, -cellH * .08, cellH * .08);
    } else if (layout === "diagonal") {
      const step = TILE / Math.max(3, Math.ceil(Math.sqrt(count)));
      x = (i * step * 1.35) % TILE;
      y = (i * step * .78 + range(r, -step * .18, step * .18)) % TILE;
    } else if (layout === "rows") {
      x = (col + .5) * cellW + range(r, -cellW * .24, cellW * .24);
      y = (row + .5) * cellH + range(r, -cellH * .08, cellH * .08);
    } else if (layout === "medallion") {
      const angle = i * 2.399963 + range(r, -.12, .12);
      const radius = Math.sqrt((i + .5) / count) * TILE * .43;
      x = TILE / 2 + Math.cos(angle) * radius;
      y = TILE / 2 + Math.sin(angle) * radius;
    } else if (layout === "bands") {
      x = range(r, 0, TILE);
      y = ((row + .5) / rows) * TILE + range(r, -cellH * .18, cellH * .18);
    } else {
      x = range(r, 0, TILE);
      y = range(r, 0, TILE);
    }
    const sizeJitter = .78 + r() * (.44 + variation * .8);
    const size = baseSize * sizeJitter;
    const angle = range(r, -1, 1) * (8 + variation * 82);
    const color = settings.colorMode === "bw" ? fg : (r() < .5 ? fg : secondary);
    const alt = color === fg ? secondary : fg;
    const motifType = variation > .48 && r() < variation * .34 ? pick(r, available) : type;
    const markup = motifMarkup(r, motifType, x, y, size, color, alt, complexity);
    shapes.push(markup.replace(/rotate\((-?[0-9.]+)\)/, (_, old) => `rotate(${(Number(old) + angle).toFixed(2)})`));
  }

  const repeated = [];
  for (const shape of shapes) {
    for (const dx of [-TILE, 0, TILE]) for (const dy of [-TILE, 0, TILE]) {
      repeated.push(`<g transform="translate(${dx} ${dy})">${shape}</g>`);
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${TILE}" height="${TILE}" viewBox="0 0 ${TILE} ${TILE}"><defs><clipPath id="pattern-tile"><rect width="${TILE}" height="${TILE}"/></clipPath></defs><rect width="${TILE}" height="${TILE}" fill="${bg}"/><g clip-path="url(#pattern-tile)">${repeated.join("")}</g></svg>`;
  const fingerprint = hashSeed([type,layout,settings.density,settings.scale,settings.complexity,settings.variation,shapes.join("|")].join("~")).toString(16);
  return { svg, fingerprint, seed: String(seed), family, motif: type, layout, createdAt: Date.now() };
}

export function newSeed() {
  const bytes = new Uint32Array(2);
  if (globalThis.crypto?.getRandomValues) globalThis.crypto.getRandomValues(bytes);
  else { bytes[0] = Math.floor(Math.random()*0xffffffff); bytes[1] = Date.now() >>> 0; }
  return `${bytes[0].toString(16)}${bytes[1].toString(16)}`;
}
