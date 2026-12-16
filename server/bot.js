// Bot simples para testar sozinho. Usa a mesma interface de comandos dos jogadores.
import { STAT, EVO_XP, TUR_COST, TUR_MAX, C, NE, UP_MAX, upCost } from '../shared/data.js';

export function makeBot(o, rnd = Math.random, level = 1) {
  let next = 0;
  return function think(s) {
    if (s.tm < next) return [];
    next = s.tm + Math.round((14 + rnd() * 16) / level);
    const me = s.p[o];
    const out = [];
    if (me.e < NE - 1 && me.xp >= EVO_XP[me.e + 1]) out.push({ a: 'e' });
    if (me.tur < Math.min(TUR_MAX, 1 + Math.floor(me.e / 2)) && me.g >= TUR_COST[me.tur] * C[me.e] * 1.5) out.push({ a: 'u' });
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
