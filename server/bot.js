// Bot. Usa a mesma interface de comandos dos jogadores.
//
// Como ele decide (v3):
//  - AMEAÇA: compara o poder do exército que o jogador tem perto da base do bot com o poder do próprio exército. Isso dá um número T
//    (0 = tranquilo, 1 = equilibrado, 2+ = em perigo) que muda tudo abaixo.
//  - COMPOSIÇÃO: em vez de sortear, mira numa mistura das 4 unidades (infantaria, atirador, pesado, montaria). Quanto maior a ameaça,
//    mais peso nas unidades fortes (pesado e montaria). Treina sempre a que mais falta na mistura.
//  - POUPAR: se a unidade escolhida custa mais do que ele tem, espera juntar (por pouco tempo) em vez de gastar tudo na mais barata.
//    Com ameaça alta a paciência é curta e com a fila vazia ele compra o que der para segurar a linha.
//  - DEFESA: com inimigos perto da base e ameaça alta, constrói torre/slot antes do cronograma e usa o especial.
//  - Evolução e slots seguem o cronograma de data.js (BOT_EVO_AT/BOT_SLOT_AT).
// "skill" (0.55 / 0.8 / 1) faz o Normal errar mais (escolhas com ruído, mais lento) e o Super Difícil ser preciso.
import {
  TICK, BASE_X, BOT_DIFF, BOT_EVO_AT, BOT_SLOT_AT, STAT, ERAS, EVO_XP, TUR_MAX, SLOT_COST, turCost, NE, UP_MAX, upCost, INCOME, C, UP, QUEUE_MAX,
} from '../shared/data.js';

const SKILL = [0.55, 0.8, 1];
// poder de uma unidade: vida x dano por segundo, com bônus para alcance e dano em área
const power = (e, k, hp) => { const st = STAT[e][k]; return hp * (st.dmg / st.cd) * (st.ranged ? 1.15 : 1) * (st.splash ? 1.25 : 1) * (1 + st.def); };
const mmss = (tm) => { const s = Math.floor(tm / TICK); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };

