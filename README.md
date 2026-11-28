# Ponte 2 Mundos — Reino das Floraunas

> Documento de design e estado do projeto.
> **Nomes oficiais:** Ponte **Agaxurisal** · mentor **Kennedyto**.
> **Título do jogo:** ainda em definição (provisório: *Florauna*).

## 1. Visão geral

Jogo de estratégia e defesa em 2D, com universo, personagens, regiões e
mecânicas próprias. O jogador posiciona Floraunas para defender o território
contra os Carniceiros de Magma.

A inspiração em jogos de defesa por trilhas serve apenas como referência de
organização do combate — não é uma cópia.

- 2D com visão lateral.
- Estética bonita, colorida e detalhada, estilizada com aparência relativamente
  realista (sem hiper-realismo).
- Jogável em computador e celular.

## 2. Universo

O reino é habitado por cachorros humanoides, com regiões, construções e
paisagens diferentes.

A ameaça principal são os **Carniceiros de Magma**, ligados à contaminação
vulcânica. O jogador desenvolve suas defesas com as **Floraunas**.

## 3. Floraunas

Criaturas híbridas de plantas e animais.

- **Não possuem rostos:** sem olhos, boca, nariz ou expressões faciais.
- Cada uma tem aparência, habilidades, resistência e velocidade próprias.
- As animações devem representar suas habilidades.
- Devem parecer criaturas vivas, com movimentos próprios.

### Árvore-Coruja de Maçã

Uma das primeiras Floraunas. Combina tronco de árvore, galhos/folhas como asas,
maçãs nos galhos e raízes como pernas.

- Resistência alta, velocidade média.
- Dano das maçãs médio; dano das sementes baixo.
- Quando um Carniceiro se aproxima, contrai o corpo e bate as asas, lançando
  maçãs ao redor. As maçãs quebram e as sementes causam dano adicional menor.
- Depois do ataque, entra em recuperação.

### Outras ideias

- **Orquídea Negra Serpente:** orquídea + serpente; o dano aumenta conforme
  mais Orquídeas desse tipo são usadas.
- **Florauna do Sol:** design especial, evitando clichês.
- **Chefe final da região vulcânica:** Carniceiro de Magma gigante, com erupção
  vulcânica relacionada ao confronto.

## 4. Sistema de energia

Não existe moeda de compra de Floraunas. O ciclo é:

1. Os girassóis produzem **Sóis**.
2. O jogador coleta os Sóis.
3. Os Sóis são colocados na **máquina de energia**.
4. A máquina transforma essa energia em **eletricidade**.
5. A eletricidade permite **abrir cápsulas** que contêm Floraunas.

A máquina também terá uma segunda função: produzir um **Sol mais forte**, usado
para **aprimorar** as Floraunas.

## 5. Personagem e tutorial

O jogador cria o próprio personagem, escolhendo apelido e personalizando a
aparência com os itens disponíveis.

O tutorial é conduzido por **Kennedyto**, um cachorro holográfico com aura azul.
Ele funciona como comunicador e guia, apresentando as mecânicas do jogo.

## 6. Mapa e regiões

O mapa representa o reino inteiro. As regiões são clicáveis e abrem sua própria
interface com as fases.

No início, apenas a **Cidade Tecnológica** está disponível. As demais são
liberadas conforme a história avança.

| Região | Característica |
| --- | --- |
| **Cidade Tecnológica** | Região inicial: tutorial, mecânicas e evolução das Floraunas |
| **Ponte Agaxurisal** | Ligação entre os dois lados; 6 fases principais + eventos |
| **Construções Antigas** | Casas antigas, escadarias e templo (Grécia Antiga) |
| **Pântano** | Vegetação densa, névoa e cogumelos luminosos; vila com a Lótus |
| **Lago Sagrado** | Região planejada |
| **Montanhas Congeladas** | Picos congelados |
| **Rio de Lótus** | Evento especial no meio das montanhas |
| **Região Vulcânica** | Confronto com o chefe e erupção |

