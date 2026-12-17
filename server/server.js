// Epoch Siege - servidor HTTP estático + WebSocket de partidas (autoritativo).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { TICK, BOT_DIFF, BOT_ECON } from '../shared/data.js';
import { newState, step, snapshot } from '../shared/sim.js';
import { makeBot } from './bot.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.env.PORT) || 3000;
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json',
};

function serveStatic(req, res) {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p === '/healthz') { res.writeHead(200, { 'Content-Type': 'text/plain' }).end('ok'); return; } // checagem de saúde da hospedagem
  if (p === '/') p = '/index.html';
  const base = p.startsWith('/shared/') ? path.join(ROOT, 'shared') : path.join(ROOT, 'public');
  const rel = p.startsWith('/shared/') ? p.slice('/shared/'.length) : p;
  const file = path.resolve(base, '.' + path.sep + rel);
  if (!file.startsWith(base + path.sep)) { res.writeHead(403).end('forbidden'); return; }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404).end('not found'); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(data);
  });
}

const server = http.createServer(serveStatic);
const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 1024 });

const send = (ws, o) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); };

class Game {
  constructor(socks, bots, diff = 0) {
    this.socks = socks;       // [ws|null, ws|null]
    this.bots = bots;         // [fn|null, fn|null]
    this.s = newState((Math.random() * 2 ** 31) | 0);
    if (bots.some(Boolean)) { const d = BOT_DIFF[diff]; this.s.p[1].dm = d.dm; this.s.p[1].late = { ig: BOT_ECON.inc, kg: BOT_ECON.kill, xm: BOT_ECON.killXp, xe: d.evo }; }   // economia do bot: igual à sua até a 1ª evolução // bônus do bot
    this.q = [];
    this.next = Date.now();
    this.ended = false;
    this.speed = 1;
    this.req = -1;            // PVP: lado que pediu 2x e aguarda o outro aceitar (-1 = ninguém)
    this.timer = setInterval(() => this.pump(), 10);
    socks.forEach((ws, i) => { if (ws) { ws.game = this; ws.side = i; send(ws, { t: 'start', side: i, bot: bots.some(Boolean) }); } });
  }
  pump() {
    const now = Date.now();
    let n = 0;
    while (this.next <= now && n < 5) { this.tick(); this.next += 1000 / TICK; n++; }
    if (n === 5) this.next = now + 1000 / TICK;
  }
  tick() {
    const cmds = this.q; this.q = [];
    // velocidade 2x/3x (só contra o bot): roda vários passos por tick e junta os eventos num único snapshot
    const evs = [];
    for (let i = 0; i < this.speed && this.s.over < 0; i++) {
      const c = i === 0 ? cmds : [];
      for (const b of this.bots) if (b) c.push(...b(this.s));
      step(this.s, c);
      evs.push(...this.s.ev);
    }
    const snap = snapshot(this.s);
    snap.ev = evs;
    const bd = this.bots.find(Boolean);   // contra o bot: manda também o painel de depuração dele (decisões, gastos, ameaça)
    const msg = JSON.stringify({ t: 'snap', s: snap, v: this.speed, rq: this.req, d: bd ? bd.dbg : undefined });
    for (const ws of this.socks) if (ws && ws.readyState === 1) ws.send(msg);
    if (this.s.over >= 0) this.stop();
  }
  cmd(side, c) { if (!this.ended) this.q.push([side, c]); }
  // Contra o bot: 1x/2x/3x livres. No PVP só existe 2x e exige o aceite do outro jogador;
  // qualquer um dos dois pode voltar para 1x a qualquer momento, sem confirmação (isso também recusa/cancela um pedido).
  setSpeed(side, v) {
    if (this.ended) return;
    if (this.bots.some(Boolean)) { if (v === 1 || v === 2 || v === 3) this.speed = v; return; }
    if (v === 1) { this.speed = 1; this.req = -1; return; }
    if (v !== 2 || this.speed === 2) return;
    if (this.req === 1 - side) { this.speed = 2; this.req = -1; }   // o outro já tinha pedido: isso é o aceite
    else this.req = side;                                            // novo pedido, aguardando o oponente
  }
  leave(side) {
    if (this.ended) return;
    const other = this.socks[1 - side];
    if (other) send(other, { t: 'left' });
    this.stop();
  }
  stop() { this.ended = true; clearInterval(this.timer); }
}

const waiting = new Map(); // sala -> ws

wss.on('connection', (ws, req) => {
  const url = new URL(req.url, 'http://x');
  const mode = url.searchParams.get('mode');
  const room = (url.searchParams.get('room') || 'public').slice(0, 24);
  ws.cmdCount = 0;
  const rate = setInterval(() => { ws.cmdCount = 0; }, 1000);

  if (mode === 'bot') {
    const diff = Math.max(0, Math.min(2, Number(url.searchParams.get('diff')) | 0));
    new Game([ws, null], [null, makeBot(1, Math.random, 1, diff)], diff);
  } else {
    const w = waiting.get(room);
    if (w && w.readyState === 1) {
      waiting.delete(room);
      new Game([w, ws], [null, null]);
    } else {
      waiting.set(room, ws);
      ws.room = room;
      send(ws, { t: 'wait', room });
    }
  }

  ws.on('message', (data) => {
    if (!ws.game || ++ws.cmdCount > 30) return;
    let m;
    try { m = JSON.parse(data); } catch { return; }
    if (m && m.t === 'speed') { ws.game.setSpeed(ws.side, Number(m.v)); return; }
    if (m && m.t === 'cmd' && m.c && typeof m.c === 'object') {
      const k = Number(m.c.k);
      const i = Number(m.c.i);
      ws.game.cmd(ws.side, { a: String(m.c.a).slice(0, 1), k: Number.isFinite(k) ? k : 0, i: Number.isFinite(i) ? i : 0 });
    }
  });
  ws.on('close', () => {
    clearInterval(rate);
    if (ws.room && waiting.get(ws.room) === ws) waiting.delete(ws.room);
    if (ws.game) ws.game.leave(ws.side);
  });
});

server.listen(PORT, () => console.log(`Epoch Siege em http://localhost:${PORT}`));
