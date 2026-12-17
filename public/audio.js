// Epoch Siege - trilha sonora procedural (Web Audio). Tudo é sintetizado aqui: nenhum arquivo de áudio, nenhuma música de terceiros.
//
// Identidade: épica, aventuresca e motivadora. Um TEMA HEROICO único (tom maior, 8 compassos) é o fio condutor de todas as eras.
// Ele é tocado sobre cordas, metais e tímpanos orquestrais, e uma batida eletrônica/sintetizada vai ganhando força com as eras
// (da percussão tribal da Caverna ao beat de pista com arpejos da era Futurista). A intensidade sobe com a batalha.

const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

// ---------- o tema (igual em todas as eras) ----------
// A canção tem várias SEÇÕES de 8 compassos que se alternam (A tema, B contraste mais emotivo, C ponte que esvazia e vai crescendo),
// e a cada volta completa o tom sobe/desce. A mesma seção A volta em 3 versões (simples, com harmonia, com oitava e metais).
const THEME = { root: 50, scale: [0, 2, 4, 5, 7, 9, 11] };   // Ré maior
// melodia por compasso: [passo (0-15), grau da escala (7 = oitava), duração em passos]
const MEL_A = [
  [[0, 4, 6], [6, 5, 2], [8, 7, 6], [14, 6, 2]],
  [[0, 8, 6], [6, 7, 2], [8, 6, 8]],
  [[0, 5, 4], [4, 7, 4], [8, 9, 6], [14, 8, 2]],
  [[0, 7, 6], [6, 5, 2], [8, 4, 8]],
  [[0, 7, 4], [4, 9, 4], [8, 11, 6], [14, 9, 2]],
  [[0, 9, 4], [4, 8, 4], [8, 6, 8]],
  [[0, 7, 4], [4, 8, 4], [8, 9, 6], [14, 8, 2]],
  [[0, 6, 6], [6, 7, 2], [8, 8, 8]],
];
const MEL_B = [
  [[0, 9, 6], [6, 7, 2], [8, 5, 8]],
  [[0, 7, 6], [6, 5, 2], [8, 3, 8]],
  [[0, 4, 4], [4, 7, 4], [8, 9, 6], [14, 7, 2]],
  [[0, 8, 6], [6, 6, 2], [8, 4, 8]],
  [[0, 9, 4], [4, 11, 4], [8, 12, 6], [14, 11, 2]],
  [[0, 10, 4], [4, 9, 4], [8, 7, 8]],
  [[0, 8, 4], [4, 6, 4], [8, 8, 4], [12, 9, 2], [14, 8, 2]],
  [[0, 6, 6], [6, 7, 2], [8, 8, 8]],
];
const MEL_C = [
  [[0, 7, 8], [8, 9, 8]],
  [[0, 10, 8], [8, 9, 8]],
  [[0, 11, 8], [8, 9, 8]],
  [[0, 7, 16]],
  [[0, 9, 8], [8, 10, 8]],
  [[0, 11, 12], [12, 10, 4]],
  [[0, 8, 8], [8, 9, 8]],
  [[0, 10, 12], [12, 11, 2], [14, 12, 2]],
];
// prog = grau do acorde em cada compasso; dI = quanto a intensidade efetiva sobe/desce na seção; harm = segunda voz na terça;
// up = melodia uma oitava acima + metais dobrando; ost = estilo do ostinato de cordas (0 raiz/quinta, 1 arpejo, 2 nenhum)
const SECTIONS = {
  A:  { mel: MEL_A, prog: [0, 4, 5, 3, 0, 4, 3, 4], dI: 0,     ost: 0 },
  A2: { mel: MEL_A, prog: [0, 4, 5, 3, 0, 4, 3, 4], dI: 0.05,  ost: 1, harm: true },
  A3: { mel: MEL_A, prog: [0, 4, 5, 3, 0, 4, 3, 4], dI: 0.12,  ost: 0, up: true, harm: true },
  B:  { mel: MEL_B, prog: [5, 3, 0, 4, 5, 3, 4, 4], dI: -0.05, ost: 1 },
  C:  { mel: MEL_C, prog: [3, 3, 0, 0, 5, 5, 4, 4], dI: -0.3,  ost: 2, build: true },
};
const SONG = ['A', 'B', 'A2', 'C', 'B', 'A3'];          // 48 compassos por volta (cerca de 1m45s)
const KEYS = [0, 2, 5, 3];                              // tom de cada volta, em semitons acima do Ré
let keySeed = 0;                                        // cada partida começa numa volta/tom diferente
const secOf = (bar) => SECTIONS[SONG[(Math.floor(bar / 8) + secStart) % SONG.length]];
const keyOf = (bar) => KEYS[(Math.floor((Math.floor(bar / 8) + secStart) / SONG.length) + keySeed) % KEYS.length];
let secStart = 0;

