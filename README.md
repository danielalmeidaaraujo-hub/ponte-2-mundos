# The Hidden Ember: A Brasa Oculta

> Documento de design e estado do projeto.
> **Título oficial:** The Hidden Ember: A Brasa Oculta
> **Reino:** **Caníria** · **Ponte:** **Agachurisso** · **Guia:** **Kennedyto** · **Administrador:** Administrador do reino

## 1. Visão geral

Jogo de aventura e defesa em 2D, ambientado no reino de **Caníria**, com
universo, personagens, regiões e mecânicas próprias. O jogador cria seu
explorador, percorre o reino e posiciona Floraunas para defender o território
contra os Carniceiros de Magma.

A inspiração em jogos de defesa por trilhas serve apenas como referência de
organização do combate — não é uma cópia.

- 2D com visão levemente inclinada, mostrando laterais de construções.
- Estética ilustrada, colorida e detalhada (sem hiper-realismo).
- Jogável em computador e celular (com aviso para girar a tela no celular).

## 2. Universo

O reino é habitado por cachorros humanoides, com regiões, construções e
paisagens diferentes.

A ameaça principal são os **Carniceiros de Magma**, ligados à contaminação
vulcânica. O jogador desenvolve suas defesas com as **Floraunas**.

### História

O protagonista é um morador da Cidade Tecnológica que duvida de si mesmo. Na
primeira visita ao reino de **Caníria**, o **Administrador** o recebe e o
convida a criar seu personagem. A partir daí, **Kennedyto**, um holograma-guia,
acompanha seus primeiros passos. A ameaça dos Carniceiros de Magma cresce, e a
jornada atravessa a Ponte Agachurisso até as Casas Antigas e o Templo da Grécia
Antiga.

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
- **Chefe final do Vulcão:** Carniceiro de Magma gigante, com erupção
  vulcânica relacionada ao confronto.

## 4. Sistema de energia

Não existe moeda de compra de Floraunas. O ciclo é:

1. Os girassóis produzem **Sóis**.
2. O jogador coleta os Sóis.
3. Os Sóis são colocados na **máquina de energia**.
4. A máquina transforma essa energia em **eletricidade**.
5. A eletricidade permite **abrir cápsulas** que contêm Floraunas.

A máquina também tem uma segunda função: produzir um **Sol Forte**, usado para
**aprimorar** as Floraunas. A evolução das Floraunas fica bloqueada até o
tutorial do Kennedyto ser concluído.

### Valores usados no protótipo

| Ação | Custo |
| --- | --- |
| Converter Sóis em eletricidade | 5 Sóis → 1 eletricidade |
| Abrir uma cápsula de Florauna | 1 eletricidade |
| Forjar um Sol Forte (aprimorar Florauna) | 4 eletricidade |

## 5. Entrada, personagem e tutorial

### Fluxo de entrada

1. O **menu inicial** usa a arte de referência inteira: engrenagem de
   configurações, aba do personagem, **Jogar**, **Como Funciona?** e rodapé.
2. Na primeira visita, **Jogar** abre o diálogo do **Administrador** com as
   boas-vindas ao reino de **Caníria**.
3. Continuar abre um segundo diálogo explicando a personalização.
4. A **criação do personagem** acontece em quatro etapas: nome, raça, cores e
   aparência.
5. Ao confirmar, o perfil é salvo, o menu some em fade e o **mapa** aparece com
   o nome e o nível do jogador. Nas visitas seguintes o jogo abre direto no
   mapa, sem repetir a apresentação.

### Personagem

- **8 pelagens**, **3 formatos de orelha**, **6 acessórios** e **6 cores** de
  acessório.
- As opções são orientadas por dados em `js/character-data.js`: para
  acrescentar uma raça, cor ou acessório, basta editar as listas — a tela de
  criação se atualiza sozinha.
- Prévia ao vivo no corpo inteiro durante a criação e busto recortado dentro do
  círculo branco da aba superior direita no menu e no mapa.
- Escolhas salvas e editáveis depois pela engrenagem, pela aba do personagem ou
  pelo menu do mapa.

