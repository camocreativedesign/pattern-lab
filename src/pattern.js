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

// Generate a single repeat unit and tile it mathematically in both directions.
// Each motif is confined to its own cell; no random scatter or cell collisions.
export function generatePattern(seed, settings, family, bg, fg) {
  const r = mulberry32(hashSeed(seed));
  const styles = {
    random: ["greek","interlock","quatrefoil","wave","scallop","diamond","petal","maze","checker","arch","chain","rosette"],
    geometric: ["greek","diamond","maze","checker","arch","chain"],
    organic: ["interlock","quatrefoil","wave","scallop","petal","rosette"],
    decorative: ["greek","quatrefoil","diamond","petal","maze","rosette"]
  };
  const available = styles[family] || styles.random;
  const requested = settings.motif || "auto";
  const motif = requested === "auto" ? pick(r, available) : requested;
  const density = Math.max(10, Math.min(100, Number(settings.density) || 50)) / 100;
  const scale = Math.max(15, Math.min(100, Number(settings.scale) || 55)) / 100;
  const complexity = Math.max(10, Math.min(100, Number(settings.complexity) || 50));
  const variation = Math.max(0, Math.min(100, Number(settings.variation) || 0)) / 100;
  const cols = Math.max(3, Math.min(10, Math.round(3 + density * 7)));
  const cell = TILE / cols;
  const size = cell * (0.48 + scale * 0.43);
  const stroke = Math.max(1.5, cell * (0.025 + complexity / 1000));
  const twoColor = settings.colorMode !== "bw";
  const ink = fg;
  const accent = twoColor ? (settings.accent || "#7560ff") : fg;
  const light = bg;
  const rotate = variation > 0 ? Math.round((r() - .5) * variation * 16) : 0;
  const detail = Math.max(1, Math.round(complexity / 25));
  const x = cell / 2, y = cell / 2, s = size / 2;
  let body = "";
  const path = (d, color = ink, sw = stroke, fill = "none") => `<path d="${d}" fill="${fill}" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const circle = (cx,cy,rad,fill="none",color=ink,sw=stroke) => `<circle cx="${cx}" cy="${cy}" r="${rad}" fill="${fill}" stroke="${color}" stroke-width="${sw}"/>`;
  const rect = (xx,yy,w,h,fill="none",color=ink,sw=stroke,rx=0) => `<rect x="${xx}" y="${yy}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${color}" stroke-width="${sw}"/>`;

  switch (motif) {
    case "greek": {
      // A compact meander/key motif with generous gutters between repeat units.
      const a=cell*.16,b=cell*.84,k=cell*.31,m=cell*.69;
      body = path(`M ${a} ${b} H ${k} V ${m} H ${m} V ${a} H ${b}`,ink,stroke*1.65)
           + path(`M ${cell*.40} ${cell*.28} H ${cell*.72} V ${cell*.60} H ${cell*.60} V ${cell*.40} H ${cell*.40}`,accent,stroke*.9);
      break;
    }
    case "interlock": {
      // Rounded, four-way flowing shape, kept inside a single repeat cell.
      body = path(`M ${x-s*.86} ${y-s*.35} C ${x-s*.86} ${y-s*.82} ${x-s*.25} ${y-s*.82} ${x-s*.25} ${y-s*.35} C ${x-s*.25} ${y+s*.12} ${x+s*.25} ${y+s*.12} ${x+s*.25} ${y-s*.35} C ${x+s*.25} ${y-s*.82} ${x+s*.86} ${y-s*.82} ${x+s*.86} ${y-s*.35} C ${x+s*.86} ${y+s*.25} ${x+s*.45} ${y+s*.75} ${x} ${y+s*.75} C ${x-s*.45} ${y+s*.75} ${x-s*.86} ${y+s*.25} ${x-s*.86} ${y-s*.35}`,ink,stroke*1.25);
      break;
    }
    case "quatrefoil": {
      const q=s*.36;
      body = [circle(x,y-s*.38,q,ink,ink,0),circle(x+s*.38,y,q,ink,ink,0),circle(x,y+s*.38,q,ink,ink,0),circle(x-s*.38,y,q,ink,ink,0)].join("") + circle(x,y,s*.16,light,light,0);
      break;
    }
    case "wave": {
      body = Array.from({length:detail+2},(_,i)=>{const yy=y-s*.62+i*(s*1.24/(detail+1));return path(`M ${x-s*.88} ${yy} C ${x-s*.44} ${yy-s*.28} ${x+s*.44} ${yy+s*.28} ${x+s*.88} ${yy}`,i%2?accent:ink,stroke*1.25);}).join("");
      break;
    }
    case "scallop": {
      body = Array.from({length:3+detail},(_,i)=>circle(x,y,s*(.82-i*.11),"none",i%2?accent:ink,stroke)).join("");
      break;
    }
    case "diamond": {
      body = rect(x-s*.62,y-s*.62,s*1.24,s*1.24,"none",ink,stroke,0)
        + `<path d="M ${x} ${y-s*.62} L ${x+s*.62} ${y} L ${x} ${y+s*.62} L ${x-s*.62} ${y} Z" fill="${accent}" stroke="${accent}" stroke-width="${stroke*.6}"/>`
        + `<path d="M ${x} ${y-s*.28} L ${x+s*.28} ${y} L ${x} ${y+s*.28} L ${x-s*.28} ${y} Z" fill="${light}"/>`;
      break;
    }
    case "petal": {
      body = Array.from({length:4},(_,i)=>`<ellipse cx="${x}" cy="${y-s*.42}" rx="${s*.23}" ry="${s*.42}" fill="${ink}" transform="rotate(${i*90} ${x} ${y})"/>`).join("") + circle(x,y,s*.17,light,light,0);
      break;
    }
    case "maze": {
      const a=cell*.18,b=cell*.82,c=cell*.34,d=cell*.66;
      body = path(`M ${a} ${a} H ${b} V ${c} H ${c} V ${d} H ${d} V ${b} H ${a} Z`,ink,stroke*1.4)
        + path(`M ${cell*.42} ${cell*.42} H ${cell*.58} V ${cell*.58} H ${cell*.42} Z`,accent,stroke);
      break;
    }
    case "checker": {
      const n=4, w=cell*.64/n, ox=x-cell*.32, oy=y-cell*.32;
      body = Array.from({length:n*n},(_,i)=>{const row=Math.floor(i/n),col=i%n;return (row+col)%2===0?rect(ox+col*w,oy+row*w,w,w,ink,ink,0):"";}).join("");
      break;
    }
    case "arch": {
      body = Array.from({length:3+detail},(_,i)=>{const rr=s*(.88-i*.13);return path(`M ${x-rr} ${y+s*.52} V ${y} A ${rr} ${rr} 0 0 1 ${x+rr} ${y} V ${y+s*.52}`,i%2?accent:ink,stroke*1.2);}).join("");
      break;
    }
    case "chain": {
      body = rect(x-s*.78,y-s*.42,s*.95,s*.84,"none",ink,stroke*1.5,s*.4)
        + rect(x-s*.17,y-s*.42,s*.95,s*.84,"none",accent,stroke*1.5,s*.4);
      break;
    }
    case "rosette": {
      body = Array.from({length:8},(_,i)=>`<ellipse cx="${x}" cy="${y-s*.37}" rx="${s*.16}" ry="${s*.38}" fill="${ink}" transform="rotate(${i*45} ${x} ${y})"/>`).join("") + circle(x,y,s*.18,light,light,0);
      break;
    }
    default: body = rect(x-s*.55,y-s*.55,s*1.1,s*1.1,"none",ink,stroke,0);
  }

  // Each cell is a repeatable motif. Half-drop and brick use a two-cell repeat block.
  const composition = settings.layout || "grid";
  let patternWidth = cell, patternHeight = cell, units = `<g transform="rotate(${rotate} ${x} ${y})">${body}</g>`;
  if (composition === "half-drop" || composition === "brick" || composition === "diagonal") {
    patternWidth = cell * 2; patternHeight = cell * 2;
    const angle2 = composition === "diagonal" ? rotate + 12 : rotate;
    units = `<g transform="translate(0 0)"><g transform="rotate(${rotate} ${x} ${y})">${body}</g></g><g transform="translate(${cell} 0)"><g transform="rotate(${rotate} ${x} ${y})">${body}</g></g><g transform="translate(${composition === "half-drop" ? cell/2 : 0} ${cell})"><g transform="rotate(${angle2} ${x} ${y})">${body}</g></g><g transform="translate(${composition === "half-drop" ? cell*1.5 : cell} ${cell})"><g transform="rotate(${angle2} ${x} ${y})">${body}</g></g>`;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${TILE}" height="${TILE}" viewBox="0 0 ${TILE} ${TILE}"><defs><pattern id="repeat" width="${patternWidth}" height="${patternHeight}" patternUnits="userSpaceOnUse">${units}</pattern></defs><rect width="${TILE}" height="${TILE}" fill="${bg}"/><rect width="${TILE}" height="${TILE}" fill="url(#repeat)"/></svg>`;
  const fingerprint = hashSeed([motif,composition,cols,scale,complexity,variation,seed].join("|")).toString(16);
  return { svg, fingerprint, seed: String(seed), family, motif, layout: composition, createdAt: Date.now() };
}

export function newSeed() {
  const bytes = new Uint32Array(2);
  if (globalThis.crypto?.getRandomValues) globalThis.crypto.getRandomValues(bytes);
  else { bytes[0] = Math.floor(Math.random()*0xffffffff); bytes[1] = Date.now() >>> 0; }
  return `${bytes[0].toString(16)}${bytes[1].toString(16)}`;
}