// cada era: andamento, timbre da melodia, kit de percussão, baixo, e quais camadas orquestrais/eletrônicas existem
const ERA_MUSIC = [
  { name: 'Caverna',   bpm: 100, lead: { type: 'triangle', lp: 2600, v: 0.2, vib: true },                   kit: 'tribal', bass: [],                              ost: false, brass: 0.45, stab: false, arp: 0 },
  { name: 'Clássica',  bpm: 104, lead: { type: 'triangle', lp: 3600, v: 0.22, pluck: true },                 kit: 'tribal', bass: [0, 8],                         ost: false, brass: 0.6,  stab: false, arp: 0 },
  { name: 'Egípcia',   bpm: 108, lead: { type: 'sawtooth', lp: 1900, v: 0.11, vib: true },                   kit: 'march',  bass: [0, 8, 12],                     ost: true,  brass: 0.7,  stab: false, arp: 0 },
  { name: 'Medieval',  bpm: 112, lead: { type: 'sawtooth', lp: 1500, v: 0.12, vib: true, slow: true },       kit: 'march',  bass: [0, 4, 8, 12],                  ost: true,  brass: 1,    stab: false, arp: 0 },
  { name: 'Pólvora',   bpm: 118, lead: { type: 'sawtooth', lp: 2400, v: 0.12, slow: true },                  kit: 'beat',   bass: [0, 2, 4, 6, 8, 10, 12, 14],    ost: true,  brass: 1,    stab: true,  arp: 0 },
  { name: 'Moderna',   bpm: 124, lead: { type: 'square',   lp: 3400, v: 0.1, uni: true },                   kit: 'club',   bass: [0, 2, 4, 6, 8, 10, 12, 14],    ost: true,  brass: 0.8,  stab: true,  arp: 2 },
  { name: 'Futurista', bpm: 128, lead: { type: 'sawtooth', lp: 4800, v: 0.1, uni: true },                   kit: 'club',   bass: [0, 2, 4, 6, 8, 10, 12, 14],    ost: true,  brass: 0.7,  stab: true,  arp: 1 },
];
// k = bumbo, t = tom/tímpano, s = caixa/palma, h = chimbal/chocalho
const KITS = {
  tribal: { k: 'x.......x.......', t: 'x.....x...x.x...', s: '',                 h: '..x...x...x...x.' },
  march:  { k: 'x.......x.......', t: 'x.......x.....x.', s: '....x.......x.x.', h: 'x.x.x.x.x.x.x.x.' },
  beat:   { k: 'x...x...x...x...', t: '',                s: '....x.......x...', h: '..x...x...x...x.' },
  club:   { k: 'x...x...x...x...', t: '',                s: '....x.......x...', h: '.x.x.x.x.x.x.x.x' },
};

let ctx = null, master = null, noiseBuf = null, timer = null;
let era = 0, pendingEra = null, step = 0, bar = 0, nextTime = 0, inten = 0.25, want = 0.25, vol = 0.4, muted = false, running = false;

try { const v = localStorage.getItem('es_vol'); if (v != null) vol = Math.min(1, Math.max(0, Number(v))); muted = localStorage.getItem('es_mute') === '1'; } catch { /* sem storage */ }
const level = () => (muted ? 0 : vol * vol * 0.9);

// volume geral -> redução de ganho -> limitador (evita estourar quando muitas camadas soam juntas) -> saída
function chain(c, g) {
  const m = c.createGain(); m.gain.value = g;
  const trim = c.createGain(); trim.gain.value = 0.5;
  const lim = c.createDynamicsCompressor(); lim.threshold.value = -14; lim.knee.value = 6; lim.ratio.value = 20; lim.attack.value = 0.003; lim.release.value = 0.15;
  m.connect(trim); trim.connect(lim); lim.connect(c.destination);
  return m;
}
function ensure() {
  if (ctx) return true;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ctx = new AC();
  master = chain(ctx, level());
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else if (running) ctx.resume(); });
  return true;
}

