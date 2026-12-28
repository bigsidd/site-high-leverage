/* The office: two pre-rendered layers (tools/office) with the people, the memo and the wall clocks drawn between and on top.
   Everything runs on the visitor's own clock. No requests leave the page. */
(function () {
  var V = 1, ZONE = 'Asia/Kolkata', AWAKE = [8, 23]; // Sidd's time zone and desk hours. Change these when he travels.
  var BOX = { x: -379.0053, y: -239.2, w: 644, h: 522 }, SCALE = 0.6, MZ = 6.2;
  var $ = function (id) { return document.getElementById(id); }, root = document.documentElement;
  var cv = $('office'), g = cv.getContext('2d'), art = document.createElement('canvas'), a = art.getContext('2d');
  art.width = BOX.w; art.height = BOX.h;

  function at(x, y, z) { // floor coordinates to art pixels
    return [Math.round(((x - y) * 0.8660254 * 18 - BOX.x) * SCALE), Math.round(((x + y) * 9 - z * 18 - BOX.y) * SCALE)];
  }

  // ---------- who sits where ----------
  var SEATS = {
    value: { p: [12.55, 11.1, 0], name: 'Value' }, growth: { p: [17.75, 11.1, 0], name: 'Growth' }, fundamentals: { p: [22.95, 11.1, 0], name: 'Fundamentals' },
    sentiment: { p: [14.15, 16.3, 0], name: 'Sentiment' }, technical: { p: [19.35, 16.3, 0], name: 'Technical' },
    risk: { p: [28.55, 13.5, 0], name: 'Risk' }, pm: { p: [18.5, 2.2, MZ], name: 'Portfolio manager' },
    reviewer: { p: [39.35, 15.5, 0], name: 'Reviewer' }, sidd: { p: [39.2, 2.1, MZ], name: 'Sidd' }
  };
  var ORDER = ['pm', 'sidd', 'value', 'growth', 'fundamentals', 'sentiment', 'technical', 'risk', 'reviewer'], FIVE = ['value', 'growth', 'fundamentals', 'sentiment', 'technical'];
  var RISK = [29.4, 15.5, 1.7], PM = [19.6, 4.3, 7.8], REV = [40.4, 17.5, 1.7], SIDD = [38.8, 3.9, 7.8], FOOT = [32.4, 16.6, 0.7], TOP = [32.4, 8.6, 7], HALL = [29, 6.6, 7.2], DOOR = [25, 6.6, 7.2], GLASS = [35.2, 19.7, 1.2];
  var UP = [RISK, FOOT, TOP, HALL, DOOR, PM], CHECK = [PM, DOOR, HALL, TOP, FOOT, GLASS, REV], SIGN = [REV, GLASS, FOOT, TOP, [33.2, 7.5, 7.2], [36.2, 6, 7.4], SIDD];
  var STEPS = [
    { s: 5, on: FIVE, cap: 'Five analysts study the same company, each on their own.' },
    { s: 2, move: FIVE.map(function (k) { var p = SEATS[k].p; return [[p[0] + 1, p[1] + 2, 1.7], RISK]; }), cap: 'Their reports go to the risk manager.' },
    { s: 3.5, on: ['risk'], cap: 'The risk manager looks for what they missed.' },
    { s: 3.5, move: [UP], cap: 'Everything goes upstairs.' },
    { s: 3.5, on: ['pm'], cap: 'The portfolio manager writes one memo.' },
    { s: 3.5, move: [CHECK], cap: 'The memo goes to the reviewer’s room.' },
    { s: 3.5, on: ['reviewer'], cap: 'The reviewer checks it against the original sources.' },
    { s: 3.5, move: [CHECK.slice().reverse()], mark: '#D9402F', cap: 'This one fails, so it goes back.' },
    { s: 3, on: ['pm'], cap: 'The portfolio manager fixes it.' },
    { s: 3, move: [CHECK], cap: 'The new version gets its own review.' },
    { s: 2.5, on: ['reviewer'], cap: 'It passes this time.' },
    { s: 3.5, move: [SIGN], mark: '#3E9B5F', cap: 'Now it’s Sidd’s turn.' },
    { s: 5, on: ['sidd'], cap: 'Sidd reads it and decides.', away: 'The memo waits on Sidd’s desk until morning.' }
  ];
  var LOOP = STEPS.reduce(function (n, s) { s.t0 = n; return n + s.s; }, 0);
  var sprites = {};
  ORDER.forEach(function (k) {
    sprites[k] = [{}, { type: 1 }, { type: 2 }, { blink: 1 }, { nod: 1 }].map(function (f) { return PEOPLE.sprite(k, f); });
  });

  // ---------- the sky and the lamps ----------
  var layers = {}, sky = root.dataset.sky;
  function load(t) {
    if (layers[t]) return;
    layers[t] = ['back', 'front'].map(function (l) { var i = new Image(); i.onload = function () { i.ok = 1; draw(); }; i.src = 'assets/office/' + l + '-' + t + '.png?v=' + V; return i; });
  }
  function setSky(t) {
    sky = root.dataset.sky = t; load(t); skyline(); draw();
    $('lights').textContent = t === 'night' ? 'Turn the lights on' : 'Turn the lights off';
  }

  // ---------- the wall clocks: 3 x 5 digits, sheared along the wall ----------
  var FONT = { 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001001010010', 8: '111101111101111', 9: '111101111001111', ':': '000010000010000', ' ': '000000000000000',
    Y: '101101010010010', O: '111101101101111', U: '101101101101111', S: '111100111001111', I: '111010010010111', D: '110101101101110', N: '111101101101101', V: '101101101101010', E: '111100110100111', T: '111010010010010', M: '101111111101101', C: '111100100100111' };
  function wall(text, y, z, size, col) { // text starts at wall position y (it runs toward smaller y) with its top at height z
    var o = at(0.05, y, z), n = 0;
    a.fillStyle = col;
    text.split('').forEach(function (ch) {
      for (var i = 0; i < 15; i++) if (FONT[ch][i] === '1') for (var c = 0; c < size; c++) {
        var x = (n + i % 3) * size + c; a.fillRect(o[0] + x, o[1] - Math.round(x * 0.577) + Math.floor(i / 3) * size, 1, size);
      }
      n += 4;
    });
  }
  function clock(zone) {
    var o = {}; new Intl.DateTimeFormat('en-US', { timeZone: zone, hour: 'numeric', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).forEach(function (p) { o[p.type] = p.value; });
    return { h: +o.hour % 24, m: o.minute, face: ('0' + (+o.hour % 24)).slice(-2) + ':' + o.minute };
  }
  var you = clock(), sidd = clock(ZONE);
  function tick() {
    you = clock(); sidd = clock(ZONE);
    var say = function (c) { return (c.h % 12 || 12) + ':' + c.m + (c.h < 12 ? ' AM' : ' PM'); };
    $('t-you').textContent = say(you); $('t-sidd').textContent = say(sidd);
  }
  function siddIn() { return sidd.h >= AWAKE[0] && sidd.h < AWAKE[1]; }

  // ---------- drawing ----------
  var now = 0, cam = null, last = '';
  function along(path, k) {
    var len = [], sum = 0, i;
    for (i = 1; i < path.length; i++) { var p = at.apply(null, path[i - 1]), q = at.apply(null, path[i]); len.push(Math.hypot(q[0] - p[0], q[1] - p[1])); sum += len[i - 1]; }
    var d = k * sum;
    for (i = 0; i < len.length - 1 && d > len[i]; i++) d -= len[i];
    var u = Math.min(1, d / (len[i] || 1)), A = path[i], B = path[i + 1];
    return at(A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, A[2] + (B[2] - A[2]) * u);
  }
  function paper(p, mark) {
    var x = p[0] - 5, y = p[1] - 11;
    a.fillStyle = '#14213D'; a.fillRect(x - 1, y - 1, 12, 14);
    a.fillStyle = '#FFFDF5'; a.fillRect(x, y, 10, 12);
    a.fillStyle = '#9AA6B8'; a.fillRect(x + 2, y + 2, 6, 1); a.fillRect(x + 2, y + 4, 6, 1); a.fillRect(x + 2, y + 6, 4, 1);
    if (mark) { a.fillStyle = mark; a.fillRect(x + 4, y + 6, 5, 5); }
  }
  function draw() {
    var L = layers[sky]; if (!L || !L[0].ok || !L[1].ok) return;
    var t = now % LOOP, st = STEPS.filter(function (s) { return t >= s.t0; }).pop(), k = (t - st.t0) / st.s, on = st.on || [], here = siddIn();
    a.clearRect(0, 0, BOX.w, BOX.h); a.drawImage(L[0], 0, 0);
    // signs and clocks
    wall('INVESTMENT', 23.0, 9.4, 1, '#E8C882'); wall('COMMITTEE', 22.8, 8.6, 1, '#E8C882');
    wall('YOU', 16.1, 10.4, 1, '#8FB0EA'); wall(you.face, 16.1, 9.65, 2, '#FFD27A');
    wall('SIDD', 16.1, 6.8, 1, '#8FB0EA'); wall(sidd.face, 16.1, 6.05, 2, '#FFD27A');
    // people
    ORDER.forEach(function (key, i) {
      if (key === 'sidd' && !here) return;
      var busy = on.indexOf(key) >= 0, beat = Math.floor(now * (busy ? 7 : 1.6) + i * 1.7), f = busy ? 1 + beat % 2 : (beat % 9 === 0 ? 4 : 0);
      if (!busy && (now + i * 1.31) % 4.3 < 0.14) f = 3;
      var s = SEATS[key].p, p = at(s[0], s[1], s[2] + 0.75);
      a.drawImage(sprites[key][f], p[0] - 10, p[1] - 27);
    });
    a.drawImage(L[1], 0, 0);
    // the memo
    var e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, focus = null;
    if (st.move) st.move.forEach(function (path) { focus = along(path, e); paper([focus[0], focus[1] - (Math.floor(now * 6) % 2)], st.mark); });
    else { var f0 = SEATS[on[on.length > 1 ? 1 : 0]].p; focus = at(f0[0], f0[1] + (on.length > 1 ? 2.5 : 0), f0[2] + 1.5); }
    if (st.move && st.move.length > 1) focus = along([[18, 14, 1], RISK], e);
    if (on[0] === 'sidd' && !here) paper(at.apply(null, SIDD), '#3E9B5F');

    // camera: the whole office when there is room, otherwise a window that follows the case
    var w = cv.clientWidth, h = cv.clientHeight, dpr = window.devicePixelRatio || 1; if (!w) return;
    var css = w >= 560 ? w / BOX.w : 1.25, vw = Math.min(BOX.w, w / css), vh = Math.min(BOX.h, h / css), k2 = Math.ceil(css * dpr);
    var W = Math.round(vw * k2), H = Math.round(vh * k2);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; cam = null; }
    var tx = Math.max(0, Math.min(BOX.w - vw, focus[0] - vw / 2)), ty = Math.max(0, Math.min(BOX.h - vh, focus[1] - vh / 2));
    if (!cam || still) cam = [tx, ty]; else { cam[0] += (tx - cam[0]) * 0.06; cam[1] += (ty - cam[1]) * 0.06; }
    var cx = Math.round(cam[0]), cy = Math.round(cam[1]);
    g.imageSmoothingEnabled = false; g.clearRect(0, 0, W, H); g.drawImage(art, cx, cy, vw, vh, 0, 0, W, H);

    // the name over whoever is working, and the line that says what they are doing
    var tag = $('tag'), label = on.length === 1 && (on[0] !== 'sidd' || here) ? SEATS[on[0]].name : '', cap = st.away && !here ? st.away : st.cap;
    if (tag.textContent !== label) tag.textContent = label;
    if (label) {
      var q = SEATS[on[0]].p, b = at(q[0], q[1], q[2] + 0.75), half = tag.offsetWidth / 2, sx = w / vw;
      tag.style.transform = 'translate(' + Math.round(Math.max(4, Math.min(w - 2 * half - 4, (b[0] - 1 - cx) * sx - half))) + 'px,' + Math.round((b[1] - 30 - cy) * sx - tag.offsetHeight - 4) + 'px)';
    }
    if (cap !== last) { $('cap').textContent = cap; last = cap; }
  }

  // ---------- the city at the foot of the sky ----------
  function skyline() {
    var c = $('skyline'), w = Math.ceil(c.clientWidth / 3), h = 32, s = c.getContext('2d'), r = 11, x = -3;
    var rnd = function () { r = r * 16807 % 2147483647; return r / 2147483647; }, css = getComputedStyle(root);
    for (var i = 0; i < 9; i++) rnd();
    c.width = w; c.height = h;
    while (x < w) {
      var bw = 9 + Math.floor(rnd() * 15), bh = 7 + Math.floor(rnd() * 22);
      s.fillStyle = css.getPropertyValue('--city'); s.fillRect(x, h - bh, bw, bh); if (rnd() < 0.3) s.fillRect(x + 3, h - bh - 3, 1, 3);
      for (var wx = x + 2; wx < x + bw - 2; wx += 3) for (var wy = h - bh + 3; wy < h - 3; wy += 4) {
        var lit = rnd() < (sky === 'day' ? 0 : 0.28); s.fillStyle = css.getPropertyValue(lit ? '--lamp' : '--city-2'); s.fillRect(wx, wy, 1, 2);
      }
      x += bw + (rnd() < 0.3 ? 2 : 0);
    }
  }

  // ---------- run ----------
  var calm = matchMedia('(prefers-reduced-motion: reduce)'), still = calm.matches, seen = true, prev = 0;
  function frame(ts) {
    var dt = Math.min(0.1, (ts - prev) / 1000 || 0); prev = ts;
    if (!still && seen) { now += dt; draw(); }
    requestAnimationFrame(frame);
  }
  function setStill(v) { still = v; $('pause').textContent = v ? 'Play' : 'Pause'; draw(); }
  $('pause').addEventListener('click', function () { setStill(!still); });
  $('lights').addEventListener('click', function () { setSky(sky === 'night' ? 'day' : 'night'); });
  document.querySelectorAll('[data-who]').forEach(function (c) { var p = PEOPLE.portrait(c.dataset.who); c.width = c.height = 40; c.getContext('2d').drawImage(p, 0, 0); c.setAttribute('aria-hidden', 'true'); });
  new IntersectionObserver(function (e) { seen = e[0].isIntersecting; }).observe(cv);
  addEventListener('resize', function () { skyline(); draw(); });
  tick(); setInterval(tick, 5000); setSky(sky); setStill(still); requestAnimationFrame(frame);
  window.OFFICE = { seek: function (t) { now = t; setStill(true); }, sky: setSky, loop: LOOP }; // for the preview-image script and checks
})();
