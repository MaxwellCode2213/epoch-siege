// Testes da simulação: regra de ouro, upgrades, bot vs bot determinístico.
import assert from 'node:assert/strict';
import { newState, step } from '../shared/sim.js';
import { STAT, ERAS, NE, GOLD_MULT, ceilSafe, UP, upCost } from '../shared/data.js';
import { makeBot } from '../server/bot.js';

// ---- Regra do ouro: custo da unidade + 30%, sempre inteiro, arredondado pra cima ----
for (let e = 0; e < NE; e++) for (let k = 0; k < 4; k++) {
  const cost = STAT[e][k].cost;
  const g = ceilSafe(cost * GOLD_MULT);
  assert.ok(Number.isInteger(g), 'ouro inteiro');
  assert.ok(g >= cost * 1.3 - 1e-9, `ouro ${g} < custo ${cost} + 30%`);
  assert.ok(g - cost * 1.3 < 1, 'só arredonda pra cima até o próximo inteiro');
}
assert.equal(ceilSafe(25 * 1.3), 33);   // 32.5 -> 33
assert.equal(ceilSafe(20 * 1.3), 26);   // 26.000000000000004 -> 26 (sem erro de float)

// Matar de verdade: unidade do jogador 0 mata uma do jogador 1 e recebe o valor certo
{
  const s = newState(3);
  s.p[0].g = 0;
  s.u.push({ id: 1, o: 0, k: 0, e: 0, x: 500, hp: 1000, mhp: 1000, cd: 0, a: 0 });
  s.u.push({ id: 2, o: 1, k: 0, e: 0, x: 510, hp: 1, mhp: 60, cd: 9, a: 0 });
  step(s, []);
  assert.equal(s.p[0].g, 33 + 0, 'recompensa de 25*1.3 = 32.5 -> 33 (a renda passiva soma < 1 nesse tick)');
  assert.ok(Number.isInteger(s.p[0].g));
}

// ---- Upgrades ----
{
  const s = newState(4);
  s.p[0].g = 1e6;
  for (let i = 0; i < 6; i++) step(s, [[0, { a: 'x', k: 0 }], [0, { a: 'x', k: 1 }], [0, { a: 'x', k: 2 }]]);
  assert.deepEqual(s.p[0].up, { u: 5, t: 5, g: 5 }, 'upgrades param no nível 5');
  assert.ok(Number.isInteger(s.p[0].g), 'ouro continua inteiro');
}

function seeded(seed) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function play(seed, maxTicks = 30 * 60 * 40) {
  const s = newState(seed);
  const r = seeded(seed + 1);
  const bots = [makeBot(0, r, 1, 2), makeBot(1, r, 1.4, 2)];
  let maxEra = 0, maxUnits = 0;
  while (s.over < 0 && s.tm < maxTicks) {
    step(s, bots.flatMap((b) => b(s)));
    maxUnits = Math.max(maxUnits, s.u.length);
    maxEra = Math.max(maxEra, s.p[0].e, s.p[1].e);
    for (const p of s.p) assert.ok(Number.isFinite(p.hp) && Number.isInteger(p.g), 'estado inválido');
    for (const u of s.u) assert.ok(Number.isFinite(u.x), 'x inválido');
  }
  return { over: s.over, min: +(s.tm / 1800).toFixed(1), hp: s.p.map((p) => Math.round(p.hp)), era: s.p.map((p) => p.e), up: s.p.map((p) => Object.values(p.up).join('')), maxUnits };
}

const a = play(7), b = play(7);
assert.deepEqual(a, b, 'simulação não determinística');
console.log('partida 1:', JSON.stringify(a));
for (const seed of [1, 2, 3, 4, 5]) console.log('seed', seed, JSON.stringify(play(seed)));
console.log('OK');

// ---- Prioridade de alvo: com guerreiro inimigo à frente, a base NUNCA é atacada ----
{
  const s = newState(9);
  const BX = 1600 - 90;
  // atirador (alcance 150) do jogador 0 já a menos de 150 da base inimiga, e um inimigo recém-saído da base, fora do alcance
  s.u.push({ id: 1, o: 0, k: 1, e: 0, x: BX - 120, hp: 9999, mhp: 9999, cd: 0, a: 0 });
  s.u.push({ id: 2, o: 1, k: 0, e: 0, x: BX - 20, hp: 9999, mhp: 9999, cd: 99, a: 0 });
  const hp0 = s.p[1].hp;
  for (let i = 0; i < 20; i++) step(s, []);
  assert.equal(s.p[1].hp, hp0, 'base foi atacada com guerreiro inimigo à frente');
  // sem nenhum guerreiro inimigo, a base passa a ser alvo
  s.u = s.u.filter((u) => u.o === 0);
  for (let i = 0; i < 90; i++) step(s, []);
  assert.ok(s.p[1].hp < hp0, 'sem inimigos, a base deveria ser atacada');
  console.log('prioridade de alvo OK');
}