### Interface sobre a arte

- A arte de referência é usada inteira, sem placas desenhadas por cima.
- Os elementos que já existem na imagem — botões, cadeados, molduras, painel de
  informações — recebem **áreas clicáveis invisíveis** (hotspots) exatamente
  sobre eles.
- Só o que muda de jogador para jogador é desenhado sobre a arte: nível e nome
  sobre as linhas em branco do painel, o busto no círculo do avatar, a faixa de
  direitos autorais com o texto oficial e selos discretos para regiões que a
  arte mostra com cadeado mas que já foram liberadas.

### Administrador e Kennedyto

O **Administrador** recebe o jogador na primeira visita e também aparece ao
clicar em uma região bloqueada, com uma mensagem lúdica sobre o que falta.

**Kennedyto** conduz um tutorial curto em 7 passos: menu, personagem, regiões,
cadeados, primeira missão, Floraunas e conclusão. Ele é um holograma com placa,
rodinhas e figura viva, e continua sendo o guia principal. O tutorial pode ser
revisto pelo menu do mapa; a evolução das Floraunas é liberada ao concluí-lo.

## 6. Mapa e regiões

O mapa representa o reino inteiro, com caminhos entre as regiões. As regiões
são clicáveis e abrem sua própria interface com as fases.

A arte do mapa mostra **Cidade Tecnológica**, **Ponte Agachurisso**, **Casas
Antigas** e **Templo** já abertas; as demais aparecem com cadeado e são
liberadas conforme a história avança. As quatro regiões iniciais são o padrão de
qualquer save novo e também são garantidas em saves antigos.

| Região | Característica |
| --- | --- |
| **Cidade Tecnológica** | Região inicial: tutorial, mecânicas e evolução das Floraunas |
| **Ponte Agachurisso** | Ligação entre a Cidade e as Casas Antigas; 6 fases + eventos |
| **Casas Antigas** | Casas de pedra, escadarias e caminho para o Templo |
| **Templo** | Templo antigo no alto das escadarias (Grécia Antiga) |
| **Terra dos Sonhos** | Região suspensa entre nuvens e estrelas |
| **Pântano** | Vegetação densa, névoa e cogumelos luminosos; vila com a Lótus |
| **Lago Sagrado** | Águas calmas e profundas; fim da névoa do reino |
| **Picos Congelados** | Montanhas de neve e gelo; evento do Rio de Lótus |
| **Rio de Lótus** | Evento especial no meio dos Picos (não é região comum) |
| **Vulcão** | Confronto com o chefe e erupção |

A **Ponte Agachurisso conecta diretamente a Cidade Tecnológica às Casas
Antigas**. Vencer a fase da Cidade Tecnológica libera a Ponte no mapa.

### Cadeados e desbloqueio

Os cadeados e a névoa fazem parte da arte de referência e continuam visíveis
exatamente como foram desenhados. Cada região tem uma área clicável sobre a
placa e o cadeado: se estiver liberada, abre a interface da região; se não
estiver, o Administrador explica o que falta. Quando uma região que a arte
mostra com cadeado é liberada pelo progresso, um selo discreto de concluída
cobre o cadeado — sem redesenhar o restante da arte.

## 7. Ponte Agachurisso

A ponte tem interface própria, acessada ao clicar nela no mapa.

- **Seis fases principais**, além de fases relacionadas aos acontecimentos dos
  dois lados.
- Os lados são ligados: uma batalha de um lado pode provocar consequências no
  outro. Exemplo: Floraunas posicionadas no lado esquerdo podem cair ou ser
  perdidas enquanto o jogador enfrenta algo no lado direito.

## 8. Combate

Campo de batalha 2D organizado em grid **9×5**, com cenário ilustrado e grade
discreta (sem dominar a tela).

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
- Um Sol Forte pode ser usado em cima de uma Florauna para aprimorá-la, após o
  tutorial e a primeira onda.

Cada Florauna respeita suas características, tempo de recuperação e equilíbrio.

## 9. Persistência

### Estado atual (real, não simulado)

O progresso é salvo no **localStorage** do navegador, com uma estrutura
versionada e compatível com hospedagem estática:

