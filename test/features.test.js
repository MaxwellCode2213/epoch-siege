// Torres por tipo, slots, dificuldade do bot e velocidade no PVP (esta última precisa do servidor: URL=ws://localhost:3000)
import assert from 'node:assert/strict';
import WebSocket from 'ws';
import { newState, step } from '../shared/sim.js';
import { makeBot } from '../server/bot.js';
import { SLOT_COST, TUR_COST, TUR_MAX, TUR_TIER, turCost, C, M, BOT_DIFF, BOT_EVO_AT, TICK, ERAS, NE } from '../shared/data.js';

// --- custos: fraca/média/forte, cada uma o DOBRO da anterior, em todas as eras
assert.equal(TUR_MAX, 4);
for (let e = 0; e < NE; e++) {
  assert.equal(ERAS[e].turrets.length, 3, 'cada era tem 3 torres');
  assert.ok(Math.abs(turCost(e, 1) - 2 * turCost(e, 0)) <= 1 && Math.abs(turCost(e, 2) - 2 * turCost(e, 1)) <= 1, `custos dobrando na era ${e}`);
  if (e) for (let t = 0; t < 3; t++) assert.ok(turCost(e, t) > turCost(e - 1, t), 'torre mais cara a cada era');
}
assert.deepEqual(TUR_COST, [100, 200, 400]);
assert.ok(TUR_TIER[2].dmg > TUR_TIER[1].dmg && TUR_TIER[1].dmg > TUR_TIER[0].dmg);

const near = (a, b, m) => assert.ok(Math.abs(a - b) <= 3, `${m || 'ouro'}: ${a} vs ${b}`);   // a renda passiva soma ouro a cada tick
// --- slots comprados à parte, torre escolhida e posicionada, venda por 50%, evolução não compra nada
{
  const s = newState(3); const p = s.p[0];
  p.g = 100000;
  assert.equal(p.sl, 0, 'começa sem slots');
  step(s, [[0, { a: 'u', k: 2, i: 0 }]]);
  assert.deepEqual(p.tr, [null, null, null, null], 'sem slot comprado não constrói torre');
  const g0 = p.g;
  step(s, [[0, { a: 'y' }]]);
  assert.equal(p.sl, 1); near(p.g, g0 - SLOT_COST[0], 'slot 1 custou o preço fixo');
  step(s, [[0, { a: 'u', k: 2, i: 1 }]]);
  assert.equal(p.tr[1], null, 'slot 2 ainda não foi comprado');
  step(s, [[0, { a: 'u', k: 2, i: 0 }]]);
  assert.deepEqual(p.tr[0], { e: 0, t: 2 });
  p.xp = 99999; step(s, [[0, { a: 'e' }]]);
  assert.equal(p.e, 1); assert.deepEqual(p.tr[0], { e: 0, t: 2 }, 'evoluir NÃO muda nem compra torre; a antiga continua da era antiga');
  for (let i = 0; i < 6; i++) step(s, [[0, { a: 'y' }]]);
  assert.equal(p.sl, TUR_MAX, 'máximo de 4 slots');
  step(s, [[0, { a: 'u', k: 0, i: 3 }]]);          // posição escolhida: slot 4
  assert.deepEqual(p.tr[3], { e: 1, t: 0 }); assert.equal(p.tr[1], null);
  // troca num slot ocupado só se a nova for mais forte; devolve 50%
  const gA = p.g; step(s, [[0, { a: 'u', k: 0, i: 0 }]]);
  assert.deepEqual(p.tr[0], { e: 0, t: 2 }, 'fraca da era 1 não substitui a forte da era 0'); near(p.g, gA);
  step(s, [[0, { a: 'u', k: 2, i: 3 }]]);
  assert.deepEqual(p.tr[3], { e: 1, t: 2 });
  near(p.g, gA - turCost(1, 2) + Math.floor(turCost(1, 0) * 0.5), 'trocar devolve 50% da antiga');
  // vender
  const gB = p.g; step(s, [[0, { a: 'v', i: 3 }]]);
  assert.equal(p.tr[3], null); assert.equal(p.sl, 4, 'o slot continua seu');
  near(p.g, gB + Math.floor(turCost(1, 2) * 0.5), 'venda devolve metade do preço');
  step(s, [[0, { a: 'v', i: 3 }]]); near(p.g, gB + Math.floor(turCost(1, 2) * 0.5), 'vender slot vazio não paga nada');
}
// sem ouro não compra slot nem torre
{ const s = newState(4); s.p[0].g = 10; step(s, [[0, { a: 'y' }]]); assert.equal(s.p[0].sl, 0); s.p[0].sl = 1; step(s, [[0, { a: 'u', k: 0, i: 0 }]]); assert.equal(s.p[0].tr[0], null); }

