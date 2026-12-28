/* The office: pre-rendered layers (tools/office) with the people, their memo, the clocks and the ticker drawn between them.
   It runs on the visitor's own clock. The one request it makes is for Sidd's current city (WHERE). */
(function () {
  var V = 2, WHERE = 'https://where.bigsidd-75f.workers.dev/now.json', AWAKE = [7, 23]; // Sidd's desk hours, wherever Sidd is
  var home = { zone: 'America/Los_Angeles', city: 'Los Angeles' };
  var BOX = { x: -379.0053, y: -239.2, w: 644, h: 522 }, SCALE = 0.6, MZ = 6.2, SPEED = 56, BEACON = [28.4 + 6.5 / 9.353, 0, 11.45];
  var $ = function (id) { return document.getElementById(id); }, root = document.documentElement;
  var cv = $('office'), view = $('view'), g = cv.getContext('2d'), art = document.createElement('canvas'), a = art.getContext('2d');
  art.width = BOX.w; art.height = BOX.h;

  function at(x, y, z) { // floor coordinates to art pixels
    return [Math.round(((x - y) * 0.8660254 * 18 - BOX.x) * SCALE), Math.round(((x + y) * 9 - z * 18 - BOX.y) * SCALE)];
  }

  // ---------- who sits where ----------
  var WHO = {
    value: { p: [12.55, 11.1, 0], tag: 'Value', name: 'Value analyst', runs: 'Runs on Claude', does: 'Estimates what the company is worth and compares that with the share price.' },
    growth: { p: [17.75, 11.1, 0], tag: 'Growth', name: 'Growth analyst', runs: 'Runs on Claude', does: 'Sizes the market, then checks whether growing in it makes money.' },
    fundamentals: { p: [22.95, 11.1, 0], tag: 'Fundamentals', name: 'Fundamentals analyst', runs: 'Runs on Claude', does: 'Goes through margins, debt and cash flow, and flags accounting that looks off.' },
    sentiment: { p: [14.15, 16.3, 0], tag: 'Sentiment', name: 'Sentiment analyst', runs: 'Runs on Claude', does: 'Follows the news, insiders buying and selling, and what the big funds report owning.' },
    technical: { p: [19.35, 16.3, 0], tag: 'Technical', name: 'Technical analyst', runs: 'Runs on Claude', does: 'Reads the price chart: trend, volume and momentum.' },
    risk: { p: [28.55, 13.5, 0], tag: 'Risk', name: 'Risk manager', runs: 'Runs on Claude', does: 'Puts the five reports side by side, flags where they conflict, and lists what could go wrong.' },
    pm: { p: [18.5, 2.2, MZ], tag: 'Portfolio manager', name: 'Portfolio manager', runs: 'Runs on Claude', does: 'Hands out the work, then turns it all into one memo with a recommendation. Can’t approve that memo.' },
    reviewer: { p: [39.35, 15.5, 0], tag: 'Reviewer', name: 'Reviewer', runs: 'Runs on ChatGPT', does: 'Goes back to the original sources and redoes the sums. Reports to me, not to the portfolio manager.' },
    sidd: { p: [39.2, 2.1, MZ], tag: 'Sidd', name: 'Sidd', runs: 'Human', does: 'That’s me. I read the memo and the review, and I make the decision.' }
  };
  var KEYS = Object.keys(WHO), FIVE = KEYS.slice(0, 5), ROW2 = ['sentiment', 'technical', 'reviewer'];

  // ---------- the routes people walk ----------
  var AISLE = [25.5, 15.1, 0], FOOT = [32.4, 17.2, 0], STEP = [32.4, 16, 0], LAND = [32.4, 8.8, MZ], HALL = [32.4, 6.8, MZ];
  var OUT = {
    value: [[15.1, 11.1, 0], [15.1, 15.1, 0], AISLE], growth: [[20.3, 11.1, 0], [20.3, 15.1, 0], AISLE], fundamentals: [[25.4, 11.1, 0], AISLE],
    sentiment: [[16.8, 16.3, 0], [16.8, 15.1, 0], AISLE], technical: [[22, 16.3, 0], [22, 15.1, 0], AISLE],
    risk: [[26, 13.5, 0], [26, 17.2, 0], FOOT, STEP, LAND, HALL, [24, 6.8, MZ], [24, 4.6, MZ]],
    pm: [[18.5, 1.4, MZ], [24, 1.4, MZ], [24, 6.8, MZ], HALL, LAND, STEP, FOOT, [32.4, 19.7, 0], [36.2, 19.7, 0], [36.2, 17.6, 0]],
    reviewer: [[36.2, 15.5, 0], [36.2, 19.7, 0], [32.4, 19.7, 0], FOOT, STEP, LAND, [32.4, 7.5, MZ], [35.6, 7.5, MZ], [35.6, 4.2, MZ]]
  };
  function route(who, back) {
    var pts = [WHO[who].p].concat(OUT[who]), len = [0];
    if (back) pts = pts.map(function (p) { return p[1] === 15.1 ? [p[0], 14.2, 0] : p; }).reverse(); // the way back is the lane nearer the first desks
    for (var i = 1; i < pts.length; i++) { var p = at.apply(null, pts[i - 1]), q = at.apply(null, pts[i]); len.push(len[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1])); }
    return { pts: pts, len: len, total: len[len.length - 1], s: len[len.length - 1] / SPEED };
  }
  var LEGS = []; // every walk in the loop: who, when, which way, and what they carry
  function walk(who, t, back, memo, mark) { var r = route(who, back), l = { who: who, t: t, end: t + r.s, r: r, back: back, memo: memo, mark: mark }; LEGS.push(l); return l.end; }

  // ---------- one case, start to finish ----------
  var STEPS = [], T = 0;
  function step(o) { o.t0 = T; STEPS.push(o); T += o.s; return o; }
  step({ s: 4.5, stage: 0, on: FIVE, cap: 'Five analysts study the same company, each on their own.' });
  // the five set off so that they reach the risk desk one at a time
  var last5 = 0; ['fundamentals', 'technical', 'growth', 'sentiment', 'value'].forEach(function (k, i) { last5 = T + 1.1 + i; walk(k, last5 - route(k).s, 0, 1); walk(k, last5 + 0.3, 1); });
  step({ s: last5 - T + 0.5, stage: 1, follow: 'growth', cap: 'They walk their reports over to the risk manager.' });
  step({ s: 3.6, stage: 1, on: ['risk'], cap: 'The risk manager looks for what they missed.' });
  var e1 = walk('risk', T, 0, 1); walk('risk', e1 + 0.6, 1); step({ s: e1 - T + 0.4, stage: 2, follow: 'risk', cap: 'The risk manager takes it all upstairs.' });
  step({ s: 4, stage: 2, on: ['pm'], cap: 'The portfolio manager writes one memo.' });
  function deliver(cap) { var e = walk('pm', T, 0, 1); step({ s: e - T + 0.3, stage: 3, follow: 'pm', cap: cap }); }
  deliver('The memo goes down to the reviewer’s room.');
  step({ s: 3.6, stage: 3, on: ['reviewer'], cap: 'The reviewer checks it against the original sources.' });
  var e2 = walk('pm', T, 1, 1, '#D9402F'); step({ s: e2 - T + 0.2, stage: 3, follow: 'pm', cap: 'This one fails, so back upstairs it goes.' });
  step({ s: 3, stage: 3, on: ['pm'], cap: 'The portfolio manager fixes it.' });
  deliver('The new version gets its own review.');
  step({ s: 3, stage: 3, on: ['reviewer'], cap: 'It passes this time.' });
  walk('pm', T, 1); var e3 = walk('reviewer', T + 0.9, 0, 1, '#3E9B5F'); step({ s: e3 - T + 0.3, stage: 4, follow: 'reviewer', cap: 'The reviewer takes it to Sidd.' });
  var e4 = walk('reviewer', T + 0.8, 1); step({ s: e4 - T + 0.8, stage: 4, on: ['sidd'], cap: 'Sidd reads it and decides.', away: 'Sidd’s away from the desk, so the memo waits there.' });
  var LOOP = T, STAGE = [0, 1, 2, 3, 4].map(function (n) { var s = STEPS.filter(function (s) { return s.stage === n; })[0]; return n < 3 ? s.t0 : s.t0 + s.s - 2; }); // the last two open as the memo arrives

  function flip(c) { var o = document.createElement('canvas'), x = o.getContext('2d'); o.width = c.width; o.height = c.height; x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(c, 0, 0); return o; }
  var sit = {}, go = {};
  KEYS.forEach(function (k) {
    sit[k] = [{}, { type: 1 }, { type: 2 }, { blink: 1 }, { nod: 1 }].map(function (f) { return PEOPLE.sprite(k, f); });
    go[k] = [0, 1].map(function (b) { var f = [0, 1, 2, 3, 'stand'].map(function (n) { return PEOPLE.walker(k, n, b); }); return [f, f.map(flip)]; });
  });

  // where someone is at time t: null when seated
  function whereIs(k, t) {
    var legs = LEGS.filter(function (l) { return l.who === k; }), i, l, prev = null;
    for (i = 0; i < legs.length; i++) { if (legs[i].t <= t) prev = legs[i]; }
    if (!prev || (t >= prev.end && prev.back)) return null;
    l = prev.r; var d = Math.min(l.total, (t - prev.t) * SPEED), n = 1; while (n < l.len.length - 1 && d > l.len[n]) n++;
    var A = l.pts[n - 1], B = l.pts[n], u = (d - l.len[n - 1]) / (l.len[n] - l.len[n - 1] || 1), moving = t < prev.end;
    var dx = B[0] - A[0], dy = B[1] - A[1], away = Math.abs(dx) > Math.abs(dy) ? dx < 0 : dy < 0, mirror = Math.abs(dx) > Math.abs(dy);
    if (!moving && k !== 'pm') { away = 0; mirror = k !== 'risk'; } // handing it over: turn to the desk
    return { p: [A[0] + dx * u, A[1] + dy * u, A[2] + (B[2] - A[2]) * u], f: moving ? Math.floor(d / 6) % 4 : 4, away: +away, mirror: +mirror, memo: moving && prev.memo, mark: prev.mark };
  }

  // ---------- lettering for the walls and the ticker: 7 pixels tall, sheared to the wall ----------
  var FONT = {}; ('A:01101001100111111001100110010000|B:1110100110011110100110011110|C:0110100110001000100010010110|D:1110100110011001100110011110|E:1111100010001110100010001111|F:1111100010001110100010001000|G:0110100110001011100110010110|H:1001100110011111100110011001|I:1111111|K:1001101011001000110010101001|L:1000100010001000100010001111|N:1001110111011011101110011001|O:0110100110011001100110010110|P:1110100110011110100010001000|R:1110100110011110110010101001|S:0111100010000110000100011110|U:1001100110011001100110010110|Y:1001100110010111000100010110|' +
    '0:0110100110011001100110010110|1:010110010010010010111|2:0110100100010010010010001111|3:1110000100010110000100011110|4:0010011010101010111100100010|5:1111100011100001000110010110|6:0110100010001110100110010110|7:1111000100010010001001000100|8:0110100110010110100110010110|9:0110100110010111000100010110|::0010100').split('|').forEach(function (s) { var bits = s.slice(2); FONT[s[0]] = { w: Math.floor(bits.length / 7), b: bits }; });
  FONT.T = { w: 5, b: '11111001000010000100001000010000100' }; FONT.M = { w: 5, b: '10001110111010110101100011000110001' }; FONT.V = { w: 5, b: '10001100011000101010010100010000100' }; FONT.W = { w: 5, b: '10001100011000110101101011101110001' };
  FONT[' '] = { w: 2, b: '00000000000000' };
  function width(text) { return text.split('').reduce(function (n, c) { return n + FONT[c].w + 1; }, -1); }
  function letter(o, text, size, col, dir, from, to) { // dir -1 climbs to the right (the left wall), 1 falls to the right (the mezzanine edge)
    var n = 0; a.fillStyle = col;
    text.split('').forEach(function (ch) {
      var f = FONT[ch];
      for (var i = 0; i < f.b.length; i++) if (f.b[i] === '1') for (var c = 0; c < size; c++) {
        var x = (n + i % f.w) * size + c + (from || 0); if (to && (x < 0 || x >= to)) continue;
        a.fillRect(o[0] + x, o[1] + Math.round(x * 0.577 * dir) + Math.floor(i / f.w) * size, 1, size);
      }
      n += f.w + 1;
    });
  }

  // ---------- clocks ----------
  function clock(zone) {
    var o = {}; new Intl.DateTimeFormat('en-US', { timeZone: zone, hour: 'numeric', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).forEach(function (p) { o[p.type] = p.value; });
    var h = +o.hour % 24; return { h: h, face: (h % 12 || 12) + ':' + o.minute, half: h < 12 ? 'AM' : 'PM' };
  }
  var you, sidd;
  function tick() {
    you = clock(); sidd = clock(home.zone);
    $('t-you').textContent = you.face + ' ' + you.half; $('t-sidd').textContent = sidd.face + ' ' + sidd.half; $('town').textContent = home.city;
  }
  function siddIn() { return sidd.h >= AWAKE[0] && sidd.h < AWAKE[1]; }
  // Sidd's phone tells one small service which big city it's in. No answer, or Sidd's at home: Los Angeles.
  function follow() {
    if (!window.fetch || !window.AbortController) return;
    var c = new AbortController(); setTimeout(function () { c.abort(); }, 3000);
    fetch(WHERE, { signal: c.signal }).then(function (r) { return r.ok ? r.json() : {}; }).then(function (d) {
      if (!d.tz || !d.city || d.home) return;
      new Intl.DateTimeFormat('en-US', { timeZone: d.tz }); home = { zone: d.tz, city: d.city }; tick(); draw();
    }).catch(function () {});
  }

  // ---------- the light ----------
  var layers = {}, sky = root.dataset.sky, NAMES = ['back', 'mid', 'seats', 'front'];
  function load(t) {
    if (layers[t]) return;
    layers[t] = NAMES.map(function (l) { var i = new Image(); i.onload = function () { i.ok = 1; draw(); }; i.onerror = function () { delete layers[t]; }; /* so the next switch tries again */ i.src = 'assets/office/' + l + '-' + t + '.png?v=' + V; return i; });
  }
  function setSky(t) {
    sky = root.dataset.sky = t; load(t); backdrop(); draw();
    $('lights').textContent = t === 'night' ? 'See it by day' : 'See it at night';
  }

  // ---------- drawing ----------
  var now = 0, last = '', open = '', hover = '', cam = null, zoomAt = 2.2, buttons = {};
  function pool(p, r) { // a solid middle and a dithered edge, like the lamps in the drawing
    a.fillStyle = 'rgba(255,190,98,.3)';
    for (var y = -r; y <= r; y++) { var w = Math.round(Math.sqrt(r * r - y * y) * 1.75), m = Math.abs(y) < r * 0.68 ? Math.round(Math.sqrt(r * r * 0.4624 - y * y) * 1.75) : 0; if (m) a.fillRect(p[0] - m, p[1] + y, m * 2, 1); for (var x = -w; x < w; x++) if ((x < -m || x >= m) && (x + y) & 1) a.fillRect(p[0] + x, p[1] + y, 1, 1); }
  }
  // the market wall: made-up shapes that keep moving, no real prices
  function chart(x, i, j, w, h, col) { var o = at(x, 7.22, 1.95); a.fillStyle = col; for (var c = 0; c < w; c++) a.fillRect(o[0] + 2 + i + c, o[1] - j - h + Math.round((2 + i + c) * 0.577), 1, h); }
  function noise(n) { var v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); }
  function market() {
    var t = Math.floor(now / 1.6), i, lvl = function (n) { return 6 + Math.round(3 * Math.sin(n * 0.55) + 4 * noise(n) - 2); /* the floor above hides anything over 14 */ };
    for (i = 0; i < 11; i++) { var A = lvl(t + i), B = lvl(t + i + 1), up = B >= A, col = up ? '#4FE08A' : '#FF5B47', lo = Math.min(A, B); chart(9.7, i * 4 + 1, Math.max(0, lo - 2), 1, Math.abs(B - A) + 4, col); chart(9.7, i * 4, lo, 3, Math.abs(B - A) + 1, col); }
    for (i = 0; i < 4; i++) chart(15.3, 0, 1 + i * 4, 44, 1, '#25305C');
    for (i = 0; i < 22; i++) { var v = lvl(t * 0.5 + i * 0.6), n = lvl(t * 0.5 + (i + 1) * 0.6); chart(15.3, i * 2, Math.min(v, n), 2, Math.abs(n - v) + 1, '#79F0DC'); }
    for (i = 0; i < 9; i++) chart(20.9, i * 5, 0, 3, 3 + Math.round(10 * noise(i * 7 + Math.floor((t + i) / 4))), i % 3 === 2 ? '#FFD27A' : '#5C93F0');
  }
  function memo(x, y, mark) {
    a.fillStyle = '#14213D'; a.fillRect(x - 1, y - 1, 9, 11); a.fillStyle = '#FFFDF5'; a.fillRect(x, y, 7, 9);
    a.fillStyle = '#9AA6B8'; a.fillRect(x + 1, y + 2, 5, 1); a.fillRect(x + 1, y + 4, 5, 1);
    if (mark) { a.fillStyle = mark; a.fillRect(x + 1, y + 2, 5, 5); }
  }
  function seated(k, i, on) {
    var busy = on.indexOf(k) >= 0, beat = Math.floor(now * (busy ? 7 : 1.6) + i * 1.7), f = busy ? 1 + beat % 2 : (beat % 9 === 0 ? 4 : 0), p = WHO[k].p, q = at(p[0], p[1], p[2] + 0.75);
    if (!busy && (now + i * 1.31) % 4.3 < 0.14) f = 3;
    figure(sit[k][f], q[0] - 10, q[1] - 27, k);
  }
  function figure(c, x, y, k) {
    if (k === hover || k === open) { // a one-pixel outline round whoever is picked
      [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (d) { a.drawImage(glow(k, c), x + d[0], y + d[1]); });
    }
    a.drawImage(c, x, y);
  }
  var lit = new Map();
  function glow(k, c) { if (!lit.has(c)) { var o = document.createElement('canvas'), x = o.getContext('2d'); o.width = c.width; o.height = c.height; x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#FFD27A'; x.fillRect(0, 0, o.width, o.height); lit.set(c, o); } return lit.get(c); }
  function walking(k, w) {
    var q = at.apply(null, w.p), x = q[0] - 9, y = q[1] - 36;
    if (w.memo && w.away) memo(w.mirror ? x - 1 : x + 11, y + 15, w.mark);
    figure(go[k][w.away][w.mirror][w.f], x, y, k);
    if (w.memo && !w.away) memo(w.mirror ? x + 12 : x - 1, y + 15, w.mark);
  }
  // which gap between the layers a walker belongs in: behind the first desks, in the aisle, or in front of the second row's chairs
  function depth(p) { return p[2] > 0 || p[1] < 9 || p[1] < 12.1 || (p[0] > 26.1 && p[0] < 30.6 && p[1] < 14.5) ? 0 : p[1] < 15.6 && p[0] < 31 ? 1 : 2; }

  function draw() {
    var L = layers[sky]; if (!L || !L.every(function (i) { return i.ok; })) return;
    var t = now % LOOP, st = STEPS.filter(function (s) { return t >= s.t0; }).pop(), on = st.on || [], here = siddIn(), out = {}, i;
    KEYS.forEach(function (k) { out[k] = whereIs(k, t); });
    a.clearRect(0, 0, BOX.w, BOX.h); a.drawImage(L[0], 0, 0);
    market();
    // the sign, the clocks, the ticker, and the light on the tower outside
    var s1 = 'INVESTMENT', s2 = 'COMMITTEE'; letter(at(0.05, 23.15, 9.6), s1, 1, '#FFD27A', -1); letter(at(0.05, 23.15, 8.6), s2, 1, '#FFD27A', -1);
    [[you, 'YOU', 10.5], [sidd, 'SIDD', 6.9]].forEach(function (c) { letter(at(0.05, 16.2, c[2]), c[1], 1, '#8FB0EA', -1); letter(at(0.05, 16.2, c[2] - 0.95), c[0].face, 2, '#FFD27A', -1); letter(at(0.05, 11.6, c[2]), c[0].half, 1, '#8FB0EA', -1); });
    var tape = KEYS.map(function (k) { var act = on.indexOf(k) >= 0, w = out[k]; if (k === 'sidd' && !here) act = false; return [WHO[k].tag.toUpperCase().replace('PORTFOLIO MANAGER', 'PM') + (w ? (w.f < 4 ? ' WALKING' : ' WAITING') : k === 'sidd' && !here ? ' OUT' : act ? ' WORKING' : ' READY'), act ? '#FFC24D' : w ? '#79E0CF' : '#7E8BC4']; });
    var full = tape.reduce(function (n, x) { return n + width(x[0]) + 14; }, 0), x0 = -Math.floor(now * 16) % full, o = at(0.2, 9, MZ - 0.17);
    for (var rep = 0; rep < 2; rep++) tape.forEach(function (x) { var w = width(x[0]); if (x0 < 288 && x0 + w > 0) letter(o, x[0], 1, x[1], 1, x0, 288); x0 += w + 14; });
    if (sky !== 'day' && now % 2.2 < 1.1) { var b = at.apply(null, BEACON); a.fillStyle = '#FF4B3E'; a.fillRect(b[0] - 1, b[1] - 1, 2, 2); }
    // whoever has the case gets the light
    if (sky !== 'day') on.forEach(function (k) { if (k === 'sidd' && !here) return; var p = WHO[k].p, q = at(p[0] + 0.6, p[1] + 1.8, p[2]); pool(q, on.length > 1 ? 12 : 21); });
    // people and layers, far to near
    var order = function (keys, d) { keys.filter(function (k) { return out[k] && depth(out[k].p) === d; }).sort(function (m, n) { return out[m].p[0] + out[m].p[1] - out[n].p[0] - out[n].p[1]; }).forEach(function (k) { walking(k, out[k]); }); };
    var sitting = function (keys) { keys.forEach(function (k) { if (!out[k] && (k !== 'sidd' || here)) seated(k, KEYS.indexOf(k), on); }); };
    sitting(['pm', 'sidd', 'value', 'growth', 'fundamentals', 'risk']); order(KEYS, 0); a.drawImage(L[1], 0, 0);
    order(KEYS, 1); a.drawImage(L[2], 0, 0); sitting(ROW2); order(KEYS, 2); a.drawImage(L[3], 0, 0);
    if (st.stage === 4 && st.on) for (var u = 0; u < 1; u += 0.05) for (var v = 0; v < 1; v += 0.05) { // the signed-off memo, flat on Sidd's desk
      var dq = at(38.5 + u * 1.2, 3.5 + v * 1.3, MZ + 1.5), seal = u > 0.45 && u < 0.85 && v > 0.45 && v < 0.85; a.fillStyle = seal ? '#2F8A50' : (v > 0.15 && v < 0.24 || v > 0.33 && v < 0.4) && u > 0.12 && u < 0.88 ? '#9AA6B8' : '#FFFDF5'; a.fillRect(dq[0], dq[1], 1, 1);
    }
    // failed or passed, over the reviewer's room
    var verdict = st.cap.indexOf('fails') > 0 && t - st.t0 < 2.2 ? ['SENT BACK', '#D9402F'] : st.cap.indexOf('passes') > 0 && t - st.t0 > 0.6 ? ['PASSED', '#2F8A50'] : null;
    if (verdict) { var vq = at(39.3, 15.5, 4.6), vw = width(verdict[0]); a.fillStyle = '#FFFDF5'; a.fillRect(vq[0] - vw / 2 - 6, vq[1] - 14, vw + 12, 17); a.fillStyle = verdict[1]; a.fillRect(vq[0] - vw / 2 - 5, vq[1] - 13, vw + 10, 15); flatText(verdict[0], Math.round(vq[0] - vw / 2), vq[1] - 9, '#FFFFFF'); }

    // ---------- to the screen ----------
    var spot = function (k) { var p = out[k] ? out[k].p : WHO[k].p, q = at.apply(null, p); return [q[0], q[1] - (out[k] ? 20 : 22)]; };
    var lead = open || st.follow || on[0], focus = on.length > 1 && !open ? at(17, 13, 1) : spot(lead);
    var w = cv.clientWidth, h = cv.clientHeight, dpr = window.devicePixelRatio || 1; if (!w) return;
    var fit = w / BOX.w, phone = h / w > 0.83, /* home.css gives phones a taller window */ css = fit, cx = 0, cy = 0, W, H, k2;
    if (phone) { // the whole building first, then a closer look that follows the case
      var close = Math.round(1.3 * dpr) / dpr, want = open || (zoomAt <= 0 && !still) ? close : fit; if (!cam) cam = { s: fit, x: BOX.w / 2, y: BOX.h / 2 };
      var ease = still ? 1 : 0.07; cam.s += (want - cam.s) * ease; if (Math.abs(cam.s - want) < 0.004) cam.s = want; css = cam.s;
      var vw = w / css, vh = h / css, lim = function (v, half, size) { return half * 2 >= size ? size / 2 : Math.max(half, Math.min(size - half, v)); };
      cam.x += (lim(want === fit ? BOX.w / 2 : focus[0], w / want / 2, BOX.w) - cam.x) * ease; cam.y += (lim(want === fit ? BOX.h / 2 : focus[1], h / want / 2, BOX.h) - cam.y) * ease;
      cx = lim(cam.x, vw / 2, BOX.w) - vw / 2; cy = lim(cam.y, vh / 2, BOX.h) - vh / 2; W = Math.round(w * dpr); H = Math.round(h * dpr); k2 = css * dpr;
    } else { k2 = Math.max(1, Math.ceil(css * dpr - 0.02)); W = BOX.w * k2; H = BOX.h * k2; }
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    g.imageSmoothingEnabled = false; g.clearRect(0, 0, W, H); g.drawImage(art, Math.round(-cx * k2), Math.round(-cy * k2), Math.round(BOX.w * k2), Math.round(BOX.h * k2));

    // the name over whoever has the case, a button over everyone, and the line that says what is happening
    var toView = function (q) { return [(q[0] - cx) * css, (q[1] - cy) * css]; };
    KEYS.forEach(function (k) {
      var b = buttons[k], q = toView(spot(k)), off = q[0] < 6 || q[0] > w - 6 || q[1] < 6 || q[1] > h - 6;
      b.style.transform = 'translate(' + Math.round(q[0] - 22) + 'px,' + Math.round(q[1] - 22) + 'px)'; b.style.visibility = off ? 'hidden' : '';
    });
    var tag = $('tag'), named = hover || open || (on.length === 1 ? on[0] : st.follow && st.stage !== 1 ? st.follow : ''), label = named ? WHO[named].tag : '';
    if (label && named === 'sidd' && !here) label = hover || open ? 'Sidd (away)' : ''; if (verdict && named !== hover && named !== open) label = '';
    if (tag.textContent !== label) tag.textContent = label;
    if (label) { var q = toView(spot(named)), half = tag.offsetWidth / 2; tag.style.transform = 'translate(' + Math.round(Math.max(4, Math.min(w - 2 * half - 4, q[0] - half))) + 'px,' + Math.round(Math.max(2, q[1] - 17 * css - tag.offsetHeight - 6)) + 'px)'; }
    var cap = st.away && !here ? st.away : st.cap;
    if (cap !== last) { $('cap').textContent = cap; last = cap; stages.forEach(function (b, n) { if (n === st.stage) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); }); }
  }
  function flatText(text, x, y, col) { a.fillStyle = col; text.split('').forEach(function (ch) { var f = FONT[ch]; for (var i = 0; i < f.b.length; i++) if (f.b[i] === '1') a.fillRect(x + i % f.w, y + Math.floor(i / f.w), 1, 1); x += f.w + 1; }); }

  // ---------- the sky behind the page, with the city at its foot ----------
  function backdrop() {
    var c = $('sky'), PX = 3, w = Math.ceil(root.clientWidth / PX), h = Math.ceil(c.clientHeight / PX), s = c.getContext('2d'), r = 11, css = getComputedStyle(root), n, x;
    var v = function (name) { return css.getPropertyValue(name).trim(); }, rnd = function () { r = r * 16807 % 2147483647; return r / 2147483647; }, box = function (col, x, y, w, h) { s.fillStyle = col; s.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
    for (n = 0; n < 9; n++) rnd();
    c.width = w; c.height = h;
    // stars and clouds keep clear of the words
    var words = [].map.call(document.querySelectorAll('header p, h1, .say, #cap, .stages, .tools'), function (e) { var b = e.getBoundingClientRect(); return [b.left / PX - 3, (b.top + scrollY) / PX - 3, b.right / PX + 3, (b.bottom + scrollY) / PX + 3]; });
    var clear = function (x, y, w, h) { return !words.some(function (b) { return x < b[2] && x + w > b[0] && y < b[3] && y + h > b[1]; }); };
    // the glow on the horizon, in steps
    var bands = v('--glow').split(' '), bh = 15; bands.forEach(function (col, i) { box(col, 0, h - bh * (bands.length - i) - 6, w, h); });
    if (sky === 'night') for (n = 0; n < w * h / 900; n++) { x = rnd() * w; var y = rnd() * (h - 90), big = rnd() < 0.2; if (clear(x, y, 1, 1)) box(big ? '#C9CEF2' : '#4A5490', x, y, 1, 1); }
    else for (n = 0; n < Math.max(4, w / 45); n++) { var cx = rnd() * w, cy = 14 + rnd() * (h - 120), cw = 22 + rnd() * 26; if (!clear(cx - 6, cy - 3, cw + 6, 9)) continue; box(v('--cloud'), cx, cy, cw, 4); box(v('--cloud'), cx + 5, cy - 3, cw * 0.5, 3); box(v('--cloud'), cx - 6, cy + 4, cw * 0.8, 2); }
    [{ c: '--far', w: [9, 13], h: [26, 22], lit: 0.2, px: 3, py: 3, ww: 1, wh: 1, l: '--far-lit' }, { c: '--mid', w: [12, 14], h: [15, 27], lit: 0.34, px: 3, py: 4, ww: 1, wh: 2, l: '--mid-lit' }, { c: '--city', w: [14, 18], h: [5, 17], lit: 0.4, px: 4, py: 4, ww: 2, wh: 2, l: '--lamp' }].forEach(function (L, li) {
      for (x = -Math.floor(rnd() * 8); x < w;) {
        var bw = Math.round(L.w[0] + rnd() * L.w[1]), top = h - Math.round(L.h[0] + Math.pow(rnd(), 1.5) * L.h[1]), col = v(L.c), k = rnd();
        box(col, x, top, bw, h);
        if (k < 0.28) { box(col, x + 2, top - 3, bw - 4, 3); box(col, x + (bw >> 1), top - 10, 1, 8); if (li && sky !== 'day') box('#FF4B3E', x + (bw >> 1), top - 11, 1, 1); }
        else if (k < 0.45) box(col, x, top - 4, bw >> 1, 4);
        else if (k < 0.52 && li < 2) { box(col, x + 1, top - 2, bw - 2, 2); box(col, x + 3, top - 5, bw - 6, 3); box(col, x + 5, top - 8, bw - 10, 3); }
        var hot = rnd() < 0.2 ? 1.6 : rnd() < 0.3 ? 0.2 : 1;
        for (var wy = top + 3; wy < h - 2; wy += L.py) { var row = rnd() < 0.08 ? 0.95 : L.lit * hot; for (var wx = 2; wx < bw - L.ww; wx += L.px) if (rnd() < row) box(v(L.l), x + wx, wy, L.ww, L.wh); }
        x += bw + (rnd() < 0.4 ? Math.round(rnd() * (3 + li * 7)) : 0);
      }
    });
  }

  // ---------- picking someone ----------
  var panel = $('who');
  function pick(k, from) {
    if (!k || k === open) { shut(); return; }
    if (open) buttons[open].setAttribute('aria-expanded', 'false');
    open = k; buttons[k].setAttribute('aria-expanded', 'true');
    $('who-name').textContent = WHO[k].name; $('who-runs').textContent = WHO[k].runs; $('who-does').textContent = WHO[k].does;
    var f = $('who-face'); f.width = f.height = 40; f.getContext('2d').drawImage(PEOPLE.portrait(k), 0, 0);
    panel.hidden = false; $('hint').style.visibility = 'hidden'; panel.dataset.from = from || ''; draw(); if (from === 'card') panel.focus({ preventScroll: true });
  }
  function shut() { if (!open) return; var b = buttons[open], had = panel.contains(document.activeElement); b.setAttribute('aria-expanded', 'false'); open = ''; panel.hidden = true; if (had) b.focus({ preventScroll: true }); draw(); }
  KEYS.forEach(function (k) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'seat'; b.setAttribute('aria-label', WHO[k].name); b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'who');
    b.addEventListener('click', function () { pick(k); });
    ['pointerenter', 'focus'].forEach(function (e) { b.addEventListener(e, function (ev) { if (ev.pointerType !== 'touch') { hover = k; draw(); } }); });
    ['pointerleave', 'blur'].forEach(function (e) { b.addEventListener(e, function () { if (hover === k) { hover = ''; draw(); } }); });
    buttons[k] = b; view.insertBefore(b, panel);
  });
  $('who-shut').addEventListener('click', shut);
  addEventListener('keydown', function (e) { if (e.key === 'Escape') shut(); });
  document.querySelectorAll('[data-find]').forEach(function (b) {
    b.addEventListener('click', function () { if (open !== b.dataset.find) pick(b.dataset.find, 'card'); view.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'center' }); });
  });

  // ---------- run ----------
  var calm = matchMedia('(prefers-reduced-motion: reduce)'), still = calm.matches, seen = true, prev = 0, stages = [].slice.call(document.querySelectorAll('[data-stage]'));
  function frame(ts) {
    var dt = Math.min(0.1, (ts - prev) / 1000 || 0); prev = ts;
    if (!still && seen) { if (!open) { now += dt; zoomAt -= dt; } draw(); }
    requestAnimationFrame(frame);
  }
  function setStill(v) { still = v; $('pause').textContent = v ? 'Play' : 'Pause'; draw(); }
  $('pause').addEventListener('click', function () { shut(); setStill(!still); });
  $('lights').addEventListener('click', function () { setSky(sky === 'night' ? 'day' : 'night'); });
  stages.forEach(function (b, n) { b.addEventListener('click', function () { shut(); now = STAGE[n] + (still ? [0, 3.4, 5, 3, 3][n] : 0); draw(); }); });
  document.querySelectorAll('canvas[data-who]').forEach(function (c) { c.width = c.height = 40; c.getContext('2d').drawImage(PEOPLE.portrait(c.dataset.who), 0, 0); });
  new IntersectionObserver(function (e) { seen = e[0].isIntersecting; }).observe(cv);
  var size = ''; new ResizeObserver(function () { var s = root.clientWidth + 'x' + $('sky').clientHeight; if (s !== size) { size = s; backdrop(); } cam = null; draw(); }).observe($('top'));
  tick(); setInterval(function () { tick(); if (still) draw(); }, 5000); setSky(sky); setStill(still); follow(); requestAnimationFrame(frame);
  addEventListener('load', function () { setTimeout(function () { load('night'); load('day'); }, 1200); });
  window.OFFICE = { seek: function (t) { now = t; setStill(true); }, sky: setSky, pick: pick, steps: STEPS, loop: LOOP }; // for the preview-image script and checks
})();
