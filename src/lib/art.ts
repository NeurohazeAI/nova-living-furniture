/**
 * Built-in furniture illustrations.
 *
 * Why this exists: the Claude Artifacts preview cannot load remote photos, so the demo ships with its own
 * vector artwork. Every image field in the app accepts three kinds of value:
 *   1. `art:sofa?v=studio&c=sage&w=oak&bg=ivory`  -> generated here (demo artwork)
 *   2. `data:image/...`                            -> an uploaded, compressed image
 *   3. `https://...`                               -> a hosted photo URL
 * Replace the `art:` references in `data/seed.ts` with real photos when you customise the site.
 */

export type ArtKind =
  | 'sofa' | 'cornerSofa' | 'chair' | 'bed' | 'dining' | 'coffee' | 'wardrobe' | 'tv'
  | 'side' | 'recliner' | 'outdoor' | 'shelf' | 'vases' | 'lamp';
export type ArtScene = 'living' | 'bedroom' | 'dining' | 'promo' | 'showroom' | 'terrace';

/* ---------- colour helpers ---------- */
const FABRICS: Record<string, string> = {
  ivory: '#E7DFD0', oat: '#D6C9B0', sage: '#8C9A7D', olive: '#68735D', charcoal: '#3E403C', camel: '#B5895A',
  navy: '#34445C', blush: '#D8B9AC', cream: '#F0EADC', terracotta: '#B5694B', stone: '#BDB6A8', cognac: '#8E5733',
  black: '#262624', white: '#F3EFE6', marble: '#EEEBE4',
};
const WOODS: Record<string, string> = {
  oak: '#BE9361', walnut: '#6D4B34', ash: '#D1B98F', ebony: '#2B2A27', white: '#E9E3D6', brass: '#B89B72', rattan: '#B38D58',
};
const BACKDROPS: Record<string, string> = {
  ivory: '#ECE5D8', sand: '#E6DAC6', sage: '#D9DDCB', stone: '#E1DED5', olive: '#CDD2BE', blush: '#EAD9D0', dusk: '#CFC9BB', sky: '#DCE3DD',
};

const hex2rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const rgb2hex = (r: number, g: number, b: number) =>
  '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (a: string, b: string, t: number) => {
  const A = hex2rgb(a), B = hex2rgb(b);
  return rgb2hex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
};
const lighten = (h: string, t: number) => mix(h, '#ffffff', t);
const darken = (h: string, t: number) => mix(h, '#1b1a17', t);

