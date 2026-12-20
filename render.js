/* Video rendering: 1080×1920 · 30 fps · canvas animation + audio beat, recorded with MediaRecorder. */
(function () {
  const W = 1080, H = 1920;
  const TITLE = 'IN THIS TOWN…';
  const FONT_STACK = '"Anton", "Apple Color Emoji", "Noto Color Emoji", "Segoe UI Emoji", Impact, "Arial Black", sans-serif';
  const YELLOW = '#ffe14d';
  const DARK = '#150a2e';
  const WHITE = '#ffffff';

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function easeOutBack(t) { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }
  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
  function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

  function wrapLines(ctx, text, maxWidth) {
    const words = String(text || '').split(/\s+/).filter(Boolean);
    const lines = [];
    let line = '';
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width <= maxWidth || !line) line = test;
      else { lines.push(line); line = w; }
    }
    if (line) lines.push(line);
    return lines;
  }

  /** Pick font size so that the text fits into maxLines within maxWidth. */
  function fitText(ctx, text, maxWidth, maxLines, startSize, minSize, weight) {
    for (let s = startSize; s >= minSize; s -= 3) {
      ctx.font = (weight || '') + ' ' + s + 'px ' + FONT_STACK;
      const lines = wrapLines(ctx, text, maxWidth);
      if (lines.length <= maxLines) return { size: s, lines };
    }
    ctx.font = (weight || '') + ' ' + minSize + 'px ' + FONT_STACK;
    return { size: minSize, lines: wrapLines(ctx, text, maxWidth).slice(0, maxLines) };
  }

  function strokeFill(ctx, lines, x, bottomY, size, lineH, opts) {
    const o = Object.assign({ fill: WHITE, stroke: DARK, strokeW: 16, align: 'center' }, opts || {});
    ctx.save();
    ctx.font = size + 'px ' + FONT_STACK;
    ctx.textAlign = o.align; ctx.textBaseline = 'alphabetic';
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const totalH = (lines.length - 1) * lineH;
    const startY = bottomY - totalH;
    lines.forEach((ln, i) => {
      const y = startY + i * lineH;
      ctx.save();
      if (o.shadow !== false) { ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8; }
      if (o.rotate) { ctx.translate(x, y); ctx.rotate(o.rotate); ctx.translate(-x, -y); }
      ctx.lineWidth = o.strokeW; ctx.strokeStyle = o.stroke;
      ctx.strokeText(ln, x, y);
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = o.fill; ctx.fillText(ln, x, y);
      ctx.restore();
    });
    ctx.restore();
  }

  function drawImageCover(ctx, img, W, H, zoom, ox, oy) {
    const iw = img.width || img.videoWidth, ih = img.height || img.videoHeight;
    if (!iw || !ih) { ctx.fillStyle = '#222'; ctx.fillRect(0, 0, W, H); return; }
    const sc = Math.max(W / iw, H / ih) * (zoom || 1);
    const dw = iw * sc, dh = ih * sc;
    ctx.drawImage(img, (W - dw) / 2 + (ox || 0), (H - dh) / 2 + (oy || 0), dw, dh);
  }

  function drawProgressBars(ctx, n, active, frac) {
    const gap = 12, x0 = 56, total = W - 112;
    const seg = (total - gap * (n - 1)) / n;
    for (let i = 0; i < n; i++) {
      const x = x0 + i * (seg + gap);
      ctx.fillStyle = 'rgba(255,255,255,0.32)';
      ctx.beginPath(); ctx.roundRect(x, 46, seg, 12, 6); ctx.fill();
      let f = 0;
      if (i < active) f = 1; else if (i === active) f = clamp(frac, 0, 1);
      if (f > 0) {
        ctx.fillStyle = WHITE;
        ctx.beginPath(); ctx.roundRect(x, 46, Math.max(12, seg * f), 12, 6); ctx.fill();
      }
    }
  }

  function drawHeader(ctx, rule) {
    // "IN THIS TOWN…"
    ctx.save();
    ctx.translate(W / 2, 196); ctx.rotate(-0.035);
    ctx.font = '104px ' + FONT_STACK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round'; ctx.lineWidth = 18; ctx.strokeStyle = DARK;
    ctx.strokeText(TITLE, 0, 0);
    ctx.fillStyle = YELLOW; ctx.fillText(TITLE, 0, 0);
    ctx.restore();

    // rule kicker pill
    const fit = fitText(ctx, rule, 860, 2, 42, 30);
    const lineH = fit.size * 1.12;
    const tw = Math.max.apply(null, fit.lines.map(l => { ctx.font = fit.size + 'px ' + FONT_STACK; return ctx.measureText(l).width; }));
    const pillW = Math.min(W - 80, tw + 72), pillH = fit.lines.length * lineH + 34;
    const px = W / 2, py = 286 + pillH / 2;
    ctx.save();
    ctx.fillStyle = 'rgba(18,10,42,0.78)';
    ctx.beginPath(); ctx.roundRect(px - pillW / 2, py - pillH / 2, pillW, pillH, 26); ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,225,77,0.9)';
    ctx.beginPath(); ctx.roundRect(px - pillW / 2, py - pillH / 2, pillW, pillH, 26); ctx.stroke();
    ctx.font = fit.size + 'px ' + FONT_STACK; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    fit.lines.forEach((ln, i) => ctx.fillText(ln, px, py - pillH / 2 + 17 + lineH * (i + 0.5) + 2));
    ctx.restore();
  }

  function drawBottomShade(ctx) {
    const g = ctx.createLinearGradient(0, H * 0.62, 0, H);
    g.addColorStop(0, 'rgba(10,5,28,0)'); g.addColorStop(0.55, 'rgba(10,5,28,0.55)'); g.addColorStop(1, 'rgba(10,5,28,0.88)');
    ctx.fillStyle = g; ctx.fillRect(0, H * 0.62, W, H * 0.38);
    const g2 = ctx.createLinearGradient(0, 0, 0, 420);
    g2.addColorStop(0, 'rgba(10,5,28,0.62)'); g2.addColorStop(1, 'rgba(10,5,28,0)');
    ctx.fillStyle = g2; ctx.fillRect(0, 0, W, 420);
  }

  function drawSubtitle(ctx, text, pop) {
    const fit = fitText(ctx, text, 960, 3, 104, 58);
    const lineH = fit.size * 1.08;
    const bottom = 1630;
    ctx.save();
    if (pop < 1) {
      const s = 1 + 0.16 * (1 - easeOutCubic(pop));
      ctx.translate(W / 2, bottom - lineH); ctx.scale(s, s); ctx.translate(-W / 2, -(bottom - lineH));
    }
    strokeFill(ctx, fit.lines, W / 2, bottom, fit.size, lineH, { fill: WHITE, stroke: DARK, strokeW: Math.max(14, fit.size * 0.17) });
    ctx.restore();
  }

  function drawFrame(ctx, story, images, t, cfg) {
    const n = images.length;
    const intro = cfg.intro, outro = cfg.outro, per = cfg.per, total = cfg.total;
    ctx.save();
    ctx.fillStyle = '#0c0718'; ctx.fillRect(0, 0, W, H);

    if (t < intro) {
      // ---- intro ----
      const p = clamp(t / intro, 0, 1);
      drawImageCover(ctx, images[0], W, H, 1.04 + 0.1 * p, 0, 0);
      ctx.fillStyle = 'rgba(12,6,32,0.62)'; ctx.fillRect(0, 0, W, H);
      drawProgressBars(ctx, n, -1, 0);
      // small kicker pill
      ctx.save();
      ctx.font = '46px ' + FONT_STACK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const kt = 'A TOWN WITH ONE WEIRD RULE';
      const kw = ctx.measureText(kt).width + 60;
      ctx.fillStyle = 'rgba(18,10,42,0.82)'; ctx.beginPath(); ctx.roundRect(W / 2 - kw / 2, 620, kw, 82, 41); ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = YELLOW; ctx.stroke();
      ctx.fillStyle = YELLOW; ctx.fillText(kt, W / 2, 662);
      ctx.restore();
      // big title with bounce
      const bt = clamp(t / 0.42, 0, 1);
      const sc = 0.6 + 0.4 * easeOutBack(bt);
      ctx.save();
      ctx.translate(W / 2, 840); ctx.rotate(-0.035); ctx.scale(sc, sc);
      ctx.font = '176px ' + FONT_STACK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round'; ctx.lineWidth = 26; ctx.strokeStyle = DARK;
      ctx.strokeText(TITLE, 0, 0);
      ctx.fillStyle = YELLOW; ctx.fillText(TITLE, 0, 0);
      ctx.restore();
      // rule text
      if (t > 0.42) {
        const rp = clamp((t - 0.42) / 0.4, 0, 1);
        ctx.save();
        ctx.globalAlpha = easeOutCubic(rp);
        const fit = fitText(ctx, story.rule, 920, 3, 76, 50);
        const lineH = fit.size * 1.12;
        const top = 1060 + (1 - easeOutCubic(rp)) * 40;
        strokeFill(ctx, fit.lines, W / 2, top + (fit.lines.length - 1) * lineH, fit.size, lineH, { fill: WHITE, stroke: DARK, strokeW: 18 });
        ctx.restore();
      }
      // bottom hint
      if (t > 0.8) {
        ctx.save(); ctx.globalAlpha = clamp((t - 0.8) / 0.3, 0, 1);
        ctx.font = '54px ' + FONT_STACK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round'; ctx.lineWidth = 12; ctx.strokeStyle = DARK;
        ctx.strokeText('WATCH TILL THE END 👀', W / 2, 1560);
        ctx.fillStyle = WHITE; ctx.fillText('WATCH TILL THE END 👀', W / 2, 1560);
        ctx.restore();
      }
    } else if (t < intro + n * per) {
      // ---- scenes ----
      const lt = t - intro;
      let idx = Math.floor(lt / per); if (idx >= n) idx = n - 1;
      const p = clamp((lt - idx * per) / per, 0, 1);
      const punch = p < 0.12 ? (1 - p / 0.12) : 0;
      const zoom = 1.06 + 0.09 * p + 0.10 * punch;
      const dir = idx % 2 ? -1 : 1;
      const ox = dir * (p - 0.5) * 54;
      const oy = -26 * (p - 0.5);
      drawImageCover(ctx, images[idx], W, H, zoom, ox, oy);
      // white flash on cut
      if (p < 0.055) { ctx.fillStyle = 'rgba(255,255,255,' + (0.4 * (1 - p / 0.055)).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H); }
      drawBottomShade(ctx);
      drawProgressBars(ctx, n, idx, p);
      drawHeader(ctx, story.rule);
      drawSubtitle(ctx, story.scenes[idx].text, clamp(p * per / 0.22, 0, 1));
      // scene counter
      ctx.save();
      ctx.font = '46px ' + FONT_STACK; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.lineJoin = 'round'; ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(21,10,46,0.85)';
      ctx.strokeText((idx + 1) + ' / ' + n, 60, 1800);
      ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.fillText((idx + 1) + ' / ' + n, 60, 1800);
      ctx.restore();
    } else {
      // ---- outro ----
      const p = clamp((t - intro - n * per) / outro, 0, 1);
      drawImageCover(ctx, images[n - 1], W, H, 1.14 + 0.06 * p, 0, 0);
      ctx.fillStyle = 'rgba(12,6,32,0.64)'; ctx.fillRect(0, 0, W, H);
      drawProgressBars(ctx, n, n, 1);
      const bt = clamp(t - (intro + n * per), 0, 1);
      const sc = 0.7 + 0.3 * easeOutBack(clamp(bt / 0.35, 0, 1));
      ctx.save();
      ctx.translate(W / 2, 800); ctx.rotate(-0.03); ctx.scale(sc, sc);
      ctx.font = '132px ' + FONT_STACK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round'; ctx.lineWidth = 22; ctx.strokeStyle = DARK;
      ctx.strokeText('FOLLOW FOR PART 2', 0, 0);
      ctx.fillStyle = YELLOW; ctx.fillText('FOLLOW FOR PART 2', 0, 0);
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = clamp((bt - 0.25) / 0.3, 0, 1);
      ctx.font = '64px ' + FONT_STACK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round'; ctx.lineWidth = 14; ctx.strokeStyle = DARK;
      ctx.strokeText('Which rule would you add? 👇', W / 2, 980);
      ctx.fillStyle = WHITE; ctx.fillText('Which rule would you add? 👇', W / 2, 980);
      ctx.font = '48px ' + FONT_STACK;
      ctx.strokeText('IN THIS TOWN…', W / 2, 1450);
      ctx.fillStyle = WHITE; ctx.fillText('IN THIS TOWN…', W / 2, 1450);
      ctx.restore();
    }
    ctx.restore();
  }

  // ---------------- image sources ----------------
  function imageToCanvas(img, W2 = W, H2 = H) {
    const c = document.createElement('canvas');
    c.width = W2; c.height = H2;
    const ctx = c.getContext('2d');
    drawImageCover(ctx, img, W2, H2, 1, 0, 0);
    return c;
  }

  async function fetchPollinationsImage(prompt, seed, onWait) {
    const full = 'blocky roblox-style 3D game screenshot, chunky cube characters, bright saturated colors, vertical 9:16, no text, no watermark, cinematic lighting, ' + prompt;
    const url = 'https://image.pollinations.ai/prompt/' + encodeURIComponent(full) + '?width=768&height=1344&seed=' + (seed % 1000000) + '&nologo=true';
    for (let attempt = 0; attempt < 2; attempt++) {
      const ctrl = new AbortController();
      const to = setTimeout(() => ctrl.abort(), 65000);
      try {
        const res = await fetch(url, { signal: ctrl.signal, cache: 'no-store' });
        clearTimeout(to);
        if (res.ok) {
          const blob = await res.blob();
          if (!blob.type.startsWith('image/')) return null;
          const bmp = await createImageBitmap(blob);
          return bmp;
        }
        let txt = '';
        try { txt = await res.text(); } catch (e) {}
        if (res.status === 402 || res.status === 429) {
          let wait = 45;
          const ra = Number(res.headers.get('retry-after'));
          if (ra > 0) wait = ra;
          else { const m = /retry after (\d+)/i.exec(txt) || /(\d+)\s*s/i.exec(txt); if (m) wait = Number(m[1]); }
          wait = Math.min(55, wait + 2);
          if (attempt === 0) {
            onWait && onWait(wait);
            await sleep(wait * 1000);
            continue;
          }
        }
        return null;
      } catch (e) {
        clearTimeout(to);
        return null;
      }
    }
    return null;
  }

  /**
   * Prepare the scene images (canvases 1080×1920) for one story.
   * opts: { imageMode: 'block'|'pollinations', ownImage: Canvas|Image|null, seedBase, onProgress({done,total,waiting,fallback}), isCancelled() }
   */
  async function prepareImages(story, opts) {
    const out = [];
    let fallbackCount = 0;
    const total = story.scenes.length;
    for (let i = 0; i < total; i++) {
      if (opts.isCancelled && opts.isCancelled()) throw new Error('cancelled');
      const sc = story.scenes[i];
      let imgCanvas = null;
      if (i === 0 && opts.ownImage) {
        imgCanvas = imageToCanvas(opts.ownImage);
      } else if (opts.imageMode === 'pollinations') {
        opts.onProgress && opts.onProgress({ done: i, total, waiting: 0, fallback: fallbackCount, phase: 'Bild ' + (i + 1) + '/' + total });
        const seed = ((opts.seedBase || 1) * 7919 + i * 104729 + (story.variant || 0)) >>> 0;
        const bmp = await fetchPollinationsImage(sc.prompt, seed, (waitSec) => {
          opts.onProgress && opts.onProgress({ done: i, total, waiting: waitSec, fallback: fallbackCount, phase: 'KI-Bild ' + (i + 1) + '/' + total + ': Pollinations-Limit, warte ' + waitSec + ' s' });
        });
        if (bmp) imgCanvas = imageToCanvas(bmp);
        else fallbackCount++;
      }
      if (!imgCanvas) {
        const spec = window.InThisTownScenes.normalizeSpec(sc.spec, sc.text, sc.prompt);
        const seed = ((opts.seedBase || 1) * 2654435761 + i * 40503 + (story.variant || 0) * 131 + (story.id ? story.id.length * 17 : 0)) >>> 0;
        imgCanvas = window.InThisTownScenes.renderBlockSceneCanvas(spec, seed, W, H);
      }
      out.push(imgCanvas);
      opts.onProgress && opts.onProgress({ done: i + 1, total, waiting: 0, fallback: fallbackCount, phase: 'Bild ' + (i + 1) + '/' + total });
    }
    return { images: out, fallbackCount };
  }

  // ---------------- recording ----------------
  // H.264 in MP4 (with Opus audio – Chrome's MediaRecorder has no AAC here) is the most upload-friendly;
  // WebM/VP9+Opus is the fallback for browsers without MP4 recording.
  const MIME_CANDIDATES = [
    'video/mp4;codecs=avc1,opus',
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm'
  ];
  function pickMime() {
    for (const m of MIME_CANDIDATES) {
      try { if (window.MediaRecorder && MediaRecorder.isTypeSupported(m)) return m; } catch (e) {}
    }
    return '';
  }

  function timeline(totalDur, nScenes) {
    const intro = 1.4, outro = 1.4;
    const per = (totalDur - intro - outro) / nScenes;
    return { intro, outro, per, total: totalDur };
  }

  /**
   * Records one video in real time.
   * opts: { canvas, totalDur, musicStyle, onProgress(frac, phase), isCancelled() }
   * returns { blob, mime, ext, duration, width, height }
   */
  async function recordVideo(story, images, opts) {
    const canvas = opts.canvas || document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d', { alpha: false });
    const n = images.length;
    const cfg = timeline(opts.totalDur || 25, n);
    const mime = pickMime();
    if (!mime) throw new Error('Dieser Browser kann keine Videos aufnehmen. Bitte Chrome, Edge oder Firefox nutzen.');
    const ext = mime.indexOf('mp4') >= 0 ? 'mp4' : 'webm';

    // audio bed
    let ac = null, audioSrc = null;
    let beatBuf = null;
    try {
      const accents = [];
      for (let i = 0; i < n; i++) accents.push(cfg.intro + i * cfg.per);
      accents.push(cfg.intro + n * cfg.per);
      beatBuf = await window.InThisTownAudio.renderBeat(opts.musicStyle || 'trap', cfg.total + 0.4, accents, 48000);
    } catch (e) { beatBuf = null; }

    // initial frame so the stream never captures an empty canvas
    drawFrame(ctx, story, images, 0, cfg);

    const stream = canvas.captureStream(30);
    if (beatBuf) {
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 48000 });
        await ac.resume();
        const dest = ac.createMediaStreamDestination();
        audioSrc = ac.createBufferSource();
        audioSrc.buffer = beatBuf;
        audioSrc.connect(dest);
        dest.stream.getAudioTracks().forEach(tr => stream.addTrack(tr));
      } catch (e) { ac = null; audioSrc = null; }
    }

    const chunks = [];
    let rec = null, finalMime = mime;
    const order = [mime].concat(MIME_CANDIDATES.filter(m => m !== mime));
    for (const mt of order) {
      try {
        rec = new MediaRecorder(stream, { mimeType: mt, videoBitsPerSecond: 6000000, audioBitsPerSecond: 128000 });
        finalMime = mt;
        break;
      } catch (e) { rec = null; }
    }
    if (!rec) {
      try { rec = new MediaRecorder(stream, { videoBitsPerSecond: 6000000, audioBitsPerSecond: 128000 }); finalMime = rec.mimeType || mime; } catch (e) {}
    }
    if (!rec) throw new Error('Dieser Browser kann keine Videos aufnehmen. Bitte Chrome, Edge oder Firefox nutzen.');
    let stopReason = null;
    rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
    const stopped = new Promise((resolve) => { rec.onstop = resolve; });

    rec.start(500);

    const t0 = performance.now();
    if (audioSrc) { try { audioSrc.start(); } catch (e) {} }

    await new Promise((resolve, reject) => {
      function tick() {
        if (opts.isCancelled && opts.isCancelled()) { stopReason = 'cancelled'; resolve(); return; }
        const t = (performance.now() - t0) / 1000;
        if (t >= cfg.total) {
          drawFrame(ctx, story, images, Math.min(t, cfg.total - 0.001), cfg);
          opts.onProgress && opts.onProgress(1, 'Fertig');
          resolve();
          return;
        }
        drawFrame(ctx, story, images, t, cfg);
        let phase;
        if (t < cfg.intro) phase = 'Intro';
        else if (t < cfg.intro + n * cfg.per) {
          const idx = Math.floor((t - cfg.intro) / cfg.per);
          phase = 'Szene ' + (idx + 1) + '/' + n;
        } else phase = 'Outro';
        opts.onProgress && opts.onProgress(t / cfg.total, phase);
        requestAnimationFrame(tick);
      }
      try { requestAnimationFrame(tick); } catch (e) { reject(e); }
    });

    // small tail so the last frame is encoded
    if (stopReason !== 'cancelled') await sleep(350);
    if (rec.state !== 'inactive') rec.stop();
    await stopped;
    try { if (audioSrc) audioSrc.stop(); } catch (e) {}
    try { if (ac && ac.state !== 'closed') await ac.close(); } catch (e) {}
    try { stream.getTracks().forEach(t => t.stop()); } catch (e) {}

    if (stopReason === 'cancelled') throw new Error('cancelled');

    const finalExt = finalMime.indexOf('mp4') >= 0 ? 'mp4' : 'webm';
    let blob = new Blob(chunks, { type: finalMime.split(';')[0] });
    if (finalExt === 'webm' && window.ysFixWebmDuration) {
      try {
        const fixed = await window.ysFixWebmDuration(blob, Math.round(cfg.total * 1000));
        if (fixed) blob = new Blob([fixed], { type: 'video/webm' });
      } catch (e) {}
    }
    return { blob, mime: finalMime, ext: finalExt, duration: cfg.total, width: W, height: H };
  }

  window.InThisTownRender = { W, H, prepareImages, recordVideo, pickMime, timeline, drawFrame, fitText };
})();
