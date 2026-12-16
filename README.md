# Epoch Siege

Jogo 2D PVP de duelo entre bases através das eras. Projeto original: nome, eras, unidades, arte e números próprios.

## Rodar

```powershell
npm install
npm start
```

Abra http://localhost:3000. "Jogar contra o bot" começa na hora. Para PVP, duas abas (ou dois PCs na mesma rede, usando o IP da máquina) com o mesmo código de sala. Jogador 1 fica na esquerda, jogador 2 na direita.

## Controles

`1 2 3` treinar · `Q` cancelar último da fila · `E` evoluir · `T` comprar torre · `S` especial (ou os botões na tela).

## Estrutura

- `shared/data.js` — **todos os números de balanceamento** (custos, vida, dano, tempos, EXP, eras, especiais).
- `shared/sim.js` — simulação determinística a 30 ticks/s, roda só no servidor.
- `server/server.js` — HTTP estático + WebSocket, pareamento por sala, servidor autoritativo.
- `server/bot.js` — bot simples para testar sozinho.
- `public/` — cliente (Canvas 2D). `draw.js` tem toda a arte, desenhada por código.
- `test/` — `npm test` (simulação) e `node test/pvp.test.js` (com o servidor rodando).

## Estado atual (protótipo v0.1)

Feito: 4 eras, 3 unidades por era com fila e tempo de produção, ouro/EXP, evolução, até 3 torres, 4 especiais, vida das bases, PVP, bot.

Pendente: sons, reconexão, balanceamento por testes reais, animações mais ricas, matchmaking/placar, deploy.
