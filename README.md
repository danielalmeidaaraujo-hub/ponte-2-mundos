# The Hidden Ember: A Brasa Oculta

> Documento de design e estado do projeto.
> **Título oficial:** The Hidden Ember: A Brasa Oculta
> **Região:** Ponte **Agachuriçal** · **Guia:** **Kennedyto** · **Administrador:** Administrador do reino

## 1. Visão geral

Jogo de aventura e defesa em 2D, com universo, personagens, regiões e mecânicas
próprias. O jogador cria seu explorador, percorre o reino e posiciona Floraunas
para defender o território contra os Carniceiros de Magma.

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

O protagonista é um morador da Cidade Tecnológica que duvida de si mesmo. A
cidade segue indiferente, enquanto a Grécia Antiga corre perigo. Um avião
solta cartazes sobre o reino, mas poucos se importam. Ao se aproximar de um
cartaz, o protagonista conhece **Kennedyto**, um holograma-guia que o convida a
agir.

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

## 5. Personagem, Administrador e tutorial

O jogador cria o próprio personagem, escolhendo apelido e personalizando a
aparência. Não há personagem fixo nem nome padrão.

- **8 pelagens**, **3 formatos de orelha**, **6 acessórios** e **6 cores** de
  acessório.
- Prévia ao vivo, escolhas salvas e editáveis depois pelo botão
  **Personalizar**, sempre no canto superior direito do mapa (escondido apenas
  na batalha).

O **Administrador** recebe o jogador na primeira visita ao mapa e explica a
progressão. Ao clicar em uma região bloqueada, é ele quem aparece com uma
mensagem lúdica sobre o que falta.

Depois do Administrador, **Kennedyto** conduz um tutorial curto em 7 passos:
menu, personagem, regiões, cadeados, primeira missão, Floraunas e conclusão.
Kennedyto é um holograma com placa, rodinhas e figura viva, e continua sendo o
guia principal.

## 6. Mapa e regiões

O mapa representa o reino inteiro, com caminhos entre as regiões. As regiões
são clicáveis e abrem sua própria interface com as fases.

No início, apenas a **Cidade Tecnológica** está disponível. As demais são
liberadas conforme a história avança.

| Região | Característica |
| --- | --- |
| **Cidade Tecnológica** | Região inicial: tutorial, mecânicas e evolução das Floraunas |
| **Ponte Agachuriçal** | Ligação entre a Cidade e as Casas Antigas; 6 fases + eventos |
| **Casas Antigas** | Casas de pedra, escadarias e caminho para o Templo |
| **Templo** | Templo antigo no alto das escadarias (Grécia Antiga) |
| **Terra dos Sonhos** | Região suspensa entre nuvens e estrelas |
| **Pântano** | Vegetação densa, névoa e cogumelos luminosos; vila com a Lótus |
| **Lago** | Águas calmas e profundas; fim da névoa do reino |
| **Picos Congelados** | Montanhas de neve e gelo; evento do Rio de Lótus |
| **Rio de Lótus** | Evento especial no meio dos Picos (não é região comum) |
| **Vulcão** | Confronto com o chefe e erupção |

A **Ponte Agachuriçal conecta diretamente a Cidade Tecnológica às Casas
Antigas**. Vencer a fase da Cidade Tecnológica libera a Ponte no mapa.

### Névoa do reino

A névoa cobre o mapa a partir do **Lago** e é composta por camadas de bruma,
não por um retângulo cinza. As regiões enevoadas mantêm a identidade:

- **Lago** e **Rio de Lótus:** silhuetas escuras.
- **Picos Congelados:** apenas as pontas aparecem.
- **Vulcão:** parte superior visível.
- **Pântano:** levemente velado, ainda reconhecível.

Os cadeados continuam legíveis e clicáveis sobre a névoa.

## 7. Ponte Agachuriçal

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
versionada:

```js
// chave: "florauna.save.v1"
{
  version: 1,
  profile: {
    nickname: "Aurora",
    look: { fur: 0, ear: "floppy", accessory: "scarf", accessoryColor: 3530948 }
  },
  unlockedRegions: ["cidade-tecnologica"],
  flags: { storyIntro: true, adminIntro: true, tutorialDone: true }
}
```

- `js/state.js` valida o JSON lido, aplica valores padrão e grava a cada
  mudança de perfil, desbloqueio ou flag.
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
- [x] Menu principal com título oficial e Kennedyto
- [x] Abertura da história em três quadros (cidade, cartazes, Kennedyto)
- [x] Botões funcionais: iniciar/continuar, Como funciona, A história, editar personagem
- [x] Rodapé com "Todos os direitos reservados Daniel Araújo · 2026"
- [x] Criação de personagem ampliada (8 pelagens, 3 orelhas, 6 acessórios)
- [x] Botão Personalizar permanente no mapa
- [x] Personagem clicável no mapa com diálogo de 3 opções
- [x] Mapa com as 10 regiões e caminhos
- [x] Névoa composta a partir do Lago, com silhuetas parciais
- [x] Cadeados leves e mensagens do Administrador
- [x] Vitória na Cidade Tecnológica libera a Ponte Agachuriçal
- [x] Menu sem apagar progresso + confirmação separada e cancelável
- [x] Tutorial do Administrador e do Kennedyto (7 passos)
- [x] Evolução das Floraunas bloqueada até concluir o tutorial
- [x] Tela da Cidade Tecnológica
- [x] Interface própria da Ponte Agachuriçal (6 fases + mecânica dos lados)
- [x] Persistência local versionada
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

- [ ] Fases da Cidade Tecnológica e da Ponte Agachuriçal
- [ ] Mais Floraunas (Orquídea Negra Serpente, Florauna do Sol)
- [ ] Chefe do Vulcão e erupção
- [ ] Direção de arte final a partir das referências visuais do menu e do mapa
- [ ] Ajuste de equilíbrio (vida, dano, tempo de recarga)
- [ ] Áudio e efeitos sonoros

### Pendências de decisão

- Distribuição das 14 fases entre as regiões.
- Identidade dos inimigos da Lótus no Pântano.
- Custo (se houver) para posicionar Floraunas em batalha.

## 11. Estrutura do projeto

```
index.html          entrada do jogo (abra este arquivo)
styles.css          página, letreiro e modais em HTML
favicon.svg
js/engine.js        motor 2D em Canvas (nós, gráficos, texto, tweens, tempo)
js/theme.js         paleta, fontes, título e nomes das cenas
js/dev.js           regiões liberadas para teste
js/state.js         perfil e progresso no localStorage
js/audio.js         trilhas e efeitos sintetizados (Web Audio)
js/regions.js       dados das 10 regiões e caminhos
js/art.js           desenhos vetoriais (personagem, Kennedyto, Administrador, Floraunas)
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

## 12. Como rodar

Basta abrir `index.html` no navegador (duplo clique). No Windows, o atalho
`iniciar-jogo.bat` faz o mesmo.

- **A história** reabre a abertura em três quadros, a qualquer momento.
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

1. Aplicar as referências visuais do menu e do mapa quando estiverem disponíveis.
2. Criar a segunda Florauna (Orquídea Negra Serpente) e o sistema de sinergia.
3. Transformar o treino da Cidade Tecnológica em fases com progressão.
4. Conectar as fases da Ponte Agachuriçal ao mapa.
5. Adicionar áudio, efeitos e animações de conclusão de fase.
