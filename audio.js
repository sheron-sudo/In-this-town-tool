/* Generated background beat (no assets, no credits) rendered with Web Audio into a buffer. */
(function () {
  const STYLES = {
    trap: { label: 'Trap Beat', bpm: 148 },
    pop: { label: 'Pop Synth', bpm: 118 },
    lofi: { label: 'Lo-fi Chill', bpm: 84 },
    none: { label: 'Keine Musik', bpm: 0 }
  };

  function midi(n) { return 440 * Math.pow(2, (n - 69) / 12); }

  function makeNoise(ctx, seconds) {
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  function kick(ctx, out, t, gain = 0.9, drop = 140, len = 0.2) {
    const o = ctx.createOscillator(); const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(drop, t);
    o.frequency.exponentialRampToValueAtTime(42, t + len * 0.7);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + len + 0.02);
  }

  function noiseHit(ctx, out, noiseBuf, t, dur, hp, gain = 0.4, q = 0.8) {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp; f.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(out);
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  }

  function snare(ctx, out, noiseBuf, t, gain = 0.5) {
    noiseHit(ctx, out, noiseBuf, t, 0.14, 1400, gain, 0.7);
    const o = ctx.createOscillator(); const g = ctx.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(200, t); o.frequency.exponentialRampToValueAtTime(120, t + 0.1);
    g.gain.setValueAtTime(gain * 0.6, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.14);
  }

  function bass(ctx, out, t, freq, dur, gain = 0.32, type = 'sawtooth', slideFrom = null) {
    const o = ctx.createOscillator(); const g = ctx.createGain(); const f = ctx.createBiquadFilter();
    o.type = type;
    if (slideFrom) { o.frequency.setValueAtTime(slideFrom, t); o.frequency.exponentialRampToValueAtTime(freq, t + 0.09); }
    else o.frequency.setValueAtTime(freq, t);
    f.type = 'lowpass'; f.frequency.setValueAtTime(520, t); f.frequency.exponentialRampToValueAtTime(160, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.012);
    g.gain.setValueAtTime(gain, t + Math.max(0.02, dur - 0.09));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f); f.connect(g); g.connect(out);
    o.start(t); o.stop(t + dur + 0.05);
  }

  function tone(ctx, out, t, freq, dur, gain = 0.12, type = 'triangle', attack = 0.01, cutoff = 6000) {
    const o = ctx.createOscillator(); const g = ctx.createGain(); const f = ctx.createBiquadFilter();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    f.type = 'lowpass'; f.frequency.value = cutoff;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f); f.connect(g); g.connect(out);
    o.start(t); o.stop(t + dur + 0.05);
  }

  function pad(ctx, out, t, freqs, dur, gain = 0.06, type = 'sawtooth') {
    freqs.forEach((fr, i) => {
      [-7, 0, 7].forEach((det) => {
        const o = ctx.createOscillator(); const g = ctx.createGain(); const f = ctx.createBiquadFilter();
        o.type = type; o.frequency.setValueAtTime(fr, t); o.detune.setValueAtTime(det + i * 2, t);
        f.type = 'lowpass'; f.frequency.setValueAtTime(900, t); f.frequency.linearRampToValueAtTime(1400, t + dur * 0.5); f.frequency.linearRampToValueAtTime(700, t + dur);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(gain / 3, t + Math.min(0.5, dur * 0.4));
        g.gain.linearRampToValueAtTime(0.0001, t + dur);
        o.connect(f); f.connect(g); g.connect(out);
        o.start(t); o.stop(t + dur + 0.05);
      });
    });
  }

  function whoosh(ctx, out, noiseBuf, t) {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.2;
    f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(3800, t + 0.22);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.14, t + 0.12); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);
    s.connect(f); f.connect(g); g.connect(out);
    s.start(t, Math.random() * 0.4); s.stop(t + 0.3);
  }

  /**
   * Render a music bed for a video.
   * @param {string} style  trap | pop | lofi | none
   * @param {number} duration seconds
   * @param {number[]} accents scene-start times for a soft whoosh (optional)
   * @returns {Promise<AudioBuffer|null>}
   */
  async function renderBeat(style, duration, accents = [], sampleRate = 48000) {
    if (!STYLES[style] || style === 'none' || duration <= 0) return null;
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!OAC) return null;
    const sr = sampleRate;
    const ctx = new OAC(2, Math.ceil(duration * sr), sr);
    const master = ctx.createGain(); master.gain.value = 0.85;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.18;
    master.connect(comp); comp.connect(ctx.destination);
    const noise = makeNoise(ctx, 1.2);
    const bpm = STYLES[style].bpm;
    const beat = 60 / bpm;
    const bar = beat * 4;
    const bars = Math.ceil(duration / bar);

    // chord roots in MIDI (Am - F - C - G), and pop plucks melody
    const prog = [
      { root: 45, chord: [57, 60, 64] }, // A minor
      { root: 41, chord: [53, 57, 60] }, // F major
      { root: 48, chord: [60, 64, 67] }, // C major
      { root: 43, chord: [55, 59, 62] }  // G major
    ];

    if (style === 'trap') {
      for (let b = 0; b < bars; b++) {
        const t0 = b * bar;
        const pr = prog[b % 4];
        // 808 bass: long root with occasional octave pickup
        const root = midi(pr.root - 12);
        bass(ctx, master, t0, root, beat * 1.7, 0.42, 'sine');
        bass(ctx, master, t0 + beat * 2, root, beat * 1.4, 0.38, 'sine');
        if (b % 4 === 3) bass(ctx, master, t0 + beat * 3.5, root * 1.5, beat * 0.45, 0.3, 'sine', root);
        // kick
        kick(ctx, master, t0, 0.95, 150, 0.24);
        kick(ctx, master, t0 + beat * 1.5, 0.6, 130, 0.18);
        kick(ctx, master, t0 + beat * 2.5, 0.85, 150, 0.22);
        // snare / clap on beat 3 (half-time feel)
        snare(ctx, master, noise, t0 + beat * 2, 0.42);
        if (b % 2 === 1) snare(ctx, master, noise, t0 + beat * 3.75, 0.22);
        // hats
        for (let i = 0; i < 8; i++) noiseHit(ctx, master, noise, t0 + i * beat / 2, 0.035, 7000, i % 2 ? 0.18 : 0.1, 0.7);
        if (b % 2 === 0) for (let i = 0; i < 3; i++) noiseHit(ctx, master, noise, t0 + beat * 3 + i * beat / 6, 0.03, 8000, 0.14, 0.7);
        // dark pluck
        tone(ctx, master, t0, midi(pr.chord[0] + 12), beat * 0.9, 0.07, 'triangle', 0.005, 2400);
        tone(ctx, master, t0 + beat * 2.5, midi(pr.chord[2] + 12), beat * 0.8, 0.05, 'triangle', 0.005, 2400);
      }
    } else if (style === 'pop') {
      for (let b = 0; b < bars; b++) {
        const t0 = b * bar;
        const pr = prog[b % 4];
        pad(ctx, master, t0, pr.chord.map(midi), bar * 1.02, 0.1, 'sawtooth');
        for (let i = 0; i < 4; i++) kick(ctx, master, t0 + i * beat, i === 0 ? 0.85 : 0.6, 140, 0.2);
        snare(ctx, master, noise, t0 + beat, 0.3); snare(ctx, master, noise, t0 + beat * 3, 0.3);
        for (let i = 0; i < 8; i++) noiseHit(ctx, master, noise, t0 + i * beat / 2 + beat / 4, 0.04, 6500, 0.16, 0.7);
        // bass 8ths
        for (let i = 0; i < 8; i++) bass(ctx, master, t0 + i * beat / 2, midi(pr.root - 12), beat * 0.42, 0.2, 'square');
        // pluck arp 16ths
        const notes = [pr.chord[0], pr.chord[1], pr.chord[2], pr.chord[1]].map(n => n + 12);
        for (let i = 0; i < 16; i++) {
          if (i % 4 === 3 && b % 2 === 0) continue;
          tone(ctx, master, t0 + i * beat / 4, midi(notes[i % 4]), beat * 0.3, 0.055, 'triangle', 0.004, 4200);
        }
      }
    } else if (style === 'lofi') {
      // swing-ish lofi chords + soft drums + vinyl crackle
      const crackle = ctx.createBufferSource(); crackle.buffer = noise; crackle.loop = true;
      const cf = ctx.createBiquadFilter(); cf.type = 'bandpass'; cf.frequency.value = 3500; cf.Q.value = 0.6;
      const cg = ctx.createGain(); cg.gain.value = 0.025;
      crackle.connect(cf); cf.connect(cg); cg.connect(master); crackle.start(0); crackle.stop(duration);
      const loProg = [
        { root: 41, chord: [53, 57, 60, 64] }, // Fmaj7
        { root: 45, chord: [57, 60, 64, 67] }, // Am7
        { root: 38, chord: [50, 53, 57, 60] }, // Dm7
        { root: 43, chord: [55, 59, 62, 65] }  // G7
      ];
      for (let b = 0; b < bars; b++) {
        const t0 = b * bar;
        const pr = loProg[b % 4];
        pad(ctx, master, t0, pr.chord.map(midi), bar * 1.05, 0.11, 'triangle');
        kick(ctx, master, t0, 0.7, 120, 0.26);
        kick(ctx, master, t0 + beat * 2.5, 0.5, 110, 0.22);
        snare(ctx, master, noise, t0 + beat * 2, 0.24);
        noiseHit(ctx, master, noise, t0 + beat, 0.05, 6000, 0.1);
        noiseHit(ctx, master, noise, t0 + beat * 3 + beat / 2, 0.05, 6000, 0.08);
        bass(ctx, master, t0, midi(pr.root - 12), beat * 1.6, 0.26, 'sine');
        bass(ctx, master, t0 + beat * 2, midi(pr.root - 12), beat * 1.5, 0.22, 'sine');
        tone(ctx, master, t0 + beat * 1.5, midi(pr.chord[1] + 12), beat * 1.0, 0.05, 'triangle', 0.03, 2200);
        tone(ctx, master, t0 + beat * 3, midi(pr.chord[2] + 12), beat * 0.9, 0.045, 'triangle', 0.03, 2200);
      }
    }

    // transition whooshes
    (accents || []).forEach(t => { if (t > 0.15 && t < duration - 0.3) whoosh(ctx, master, noise, t - 0.05); });

    // gentle fade out at the end
    master.gain.setValueAtTime(0.85, Math.max(0, duration - 0.8));
    master.gain.linearRampToValueAtTime(0.0001, duration - 0.02);

    return await ctx.startRendering();
  }

  window.InThisTownAudio = { renderBeat, STYLES };
})();
