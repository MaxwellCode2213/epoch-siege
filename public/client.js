// Epoch Siege - cliente: rede, HUD e renderização.
import {
  W, BASE_X, STAT, ERAS, EVO_XP, TUR_MAX, TUR_TIER, TUR_DMG, TUR_RANGE, TUR_CD, SLOT_COST, turCost, C, M, SPECIALS, BASE_HP, QUEUE_MAX, NE, UP, UP_MAX, upCost,
} from '/shared/data.js';
import { Music } from './audio.js';
import { SIDE, drawBackground, drawUnit, UNIT_H, drawBase, turretPos, drawIcon, drawTurretIcon } from './draw.js';

const SW = 1280, SH = 720, SCALE = SW / W, G = 740; // G = chão em coordenadas de mundo
const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
const $ = (id) => document.getElementById(id);
const stage = $('stage');

let ws = null, side = 0, S = null, playing = false, lastOver = -1;
const fx = [], floats = [], flash = [[0, 0, 0, 0], [0, 0, 0, 0]];
let shake = 0, screenFlash = 0, toastT = 0;
const now = () => performance.now() / 1000;
const SHOT = ['#d8c9a0', '#e8d9b0', '#ffb347', '#ffd24a', '#ffe27a', '#fff1a0', '#58ffd1'];
const BOOM = ['#ff9a3c', '#e8d9b0', '#c59bff', '#ff8a2a', '#ffd24a', '#ffb347', '#58ffd1'];

// ---------- escala da tela ----------
function fit() {
  // visualViewport = área realmente visível (no celular a barra do navegador pode cobrir parte de innerHeight e cortar o topo)
  const vv = window.visualViewport, w = vv ? vv.width : innerWidth, h = vv ? vv.height : innerHeight;
  const s = Math.min(w / SW, h / SH);
  stage.style.transform = `translate(-50%, -50%) scale(${s})`;
  stage.style.left = `${(vv ? vv.offsetLeft : 0) + w / 2}px`; stage.style.top = `${(vv ? vv.offsetTop : 0) + h / 2}px`;
}
addEventListener('resize', fit); addEventListener('orientationchange', () => setTimeout(fit, 250));
if (window.visualViewport) { visualViewport.addEventListener('resize', fit); visualViewport.addEventListener('scroll', fit); }
fit();

// ---------- rede ----------
let botMode = false, botDbg = null, bpOn = true;
function connect(mode, room, diff = 0) {
  closeWs();
  Music.start(0);   // o clique que chamou connect() libera o áudio no navegador
  const url = `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws?mode=${mode}&room=${encodeURIComponent(room)}&diff=${diff}`;
  ws = new WebSocket(url);
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.t === 'snap') { S = m.s; botDbg = m.d || null; setSpeedUi(m.v, m.rq); onSnap(); }
    else if (m.t === 'start') { side = m.side; playing = true; resetLocal(); botMode = !!m.bot; lastSpeed = 1; lastReq = -1; $('speed').hidden = false; $('speed3').hidden = !botMode; $('overlay').classList.add('hide'); $('hud').hidden = false; menuEra = -1; buildMenu(); }
    else if (m.t === 'wait') showMsg('Aguardando oponente…', `Sala "${m.room}". Abra outra aba com o mesmo código ou espere alguém entrar.`);
    else if (m.t === 'left') endGame('Oponente saiu', 'Você venceu por abandono.');
  };
  ws.onclose = () => { if (playing && S && S.over < 0) endGame('Conexão perdida', 'O servidor encerrou a partida.'); };
  ws.onerror = () => showMsg('Sem conexão', 'Não consegui falar com o servidor.');
}
// Velocidade. Contra o bot: 1x/2x/3x livres. No PVP: pedir 2x exige o aceite do oponente;
// voltar para 1x é imediato para qualquer um dos dois. O estado vem do servidor em todo snapshot (v = velocidade, rq = quem pediu).
let lastSpeed = 1, lastReq = -1;
function setSpeedUi(v, rq) {
  const b = (n) => document.querySelector(`#speed button[data-v="${n}"]`), msg = $('speedMsg');
  document.querySelectorAll('#speed button').forEach((x) => { x.classList.remove('on', 'pend'); });
  b(1).textContent = '1x'; b(2).textContent = '2x';
  b(v).classList.add('on'); msg.textContent = '';
  if (!botMode) {
    if (rq === side) { b(1).classList.remove('on'); b(2).classList.add('pend'); b(2).textContent = '2x…'; msg.textContent = 'Aguardando o oponente'; }
    else if (rq >= 0) { b(2).classList.add('pend'); b(2).textContent = 'Aceitar 2x'; b(1).textContent = 'Recusar'; msg.textContent = 'Oponente pede 2x'; }
    if (rq >= 0 && rq !== side && lastReq !== rq) toast('O oponente pediu velocidade 2x', '#ffd27a');
    if (v !== lastSpeed) toast(v === 1 ? 'Velocidade normal (1x)' : `Velocidade ${v}x ativa`, '#7ef0a8');
  }
  lastSpeed = v; lastReq = rq;
}
document.querySelectorAll('#speed button').forEach((x) => {
  x.onclick = () => { if (ws && ws.readyState === 1) ws.send(JSON.stringify({ t: 'speed', v: Number(x.dataset.v) })); };
});
function closeWs() { if (ws) { ws.onclose = null; ws.close(); ws = null; } }
function cmd(a, k = 0, i = 0) { if (ws && ws.readyState === 1 && playing) ws.send(JSON.stringify({ t: 'cmd', c: { a, k, i } })); }

