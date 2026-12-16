// Epoch Siege - dados de balanceamento e constantes (compartilhado servidor/cliente).
// TODOS os números aqui são nossos e feitos para serem ajustados por teste.
// Para mudar a quantidade de eras, ajuste as listas abaixo (todas indexadas por era).

export const W = 1600;            // largura do campo (unidades de mundo)
export const TICK = 30;           // ticks por segundo da simulação
export const DT = 1 / TICK;
export const BASE_X = [90, W - 90];
export const BASE_R = 46;         // "raio" da base para alcance de ataque
export const QUEUE_MAX = 5;
export const NU = 4;              // unidades por era

// Multiplicadores por era (vida/dano e custo)
export const M = [1, 1.9, 3.6, 6.9, 13, 25, 47];
export const C = [1, 1.8, 3.2, 5.8, 10.4, 18.7, 33.7];
export const EVO_XP = [0, 400, 1100, 2800, 6500, 14000, 28000];   // EXP para entrar na era i
export const BASE_HP = [1500, 2200, 3200, 4500, 6200, 8300, 11000];
export const NE = M.length;

// Economia
export const START_GOLD = 120;
export const INCOME = 1.5;        // ouro/s * C[era]
export const GOLD_MULT = 1.3;     // ouro ao matar = custo da unidade * 1.3, SEMPRE arredondado para cima
export const XP_K = 1.1;          // EXP ao matar = custo * 1.1 (arredondado para cima)

// Torres
export const TUR_MAX = 3;
export const TUR_COST = [100, 250, 500];  // * C[era] na hora da compra
export const TUR_RANGE = 290;
export const TUR_CD = 0.9;
export const TUR_DMG = 11;        // * M[era]

// Especial
export const SP_START = 40;
export const SP_CD = 80;

// Defesa: redução de dano (fração). Teto para nunca ficar invencível.
export const DEF_CAP = 0.6;

// Upgrades (5 níveis cada). Bônus por nível são percentuais FIXOS.
export const UP_MAX = 5;
export const UP = {
  u: { name: 'Treinamento', hp: 0.12, dmg: 0.12, def: 0.03, cost: [250, 600, 1300, 2600, 5200] },
  t: { name: 'Artilharia', dmg: 0.15, range: 0.06, cost: [200, 500, 1100, 2200, 4400] },
  g: { name: 'Economia', income: 0.15, kill: 0.10, cost: [300, 700, 1500, 3000, 6000] },
};
// custo do upgrade cresce um pouco com a era em que você está
export const upCost = (type, lvl, era) => Math.round(UP[type].cost[lvl] * (1 + era * 0.8));

export const ERAS = [
  { name: 'Caverna',   units: ['Porreteiro', 'Estilingueiro', 'Brutamonte', 'Cavaleiro de Dino'], turret: 'Atiradeira de Pedras' },
  { name: 'Clássica',  units: ['Hoplita', 'Arqueiro Grego', 'Quebra-escudos', 'Cavaleiro de Elite'], turret: 'Balista' },
  { name: 'Egípcia',   units: ['Guerreiro de Khopesh', 'Arqueiro do Deserto', 'Sacerdote Místico', 'Biga de Guerra'], turret: 'Obelisco de Fogo' },
  { name: 'Medieval',  units: ['Espadachim', 'Besteiro', 'Machadeiro', 'Cavaleiro Blindado'], turret: 'Caldeirão de Óleo' },
  { name: 'Pólvora',   units: ['Lanceiro de Elite', 'Mosqueteiro', 'Granadeiro', 'Canhão de Campo'], turret: 'Canhão de Artilharia' },
  { name: 'Moderna',   units: ['Fuzileiro', 'Lança-foguetes', 'Tanque Pesado', 'Jipe Blindado'], turret: 'Metralhadora Pesada' },
  { name: 'Futurista', units: ['Ciborgue', 'Atirador de Plasma', 'Exoesqueleto', 'Hover de Plasma'], turret: 'Torre Laser' },
];

