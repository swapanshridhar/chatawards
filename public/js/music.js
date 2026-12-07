// Background music for the video, composed on the device with the Web Audio API.
// Nothing is downloaded: every sound (kick, clap, hats, 808 bass, chords, hook) is synthesised here,
// so the track is ours, free to use, and the "nothing leaves your phone" promise holds.
// A punchy half-time beat: one bar per card, a whoosh on each card change, a big finish on the end frame.
// Each group gets its own key and chord progression (picked from the group name).

const A3 = 220;
const hz = semi => A3 * Math.pow(2, semi / 12);
// 808 notes kept between 40 and 80 Hz, whatever the key: deep, but still heard on phone speakers.
const sub = semi => { let f = hz(semi); while (f > 80) f /= 2; while (f < 40) f *= 2; return f; };
// Chords as semitones from the key's root (minor key): i, iv, V, VI, III, VII.
const CH = { i: [0, 3, 7], iv: [5, 8, 12], V: [7, 11, 14], VI: [-4, 0, 3], III: [3, 7, 10], VII: [-2, 2, 5] };
const PROGS = [['i', 'VI', 'III', 'VII'], ['VI', 'VII', 'i', 'i'], ['i', 'iv', 'VI', 'V'], ['i', 'VII', 'VI', 'VII']];
const KEYS = [0, 2, -2, 3, -4]; // A, B, G, C, F minor

function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) ^ Math.imul(s ^ (s >>> 13), 3266489909), (s >>>= 0) / 4294967296)); }
const hash = str => [...String(str)].reduce((h, c) => Math.imul(h ^ c.codePointAt(0), 16777619), 2166136261) >>> 0;

/**
 * Renders the track. Returns an AudioBuffer (stereo, 48 kHz).
 * per: seconds each card is on screen; cards: how many cards; endHold: seconds of the end frame.
 */