```js
// chave: "agachurisso.db.v1"
{
  version: 2,
  activePlayerId: "p_mx8a3h193fb64u",
  players: {
    "p_mx8a3h193fb64u": {
      id: "p_mx8a3h193fb64u",
      nickname: "Aurora",
      raceId: "da-brasa",
      level: 1,
      look: { fur: 5, ear: "folded", accessory: "scarf", accessoryColor: 3530948 },
      colors: { fur: 5, accessory: 3530948 },
      appearance: { ear: "folded", accessory: "scarf" },
      createdAt: 1796346114813,
      updatedAt: 1796346114813
    }
  },
  unlockedRegions: ["cidade-tecnologica", "ponte-agachurical", "casas-antigas", "templo"],
  flags: { adminIntro: true, storyIntro: true, tutorialDone: false }
}
```

- `js/db.js` é o repositório: lê, valida, migra e grava. `js/state.js` é a
  visão usada pelas telas (perfil ativo + progresso).
- Saves antigos da chave `florauna.save.v1` são migrados automaticamente para o
  formato atual, sem perder personagem, regiões ou flags.
- O ID do jogador, o nome, a raça, as cores, a aparência e o nível sobrevivem ao
  recarregamento da página. Não há senha nem autenticação.
- O menu **não apaga** o progresso. Apagar é uma ação separada, com confirmação
  explícita do que será perdido e botão de cancelar.
- O jogo funciona abrindo `index.html`; não há banco de dados falso nem
  servidor disfarçado.

### Próximo passo para conta na nuvem

Quando houver contas de usuário, a evolução natural é manter o mesmo objeto e
trocá-lo por uma API:

```http
GET  /api/save        -> devolve o objeto acima
PUT  /api/save        -> grava o objeto (autenticado)
```

O `localStorage` continua como cache offline e o servidor vira a fonte da
verdade. Nada disso é necessário para o protótipo atual e nada foi simulado.

## 10. Estado do desenvolvimento

### Concluído (HTML + CSS + JavaScript puro)

- [x] Estrutura do projeto e escala responsiva (PC e celular, com aviso de giro)
- [x] Menu principal sobre a arte de referência, com hotspots invisíveis em Jogar, Como Funciona?, engrenagem e aba do personagem
- [x] Rodapé com "Todos os direitos reservados Daniel Araújo · 2026"
- [x] Diálogos do Administrador com boas-vindas ao Reino Caníria e apresentação da personalização
- [x] Criação de personagem em 4 etapas (nome, raça, cores, aparência), orientada por dados
- [x] Avatar recortado dentro do círculo branco da arte, no menu e no mapa
- [x] Nome e nível desenhados sobre as linhas em branco do painel do mapa
- [x] Personagem clicável no mapa com diálogo de 3 opções
- [x] Mapa sobre a arte de referência, com 10 regiões e cadeados clicáveis
- [x] Quatro regiões iniciais abertas, coerentes com a arte (Cidade, Ponte, Casas e Templo)
- [x] Mensagens do Administrador ao clicar em região bloqueada
- [x] Vitória na Cidade Tecnológica libera a Ponte Agachurisso
- [x] Menu sem apagar progresso + confirmação separada e cancelável
- [x] Tutorial do Administrador e do Kennedyto (7 passos)
- [x] Evolução das Floraunas bloqueada até concluir o tutorial
- [x] Tela da Cidade Tecnológica
- [x] Interface própria da Ponte Agachurisso (6 fases + mecânica dos lados)
- [x] Persistência local versionada com migração do save antigo
- [x] Áudio sintetizado: trilhas por tela e efeitos de interface, batalha e vitória
- [x] Tecla **M** liga/desliga o som (a preferência fica salva)
- [x] Campo de batalha ilustrado com grade sutil
- [x] Ciclo de energia jogável (Sóis → máquina → eletricidade → cápsulas)
- [x] Segunda função da máquina: Sol Forte para aprimorar Floraunas
- [x] Primeira Florauna jogável: Árvore-Coruja de Maçã
- [x] Inimigo básico: Carniceiro de Magma
- [x] Três ondas, vitória, derrota e reinício da batalha