function resetLocal() { selSlot = -1; S = null; fx.length = 0; floats.length = 0; lastOver = -1; shake = 0; screenFlash = 0; slotKey = ['', '', '', '', '']; }

function showMsg(title, text) {
  $('overlay').classList.remove('hide');
  $('menuBox').hidden = true; $('msgBox').hidden = false;
  $('msgTitle').textContent = title; $('msgText').textContent = text;
}
function endGame(title, text) { Music.stop(); playing = false; $('botpanel').hidden = true; $('hud').hidden = true; showMsg(title, text); closeWs(); }

document.querySelectorAll('.diff').forEach((x) => { x.onclick = () => connect('bot', 'x', Number(x.dataset.d)); });
$('btnOnline').onclick = () => connect('pvp', $('room').value.trim() || 'public');
$('btnBack').onclick = () => { closeWs(); playing = false; $('botpanel').hidden = true; $('msgBox').hidden = true; $('menuBox').hidden = false; $('hud').hidden = true; };

// ---------- HUD ----------
const unitBtns = [];
let menuEra = -1, btnTurs = [], slotBtns = [], btnSell, btnEvo, btnSp, btnUp = [];
let selSlot = -1;                 // slot de torre escolhido (onde a próxima torre será construída)
const SELL = 0.5;
// Slot-alvo: o escolhido, ou o primeiro vazio entre os comprados
function targetSlot(me) {
  if (selSlot >= 0 && selSlot < me.sl) return selSlot;
  const f = me.tr.findIndex((x, i) => i < me.sl && !x);
  return f;
}
const pw = (x) => M[x[0]] * TUR_TIER[x[1]].dmg;
function buildTur(t) {
  const me = S && S.p[side]; if (!me) return;
  if (me.sl === 0) { toast('Compre um slot primeiro', '#ffd27a'); return; }
  const i = targetSlot(me);
  if (i < 0) { toast('Todos os slots estão cheios: escolha um para trocar', '#ffd27a'); return; }
  selSlot = i; cmd('u', t, i);
}
function slotClick(i) {
  const me = S && S.p[side]; if (!me) return;
  if (i < me.sl) selSlot = selSlot === i ? -1 : i;
  else if (i === me.sl) { cmd('y'); selSlot = i; }   // próximo slot: compra e já seleciona
}
function sellSel() {
  const me = S && S.p[side]; if (!me) return;
  if (selSlot >= 0 && me.tr[selSlot]) cmd('v', 0, selSlot);
}
function el(tag, cls, txt) { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }
function iconCanvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); return c; }
function unitIcon(c, e, k, o) {
  const wide = k === 3 || (e >= 5 && k === 2);
  const sc = wide ? 0.8 : Math.min(1.6, 84 / UNIT_H[e][k]);
  drawUnit(c, wide ? 46 : 52, 96, o, k, e, 0, 0, sc);
}
function iconBtn(cls, hk, iconType, name, cost, onclick) {
  const b = el('button', 'btn ' + cls);
  b.append(el('span', 'hk', hk), iconCanvas(104, 104, (c) => { c.scale(1, 1); c.translate(20, 20); c.scale(1.25, 1.25); drawIcon(c, iconType); }), el('span', 'nm', name), el('span', 'cs', cost));
  b.onclick = onclick; return b;
}