export async function renderMusic({ per, cards, endHold, seed = '' }) {
  const OAC = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext;
  if (!OAC) return null;
  const sr = 48000, end = cards * per, dur = end + endHold;
  const ac = new OAC(2, Math.ceil(dur * sr), sr);
  const rand = rng(hash(seed) || 7);
  const h = hash(seed);
  const key = KEYS[h % KEYS.length], prog = PROGS[(h >>> 3) % PROGS.length];

  // One bar per card, unless cards stay up longer (then two bars), so beats always land on the cuts.
  const barsPer = Math.max(1, Math.round(per / 2.7));
  const bar = per / barsPer, step = bar / 16;
  const bars = cards * barsPer;

  // Master chain: bus → glue compressor → limiter-ish gain → out, plus a shared reverb.
  const master = ac.createGain(); master.gain.value = .8;
  const comp = ac.createDynamicsCompressor();
  comp.threshold.value = -14; comp.knee.value = 8; comp.ratio.value = 4; comp.attack.value = .004; comp.release.value = .18;
  const bus = ac.createGain(); bus.connect(comp); comp.connect(master); master.connect(ac.destination);
  master.gain.setValueAtTime(.8, Math.max(0, dur - .6)); master.gain.linearRampToValueAtTime(0, dur);

  const noise = ac.createBuffer(1, sr, sr);
  { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rand() * 2 - 1; }
  const verb = ac.createConvolver();
  { const len = sr * 2.2, ir = ac.createBuffer(2, len, sr);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (rand() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    verb.buffer = ir; }
  const verbIn = ac.createGain(); verbIn.gain.value = .35; verbIn.connect(verb); verb.connect(bus);

  const out = (node, gain = 1, pan = 0, send = 0) => {
    const g = ac.createGain(); g.gain.value = gain;
    node.connect(g);
    if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(bus); if (send) { const s = ac.createGain(); s.gain.value = send; p.connect(s); s.connect(verbIn); } }
    else { g.connect(bus); if (send) { const s = ac.createGain(); s.gain.value = send; g.connect(s); s.connect(verbIn); } }
    return g;
  };
  const env = (param, t, peak, attack, decay, floor = .0001) => {
    param.setValueAtTime(floor, t); param.linearRampToValueAtTime(peak, t + attack); param.exponentialRampToValueAtTime(floor, t + attack + decay);
  };
  const noiseSrc = t => { const s = ac.createBufferSource(); s.buffer = noise; s.loop = true; s.start(t, rand() * .5); return s; };

  // ---- Instruments ----
  const kick = (t, v = 1) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.setValueAtTime(170, t); o.frequency.exponentialRampToValueAtTime(44, t + .11);
    env(g.gain, t, 1, .002, .42); o.connect(g); out(g, .95 * v); o.start(t); o.stop(t + .5);
    const n = noiseSrc(t), f = ac.createBiquadFilter(), ng = ac.createGain(); // click
    f.type = 'highpass'; f.frequency.value = 2500; env(ng.gain, t, .5, .001, .015);
    n.connect(f); f.connect(ng); out(ng, .5 * v); n.stop(t + .05);
  };
  const clap = (t, v = 1) => {
    const n = noiseSrc(t), f = ac.createBiquadFilter(), g = ac.createGain();
    f.type = 'bandpass'; f.frequency.value = 1700; f.Q.value = .9;
    g.gain.setValueAtTime(.0001, t);
    for (const d of [0, .011, .023]) { g.gain.setValueAtTime(1, t + d); g.gain.exponentialRampToValueAtTime(.2, t + d + .009); }
    g.gain.setValueAtTime(.9, t + .03); g.gain.exponentialRampToValueAtTime(.0001, t + .24);
    n.connect(f); f.connect(g); out(g, .55 * v, 0, .5); n.stop(t + .3);
  };
  const hat = (t, v = 1, open = false, pan = 0) => {
    const n = noiseSrc(t), f = ac.createBiquadFilter(), g = ac.createGain();
    f.type = 'highpass'; f.frequency.value = 7600; env(g.gain, t, 1, .001, open ? .22 : .035);
    n.connect(f); f.connect(g); out(g, .16 * v, pan, .08); n.stop(t + (open ? .3 : .06));
  };
  const crash = (t, v = 1) => {
    const n = noiseSrc(t), f = ac.createBiquadFilter(), g = ac.createGain();
    f.type = 'highpass'; f.frequency.value = 4800; env(g.gain, t, 1, .002, 1.6);
    n.connect(f); f.connect(g); out(g, .13 * v, 0, .3); n.stop(t + 1.8);
  };
  const shaper = ac.createWaveShaper();
  { const c = new Float32Array(1024); for (let i = 0; i < c.length; i++) { const x = i / 511.5 - 1; c[i] = Math.tanh(2.4 * x); } shaper.curve = c; }
  const bassBus = ac.createGain(); bassBus.connect(shaper); out(shaper, .42);
  const bass = (t, f, len, glide) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.setValueAtTime(f, t); if (glide) o.frequency.exponentialRampToValueAtTime(glide, t + .09);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(1, t + .006);
    g.gain.setValueAtTime(1, t + len * .6); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(g); g.connect(bassBus); o.start(t); o.stop(t + len + .02);
  };
  const pluck = (t, f, v = 1, pan = 0) => { // bright hook synth
    const g = ac.createGain(), lp = ac.createBiquadFilter();
    lp.type = 'lowpass'; lp.Q.value = 3; lp.frequency.setValueAtTime(5200, t); lp.frequency.exponentialRampToValueAtTime(700, t + .22);
    env(g.gain, t, 1, .003, .3);
    for (const [type, det, lvl] of [['sawtooth', -7, .5], ['sawtooth', 7, .5], ['square', 0, .3]]) {
      const o = ac.createOscillator(), og = ac.createGain(); o.type = type; o.frequency.value = f; o.detune.value = det; og.gain.value = lvl;
      o.connect(og); og.connect(lp); o.start(t); o.stop(t + .36);
    }
    lp.connect(g); out(g, .1 * v, pan, .35);
  };
  const pad = (t, notes, len, v = 1) => {
    const g = ac.createGain(), lp = ac.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 1500;
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(1, t + .25); g.gain.setValueAtTime(1, t + len - .2); g.gain.linearRampToValueAtTime(.0001, t + len + .3);
    notes.forEach((n, j) => {
      for (const det of [-10, 10]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(n); o.detune.value = det + j; o.connect(lp); o.start(t); o.stop(t + len + .35); }
    });
    lp.connect(g); out(g, .028 * v, 0, .6);
  };
  const whoosh = (t, len = .45) => { // matches the card sliding in
    const n = noiseSrc(t), f = ac.createBiquadFilter(), g = ac.createGain();
    f.type = 'bandpass'; f.Q.value = 1.4; f.frequency.setValueAtTime(4500, t); f.frequency.exponentialRampToValueAtTime(600, t + len);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(1, t + len * .25); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    n.connect(f); f.connect(g); out(g, .14, .2, .3); n.stop(t + len + .05);
  };
  const riser = (t, len) => {
    const n = noiseSrc(t), f = ac.createBiquadFilter(), g = ac.createGain();
    f.type = 'bandpass'; f.Q.value = 2; f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(7000, t + len);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(1, t + len);
    n.connect(f); f.connect(g); out(g, .1, 0, .2); n.stop(t + len);
  };

  // ---- Arrangement ----
  const HOOK = [0, null, 2, 1, null, 2, 0, null, 1, null, 2, null, 3, 2, 1, null]; // chord-tone index per 16th
  const KICKS = [[0, 7, 10], [0, 3, 10, 11], [0, 7, 10, 14], [0, 6, 10]];
  for (let b = 0; b < bars; b++) {
    const t0 = b * bar, chord = CH[prog[b % prog.length]].map(n => n + key);
    const intro = b === 0, last = b === bars - 1;
    pad(t0, chord.map(n => n - 12), bar, intro ? 1.4 : 1);
    // Hook: chord tones an octave up, the 4th "tone" is the root two octaves up.
    const tones = [...chord, chord[0] + 12].map(n => hz(n + 12));
    HOOK.forEach((k, s) => { if (k !== null && !(intro && s % 2)) pluck(t0 + s * step, tones[k], intro ? .8 : 1, s % 4 === 0 ? 0 : (s % 2 ? .25 : -.25)); });
    if (intro) { // build into the first drop
      riser(t0 + bar * .5, bar * .5);
      for (let s = 8; s < 16; s += s < 12 ? 2 : 1) clap(t0 + s * step, .35 + s * .03);
      kick(t0, .8);
      continue;
    }
    if (b % barsPer === 0) { whoosh(t0); if ((b / barsPer) % 2 === 1 || b === 1) crash(t0, b === 1 ? 1.3 : .8); }
    const kp = KICKS[(b + (h & 3)) % KICKS.length];
    const root = sub(chord[0]);
    kp.forEach((s, j) => {
      kick(t0 + s * step);
      const next = kp[j + 1] ?? 16;
      bass(t0 + s * step, root, (next - s) * step * .95, j === kp.length - 1 && b % 2 ? root * 2 : 0);
    });
    clap(t0 + 8 * step);
    if (b % 4 === 3) clap(t0 + 15 * step, .5);
    // Rolling hats: 16ths, with 32nd-note rolls at the end of every other bar.
    for (let s = 0; s < 16; s++) {
      const acc = s % 4 === 0 ? 1 : s % 2 ? .55 : .75;
      if (b % 2 === 1 && s >= 12) { hat(t0 + s * step, acc, false, .3); hat(t0 + (s + .5) * step, .5, false, -.3); }
      else if (b % 4 === 2 && s >= 13) { for (let r = 0; r < 3; r++) hat(t0 + (s + r / 3) * step, .6, false, .2); }
      else hat(t0 + s * step, acc, s === 14 && b % 2 === 0, s % 2 ? .25 : -.15);
    }
    if (last) riser(t0 + bar * .5, bar * .5);
  }
  // End frame: one big hit and a ringing chord.
  const fin = CH[prog[0]].map(n => n + key);
  kick(end, 1.1); crash(end, 1.5); clap(end, .8);
  bass(end, sub(fin[0]), Math.min(1.4, endHold));
  pad(end, fin.map(n => n - 12), Math.max(.4, endHold - .5), 1.8);
  [...fin, fin[0] + 12].forEach((n, j) => pluck(end + j * .06, hz(n + 12), 1.1, (j - 1.5) * .3));

  return ac.startRendering();
}
