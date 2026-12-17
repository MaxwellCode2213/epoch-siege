// Bot. Usa a mesma interface de comandos dos jogadores.
// Economia "viva mas previsível": evolução e slots de torre seguem um CRONOGRAMA (como o inimigo do Age of War), o ouro vem sobretudo
// da renda passiva (ver BOT_ECON em data.js) e as unidades são compradas com o que sobra, então o ritmo dele quase não depende do que o
// jogador faz. O bot só reage na escolha do que treinar e no uso do especial.
import {
  TICK, BOT_DIFF, BOT_EVO_AT, BOT_SLOT_AT, BOT_ECON, STAT, EVO_XP, TUR_MAX, SLOT_COST, turCost, NE, UP_MAX, upCost, INCOME, C, UP,
} from '../shared/data.js';

export function makeBot(o, rnd = Math.random, level = 1, diff = 0) {
  const evo = BOT_DIFF[diff].evo;
  let next = 0;
  return function think(s) {
    if (s.tm < next) return [];
    next = s.tm + Math.round((14 + rnd() * 16) / level);
    const me = s.p[o];
    const out = [];
    const rate = INCOME * C[me.e] * me.ig * (1 + UP.g.income * me.up.g);   // ouro/s passivo estimado
    let gold = me.g, reserve = 0;
    const buy = (cmd, cost) => { out.push(cmd); gold -= cost; };

    // 1) evolução no horário do cronograma (a EXP passiva do bot chega a tempo; abates só adiantam um pouco)
    if (me.e < NE - 1 && me.xp >= EVO_XP[me.e + 1] && s.tm >= (BOT_EVO_AT[me.e + 1] * TICK) / evo) out.push({ a: 'e' });

    // 2) slots de torre no horário do cronograma; depois, uma torre (a melhor que o ouro permite) em cada slot vazio
    const due = BOT_SLOT_AT.filter((t) => s.tm >= (t * TICK) / evo).length;
    if (me.sl < Math.min(TUR_MAX, due)) {
      const c = SLOT_COST[me.sl];
      if (gold >= c) buy({ a: 'y' }, c); else reserve = c;
    } else {
      const empty = me.tr.findIndex((x, i) => i < me.sl && !x);
      if (empty >= 0) {
        let t = 2; while (t > 0 && gold < turCost(me.e, t) * 1.2) t--;
        const c = turCost(me.e, t);
        if (gold >= c) buy({ a: 'u', k: t, i: empty }, c); else reserve = c;
      }
    }
    // 3) upgrades quando sobra bastante ouro
    const type = Math.floor(rnd() * 3), key = ['u', 't', 'g'][type];
    if (!reserve && me.up[key] < UP_MAX && gold >= upCost(key, me.up[key], me.e) * 2.2) buy({ a: 'x', k: type }, upCost(key, me.up[key], me.e));
    // 4) especial
    const foes = s.u.reduce((n, u) => n + (u.o !== o ? 1 : 0), 0);
    if (me.sp <= 0 && foes >= 3) out.push({ a: 's' });
    // 5) unidades com o ouro que sobra; se está quase podendo pagar um item do cronograma, guarda para ele
    const saving = reserve > 0 && reserve - gold < rate * 12;
    if (me.q.length < 3) {
      const r = rnd();
      let k = r < 0.35 ? 0 : r < 0.65 ? 1 : r < 0.85 ? 2 : 3;
      while (k > 0 && gold < STAT[me.e][k].cost) k--;                       // se não dá para o sorteado, treina um mais barato
      const c = STAT[me.e][k].cost;
      if (gold >= c && !(saving && gold - c < reserve)) out.push({ a: 't', k });
    }
    return out.map((c) => [o, c]);
  };
}