function buildMenu() {
  const e = S ? S.p[side].e : 0;
  if (menuEra === e) return;
  menuEra = e;
  const m = $('menu'); m.innerHTML = ''; unitBtns.length = 0;
  const r1 = el('div', 'mrow'), r2 = el('div', 'mrow');
  for (let k = 0; k < 4; k++) {
    const st = STAT[e][k];
    const b = el('button', 'btn');
    b.title = `${ERAS[e].units[k]}\nVida ${st.hp} · Dano ${st.dmg} · Alcance ${st.range}\nVelocidade ${st.speed} · Defesa ${Math.round(st.def * 100)}%\nProdução ${st.train}s${st.splash ? ' · dano em área' : ''}${st.ap ? ' · ignora armadura' : ''}`;
    b.append(el('span', 'hk', String(k + 1)), iconCanvas(104, 104, (c) => unitIcon(c, e, k, side)), el('span', 'nm', ERAS[e].units[k]), el('span', 'cs', String(st.cost)));
    b.onclick = () => cmd('t', k);
    r1.append(b); unitBtns.push(b);
  }
  r1.append(el('div', 'sep'));
  btnEvo = iconBtn('evo xpc', 'E', 'evo', '', '', () => cmd('e')); r1.append(btnEvo);
  btnSp = iconBtn('sp', 'S', 'sp', SPECIALS[e].name, '', () => cmd('s')); r1.append(btnSp);
  btnTurs = [];
  for (let t = 0; t < 3; t++) {
    const b = el('button', 'btn tur');
    const ti = TUR_TIER[t];
    b.title = `${ERAS[e].turrets[t]}\nDano ${Math.round(TUR_DMG * M[e] * ti.dmg)} por tiro · alcance ${Math.round(TUR_RANGE * ti.range)} · a cada ${(TUR_CD * ti.cd).toFixed(2)}s\nÉ construída no slot escolhido (ou no primeiro vazio). Em um slot ocupado, troca só se a nova for mais forte e devolve 50% da antiga.`;
    b.append(el('span', 'hk', String(5 + t)), iconCanvas(104, 104, (c) => drawTurretIcon(c, e, t)), el('span', 'nm', ERAS[e].turrets[t]), el('span', 'cs', String(turCost(e, t))));
    b.onclick = () => buildTur(t);
    r2.append(b); btnTurs.push(b);
  }
  // slots: 4 plataformas (comprar em ordem), escolher onde construir, vender
  const grid = el('div', 'slgrid'); slotBtns = [];
  for (let i = 0; i < TUR_MAX; i++) {
    const b = el('button', 'sl'); b.onclick = () => slotClick(i);
    grid.append(b); slotBtns.push(b);
  }
  btnSell = el('button', 'btn sell'); btnSell.append(el('span', 'hk', 'V'), el('span', 'nm', 'Vender torre'), el('span', 'cs', ''));
  btnSell.onclick = sellSel;
  r2.append(grid, btnSell, el('div', 'sep'));
  btnUp = [];
  const tips = [
    `Treinamento: +${UP.u.hp * 100}% vida, +${UP.u.dmg * 100}% ataque e +${UP.u.def * 100}% defesa por nível, em todas as unidades.`,
    `Artilharia: +${UP.t.dmg * 100}% dano e +${UP.t.range * 100}% alcance por nível, em todas as torres.`,
    `Economia: +${UP.g.income * 100}% renda de ouro e +${UP.g.kill * 100}% de ouro por abate, por nível.`,
  ];
  [['upU', 'Z'], ['upT', 'X'], ['upG', 'C']].forEach(([icon, hk], i) => {
    const b = iconBtn('mini upg', hk, icon, '', '', () => cmd('x', i)); b.title = tips[i]; r2.append(b); btnUp.push(b);
  });
  m.append(r1, r2);
}

const slotEls = [];
for (let i = 0; i < QUEUE_MAX; i++) { const s = el('div', 'qs'); $('qslots').append(s); slotEls.push(s); }
let slotKey = ['', '', '', '', ''];

function setBtn(b, name, cost) { b.querySelector('.nm').textContent = name; b.querySelector('.cs').textContent = cost; }