// --- o bot ganha EXP passivo e evolui sozinho, mesmo sem matar ninguém
{
  const s = newState(6); s.p[1].xe = 1; s.p[0].hp = 1e9; s.p[1].hp = 1e9;
  const think = makeBot(1, () => 0.5, 1, 0);
  for (let i = 0; i < 700 * TICK && s.over < 0; i++) { s.p[1].g = Math.max(s.p[1].g, 0); step(s, think(s)); s.u = []; }
  assert.ok(s.p[1].e >= 2, `bot evoluiu sozinho até a era ${s.p[1].e + 1} em ~11 min sem combate`);
}

// --- dificuldade: Normal = mesmos stats; Difícil = +20% dano; Super = +20% dano e evolução 20% mais rápida
assert.deepEqual(BOT_DIFF.map((d) => [d.dm, d.evo]), [[1, 1], [1.2, 1], [1.2, 1.2]]);
{
  const hit = (dm) => { const s = newState(5); s.p[1].dm = dm; s.u.push({ id: 1, o: 1, k: 0, e: 0, x: 400, hp: 9e9, mhp: 9e9, cd: 0, a: 0 }, { id: 2, o: 0, k: 0, e: 0, x: 380, hp: 1000, mhp: 1000, cd: 99, a: 0 }); step(s, []); return 1000 - s.u.find((u) => u.id === 2).hp; };
  const a = hit(1), b = hit(1.2);
  assert.ok(b > a && Math.abs(b / a - 1.2) < 0.15, `dano ${a} -> ${b}`);
  assert.ok(BOT_EVO_AT.every((v, i) => i === 0 || v > BOT_EVO_AT[i - 1]), 'cronograma crescente');
  console.log('torres e dificuldade OK');
}

// --- velocidade no PVP (servidor)
const URL_ = process.env.URL || 'ws://localhost:3000/ws';
const room = 'spd' + Date.now();
const mk = () => { const w = new WebSocket(`${URL_}?mode=pvp&room=${room}`); w.last = null; w.on('message', (d) => { const m = JSON.parse(d); if (m.t === 'snap') w.last = m; }); return w; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const A = mk(); await new Promise((r) => A.on('open', r)); const B = mk(); await new Promise((r) => B.on('open', r)); await sleep(400);
const send = (w, v) => w.send(JSON.stringify({ t: 'speed', v }));
assert.equal(A.last.v, 1);
send(A, 3); await sleep(200); assert.equal(A.last.v, 1, '3x não existe no PVP');
send(A, 2); await sleep(200); assert.equal(A.last.v, 1, 'sem aceite continua 1x'); assert.equal(A.last.rq, 0, 'pedido pendente do lado 0'); assert.equal(B.last.rq, 0);
send(A, 2); await sleep(200); assert.equal(A.last.v, 1, 'quem pediu não aceita o próprio pedido');
send(B, 2); await sleep(200); assert.equal(A.last.v, 2, 'oponente aceitou'); assert.equal(A.last.rq, -1);
const t0 = A.last.s.tm; await sleep(1000); const dt = A.last.s.tm - t0; assert.ok(dt > 50 && dt < 70, `~60 ticks/s a 2x (veio ${dt})`);
send(B, 1); await sleep(200); assert.equal(A.last.v, 1, 'qualquer um volta para 1x sem confirmação');
send(B, 2); await sleep(150); send(A, 1); await sleep(200); assert.equal(B.last.v, 1); assert.equal(B.last.rq, -1, 'recusar limpa o pedido');
send(B, 2); await sleep(150); send(A, 2); await sleep(200); assert.equal(A.last.v, 2, 'pedir de volta = aceitar');
send(A, 1); await sleep(200); assert.equal(B.last.v, 1);
A.close(); B.close();
console.log('velocidade PVP OK');
process.exit(0);
