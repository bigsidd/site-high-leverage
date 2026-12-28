/* The people, drawn pixel by pixel. window.PEOPLE.sprite(key, frame) is the seated figure in the office,
   walker(key, step, back) is the same person on their feet, and portrait(key) is them up close. All face down and to the left,
   except walker with back set, which faces up and to the right. home.js mirrors walkers for the other two directions. */
(function () {
  var CAST = {
    value: { legs: '#5A4A3C', skin: '#E8B48F', hair: '#C9CCD3', cut: 'side', top: '#5D6B4E', shirt: '#EFE9DB', tie: '#8A3B32', glasses: '#3A2D26', brows: '#A5A8B0' },
    growth: { legs: '#3C5F96', skin: '#A86B45', hair: '#2A1A17', cut: 'curls', top: '#D9593D', hood: '#B94530', shirt: '#F3EDE0' },
    fundamentals: { legs: '#3A3450', skin: '#F0C6A4', hair: '#6B3A22', cut: 'bun', top: '#3F7F7A', shirt: '#F3EDE0', glasses: '#1E2A3D', round: 1 },
    sentiment: { legs: '#33405E', skin: '#7A4A32', hair: '#17120F', cut: 'crop', top: '#E3A63A', shirt: '#E3A63A', phones: '#E9EDF2' },
    technical: { legs: '#4A5068', skin: '#D99F74', hair: '#1D1A1E', cut: 'quiff', top: '#E6EAF0', shirt: '#E6EAF0', beard: '#2A2429', braces: '#2F4F86' },
    risk: { legs: '#2E3444', skin: '#C98A62', hair: '#241A17', cut: 'bob', top: '#3B4252', shirt: '#A9C4DE', lanyard: '#D9402F' },
    pm: { legs: '#1B2643', skin: '#EDBE9A', hair: '#3B2418', cut: 'slick', top: '#1F2C4D', shirt: '#F7F4EC', tie: '#C2332B', square: '#F7F4EC' },
    reviewer: { legs: '#40304C', skin: '#8D5A3C', hair: '#D8DCE4', cut: 'short', top: '#7D3F63', shirt: '#F3EDE0', glasses: '#F2C14E' },
    sidd: { legs: '#3A4364', skin: '#C68B63', hair: '#231C18', cut: 'quiff', top: '#6F9BD1', shirt: '#F3EFE6' }
  };
  function shade(c, t) { // t < 0 darkens toward plum, t > 0 lightens toward cream
    var to = t < 0 ? [38, 22, 48] : [255, 246, 226], k = Math.abs(t);
    return 'rgb(' + [1, 3, 5].map(function (i, n) { var v = parseInt(c.substr(i, 2), 16); return Math.round(v + (to[n] - v) * k); }) + ')';
  }
  function sheet(w, h) {
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var g = c.getContext('2d');
    return { c: c, r: function (col, x, y, w, h) { g.fillStyle = col; g.fillRect(x, y, w || 1, h || 1); } };
  }

  // the head, shared by the seated and the walking figure
  function head(p, r, y, blink) {
    var sk = p.skin, sd = shade(sk, -0.22), h = p.hair, hd = shade(h, -0.3), hl = shade(h, 0.22);
    r(sd, 7, 12, 4, 2 + y); r(sk, 4, 4 + y, 9, 9); r(sk, 5, 3 + y, 7, 1); r(sd, 11, 5 + y, 2, 8); r(sd, 5, 12 + y, 7, 1); r(shade(sk, 0.2), 4, 6 + y, 1, 4); r(sk, 12, 8 + y, 1, 2);
    if (p.beard) { r(p.beard, 4, 10 + y, 9, 3); r(p.beard, 5, 13 + y, 6, 1); r(sk, 5, 10 + y, 4, 1); r(sd, 6, 11 + y, 2, 1); }
    else r(shade(sk, -0.42), 6, 11 + y, 3, 1);
    if (blink) { r(sd, 5, 8 + y, 2, 1); r(sd, 9, 8 + y, 2, 1); } else { r('#1B1522', 5, 7 + y, 1, 2); r('#1B1522', 9, 7 + y, 1, 2); }
    r(sd, 7, 9 + y, 1, 1);
    if (p.glasses) { var gl = p.glasses; r(gl, 4, 6 + y, 8, 1); r(gl, 7, 7 + y, 1, 1); r(gl, 4, 9 + y, 3, 1); r(gl, 8, 9 + y, 3, 1); r(gl, 11, 7 + y, 1, 2); }
    // hair
    r(h, 4, 2 + y, 9, 3); r(h, 5, 1 + y, 7, 1); r(h, 11, 4 + y, 3, 4); r(hd, 12, 3 + y, 2, 5); r(hl, 5, 2 + y, 4, 1);
    switch (p.cut) {
      case 'curls': r(h, 3, 1 + y, 11, 5); r(h, 4, 0 + y, 9, 1); r(h, 12, 4 + y, 3, 7); r(h, 2, 3 + y, 2, 5); r(sk, 5, 5 + y, 6, 1); r(hl, 5, 1 + y, 2, 1); r(hl, 9, 2 + y, 2, 1); r(hl, 3, 4 + y, 1, 1); r(hd, 13, 5 + y, 2, 6); break;
      case 'bun': r(h, 10, 0 + y, 5, 4); r(hd, 13, 0 + y, 2, 4); r(h, 12, 5 + y, 2, 5); r(h, 3, 4 + y, 2, 3); break;
      case 'crop': r(h, 4, 2 + y, 9, 2); r(hd, 12, 4 + y, 1, 3); break;
      case 'quiff': r(h, 3, 1 + y, 8, 3); r(h, 3, 0 + y, 5, 2); r(hl, 4, 0 + y, 3, 1); break;
      case 'bob': r(h, 3, 3 + y, 2, 8); r(h, 11, 3 + y, 3, 10); r(hd, 13, 4 + y, 1, 9); r(h, 4, 4 + y, 7, 2); break;
      case 'slick': r(h, 4, 1 + y, 10, 3); r(h, 12, 3 + y, 2, 6); r(hl, 6, 1 + y, 6, 1); r(hd, 5, 3 + y, 8, 1); break;
      case 'short': r(h, 3, 2 + y, 3, 4); r(h, 11, 3 + y, 3, 6); r(hl, 6, 1 + y, 4, 1); break;
      case 'side': r(h, 4, 2 + y, 9, 2); r(sk, 4, 4 + y, 6, 1); r(h, 11, 4 + y, 3, 5); break;
    }
    if (p.phones) { r(p.phones, 4, 0 + y, 9, 1); r(p.phones, 12, 1 + y, 2, 6); r(p.phones, 11, 6 + y, 3, 4); r('#9AA6B8', 13, 6 + y, 1, 4); r(p.phones, 3, 1 + y, 1, 5); }
  }

  // 18 x 27, seated, hands on the desk
  function sprite(key, f) {
    var p = CAST[key], s = sheet(18, 27), r = s.r, sk = p.skin, sd = shade(sk, -0.22), t = p.top, td = shade(t, -0.3), tl = shade(t, 0.18);
    var typing = f.type;
    // torso
    r(t, 4, 14, 10, 12); r(t, 3, 15, 12, 10); r(td, 12, 14, 2, 12); r(td, 14, 15, 1, 10); r(tl, 4, 14, 3, 1);
    r(p.shirt, 6, 14, 4, 3); r(p.shirt, 7, 17, 2, 2);
    if (p.tie) { r(p.tie, 7, 15, 2, 6); r(shade(p.tie, -0.3), 8, 16, 1, 5); }
    if (p.hood) { r(p.hood, 4, 13, 9, 2); r(p.shirt, 6, 16, 1, 3); r(p.shirt, 9, 16, 1, 3); }
    if (p.braces) { r(p.braces, 5, 14, 1, 11); r(p.braces, 10, 14, 1, 11); }
    if (p.lanyard) { r(p.lanyard, 6, 15, 1, 4); r(p.lanyard, 9, 15, 1, 4); r('#F7F4EC', 7, 19, 2, 3); }
    if (p.square) r(p.square, 11, 17, 2, 1);
    // arms and hands
    var a = typing === 1 ? 1 : 0, b = typing === 2 ? 1 : 0;
    r(td, 2, 16, 2, 6); r(t, 1, 20 - a, 3, 3); r(sk, 0, 22 - a, 3, 2);
    r(td, 12, 17, 1, 5); r(t, 9, 21 - b, 4, 3); r(sk, 7, 22 - b, 3, 2); r(sd, 7, 23 - b, 3, 1);
    head(p, r, f.nod ? 1 : 0, f.blink);
    return s.c;
  }

  // 18 x 37, walking. step: 0 stride, 1 pass, 2 the other stride, 3 pass; 'stand' for standing still
  function walker(key, step, back) {
    var p = CAST[key], s = sheet(18, 37), r = s.r, sk = p.skin, t = p.top, td = shade(t, -0.3), tl = shade(t, 0.18), g = p.legs || '#2B3352', gd = shade(g, -0.35), shoe = '#17131C';
    var pass = step === 1 || step === 3 || step === 'stand', y = step === 1 || step === 3 ? 0 : 1, swap = step === 2 || step === 3;
    function leg(x, bottom, c) { r(c, x, 24 + y, 4, bottom - 25 - y); r(shoe, back ? x : x - 1, bottom - 2, 5, 2); }
    var near = swap ? gd : g, far = swap ? g : gd;
    if (pass) { leg(9, 35, far); leg(5, 36, near); }
    else if (back) { leg(4, 36, far); leg(10, 33, near); }
    else { leg(10, 34, far); leg(3, 37, near); }
    if (!pass) r(g, 5, 23 + y, 8, 3);
    r(t, 4, 14 + y, 10, 11); r(t, 3, 15 + y, 12, 6); r(td, 12, 14 + y, 2, 11); r(tl, 4, 14 + y, 3, 1);
    if (back) {
      if (p.braces) { r(p.braces, 6, 14 + y, 1, 10); r(p.braces, 10, 14 + y, 1, 10); }
      if (p.hood) r(p.hood, 5, 13 + y, 8, 4);
      r(td, 8, 17 + y, 1, 7);
    } else {
      r(p.shirt, 6, 14 + y, 4, 3); r(p.shirt, 7, 17 + y, 2, 2);
      if (p.tie) { r(p.tie, 7, 15 + y, 2, 6); r(shade(p.tie, -0.3), 8, 16 + y, 1, 5); }
      if (p.hood) { r(p.hood, 4, 13 + y, 9, 2); r(p.shirt, 6, 16 + y, 1, 3); r(p.shirt, 9, 16 + y, 1, 3); }
      if (p.braces) { r(p.braces, 5, 14 + y, 1, 10); r(p.braces, 10, 14 + y, 1, 10); }
      if (p.lanyard) { r(p.lanyard, 6, 15 + y, 1, 4); r(p.lanyard, 9, 15 + y, 1, 4); r('#F7F4EC', 7, 19 + y, 2, 3); }
      if (p.square) r(p.square, 11, 17 + y, 2, 1);
    }
    // the far arm swings; the near one is bent, for the memo
    var a = pass ? 0 : swap ? -1 : 1;
    r(td, 14 + (a > 0 ? 1 : 0), 16 + y, 2, 6); r(sk, 14 + a, 22 + y, 2, 2);
    r(td, 2, 16 + y, 2, 4); r(t, 1, 19 + y, 4, 2); r(sk, 0, 19 + y, 2, 2);
    // head
    if (!back) { head(p, r, y, 0); return s.c; }
    var h = p.hair, hd = shade(h, -0.3), hl = shade(h, 0.22);
    r(shade(sk, -0.22), 7, 12 + y, 4, 2); r(sk, 4, 5 + y, 9, 7); r(h, 4, 2 + y, 10, 9); r(h, 5, 1 + y, 8, 1); r(hd, 4, 3 + y, 2, 8); r(hd, 6, 10 + y, 7, 1); r(hl, 8, 2 + y, 4, 1);
    if (p.cut === 'curls') { r(h, 2, 1 + y, 13, 10); r(h, 4, y, 9, 1); r(hd, 2, 4 + y, 2, 7); r(hl, 6, 2 + y, 2, 1); r(hl, 11, 3 + y, 2, 1); r(hl, 8, 6 + y, 2, 1); }
    if (p.cut === 'bun') { r(h, 6, y, 6, 4); r(hd, 6, 3 + y, 6, 1); r(hl, 8, y, 2, 1); }
    if (p.cut === 'bob') { r(h, 3, 3 + y, 12, 10); r(hd, 3, 4 + y, 2, 9); }
    if (p.phones) { r(p.phones, 4, y, 9, 2); r(p.phones, 2, 5 + y, 2, 5); r(p.phones, 13, 5 + y, 2, 5); }
    return s.c;
  }

  // 40 x 40 bust
  function portrait(key) {
    var p = CAST[key], s = sheet(40, 40), r = s.r, sk = p.skin, sd = shade(sk, -0.2), sdd = shade(sk, -0.38), sl = shade(sk, 0.28), h = p.hair, hd = shade(h, -0.32), hl = shade(h, 0.25), t = p.top, td = shade(t, -0.3), tl = shade(t, 0.16);
    // shoulders
    r(t, 8, 31, 25, 9); r(t, 6, 33, 29, 7); r(t, 5, 35, 31, 5); r(td, 29, 32, 4, 8); r(td, 33, 34, 3, 6); r(tl, 8, 31, 6, 1); r(tl, 6, 33, 3, 1);
    r(p.shirt, 14, 30, 11, 5); r(p.shirt, 16, 35, 6, 3); r(p.shirt, 18, 38, 3, 2); r(shade(p.shirt, -0.16), 21, 31, 4, 3);
    r(td, 13, 32, 1, 3); r(td, 15, 35, 1, 3); r(td, 24, 33, 1, 2); r(td, 22, 35, 1, 3);
    if (p.hood) { r(p.hood, 9, 28, 21, 4); r(shade(p.hood, -0.3), 25, 28, 6, 5); r(t, 14, 32, 11, 8); r(p.shirt, 15, 32, 1, 6); r(p.shirt, 22, 32, 1, 5); }
    // neck and head
    r(sd, 15, 26, 9, 6); r(sdd, 16, 27, 8, 2);
    r(sk, 10, 9, 19, 17); r(sk, 11, 26, 16, 1); r(sk, 13, 27, 11, 1); r(sk, 9, 13, 1, 9);
    r(sd, 25, 10, 4, 15); r(sd, 23, 24, 5, 2); r(sd, 14, 27, 10, 1); r(sl, 10, 13, 2, 5); r(sl, 12, 11, 7, 1);
    r(sk, 28, 16, 3, 5); r(sd, 29, 17, 2, 3); r(sdd, 29, 18, 1, 1); // ear
    if (p.tie) { r(p.tie, 17, 31, 3, 3); r(p.tie, 17, 34, 4, 6); r(shade(p.tie, -0.3), 20, 33, 1, 7); r(shade(p.tie, 0.3), 17, 36, 2, 1); }
    if (p.braces) { r(p.braces, 10, 31, 2, 9); r(p.braces, 27, 31, 2, 9); r(shade(p.shirt, -0.16), 17, 34, 1, 6); }
    if (p.lanyard) { r(p.lanyard, 13, 32, 1, 5); r(p.lanyard, 14, 36, 2, 2); r(p.lanyard, 25, 32, 1, 4); r(p.lanyard, 22, 35, 3, 2); r('#F7F4EC', 16, 37, 6, 3); r('#8A93A5', 17, 38, 2, 2); }
    if (p.square) { r(p.square, 26, 36, 4, 1); r(p.square, 27, 35, 2, 1); }
    // eyes, nose, mouth
    r('#FBF7EE', 12, 17, 4, 3); r('#FBF7EE', 20, 17, 4, 3); r('#1B1522', 12, 17, 2, 3); r('#1B1522', 20, 17, 2, 3); r('#FFFFFF', 12, 17, 1, 1); r('#FFFFFF', 20, 17, 1, 1); r(sdd, 12, 16, 4, 1); r(sdd, 20, 16, 4, 1);
    r(p.brows || hd, 11, 14, 5, 1); r(p.brows || hd, 20, 14, 5, 1);
    r(sd, 17, 19, 1, 2); r(sdd, 16, 21, 3, 1);
    if (p.beard) { r(p.beard, 9, 21, 3, 5); r(p.beard, 26, 18, 3, 7); r(p.beard, 11, 24, 16, 3); r(p.beard, 13, 27, 12, 2); r(p.beard, 13, 22, 9, 1); r(shade(p.beard, 0.14), 13, 26, 7, 1); r(sdd, 15, 23, 6, 1); }
    else { r(shade(sk, -0.5), 14, 24, 6, 1); r(sd, 15, 25, 4, 1); }
    if (p.glasses) {
      var g = p.glasses;
      [[11, 15, 6], [19, 15, 6]].forEach(function (q) { r(g, q[0], q[1], q[2], 1); r(g, q[0], q[1] + 6, q[2], 1); r(g, q[0] - 1, q[1] + 1, 1, 5); r(g, q[0] + q[2], q[1] + 1, 1, 5); r('#FFFFFF', q[0] + 4, q[1] + 1, 1, 2); });
      r(g, 17, 17, 1, 1); r(g, 26, 17, 3, 1);
    }
    // hair
    var top = function () { r(h, 10, 6, 19, 5); r(h, 12, 5, 15, 1); r(h, 27, 9, 4, 8); r(hd, 28, 8, 3, 8); r(hl, 13, 6, 8, 1); };
    switch (p.cut) {
      case 'side': top(); r(sk, 11, 10, 11, 2); r(h, 9, 8, 3, 5); r(h, 22, 9, 6, 3); r(hd, 21, 8, 1, 3); r(hl, 23, 7, 4, 1); r(h, 28, 15, 2, 5); break;
      case 'curls': r(h, 8, 5, 23, 7); r(h, 11, 2, 17, 3); r(h, 7, 8, 4, 11); r(h, 27, 8, 6, 16); r(hd, 30, 9, 3, 15); r(h, 14, 1, 10, 1); [[10, 5], [15, 3], [21, 4], [26, 7], [12, 8], [19, 8], [8, 12], [28, 13], [24, 2]].forEach(function (q) { r(hl, q[0], q[1], 2, 1); r(hd, q[0] + 1, q[1] + 2, 2, 1); }); r(sk, 11, 12, 15, 1); break;
      case 'bun': top(); r(h, 24, 1, 9, 7); r(h, 26, 0, 5, 1); r(hd, 30, 2, 3, 6); r(hl, 26, 1, 3, 1); r(h, 9, 8, 6, 4); r(h, 9, 12, 2, 4); r(h, 19, 10, 9, 2); r(hl, 16, 7, 6, 1); r(h, 28, 16, 2, 5); break;
      case 'crop': r(h, 10, 6, 19, 4); r(h, 12, 5, 15, 1); r(h, 27, 9, 3, 7); r(hd, 28, 8, 2, 8); r(h, 9, 8, 2, 4); break;
      case 'quiff': top(); r(h, 9, 4, 15, 6); r(h, 8, 3, 11, 5); r(h, 10, 2, 7, 1); r(hl, 10, 3, 6, 1); r(hl, 14, 5, 7, 1); r(hd, 12, 9, 12, 1); break;
      case 'bob': top(); r(h, 8, 8, 4, 18); r(h, 27, 8, 5, 19); r(hd, 30, 9, 2, 18); r(h, 10, 9, 18, 4); r(hl, 13, 7, 9, 1); r(hl, 9, 12, 1, 7); r(hd, 12, 12, 14, 1); break;
      case 'slick': top(); r(h, 11, 4, 18, 5); r(h, 27, 8, 4, 11); r(hl, 14, 4, 11, 1); r(hl, 13, 7, 12, 1); r(hd, 12, 9, 15, 1); r(h, 9, 8, 2, 3); break;
      case 'short': top(); r(h, 8, 6, 8, 7); r(h, 11, 4, 14, 2); r(h, 15, 9, 9, 2); r(h, 27, 9, 4, 11); r(hl, 12, 4, 7, 1); r(hl, 9, 8, 4, 1); r(hd, 29, 10, 2, 10); break;
    }
    if (p.phones) { r(p.phones, 11, 3, 17, 2); r(p.phones, 27, 4, 3, 9); r(p.phones, 9, 4, 2, 4); r(p.phones, 26, 13, 6, 10); r('#9AA6B8', 30, 13, 2, 10); r('#E3A63A', 27, 16, 3, 4); }
    return s.c;
  }
  window.PEOPLE = { cast: CAST, sprite: sprite, walker: walker, portrait: portrait };
})();
