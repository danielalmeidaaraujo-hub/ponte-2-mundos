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

### Valores usados no protótipo

| Ação | Custo |
| --- | --- |
| Converter Sóis em eletricidade | 5 Sóis → 1 eletricidade |
| Abrir uma cápsula de Florauna | 1 eletricidade |
| Forjar um Sol Forte (aprimorar Florauna) | 4 eletricidade |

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

Campo de batalha 2D organizado em grid **9×5** (já implementado).

O jogador precisa entender:

- onde pode posicionar cada Florauna;
- onde os inimigos estão;
- como os ataques acontecem;
- quais criaturas estão sendo atingidas;
- quando uma habilidade está sendo usada.

### Regras do protótipo atual

- O campo é dividido em 9 colunas × 5 linhas.
- As **3 colunas da esquerda** são a área de plantio das Floraunas.
- Os Carniceiros entram pela direita e caminham pela linha até encontrar uma
  Florauna (a atacam) ou atravessar o campo (perde-se 1 vida).
- A Árvore-Coruja de Maçã ataca inimigos da **mesma linha** dentro do alcance:
  maçãs (dano médio) e, em seguida, sementes (dano menor).
- São 3 ondas. A batalha termina em vitória ou quando as 3 vidas acabam.
- Um Sol Forte pode ser usado em cima de uma Florauna para aprimorá-la.

Cada Florauna respeita suas características, tempo de recuperação e equilíbrio.

## 9. Estado do desenvolvimento

### Concluído (HTML + CSS + JavaScript puro)

- [x] Estrutura do projeto e escala responsiva (PC e celular, com aviso de giro)
- [x] Menu principal com Kennedyto
- [x] Criação de personagem (apelido, pelagem, orelhas, acessório)
- [x] Mapa do reino com regiões clicáveis e bloqueios
- [x] Tela da Cidade Tecnológica
- [x] Interface própria da Ponte Agaxurisal (6 fases + mecânica dos lados)
- [x] Persistência local de perfil e progresso
- [x] Campo de batalha visual (grid 9×5)
- [x] Ciclo de energia jogável (Sóis → máquina → eletricidade → cápsulas)
- [x] Segunda função da máquina: Sol Forte para aprimorar Floraunas
- [x] Primeira Florauna jogável: Árvore-Coruja de Maçã
- [x] Inimigo básico: Carniceiro de Magma
- [x] Três ondas, vitória, derrota e reinício da batalha

O jogo roda **sem instalação e sem build**: nenhum framework, nenhum
`npm install`, nenhuma compilação.

### Em desenvolvimento

- [ ] Fases da Cidade Tecnológica e da Ponte Agaxurisal
- [ ] Mais Floraunas (Orquídea Negra Serpente, Florauna do Sol)
- [ ] Chefe da Região Vulcânica e erupção
- [ ] Direção de arte final a partir das referências visuais
- [ ] Ajuste de equilíbrio (vida, dano, tempo de recarga)

### Pendências de decisão

- Nome oficial do jogo.
- Distribuição das 14 fases entre as regiões.
- Identidade dos inimigos da Lótus no Pântano.
- Custo (se houver) para posicionar Floraunas em batalha.

## 10. Estrutura do projeto

```
index.html          entrada do jogo (abra este arquivo)
styles.css          página, letreiro e modais em HTML
favicon.svg
js/engine.js        motor 2D em Canvas (nós, gráficos, texto, tweens, tempo)
js/theme.js         paleta, fontes e nomes das cenas
js/dev.js           regiões liberadas para teste
js/state.js         perfil e progresso no localStorage
js/regions.js       dados das regiões
js/art.js           desenhos vetoriais (personagem, Kennedyto, Floraunas)
js/ui.js            botões, painéis, chips, avisos e modais
js/scenes/menu.js
js/scenes/character.js
js/scenes/map.js
js/scenes/region.js
js/scenes/bridge.js
js/scenes/battle.js
js/main.js          registra as cenas e inicia o jogo
```

A pasta `src/` e os arquivos `package.json`, `tsconfig.json` e
`vite.config.ts` são a versão antiga em Phaser + TypeScript. Eles **não** são
usados pelo jogo atual e podem ser removidos quando não forem mais necessários.

Base 1600×900 com escala responsiva, desenhada com formas vetoriais — sem
depender de imagens externas nesta etapa.

## 11. Como rodar

Basta abrir `index.html` no navegador (duplo clique). No Windows, o atalho
`iniciar-jogo.bat` faz o mesmo.

### Publicar no Render (site estático)

1. Envie a pasta do jogo para um repositório no GitHub.
2. No Render, escolha **New → Static Site** e conecte o repositório.
3. Em **Build Command**, deixe vazio.
4. Em **Publish Directory**, use `.` (a raiz do repositório).
5. Salve. O Render publica `index.html` e a pasta `js/` automaticamente.

O arquivo `render.yaml` já traz essa configuração pronta.

## 12. Próximos passos

1. Aplicar as referências visuais (menu, mapa, ponte e campo de batalha).
2. Criar a segunda Florauna (Orquídea Negra Serpente) e o sistema de sinergia.
3. Transformar o treino da Cidade Tecnológica em fases com progressão.
4. Conectar as fases da Ponte Agaxurisal ao mapa.