function updateHud() {
  const me = S.p[side];
  if (menuEra !== me.e) buildMenu();
  $('gold').textContent = me.g;
  $('xp').textContent = me.xp;
  $('eraName').textContent = `Era ${me.e + 1}/${NE} · ${ERAS[me.e].name}`;
  const last = me.e >= NE - 1, nextXp = last ? 0 : EVO_XP[me.e + 1];
  $('evoNeed').textContent = last ? 'era máxima' : `/ ${nextXp} para evoluir`;
  unitBtns.forEach((b, k) => b.classList.toggle('off', me.g < STAT[me.e][k].cost || me.q.length >= QUEUE_MAX));
  if (selSlot >= me.sl) selSlot = -1;
  const tgt = targetSlot(me);
  btnTurs.forEach((b, t) => {
    const cost = turCost(me.e, t);
    let can = tgt >= 0 && me.g >= cost;
    if (tgt >= 0 && me.tr[tgt]) { // slot ocupado: só troca por uma torre mais forte (conta o reembolso de 50%)
      const old = me.tr[tgt];
      can = pw([me.e, t]) > pw(old) && me.g + Math.floor(turCost(old[0], old[1]) * SELL) >= cost;
    }
    b.classList.toggle('off', !can);
  });
  slotBtns.forEach((b, i) => {
    const tw = me.tr[i], locked = i >= me.sl, next = i === me.sl;
    const key = `${locked ? (next ? 'n' : 'l') : tw ? tw.join('') : 'e'}|${selSlot === i}|${next && me.g < SLOT_COST[i]}`;
    if (b.dataset.k === key) return;
    b.dataset.k = key; b.innerHTML = '';
    b.className = 'sl' + (locked ? ' lock' : '') + (selSlot === i ? ' sel' : '') + (next && me.g >= SLOT_COST[i] ? ' buy' : '') + (locked && !(next && me.g >= SLOT_COST[i]) ? ' off' : '');
    b.title = locked ? (next ? `Comprar slot ${i + 1} por ${SLOT_COST[i]} de ouro` : `Slot ${i + 1}: compre os anteriores primeiro (${SLOT_COST[i]} de ouro)`)
      : tw ? `Slot ${i + 1}: ${ERAS[tw[0]].turrets[tw[1]]}\nClique para escolher este slot` : `Slot ${i + 1} vazio: escolha uma torre (5-7) para construir aqui`;
    if (locked) b.append(el('span', 'sn', String(i + 1)), el('span', 'sc', String(SLOT_COST[i])));
    else if (tw) b.append(el('span', 'sn', String(i + 1)), iconCanvas(104, 104, (c) => drawTurretIcon(c, tw[0], tw[1])));
    else b.append(el('span', 'sn', String(i + 1)), el('span', 'sc', 'vazio'));
  });
  const stw = selSlot >= 0 ? me.tr[selSlot] : null;
  btnSell.classList.toggle('off', !stw);
  btnSell.querySelector('.cs').textContent = stw ? `+${Math.floor(turCost(stw[0], stw[1]) * SELL)}` : '—';
  btnSell.querySelector('.nm').textContent = stw ? ERAS[stw[0]].turrets[stw[1]] : 'Vender (escolha um slot)';
  setBtn(btnEvo, last ? 'Era máxima' : `Evoluir: ${ERAS[me.e + 1].name}`, last ? '—' : `${nextXp} EXP`);
  const canEvo = !last && me.xp >= nextXp;
  btnEvo.classList.toggle('off', !canEvo); btnEvo.classList.toggle('ready', canEvo);
  const ready = me.sp <= 0;
  btnSp.classList.toggle('off', !ready); btnSp.classList.toggle('ready', ready);
  btnSp.querySelector('.cs').textContent = ready ? 'PRONTO' : `${Math.ceil(me.sp)}s`;
  ['u', 't', 'g'].forEach((key, i) => {
    const lvl = me.up[i], maxed = lvl >= UP_MAX, cost = maxed ? 0 : upCost(key, lvl, me.e);
    setBtn(btnUp[i], `${UP[key].name} ${lvl}/${UP_MAX}`, maxed ? 'MÁX' : cost);
    btnUp[i].classList.toggle('off', maxed || me.g < cost);
  });
  const q = me.q;
  if (q.length) {
    const [k, e, t] = q[0];
    $('qlabel').textContent = `Treinando ${ERAS[e].units[k]}…`;
    $('qfill').style.width = `${Math.min(100, (t / STAT[e][k].train) * 100)}%`;
  } else { $('qlabel').textContent = 'Fila vazia'; $('qfill').style.width = '0'; }
  slotEls.forEach((s, i) => {
    const it = q[i], key = it ? `${it[0]}${it[1]}` : '';
    if (slotKey[i] === key) return;
    slotKey[i] = key; s.innerHTML = ''; s.classList.toggle('on', !!it);
    if (it) s.append(iconCanvas(104, 104, (c) => unitIcon(c, it[1], it[0], side)));
  });
}