O planejamento atual prevê **14 fases**, com distribuição ainda a definir.

### Pântano e a Lótus

No fim do Pântano existe uma pequena vila escondida. No centro dela, um altar
onde cresce naturalmente uma **Lótus**. Quando o jogador a retira para usar, a
vila desperta e começa uma batalha pela Lótus.

A identidade dos inimigos desse acontecimento ainda será definida.

## 7. Ponte Agaxurisal

A ponte tem interface própria, acessada ao clicar nela no mapa.

- **Seis fases principais**, além de fases relacionadas aos acontecimentos dos
  dois lados.
- Os lados são ligados: uma batalha de um lado pode provocar consequências no
  outro. Exemplo: Floraunas posicionadas no lado esquerdo podem cair ou ser
  perdidas enquanto o jogador enfrenta algo no lado direito.

## 8. Combate

Campo de batalha 2D organizado em grid (referência do protótipo: **9×5**).

O jogador precisa entender:

- onde pode posicionar cada Florauna;
- onde os inimigos estão;
- como os ataques acontecem;
- quais criaturas estão sendo atingidas;
- quando uma habilidade está sendo usada.

Cada Florauna respeita suas características, tempo de recuperação e equilíbrio.

## 9. Estado do desenvolvimento

### Concluído na nova base (Phaser + TypeScript + Vite)

- [x] Estrutura do projeto e escala responsiva (PC e celular)
- [x] Menu principal com Kennedyto
- [x] Criação de personagem (apelido, pelagem, orelhas, acessório)
- [x] Mapa do reino com regiões clicáveis e bloqueios
- [x] Tela da Cidade Tecnológica
- [x] Interface própria da Ponte Agaxurisal (6 fases + mecânica dos lados)
- [x] Persistência local de perfil e progresso

### Em desenvolvimento

- [ ] Campo de batalha visual (grid 9×5)
- [ ] Ciclo de energia jogável (Sóis → máquina → eletricidade → cápsulas)
- [ ] Floraunas jogáveis, começando pela Árvore-Coruja de Maçã
- [ ] Fases da Cidade Tecnológica e da Ponte Agaxurisal
- [ ] Direção de arte final a partir das referências visuais

### Pendências de decisão

- Nome oficial do jogo.
- Distribuição das 14 fases entre as regiões.
- Identidade dos inimigos da Lótus no Pântano.
- Custo (se houver) para posicionar Floraunas em batalha.

## 10. Estrutura do projeto

```
index.html
package.json
tsconfig.json
vite.config.ts
public/favicon.svg
src/main.ts
src/styles.css
src/game/theme.ts
src/game/state.ts
src/game/dev.ts
src/game/regions.ts
src/game/art/avatar.ts
src/game/art/kennedyto.ts
src/game/art/regionIcons.ts
src/game/art/benedito.ts
src/game/ui/widgets.ts
src/game/ui/nameModal.ts
src/game/ui/helpModal.ts
src/game/scenes/BootScene.ts
src/game/scenes/MenuScene.ts
src/game/scenes/CharacterScene.ts
src/game/scenes/MapScene.ts
src/game/scenes/RegionScene.ts
src/game/scenes/BridgeScene.ts
```

Base 1600×900 com escala responsiva (`Scale.FIT` + `CENTER_BOTH`), desenhada
com formas vetoriais — sem depender de imagens externas nesta etapa.

## 11. Como rodar

```bash
npm install
npm run dev
```

Para gerar a versão final:

```bash
npm run build
```

## 12. Próximos passos

1. Aplicar as referências visuais (menu, mapa, ponte e campo de batalha).
2. Construir o campo de batalha 9×5 com a Árvore-Coruja de Maçã.
3. Implementar o ciclo de energia.
4. Conectar as fases da Ponte Agaxurisal ao mapa.
