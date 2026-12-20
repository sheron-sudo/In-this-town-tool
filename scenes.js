/* Procedural "blocky Roblox-style" scene painter — offline fallback & default look. */
(function () {
  const FONT = '"Anton", Impact, "Arial Black", "DejaVu Sans", sans-serif';

  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function hashStr(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rr(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function pick(rnd, arr) { return arr[Math.floor(rnd() * arr.length)]; }

  const TIMES = {
    day: {
      sky: ['#38a9ff', '#7fd4ff', '#c8f3ff'],
      cloud: '#ffffff', cloudShade: '#d8efff', sun: '#fff6b0', sunGlow: 'rgba(255,246,170,0.55)',
      haze: '#8fd3ee', grass: '#69cf5e', grassDark: '#4fb54a', road: '#555b6b', roadLine: '#ffd95a', sidewalk: '#cfd6e0', sidewalkDark: '#aab3c2',
      buildingShade: 'rgba(20,20,60,0.18)', window: '#a8e4ff', windowLit: '#fff2a0', stars: false,
      water: '#4ec3e0', waterLight: '#a7ecff', interiorWall: '#ffe9c9', floor: '#b9794b',
    },
    sunset: {
      sky: ['#3d2b86', '#ff5d8f', '#ffb45e'],
      cloud: '#ffd9c9', cloudShade: '#e79bb2', sun: '#fff0a8', sunGlow: 'rgba(255,170,90,0.6)',
      haze: '#d4729a', grass: '#5fbf58', grassDark: '#3f9d4a', road: '#4b4a63', roadLine: '#ffe07a', sidewalk: '#d9b9a8', sidewalkDark: '#b08f86',
      buildingShade: 'rgba(40,10,60,0.25)', window: '#ffd27a', windowLit: '#fff3b0', stars: true,
      water: '#f08a7a', waterLight: '#ffd0a8', interiorWall: '#ffdcc0', floor: '#a8683f',
    },
    night: {
      sky: ['#0b1035', '#1b2a6b', '#33459b'],
      cloud: '#3a4a8a', cloudShade: '#2a376e', sun: '#eef2ff', sunGlow: 'rgba(200,220,255,0.35)',
      haze: '#1c2a5e', grass: '#2f7a4c', grassDark: '#225e3b', road: '#23263a', roadLine: '#ffe07a', sidewalk: '#3c4260', sidewalkDark: '#2c314a',
      buildingShade: 'rgba(0,0,20,0.4)', window: '#3c5a8a', windowLit: '#ffe27a', stars: true,
      water: '#234a8a', waterLight: '#4f7fd0', interiorWall: '#3b3e66', floor: '#5b3d2e',
    }
  };

  const BUILDING_COLORS = [
    ['#ff8a5c', '#e56a3c'], ['#ffd166', '#e9b64b'], ['#6ec6ff', '#4ea6e6'], ['#b28dff', '#9370e6'],
    ['#7adf9a', '#57bf7a'], ['#ff9ec4', '#e67aa5'], ['#f4f1de', '#d8d3ba'], ['#ffb46b', '#e29244']
  ];
  const SHIRTS = ['#ff4d6d', '#4dabf7', '#ffd43b', '#69db7c', '#b197fc', '#ff922b', '#f06595', '#74c0fc'];
  const PANTS = ['#343a40', '#1c3d5a', '#5f3dc4', '#2b8a3e', '#7a4b2a', '#495057'];
  const SKINS = ['#ffdbac', '#f1c27d', '#e0ac69', '#c68642', '#8d5524', '#ffe0bd'];
  const HAIRS = ['#2b1d0e', '#5c3a1e', '#d9a441', '#1a1a1a', '#8e3b1f', '#e8c66a', '#4a4a4a'];

  function drawSky(ctx, W, H, T, rnd) {
    const g = ctx.createLinearGradient(0, 0, 0, H * 0.62);
    g.addColorStop(0, T.sky[0]); g.addColorStop(0.55, T.sky[1]); g.addColorStop(1, T.sky[2]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H * 0.62);

    if (T.stars) {
      for (let i = 0; i < 70; i++) {
        const x = Math.floor(rnd() * W), y = Math.floor(rnd() * H * 0.45), s = 3 + Math.floor(rnd() * 3) * 2;
        ctx.globalAlpha = 0.35 + rnd() * 0.6;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x, y, s, s);
      }
      ctx.globalAlpha = 1;
    }
    // blocky sun / moon
    const sunX = 180 + rnd() * (W - 360), sunY = 240 + rnd() * 160, size = 130;
    ctx.fillStyle = T.sunGlow;
    ctx.beginPath(); ctx.arc(sunX, sunY, 190, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = T.sun;
    rr(ctx, sunX - size / 2, sunY - size / 2, size, size, 26); ctx.fill();
    if (!T.stars) {
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      rr(ctx, sunX - size / 2 + 22, sunY - size / 2 + 22, size * 0.3, size * 0.3, 10); ctx.fill();
    } else {
      // moon craters
      ctx.fillStyle = 'rgba(160,170,220,0.55)';
      ctx.beginPath(); ctx.arc(sunX - 22, sunY - 16, 20, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(sunX + 26, sunY + 20, 14, 0, Math.PI * 2); ctx.fill();
    }
    // blocky clouds
    const cloudN = 3 + Math.floor(rnd() * 3);
    for (let i = 0; i < cloudN; i++) {
      const cx = 80 + rnd() * (W - 260), cy = 260 + rnd() * 420, cw = 140 + rnd() * 160;
      ctx.fillStyle = T.cloudShade;
      rr(ctx, cx + 26, cy + 18, cw, 52, 16); ctx.fill();
      ctx.fillStyle = T.cloud;
      rr(ctx, cx, cy, cw * 0.7, 54, 18); ctx.fill();
      rr(ctx, cx + cw * 0.28, cy - 28, cw * 0.55, 60, 18); ctx.fill();
    }
  }

  function drawSkyline(ctx, W, H, T, rnd) {
    const y0 = H * 0.56;
    ctx.fillStyle = T.haze;
    let x = -20;
    while (x < W + 40) {
      const w = 70 + rnd() * 120, h = 70 + rnd() * 150;
      ctx.fillRect(x, y0 - h, w, h + 20);
      if (rnd() > 0.5) ctx.fillRect(x + w * 0.2, y0 - h - 30, w * 0.5, 34);
      x += w + 8 + rnd() * 26;
    }
  }

  function drawBuilding(ctx, x, baseY, w, h, colors, T, rnd) {
    const [c1, c2] = colors;
    const depth = 34;
    // side face (3D block look)
    ctx.fillStyle = T.buildingShade;
    ctx.fillRect(x, baseY - h, w, h);
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.moveTo(x + w, baseY - h); ctx.lineTo(x + w + depth, baseY - h - depth * 0.6);
    ctx.lineTo(x + w + depth, baseY - depth * 0.6); ctx.lineTo(x + w, baseY); ctx.closePath(); ctx.fill();
    // front face
    ctx.fillStyle = c1;
    ctx.fillRect(x, baseY - h, w, h);
    // blocks texture
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fillRect(x, baseY - h, w, 16);
    ctx.fillStyle = 'rgba(0,0,0,0.10)';
    ctx.fillRect(x, baseY - h + 16, 14, h - 16);
    // blocky roof
    ctx.fillStyle = c2;
    ctx.fillRect(x - 14, baseY - h - 26, w + 28, 30);
    ctx.fillRect(x + w * 0.16, baseY - h - 62, w * 0.5, 38);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(x + w * 0.16, baseY - h - 62, w * 0.5, 10);
    // windows
    const cols = w > 220 ? 3 : 2, rows = h > 320 ? 3 : 2;
    const ww = 44, wh = 52, gapX = (w - cols * ww) / (cols + 1), gapY = (h - 90 - rows * wh) / (rows + 1);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const wx = x + gapX + c * (ww + gapX), wy = baseY - h + 40 + gapY + r * (wh + gapY);
        const lit = rnd() > (T.stars ? 0.3 : 0.7);
        ctx.fillStyle = 'rgba(0,0,0,0.18)';
        ctx.fillRect(wx - 5, wy - 5, ww + 10, wh + 10);
        ctx.fillStyle = lit ? T.windowLit : T.window;
        ctx.fillRect(wx, wy, ww, wh);
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.fillRect(wx + 5, wy + 5, ww * 0.32, wh * 0.3);
        ctx.fillStyle = 'rgba(0,0,0,0.18)';
        ctx.fillRect(wx + ww / 2 - 2, wy, 4, wh);
        ctx.fillRect(wx, wy + wh / 2 - 2, ww, 4);
      }
    }
    // door
    const dw = 52, dh = 84, dx = x + w / 2 - dw / 2, dy = baseY - dh;
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(dx - 6, dy - 6, dw + 12, dh + 6);
    ctx.fillStyle = '#6b4226';
    rr(ctx, dx, dy, dw, dh, 8); ctx.fill();
    ctx.fillStyle = '#ffd95a';
    ctx.beginPath(); ctx.arc(dx + dw - 12, dy + dh * 0.55, 5, 0, Math.PI * 2); ctx.fill();
  }

  function drawTree(ctx, x, baseY, s, T, rnd) {
    ctx.fillStyle = '#7a4b26';
    ctx.fillRect(x - 14 * s, baseY - 90 * s, 28 * s, 90 * s);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(x, baseY - 90 * s, 14 * s, 90 * s);
    const greens = ['#3fae5a', '#57c46f', '#2e8f4a'];
    ctx.fillStyle = greens[0];
    rr(ctx, x - 62 * s, baseY - 170 * s, 124 * s, 90 * s, 14 * s); ctx.fill();
    ctx.fillStyle = greens[1];
    rr(ctx, x - 46 * s, baseY - 214 * s, 92 * s, 70 * s, 12 * s); ctx.fill();
    ctx.fillStyle = greens[2];
    rr(ctx, x + 2 * s, baseY - 168 * s, 52 * s, 48 * s, 10 * s); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(x - 36 * s, baseY - 162 * s, 34 * s, 12 * s);
  }

  function drawChar(ctx, cx, feetY, scale, opts) {
    // opts: {shirt, pants, skin, hair, pose, flip, prop}
    const P = Object.assign({
      shirt: SHIRTS[0], pants: PANTS[0], skin: SKINS[0], hair: HAIRS[0], pose: 'stand', flip: false, prop: null
    }, opts || {});
    ctx.save();
    ctx.translate(cx, feetY);
    ctx.scale(P.flip ? -scale : scale, scale);

    const skin = P.skin, shirt = P.shirt, pants = P.pants, shoe = '#2b2b33';
    // shadow
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath(); ctx.ellipse(0, 4, 62, 16, 0, 0, Math.PI * 2); ctx.fill();

    // legs
    const legOff = P.pose === 'run' ? 16 : 0;
    function leg(x, off) {
      ctx.fillStyle = pants;
      rr(ctx, x, -96 + off, 28, 76, 6); ctx.fill();
      ctx.fillStyle = shoe;
      rr(ctx, x - 3, -28 + off, 36, 28, 6); ctx.fill();
    }
    leg(-30, -legOff); leg(4, legOff);

    // torso
    ctx.fillStyle = shirt;
    rr(ctx, -38, -178, 76, 86, 8); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.fillRect(10, -178, 28, 86);
    // shirt stripe
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(-38, -148, 76, 12);

    // arms
    function armUp(x, y, ang) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
      ctx.fillStyle = shirt; rr(ctx, -11, 0, 22, 52, 6); ctx.fill();
      ctx.fillStyle = skin; rr(ctx, -11, 44, 22, 20, 6); ctx.fill();
      ctx.restore();
    }
    function armDown(x) {
      ctx.fillStyle = shirt; rr(ctx, x, -172, 22, 56, 6); ctx.fill();
      ctx.fillStyle = skin; rr(ctx, x, -122, 22, 20, 6); ctx.fill();
    }
    if (P.pose === 'wave') { armDown(-56); armUp(34, -168, 2.1); }
    else if (P.pose === 'point') { armDown(-56); armUp(34, -160, 1.35); }
    else if (P.pose === 'run') { armUp(-56, -166, -0.5); armUp(34, -166, 0.9); }
    else if (P.pose === 'hold') { armDown(-56); armUp(34, -166, 2.5); }
    else if (P.pose === 'scared') { armUp(-56, -168, 2.7); armUp(34, -168, 0.45); }
    else { armDown(-62); armDown(38); }

    // head
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    rr(ctx, -37, -252, 78, 72, 14); ctx.fill();
    ctx.fillStyle = skin;
    rr(ctx, -40, -256, 80, 74, 14); ctx.fill();
    // hair
    ctx.fillStyle = P.hair;
    rr(ctx, -44, -266, 88, 34, 14); ctx.fill();
    ctx.fillRect(-44, -240, 14, 30);
    ctx.fillRect(30, -240, 14, 30);
    // face
    ctx.fillStyle = '#1b1b24';
    if (P.pose === 'scared') {
      ctx.beginPath(); ctx.arc(-15, -216, 7, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(15, -216, 7, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(0, -194, 10, 0, Math.PI * 2); ctx.fill();
    } else if (P.pose === 'sleep') {
      ctx.fillRect(-24, -216, 18, 5); ctx.fillRect(6, -216, 18, 5);
      ctx.beginPath(); ctx.arc(0, -200, 6, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.beginPath(); ctx.arc(-15, -220, 6.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(15, -220, 6.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(-13, -222, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(17, -222, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#1b1b24'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, -205, 11, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    }
    // cheeks
    ctx.fillStyle = 'rgba(255,90,120,0.35)';
    ctx.beginPath(); ctx.arc(-27, -203, 7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(27, -203, 7, 0, Math.PI * 2); ctx.fill();
    // held prop
    if (P.prop) {
      ctx.save();
      ctx.translate(66, -270);
      ctx.rotate(P.flip ? -0.25 : 0.25);
      ctx.font = '64px "Apple Color Emoji", "Noto Color Emoji", "Segoe UI Emoji", serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(P.prop, 0, 0);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawSign(ctx, cx, cy, w, h, emoji, rnd, opts) {
    opts = opts || {};
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((rnd() - 0.5) * 0.09 + (opts.tilt || 0));
    // shadow
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    rr(ctx, -w / 2 + 16, -h / 2 + 20, w, h, 36); ctx.fill();
    // board
    ctx.fillStyle = opts.bg || '#fff6dc';
    rr(ctx, -w / 2, -h / 2, w, h, 36); ctx.fill();
    ctx.lineWidth = 18; ctx.strokeStyle = opts.border || '#2a2140';
    rr(ctx, -w / 2, -h / 2, w, h, 36); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    rr(ctx, -w / 2 + 22, -h / 2 + 22, w * 0.28, h * 0.16, 12); ctx.fill();
    // emoji
    ctx.font = Math.floor(h * 0.58) + 'px "Apple Color Emoji", "Noto Color Emoji", "Segoe UI Emoji", serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#000';
    ctx.fillText(emoji || '⭐', 0, 8);
    // tape corners
    ctx.fillStyle = 'rgba(255,214,102,0.9)';
    ctx.save(); ctx.translate(-w / 2 + 10, -h / 2 + 6); ctx.rotate(-0.5); ctx.fillRect(-40, -14, 80, 28); ctx.restore();
    ctx.save(); ctx.translate(w / 2 - 10, -h / 2 + 6); ctx.rotate(0.5); ctx.fillRect(-40, -14, 80, 28); ctx.restore();
    ctx.restore();
  }

  function drawSignPost(ctx, cx, boardY, groundY, w, h, T) {
    ctx.fillStyle = '#6b4a2a';
    ctx.fillRect(cx - 18, boardY + h / 2 - 20, 36, groundY - (boardY + h / 2) + 30);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(cx, boardY + h / 2 - 20, 18, groundY - (boardY + h / 2) + 30);
  }

  function roadGround(ctx, W, H, T, rnd) {
    const hz = H * 0.56;
    // sidewalk
    ctx.fillStyle = T.sidewalk; ctx.fillRect(0, hz, W, 130);
    ctx.fillStyle = T.sidewalkDark; ctx.fillRect(0, hz + 112, W, 18);
    ctx.strokeStyle = 'rgba(0,0,0,0.08)'; ctx.lineWidth = 4;
    for (let x = 0; x < W; x += 135) { ctx.beginPath(); ctx.moveTo(x, hz); ctx.lineTo(x, hz + 112); ctx.stroke(); }
    // road
    ctx.fillStyle = T.road; ctx.fillRect(0, hz + 130, W, H - hz - 130);
    // perspective lane dashes
    ctx.fillStyle = T.roadLine;
    for (let i = 0; i < 5; i++) {
      const t = i / 5;
      const y = hz + 180 + t * t * (H - hz - 140);
      const h = 18 + t * 70, w = 26 + t * 80;
      ctx.fillRect(W / 2 - w / 2, y, w, h);
    }
    // crosswalk near bottom
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 6; i++) {
      const t = i / 6;
      const x = 80 + t * (W - 260), w = 70;
      const yTop = H - 360, yBot = H - 200;
      ctx.beginPath();
      ctx.moveTo(x + (x - W / 2) * 0.02, yTop);
      ctx.lineTo(x + w, yTop);
      ctx.lineTo(x + w + (x - W / 2) * 0.12, yBot);
      ctx.lineTo(x + (x - W / 2) * 0.12 + (x - W / 2) * 0.02, yBot);
      ctx.closePath(); ctx.fill();
    }
  }

  function grassGround(ctx, W, H, T, rnd) {
    const hz = H * 0.56;
    ctx.fillStyle = T.grass; ctx.fillRect(0, hz, W, H - hz);
    ctx.fillStyle = T.grassDark;
    for (let i = 0; i < 26; i++) {
      const x = rnd() * W, y = hz + 30 + rnd() * (H - hz), s = 10 + rnd() * 26;
      ctx.fillRect(x, y, s, s);
    }
    // winding path
    ctx.fillStyle = 'rgba(222,204,150,0.95)';
    ctx.beginPath();
    ctx.moveTo(W * 0.38, hz);
    ctx.quadraticCurveTo(W * 0.2, hz + 260, W * 0.58, hz + 480);
    ctx.quadraticCurveTo(W * 0.9, hz + 700, W * 0.42, H);
    ctx.lineTo(W * 0.68, H);
    ctx.quadraticCurveTo(W * 1.05, hz + 660, W * 0.72, hz + 460);
    ctx.quadraticCurveTo(W * 0.36, hz + 250, W * 0.55, hz);
    ctx.closePath(); ctx.fill();
  }

  function buildingsRow(ctx, W, H, T, rnd, count, minH, maxH, skipCenter) {
    const hz = H * 0.56 + 112;
    const total = W + 120;
    const bw = total / count;
    for (let i = 0; i < count; i++) {
      if (skipCenter && i === Math.floor(count / 2)) continue;
      const w = bw * (0.72 + rnd() * 0.22);
      const h = minH + rnd() * (maxH - minH);
      const x = i * bw + (bw - w) / 2 + (rnd() - 0.5) * 30;
      drawBuilding(ctx, x, hz, w, h, pick(rnd, BUILDING_COLORS), T, rnd);
    }
  }

  function interior(ctx, W, H, T, rnd, kind) {
    // wall
    ctx.fillStyle = T.interiorWall; ctx.fillRect(0, 0, W, H);
    // wallpaper blocks
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    for (let y = 0; y < H * 0.62; y += 90) {
      for (let x = (y / 90 % 2) * 60 - 60; x < W; x += 120) ctx.fillRect(x, y, 60, 45);
    }
    // floor
    ctx.fillStyle = T.floor; ctx.fillRect(0, H * 0.62, W, H * 0.38);
    ctx.fillStyle = 'rgba(0,0,0,0.14)';
    for (let x = -100; x < W + 100; x += 150) {
      ctx.beginPath(); ctx.moveTo(x, H * 0.62); ctx.lineTo(x + 40, H); ctx.lineTo(x + 180, H); ctx.lineTo(x + 110, H * 0.62); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(0, H * 0.62, W, 18);

    if (kind === 'bedroom') {
      // window with sky
      const wx = W * 0.54, wy = 300, ww = 400, wh = 360;
      ctx.fillStyle = '#3a2a1c'; ctx.fillRect(wx - 22, wy - 22, ww + 44, wh + 44);
      const T2 = TIMES.day;
      const g = ctx.createLinearGradient(0, wy, 0, wy + wh);
      g.addColorStop(0, T2.sky[0]); g.addColorStop(1, T2.sky[2]);
      ctx.fillStyle = g; ctx.fillRect(wx, wy, ww, wh);
      ctx.fillStyle = T2.grass; ctx.fillRect(wx, wy + wh - 70, ww, 70);
      ctx.fillStyle = T2.sun; rr(ctx, wx + 250, wy + 50, 80, 80, 18); ctx.fill();
      ctx.fillStyle = '#3a2a1c';
      ctx.fillRect(wx + ww / 2 - 10, wy, 20, wh); ctx.fillRect(wx, wy + wh / 2 - 10, ww, 20);
      // curtains
      ctx.fillStyle = '#ff6b8b';
      rr(ctx, wx - 60, wy - 40, 70, wh + 90, 14); ctx.fill();
      rr(ctx, wx + ww - 10, wy - 40, 70, wh + 90, 14); ctx.fill();
      // bed
      ctx.fillStyle = '#6b4a2a'; rr(ctx, 60, H * 0.62 - 150, 760, 190, 22); ctx.fill();
      ctx.fillStyle = '#ffffff'; rr(ctx, 80, H * 0.62 - 190, 300, 110, 22); ctx.fill();
      ctx.fillStyle = '#ff8fa3'; rr(ctx, 330, H * 0.62 - 190, 470, 120, 22); ctx.fill();
      ctx.fillStyle = '#ffd6de'; ctx.fillRect(330, H * 0.62 - 190, 470, 24);
      // nightstand + alarm clock
      ctx.fillStyle = '#8a5a34'; rr(ctx, 830, H * 0.62 - 110, 170, 110, 14); ctx.fill();
      ctx.fillStyle = '#2a2a3a'; rr(ctx, 862, H * 0.62 - 190, 110, 80, 14); ctx.fill();
      ctx.fillStyle = '#ff4d6d';
      ctx.font = '54px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('6:00', 917, H * 0.62 - 148);
    }
    if (kind === 'library') {
      // bookshelves
      for (let s = 0; s < 3; s++) {
        const sx = 40 + s * 340, sy = 300, sw = 310, sh = H * 0.62 - 300;
        ctx.fillStyle = '#6b4226'; rr(ctx, sx, sy, sw, sh, 16); ctx.fill();
        ctx.fillStyle = '#4b2e1a';
        for (let r = 0; r < 4; r++) ctx.fillRect(sx + 16, sy + 16 + r * ((sh - 32) / 4), sw - 32, (sh - 32) / 4 - 16);
        for (let r = 0; r < 4; r++) {
          const by = sy + 26 + r * ((sh - 32) / 4), bh = (sh - 32) / 4 - 36;
          for (let bx = sx + 26; bx < sx + sw - 30; bx += 26) {
            ctx.fillStyle = pick(rnd, ['#ff4d6d', '#4dabf7', '#ffd43b', '#69db7c', '#b197fc', '#ff922b', '#f06595', '#ffffff', '#74c0fc']);
            const hh = bh * (0.7 + rnd() * 0.3);
            ctx.fillRect(bx, by + (bh - hh), 20, hh);
          }
        }
      }
    }
  }

  function storeFront(ctx, W, H, T, rnd, kind) {
    // building covering the middle
    const baseY = H * 0.56 + 112, x = 70, w = W - 140, h = 620;
    const colors = kind === 'bakery' ? ['#ffd9a0', '#e6b877'] : ['#8ad0ff', '#62aee6'];
    // side
    ctx.fillStyle = T.buildingShade; ctx.fillRect(x, baseY - h, w, h);
    ctx.fillStyle = colors[1];
    ctx.beginPath(); ctx.moveTo(x + w, baseY - h); ctx.lineTo(x + w + 40, baseY - h - 24); ctx.lineTo(x + w + 40, baseY - 24); ctx.lineTo(x + w, baseY); ctx.closePath(); ctx.fill();
    ctx.fillStyle = colors[0]; ctx.fillRect(x, baseY - h, w, h);
    ctx.fillStyle = colors[1]; ctx.fillRect(x - 20, baseY - h - 36, w + 40, 42);
    ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(x, baseY - h, w, 18);
    // awning stripes
    const awY = baseY - h + 120, awH = 110;
    for (let i = 0; i < 12; i++) {
      ctx.fillStyle = i % 2 ? (kind === 'bakery' ? '#ff6b6b' : '#4dabf7') : '#ffffff';
      ctx.beginPath();
      const x0 = x - 20 + i * ((w + 40) / 12), x1 = x0 + (w + 40) / 12;
      ctx.moveTo(x0, awY); ctx.lineTo(x1, awY); ctx.lineTo(x1 + ((i - 5.5) * 5), awY + awH); ctx.lineTo(x0 + ((i - 5.5) * 5), awY + awH);
      ctx.closePath(); ctx.fill();
    }
    // shop window
    const wx = x + 70, wy = baseY - h + 290, ww = 440, wh = 250;
    ctx.fillStyle = '#3a2a1c'; rr(ctx, wx - 16, wy - 16, ww + 32, wh + 32, 16); ctx.fill();
    ctx.fillStyle = T.stars ? '#ffe9a8' : '#c7f0ff'; rr(ctx, wx, wy, ww, wh, 10); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.moveTo(wx + 30, wy); ctx.lineTo(wx + 130, wy); ctx.lineTo(wx + 40, wy + wh); ctx.lineTo(wx, wy + wh); ctx.closePath(); ctx.fill();
    ctx.font = '120px "Apple Color Emoji", "Noto Color Emoji", "Segoe UI Emoji", serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(kind === 'bakery' ? '🥐🥖🍞' : '🛍️🛒', wx + ww / 2, wy + wh / 2 + 10);
    // door
    const dx = x + w - 230, dy = baseY - 300;
    ctx.fillStyle = '#3a2a1c'; rr(ctx, dx - 12, dy - 12, 150, 312, 14); ctx.fill();
    ctx.fillStyle = '#7a4b2a'; rr(ctx, dx, dy, 126, 300, 10); ctx.fill();
    ctx.fillStyle = '#9ad9ff'; rr(ctx, dx + 18, dy + 24, 90, 160, 8); ctx.fill();
    ctx.fillStyle = '#ffd95a'; ctx.beginPath(); ctx.arc(dx + 104, dy + 200, 8, 0, Math.PI * 2); ctx.fill();
  }

  function schoolBuilding(ctx, W, H, T, rnd) {
    const baseY = H * 0.56 + 112, x = 60, w = W - 120, h = 640;
    const c1 = '#ffcf70', c2 = '#e6ab4a';
    ctx.fillStyle = T.buildingShade; ctx.fillRect(x, baseY - h, w, h);
    ctx.fillStyle = c2;
    ctx.beginPath(); ctx.moveTo(x + w, baseY - h); ctx.lineTo(x + w + 44, baseY - h - 26); ctx.lineTo(x + w + 44, baseY - 26); ctx.lineTo(x + w, baseY); ctx.closePath(); ctx.fill();
    ctx.fillStyle = c1; ctx.fillRect(x, baseY - h, w, h);
    ctx.fillStyle = c2; ctx.fillRect(x - 24, baseY - h - 42, w + 48, 48);
    // clock
    const cx = W / 2, cy = baseY - h + 130;
    ctx.fillStyle = '#2a2140'; ctx.beginPath(); ctx.arc(cx, cy, 90, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff6dc'; ctx.beginPath(); ctx.arc(cx, cy, 72, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2a2140'; ctx.lineWidth = 10; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - 48); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + 34, cy + 16); ctx.stroke();
    // windows row
    for (let i = 0; i < 4; i++) {
      for (let r = 0; r < 2; r++) {
        const wx = x + 70 + i * ((w - 140) / 4) + 20, wy = baseY - h + 270 + r * 170;
        ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(wx - 6, wy - 6, 126, 104);
        ctx.fillStyle = T.stars ? T.windowLit : '#b4e8ff'; ctx.fillRect(wx, wy, 114, 92);
        ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(wx + 10, wy + 10, 40, 28);
        ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(wx + 54, wy, 6, 92);
      }
    }
    // door
    const dx = W / 2 - 80, dy = baseY - 210;
    ctx.fillStyle = '#2a2140'; rr(ctx, dx - 14, dy - 14, 188, 220, 12); ctx.fill();
    ctx.fillStyle = '#8a5a34'; rr(ctx, dx, dy, 160, 210, 8); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; rr(ctx, dx + 16, dy + 20, 52, 120, 6); ctx.fill(); rr(ctx, dx + 92, dy + 20, 52, 120, 6); ctx.fill();
    // steps
    ctx.fillStyle = T.sidewalkDark; ctx.fillRect(W / 2 - 130, baseY, 260, 22); ctx.fillRect(W / 2 - 160, baseY + 22, 320, 22);
  }

  function bridgeScene(ctx, W, H, T, rnd) {
    const hz = H * 0.56;
    // far bank + trees
    ctx.fillStyle = T.grass; ctx.fillRect(0, hz - 40, W, 110);
    for (let i = 0; i < 5; i++) drawTree(ctx, 90 + i * 230 + rnd() * 40, hz + 40, 1.0 + rnd() * 0.3, T, rnd);
    // water
    const g = ctx.createLinearGradient(0, hz + 60, 0, H);
    g.addColorStop(0, T.waterLight); g.addColorStop(0.25, T.water); g.addColorStop(1, T.water);
    ctx.fillStyle = g; ctx.fillRect(0, hz + 60, W, H - hz - 60);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    for (let i = 0; i < 26; i++) {
      const x = rnd() * W, y = hz + 120 + rnd() * (H - hz - 140), w = 60 + rnd() * 120;
      rr(ctx, x, y, w, 10, 5); ctx.fill();
    }
    // wooden bridge
    const by = 1280, bh = 400;
    ctx.fillStyle = '#7a4b2a'; ctx.fillRect(0, by, W, bh);
    ctx.fillStyle = '#8f5a33';
    for (let i = 0; i < 9; i++) ctx.fillRect(0, by + i * (bh / 9), W, bh / 9 - 8);
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    for (let i = 0; i < 9; i++) ctx.fillRect((i % 2) * 140 + i * 60, by + i * (bh / 9), 16, bh / 9 - 8);
    // rails and posts
    ctx.fillStyle = '#5b3a1e';
    ctx.fillRect(0, by - 150, W, 34); ctx.fillRect(0, by - 60, W, 26);
    for (let i = 0; i < 7; i++) ctx.fillRect(40 + i * 165, by - 160, 44, 210);
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    for (let i = 0; i < 7; i++) ctx.fillRect(40 + i * 165, by - 160, 14, 210);
    // pillars
    ctx.fillStyle = '#4b2e1a'; ctx.fillRect(80, by + bh, 90, H - by - bh); ctx.fillRect(W - 170, by + bh, 90, H - by - bh);
  }

  function drawSquareCenter(ctx, W, H, T, rnd) {
    // plaza tiles
    const hz = H * 0.56 + 112;
    ctx.fillStyle = T.sidewalk; ctx.fillRect(0, hz, W, H - hz);
    ctx.strokeStyle = 'rgba(0,0,0,0.09)'; ctx.lineWidth = 5;
    for (let y = hz; y < H; y += 90) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    for (let x = 0; x < W; x += 140) { ctx.beginPath(); ctx.moveTo(x + (Math.floor(x / 140) % 2) * 40, hz); ctx.lineTo(x, H); ctx.stroke(); }
    // circular plaza mosaic
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.ellipse(W / 2, 1420, 420, 150, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 14;
    ctx.beginPath(); ctx.ellipse(W / 2, 1420, 420, 150, 0, 0, Math.PI * 2); ctx.stroke();
  }

  function foregroundTint(ctx, W, H, T, rnd) {
    // soft vignette
    const g = ctx.createRadialGradient(W / 2, H * 0.48, H * 0.25, W / 2, H * 0.5, H * 0.78);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,6,30,0.38)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }

  function drawBlockScene(ctx, W, H, spec, seed) {
    spec = spec || {};
    const place = spec.place || 'street';
    const time = TIMES[spec.time] ? spec.time : 'day';
    const T = TIMES[time];
    const rnd = mulberry32((seed >>> 0) || 1);
    const prop = spec.prop || '⭐';
    const chars = Math.max(0, Math.min(3, spec.chars == null ? 1 : spec.chars));

    ctx.save();
    ctx.clearRect(0, 0, W, H);

    if (place === 'bedroom' || place === 'library') {
      interior(ctx, W, H, T, rnd, place);
      drawSign(ctx, W / 2, 750, 480, 300, prop, rnd, { tilt: -0.03 });
    } else {
      drawSky(ctx, W, H, T, rnd);
      drawSkyline(ctx, W, H, T, rnd);

      if (place === 'street' || place === 'school' || place === 'shop' || place === 'bakery') {
        roadGround(ctx, W, H, T, rnd);
        if (place === 'school') schoolBuilding(ctx, W, H, T, rnd);
        else if (place === 'shop' || place === 'bakery') storeFront(ctx, W, H, T, rnd, place);
        else buildingsRow(ctx, W, H, T, rnd, 4, 280, 470, false);
        if (place === 'street' || place === 'school') {
          const hz = H * 0.56 + 112;
          drawTree(ctx, 110, hz + 40, 0.9, T, rnd);
          drawTree(ctx, W - 110, hz + 40, 1.0, T, rnd);
        }
        drawSignPost(ctx, W / 2, 760, 1330, 480, 300, T);
        drawSign(ctx, W / 2, 760, 480, 300, prop, rnd);
      } else if (place === 'square') {
        drawSquareCenter(ctx, W, H, T, rnd);
        // buildings on both sides, center open
        const hz = H * 0.56 + 112;
        drawBuilding(ctx, -20, hz, 300, 430, BUILDING_COLORS[0], T, rnd);
        drawBuilding(ctx, W - 290, hz, 310, 470, BUILDING_COLORS[2], T, rnd);
        drawBuilding(ctx, 290, hz, 210, 330, BUILDING_COLORS[5], T, rnd);
        drawBuilding(ctx, W - 500, hz, 200, 360, BUILDING_COLORS[4], T, rnd);
        drawTree(ctx, 100, hz + 60, 0.9, T, rnd);
        drawTree(ctx, W - 100, hz + 60, 1.0, T, rnd);
        // pedestal + sign
        ctx.fillStyle = T.sidewalkDark; rr(ctx, W / 2 - 170, 1150, 340, 110, 16); ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,0.18)'; rr(ctx, W / 2 - 140, 1180, 280, 40, 10); ctx.fill();
        drawSign(ctx, W / 2, 790, 500, 320, prop, rnd, { tilt: -0.02 });
      } else if (place === 'park') {
        grassGround(ctx, W, H, T, rnd);
        const hz = H * 0.56;
        drawBuilding(ctx, -30, hz + 60, 260, 330, BUILDING_COLORS[1], T, rnd);
        drawBuilding(ctx, W - 250, hz + 60, 280, 380, BUILDING_COLORS[3], T, rnd);
        drawTree(ctx, 130, hz + 140, 1.2, T, rnd);
        drawTree(ctx, W - 140, hz + 120, 1.3, T, rnd);
        drawTree(ctx, 260, hz + 40, 0.9, T, rnd);
        drawTree(ctx, W - 300, hz + 50, 0.85, T, rnd);
        // pond
        ctx.fillStyle = T.water; ctx.beginPath(); ctx.ellipse(160, 1620, 190, 70, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = T.waterLight; ctx.beginPath(); ctx.ellipse(140, 1605, 110, 36, 0, 0, Math.PI * 2); ctx.fill();
        // bench
        ctx.fillStyle = '#7a4b2a'; ctx.fillRect(W - 330, 1330, 230, 26); ctx.fillRect(W - 330, 1280, 230, 24);
        ctx.fillRect(W - 320, 1356, 20, 70); ctx.fillRect(W - 120, 1356, 20, 70);
        drawSign(ctx, W / 2, 780, 480, 300, prop, rnd, { tilt: -0.03 });
        drawSignPost(ctx, W / 2, 780, 1320, 480, 300, T);
      } else if (place === 'forest') {
        grassGround(ctx, W, H, T, rnd);
        const hz = H * 0.56;
        for (let i = 0; i < 6; i++) drawTree(ctx, 80 + i * 190 + rnd() * 60, hz + 60 + rnd() * 40, 0.9 + rnd() * 0.5, T, rnd);
        drawTree(ctx, 100, hz + 420, 1.7, T, rnd);
        drawTree(ctx, W - 110, hz + 440, 1.8, T, rnd);
        drawSign(ctx, W / 2, 780, 480, 300, prop, rnd, { tilt: 0.03 });
        drawSignPost(ctx, W / 2, 780, 1320, 480, 300, T);
      } else if (place === 'bridge') {
        bridgeScene(ctx, W, H, T, rnd);
        drawSign(ctx, W / 2, 780, 480, 300, prop, rnd, { tilt: -0.02 });
        drawSignPost(ctx, W / 2, 780, 1290, 480, 300, T);
      } else {
        roadGround(ctx, W, H, T, rnd);
        buildingsRow(ctx, W, H, T, rnd, 4, 280, 460, false);
        drawSign(ctx, W / 2, 780, 540, 340, prop, rnd);
      }
    }

    // characters in foreground (2-3 spread)
    if (chars > 0) {
      const baseY = place === 'bridge' ? 1560 : (place === 'bedroom' || place === 'library' ? 1760 : 1560);
      const positions = chars === 1 ? [W / 2] : chars === 2 ? [W * 0.30, W * 0.70] : [W * 0.22, W * 0.5, W * 0.78];
      for (let i = 0; i < chars; i++) {
        const r = mulberry32((seed >>> 0) + 1009 * (i + 1));
        const poseList = ['stand', 'wave', 'point', 'hold', 'scared', 'run'];
        let pose = spec.pose || poseList[Math.floor(r() * poseList.length)];
        if (spec.pose && chars > 1 && i > 0) pose = pick(r, ['stand', 'wave', 'point', 'scared']);
        const sc = chars === 1 ? 1.24 : chars === 2 ? 1.05 : 0.92;
        drawChar(ctx, positions[i], baseY + (i % 2) * 24, sc, {
          shirt: pick(r, SHIRTS), pants: pick(r, PANTS), skin: pick(r, SKINS), hair: pick(r, HAIRS),
          pose, flip: i < chars / 2 && chars > 1 ? false : (chars > 1 ? true : false),
          prop: (pose === 'hold' || (chars === 1 && i === 0)) ? prop : null
        });
      }
    }

    foregroundTint(ctx, W, H, T, rnd);
    ctx.restore();
  }

  function renderBlockSceneCanvas(spec, seed, W = 1080, H = 1920) {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    drawBlockScene(ctx, W, H, spec, seed);
    return c;
  }

  // Guess a usable scene spec from free text (for AI-written stories that omit details).
  const PROP_GUESS = [
    [/spoon/i, '🥄'], [/clock|midnight|12|nine|9 pm/i, '🕰️'], [/pancake/i, '🥞'], [/shoe|sneaker/i, '👟'],
    [/flashlight|torch/i, '🔦'], [/umbrella/i, '☂️'], [/button/i, '🔴'], [/pigeon|bird/i, '🐦'], [/pizza/i, '🍕'],
    [/car|mayor|ticket/i, '🚙'], [/sun|sunrise|alarm|snooze/i, '☀️'], [/flower|daisy|bridge/i, '🌸'],
    [/ice cream|scoop|cone/i, '🍦'], [/stair|step/i, '🟨'], [/book|library/i, '📚'], [/bread|bakery|loaf/i, '🍞'],
    [/crown|king|queen/i, '👑'], [/duck/i, '🦆'], [/ant/i, '🐜'], [/fairy/i, '🧚'], [/bell/i, '🔔'],
    [/door/i, '🚪'], [/lock|locked/i, '🔒'], [/eyes|watching|look/i, '👀'], [/ghost/i, '👻'], [/treasure|gold|key/i, '🗝️'],
    [/cat/i, '🐱'], [/dog/i, '🐶'], [/water|river|rain/i, '💧'], [/star|magic|glow/i, '✨'], [/gate|fence/i, '🚧'],
    [/plane|fly/i, '✈️'], [/bus|train/i, '🚌'], [/phone/i, '📱'], [/cake|birthday/i, '🎂'], [/hat|cap/i, '🎩']
  ];
  function guessProp(text) {
    for (const [re, e] of PROP_GUESS) if (re.test(text || '')) return e;
    return '⭐';
  }
  const TEXT_PLACES = [
    [/forest|tree|woods/i, 'forest'], [/bridge|river/i, 'bridge'], [/library|book/i, 'library'],
    [/school|class|teacher|hallway|bell/i, 'school'], [/bakery|bread|shop|store/i, 'bakery'], [/park|bench|pigeon|pond/i, 'park'],
    [/bedroom|bed|sleep|alarm|snooze|morning/i, 'bedroom'], [/square|plaza/i, 'square']
  ];
  function guessPlace(text) {
    for (const [re, p] of TEXT_PLACES) if (re.test(text || '')) return p;
    return 'street';
  }
  function guessTime(text) {
    if (/night|midnight|moon|dark|after 9/i.test(text || '')) return 'night';
    if (/sunset|sunrise|dusk|evening|orange sky/i.test(text || '')) return 'sunset';
    return 'day';
  }
  function normalizeSpec(spec, text, prompt) {
    const places = ['street', 'square', 'forest', 'school', 'shop', 'park', 'bedroom', 'library', 'bridge', 'bakery'];
    spec = spec || {};
    const combined = [text, prompt, spec.place, spec.prop].join(' ');
    const place = places.includes(spec.place) ? spec.place : guessPlace(combined);
    const time = TIMES[spec.time] ? spec.time : guessTime(combined);
    let prop = (spec.prop && String(spec.prop).trim()) ? String(spec.prop).trim() : guessProp(combined);
    if (prop.length > 4) prop = guessProp(combined);
    let chars = Number(spec.chars);
    if (!Number.isFinite(chars)) {
      const m = /(\d)\s*(characters|char|kids|people|persons|figures|friends)/i.exec(prompt || '');
      chars = m ? Number(m[1]) : (/everyone|everybody|kids|people|crowd/i.test(combined) ? 3 : /two|pair|friends/i.test(combined) ? 2 : 1);
    }
    chars = Math.max(1, Math.min(3, chars));
    const pose = ['stand', 'wave', 'point', 'hold', 'scared', 'run'].includes(spec.pose) ? spec.pose : null;
    return { place, time, prop, chars, pose };
  }

  window.InThisTownScenes = { drawBlockScene, renderBlockSceneCanvas, normalizeSpec, guessPlace, guessTime, guessProp };
})();