// música: mudo e volume (valem também no menu)
const muteBtn = $('mute'), volIn = $('vol');
function syncAudioUi() { muteBtn.classList.toggle('off', Music.muted); volIn.value = Math.round(Music.volume * 100); }
muteBtn.onclick = () => { Music.toggleMute(); syncAudioUi(); };
volIn.oninput = () => { Music.setVolume(Number(volIn.value) / 100); if (Music.muted) { Music.toggleMute(); } syncAudioUi(); };
syncAudioUi();
addEventListener('keydown', (e) => {
  if (e.key.toLowerCase() === 'm' && e.target.tagName !== 'INPUT' && !e.repeat) { Music.toggleMute(); syncAudioUi(); return; }
  if (e.key.toLowerCase() === 'd' && e.target.tagName !== 'INPUT' && !e.repeat) { bpOn = !bpOn; bp.hidden = !(botMode && bpOn && botDbg); return; }
});
window.__music = Music;

addEventListener('keydown', (e) => {
  if (!playing || e.repeat || e.target.tagName === 'INPUT') return;
  const k = e.key.toLowerCase();
  if (k >= '1' && k <= '4') cmd('t', Number(k) - 1);
  else if (k === 'q') cmd('c');
  else if (k === 'e') cmd('e');
  else if (k >= '5' && k <= '7') buildTur(Number(k) - 5);
  else if (k === 'v') sellSel();
  else if (k === 'b') slotClick(S ? S.p[side].sl : 0);          // B: comprar o próximo slot
  else if (k === ',' || k === '.') { // alternar o slot escolhido
    const me = S && S.p[side]; if (me && me.sl) { const d = k === '.' ? 1 : -1; selSlot = ((selSlot < 0 ? (d > 0 ? -1 : 0) : selSlot) + d + me.sl) % me.sl; }
  }
  else if (k === 's') cmd('s');
  else if (k === 'z') cmd('x', 0);
  else if (k === 'x') cmd('x', 1);
  else if (k === 'c') cmd('x', 2);
});

// ---------- painel do bot (fase de testes): mostra o que o bot tem, produz e gasta, como se fosse um jogador ----------
const bp = $('botpanel'), bpBody = $('bpBody'), DIFFN = ['Normal', 'Difícil', 'Super Difícil'];
$('bpHide').onclick = () => { bp.classList.toggle('min'); $('bpHide').textContent = bp.classList.contains('min') ? '+' : '–'; };
let bpLast = 0;
function renderBotPanel() {
  bp.hidden = !(botMode && bpOn && botDbg);
  if (bp.hidden || bp.classList.contains('min')) return;
  const t = performance.now(); if (t - bpLast < 250) return; bpLast = t;
  const b = S.p[1 - side], d = botDbg, E = ERAS[b.e];
  const need = b.e >= NE - 1 ? 0 : EVO_XP[b.e + 1];
  const field = S.u.filter((u) => u[1] === 1 - side).length;
  const sp = d.spent, row = (a, v) => `<div class="r"><span>${a}</span><span>${v}</span></div>`;
  $('bpTitle').textContent = `Bot · ${DIFFN[d.diff]}`;
  bpBody.innerHTML =
    `<div class="lg">${d.phase || ''}</div>` +
    row('Ouro', `<b class="g">${b.g}</b> <span class="g">(+${d.rate.toFixed(1)}/s)</span>`) +
    row('EXP', `<b class="x">${Math.floor(b.xp)}</b>${need ? ` / ${need}` : ' (máx.)'}`) +
    row('Era', `<b>${b.e + 1}/${NE}</b> ${E.name}`) +
    row('Base', `<b>${b.hp}</b> · Slots ${b.sl}/${TUR_MAX} · Melh. ${b.up.join('/')}`) +
    row('Torres', b.tr.map((x) => (x ? ERAS[x[0]].turrets[x[1]].split(' ')[0] : '—')).join(' · ')) +
    row('Fila / campo', `${b.q.length ? b.q.map((q) => ERAS[q[1]].units[q[0]].split(' ')[0]).join(', ') : 'vazia'} / ${field} unid.`) +
    `<div class="sec">Produziu: ${E.units.map((n, k) => `${n.split(' ')[0]} <b>${d.made[k]}</b>`).join(' · ')}</div>` +
    `<div>Gastou: unid. <b>${sp.u}</b> · torres <b>${sp.t}</b> · slots <b>${sp.s}</b> · melh. <b>${sp.x}</b></div>` +
    `<div class="sec">Ameaça <b>${d.threat}</b> · <span class="m-${d.mode}">${d.mode}</span></div>` +
    `<div>Plano: ${d.plan}</div>` +
    `<div class="sec">${d.log.map((l) => `<div class="lg">${l}</div>`).join('') || '<div class="lg">sem compras ainda</div>'}</div>`;
}