export function makeBot(o, rnd = Math.random, level = 1, diff = 0) {
  const evo = BOT_DIFF[diff].evo, skill = SKILL[diff];
  let next = 0;
  const dbg = { diff, threat: 0, mode: 'calmo', plan: '—', made: [0, 0, 0, 0], spent: { u: 0, t: 0, s: 0, x: 0 }, rate: 0, log: [] };
  const note = (s, txt) => { dbg.log.unshift(`${mmss(s.tm)} ${txt}`); if (dbg.log.length > 7) dbg.log.pop(); };

  function think(s) {
    if (s.tm < next) return [];
    next = s.tm + Math.round((13 + rnd() * 14) / (level * (0.75 + 0.25 * skill)));
    const me = s.p[o], bx = BASE_X[o];
    const out = [];
    let gold = me.g;
    const rate = INCOME * C[me.e] * me.ig * (1 + UP.g.income * me.up.g);   // ouro/s passivo estimado
    dbg.rate = rate;
    dbg.phase = me.late ? 'inicial: mesma economia do jogador' : 'bônus de economia ativo';

    // ---------- ameaça ----------
    let foePow = 0, myPow = 0, near = 1e9, nearN = 0;
    const have = [0, 0, 0, 0];
    for (const u of s.u) {
      if (u.hp <= 0) continue;
      if (u.o === o) { myPow += power(u.e, u.k, u.hp); have[u.k]++; continue; }
      const d = Math.abs(u.x - bx);
      near = Math.min(near, d);
      if (d < 700) nearN++;
      foePow += power(u.e, u.k, u.hp) * (d < 500 ? 1.5 : d < 900 ? 1.1 : 0.6);   // quem está perto da base pesa mais
    }
    for (const q of me.q) { myPow += power(q.e, q.k, STAT[q.e][q.k].hp) * 0.7; have[q.k]++; }
    const ref = power(me.e, 0, STAT[me.e][0].hp) * 2;                               // "defesa mínima" para não dividir por zero
    const T = Math.min(3, foePow / (myPow + ref));
    const emergency = near < 650 && T > 0.9;
    dbg.threat = Math.round(T * 100) / 100;
    dbg.mode = emergency ? 'EMERGÊNCIA' : T > 0.9 ? 'alerta' : 'calmo';

    // ---------- 1) evolução no horário do cronograma ----------
    if (me.e < NE - 1 && me.xp >= EVO_XP[me.e + 1] && s.tm >= (BOT_EVO_AT[me.e + 1] * TICK) / evo) { out.push({ a: 'e' }); note(s, `evolui para ${ERAS[me.e + 1].name}`); }

    // ---------- 2) slots e torres: no cronograma, ou antes se está sendo pressionado ----------
    const due = BOT_SLOT_AT.filter((t) => s.tm >= (t * TICK) / evo).length + (T > 1.1 && near < 900 ? 1 : 0);
    let reserve = 0;
    if (me.sl < Math.min(TUR_MAX, due)) {
      const c = SLOT_COST[me.sl];
      if (gold >= c) { out.push({ a: 'y' }); gold -= c; dbg.spent.s += c; note(s, `compra slot ${me.sl + 1} (${c})`); } else reserve = c;
    } else {
      const empty = me.tr.findIndex((x, i) => i < me.sl && !x);
      if (empty >= 0) {
        let t = 2; while (t > 0 && gold < turCost(me.e, t) * (emergency ? 1 : 1.2)) t--;
        const c = turCost(me.e, t);
        if (gold >= c) { out.push({ a: 'u', k: t, i: empty }); gold -= c; dbg.spent.t += c; note(s, `torre ${ERAS[me.e].turrets[t]} (${c})`); } else reserve = c;
      }
    }

    // ---------- 3) especial ----------
    if (me.sp <= 0 && (nearN >= 3 || T > 1.5)) { out.push({ a: 's' }); note(s, 'usa o especial'); }

    // ---------- 4) unidades: composição por ameaça, com poupança ----------
    const maxQ = Math.min(QUEUE_MAX, T > 1.2 ? 4 : T > 0.5 ? 3 : 2);
    const w = [Math.max(0.25, 1.1 - 0.45 * T), 1.0, 1.0 + 0.6 * T, 0.6 + 0.5 * T];
    const sumW = w[0] + w[1] + w[2] + w[3], total = have[0] + have[1] + have[2] + have[3] + 1;
    const order = [0, 1, 2, 3].sort((a, b) => (w[b] / sumW - have[b] / total) - (w[a] / sumW - have[a] / total));
    if (rnd() < (1 - skill) * 0.5) [order[0], order[1]] = [order[1], order[0]];     // Normal/Difícil às vezes escolhem mal
    const cost = (k) => STAT[me.e][k].cost;
    const patience = Math.max(1.5, (30 - 20 * Math.min(T, 1.4)) * skill + 1);        // segundos que aceita esperar para pagar a unidade ideal (calmo: junta ouro; pressionado: compra já)
    const saving = reserve > 0 && reserve - gold < rate * 10;
    dbg.plan = '—';
    for (let n = 0; n < 2 && me.q.length + n < maxQ; n++) {
      const want = order[0];
      let pick = -1;
      if (gold >= cost(want)) pick = want;
      else {
        const eta = (cost(want) - gold) / Math.max(rate, 0.1);
        const idle = me.q.length + n === 0;
        if (eta <= patience && !(idle && T > 0.8 && eta > 2)) { dbg.plan = `guardando para ${ERAS[me.e].units[want]} (falta ${cost(want) - gold}, ~${Math.ceil(eta)}s)`; break; }
        pick = order.find((k) => gold >= cost(k));                                  // não dá para esperar: o melhor que ele pode pagar agora
        if (pick === undefined) { pick = -1; break; }
      }
      if (saving && gold - cost(pick) < reserve && !emergency) { dbg.plan = `guardando para torre/slot (${reserve})`; break; }
      out.push({ a: 't', k: pick }); gold -= cost(pick); have[pick]++; dbg.made[pick]++; dbg.spent.u += cost(pick);
      note(s, `${ERAS[me.e].units[pick]} (${cost(pick)})`);
      order.sort((a, b) => (w[b] / sumW - have[b] / (total + n + 1)) - (w[a] / sumW - have[a] / (total + n + 1)));
    }

    // ---------- 5) upgrades com a sobra, só quando não há perigo e nada para poupar ----------
    const type = Math.floor(rnd() * 3), key = ['u', 't', 'g'][type], uc = upCost(key, me.up[key], me.e);
    if (!reserve && T < 0.9 && me.up[key] < UP_MAX && gold >= uc + cost(order[0]) * 1.5) { out.push({ a: 'x', k: type }); gold -= uc; dbg.spent.x += uc; note(s, `melhoria ${UP[key].name} (${uc})`); }

    return out.map((c) => [o, c]);
  }
  think.dbg = dbg;
  return think;
}
