// Epoch Siege - simulação determinística (autoritativa no servidor).
// Estado puro (JSON), passo fixo de 1/30 s. Comandos entram por step().

import {
  DT, BASE_X, BASE_R, QUEUE_MAX, NE, M, C, EVO_XP, BASE_HP, START_GOLD, INCOME,
  GOLD_MULT, XP_K, TUR_MAX, TUR_TIER, turCost, turPower, TUR_REFUND, SLOT_COST, botXpRate, TUR_RANGE, TUR_CD, TUR_DMG, SP_START, SP_CD,
  SPECIALS, STAT, DEF_CAP, UP, UP_MAX, upCost, ceilSafe,
} from './data.js';

// PRNG determinístico (mulberry32) guardado no estado
export function rand(s) {
  s.seed = (s.seed + 0x6D2B79F5) | 0;
  let t = s.seed;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function newPlayer() {
  return { g: START_GOLD, gf: 0, xp: 0, e: 0, hp: BASE_HP[0], q: [], sl: 0, tr: [null, null, null, null], tcd: [0, 0, 0, 0], dm: 1, xm: 1, xe: 0, ig: 1, kg: 1, late: null, sp: SP_START, up: { u: 0, t: 0, g: 0 } };
}

export function newState(seed = 1) {
  return { tm: 0, seed: seed | 0, nid: 1, over: -1, u: [], fx: [], p: [newPlayer(), newPlayer()], ev: [] };
}

const dirOf = (o) => (o === 0 ? 1 : -1);
const gapOf = (a, b) => (STAT[a.e][a.k].w + STAT[b.e][b.k].w) * 0.55 + 6;

// Defesa efetiva de uma unidade (fração de dano reduzida)
function defOf(s, v) {
  return Math.min(DEF_CAP, STAT[v.e][v.k].def + UP.u.def * s.p[v.o].up.u);
}

// Aplica dano. ap = fração da defesa ignorada. Retorna nada; mortes pagam recompensa ao atacante.
function hurt(s, v, amt, byO, ap = 0) {
  if (v.hp <= 0) return;
  v.hp -= Math.max(1, Math.round(amt * (1 - defOf(s, v) * (1 - ap))));
  if (v.hp <= 0) {
    const st = STAT[v.e][v.k];
    // Ouro = valor da unidade + 30% (e bônus do upgrade de economia), SEMPRE inteiro, arredondado pra cima
    const g = ceilSafe(st.cost * GOLD_MULT * s.p[byO].kg * (1 + UP.g.kill * s.p[byO].up.g));
    const xp = ceilSafe(st.cost * XP_K * s.p[byO].xm);
    s.p[byO].g += g;
    s.p[byO].xp += xp;
    s.ev.push({ e: 'k', x: v.x, o: byO, g, xp, k: v.k, ue: v.e });
  }
}

function applyCmd(s, o, c) {
  const p = s.p[o];
  switch (c && c.a) {
    case 't': { // treinar unidade
      const k = c.k | 0;
      if (k < 0 || k > 3 || p.q.length >= QUEUE_MAX) return;
      const st = STAT[p.e][k];
      if (p.g < st.cost) return;
      p.g -= st.cost;
      p.q.push({ k, e: p.e, t: 0 });
      return;
    }
    case 'c': { // cancelar último da fila (reembolso total)
      const it = p.q.pop();
      if (it) p.g += STAT[it.e][it.k].cost;
      return;
    }
    case 'e': { // evoluir de era
      if (p.e >= NE - 1 || p.xp < EVO_XP[p.e + 1]) return;
      p.xp -= EVO_XP[p.e + 1];
      p.e += 1;
      p.hp += BASE_HP[p.e] - BASE_HP[p.e - 1];
      s.ev.push({ e: 'v', o, ee: p.e });
      return;
    }
    case 'y': { // comprar o PRÓXIMO slot de torre (ordem fixa, custo próprio)
      if (p.sl >= TUR_MAX) return;
      const cost = SLOT_COST[p.sl];
      if (p.g < cost) return;
      p.g -= cost;
      s.ev.push({ e: 'y', o, i: p.sl });
      p.sl += 1;
      return;
    }
    case 'u': { // construir torre da ERA ATUAL num slot já comprado: k = 0 fraca, 1 média, 2 forte; i = slot
      const t = c.k | 0, slot = c.i | 0;
      if (t < 0 || t > 2 || slot < 0 || slot >= p.sl) return;
      const cost = turCost(p.e, t);
      const nova = { e: p.e, t };
      const velha = p.tr[slot];
      let refund = 0;
      if (velha) { // slot ocupado: troca, só se a nova for mais forte (senão venda antes); devolve 50% da antiga
        if (turPower(nova) <= turPower(velha)) return;
        refund = Math.floor(turCost(velha.e, velha.t) * TUR_REFUND);
      }
      if (p.g + refund < cost) return;
      p.g += refund - cost;
      p.tr[slot] = nova;
      p.tcd[slot] = 0;
      s.ev.push({ e: 'w', o, i: slot, ee: nova.e, tt: t });
      return;
    }
    case 'v': { // vender a torre de um slot por 50% do que custou (o slot continua seu, vazio)
      const slot = c.i | 0, velha = p.tr[slot];
      if (slot < 0 || slot >= p.sl || !velha) return;
      const refund = Math.floor(turCost(velha.e, velha.t) * TUR_REFUND);
      p.g += refund;
      p.tr[slot] = null;
      s.ev.push({ e: 'z', o, i: slot, g: refund });
      return;
    }
    case 'x': { // upgrade: k 0 = unidades, 1 = torretas, 2 = economia
      const type = ['u', 't', 'g'][c.k | 0];
      if (!type) return;
      const lvl = p.up[type];
      if (lvl >= UP_MAX) return;
      const cost = upCost(type, lvl, p.e);
      if (p.g < cost) return;
      p.g -= cost;
      p.up[type] = lvl + 1;
      if (type === 'u') { // unidades já em campo também ganham a vida extra
        for (const v of s.u) if (v.o === o) { const add = Math.round(STAT[v.e][v.k].hp * UP.u.hp); v.hp += add; v.mhp += add; }
      }
      s.ev.push({ e: 'x', o, type, lvl: lvl + 1 });
      return;
    }
    case 's': { // especial
      if (p.sp > 0) return;
      p.sp = SP_CD;
      castSpecial(s, o);
      return;
    }
  }
}

function castSpecial(s, o) {
  const p = s.p[o];
  const sp = SPECIALS[p.e];
  s.ev.push({ e: 's', o, ee: p.e });
  if (sp.kind === 'rain') {
    s.fx.push({ k: 'rain', o, ee: p.e, left: sp.n, next: 0, dmg: sp.dmg * M[p.e], rad: sp.rad, interval: sp.interval });
  } else if (sp.kind === 'strike') {
    const d = dirOf(o);
    const foes = s.u.filter((v) => v.o !== o && v.hp > 0)
      .sort((a, b) => (a.x - BASE_X[o]) * d - (b.x - BASE_X[o]) * d)
      .slice(0, sp.n);
    for (const v of foes) {
      s.ev.push({ e: 'l', x: v.x, o });
      hurt(s, v, sp.dmg * M[p.e], o, 0.5);
    }
  } else if (sp.kind === 'beam') {
    s.ev.push({ e: 'b', o });
    for (const v of s.u) if (v.o !== o && v.hp > 0) hurt(s, v, sp.dmg * M[p.e], o, 0.5);
    s.p[1 - o].hp -= sp.base;
  }
}

function runFx(s) {
  for (const f of s.fx) {
    if (f.k !== 'rain') continue;
    f.next -= DT;
    while (f.next <= 0 && f.left > 0) {
      f.next += f.interval;
      f.left -= 1;
      const o = f.o, d = dirOf(o);
      const foes = s.u.filter((v) => v.o !== o && v.hp > 0);
      let x;
      if (foes.length && rand(s) < 0.7) x = foes[Math.floor(rand(s) * foes.length)].x + (rand(s) - 0.5) * 60;
      else x = BASE_X[o] + d * (0.35 + rand(s) * 0.6) * Math.abs(BASE_X[1 - o] - BASE_X[o]);
      s.ev.push({ e: 'i', x, o, r: f.rad, ee: f.ee });
      for (const v of foes) if (Math.abs(v.x - x) <= f.rad) hurt(s, v, f.dmg, o, 0.5);
    }
  }
  s.fx = s.fx.filter((f) => f.left > 0);
}

// Ataque de uma unidade a outra unidade (com dano em área, se a unidade tiver)
function strike(s, u, st, tgt) {
  const dmg = st.dmg * (1 + UP.u.dmg * s.p[u.o].up.u) * s.p[u.o].dm;
  hurt(s, tgt, dmg, u.o, st.ap);
  if (st.splash) {
    for (const v of s.u) {
      if (v !== tgt && v.o !== u.o && v.hp > 0 && Math.abs(v.x - tgt.x) <= st.splash) hurt(s, v, dmg * 0.6, u.o, st.ap);
    }
  }
}

export function step(s, cmds = []) {
  s.ev = [];
  if (s.over >= 0) return;
  for (const [o, c] of cmds) applyCmd(s, o, c);
  s.tm += 1;
  // Bônus de economia do bot (p.late): só passam a valer depois que QUALQUER um dos dois evolui pela primeira vez.
  // Até lá o bot joga com os mesmos recursos e a mesma renda do jogador.
  if (s.p[0].e > 0 || s.p[1].e > 0) for (const p of s.p) if (p.late) { Object.assign(p, p.late); p.late = null; }

  for (let o = 0; o < 2; o++) {
    const p = s.p[o];
    // renda passiva acumulada em fração; o ouro em si é sempre inteiro
    p.gf += INCOME * C[p.e] * p.ig * (1 + UP.g.income * p.up.g) * DT;
    const whole = Math.floor(p.gf);
    if (whole > 0) { p.g += whole; p.gf -= whole; }
    p.sp = Math.max(0, p.sp - DT);
    if (p.xe > 0) p.xp += botXpRate(p.e, p.xe) * DT;   // EXP passivo do bot (segue o cronograma de evolução)
    const it = p.q[0];
    if (it) {
      it.t += DT;
      const st = STAT[it.e][it.k];
      if (it.t >= st.train) {
        const hp = Math.round(st.hp * (1 + UP.u.hp * p.up.u));
        s.u.push({ id: s.nid++, o, k: it.k, e: it.e, x: BASE_X[o] + dirOf(o) * 40, hp, mhp: hp, cd: 0, a: 0 });
        p.q.shift();
      }
    }
  }

  runFx(s);

  // unidades
  for (const u of s.u) {
    if (u.hp <= 0) continue;
    const st = STAT[u.e][u.k];
    const d = dirOf(u.o);
    u.cd = Math.max(0, u.cd - DT);
    u.a = Math.max(0, u.a - DT);

    let tgt = null, td = 1e9, blocked = false;
    for (const v of s.u) {
      if (v === u || v.hp <= 0) continue;
      const dist = (v.x - u.x) * d;
      if (v.o !== u.o) {
        if (dist >= -8 && dist < td) { td = dist; tgt = v; }
      } else if ((dist > 0 || (dist === 0 && v.id < u.id)) && dist < gapOf(u, v)) {
        blocked = true;
      }
    }

    if (tgt && td <= st.range) {
      if (u.cd <= 0) {
        u.cd = st.cd; u.a = 0.3;
        strike(s, u, st, tgt);
        s.ev.push({ e: 'a', o: u.o, k: u.k, ue: u.e, x: u.x, tx: tgt.x, r: st.ranged ? 1 : 0 });
      }
      continue;
    }
    // Prioridade de alvo: a base só pode ser atacada quando NÃO há guerreiro inimigo à frente.
    // Se existe um inimigo fora do alcance, a unidade avança até ele em vez de bater na base.
    if (!tgt) {
      const bx = BASE_X[1 - u.o];
      const bd = (bx - u.x) * d;
      if (bd <= st.range + BASE_R) {
        if (u.cd <= 0) {
          u.cd = st.cd; u.a = 0.3;
          s.p[1 - u.o].hp -= Math.round(st.dmg * (1 + UP.u.dmg * s.p[u.o].up.u) * s.p[u.o].dm);
          s.ev.push({ e: 'a', o: u.o, k: u.k, ue: u.e, x: u.x, tx: bx, b: 1, r: st.ranged ? 1 : 0 });
        }
        continue;
      }
    }
    if (!blocked) u.x += d * st.speed * DT;
  }

  // torres: cada uma usa a era e o tipo em que foi comprada
  for (let o = 0; o < 2; o++) {
    const p = s.p[o], d = dirOf(o);
    for (let i = 0; i < p.tr.length; i++) {
      const tw = p.tr[i];
      if (!tw) continue;
      const tier = TUR_TIER[tw.t];
      const range = TUR_RANGE * tier.range * (1 + UP.t.range * p.up.t);
      const dmg = TUR_DMG * M[tw.e] * tier.dmg * (1 + UP.t.dmg * p.up.t);
      p.tcd[i] = Math.max(0, p.tcd[i] - DT);
      if (p.tcd[i] > 0) continue;
      let best = null, bd = range;
      for (const v of s.u) {
        if (v.o === o || v.hp <= 0) continue;
        const dist = (v.x - BASE_X[o]) * d;
        if (dist >= 0 && dist <= bd) { bd = dist; best = v; }
      }
      if (best) {
        p.tcd[i] = TUR_CD * tier.cd;
        hurt(s, best, dmg, o);
        s.ev.push({ e: 't', o, i, ee: tw.e, tt: tw.t, x: BASE_X[o], tx: best.x });
      }
    }
  }

  s.u = s.u.filter((u) => u.hp > 0);

  const h0 = s.p[0].hp, h1 = s.p[1].hp;
  if (h0 <= 0 || h1 <= 0) s.over = h0 <= 0 && h1 <= 0 ? (h0 >= h1 ? 0 : 1) : (h0 <= 0 ? 1 : 0);
}

// Snapshot compacto enviado aos clientes
export function snapshot(s) {
  return {
    tm: s.tm,
    over: s.over,
    p: s.p.map((p) => ({
      g: p.g, xp: p.xp, e: p.e, hp: Math.max(0, Math.round(p.hp)), sl: p.sl, tr: p.tr.map((x) => (x ? [x.e, x.t] : null)),
      sp: Math.round(p.sp * 10) / 10,
      up: [p.up.u, p.up.t, p.up.g],
      q: p.q.map((q) => [q.k, q.e, Math.round(q.t * 100) / 100]),
    })),
    u: s.u.map((u) => [u.id, u.o, u.k, u.e, Math.round(u.x * 10) / 10, Math.ceil(u.hp), Math.round(u.a * 100) / 100, u.mhp]),
    ev: s.ev,
  };
}
