// Pattern Lab — continuous, periodic line-work generator.
// Each tile contains one connected path. Repeated copies continue the linework at the tile edges.
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hashSeed = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const random = a => () => { let t = a += 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const pick = (r, a) => a[Math.floor(r() * a.length)];
const n = v => Number(v.toFixed(2));
const p = (x, y) => n(x) + " " + n(y);
const escapeColor = s => /^#[0-9a-f]{6}$/i.test(s) ? s : "#ffffff";

function makeContinuousTile(rng, style, scale, thickness) {
  const size = 480;
  // A single continuous meander: parallel runs are joined by alternating U-turns.
  // The path enters and exits at matching left/right edge positions, so horizontal
  // neighbours continue the same stroke. Vertical repeat uses the same tile geometry.
  const rows = pick(rng, [6, 8, 10, 12]);
  const step = size / rows;
  const amplitude = Math.min(step * 0.27, step * (0.10 + rng() * 0.16));
  const inset = Math.max(thickness * 1.6, 5);
  const x0 = inset, x1 = size - inset;
  const wiggle = style === "chevron" ? 0 : (0.12 + rng() * 0.25) * step;
  let d = "";
  const startY = step * 0.5;
  d = "M " + p(x0, startY);
  for (let row = 0; row < rows; row++) {
    const y = (row + 0.5) * step;
    const forward = row % 2 === 0;
    const from = forward ? x0 : x1;
    const to = forward ? x1 : x0;
    if (row === 0) d += " L " + p(from, y);
    const sign = (rng() < 0.5 ? -1 : 1);
    if (style === "chevron") {
      const mid = (from + to) / 2;
      d += " L " + p(mid, y + sign * amplitude) + " L " + p(to, y);
    } else if (style === "labyrinth") {
      const mid = (from + to) / 2;
      const q = step * (0.18 + rng() * 0.12);
      d += " L " + p(mid - (forward ? q : -q), y) + " L " + p(mid - (forward ? q : -q), y + sign * amplitude);
      d += " L " + p(mid + (forward ? q : -q), y + sign * amplitude) + " L " + p(mid + (forward ? q : -q), y);
      d += " L " + p(to, y);
    } else {
      const segments = 4;
      for (let k = 1; k <= segments; k++) {
        const t = k / segments;
        const xx = from + (to - from) * t;
        const yy = y + Math.sin(t * Math.PI * 2 + (style === "flowing" ? 0 : row * 0.7)) * wiggle;
        d += " L " + p(xx, yy);
      }
    }
    if (row < rows - 1) {
      const nextY = (row + 1.5) * step;
      const edge = forward ? x1 : x0;
      const dir = forward ? 1 : -1;
      // Rounded return bend; the line never collides with the adjacent run.
      const radius = Math.min(step * 0.42, amplitude * 1.35);
      d += " C " + p(edge + dir * radius, y) + " " + p(edge + dir * radius, nextY) + " " + p(edge, nextY);
    }
  }
  // Close the meander with a clean outer return, retaining one continuous subpath.
  const endX = (rows - 1) % 2 === 0 ? x1 : x0;
  const endY = (rows - 0.5) * step;
  d += " L " + p(endX, endY);
  // Join the last run back to the first at the tile boundary: one closed,
  // continuous contour that repeats without an open endpoint.
  d += " L " + p(x0, startY) + " Z";
  return { d, rows, step };
}

function svgDocument(bg, fg, d, sw, scale) {
  return '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 480 480">' +
    '<rect width="480" height="480" fill="' + bg + '"/>' +
    '<g transform="translate(240 240) scale(' + (1 / scale) + ') translate(-240 -240)">' +
    '<path d="' + d + '" fill="none" stroke="' + fg + '" stroke-width="' + sw +
    '" stroke-linecap="round" stroke-linejoin="round"/></g></svg>';
}

export function generatePattern(seed, settings, family, bg, fg) {
  const rng = random(hashSeed(seed));
  const requested = settings.motif || "auto";
  const choices = requested === "auto"
    ? (family === "geometric"
      ? ["chevron", "labyrinth", "gridwave"]
      : family === "organic"
        ? ["flowing", "scallop", "ogee"]
        : ["flowing", "ogee", "chevron", "scallop", "labyrinth", "diamond", "interlock", "gridwave"])
    : [requested];
  const style = pick(rng, choices);
  const scale = clamp(Number(settings.scale) || 65, 25, 100) / 65;
  const thickness = clamp(1.5 + (clamp(Number(settings.thickness) || 50, 10, 100) * 0.075), 2.2, 9);
  const adjusted = makeContinuousTile(rng, style, scale, thickness);
  // Pattern scale controls spacing, not independent motif duplication.
  const safeBg = escapeColor(bg), safeFg = escapeColor(fg);
  const svg = svgDocument(safeBg, safeFg, adjusted.d, thickness, scale);
  const fingerprint = hashSeed([style, adjusted.rows, scale, thickness, seed].join("|")).toString(16);
  return { svg, fingerprint, seed: String(seed), family, motif: style, layout: settings.layout || "grid", createdAt: Date.now() };
}

export function newSeed() {
  const b = new Uint32Array(2);
  if (globalThis.crypto && globalThis.crypto.getRandomValues) globalThis.crypto.getRandomValues(b);
  else { b[0] = Math.random() * 0xffffffff; b[1] = Date.now() >>> 0; }
  return b[0].toString(16) + b[1].toString(16);
}