// Especiais (dano é multiplicado por M[era])
export const SPECIALS = [
  { name: 'Chuva de Meteoros',    kind: 'rain',   n: 10, dmg: 40, rad: 80,  interval: 0.35 },
  { name: 'Chuva de Lanças',      kind: 'rain',   n: 14, dmg: 38, rad: 62,  interval: 0.28 },
  { name: 'Fúria Divina',         kind: 'strike', n: 6,  dmg: 150 },
  { name: 'Flechas Incendiárias', kind: 'rain',   n: 20, dmg: 30, rad: 70,  interval: 0.2 },
  { name: 'Bombardeio de Canhões', kind: 'rain',  n: 12, dmg: 55, rad: 110, interval: 0.35 },
  { name: 'Ataque Aéreo',         kind: 'rain',   n: 22, dmg: 34, rad: 100, interval: 0.17 },
  { name: 'Laser Orbital',        kind: 'beam',   dmg: 110, base: 700 },
];

// Arquétipos (slot 0 infantaria, 1 distância, 2 pesado, 3 montaria/veículo)
const B = [
  { hp: 60,  dmg: 8,  range: 28,  cd: 0.8, speed: 62,  cost: 25,  train: 3.0, w: 12, def: 0 },
  { hp: 45,  dmg: 10, range: 150, cd: 1.1, speed: 54,  cost: 40,  train: 4.0, w: 11, def: 0 },
  { hp: 260, dmg: 26, range: 34,  cd: 1.4, speed: 42,  cost: 110, train: 8.0, w: 18, def: 0.25 },
  { hp: 150, dmg: 16, range: 32,  cd: 1.0, speed: 100, cost: 80,  train: 6.0, w: 22, def: 0.1 },
];

// Variações por era/slot (hpx/dmgx multiplicam; os demais substituem; ap = % da defesa ignorada;
// splash = raio de dano em área, causa 60% do dano nos vizinhos)
const TW = [
  /* Caverna   */ [{}, {}, {}, { hpx: 1.3, speed: 88, w: 24 }],
  /* Clássica  */ [{ hpx: 1.15 }, {}, { ap: 0.6, dmgx: 1.1 }, { hpx: 1.2, speed: 108 }],
  /* Egípcia   */ [{ dmgx: 1.1, speed: 66 }, { speed: 66, cd: 0.9 },
                   { range: 105, hpx: 0.55, dmgx: 1.25, cd: 1.2, speed: 46, def: 0, w: 14 }, { dmgx: 1.1, speed: 112, w: 26 }],
  /* Medieval  */ [{ hpx: 1.2 }, { dmgx: 1.2, cd: 1.4, range: 165 }, { hpx: 1.1, dmgx: 1.15 }, { hpx: 1.5, dmgx: 1.2, speed: 100 }],
  /* Pólvora   */ [{ range: 46, hpx: 1.2 }, { range: 175, dmgx: 1.4, cd: 1.7 },
                   { range: 115, splash: 48, hpx: 0.85, dmgx: 1.1, cd: 1.9 }, { range: 240, splash: 55, dmgx: 2.0, cd: 2.5, speed: 38, hpx: 1.1, w: 24 }],
  /* Moderna   */ [{ range: 130, dmgx: 0.4, cd: 0.45 }, { range: 180, dmgx: 1.9, cd: 2.0, ap: 0.7, hpx: 0.8 },
                   { range: 140, splash: 34, hpx: 1.7, dmgx: 1.0, cd: 1.1, speed: 36, w: 28 }, { range: 120, dmgx: 0.45, cd: 0.3, speed: 112, w: 24 }],
  /* Futurista */ [{ range: 44, hpx: 1.2, dmgx: 1.1, speed: 78, cd: 0.6 }, { range: 200, dmgx: 1.3, cd: 0.9 },
                   { range: 70, splash: 36, hpx: 1.5, dmgx: 1.1 }, { range: 150, dmgx: 0.8, cd: 0.7, speed: 112, hpx: 1.1, w: 24 }],
];

export const STAT = ERAS.map((_, e) => B.map((b, k) => {
  const t = TW[e][k] || {};
  const range = t.range ?? b.range;
  return {
    hp: Math.round(b.hp * M[e] * (t.hpx || 1)),
    dmg: Math.round(b.dmg * M[e] * (t.dmgx || 1)),
    range,
    cd: t.cd ?? b.cd,
    speed: Math.round((t.speed ?? b.speed) * (1 + 0.03 * e)),
    cost: Math.round(b.cost * C[e]),
    train: b.train,
    w: t.w ?? b.w,
    def: t.def ?? b.def,
    ap: t.ap || 0,
    splash: t.splash || 0,
    ranged: range > 60,
  };
}));

// Arredonda para cima sem erro de ponto flutuante (ex.: 20*1.3 = 26.000000000000004 -> 26)
export const ceilSafe = (x) => Math.ceil(Math.round(x * 1e6) / 1e6);