O jogo roda **sem instalação e sem build**: nenhum framework, nenhum
`npm install`, nenhuma compilação.

### Em desenvolvimento

- [ ] Fases da Cidade Tecnológica e da Ponte Agachurisso
- [ ] Mais Floraunas (Orquídea Negra Serpente, Florauna do Sol)
- [ ] Chefe do Vulcão e erupção
- [ ] Acabamento da arte final e novos cenários além do menu e do mapa
- [ ] Ajuste de equilíbrio (vida, dano, tempo de recarga)

### Pendências de decisão

- Distribuição das 14 fases entre as regiões.
- Identidade dos inimigos da Lótus no Pântano.
- Custo (se houver) para posicionar Floraunas em batalha.

## 11. Estrutura do projeto

```
index.html            entrada do jogo (abra este arquivo)
styles.css            página, letreiro e modais em HTML
favicon.svg
images/
  menu-principal.png  arte de referência do menu
  mapa-reino.png      arte de referência do mapa
js/engine.js          motor 2D em Canvas (nós, gráficos, texto, tweens, tempo)
js/theme.js           paleta, fontes, título e nomes das cenas
js/dev.js             regiões liberadas para teste
js/db.js              repositório versionado no localStorage (leitura, migração, escrita)
js/assets.js          pré-carregamento e desenho das artes de cenário
js/state.js           visão de perfil e progresso usada pelas telas
js/audio.js           trilhas e efeitos sintetizados (Web Audio)
js/regions.js         dados das 10 regiões e caminhos
js/art.js             desenhos vetoriais (personagem, busto, Kennedyto, Administrador, Floraunas)
js/character-data.js  raças, cores, orelhas, acessórios e composição do visual
js/ui.js              botões, painéis, chips, avisos, diálogos e modais
js/scenes/menu.js     menu com hotspots, diálogos do Administrador e roteamento
js/scenes/character.js criação do personagem em 4 etapas
js/scenes/map.js      mapa com hotspots, painel do jogador e diálogos
js/scenes/region.js
js/scenes/bridge.js
js/scenes/battle.js
js/main.js            registra as cenas e inicia o jogo
```

A pasta `src/` e os arquivos `package.json`, `tsconfig.json` e
`vite.config.ts` são a versão antiga em Phaser + TypeScript. Eles **não** são
usados pelo jogo atual e podem ser removidos quando não forem mais necessários.

Base 1600×900 com escala responsiva. O menu e o mapa usam as artes de referência
em tamanho cheio; o restante do jogo continua desenhado com formas vetoriais.

## 12. Como rodar

Basta abrir `index.html` no navegador (duplo clique). No Windows, o atalho
`iniciar-jogo.bat` faz o mesmo.

- Quem já criou o personagem abre direto no mapa; a apresentação do
  Administrador acontece apenas na primeira visita.
- **Como Funciona?** e o menu do mapa abrem a explicação das mecânicas; o
  tutorial do Kennedyto pode ser revisto pelo menu.
- **M** liga/desliga a música e os efeitos; a escolha fica salva no navegador.
- No celular, o jogo pede para girar a tela e se ajusta ao espaço disponível.

### Publicar no Render (site estático)

1. Envie a pasta do jogo para um repositório no GitHub.
2. No Render, escolha **New → Static Site** e conecte o repositório.
3. Em **Build Command**, deixe vazio.
4. Em **Publish Directory**, use `.` (a raiz do repositório).
5. Salve. O Render publica `index.html` e a pasta `js/` automaticamente.

O arquivo `render.yaml` já traz essa configuração pronta.

## 13. Próximos passos

1. Refinar a arte final das telas que ainda usam cenário vetorial.
2. Criar a segunda Florauna (Orquídea Negra Serpente) e o sistema de sinergia.
3. Transformar o treino da Cidade Tecnológica em fases com progressão.
4. Conectar as fases da Ponte Agachurisso ao mapa.
5. Ampliar as animações de conclusão de fase e os efeitos de interface.