// ---------- eventos -> efeitos locais ----------
function toast(text, color) {
  const t = $('toast'); t.textContent = text; t.style.color = color; t.classList.add('show'); toastT = now() + 1.8;
}
function onSnap() {
  for (const ev of S.ev) {
    const t = now();
    if (ev.e === 'a') {
      if (ev.r) fx.push({ k: 'tr', x0: ev.x, y0: G - 44, x1: ev.tx, y1: G - 40, o: ev.o, ee: ev.ue, t, life: 0.2 });
      else fx.push({ k: 'sp', x: ev.tx, y: G - 40, o: ev.o, t, life: 0.18 });
      if (ev.b) fx.push({ k: 'sp', x: ev.tx, y: G - 80, o: ev.o, t, life: 0.22 });
    } else if (ev.e === 't') {
      const [tx, ty] = turretPos(ev.o, ev.i);
      flash[ev.o][ev.i] = 1;
      fx.push({ k: 'tr', x0: tx, y0: G + ty, x1: ev.tx, y1: G - 40, o: ev.o, ee: ev.ee, t, life: 0.24 });
    } else if (ev.e === 'k') {
      fx.push({ k: 'puff', x: ev.x, y: G - 24, t, life: 0.5 });
      if (ev.o === side) {
        floats.push({ x: ev.x, y: G - 90, txt: `+${ev.g}`, col: '#ffd24a', t, life: 1 });
        floats.push({ x: ev.x + 18, y: G - 114, txt: `+${ev.xp} xp`, col: '#7fd0ff', t, life: 1 });
      }
    } else if (ev.e === 'i') {
      fx.push({ k: 'meteor', x: ev.x, r: ev.r, ee: ev.ee, t, life: 0.55 });
    } else if (ev.e === 'l') {
      fx.push({ k: 'bolt', x: ev.x, t, life: 0.35 }); shake = Math.max(shake, 5);
    } else if (ev.e === 'b') {
      fx.push({ k: 'beam', o: ev.o, t, life: 0.9 }); screenFlash = 0.8; shake = 14;
    } else if (ev.e === 'v') {
      fx.push({ k: 'ring', x: BASE_X[ev.o], t, life: 1.1, o: ev.o });
      if (ev.o === side) toast(`NOVA ERA: ${ERAS[ev.ee].name.toUpperCase()}`, '#ffd27a');
      else toast('O oponente evoluiu!', '#ff9d85');
    } else if (ev.e === 's') {
      if (ev.o !== side) toast('Especial inimigo!', '#ff9d85');
    } else if (ev.e === 'w') {
      fx.push({ k: 'ring', x: BASE_X[ev.o], t, life: 0.5, o: ev.o });
      if (ev.o === side) toast(ERAS[ev.ee].turrets[ev.tt], '#ffd27a');
    } else if (ev.e === 'y') {
      fx.push({ k: 'ring', x: BASE_X[ev.o], t, life: 0.5, o: ev.o });
      if (ev.o === side) toast(`Slot ${ev.i + 1} comprado`, '#7ef0a8');
    } else if (ev.e === 'z') {
      fx.push({ k: 'ring', x: BASE_X[ev.o], t, life: 0.4, o: ev.o });
      if (ev.o === side) toast(`Torre vendida +${ev.g}`, '#ffd24a');
    } else if (ev.e === 'x') {
      fx.push({ k: 'ring', x: BASE_X[ev.o], t, life: 0.7, o: ev.o });
      if (ev.o === side) toast(`${UP[ev.type].name} nível ${ev.lvl}`, '#7ef0a8');
    }
  }
  if (S.over >= 0 && lastOver < 0) {
    lastOver = S.over;
    const won = S.over === side;
    Music.end(won);
    setTimeout(() => endGame(won ? 'VITÓRIA!' : 'DERROTA', won ? 'Você destruiu a base inimiga.' : 'Sua base foi destruída.'), 1400);
  }
  if (playing) {
    updateHud();
    // música: tema da sua era; intensidade sobe com o número de unidades em campo e com a base em perigo
    const me = S.p[side], foe = S.p[1 - side];
    const danger = 1 - Math.min(me.hp / BASE_HP[me.e], foe.hp / BASE_HP[foe.e]);
    Music.setEra(me.e);
    Music.setIntensity(0.2 + Math.min(S.u.length, 14) / 14 * 0.5 + danger * 0.3);
    renderBotPanel();
  }
}

