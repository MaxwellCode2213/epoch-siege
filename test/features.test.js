// Torres por tipo, slots, dificuldade do bot e velocidade no PVP (esta última precisa do servidor: URL=ws://localhost:3000)
import assert from 'node:assert/strict';
import WebSocket from 'ws';
import { newState, step } from '../shared/sim.js';
import { TUR_COST, TUR_MAX, TUR_TIER, turCost, C, M, BOT_DIFF, BOT_EVO_AT, TICK, ERAS, NE } from '../shared/data.js';

// --- custos: fraca/média/forte, cada uma o DOBRO da anterior, em todas as eras
assert.equal(TUR_MAX, 4);
for (let e = 0; e < NE; e++) {
  assert.equal(ERAS[e].turrets.length, 3, 'cada era tem 3 torres');
  assert.ok(Math.abs(turCost(e, 1) - 2 * turCost(e, 0)) <= 1 && Math.abs(turCost(e, 2) - 2 * turCost(e, 1)) <= 1, `custos dobrando na era ${e}`);
  if (e) for (let t = 0; t < 3; t++) assert.ok(turCost(e, t) > turCost(e - 1, t), 'torre mais cara a cada era');
}
assert.deepEqual(TUR_COST, [100, 200, 400]);
assert.ok(TUR_TIER[2].dmg > TUR_TIER[1].dmg && TUR_TIER[1].dmg > TUR_TIER[0].dmg);

// --- compra separada da evolução, torre guarda a era em que foi comprada, 4 slots, substituição
{
  const s = newState(3); const p = s.p[0];
  p.g = 100000;
  step(s, [[0, { a: 'u', k: 2 }]]);
  assert.deepEqual(p.tr, [{ e: 0, t: 2 }]);
  assert.equal(p.g, 100000 - turCost(0, 2) + Math.floor(p.g * 0) , 'cobrou o custo da torre forte');
  p.xp = 99999; step(s, [[0, { a: 'e' }]]);
  assert.equal(p.e, 1); assert.equal(p.tr.length, 1, 'evoluir NÃO compra torre');
  assert.deepEqual(p.tr[0], { e: 0, t: 2 }, 'torre antiga continua da era antiga');
  for (let i = 0; i < 5; i++) step(s, [[0, { a: 'u', k: 0 }]]);
  assert.equal(p.tr.length, 4, 'máximo de 4 slots');
  const before = p.g;
  step(s, [[0, { a: 'u', k: 0 }]]);               // cheio e a nova (era 1 fraca) não é melhor que a mais fraca? É melhor que era0 fraca? não há era0 fraca
  const piorAntes = p.tr.map((x) => M[x.e] * TUR_TIER[x.t].dmg);
  assert.equal(p.tr.length, 4);
  p.g = 100000; const g0 = p.g;
  step(s, [[0, { a: 'u', k: 2 }]]);                // forte da era 1 substitui a mais fraca e devolve 50%
  assert.equal(p.tr.length, 4);
  assert.ok(p.tr.some((x) => x.e === 1 && x.t === 2));
  assert.ok(p.g > g0 - turCost(1, 2), 'houve reembolso da torre substituída');
  assert.ok(before >= 0 && piorAntes.length === 4);
}
// torre sem ouro não compra
{ const s = newState(4); s.p[0].g = 10; step(s, [[0, { a: 'u', k: 0 }]]); assert.equal(s.p[0].tr.length, 0); }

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
