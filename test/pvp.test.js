// Teste de integração: dois clientes WebSocket na mesma sala jogam uma partida PVP.
import assert from 'node:assert/strict';
import WebSocket from 'ws';

const URL = process.env.URL || 'ws://localhost:3000/ws?mode=pvp&room=teste-pvp';
function client(name) {
  const ws = new WebSocket(URL);
  const c = { name, side: -1, snaps: 0, last: null, ws };
  ws.on('message', (d) => {
    const m = JSON.parse(d);
    if (m.t === 'start') c.side = m.side;
    if (m.t === 'snap') { c.snaps++; c.last = m.s; }
  });
  return c;
}
const a = client('A');
await new Promise((r) => setTimeout(r, 300));
const b = client('B');
await new Promise((r) => setTimeout(r, 400));
assert.deepEqual([a.side, b.side], [0, 1], 'lados devem ser 0 (esquerda) e 1 (direita)');
a.ws.send(JSON.stringify({ t: 'cmd', c: { a: 't', k: 0 } }));
b.ws.send(JSON.stringify({ t: 'cmd', c: { a: 't', k: 1 } }));
await new Promise((r) => setTimeout(r, 1500));
assert.ok(a.snaps > 20 && b.snaps > 20, 'ambos recebem snapshots');
assert.equal(a.last.p[0].q.length + a.last.u.filter((u) => u[1] === 0).length >= 1, true, 'A treinou');
assert.equal(b.last.p[1].q.length + b.last.u.filter((u) => u[1] === 1).length >= 1, true, 'B treinou');
assert.ok(a.last.p[0].g < 120 + 1.5 * 3 && b.last.p[1].g < 120 + 1.5 * 3, 'ouro foi gasto');
console.log('PVP OK — snapshots', a.snaps, b.snaps, '| ouro A/B', a.last.p[0].g, b.last.p[1].g);
a.ws.close(); b.ws.close();
await new Promise((r) => setTimeout(r, 200));
process.exit(0);
