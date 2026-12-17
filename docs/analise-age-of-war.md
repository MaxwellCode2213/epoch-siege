# Análise do vídeo de gameplay (referência de números)

Fonte: gravação de uma partida (65 min; a 2ª partida vai de ~1:00 a ~18:21). Os valores abaixo foram lidos da dica que aparece
ao passar o mouse nos botões e do contador de ouro/EXP. Só está aqui o que foi realmente lido; o que não apareceu está marcado.

## Custos lidos

| Era | Unidades (custo) | Torretas (custo) |
|---|---|---|
| 1 Pedra | Club man 15 · Slingshot man 25 · Dino rider 100 | Rock slingshot 100 · Primitive Catapult 500 (venda 250) |
| 2 Castelo | Sword man 50 · (Archer e Knight: não lidos) | Fire Catapult 750 (venda 375) · demais não lidas |
| 3 Renascença | Dueler 200 · Mousquetter 400 · Canoneer 1000 | Small Cannon 1500 · Large Cannon 3000 (venda 1500) · Explosives Cannon 6000 |
| 4 Moderna | Tank 7000 · (Infantry e a 3ª: não lidas) | Rocket Turret 9000 · Double Turret 14000 · 1ª não lida |
| 5 Futurista | God's Blade 5000 · Blaster 6000 · War machine 20000 · Super Soldier 150000 | Titanium Shooter 24000 · demais não lidas |

- EXP para evoluir: 4000 → 14000 → 45000 → 200000.
- Slot extra de torre: 1000, 3000, 7500 (o 4º é o último: "Can't build any more").
- Vender uma torre devolve 50% do preço.
- Vida da base (valores vistos): você 500 → ~1030 → ~1900 → 2713 → 4213; a base inimiga mostrou 2000, 3200 e 4700 nas eras 3, 4 e 5
  (um pouco acima da sua).

## O que se viu do inimigo
- Aos ~7:30 do vídeo o jogador já estava na Renascença e as unidades inimigas ainda eram da era anterior (cavaleiro): o inimigo evolui
  atrás do jogador.
- A base inimiga apareceu com vida cheia (2000) várias vezes enquanto o jogador não a atacava.
- A câmera quase sempre mostra o lado do jogador. Não deu para medir o ritmo de produção do inimigo nem se ele compra torretas, então
  a ideia de que ele segue um roteiro fixo é plausível, mas NÃO foi confirmada pelo vídeo.

## O que foi aplicado no Epoch Siege (economia do bot)
- Renda passiva do bot x4 (`BOT_ECON.inc`) e ouro por abate x0,2 (`BOT_ECON.kill`), EXP por abate x0,3: o ritmo dele quase não muda
  se você manda unidades ou não (teste `test/economy.test.js`: parado 31 unidades nos 2 primeiros minutos, alimentando 37).
- Evolução e compra de slots seguem cronograma (`BOT_EVO_AT`, `BOT_SLOT_AT`); o EXP passivo do bot acompanha o cronograma.
- O bot guarda ouro para o item do cronograma quando está perto de poder pagá-lo.