// ---------- vozes ----------
function tone(t, f, dur, o = {}) {
  const { type = 'sine', vol: v = 0.2, lp = 0, att = 0.01, rel = 0.12, det = 0, hold = false, vib = false } = o;
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = type; osc.frequency.value = f; osc.detune.value = det;
  let n = osc;
  if (lp) { const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; osc.connect(fl); n = fl; }
  if (vib) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 5.2; lg.gain.value = 7; l.connect(lg); lg.connect(osc.detune); l.start(t); l.stop(t + dur + rel + 0.05); }
  n.connect(g); g.connect(master);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v, t + att);
  if (hold) g.gain.setValueAtTime(v, t + Math.max(att, dur - 0.02));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur + rel);
  osc.start(t); osc.stop(t + dur + rel + 0.05);
}
const unison = (t, f, dur, o) => { for (const d of [-14, 0, 14]) tone(t, f, dur, { ...o, vol: (o.vol || 0.2) * 0.45, det: d }); };
function noise(t, dur, o = {}) {
  const { type = 'highpass', f = 7000, q = 0.7, vol: v = 0.1 } = o;
  const src = ctx.createBufferSource(); src.buffer = noiseBuf;
  const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(fl); fl.connect(g); g.connect(master);
  src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.02);
}
function sweep(t, f0, f1, dur, v, type = 'sine') {
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(f0, t); osc.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.6);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g); g.connect(master); osc.start(t); osc.stop(t + dur + 0.02);
}
const kick = (t, v = 0.9) => sweep(t, 150, 42, 0.28, v);
const timp = (t, v = 0.6, hi = false) => { sweep(t, hi ? 150 : 105, hi ? 80 : 55, 0.5, v, 'sine'); noise(t, 0.05, { type: 'lowpass', f: 600, vol: v * 0.25 }); };
const snare = (t, v = 0.35) => { noise(t, 0.16, { type: 'bandpass', f: 1900, q: 0.8, vol: v }); sweep(t, 220, 140, 0.09, v * 0.5, 'triangle'); };
const clap = (t, v = 0.3) => { for (const d of [0, 0.012, 0.026]) noise(t + d, 0.09, { type: 'bandpass', f: 1500, q: 1, vol: v * 0.6 }); };
const hat = (t, v = 0.07) => noise(t, 0.045, { type: 'highpass', f: 7500, vol: v });

let curKey = 0;
const degMidi = (deg) => { const n = THEME.scale.length, oct = Math.floor(deg / n), i = ((deg % n) + n) % n; return THEME.root + curKey + THEME.scale[i] + 12 * oct; };

