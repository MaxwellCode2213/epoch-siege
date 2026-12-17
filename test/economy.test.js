// Economia do bot: o ritmo dele deve depender POUCO do que o jogador faz (parado, mandando tudo para morrer, ou jogando bem).
import assert from 'node:assert/strict';
import { newState, step } from '../shared/sim.js';
import { makeBot } from '../server/bot.js';
import { TICK, BOT_DIFF, BOT_ECON, STAT } from '../shared/data.js';

function mulberry(a) { return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

function run(policy, diff = 0, minutes = 8, seed = 11) {
  const s = newState(seed), r = mulberry(seed), d = BOT_DIFF[diff];
  s.p[1].dm = d.dm; s.p[1].xm = BOT_ECON.killXp; s.p[1].xe = d.evo; s.p[1].ig = BOT_ECON.inc; s.p[1].kg = BOT_ECON.kill;
  const bot = makeBot(1, r, 1, diff), me = policy(r);
  const perMin = [], spawned = []; let n = 0, killGold = 0;
  for (let i = 0; i < minutes * 60 * TICK && s.over < 0; i++) {
    const bc = bot(s);
    for (const [, c] of bc) if (c.a === 't') n++;
    step(s, [...me(s), ...bc]);
    for (const e of s.ev) if (e.e === 'k' && e.o === 1) killGold += e.g;
    if ((i + 1) % (60 * TICK) === 0) { perMin.push(n); n = 0; }
  }
  return { perMin, era: s.p[1].e, slots: s.p[1].sl, hp: [Math.round(s.p[0].hp), Math.round(s.p[1].hp)], over: s.over, killGold, min: (s.tm / TICK / 60).toFixed(1) };
}
const idle = () => () => [];
const feeder = () => { let c = 0; return (s) => (++c % 20 === 0 && s.p[0].g >= STAT[s.p[0].e][0].cost ? [[0, { a: 't', k: 0 }]] : []); };   // manda o boneco mais barato sem parar, sem torres nem evolução
const skilled = (r) => { const b = makeBot(0, r, 1.6, 2); return (s) => b(s); };

const A = run(idle), B = run(feeder), C_ = run(skilled);
console.log('parado   ', JSON.stringify(A));
console.log('alimenta ', JSON.stringify(B));
console.log('habilidoso', JSON.stringify(C_));
const sum = (a) => a.reduce((x, y) => x + y, 0);
// ritmo de produção do bot nos 2 primeiros minutos: parado vs mandando unidades para morrer
const a5 = sum(A.perMin.slice(0, 2)), b5 = sum(B.perMin.slice(0, 2));   // até o parado perder a base (~3 min)
assert.ok(a5 >= 20, `bot parado produz pouco: ${a5} unidades em 2 min`);
assert.ok(Math.abs(b5 - a5) / a5 < 0.35, `ritmo do bot muito diferente (parado ${a5} x alimentado ${b5})`);
console.log('economia do bot OK');