// ---------- desenho ----------
function frame() {
  requestAnimationFrame(frame);
  const t = now();
  if (toastT && t > toastT) { $('toast').classList.remove('show'); toastT = 0; }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, SW, SH);
  const eAvg = S ? (S.p[0].e + S.p[1].e) / 2 : 0;
  ctx.save();
  if (shake > 0.2) { ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake); shake *= 0.9; }
  ctx.scale(SCALE, SCALE);
  drawBackground(ctx, t, eAvg, W, SH / SCALE, G);

  for (let o = 0; o < 2; o++) {
    const p = S ? S.p[o] : { e: 0, hp: BASE_HP[0], tr: [] };
    for (let i = 0; i < 4; i++) flash[o][i] = Math.max(0, flash[o][i] - 0.08);
    drawBase(ctx, o, p.e, t, p.hp / BASE_HP[p.e], p.tr, flash[o], G, p.sl || 0, o === side ? (selSlot >= 0 ? selSlot : (S ? targetSlot(p) : -1)) : -1);
    const bx = BASE_X[o], by = G - 345, bw = 170, f = Math.max(0, p.hp / BASE_HP[p.e]);
    ctx.fillStyle = 'rgba(8,14,24,.78)'; ctx.fillRect(bx - bw / 2 - 3, by - 3, bw + 6, 22);
    ctx.fillStyle = f > 0.5 ? '#6be37d' : f > 0.25 ? '#f2d04a' : '#ef5350'; ctx.fillRect(bx - bw / 2, by, bw * f, 16);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 14px "Trebuchet MS"'; ctx.textAlign = 'center';
    ctx.fillText(`${p.hp}`, bx, by + 13);
    ctx.fillStyle = SIDE[o]; ctx.fillText(o === side ? 'VOCÊ' : 'OPONENTE', bx, by - 10);
  }

  if (S) {
    const us = S.u.slice().sort((a, b) => (a[0] % 3) - (b[0] % 3));
    for (const [id, o, k, e, x, hp, a, mhp] of us) {
      drawUnit(ctx, x, G + 4 + (id % 3) * 3, o, k, e, x * 0.11 + id, a, 1.3, hp / mhp);
    }
  }
  drawFx(t);
  ctx.restore();
  if (screenFlash > 0.02) { ctx.fillStyle = `rgba(220,255,250,${screenFlash})`; ctx.fillRect(0, 0, SW, SH); screenFlash *= 0.9; }
}

