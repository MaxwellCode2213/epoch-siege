// Bot simples para testar sozinho. Usa a mesma interface de comandos dos jogadores.
import { TICK, BOT_DIFF, BOT_EVO_AT, STAT, EVO_XP, TUR_MAX, SLOT_COST, turCost, NE, UP_MAX, upCost } from '../shared/data.js';

export function makeBot(o, rnd = Math.random, level = 1, diff = 0) {
  const evo = BOT_DIFF[diff].evo;
  let next = 0;
  return function think(s) {
    if (s.tm < next) return [];
    next = s.tm + Math.round((14 + rnd() * 16) / level);
    const me = s.p[o];
    const out = [];
    if (me.e < NE - 1 && me.xp >= EVO_XP[me.e + 1] && s.tm >= (BOT_EVO_AT[me.e + 1] * TICK) / evo) out.push({ a: 'e' });
    // torres: compra slots conforme avança de era e constrói o MELHOR tipo que o ouro permite com folga
    const want = Math.min(TUR_MAX, 1 + Math.floor(me.e / 2));
    if (me.sl < want) {
      if (me.g >= SLOT_COST[me.sl] * 1.4) out.push({ a: 'y' });
    } else {
      const empty = me.tr.findIndex((x, i) => i < me.sl && !x);
      if (empty >= 0) for (let t = 2; t >= 0; t--) if (me.g >= turCost(me.e, t) * 1.5) { out.push({ a: 'u', k: t, i: empty }); break; }
    }
    // upgrades quando sobra ouro
    const type = Math.floor(rnd() * 3), key = ['u', 't', 'g'][type];
    if (me.up[key] < UP_MAX && me.g >= upCost(key, me.up[key], me.e) * 2.2) out.push({ a: 'x', k: type });
    const foes = s.u.reduce((n, u) => n + (u.o !== o ? 1 : 0), 0);
    if (me.sp <= 0 && foes >= 3) out.push({ a: 's' });
    if (me.q.length < 2) {
      const r = rnd();
      const k = r < 0.35 ? 0 : r < 0.65 ? 1 : r < 0.85 ? 2 : 3;
      if (me.g >= STAT[me.e][k].cost) out.push({ a: 't', k });
    }
    return out.map((c) => [o, c]);
  };
}