function playStep(t) {
  const c = ERA_MUSIC[era], kit = KITS[c.kit], sec = secOf(bar), b8 = bar % 8, chord = sec.prog[b8], spb = 60 / c.bpm / 4;
  curKey = keyOf(bar);
  // seção C: começa vazia e vai enchendo até o último compasso; as outras somam o seu ajuste
  const I = Math.min(1, Math.max(0, inten + sec.dI + (sec.build ? 0.5 * Math.max(0, (b8 - 3) / 4) : 0)));
  const hit = (p) => p && p[step] === 'x';

  // cordas: acorde sustentado, uma vez por compasso (duas vozes levemente desafinadas)
  if (step === 0) {
    const dur = spb * 16;
    for (const off of [0, 2, 4, 7]) for (const det of [-7, 7]) tone(t, mtof(degMidi(chord + off)), dur, { type: 'sawtooth', lp: 1100 + 700 * I, vol: 0.017 + 0.01 * I, att: dur * 0.3, rel: 0.5, hold: true, det });
  }
  // cordas em ostinato: raiz/quinta (estilo 0) ou arpejo subindo (estilo 1); a ponte (C) fica só com o pad
  if (c.ost && sec.ost !== 2 && step % 2 === 0 && I > 0.32) {
    const idx = step / 2, acc = step % 8 === 0;
    const n = sec.ost === 0 ? (idx % 2 === 0 ? chord : chord + 4) : chord + [0, 2, 4, 2, 7, 4, 2, 0][idx];
    tone(t, mtof(degMidi(n) + 12), spb * 1.5, { type: 'sawtooth', lp: 1500, vol: acc ? 0.05 : 0.034, att: 0.004, rel: 0.06 });
  }
  // metais: fanfarra no início de cada frase (e dobrando o tema na versão A3)
  if (step === 0 && (b8 % 4 === 0 || sec.up) && I > 0.45) {
    for (const off of [0, 2, 4]) tone(t, mtof(degMidi(chord + off) + 12), spb * (sec.up ? 7 : 14), { type: 'sawtooth', lp: 1250, vol: 0.05 * c.brass, att: 0.22, rel: 0.45, hold: true, det: off });
  }
  // baixo (na ponte, só nota longa)
  if (I > 0.12 && (sec.build ? step === 0 : c.bass.includes(step))) {
    const rolling = !sec.build && c.bass.length > 4, f = mtof(degMidi(chord) - 12 + (rolling && step % 4 === 2 ? 12 : 0));
    tone(t, f, rolling ? spb * 1.7 : spb * 5, { type: rolling ? 'sawtooth' : 'triangle', lp: rolling ? 520 : 0, vol: rolling ? 0.17 : 0.24, att: 0.012, rel: 0.08 });
  }
  // percussão: toms/tímpanos + batida eletrônica. Na ponte os bumbos somem até a subida
  const quiet = sec.build && b8 < 4;
  if (hit(kit.k) && I > 0.1 && !quiet) kick(t, 0.5 + 0.35 * I);
  if (hit(kit.t) && I > 0.15 && (!quiet || step === 0)) timp(t, 0.35 + 0.35 * I, step % 4 === 2);
  if (hit(kit.s) && I > 0.4 && !quiet) (c.kit === 'club' || c.kit === 'beat' ? clap : snare)(t, 0.14 + 0.2 * I);
  if (hit(kit.h) && I > 0.5 && !(sec.build && b8 < 2)) hat(t, 0.03 + 0.05 * I);
  // viradas: no fim de cada frase; na ponte, rufar de caixa no último compasso
  if ((b8 === 3 || b8 === 7) && step >= 12 && I > 0.45) { timp(t, 0.35 + 0.3 * I, step % 2 === 0); if (I > 0.65) snare(t, 0.12); }
  if (sec.build && b8 === 7 && step >= 8) snare(t, 0.08 + 0.02 * step);
  // stabs de sintetizador na contra-batida
  if (c.stab && I > 0.55 && step % 4 === 2) for (const off of [0, 2, 4]) tone(t, mtof(degMidi(chord + off) + 12), spb * 1.4, { type: 'sawtooth', lp: 2800, vol: 0.028, att: 0.004, rel: 0.05 });
  // arpejo de sintetizador (na ponte entra só no fim)
  if (c.arp && I > 0.5 && (c.arp === 1 || step % 2 === 0) && !quiet) {
    const d = [0, 2, 4, 7, 4, 2][(c.arp === 1 ? step : step / 2) % 6] + chord + 7;
    tone(t, mtof(degMidi(d) + 12), spb * 0.9, { type: 'square', lp: 3200, vol: 0.024 + 0.02 * I, att: 0.004, rel: 0.05 });
  }
  // a melodia da seção (versão A3 uma oitava acima; A2/A3 com segunda voz na terça)
  for (const [s0, deg, len] of sec.mel[b8]) {
    if (s0 !== step || I < 0.12) continue;
    const L = c.lead, d0 = deg + (sec.up ? 7 : 0), f = mtof(degMidi(d0) + 12), dur = spb * len * (L.pluck ? 0.6 : 0.95);
    const o = { type: L.type, lp: L.lp, vol: L.v * (0.65 + 0.45 * I), att: L.pluck ? 0.006 : L.slow ? 0.07 : 0.03, rel: L.pluck ? 0.3 : 0.14, vib: !!L.vib, hold: !L.pluck };
    if (L.uni) unison(t, f, dur, o); else tone(t, f, dur, o);
    if (sec.harm && I > 0.3) tone(t, mtof(degMidi(d0 - 2) + 12), dur, { ...o, vol: o.vol * 0.55, vib: false });   // segunda voz na terça abaixo
    if (I > 0.7) tone(t, f / 2, dur, { ...o, type: 'triangle', lp: 1800, vol: o.vol * 0.5, vib: false });         // dobra uma oitava abaixo no clímax
  }
}

function scheduler() {
  if (!ctx || !running) return;
  while (nextTime < ctx.currentTime + 0.18) {
    inten += (want - inten) * 0.12;
    playStep(nextTime);
    nextTime += 60 / ERA_MUSIC[era].bpm / 4;
    if (++step === 16) { step = 0; bar++; if (pendingEra != null && bar % 4 === 0) { era = pendingEra; pendingEra = null; } }   // troca de era só no começo de uma frase
  }
}