function drawFx(t) {
  ctx.lineCap = 'round';
  for (let i = fx.length - 1; i >= 0; i--) {
    const f = fx[i], p = (t - f.t) / f.life;
    if (p >= 1) { fx.splice(i, 1); continue; }
    if (f.k === 'tr') {
      const x = f.x0 + (f.x1 - f.x0) * p, y = f.y0 + (f.y1 - f.y0) * p, col = SHOT[f.ee] || '#fff';
      ctx.strokeStyle = col; ctx.fillStyle = col; ctx.globalAlpha = 1 - p * 0.4;
      if (f.ee >= 4) { ctx.lineWidth = f.ee === 6 ? 4 : 3; ctx.beginPath(); ctx.moveTo(x - (f.x1 > f.x0 ? 22 : -22), y); ctx.lineTo(x, y); ctx.stroke(); }
      else if (f.ee === 1) { ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(x - (f.x1 > f.x0 ? 16 : -16), y); ctx.lineTo(x, y); ctx.stroke(); }
      else if (f.ee === 2 || f.ee === 3) { ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - (f.x1 > f.x0 ? 14 : -14), y); ctx.lineTo(x, y); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fill(); }
      else { ctx.beginPath(); ctx.arc(x, y - Math.sin(p * Math.PI) * 18, 4, 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1;
    } else if (f.k === 'sp') {
      ctx.strokeStyle = '#fff3b0'; ctx.lineWidth = 2; ctx.globalAlpha = 1 - p;
      for (let a = 0; a < 6; a++) { const an = a * 1.05 + 0.3, r1 = 4 + p * 6, r2 = 9 + p * 14; ctx.beginPath(); ctx.moveTo(f.x + Math.cos(an) * r1, f.y + Math.sin(an) * r1); ctx.lineTo(f.x + Math.cos(an) * r2, f.y + Math.sin(an) * r2); ctx.stroke(); }
      ctx.globalAlpha = 1;
    } else if (f.k === 'puff') {
      ctx.fillStyle = `rgba(230,230,230,${0.6 * (1 - p)})`;
      for (let a = 0; a < 4; a++) { ctx.beginPath(); ctx.arc(f.x + (a - 1.5) * 10, f.y - p * 26 - a * 2, 7 + p * 10, 0, 7); ctx.fill(); }
    } else if (f.k === 'meteor') {
      const col = BOOM[f.ee] || '#ffb347';
      if (p < 0.25) { const q = p / 0.25; ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(f.x - 120 + q * 120 - 40, -40 + q * (G - 30)); ctx.lineTo(f.x - 120 + q * 120, -40 + q * (G - 30) + 60); ctx.stroke(); }
      else { const q = (p - 0.25) / 0.75; ctx.strokeStyle = col; ctx.lineWidth = 6 * (1 - q); ctx.globalAlpha = 1 - q; ctx.beginPath(); ctx.ellipse(f.x, G - 10, f.r * q * 1.1, f.r * q * 0.4, 0, 0, 7); ctx.stroke(); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(f.x, G - 20, f.r * 0.5 * (1 - q), 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    } else if (f.k === 'bolt') {
      ctx.strokeStyle = '#ffe9a0'; ctx.lineWidth = 5 * (1 - p); ctx.globalAlpha = 1 - p * 0.5; ctx.beginPath();
      let y = 120, x = f.x; ctx.moveTo(x, y);
      while (y < G - 20) { y += 50; x = f.x + ((y * 13) % 40) - 20; ctx.lineTo(x, y); }
      ctx.lineTo(f.x, G - 20); ctx.stroke(); ctx.globalAlpha = 1;
    } else if (f.k === 'beam') {
      const x0 = BASE_X[f.o], x1 = BASE_X[1 - f.o], q = Math.min(1, p * 4), w = 40 * (1 - p) + 6;
      ctx.globalAlpha = 1 - p; ctx.fillStyle = 'rgba(88,255,209,.35)';
      const xe = x0 + (x1 - x0) * q;
      ctx.fillRect(Math.min(x0, xe), G - 70 - w, Math.abs(xe - x0), w * 2);
      ctx.fillStyle = '#eafff8'; ctx.fillRect(Math.min(x0, xe), G - 70 - w / 4, Math.abs(xe - x0), w / 2); ctx.globalAlpha = 1;
    } else if (f.k === 'ring') {
      ctx.strokeStyle = SIDE[f.o]; ctx.lineWidth = 8 * (1 - p); ctx.globalAlpha = 1 - p;
      ctx.beginPath(); ctx.arc(f.x, G - 100, 40 + p * 260, 0, 7); ctx.stroke(); ctx.globalAlpha = 1;
    }
  }
  for (let i = floats.length - 1; i >= 0; i--) {
    const f = floats[i], p = (t - f.t) / f.life;
    if (p >= 1) { floats.splice(i, 1); continue; }
    ctx.globalAlpha = 1 - p; ctx.fillStyle = f.col; ctx.font = 'bold 20px "Trebuchet MS"'; ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 3; ctx.strokeText(f.txt, f.x, f.y - p * 40); ctx.fillText(f.txt, f.x, f.y - p * 40);
    ctx.globalAlpha = 1;
  }
}
requestAnimationFrame(frame);

// hooks de teste (somente leitura)
window.__es = { get state() { return S; }, get side() { return side; } };