interface Pal { l: string; m: string; d: string; dd: string }
const pal = (hex: string): Pal => ({ l: lighten(hex, 0.2), m: hex, d: darken(hex, 0.2), dd: darken(hex, 0.42) });
const colourHex = (name: string, fallback: string) => FABRICS[name] || WOODS[name] || (/^#[0-9a-f]{6}$/i.test(name) ? name : fallback);

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const hashStr = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

/* ---------- drawing context ---------- */
class Ctx {
  defs = '';
  n = 0;
  rnd: () => number;
  constructor(seed: number) { this.rnd = rng(seed); }
  id() { return 'i' + this.n++; }
  v(a: string, b: string) {
    const id = this.id();
    this.defs += `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
    return `url(#${id})`;
  }
  h(a: string, b: string) {
    const id = this.id();
    this.defs += `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
    return `url(#${id})`;
  }
  radial(inner: string, outer: string, io = 1, oo = 0) {
    const id = this.id();
    this.defs += `<radialGradient id="${id}"><stop offset="0" stop-color="${inner}" stop-opacity="${io}"/><stop offset="1" stop-color="${outer}" stop-opacity="${oo}"/></radialGradient>`;
    return `url(#${id})`;
  }
  pattern(inner: string, w: number, h: number, transform = '') {
    const id = this.id();
    this.defs += `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse" ${transform ? `patternTransform="${transform}"` : ''}>${inner}</pattern>`;
    return `url(#${id})`;
  }
}

const rr = (x: number, y: number, w: number, h: number, r: number, fill: string, extra = '') =>
  `<rect x="${+x.toFixed(1)}" y="${+y.toFixed(1)}" width="${+w.toFixed(1)}" height="${+h.toFixed(1)}" rx="${r}" fill="${fill}" ${extra}/>`;
const line = (x1: number, y1: number, x2: number, y2: number, stroke: string, w = 2, extra = '') =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
const poly = (pts: number[][], fill: string, extra = '') =>
  `<polygon points="${pts.map((p) => p.join(',')).join(' ')}" fill="${fill}" ${extra}/>`;
const tapered = (x1: number, y1: number, x2: number, y2: number, w1: number, w2: number, fill: string) =>
  poly([[x1 - w1 / 2, y1], [x1 + w1 / 2, y1], [x2 + w2 / 2, y2], [x2 - w2 / 2, y2]], fill);

interface Opts { fab: Pal; wood: Pal; accent: Pal; room: boolean }

/* ---------- furniture (local coordinates: x centred on 0, floor at y = 0, up is negative) ---------- */
function sofaBody(c: Ctx, o: Opts, w: number, o2: { rightArm?: boolean; wicker?: boolean; pillows?: boolean } = {}) {
  const { fab: p, wood } = o;
  const h = w / 2;
  const rightArm = o2.rightArm !== false;
  let frame: string;
  let frameDark: string;
  if (o2.wicker) {
    const weave = c.pattern(`<rect width="12" height="12" fill="${wood.m}"/><path d="M0 6H12M6 0V12" stroke="${wood.dd}" stroke-width="2" opacity=".55"/><path d="M0 0L12 12" stroke="${wood.l}" stroke-width="1" opacity=".5"/>`, 12, 12, 'rotate(30)');
    frame = weave; frameDark = weave;
  } else { frame = c.v(p.m, p.d); frameDark = c.v(p.d, p.dd); }
  const legFill = o2.wicker ? '#2E2E2B' : wood.m;
  let s = '';
  s += tapered(-h + 52, -30, -h + 44, 0, 14, 9, legFill) + tapered(h - 52, -30, h - 44, 0, 14, 9, legFill);
  s += rr(-h + 34, -258, w - 68, 180, 28, frameDark);
  s += rr(-h + 10, -94, w - 20, 68, 12, frame);
  const seatW = w - 150 - (rightArm ? 0 : -74);
  const x0 = -h + 74;
  const n = 3;
  const cw = seatW / n;
  const cush = (a: string, b: string) => c.v(a, b);
  for (let i = 0; i < n; i++) {
    const x = x0 + i * cw;
    s += rr(x + 2, -144, cw - 4, 54, 16, cush(p.l, p.m));
    s += line(x + 14, -140, x + cw - 14, -140, lighten(p.l, 0.45), 2, 'opacity=".7"');
  }
  for (let i = 0; i < n; i++) {
    const x = x0 + i * cw;
    s += rr(x + 5, -244, cw - 10, 104, 24, cush(p.l, p.m));
    s += rr(x + 5, -244, cw - 10, 104, 24, 'none', `stroke="${p.dd}" stroke-opacity=".12" stroke-width="1.5"`);
    s += line(x + cw / 2, -228, x + cw / 2, -156, p.d, 1.5, 'opacity=".22" stroke-dasharray="3 5"');
  }
  s += rr(-h, -196, 76, 170, 32, c.h(p.l, p.d));
  s += rr(-h + 8, -190, 14, 120, 7, 'rgba(255,255,255,.18)');
  if (rightArm) {
    s += rr(h - 76, -196, 76, 170, 32, c.h(p.m, p.dd));
    s += rr(h - 22, -190, 10, 120, 5, 'rgba(255,255,255,.12)');
  }
  if (o2.pillows !== false) {
    const a = o.accent;
    s += `<g transform="rotate(-8 ${-h + 150} -170)">${rr(-h + 100, -214, 96, 90, 18, c.v(a.l, a.m))}${line(-h + 108, -170, -h + 188, -170, a.dd, 1.2, 'opacity=".25"')}</g>`;
    s += `<g transform="rotate(7 ${h - 150} -176)">${rr(h - 200, -218, 98, 92, 18, c.v(lighten(a.m, 0.3), a.l))}</g>`;
  }
  return s;
}

function cornerSofa(c: Ctx, o: Opts) {
  const p = o.fab;
  let s = `<g transform="translate(-60 0)">${sofaBody(c, o, 600, { rightArm: false })}</g>`;
  const x = 8, w = 346;
  s += rr(x, -88, w, 78, 12, c.v(p.m, p.dd));
  s += rr(x + 4, -140, w - 8, 60, 18, c.v(p.l, p.m));
  s += line(x + 20, -135, x + w - 20, -135, lighten(p.l, 0.5), 2, 'opacity=".6"');
  s += rr(x + w - 18, -160, 30, 150, 14, c.h(p.m, p.dd));
  s += tapered(x + 30, -10, x + 26, 12, 14, 9, o.wood.m) + tapered(x + w - 30, -10, x + w - 26, 12, 14, 9, o.wood.m);
  return s;
}

function chair(c: Ctx, o: Opts) {
  const { fab: p, wood } = o;
  let s = '';
  s += tapered(-70, -150, -100, 0, 15, 9, wood.d) + tapered(70, -150, 100, 0, 15, 9, wood.d);
  s += tapered(-36, -160, -52, -6, 12, 8, wood.dd) + tapered(36, -160, 52, -6, 12, 8, wood.dd);
  s += `<path d="M-128 -184 C-142 -330 -88 -388 0 -388 C88 -388 142 -330 128 -184 Z" fill="${c.v(p.m, p.d)}"/>`;
  s += `<path d="M-100 -192 C-110 -310 -68 -360 0 -360 C68 -360 110 -310 100 -192 Z" fill="${c.v(p.l, p.m)}"/>`;
  s += `<path d="M-60 -350 C-30 -362 30 -362 60 -350" stroke="rgba(255,255,255,.5)" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  s += rr(-126, -204, 252, 56, 22, c.v(p.l, p.m));
  s += rr(-126, -204, 252, 56, 22, 'none', `stroke="${p.dd}" stroke-opacity=".14" stroke-width="1.5"`);
  s += line(-90, -196, 90, -196, lighten(p.l, 0.5), 2, 'opacity=".7"');
  s += rr(-118, -152, 236, 14, 6, c.v(p.d, p.dd));
  return s;
}

function bed(c: Ctx, o: Opts) {
  const { fab: p, wood } = o;
  const linen = pal('#EFE9DC');
  let s = '';
  s += tapered(-320, -50, -326, 0, 22, 16, wood.d) + tapered(320, -50, 326, 0, 22, 16, wood.d);
  s += rr(-352, -430, 704, 330, 22, c.v(p.m, p.d));
  for (let i = 0; i < 9; i++) {
    const x = -352 + (704 / 9) * i;
    s += rr(x + 4, -420, 704 / 9 - 8, 304, 18, c.v(p.l, p.m));
    s += line(x + 704 / 18, -400, x + 704 / 18, -140, 'rgba(255,255,255,.22)', 3);
  }
  s += rr(-356, -438, 712, 20, 10, c.h(wood.l, wood.m));
  s += rr(-340, -196, 680, 92, 14, c.v(linen.l, linen.d));
  s += `<g transform="rotate(-2 -150 -250)">${rr(-300, -286, 250, 96, 36, c.v('#FBF8F1', '#E4DDCE'))}${line(-280, -240, -70, -240, '#CFC7B5', 1.5, 'opacity=".7"')}</g>`;
  s += `<g transform="rotate(2 150 -250)">${rr(50, -286, 250, 96, 36, c.v('#FBF8F1', '#E4DDCE'))}</g>`;
  s += `<g transform="rotate(-6 0 -230)">${rr(-80, -250, 160, 66, 22, c.v(o.accent.l, o.accent.m))}</g>`;
  s += rr(-340, -190, 680, 112, 18, c.v(linen.l, mix(linen.m, p.m, 0.28)));
  s += rr(-340, -190, 680, 34, 14, 'rgba(255,255,255,.35)');
  s += rr(-340, -128, 680, 26, 6, c.h(o.accent.m, o.accent.d));
  s += rr(-352, -104, 704, 74, 12, c.v(p.m, p.dd));
  s += line(-330, -98, 330, -98, 'rgba(255,255,255,.2)', 2);
  return s;
}

function dining(c: Ctx, o: Opts) {
  const { fab: p, wood } = o;
  let s = '';
  for (const cx of [-190, 190]) {
    s += tapered(cx - 66, -200, cx - 76, 0, 12, 8, wood.dd) + tapered(cx + 66, -200, cx + 76, 0, 12, 8, wood.dd);
    s += rr(cx - 84, -398, 168, 196, 30, c.v(p.m, p.d));
    s += rr(cx - 70, -384, 140, 160, 24, c.v(p.l, p.m));
    s += rr(cx - 88, -226, 176, 34, 12, c.v(p.m, p.d));
  }
  s += tapered(-262, -268, -262, 0, 24, 18, wood.d) + tapered(262, -268, 262, 0, 24, 18, wood.d);
  s += rr(-250, -22, 500, 10, 4, c.h(wood.d, wood.dd));
  s += rr(-318, -296, 636, 30, 6, c.v(wood.m, wood.d));
  s += poly([[-326, -296], [326, -296], [292, -326], [-292, -326]], c.v(wood.l, wood.m));
  s += line(-300, -314, 300, -314, 'rgba(255,255,255,.35)', 1.5);
  s += line(-290, -306, 310, -306, wood.d, 1, 'opacity=".25"');
  // table decor
  s += `<path d="M-40 -326 C-52 -350 -50 -374 -42 -392 L-24 -392 C-18 -374 -20 -350 -32 -326 Z" fill="${c.v('#EFE9DC', '#CFC6B2')}"/>`;
  s += line(-33, -392, -48, -450, o.accent.d, 2) + line(-33, -392, -20, -460, o.accent.d, 2) + line(-33, -392, -6, -440, o.accent.d, 2);
  for (const [x, y] of [[-48, -450], [-20, -460], [-6, -440], [-42, -420]]) s += `<ellipse cx="${x}" cy="${y}" rx="7" ry="13" fill="${o.accent.m}" transform="rotate(${x * 2} ${x} ${y})"/>`;
  s += `<ellipse cx="90" cy="-330" rx="46" ry="8" fill="#F6F2E9"/><ellipse cx="90" cy="-332" rx="30" ry="5" fill="#E7E0D0"/>`;
  return s;
}

function coffee(c: Ctx, o: Opts) {
  const r = c.rnd;
  const brass = pal(WOODS.brass);
  let s = '';
  s += tapered(-170, -128, -208, 0, 18, 12, c.h(brass.l, brass.d)) + tapered(170, -128, 208, 0, 18, 12, c.h(brass.d, brass.l));
  s += tapered(-56, -118, -70, -10, 14, 10, brass.dd) + tapered(70, -118, 90, -10, 14, 10, brass.dd);
  s += `<ellipse cx="0" cy="-58" rx="196" ry="38" fill="none" stroke="${c.h(brass.l, brass.d)}" stroke-width="8"/>`;
  s += `<path d="M-262 -150 v22 a262 64 0 0 0 524 0 v-22 z" fill="${c.v('#D9D4C8', '#B8B2A3')}"/>`;
  const clip = c.id();
  c.defs += `<clipPath id="${clip}"><ellipse cx="0" cy="-150" rx="262" ry="64"/></clipPath>`;
  s += `<ellipse cx="0" cy="-150" rx="262" ry="64" fill="${c.v('#FAF8F3', '#E6E2D8')}"/>`;
  s += `<g clip-path="url(#${clip})">`;
  for (let i = 0; i < 9; i++) {
    const x1 = -260 + r() * 520, y1 = -214 + r() * 40, x2 = x1 + (r() - 0.5) * 260, y2 = -86 - r() * 20;
    const cx1 = x1 + (r() - 0.5) * 140, cy1 = (y1 + y2) / 2 + (r() - 0.5) * 30;
    s += `<path d="M${x1} ${y1} Q${cx1} ${cy1} ${x2} ${y2}" fill="none" stroke="#8D8A82" stroke-width="${(0.8 + r() * 2.4).toFixed(1)}" opacity="${(0.22 + r() * 0.3).toFixed(2)}"/>`;
  }
  s += `<ellipse cx="-80" cy="-166" rx="150" ry="22" fill="#fff" opacity=".35"/></g>`;
  s += `<ellipse cx="0" cy="-150" rx="262" ry="64" fill="none" stroke="rgba(0,0,0,.08)" stroke-width="2"/>`;
  // books + cup
  s += rr(-110, -178, 130, 14, 2, '#3D3F3A') + rr(-102, -192, 118, 14, 2, o.accent.m) + rr(-96, -204, 104, 12, 2, '#EFE9DC');
  s += `<ellipse cx="116" cy="-170" rx="30" ry="8" fill="#F4F0E6"/><path d="M86 -170 v-30 h60 v30 a30 8 0 0 1 -60 0z" fill="${c.h('#F6F2E8', '#D8D1C0')}"/>`;
  return s;
}

function wardrobe(c: Ctx, o: Opts) {
  const { wood } = o;
  let s = '';
  s += rr(-204, -26, 408, 26, 3, wood.dd);
  s += rr(-206, -548, 412, 530, 5, c.h(wood.l, wood.m));
  const dw = 400 / 3;
  const grain = c.pattern(`<path d="M3 0V80M11 0V80M19 0V80" stroke="${wood.dd}" stroke-width="1" opacity=".13"/>`, 24, 80);
  for (let i = 0; i < 3; i++) {
    const x = -200 + i * dw;
    s += rr(x + 3, -538, dw - 6, 506, 4, c.v(i === 1 ? lighten(wood.m, 0.06) : wood.m, wood.d), `stroke="${wood.dd}" stroke-opacity=".5" stroke-width="2"`);
    s += rr(x + 3, -538, dw - 6, 506, 4, grain);
    s += rr(x + 3, -538, dw - 6, 8, 3, 'rgba(255,255,255,.2)');
  }
  const brass = pal(WOODS.brass);
  s += rr(-200 + dw - 18, -330, 6, 110, 3, c.h(brass.l, brass.d)) + rr(-200 + dw + 12, -330, 6, 110, 3, c.h(brass.l, brass.d));
  s += rr(-200 + 2 * dw - 18, -330, 6, 110, 3, c.h(brass.l, brass.d)) + rr(-200 + 2 * dw + 12, -330, 6, 110, 3, c.h(brass.l, brass.d));
  s += rr(-210, -556, 420, 14, 3, wood.d);
  return s;
}

function tv(c: Ctx, o: Opts) {
  const { wood } = o;
  let s = '';
  s += tapered(-270, -44, -282, 0, 16, 10, wood.dd) + tapered(270, -44, 282, 0, 16, 10, wood.dd);
  s += rr(-320, -154, 640, 112, 8, c.v(wood.l, wood.m));
  const slat = c.pattern(`<rect width="9" height="40" fill="none"/><rect x="0" width="5" height="40" fill="${wood.dd}" opacity=".28"/>`, 9, 40);
  s += rr(-312, -146, 190, 96, 4, c.v(wood.m, wood.d)) + rr(-312, -146, 190, 96, 4, slat);
  s += rr(122, -146, 190, 96, 4, c.v(wood.m, wood.d)) + rr(122, -146, 190, 96, 4, slat);
  s += rr(-112, -146, 224, 96, 4, c.v(wood.dd, darken(wood.dd, 0.3)));
  s += rr(-92, -92, 86, 42, 3, '#E9E3D6') + rr(-80, -108, 64, 16, 2, o.accent.m) + rr(8, -78, 80, 28, 3, '#3C3E3A');
  s += rr(-320, -160, 640, 8, 4, 'rgba(255,255,255,.28)');
  if (o.room) {
    s += rr(-30, -176, 60, 22, 3, '#232321') + rr(-8, -188, 16, 16, 2, '#232321');
    s += rr(-260, -440, 520, 268, 8, '#1F201E');
    s += rr(-252, -432, 504, 252, 4, c.v('#33382F', '#171815'));
    s += poly([[-252, -432], [-60, -432], [-160, -180], [-252, -180]], 'rgba(255,255,255,.05)');
    s += `<circle cx="150" cy="-300" r="36" fill="${o.accent.m}" opacity=".35"/>`;
  } else {
    s += rr(-250, -176, 60, 22, 3, '#E9E3D6') + rr(-246, -190, 52, 14, 2, '#3C3E3A');
    s += `<path d="M200 -154 C190 -200 196 -226 204 -238 L224 -238 C232 -226 236 -200 226 -154Z" fill="${c.v('#EFE9DC', '#CFC6B2')}"/>`;
    s += line(214, -238, 200, -300, o.accent.d, 2) + line(214, -238, 232, -292, o.accent.d, 2);
  }
  return s;
}

function side(c: Ctx, o: Opts) {
  const { wood } = o;
  let s = '';
  s += tapered(-84, -246, -130, 0, 16, 10, wood.d) + tapered(84, -246, 130, 0, 16, 10, wood.d);
  s += tapered(0, -240, 0, -4, 14, 9, wood.dd);
  s += `<ellipse cx="0" cy="-104" rx="104" ry="17" fill="${wood.dd}"/><ellipse cx="0" cy="-110" rx="104" ry="17" fill="${c.v(wood.l, wood.m)}"/>`;
  s += `<path d="M-122 -270 v14 a122 24 0 0 0 244 0 v-14 z" fill="${c.v(wood.m, wood.dd)}"/>`;
  s += `<ellipse cx="0" cy="-270" rx="122" ry="24" fill="${c.v(wood.l, lighten(wood.m, 0.05))}"/>`;
  s += `<ellipse cx="-30" cy="-274" rx="72" ry="9" fill="#fff" opacity=".18"/>`;
  s += `<path d="M44 -272 v-62 a24 7 0 0 1 48 0 v62 a24 7 0 0 1 -48 0z" fill="${c.h('#F2EDE1', '#CFC6B2')}"/>`;
  s += line(68, -338, 54, -410, o.accent.d, 2) + line(68, -338, 86, -402, o.accent.d, 2) + `<ellipse cx="54" cy="-412" rx="8" ry="14" fill="${o.accent.m}"/><ellipse cx="86" cy="-404" rx="8" ry="14" fill="${o.accent.m}"/>`;
  s += rr(-86, -300, 100, 16, 2, '#3D3F3A') + rr(-78, -314, 88, 14, 2, '#EFE9DC');
  return s;
}

function recliner(c: Ctx, o: Opts) {
  const { fab: p, wood } = o;
  let s = '';
  s += rr(-96, -34, 192, 20, 6, c.v(wood.d, wood.dd)) + rr(-60, -16, 120, 16, 4, wood.dd);
  s += `<g transform="rotate(14 150 -118)">${rr(100, -150, 220, 58, 28, c.v(p.m, p.d))}${rr(106, -146, 206, 20, 10, 'rgba(255,255,255,.18)')}</g>`;
  s += line(80, -70, 190, -108, '#8F8A7E', 8) + line(-20, -64, 70, -70, '#8F8A7E', 6);
  s += `<g transform="rotate(-18 -100 -110)">${rr(-190, -420, 156, 330, 64, c.v(p.l, p.m))}${rr(-176, -404, 126, 60, 30, 'rgba(255,255,255,.14)')}${rr(-170, -300, 112, 3, 1, p.dd, 'opacity=".25"')}</g>`;
  s += rr(-130, -202, 290, 100, 40, c.v(p.m, p.d));
  s += rr(-122, -196, 276, 30, 15, 'rgba(255,255,255,.16)');
  s += rr(-150, -258, 270, 74, 36, c.v(p.l, p.m));
  s += rr(-144, -252, 250, 22, 11, 'rgba(255,255,255,.22)');
  s += `<g transform="rotate(-18 -100 -110)">${rr(-172, -440, 120, 66, 30, c.v(lighten(p.m, 0.12), p.m))}</g>`;
  return s;
}

function outdoor(c: Ctx, o: Opts) {
  const wick = { ...o, wood: pal(WOODS.rattan), fab: pal(FABRICS.cream), accent: o.fab };
  let s = `<g transform="translate(0 -6)">${sofaBody(c, wick, 640, { wicker: true })}</g>`;
  const weave = c.pattern(`<rect width="12" height="12" fill="${wick.wood.m}"/><path d="M0 6H12M6 0V12" stroke="${wick.wood.dd}" stroke-width="2" opacity=".55"/>`, 12, 12, 'rotate(30)');
  s += rr(-150, -70, 300, 56, 8, weave) + rr(-150, -70, 300, 56, 8, c.v('rgba(255,255,255,.18)', 'rgba(0,0,0,.25)'));
  s += rr(-156, -86, 312, 22, 6, c.v('#E4EEEE', '#B5C9C9'), 'opacity=".92"');
  s += line(-146, -82, 146, -82, '#fff', 1.5, 'opacity=".8"');
  s += tapered(-140, -14, -144, 12, 10, 8, '#2E2E2B') + tapered(140, -14, 144, 12, 10, 8, '#2E2E2B');
  s += rr(-34, -108, 70, 22, 3, '#EFE9DC') + `<ellipse cx="1" cy="-110" rx="28" ry="4" fill="#fff" opacity=".4"/>`;
  return s;
}

function shelf(c: Ctx, o: Opts) {
  const { wood } = o;
  const r = c.rnd;
  const W = 340, H = 560;
  let s = '';
  s += rr(-W / 2, -H, W, H - 6, 2, c.v(darken(wood.m, 0.3), darken(wood.m, 0.45)));
  const cells = 5;
  const ch = (H - 24) / cells;
  const bookCols = ['#68735D', '#B89B72', '#E9E3D6', '#3E403C', '#B5694B', '#8C9A7D', '#D6C9B0', '#34445C'];
  for (let i = 0; i < cells; i++) {
    const yBase = -12 - i * ch;
    let x = -W / 2 + 22;
    const type = (i + Math.floor(r() * 3)) % 4;
    if (type === 0 || type === 3) {
      while (x < W / 2 - 40) {
        const bw = 13 + r() * 14, bh = 66 + r() * 34;
        if (x + bw > W / 2 - 24) break;
        const lean = r() > 0.92;
        s += `<g ${lean ? `transform="rotate(8 ${x + bw} ${yBase - 12})"` : ''}>${rr(x, yBase - 12 - bh, bw, bh, 1.5, bookCols[Math.floor(r() * bookCols.length)])}</g>`;
        x += bw + 2;
      }
    } else if (type === 1) {
      s += `<path d="M-90 ${yBase - 12} l8 -50 h40 l8 50z" fill="${c.h('#E9E3D6', '#C9BFA9')}"/>`;
      for (const [dx, dy, a] of [[-70, -86, -20], [-62, -100, 10], [-52, -84, 30]]) s += `<ellipse cx="${dx + 4}" cy="${yBase + dy}" rx="9" ry="22" fill="${o.accent.m}" transform="rotate(${a} ${dx + 4} ${yBase + dy})"/>`;
      s += rr(10, yBase - 12 - 22, 90, 22, 2, '#3E403C') + rr(16, yBase - 12 - 44, 78, 22, 2, '#E9E3D6') + rr(22, yBase - 12 - 62, 64, 18, 2, o.accent.m);
    } else {
      s += rr(-110, yBase - 12 - 54, 78, 54, 4, c.v(wood.l, wood.m)) + rr(-24, yBase - 12 - 40, 64, 40, 4, '#D6C9B0') + `<circle cx="96" cy="${yBase - 12 - 26}" r="26" fill="${c.v('#DCCDB6', '#BBA98B')}"/>`;
    }
    s += rr(-W / 2 + 8, -12 - (i + 1) * ch + 2, W - 16, 12, 1, c.v(wood.l, wood.m));
  }
  s += rr(-W / 2, -H, 16, H, 2, c.h(wood.l, wood.m)) + rr(W / 2 - 16, -H, 16, H, 2, c.h(wood.m, wood.d));
  s += rr(-W / 2 - 4, -H - 6, W + 8, 14, 3, c.v(wood.l, wood.m));
  s += rr(-W / 2, -12, W, 12, 1, wood.dd);
  return s;
}

function vases(c: Ctx, o: Opts) {
  let s = '';
  const clay = c.h('#E9E0CE', '#BFB195');
  const sage = c.h(o.fab.l, o.fab.d);
  const dark = c.h('#4C4E48', '#262724');
  s += `<path d="M-130 0 C-170 -60 -150 -130 -118 -170 C-110 -190 -108 -200 -112 -214 L-80 -214 C-84 -200 -82 -190 -74 -170 C-44 -130 -26 -60 -66 0 Z" fill="${clay}"/>`;
  s += `<path d="M10 0 C-20 -90 -12 -200 6 -266 L48 -266 C66 -200 74 -90 44 0 Z" fill="${sage}"/>`;
  s += `<path d="M96 0 C60 -40 70 -100 100 -128 C116 -142 112 -154 108 -164 L146 -164 C142 -154 138 -142 154 -128 C184 -100 190 -40 156 0 Z" fill="${dark}"/>`;
  s += `<ellipse cx="-96" cy="-214" rx="16" ry="4" fill="rgba(0,0,0,.25)"/><ellipse cx="27" cy="-266" rx="21" ry="4.5" fill="rgba(0,0,0,.22)"/><ellipse cx="127" cy="-164" rx="19" ry="4" fill="rgba(0,0,0,.4)"/>`;
  const stems: [number, number, number][] = [[-96, -214, -30], [-96, -214, 6], [-96, -214, 34], [27, -266, -18], [27, -266, 22]];
  const dried = o.accent.m;
  for (const [x, y, a] of stems) {
    const len = 90 + c.rnd() * 60;
    const x2 = x + Math.sin((a * Math.PI) / 180) * len, y2 = y - Math.cos((a * Math.PI) / 180) * len;
    s += line(x, y, x2, y2, darken(dried, 0.2), 2.2);
    s += `<ellipse cx="${x2}" cy="${y2 - 14}" rx="9" ry="22" fill="${dried}" opacity=".9" transform="rotate(${a} ${x2} ${y2})"/>`;
  }
  s += `<path d="M-40 -40 C-34 -100 -36 -150 -30 -170" stroke="rgba(255,255,255,.35)" stroke-width="5" fill="none" stroke-linecap="round" transform="translate(-14 0)"/>`;
  return s;
}

function lamp(c: Ctx, o: Opts) {
  let s = '';
  s += rr(-84, -26, 168, 26, 4, c.v(o.wood.l, o.wood.m)) + rr(-76, -48, 152, 22, 3, '#3E403C') + rr(-70, -66, 140, 18, 3, '#EFE9DC');
  s += `<path d="M-6 -66 C-90 -130 -78 -220 -22 -250 L22 -250 C78 -220 90 -130 6 -66 Z" fill="${c.h('#EFE8D8', '#BFB198')}"/>`;
  s += rr(-8, -270, 16, 28, 3, o.accent.d);
  s += `<path d="M-96 -268 L96 -268 L124 -400 L-124 -400 Z" fill="${c.h('#F8F2E4', '#E2D8C0')}" opacity=".98"/>`;
  s += `<ellipse cx="0" cy="-400" rx="124" ry="12" fill="#FBF7EC"/><ellipse cx="0" cy="-268" rx="96" ry="9" fill="#D8CCB2"/>`;
  s += `<path d="M-60 -300 L-84 -388" stroke="rgba(255,255,255,.6)" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  return s;
}

const FURN: Record<ArtKind, { draw: (c: Ctx, o: Opts) => string; w: number; h: number; focus: [number, number]; shadow: number }> = {
  sofa: { draw: (c, o) => sofaBody(c, o, 640), w: 650, h: 262, focus: [-210, -150], shadow: 340 },
  cornerSofa: { draw: cornerSofa, w: 700, h: 262, focus: [-100, -120], shadow: 360 },
  chair: { draw: chair, w: 290, h: 392, focus: [0, -240], shadow: 150 },
  bed: { draw: bed, w: 712, h: 438, focus: [-80, -200], shadow: 370 },
  dining: { draw: dining, w: 660, h: 460, focus: [-30, -330], shadow: 350 },
  coffee: { draw: coffee, w: 540, h: 215, focus: [0, -140], shadow: 280 },
  wardrobe: { draw: wardrobe, w: 420, h: 556, focus: [20, -320], shadow: 230 },
  tv: { draw: tv, w: 650, h: 160, focus: [-90, -120], shadow: 340 },
  side: { draw: side, w: 270, h: 300, focus: [0, -230], shadow: 150 },
  recliner: { draw: recliner, w: 440, h: 440, focus: [-40, -220], shadow: 240 },
  outdoor: { draw: outdoor, w: 650, h: 262, focus: [-150, -140], shadow: 350 },
  shelf: { draw: shelf, w: 350, h: 566, focus: [0, -300], shadow: 190 },
  vases: { draw: vases, w: 330, h: 380, focus: [-40, -190], shadow: 200 },
  lamp: { draw: lamp, w: 260, h: 410, focus: [0, -280], shadow: 140 },
};

/* ---------- decor and backgrounds ---------- */
function plant(c: Ctx, x: number, y: number, sc = 1, tone = '#68735D') {
  const p = pal(tone);
  let s = `<g transform="translate(${x} ${y}) scale(${sc})">`;
  s += `<ellipse cx="0" cy="4" rx="56" ry="9" fill="rgba(30,30,25,.16)"/>`;
  s += `<path d="M-46 -86 L46 -86 L36 0 L-36 0 Z" fill="${c.h('#D9CFBC', '#B6A98F')}"/><rect x="-50" y="-96" width="100" height="14" rx="5" fill="${c.v('#E7DFCE', '#C8BCA3')}"/>`;
  s += line(0, -90, 0, -250, '#5A5340', 4);
  const leaves: [number, number, number, number][] = [[-52, -150, -42, 30], [48, -170, 38, 34], [-30, -230, -20, 36], [34, -250, 26, 32], [0, -300, 4, 38], [-58, -222, -52, 28], [60, -230, 52, 28]];
  for (const [lx, ly, a, ry] of leaves) {
    s += line(0, -100 - Math.abs(ly + 100) * 0.5, lx, ly, '#5A5340', 2);
    s += `<ellipse cx="${lx}" cy="${ly}" rx="${ry * 0.62}" ry="${ry * 1.6}" fill="${c.v(p.l, p.d)}" transform="rotate(${a} ${lx} ${ly})"/>`;
    s += `<line x1="${lx}" y1="${ly - ry * 1.3}" x2="${lx}" y2="${ly + ry * 1.3}" stroke="${p.dd}" stroke-opacity=".35" stroke-width="1.5" transform="rotate(${a} ${lx} ${ly})"/>`;
  }
  return s + '</g>';
}
function floorLamp(c: Ctx, x: number, y: number, sc = 1) {
  const glow = c.radial('#FFF1C9', '#FFF1C9', 0.55, 0);
  return `<g transform="translate(${x} ${y}) scale(${sc})"><circle cx="0" cy="-330" r="150" fill="${glow}"/><ellipse cx="0" cy="2" rx="46" ry="8" fill="rgba(30,30,25,.18)"/><rect x="-3" y="-340" width="6" height="340" fill="#4A4A44"/><ellipse cx="0" cy="-4" rx="34" ry="7" fill="#2E2E2B"/><path d="M-52 -342 L52 -342 L38 -420 L-38 -420 Z" fill="${c.h('#F7EED8', '#E0D3B2')}"/></g>`;
}
function wallArt(c: Ctx, x: number, y: number, w: number, h: number, tone = 0) {
  const sets = [
    `<circle cx="${w * 0.35}" cy="${h * 0.42}" r="${w * 0.22}" fill="#B89B72"/><path d="M0 ${h * 0.78} Q${w * 0.4} ${h * 0.5} ${w} ${h * 0.7} V${h} H0Z" fill="#68735D"/>`,
    `<path d="M${w * 0.2} ${h} V${h * 0.45} A${w * 0.3} ${w * 0.3} 0 0 1 ${w * 0.8} ${h * 0.45} V${h}Z" fill="#8C9A7D"/><circle cx="${w * 0.5}" cy="${h * 0.38}" r="${w * 0.1}" fill="#EFE6D3"/>`,
    `<rect x="${w * 0.15}" y="${h * 0.18}" width="${w * 0.3}" height="${h * 0.64}" fill="#B5694B" opacity=".85"/><rect x="${w * 0.5}" y="${h * 0.3}" width="${w * 0.34}" height="${h * 0.52}" fill="#3E403C" opacity=".85"/>`,
  ];
  return `<g transform="translate(${x} ${y})"><rect x="-8" y="-8" width="${w + 16}" height="${h + 16}" rx="2" fill="${c.v('#3A3730', '#23221E')}"/><svg x="0" y="0" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="#F2ECDD"/>${sets[tone % 3]}</svg></g>`;
}
function windowFrame(c: Ctx, x: number, y: number, w: number, h: number) {
  const sky = c.v('#F4F1E6', '#DCE4D5');
  let s = `<rect x="${x - 10}" y="${y - 10}" width="${w + 20}" height="${h + 20}" rx="3" fill="#F6F2E8"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${sky}"/>`;
  s += `<circle cx="${x + w * 0.3}" cy="${y + h * 0.55}" r="${w * 0.26}" fill="#9DAA8D" opacity=".75"/><circle cx="${x + w * 0.62}" cy="${y + h * 0.62}" r="${w * 0.3}" fill="#7E8C70" opacity=".75"/><rect x="${x}" y="${y + h * 0.82}" width="${w}" height="${h * 0.18}" fill="#C9D2BA"/>`;
  s += rr(x + w / 2 - 4, y, 8, h, 0, '#F6F2E8') + rr(x, y + h * 0.4 - 4, w, 8, 0, '#F6F2E8');
  return s;
}
function lightShaft(c: Ctx, pts: number[][]) {
  return poly(pts, c.v('rgba(255,248,224,.55)', 'rgba(255,248,224,0)'));
}
function rug(c: Ctx, cx: number, cy: number, rx: number, ry: number, tone = '#D6C9B0') {
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${darken(tone, 0.08)}"/><ellipse cx="${cx}" cy="${cy - 3}" rx="${rx}" ry="${ry}" fill="${tone}"/><ellipse cx="${cx}" cy="${cy - 3}" rx="${rx * 0.86}" ry="${ry * 0.82}" fill="none" stroke="${darken(tone, 0.16)}" stroke-width="3" stroke-dasharray="2 8" stroke-linecap="round"/>`;
}
function shadow(c: Ctx, w: number) {
  return `<ellipse cx="0" cy="4" rx="${w}" ry="${Math.max(9, w * 0.055)}" fill="rgba(34,36,32,.26)" filter="url(#bl)"/>`;
}
function place(c: Ctx, kind: ArtKind, x: number, y: number, sc: number, o: Opts) {
  const f = FURN[kind];
  return `<g transform="translate(${x} ${y}) scale(${sc})">${shadow(c, f.shadow)}${f.draw(c, o)}</g>`;
}
function studioBG(c: Ctx, wall: string, W: number, H: number, horizon: number) {
  const floorA = darken(wall, 0.05), floorB = darken(wall, 0.15);
  return `<rect width="${W}" height="${H}" fill="${c.v(lighten(wall, 0.3), wall)}"/><rect width="${W}" height="${H}" fill="${c.radial('#FFFFFF', '#FFFFFF', 0.55, 0)}"/><rect y="${horizon}" width="${W}" height="${H - horizon}" fill="${c.v(floorA, floorB)}"/><rect y="${horizon - 12}" width="${W}" height="12" fill="${lighten(wall, 0.45)}" opacity=".7"/><rect y="${horizon}" width="${W}" height="3" fill="rgba(0,0,0,.06)"/>`;
}

const SVG_HEAD = (vb: string, w: number, h: number) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice">`;
const BLUR = `<filter id="bl" x="-30%" y="-300%" width="160%" height="700%"><feGaussianBlur stdDeviation="9"/></filter>`;

/* ---------- public renderers ---------- */
function renderProduct(kind: ArtKind, q: URLSearchParams): string {
  const seed = hashStr(kind + q.toString());
  const c = new Ctx(seed);
  const v = q.get('v') || 'studio';
  const fab = pal(colourHex(q.get('c') || 'sage', FABRICS.sage));
  const wood = pal(colourHex(q.get('w') || 'oak', WOODS.oak));
  const accent = pal(colourHex(q.get('a') || 'camel', FABRICS.camel));
  const bgName = q.get('bg') || 'ivory';
  const wall = BACKDROPS[bgName] || colourHex(bgName, BACKDROPS.ivory);
  const f = FURN[kind];
  const o: Opts = { fab, wood, accent, room: v === 'room' };
  const W = 1000, H = 800, floorY = 650, horizon = kind === 'outdoor' ? 520 : 560;
  const sc = Math.min(700 / f.w, 470 / f.h) * (kind === 'tv' && v === 'room' ? 0.92 : 1);
  let body = '';
  if (v === 'room') {
    const outdoorRoom = kind === 'outdoor';
    body += studioBG(c, outdoorRoom ? BACKDROPS.sky : wall, W, H, horizon);
    if (!outdoorRoom) {
      body += windowFrame(c, 70, 110, 190, 330);
      body += lightShaft(c, [[260, 120], [260, 440], [560, 700], [420, 700]]);
      body += wallArt(c, 730, 130, 170, 210, hashStr(kind) % 3);
      body += floorLamp(c, 940, 640, 0.9);
      body += rug(c, 500, floorY + 22, 440, 52, mix(wall, '#B89B72', 0.4));
    } else {
      body += `<circle cx="150" cy="150" r="60" fill="#FBF3D6" opacity=".9"/>`;
      body += plant(c, 120, 640, 1.2, '#68735D') + plant(c, 900, 650, 1.4, '#7B8A6B');
      body += rr(0, horizon, W, H - horizon, 0, c.v('#C4B08E', '#A8936F'));
      for (let i = 0; i < 12; i++) body += line(0, horizon + 30 + i * 28, W, horizon + 30 + i * 28, 'rgba(60,45,25,.12)', 2);
    }
    body += place(c, kind, 500, floorY, sc, o);
    if (!outdoorRoom && kind !== 'tv' && kind !== 'wardrobe') body += plant(c, 95, 700, 0.8, '#68735D');
  } else if (v === 'detail') {
    body += studioBG(c, wall, W, H, horizon);
    body += place(c, kind, 500, floorY, sc, o);
    const weave = c.pattern(`<path d="M0 3H6M3 0V6" stroke="#000" stroke-width=".8" opacity=".18"/>`, 6, 6);
    body += `<rect width="${W}" height="${H}" fill="${weave}" style="mix-blend-mode:multiply" opacity=".28"/>`;
  } else {
    body += studioBG(c, wall, W, H, horizon);
    body += place(c, kind, 500, floorY, sc, o);
  }
  let vb = `0 0 ${W} ${H}`;
  if (v === 'detail') {
    const cw = 500, ch = 400;
    const fx = 500 + f.focus[0] * sc, fy = floorY + f.focus[1] * sc;
    const x = Math.max(0, Math.min(W - cw, fx - cw / 2)), y = Math.max(0, Math.min(H - ch, fy - ch / 2));
    vb = `${x.toFixed(0)} ${y.toFixed(0)} ${cw} ${ch}`;
  }
  return `${SVG_HEAD(vb, 1000, 800)}<defs>${BLUR}${c.defs}</defs>${body}</svg>`;
}

function renderScene(scene: ArtScene, q: URLSearchParams): string {
  const c = new Ctx(hashStr(scene));
  const W = 1600, H = 900;
  const fab = pal(colourHex(q.get('c') || 'sage', FABRICS.sage));
  const wood = pal(colourHex(q.get('w') || 'oak', WOODS.oak));
  const accent = pal(colourHex(q.get('a') || 'camel', FABRICS.camel));
  const o: Opts = { fab, wood, accent, room: false };
  let b = '';
  if (scene === 'living') {
    const wall = '#E9E1D1';
    b += studioBG(c, wall, W, H, 640);
    b += windowFrame(c, 1030, 110, 300, 420);
    b += `<rect x="990" y="90" width="38" height="560" rx="14" fill="${c.v(FABRICS.oat, darken(FABRICS.oat, 0.12))}"/><rect x="1340" y="90" width="44" height="560" rx="14" fill="${c.v(FABRICS.oat, darken(FABRICS.oat, 0.12))}"/>`;
    b += lightShaft(c, [[1030, 530], [1330, 530], [880, 870], [420, 870]]);
    b += rug(c, 1060, 800, 640, 80, '#D8CBB1');
    b += wallArt(c, 640, 190, 130, 180, 0) + wallArt(c, 800, 190, 130, 180, 1);
    b += floorLamp(c, 560, 700, 1.05);
    b += place(c, 'sofa', 1080, 730, 1.3, { ...o, fab });
    b += place(c, 'coffee', 1060, 850, 0.82, { ...o, wood: pal(WOODS.brass) });
    b += place(c, 'side', 1500, 740, 0.9, o);
    b += plant(c, 700, 790, 1.3, '#68735D');
  } else if (scene === 'bedroom') {
    const wall = '#E3DACA';
    b += studioBG(c, wall, W, H, 650);
    b += `<rect x="1385" y="60" width="56" height="640" rx="16" fill="${c.v(FABRICS.sage, darken(FABRICS.sage, 0.2))}"/>`;
    b += windowFrame(c, 1450, 110, 120, 380);
    b += lightShaft(c, [[1450, 490], [1570, 490], [1250, 880], [1000, 880]]);
    b += rug(c, 980, 820, 620, 70, '#D5C8AE');
    b += wallArt(c, 880, 130, 220, 160, 1);
    b += place(c, 'bed', 980, 780, 1.15, { ...o, fab: pal(FABRICS.oat), accent: pal(FABRICS.sage) });
    b += place(c, 'side', 560, 770, 0.68, o) + place(c, 'lamp', 560, 585, 0.4, { ...o, accent: pal('#B89B72') });
    b += plant(c, 1400, 800, 1.1, '#68735D');
  } else if (scene === 'dining') {
    const wall = '#E6DDCB';
    b += studioBG(c, wall, W, H, 650);
    b += windowFrame(c, 1180, 110, 340, 340);
    b += lightShaft(c, [[1180, 450], [1520, 450], [1180, 880], [700, 880]]);
    for (const x of [850, 1030, 1210]) b += `${line(x, 0, x, 190, '#3A3730', 3)}<path d="M${x - 50} 250 Q${x - 50} 190 ${x} 190 Q${x + 50} 190 ${x + 50} 250 Z" fill="${c.v('#F4EEDF', '#CFC2A6')}"/><circle cx="${x}" cy="252" r="16" fill="#FFF3CF" opacity=".9"/>`;
    b += rug(c, 1030, 810, 560, 72, '#CFC4AE');
    b += place(c, 'dining', 1030, 770, 1.15, { ...o, fab: pal(FABRICS.olive), wood: pal(WOODS.walnut) });
    b += plant(c, 640, 780, 1.3, '#7B8A6B');
  } else if (scene === 'terrace') {
    b += `<rect width="${W}" height="${H}" fill="${c.v('#F6F1DF', '#DCE6DA')}"/><circle cx="1320" cy="170" r="84" fill="#FFF6D6"/>`;
    b += `<path d="M0 560 C200 440 380 520 560 470 C760 410 980 540 1200 470 C1380 420 1500 480 1600 440 V900 H0Z" fill="#9DAA8D" opacity=".7"/><path d="M0 640 C260 560 520 620 780 580 C1040 540 1300 620 1600 560 V900 H0Z" fill="#7E8C70" opacity=".8"/>`;
    b += rr(0, 640, W, 260, 0, c.v('#CDB993', '#A89470'));
    for (let i = 0; i < 12; i++) b += line(0, 670 + i * 22, W, 670 + i * 22, 'rgba(60,45,25,.14)', 2);
    b += `<path d="M1200 640 L1200 220" stroke="#6D4B34" stroke-width="10"/><path d="M1020 330 Q1200 170 1380 330 Z" fill="${c.v('#F1EBDD', '#D8CFB8')}"/>`;
    b += place(c, 'outdoor', 820, 800, 1.3, { ...o, fab: pal(FABRICS.sage) });
    b += plant(c, 260, 800, 1.7, '#68735D') + plant(c, 1480, 800, 1.4, '#7B8A6B');
  } else if (scene === 'promo') {
    const wall = '#6C7660';
    b += `<rect width="${W}" height="${H}" fill="${c.v('#7B8570', '#5B6551')}"/><rect width="${W}" height="${H}" fill="${c.radial('#FFF3CF', '#FFF3CF', 0.35, 0)}"/>`;
    b += `<rect y="680" width="${W}" height="220" fill="${c.v('#4C5543', '#3D4535')}"/><rect y="670" width="${W}" height="12" fill="rgba(255,255,255,.1)"/>`;
    b += wallArt(c, 1010, 130, 190, 260, 1) + wallArt(c, 1260, 190, 170, 220, 0);
    b += rug(c, 1000, 840, 560, 70, '#8B9479');
    b += place(c, 'recliner', 1020, 790, 1.5, { ...o, fab: pal(FABRICS.cognac), wood: pal(WOODS.ebony) });
    b += place(c, 'side', 1420, 800, 0.8, { ...o, wood: pal(WOODS.walnut) }) + place(c, 'lamp', 1420, 530, 0.34, { ...o, accent: pal('#B89B72') });
    b += floorLamp(c, 700, 780, 1.1);
  } else {
    const wall = '#E4DFD3';
    b += studioBG(c, wall, W, H, 640);
    for (const x of [320, 800, 1280]) b += `<path d="M${x - 60} 0 L${x + 60} 0 L${x + 300} 680 L${x - 300} 680Z" fill="${c.v('rgba(255,244,214,.45)', 'rgba(255,244,214,0)')}"/>`;
    b += rr(150, 640, 1300, 22, 0, c.v('#FFFFFF', '#D8D2C3'), 'opacity=".55"');
    b += place(c, 'chair', 250, 770, 1.1, { ...o, fab: pal(FABRICS.olive) });
    b += place(c, 'sofa', 760, 770, 1.1, { ...o, fab: pal(FABRICS.oat) });
    b += place(c, 'recliner', 1270, 790, 1.0, { ...o, fab: pal(FABRICS.cognac) });
    b += plant(c, 1520, 790, 1.2, '#68735D');
  }
  return `${SVG_HEAD(`0 0 ${W} ${H}`, W, H)}<defs>${BLUR}${c.defs}</defs>${b}</svg>`;
}

const cache = new Map<string, string>();
export const isArt = (ref: string) => ref.startsWith('art:');

/** Convert an `art:` reference into a data URI the browser can display. */
export function artDataUri(ref: string): string {
  const hit = cache.get(ref);
  if (hit) return hit;
  const body = ref.slice(4);
  const [name, query = ''] = body.split('?');
  const q = new URLSearchParams(query);
  let svg: string;
  if (name.startsWith('scene/')) svg = renderScene(name.slice(6) as ArtScene, q);
  else svg = renderProduct((name in FURN ? name : 'sofa') as ArtKind, q);
  const uri = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  cache.set(ref, uri);
  return uri;
}

/** Built-in illustrations the admin can pick for categories, hero slides and banners. */
export const ART_PRESETS: { label: string; ref: string }[] = [
  { label: 'Living room scene', ref: 'art:scene/living' },
  { label: 'Bedroom scene', ref: 'art:scene/bedroom' },
  { label: 'Dining scene', ref: 'art:scene/dining' },
  { label: 'Terrace scene', ref: 'art:scene/terrace' },
  { label: 'Showroom scene', ref: 'art:scene/showroom' },
  { label: 'Reading corner', ref: 'art:scene/promo' },
  { label: 'Sofa', ref: 'art:sofa?v=studio&c=sage&w=oak&bg=ivory' },
  { label: 'Bed', ref: 'art:bed?v=studio&c=oat&w=oak&bg=sand' },
  { label: 'Dining set', ref: 'art:dining?v=studio&c=olive&w=walnut&bg=stone' },
  { label: 'Coffee table', ref: 'art:coffee?v=studio&bg=sage' },
  { label: 'Chair', ref: 'art:chair?v=studio&c=terracotta&w=walnut&bg=ivory' },
  { label: 'Wardrobe', ref: 'art:wardrobe?v=studio&w=oak&bg=stone' },
  { label: 'Outdoor set', ref: 'art:outdoor?v=room&c=sage' },
  { label: 'Vases', ref: 'art:vases?v=studio&c=sage&bg=blush' },
];