export const Music = {
  // chamar dentro de um clique/toque (política de autoplay dos navegadores)
  start(e = 0) {
    if (!ensure()) return;
    ctx.resume();
    era = e; pendingEra = null; step = 0; bar = 0; inten = 0.2; want = 0.25;
    keySeed = Math.floor(Math.random() * KEYS.length); secStart = [0, 0, 2][Math.floor(Math.random() * 3)];   // cada partida soa diferente
    nextTime = ctx.currentTime + 0.12; running = true;
    master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setTargetAtTime(level(), ctx.currentTime, 0.05);
    if (!timer) timer = setInterval(scheduler, 25);
  },
  setEra(e) { if (running && e !== era && e !== pendingEra && ERA_MUSIC[e]) pendingEra = e; },
  setIntensity(x) { want = Math.min(1, Math.max(0, x)); },
  // fim de partida: entra uma frase curta de vitória (fanfarra maior) ou derrota (queda menor)
  end(won) {
    if (!ctx || !running) return;
    running = false; clearInterval(timer); timer = null;
    const t = ctx.currentTime + 0.05;
    master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(level(), t);
    const notes = won ? [0, 4, 7, 11, 14] : [9, 7, 4, 2, 0].map((x) => x - 7);
    notes.forEach((deg, i) => {
      const m = won ? degMidi(deg) + 12 : THEME.root + 12 + [0, -2, -4, -5, -7][i];
      tone(t + i * 0.2, mtof(m), 0.5, { type: won ? 'sawtooth' : 'triangle', lp: won ? 3200 : 1000, vol: won ? 0.12 : 0.2, att: 0.02, rel: 0.7 });
    });
    if (won) { for (const off of [0, 2, 4]) tone(t + 1.0, mtof(degMidi(off) + 12), 1.8, { type: 'sawtooth', lp: 2400, vol: 0.07, att: 0.05, rel: 1.2 }); timp(t + 1.0, 0.8); } else timp(t, 0.8);
  },
  stop() { if (!running) return; running = false; clearInterval(timer); timer = null; if (ctx && master) master.gain.setTargetAtTime(0, ctx.currentTime, 0.1); },
  setVolume(v) { vol = Math.min(1, Math.max(0, v)); try { localStorage.setItem('es_vol', String(vol)); } catch { /* ok */ } if (master) master.gain.setTargetAtTime(level(), ctx.currentTime, 0.03); },
  toggleMute() { muted = !muted; try { localStorage.setItem('es_mute', muted ? '1' : '0'); } catch { /* ok */ } if (master) master.gain.setTargetAtTime(level(), ctx.currentTime, 0.03); return muted; },
  // teste: renderiza `secs` segundos da era `e` fora da tela e devolve pico/RMS (para checar saturação) e as amostras
  async renderTest(e, secs, intensity) {
    const sr = 22050, off = new OfflineAudioContext(1, sr * secs, sr);
    const saved = { ctx, master, noiseBuf, running, era, step, bar, inten, want, pendingEra };
    ctx = off; master = chain(off, 1);
    noiseBuf = off.createBuffer(1, sr, sr); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    era = e; step = 0; bar = 0; secStart = 0; keySeed = 0; inten = intensity; want = intensity; pendingEra = null;
    let t = 0; while (t < secs - 0.3) { playStep(t); t += 60 / ERA_MUSIC[era].bpm / 4; if (++step === 16) { step = 0; bar++; } }
    const buf = await off.startRendering(), data = buf.getChannelData(0);
    Object.assign(globalThis.__audioSaved = {}, saved);
    ({ ctx, master, noiseBuf, running, era, step, bar, inten, want, pendingEra } = saved);
    let pk = 0, sq = 0; for (let i = 0; i < data.length; i++) { const a = Math.abs(data[i]); if (a > pk) pk = a; sq += a * a; }
    return { peak: +pk.toFixed(3), rms: +Math.sqrt(sq / data.length).toFixed(3) };
  },
  get muted() { return muted; },
  get volume() { return vol; },
  get eraName() { return ERA_MUSIC[era].name; },
  get state() { return { era, inten: Math.round(inten * 100) / 100, bar, running, ctx: ctx && ctx.state }; },
};
