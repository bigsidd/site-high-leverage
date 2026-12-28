/* The office, drawn as one isometric cutaway from floor coordinates (1 unit is about half a metre).
   Build-time only: render.py turns it into the pixel PNGs in docs/assets/office/. The page never loads this file.
   It draws two layers. "back" is the building and everything behind a seated person. "front" is what stands
   between them and us: their desk, the glass and the rail. home.js draws the people in between. */
(function () {
  var S = 18, C = 0.8660254, W = 44, D = 23.4, MZ = 6.2, MD = 9, H = 12.4; // two storeys: a mezzanine (y 0..MD) over a double-height floor

  function P(x, y, z) { return [(x - y) * C * S, (x + y) * 0.5 * S - (z || 0) * S]; }
  var ZB = 0; // the storey being drawn: 0 for the trading floor, MZ for the mezzanine
  function Q(x, y, z) { return P(x, y, (z || 0) + ZB); }
  function f1(n) { return Math.round(n * 10) / 10; }
  function pts(a) { return a.map(function (p) { var q = Q(p[0], p[1], p[2]); return f1(q[0]) + ',' + f1(q[1]); }).join(' '); }
  function poly(a, fill, ex) { return '<polygon points="' + pts(a) + '" fill="' + fill + '"' + (ex || '') + '/>'; }
  function hex(c) { c = c.replace('#', ''); return [0, 2, 4].map(function (i) { return parseInt(c.substr(i, 2), 16); }); }
  function mix(a, b, t) { var x = hex(a), y = hex(b); return '#' + x.map(function (v, i) { return ('0' + Math.round(v + (y[i] - v) * t).toString(16)).slice(-2); }).join(''); }
  function dk(c, t) { return mix(c, '#1a1410', t); }
  var rnd; // seeded in build()

  var items = [], L0 = 0; // L0 is the draw layer: under the mezzanine, the mezzanine, then the open floor in front
  function add(k, s) { items.push({ k: L0 + k, s: s }); }
  function front(k, s) { items.push({ k: L0 + k, s: s, f: 1 }); }

  // box: three visible faces. Light comes through the window wall, so the +x face is the darkest.
  function box(x, y, z, w, d, h, top, o) {
    o = o || {};
    var L = o.left || dk(top, 0.14), R = o.right || dk(top, 0.27);
    var s = poly([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], L) +
      poly([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], R) +
      poly([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], top);
    return s;
  }
  function shadow(x, y, r, op) {
    var p = Q(x, y, 0);
    return '<ellipse cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" rx="' + f1(r * S * 1.22) + '" ry="' + f1(r * S * 0.71) + '" fill="#3a2a18" opacity="' + (op || 0.16) + '"/>';
  }
  // text laid on a wall plane. face 'y' = a plane of constant y (reads down-right), 'x' = constant x (reads up-right)
  function planeText(face, x, y, z, txt, size, fill, font, weight, anchor, len) {
    var p = Q(x, y, z), m = face === 'y' ? [C, 0.5] : [C, -0.5];
    return '<text transform="matrix(' + m[0] + ',' + m[1] + ',0,1,' + f1(p[0]) + ',' + f1(p[1]) + ')" font-family="' + font + '" font-size="' + size + '" font-weight="' + (weight || 600) + '" fill="' + fill + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + (len ? ' textLength="' + f1(len * S) + '" lengthAdjust="spacingAndGlyphs"' : '') + '>' + txt + '</text>';
  }

  // ---------- palette ----------
  var K = {
    floor: '#E9E1D3', floorLine: '#DDD3C2', slab: '#B7AB97', wall: '#F1ECE3', wallTrim: '#D9D0C1',
    desk: '#F6F3EC', deskOak: '#CDAA7D', walnut: '#7A5638', chair: '#2E3138', chairSeat: '#3A3E47',
    glass: '#D6E8EE', frame: '#4A4F58', ink: '#1F3A5F', loss: '#A3361F', win: '#2F6B3A', paper: '#FBF9F4',
    skin1: '#C68B63', skin2: '#8D5A3C', skin3: '#E2B08E', hair1: '#231C18', hair2: '#4A3226', hair3: '#6B6B6B',
    plant: '#5E7F4E', plantDk: '#46653A', pot: '#C9BBA6', screen: '#BFD8E6', rack: '#2A2E36', led: '#79E0CF',
    sun: '#FFE2A8', tab: '#E8D5A8',
    slabL: '#A99C86', slabR: '#8F826D', wallBack: '#E7E0D3', cap: '#3F3A33', capSide: '#57514A', leg: '#C9C2B5',
    zSrv: '#D6D4CE', zCom: '#CFC3B0', zSidd: '#C9B79C', zLobby: '#DCD2C1', brand: '#2B2925', brandRule: '#9C8F7A',
    // morning sky over a cool city; dark mode swaps in a night sky and lets the lit windows carry the scene
    plate: '#3D7BE0', visor: '#E6F0FF', modelBody: '#2E3542', casing: '#22262E',
    night: 0, glassOp: 0.26,
    mezz: '#D2BFA3', mezzLine: '#C4B092', mezzFront: '#3F3A33', mezzSide: '#2F2B26', under: '#3a2a18', rug: '#D9CDB9', rugEdge: '#C8BBA4',
    slat: '#5B3F2B', slatLine: '#4A3222', brass: '#E3C27E', recordWall: '#2E3036', slot: '#4A4D55', book: ['#7A3B2E', '#2B3A55', '#5E6F63', '#C9A45C', '#8A6A4A', '#4A4F58', '#B9785A'],
    sofa: '#56636B', sofaDk: '#434E55',
    sky: ['#B9C9D6', '#C4CFD6', '#CCD5DA', '#D6DAD9', '#DCDDD9', '#E6E2D8'],
    cityTop: ['#A6B1BD', '#C3CAD1'], cityL: ['#7E8B9B', '#AEB8C3'], cityR: ['#6D7A8B', '#A2ADB9'], lit: 0.05, litC: '#FFE9B8', shaft: 0.12, glow: '#9FE3D8'
  };
  // night: a blue building, with the warmth kept for lamps, desks and windows
  var KD = {
    floor: '#2B3358', floorLine: '#333C64', slab: '#151A36', wall: '#2F3860', wallTrim: '#262E52', desk: '#6A6F92',
    slabL: '#12162F', slabR: '#0D1126', wallBack: '#29315A', cap: '#0B0E20', capSide: '#090C1B', leg: '#454C74',
    zSrv: '#243A5C', zCom: '#4A3F5C', zSidd: '#54435A', zLobby: '#323B66', brand: '#E9E1D3', brandRule: '#6B6152', paper: '#EFE6D2',
    night: 1, glassOp: 0.09, modelBody: '#3A4456', casing: '#14171C',
    mezz: '#373C64', mezzLine: '#40466F', mezzFront: '#0E1228', mezzSide: '#0A0D1F', under: '#000010', rug: '#353D6B', rugEdge: '#434C7E',
    slat: '#4A2F35', slatLine: '#382329', recordWall: '#171B38', slot: '#3A3D44', sofa: '#4A5A86', sofaDk: '#30383D',
    sky: ['#0F1433', '#141A40', '#1C224E', '#282C5E', '#38376E', '#4F4680'],
    cityTop: ['#2B3264', '#3B4276'], cityL: ['#1B214A', '#2A3060'], cityR: ['#151A3D', '#232955'], lit: 0.5, litC: '#FFD27A', shaft: 0, glow: '#3FA7B8'
  };
  var KL = {};
  KD.plate = '#4C8BEF'; KD.visor = '#EAF2FF';
  for (var kk in KD) KL[kk] = K[kk];
  // dusk: the day palette with a low orange sun, lamps coming on across the city
  var KS = {}; for (kk in KL) KS[kk] = KL[kk];
  ['floor', 'floorLine', 'wall', 'wallBack', 'wallTrim', 'mezz', 'mezzLine', 'zSrv', 'zCom', 'zSidd', 'zLobby', 'rug', 'rugEdge', 'paper', 'desk'].forEach(function (k) { KS[k] = mix(KL[k], '#C8703F', 0.24); });
  KS.sky = ['#6A5A8C', '#8E6A94', '#B87A8E', '#DB8D7C', '#EFA66F', '#F7C47A']; KS.cityTop = ['#5B4A70', '#8A6480']; KS.cityL = ['#4A3C62', '#775674']; KS.cityR = ['#3D3155', '#684B6B'];
  KS.lit = 0.22; KS.litC = '#FFD98A'; KS.shaft = 0.2; KS.sun = '#FF9A4D'; KS.night = 0.5;
  function theme(t) { var src = t === 'night' ? KD : t === 'dusk' ? KS : KL; for (var k in src) K[k] = src[k]; K.sun = t === 'dusk' ? KS.sun : '#FFE2A8'; }

  // ---------- pieces ----------
  function plant(x, y, h, kind, pot) { // kind: 'bush' | 'snake' | 'fig'
    h = h || 2.2; kind = kind || 'bush';
    var s = shadow(x + 0.35, y + 0.35, 0.55) + box(x, y, 0, 0.7, 0.7, 0.8, pot || K.pot), leaves = '', i;
    if (kind === 'snake') {
      var b = Q(x + 0.35, y + 0.35, 0.8);
      for (i = 0; i < 6; i++) {
        var dx = (i - 2.5) * S * 0.11, tall = S * h * (0.7 + ((i * 37) % 10) / 30), lean = (i - 2.5) * S * 0.05;
        leaves += '<path d="M' + f1(b[0] + dx - S * 0.07) + ',' + f1(b[1]) + ' Q' + f1(b[0] + dx + lean) + ',' + f1(b[1] - tall * 0.6) + ' ' + f1(b[0] + dx + lean * 2) + ',' + f1(b[1] - tall) + ' Q' + f1(b[0] + dx + lean + S * 0.1) + ',' + f1(b[1] - tall * 0.6) + ' ' + f1(b[0] + dx + S * 0.07) + ',' + f1(b[1]) + 'z" fill="' + (i % 2 ? K.plant : K.plantDk) + '"/>';
      }
    } else if (kind === 'fig') {
      var st = Q(x + 0.35, y + 0.35, 0.8), tp = Q(x + 0.35, y + 0.35, 0.8 + h * 0.75);
      leaves += '<rect x="' + f1(st[0] - 1.2) + '" y="' + f1(tp[1]) + '" width="2.4" height="' + f1(st[1] - tp[1]) + '" fill="#6B4E36"/>';
      [[0, 0, 0.75], [-0.42, 0.25, 0.55], [0.45, 0.2, 0.55], [0.05, -0.45, 0.55]].forEach(function (c, j) {
        leaves += '<circle cx="' + f1(tp[0] + c[0] * S) + '" cy="' + f1(tp[1] + c[1] * S) + '" r="' + f1(c[2] * S) + '" fill="' + (j % 2 ? K.plantDk : K.plant) + '"/>';
      });
    } else {
      var c = Q(x + 0.35, y + 0.35, 0.8 + h * 0.55);
      for (i = 0; i < 7; i++) {
        var a = i / 7 * Math.PI * 2, r = S * (0.55 + (i % 3) * 0.12), ex = c[0] + Math.cos(a) * r * 0.55, ey = c[1] + Math.sin(a) * r * 0.45;
        leaves += '<ellipse cx="' + f1(ex) + '" cy="' + f1(ey - (i % 2) * S * 0.3) + '" rx="' + f1(S * 0.42) + '" ry="' + f1(S * 0.62) + '" transform="rotate(' + Math.round(a * 57.3 + 90) + ' ' + f1(ex) + ' ' + f1(ey) + ')" fill="' + (i % 2 ? K.plant : K.plantDk) + '"/>';
      }
    }
    add(x + y + 1, s + '<g>' + leaves + '</g>');
  }
  function chair(x, y, face, o) { // face: direction the sitter looks: '-y', '+y', '-x', '+x'
    o = o || {};
    var col = o.col || K.chair, s = shadow(x, y, 0.6, 0.14);
    var p = Q(x, y, 0);
    s += '<rect x="' + f1(p[0] - 1.2) + '" y="' + f1(p[1] - S * 0.95) + '" width="2.4" height="' + f1(S * 0.95) + '" fill="#555a63"/>';
    s += '<ellipse cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" rx="' + f1(S * 0.55) + '" ry="' + f1(S * 0.3) + '" fill="#3b3f47"/>';
    s += box(x - 0.45, y - 0.45, 0.95, 0.9, 0.9, 0.22, o.seat || K.chairSeat);
    var bh = o.tall ? 1.9 : o.low ? 0.55 : 1.25;
    if (face === '+y') s += box(x - 0.45, y - 0.6, 1.1, 0.9, 0.18, bh, col);
    if (face === '-y') s += box(x - 0.45, y + 0.42, 1.1, 0.9, 0.18, bh, col);
    if (face === '-x') s += box(x + 0.42, y - 0.45, 1.1, 0.18, 0.9, bh, col);
    if (face === '+x') s += box(x - 0.6, y - 0.45, 1.1, 0.18, 0.9, bh, col);
    return s;
  }
  function monitor(x, y, z, face) { // screen faces +y or +x
    var s = face === '+y' ? glow(x + 0.65, y + 0.9, z - 0.05, 1.1, false) : glow(x + 0.9, y + 0.65, z - 0.05, 1.1, false);
    if (face === '+y') {
      s += box(x + 0.55, y + 0.1, z, 0.12, 0.12, 0.35, '#3a3f47');
      s += box(x, y, z + 0.35, 1.3, 0.1, 0.78, '#2c3037');
      s += poly([[x + 0.06, y + 0.105, z + 0.41], [x + 1.24, y + 0.105, z + 0.41], [x + 1.24, y + 0.105, z + 1.07], [x + 0.06, y + 0.105, z + 1.07]], K.screen);
      s += poly([[x + 0.2, y + 0.106, z + 0.85], [x + 0.9, y + 0.106, z + 0.85], [x + 0.9, y + 0.106, z + 0.92], [x + 0.2, y + 0.106, z + 0.92]], '#8FB2C8');
      s += poly([[x + 0.2, y + 0.106, z + 0.66], [x + 1.05, y + 0.106, z + 0.66], [x + 1.05, y + 0.106, z + 0.72], [x + 0.2, y + 0.106, z + 0.72]], '#8FB2C8');
    } else {
      s += box(x + 0.1, y + 0.55, z, 0.12, 0.12, 0.35, '#3a3f47');
      s += box(x, y, z + 0.35, 0.1, 1.3, 0.78, '#2c3037');
      s += poly([[x + 0.105, y + 0.06, z + 0.41], [x + 0.105, y + 1.24, z + 0.41], [x + 0.105, y + 1.24, z + 1.07], [x + 0.105, y + 0.06, z + 1.07]], K.screen);
      s += poly([[x + 0.106, y + 0.25, z + 0.85], [x + 0.106, y + 1.0, z + 0.85], [x + 0.106, y + 1.0, z + 0.92], [x + 0.106, y + 0.25, z + 0.92]], '#8FB2C8');
    }
    return s;
  }
  function glassWall(axis, a0, a1, at, h, o) { // axis 'x': wall along x at y=at. 'y': along y at x=at
    o = o || {};
    var s = '', q = function (u, z) { return axis === 'x' ? [u, at, z] : [at, u, z]; };
    var doorA = o.door ? o.door[0] : null, doorB = o.door ? o.door[1] : null;
    s += poly([q(a0, 0), q(a1, 0), q(a1, h), q(a0, h)], o.tint || K.glass, ' opacity="' + K.glassOp + '"');
    // one or two glints per wall, placed at random so the rooms don't share a rhythm
    var n = 1 + (rnd() < 0.5 ? 1 : 0);
    for (var g = 0; g < n; g++) { var u = a0 + 0.5 + rnd() * (a1 - a0 - 2.2), wd = 0.25 + rnd() * 0.3; s += poly([q(u, 0.5), q(u + wd, 0.5), q(u + wd + 1.0, h - 0.6), q(u + 1.0, h - 0.6)], '#ffffff', ' opacity="0.10"'); }
    var thin = o.rail ? ' vector-effect="non-scaling-stroke"' : '';
    var line = function (A, B, w, c) { var p1 = Q.apply(null, A), p2 = Q.apply(null, B); return '<line x1="' + f1(p1[0]) + '" y1="' + f1(p1[1]) + '" x2="' + f1(p2[0]) + '" y2="' + f1(p2[1]) + '" stroke="' + (c || K.frame) + '" stroke-width="' + (o.rail ? Math.min(w, 1.25) : w) + '" stroke-linecap="round"' + thin + '/>'; };
    s += line(q(a0, h), q(a1, h), 2.2) + line(q(a0, 0.02), q(a1, 0.02), 1.6);
    for (var m = a0; m <= a1 + 0.01; m += o.step || 2.4) {
      var mm = Math.min(m, a1);
      if (doorA !== null && mm > doorA && mm < doorB) continue;
      s += line(q(mm, 0), q(mm, h), 1.2, '#6b7079');
    }
    if (o.door) { s += line(q(doorA, 0), q(doorA, h), 1.6) + line(q(doorB, 0), q(doorB, h), 1.6); }
    s += line(q(a0, h), q(a1, h), 0.8, '#ffffff');
    return s;
  }

  function labelText(face, x, y, z, txt, size, fill) { return planeText(face, x, y, z, txt, size, fill, 'IBM Plex Mono, monospace', 600); }
  function sofa(x, y, len, face, col) { // footprint x..x+1.1, y..y+len; face '+x' or '-x' is where the sitter looks
    var dkc = dk(col, 0.12), s = shadow(x + 0.55, y + len / 2, len * 0.45, 0.1);
    var armA = box(x - 0.35, y - 0.3, 0, 1.8, 0.3, 0.95, dkc), armB = box(x - 0.35, y + len, 0, 1.8, 0.3, 0.95, dkc);
    var seat = box(x + (face === '+x' ? 0 : -0.35), y, 0, 1.45, len, 0.62, col);
    var back = box(face === '+x' ? x - 0.35 : x + 1.1, y, 0, 0.35, len, 1.35, dkc);
    return s + armA + (face === '+x' ? back + seat : seat + back) + armB;
  }
  function stool(x, y) { var p = Q(x, y, 0); return shadow(x, y, 0.4, 0.12) + '<rect x="' + f1(p[0] - 1.1) + '" y="' + f1(p[1] - S * 1.15) + '" width="2.2" height="' + f1(S * 1.15) + '" fill="#555a63"/>' + box(x - 0.35, y - 0.35, 1.15, 0.7, 0.7, 0.14, '#6B4E36'); }
  function monitorBack(x, y, z) { return box(x + 0.55, y - 0.1, z, 0.12, 0.12, 0.35, '#3a3f47') + box(x, y, z + 0.35, 1.3, 0.12, 0.78, '#2c3037', { left: '#353a42' }); }
  // books on a shelf face: face 'x' = the +x face at x=at, 'y' = the +y face at y=at
  function books(face, at, u0, u1, zs) {
    var s = '';
    zs.forEach(function (z0) {
      for (var u = u0; u < u1 - 0.15;) {
        var w = 0.1 + rnd() * 0.1, h = 0.5 + rnd() * 0.22, c = K.book[Math.floor(rnd() * K.book.length)];
        if (rnd() < 0.1) { u += 0.3; continue; }
        s += face === 'x' ? poly([[at, u, z0], [at, u + w, z0], [at, u + w, z0 + h], [at, u, z0 + h]], c) : poly([[u, at, z0], [u + w, at, z0], [u + w, at, z0 + h], [u, at, z0 + h]], c);
        u += w + 0.02;
      }
    });
    return s;
  }

  // ambient occlusion: a strip along the foot of a wall, dark at the wall and clear 0.7 units out. dir is the unit step into the room.
  var aoN = 0;
  function ao(a, b, dir, z) {
    var id = 'fl-ao' + (aoN++), p0 = Q(a[0], a[1], z), p1 = Q(a[0] + dir[0] * 0.7, a[1] + dir[1] * 0.7, z);
    var wdx = Q(b[0], b[1], z)[0] - p0[0], wdy = Q(b[0], b[1], z)[1] - p0[1], L = Math.hypot(wdx, wdy), nx = -wdy / L, ny = wdx / L, d = (p1[0] - p0[0]) * nx + (p1[1] - p0[1]) * ny;
    AOD += '<linearGradient id="' + id + '" gradientUnits="userSpaceOnUse" x1="' + f1(p0[0]) + '" y1="' + f1(p0[1]) + '" x2="' + f1(p0[0] + nx * d) + '" y2="' + f1(p0[1] + ny * d) + '"><stop offset="0" stop-color="#000" stop-opacity="' + (K.night ? 0.3 : 0.13) + '"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>';
    return poly([[a[0], a[1], z], [b[0], b[1], z], [b[0] + dir[0] * 0.7, b[1] + dir[1] * 0.7, z], [a[0] + dir[0] * 0.7, a[1] + dir[1] * 0.7, z]], 'url(#' + id + ')');
  }
  var AOD = '';
  function glow(x, y, z, r, warm, op) { // a pool of light, only after dark
    if (!K.night) return '';
    var p = Q(x, y, z); return '<ellipse cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" rx="' + f1(r * S * 1.22) + '" ry="' + f1(r * S * 0.71) + '" fill="url(#' + (warm ? 'fl-warm' : 'fl-cool') + ')" opacity="' + (op || 1) + '"/>';
  }

  // ---------- the build ----------
  function build(t) {
    items = []; theme(t); ZB = 0; L0 = 0; AOD = ''; aoN = 0;
    rnd = (function (sd) { return function () { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; }; })(7);
    var defs = '', back = '', floor = '';
    // the window wall runs both storeys: back wall y=0, x 7..44
    var WX0 = 7, Z0 = 0.55, Z1 = H - 0.5;
    defs += '<clipPath id="fl-win"><polygon points="' + pts([[WX0, 0, Z0], [W, 0, Z0], [W, 0, Z1], [WX0, 0, Z1]]) + '"/></clipPath>';
    defs += '<radialGradient id="fl-warm"><stop offset="0" stop-color="' + (t === 'night' ? '#FF9A3C' : '#FFCF7A') + '" stop-opacity="' + (t === 'night' ? 0.62 : 0.5) + '"/><stop offset="1" stop-color="' + (t === 'night' ? '#FF9A3C' : '#FFCF7A') + '" stop-opacity="0"/></radialGradient><radialGradient id="fl-cool"><stop offset="0" stop-color="#8EC5FF" stop-opacity="0.38"/><stop offset="1" stop-color="#8EC5FF" stop-opacity="0"/></radialGradient>';
    defs += '<clipPath id="fl-gf"><polygon points="' + pts([[0, MD, 0], [W, MD, 0], [W, D, 0], [0, D, 0]]) + '"/></clipPath>';
    defs += '<clipPath id="fl-mz"><polygon points="' + pts([[0, 0, MZ], [W, 0, MZ], [W, MD, MZ], [0, MD, MZ]]) + '"/></clipPath>';

    // ---------- sky and city ----------
    var city = '';
    K.sky.forEach(function (c, i) {
      var t0 = Z1 + 0.6 - i * 1.9, t1 = t0 - 1.9 - (i === K.sky.length - 1 ? 6 : 0);
      city += poly([[WX0 - 4, 0, t0], [W + 4, 0, t0], [W + 4, 0, t1], [WX0 - 4, 0, t1]], c);
    });
    var bl = [];
    for (var by = -60; by <= -7; by += 3.2) {
      for (var u = -2; u < 52; u += 2.2 + rnd() * 3.4) {
        var bx = by + u, w = 1.6 + rnd() * 2.6, d = 1.6 + rnd() * 2.6;
        var tall = rnd() < 0.1, q = tall ? 3.6 + rnd() * 2.0 : 1.2 + rnd() * 1.8;
        bl.push({ x: bx, y: by + rnd() * 1.2, w: w, d: d, top: by + q + MZ + 0.4 });
      }
    }
    bl.sort(function (m, n) { return (m.x + m.y) - (n.x + n.y); });
    bl.forEach(function (B) {
      var far = Math.min(1, Math.max(0, (-B.y - 7) / 53));
      var band = Math.min(2, Math.floor(far * 3)), haze = band * 0.22, sk = K.sky[K.sky.length - 2]; // three depth layers, each a step closer to the sky
      var top = mix(mix(K.cityTop[0], K.cityTop[1], band / 2), sk, haze), L = mix(mix(K.cityL[0], K.cityL[1], band / 2), sk, haze), R = mix(mix(K.cityR[0], K.cityR[1], band / 2), sk, haze);
      city += box(B.x, B.y, B.top - 40, B.w, B.d, 40, top, { left: L, right: R });
      if (far < 0.75) {
        for (var wz = B.top - 0.5; wz > B.top - 6; wz -= 0.55) for (var wu = 0.3; wu < B.w - 0.3; wu += 0.5) {
          if (rnd() < K.lit) city += poly([[B.x + wu, B.y + B.d + 0.01, wz], [B.x + wu + 0.22, B.y + B.d + 0.01, wz], [B.x + wu + 0.22, B.y + B.d + 0.01, wz - 0.28], [B.x + wu, B.y + B.d + 0.01, wz - 0.28]], K.litC, ' opacity="' + (0.95 - far * 0.6) + '"');
        }
      }
    });
    back += '<g clip-path="url(#fl-win)">' + city + '</g>';

    // ---------- shell ----------
    back += poly([[0, D, -0.9], [W, D, -0.9], [W, D, 0], [0, D, 0]], K.slabL) + poly([[W, -0.5, -0.9], [W, D, -0.9], [W, D, 0], [W, -0.5, 0]], K.slabR);
    back += poly([[0, 0, 0], [W, 0, 0], [W, D, 0], [0, D, 0]], K.floor);
    for (var fy = 1.1; fy < D; fy += 1.1) floor += '<line x1="' + f1(P(0, fy)[0]) + '" y1="' + f1(P(0, fy)[1]) + '" x2="' + f1(P(W, fy)[0]) + '" y2="' + f1(P(W, fy)[1]) + '" stroke="' + K.floorLine + '" stroke-width="0.8"/>';
    back += poly([[0, 0, 0], [0, D, 0], [0, D, H], [0, 0, H]], K.wall) + poly([[0, 0, 0], [0, D, 0], [0, D, 0.35], [0, 0, 0.35]], K.wallTrim);
    back += poly([[0, 0, 0], [WX0, 0, 0], [WX0, 0, H], [0, 0, H]], K.wallBack);
    back += poly([[WX0, 0, 0], [W, 0, 0], [W, 0, Z0], [WX0, 0, Z0]], K.wallTrim) + poly([[WX0, 0, Z1], [W, 0, Z1], [W, 0, H], [WX0, 0, H]], K.wallTrim);
    for (var mx = WX0; mx <= W + 0.01; mx += 2.3125) {
      var p1 = P(mx, 0, Z0), p2 = P(mx, 0, Z1);
      back += '<line x1="' + f1(p1[0]) + '" y1="' + f1(p1[1]) + '" x2="' + f1(p2[0]) + '" y2="' + f1(p2[1]) + '" stroke="#3D424B" stroke-width="2.4"/>';
    }
    [Z0, MZ + 3.3].forEach(function (tz) { var a1 = P(WX0, 0, tz), a2 = P(W, 0, tz); back += '<line x1="' + f1(a1[0]) + '" y1="' + f1(a1[1]) + '" x2="' + f1(a2[0]) + '" y2="' + f1(a2[1]) + '" stroke="#3D424B" stroke-width="' + (tz === Z0 ? 2.4 : 1.4) + '"/>'; });
    back += poly([[-0.4, -0.4, H], [W, -0.4, H], [W, 0, H], [0, 0, H]], K.cap) + poly([[-0.4, -0.4, H], [0, 0, H], [0, D, H], [-0.4, D, H]], K.cap);
    back += poly([[-0.4, D, 0], [0, D, 0], [0, D, H], [-0.4, D, H]], K.capSide) + poly([[W, -0.4, Z0 - 0.55], [W, 0, Z0 - 0.55], [W, 0, H], [W, -0.4, H]], K.capSide);

    // ---------- the clock wall: home.js writes the two times on these panels ----------
    back += poly([[0.02, 9.3, 3.6], [0.02, 16.9, 3.6], [0.02, 16.9, 11.2], [0.02, 9.3, 11.2]], K.recordWall);
    [7.7, 4.1].forEach(function (z) { back += poly([[0.04, 9.7, z], [0.04, 16.5, z], [0.04, 16.5, z + 3.1], [0.04, 9.7, z + 3.1]], '#15181F'); });

    // ---------- the logo wall: walnut slats, double height, behind reception ----------
    var LY0 = 17.3, LY1 = D, lg = poly([[0.02, LY0, 0], [0.02, LY1, 0], [0.02, LY1, H], [0.02, LY0, H]], K.slat);
    for (var sy = LY0 + 0.3; sy < LY1; sy += 0.32) { var s1 = P(0.03, sy, 0), s2 = P(0.03, sy, H); lg += '<line x1="' + f1(s1[0]) + '" y1="' + f1(s1[1]) + '" x2="' + f1(s2[0]) + '" y2="' + f1(s2[1]) + '" stroke="' + K.slatLine + '" stroke-width="1"/>'; }
    back += lg;

    // ---------- floor zones ----------
    floor += poly([[0, 0, 0], [W, 0, 0], [W, MD, 0], [0, MD, 0]], K.under, ' opacity="0.12"'); // the floor under the mezzanine sits in its shade
    floor += poly([[9.6, 10.6, 0], [25.4, 10.6, 0], [25.4, 20.6, 0], [9.6, 20.6, 0]], K.rug, ' stroke="' + K.rugEdge + '" stroke-width="2"');
    floor += poly([[0.6, 19.2, 0], [9.0, 19.2, 0], [9.0, 23.0, 0], [0.6, 23.0, 0]], K.zLobby);
    // late sun through the upper windows, falling past the mezzanine edge onto the floor
    var gsun = '';
    for (var gx = WX0; gx < W - 0.1; gx += 2.3125) { var ga = gx + 0.25, gb = gx + 2.05, u1 = 10.2, u2 = 17.5; gsun += poly([[ga - 0.42 * u1 + 4, u1, 0], [gb - 0.42 * u1 + 4, u1, 0], [gb - 0.42 * u2 + 4, u2, 0], [ga - 0.42 * u2 + 4, u2, 0]], K.sun); }
    if (K.shaft) floor += '<g clip-path="url(#fl-gf)" opacity="' + (K.shaft * 1.6) + '">' + gsun + '</g>';
    floor += ao([0, MD], [0, D], [1, 0], 0) + ao([0, 0], [0, MD], [1, 0], 0);
    floor += poly([[35.2, 13.4, 0], [43.4, 13.4, 0], [43.4, 21.4, 0], [35.2, 21.4, 0]], K.rug, ' stroke="' + K.rugEdge + '" stroke-width="2"');

    // ================= under the mezzanine (drawn first; the slab covers what it should) =================
    L0 = 0;
    // the server room: scripts run here
    floor += poly([[0.3, 4.6, 0], [7.4, 4.6, 0], [7.4, 8.6, 0], [0.3, 8.6, 0]], K.glow, ' opacity="0.16"');
    for (var r = 0; r < 4; r++) {
      var rx = 0.6 + r * 1.65, rk = box(rx, 5.4, 0, 1.4, 1.2, 3.9, K.rack, { left: '#30353e', right: '#23272e' });
      for (var lz = 0.5; lz < 3.6; lz += 0.36) for (var lx = 0.15; lx < 1.2; lx += 0.28) if ((r * 5 + lz * 10 + lx * 17) % 3 < 2.1) rk += poly([[rx + lx, 6.605, lz], [rx + lx + 0.12, 6.605, lz], [rx + lx + 0.12, 6.605, lz + 0.08], [rx + lx, 6.605, lz + 0.08]], (lz * 10 + lx * 10) % 4 < 1 ? '#FFC36B' : K.led);
      add(rx + 6, rk);
    }
    add(16.4, glassWall('x', 0, 7.6, 8.6, MZ - 0.45, { tint: '#BFE6E0', door: [5.6, 7.0] }));
    add(16.5, glassWall('y', 3.5, 8.6, 7.6, MZ - 0.45, { tint: '#BFE6E0' }));
    // a walnut credenza along the back, and the coffee bar
    add(9 + 8, box(9.5, 7.3, 0, 17, 1.0, 1.1, K.walnut, { left: '#5f412a', right: '#513623' }) + box(11, 7.45, 1.1, 1.4, 0.6, 0.5, '#C9BBA6') + box(16.5, 7.4, 1.1, 0.5, 0.8, 0.9, '#2E3138') + box(22, 7.45, 1.1, 2.0, 0.6, 0.25, K.paper));
    plant(13.5, 7.5, 1.6, 'snake', '#B9785A'); plant(25.4, 7.4, 1.8, 'bush');
    var bar = box(35, 6.9, 0, 5.2, 1.4, 1.55, '#B89A74', { left: '#9E8160', right: '#8A6F51' }) + box(34.9, 6.8, 1.55, 5.4, 1.6, 0.1, '#ECE7DE', { left: '#d6cfc3', right: '#c9c1b4' });
    bar += box(35.4, 6.95, 1.65, 0.85, 0.75, 0.95, '#2E3138') + box(35.55, 7.7, 1.85, 0.5, 0.06, 0.3, '#8F949C');
    bar += box(36.7, 7.3, 1.65, 0.22, 0.22, 0.24, '#FBF9F4') + box(37.1, 7.6, 1.65, 0.22, 0.22, 0.24, '#FBF9F4') + box(38.4, 7.1, 1.65, 1.0, 0.7, 0.08, '#C9BBA6');
    bar += box(38.6, 7.2, 1.73, 0.18, 0.18, 0.2, '#C98A5A') + box(38.95, 7.35, 1.73, 0.18, 0.18, 0.2, '#D9B36A');
    add(37.6 + 7.6, bar);
    plant(42.4, 6.8, 2.2, 'fig', '#B9785A');

    // ================= the mezzanine =================
    L0 = 1000;
    add(-1, box(0, 0, MZ - 0.45, W, MD, 0.45, K.mezz, { left: K.mezzFront, right: K.mezzSide }));
    var mzf = '';
    for (var my = 0.9; my < MD; my += 0.9) { var m1 = P(0, my, MZ), m2 = P(W, my, MZ); mzf += '<line x1="' + f1(m1[0]) + '" y1="' + f1(m1[1]) + '" x2="' + f1(m2[0]) + '" y2="' + f1(m2[1]) + '" stroke="' + K.mezzLine + '" stroke-width="0.8"/>'; }
    ZB = MZ;
    mzf += poly([[13.2, 0.8, 0], [25, 0.8, 0], [25, 8, 0], [13.2, 8, 0]], K.zCom) + poly([[33.2, 0, 0], [W, 0, 0], [W, 8.6, 0], [33.2, 8.6, 0]], K.zSidd);
    var shafts = '';
    for (var sx = WX0; sx < W - 0.1; sx += 2.3125) { var xa = sx + 0.15, xb = sx + 2.16, t1 = 1.0, t2 = (Z1 - MZ) / 0.55; shafts += poly([[xa - 0.42 * t1, t1, 0], [xb - 0.42 * t1, t1, 0], [xb - 0.42 * t2, t2, 0], [xa - 0.42 * t2, t2, 0]], K.sun); }
    if (K.shaft) mzf += '<g clip-path="url(#fl-mz)" opacity="' + K.shaft + '">' + shafts + '</g>';
    mzf += ao([0, 0], [W, 0], [0, 1], 0) + ao([0, 0], [0, MD], [1, 0], 0);
    add(-0.5, mzf);

    // the library: the rulebooks every seat is held to
    add(0.6 + 4.7, box(0, 0.9, 0, 0.6, 7.6, 4.2, K.walnut, { left: '#5f412a', right: '#4a3220' }) + books('x', 0.61, 1.1, 8.3, [0.3, 1.25, 2.2, 3.15]) +
      [1.15, 2.1, 3.05].map(function (z) { return poly([[0.6, 0.9, z], [0.6, 8.5, z], [0.62, 8.5, z + 0.08], [0.62, 0.9, z + 0.08]], '#4a3220'); }).join(''));
    add(3.8, box(0.8, 0, 0, 6.0, 0.6, 4.2, K.walnut, { left: '#4a3220', right: '#5f412a' }) + books('y', 0.61, 1.0, 6.6, [0.3, 1.25, 2.2, 3.15]));
    add(3 + 4.5, sofa(2.4, 3.8, 1.3, '+x', K.sofa)); add(7.2 + 4.5, sofa(7.0, 3.8, 1.3, '-x', K.sofa));
    add(5.6 + 4.4, box(4.6, 3.9, 0, 1.2, 1.1, 0.7, K.walnut, { left: '#5f412a', right: '#513623' }) + box(4.9, 4.1, 0.7, 0.6, 0.45, 0.08, K.paper));

    // the committee room
    add(19 + 3, glow(19, 4.4, 0, 5.4, true, 0.8));
    add(19 + 4.2 - 0.6, chair(16.6, 2.4, '+y') + chair(18.5, 2.2, '+y') + chair(21.6, 2.4, '+y'));
    front(19 + 4.2, shadow(19, 4.4, 2.6, 0.08) + box(15, 3.2, 1.3, 8, 2.4, 0.16, K.walnut, { left: '#5f412a', right: '#513623' }) + box(16, 3.9, 0, 0.3, 1.0, 1.3, '#3a3f47') + box(21.7, 3.9, 0, 0.3, 1.0, 1.3, '#3a3f47'));
    front(19 + 4.3, poly([[17.6, 4.1, 1.47], [18.6, 4.1, 1.47], [18.6, 4.8, 1.47], [17.6, 4.8, 1.47]], K.paper) + poly([[20.2, 4.0, 1.47], [20.9, 4.0, 1.47], [20.9, 4.6, 1.47], [20.2, 4.6, 1.47]], '#E6DFD0'));
    front(19 + 7.0, chair(16.6, 6.2, '-y') + chair(19.1, 6.4, '-y') + chair(21.6, 6.2, '-y'));
    front(25 + 8, glassWall('x', 13.2, 25, 8, 4.6, { door: [13.6, 15.2] }));
    add(13.2 + 0.5, glassWall('y', 0, 8, 13.2, 4.6));
    front(25 + 8 + 0.01, glassWall('y', 0, 8, 25, 4.6, { door: [5.8, 7.4] }));

    // Sidd's corner office
    add(39 + 1.8, chair(39.2, 2.2, '+y', { tall: true, col: '#7A6655', seat: '#8A7563' })); // tan leather, so his suit reads against it
    front(39 + 4, box(36.8, 3, 0, 4.8, 2.1, 1.48, K.walnut, { left: '#5f412a', right: '#513623' }));
    front(39 + 4.1, box(37.05, 4.6, 1.48, 0.08, 0.08, 0.75, '#2E3138') + box(36.92, 4.47, 2.2, 0.34, 0.34, 0.16, '#2E3138') + box(40.3, 3.5, 1.48, 0.9, 0.7, 0.05, K.paper));
    front(39 + 4.13, glow(39.6, 3.9, 1.49, 2.6, true, 0.9));
    front(37.5 + 6.6, chair(37.6, 6.4, '-y', { col: '#6A5848', seat: '#7A6655' }) + chair(40.6, 6.4, '-y', { col: '#6A5848', seat: '#7A6655' }));
    plant(42.9, 7.4, 2.6, 'snake', '#B9785A');
    front(33.2 + 0.5, glassWall('y', 0, 8.6, 33.2, 4.6, { door: [6.8, 8.2] }));
    front(W + 8.6 + 0.5, '<g>' + glassWall('x', 33.2, W, 8.6, 4.6) + '</g>');
    // the gallery between the rooms, where the stair lands
    plant(26.2, 6.9, 2.2, 'fig'); plant(29.6, 1.0, 2.6, 'snake', '#B9785A');
    // glass balustrade along the edge, open where the stair arrives
    front(MD + W + 2, '<g>' + glassWall('x', 0, 31.4, MD - 0.05, 1.15, { step: 2.2, rail: true }) + glassWall('x', 33.4, W, MD - 0.05, 1.15, { step: 2.2, rail: true }) + '</g>');
    ZB = 0;

    // ================= the open floor in front =================
    L0 = 2000;
    // the stair: risers to the mezzanine edge, with a glass rail on the open side
    var N = 12, run = 7 / N, rise = MZ / N, stair = '';
    for (var st = 0; st < N; st++) stair += box(31.4, MD + st * run, 0, 2.0, run, MZ - st * rise, '#CDAA7D', { left: '#B89A74', right: '#6B4E36' });
    var g1 = P(33.42, MD, MZ + 1.15), g2 = P(33.42, MD + 7, 1.15), g3 = P(33.42, MD + 7, 0.1), g4 = P(33.42, MD, MZ);
    stair += '<polygon points="' + [g1, g2, g3, g4].map(function (g) { return f1(g[0]) + ',' + f1(g[1]); }).join(' ') + '" fill="' + K.glass + '" opacity="0.3"/><line x1="' + f1(g1[0]) + '" y1="' + f1(g1[1]) + '" x2="' + f1(g2[0]) + '" y2="' + f1(g2[1]) + '" stroke="' + K.frame + '" stroke-width="2"/>';
    add(33.4 + MD + 3.5, stair);

    // a desk whose sitter faces us (+y): the monitors show us their backs, low enough to see a face over them
    function desk(x, y, w, col, o) {
      o = o || {};
      add(x + w / 2 + y - 1.6, chair(x + w / 2, y - 1.1, '+y', { tall: o.tall }));
      var s = shadow(x + w / 2, y + 0.9, w * 0.5, 0.1) + box(x + 0.15, y + 0.1, 0, 0.16, 1.5, 1.36, K.leg) + box(x + w - 0.31, y + 0.1, 0, 0.16, 1.5, 1.36, K.leg) +
        poly([[x + 0.3, y + 1.0, 0.45], [x + w - 0.3, y + 1.0, 0.45], [x + w - 0.3, y + 1.0, 1.36], [x + 0.3, y + 1.0, 1.36]], dk(col, 0.2)) + box(x, y, 1.36, w, 1.75, 0.12, col);
      s += glow(x + w * 0.5, y + 0.7, 1.5, 2.3, true, 0.85);
      s += box(x + 0.15, y + 0.5, 1.48, 1.15, 0.1, 0.72, '#2c3037', { left: '#3b414b' }) + box(x + 0.65, y + 0.6, 1.48, 0.16, 0.12, 0.2, '#3a3f47');
      s += box(x + w - 0.95, y + 0.8, 1.48, 0.75, 0.75, 0.04 + (o.pile || 0.1), K.paper, { left: '#d8d1c3', right: '#cbc3b4' });
      if (o.mug) s += box(x + 1.6, y + 1.25, 1.48, 0.24, 0.24, 0.28, o.mug);
      front(x + w / 2 + y + 1.6, s);
    }
    desk(10.8, 12.2, 3.5, K.desk, { mug: '#C2473A', pile: 0.5 });
    desk(16.0, 12.2, 3.5, K.desk, { mug: '#3E8E8A' });
    desk(21.2, 12.2, 3.5, K.desk, { pile: 0.75 });
    desk(12.4, 17.4, 3.5, K.desk, { mug: '#E0A93B' });
    desk(17.6, 17.4, 3.5, K.desk, { mug: '#5C7FB8', pile: 0.25 });
    // risk sits alone at the foot of the stair: nothing goes up without passing this desk
    desk(26.6, 14.6, 3.9, '#B98F62', { pile: 0.35, mug: '#ECE7DE' });
    // the reviewer works in a separate glass room
    add(35.2 + 13.4, glassWall('x', 35.2, 43.4, 13.4, 4.4)); add(43.4 + 13.4, glassWall('y', 13.4, 21.4, 43.4, 4.4));
    desk(37.3, 16.6, 4.1, '#8FA3B5', { pile: 0.6 });
    front(35.2 + 21.4 + 4, glassWall('y', 13.4, 21.4, 35.2, 4.4, { door: [18.8, 20.6] }));
    front(43.4 + 21.4 + 1, glassWall('x', 35.2, 43.4, 21.4, 4.4));

    [[17, 14.5, 8], [28.5, 15.5, 4.5], [39.3, 17.4, 5], [37.5, 8.6, 4.5], [4, 20, 4]].forEach(function (g) { floor += glow(g[0], g[1], 0, g[2], true, 0.55); });
    // stools at the bar
    add(37 + 9.4, stool(36.2, 9.5) + stool(37.9, 9.5) + stool(39.6, 9.5));
    plant(32.4, 21.6, 2.2, 'bush'); plant(26.0, 20.8, 2.4, 'fig', '#B9785A'); plant(9.0, 10.0, 2.4, 'snake', '#B9785A');

    // the lobby: reception in front of the logo wall
    add(3.6 + 21.1, box(3.0, 19.6, 0, 1.2, 3.0, 2.3, '#CDAA7D', { left: '#b28f63', right: '#9a7a52' }) + box(2.9, 19.5, 2.3, 1.4, 3.2, 0.12, '#EFE9DD') + box(3.2, 20.4, 2.42, 0.8, 1.0, 0.05, '#2E3138'));
    plant(0.5, 22.3, 2.8, 'fig');

    items.sort(function (m, n) { return m.k - n.k; });
    var M = 8, minX = P(0, D, 0)[0] - 0.4 * C * S - M, maxX = P(W, 0, 0)[0] + M, minY = P(0, 0, H)[1] - M - 8, maxY = P(W, D, -0.9)[1] + M;
    var join = function (f) { return items.filter(function (i) { return !!i.f === f; }).map(function (i) { return i.s; }).join(''); };
    return { x: minX, y: minY, w: maxX - minX, h: maxY - minY, defs: defs + AOD, back: back + floor + join(false), front: join(true) };
  }
  window.FLOOR = { build: build };
})();
