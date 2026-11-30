/*
 * Batalha: campo 9x5, ciclo de energia e defesa com a Árvore-Coruja de Maçã.
 * Sóis → eletricidade → cápsulas; a segunda função da máquina forja Sóis Fortes.
 */
(function (global) {
  'use strict';

  const P2M = (global.P2M = global.P2M || {});
  const E = P2M.engine;
  const T = P2M.theme;
  const PALETTE = T.PALETTE;
  const { GameButton, drawPanel, openModal, showToast } = P2M.ui;
  const {
    buildAppleOwlTree,
    buildAppleProjectile,
    buildCarniceiro,
    buildSeedProjectile,
    buildSunflower,
  } = P2M.art;

  const COLS = 9;
  const ROWS = 5;
  const CELL = 92;
  const GRID_X = 560;
  const GRID_Y = 306;

  const PLACE_COLS = 3;

  const SOLS_POR_ELETRICIDADE = 5;
  const CUSTO_SOL_FORTE = 4;
  const CUSTO_CAPSULA = 1;

  const MAX_ONDA = 3;
  const VIDAS_INICIAIS = 3;

  class BattleScene extends E.Scene {
    constructor() {
      super(T.SCENES.battle);
    }

    create() {
      this.enemies = [];
      this.plants = [];
      this.sols = 0;
      this.electricity = 0;
      this.strongSols = 0;
      this.capsules = 4;
      this.lives = VIDAS_INICIAIS;
      this.waveIndex = 0;
      this.pendingSpawns = 0;
      this.waveGuard = false;
      this.over = false;
      this.placing = false;
      this.pendingRefund = false;
      this.ghost = null;
      this.capsuleButtons = [];

      this.cameras.main.fadeIn(320, 6, 16, 26);

      this.buildBackground();
      this.buildGrid();
      this.buildHeader();
      this.buildSunflowerPanel();
      this.buildEnergyPanel();
      this.buildCapsulePanel();
      this.buildHint();

      this.input.keyboard.on('keydown-ESC', () => this.cancelPlacement());
      this.input.on('pointermove', (pointer) => {
        if (this.placing) this.moveGhost(pointer.x, pointer.y);
      });
      this.input.on('pointerdown', (pointer) => {
        if (this.placing && !pointer.target) this.tryPlace(pointer.x, pointer.y);
      });

      this.refreshHud();

      this.time.addEvent({ delay: 4200, loop: true, callback: () => this.spawnSol() });
      this.time.delayedCall(900, () => this.spawnSol());

      this.time.addEvent({ delay: 600, loop: true, callback: () => this.checkWave() });

      this.time.delayedCall(700, () => this.startWave());
    }

    // ---------------------------------------------------------------- cenário

    buildBackground() {
      const g = this.add.graphics();
      const W = T.GAME_WIDTH;

      g.fillGradientStyle(0x0b2233, 0x0b2233, 0x050d15, 0x050d15, 1);
      g.fillRect(0, 0, W, T.GAME_HEIGHT);

      g.fillStyle(PALETTE.teal, 0.05);
      g.fillEllipse(300, 300, 640, 340);
      g.fillStyle(PALETTE.magma, 0.05);
      g.fillEllipse(1330, 700, 700, 360);

      for (let i = 0; i < 60; i += 1) {
        g.fillStyle(0xffffff, E.FloatBetween(0.05, 0.25));
        g.fillCircle(E.Between(10, W - 10), E.Between(10, 600), E.FloatBetween(0.6, 1.6));
      }
    }

    buildGrid() {
      const g = this.add.graphics().setDepth(1);

      drawPanel(g, GRID_X - 18, GRID_Y - 18, COLS * CELL + 36, ROWS * CELL + 36, {
        radius: 26,
        glowAlpha: 0.1,
        fillAlpha: 0.9,
      });

      for (let row = 0; row < ROWS; row += 1) {
        for (let col = 0; col < COLS; col += 1) {
          const x = GRID_X + col * CELL;
          const y = GRID_Y + row * CELL;
          const defesa = col < PLACE_COLS;

          g.fillStyle(defesa ? 0x123a3d : 0x121f2b, 0.85);
          g.fillRoundedRect(x + 3, y + 3, CELL - 6, CELL - 6, 12);

          g.lineStyle(1, defesa ? PALETTE.teal : PALETTE.line, defesa ? 0.35 : 0.22);
          g.strokeRoundedRect(x + 3, y + 3, CELL - 6, CELL - 6, 12);

          if (defesa) {
            g.fillStyle(PALETTE.teal, 0.04);
            g.fillRoundedRect(x + 8, y + 8, CELL - 16, CELL - 16, 10);
          }
        }
      }

      g.fillStyle(PALETTE.teal, 0.05);
      g.fillRoundedRect(GRID_X + 4, GRID_Y + 4, PLACE_COLS * CELL - 8, ROWS * CELL - 8, 14);
      g.lineStyle(2, PALETTE.teal, 0.35);
      g.strokeRoundedRect(GRID_X + 4, GRID_Y + 4, PLACE_COLS * CELL - 8, ROWS * CELL - 8, 14);

      this.add
        .text(
          GRID_X + (PLACE_COLS * CELL) / 2,
          GRID_Y + ROWS * CELL + 16,
          'ÁREA DE PLANTIO',
          Object.assign(T.textStyle(11, PALETTE.tealSoft), { fontStyle: 'bold' }),
        )
        .setOrigin(0.5, 0)
        .setDepth(2)
        .setAlpha(0.8);

      this.add
        .text(
          GRID_X + (COLS * CELL) / 2 + 60,
          GRID_Y + ROWS * CELL + 16,
          '← CARNICEIROS DE MAGMA',
          Object.assign(T.textStyle(11, PALETTE.magmaSoft), { fontStyle: 'bold' }),
        )
        .setOrigin(0.5, 0)
        .setDepth(2)
        .setAlpha(0.8);
    }

    buildHeader() {
      new GameButton(this, 112, 56, {
        width: 168,
        height: 52,
        label: '‹ Mapa',
        variant: 'ghost',
        fontSize: 19,
        onClick: () => {
          this.cameras.main.fadeOut(200, 6, 16, 26);
          this.time.delayedCall(210, () => this.scene.start(T.SCENES.map));
        },
      }).setDepth(50);

      this.add
        .text(T.GAME_WIDTH / 2 - 120, 42, 'Campo de Batalha', T.titleStyle(32, PALETTE.ivory))
        .setOrigin(0.5)
        .setDepth(50);
      this.add
        .text(
          T.GAME_WIDTH / 2 - 120,
          76,
          'Cidade Tecnológica · treino com a Árvore-Coruja de Maçã',
          T.textStyle(14, PALETTE.mist),
        )
        .setOrigin(0.5)
        .setDepth(50);

      this.hudWave = this.add
        .text(
          1290,
          46,
          'Onda 0 / 3',
          Object.assign(T.titleStyle(20, PALETTE.goldSoft), { fontStyle: 'bold' }),
        )
        .setOrigin(0.5)
        .setDepth(50);

      this.hudLives = this.add
        .text(1290, 76, 'Vidas: 3', T.textStyle(14, PALETTE.mist))
        .setOrigin(0.5)
        .setDepth(50);
    }

    buildSunflowerPanel() {
      const g = this.add.graphics().setDepth(2);
      drawPanel(g, 60, 116, 460, 168, { radius: 22, glowAlpha: 0.07 });

      this.add
        .text(88, 134, 'GIRASSÓIS', Object.assign(T.textStyle(12, PALETTE.goldSoft), { fontStyle: 'bold' }))
        .setDepth(3);
      this.add
        .text(88, 154, 'produzem Sóis no campo', T.textStyle(12, PALETTE.mist))
        .setDepth(3)
        .setAlpha(0.8);

      buildSunflower(this, 190, 226, 0.72).setDepth(3);
      buildSunflower(this, 380, 226, 0.72).setDepth(3);
    }

    buildEnergyPanel() {
      const g = this.add.graphics().setDepth(2);
      drawPanel(g, 60, 300, 460, 280, { radius: 22, glowAlpha: 0.08 });

      this.add
        .text(
          88,
          322,
          'MÁQUINA DE ENERGIA',
          Object.assign(T.textStyle(12, PALETTE.tealSoft), { fontStyle: 'bold' }),
        )
        .setDepth(3);

      this.hudSols = this.add
        .text(88, 348, 'Sóis: 0', Object.assign(T.titleStyle(20, PALETTE.goldSoft), { fontStyle: 'bold' }))
        .setDepth(3);
      this.hudElectricity = this.add
        .text(
          88,
          382,
          'Eletricidade: 0',
          Object.assign(T.titleStyle(18, PALETTE.tealSoft), { fontStyle: 'bold' }),
        )
        .setDepth(3);
      this.hudStrong = this.add
        .text(88, 414, 'Sóis Fortes: 0', T.textStyle(15, PALETTE.orchidSoft))
        .setDepth(3);

      this.convertButton = new GameButton(this, 290, 478, {
        width: 404,
        height: 50,
        label: 'Converter ' + SOLS_POR_ELETRICIDADE + ' Sóis → 1 eletricidade',
        fontSize: 17,
        onClick: () => this.convertSols(),
      });
      this.convertButton.setDepth(3);

      this.strongButton = new GameButton(this, 290, 544, {
        width: 404,
        height: 50,
        label: 'Forjar Sol Forte (' + CUSTO_SOL_FORTE + ' eletricidade)',
        variant: 'gold',
        fontSize: 17,
        onClick: () => this.forgeStrongSol(),
      });
      this.strongButton.setDepth(3);
    }

    buildCapsulePanel() {
      const g = this.add.graphics().setDepth(2);
      drawPanel(g, 60, 596, 460, 208, { radius: 22, glowAlpha: 0.07 });

      this.add
        .text(
          88,
          616,
          'CÁPSULAS DE FLORAUNA',
          Object.assign(T.textStyle(12, PALETTE.orchidSoft), { fontStyle: 'bold' }),
        )
        .setDepth(3);

      this.capsuleButtons = [];
      for (let i = 0; i < 4; i += 1) {
        const coluna = i % 2;
        const linha = Math.floor(i / 2);
        const button = new GameButton(this, 170 + coluna * 230, 668 + linha * 54, {
          width: 210,
          height: 46,
          label: 'Abrir cápsula',
          variant: 'ghost',
          fontSize: 16,
          onClick: () => this.openCapsule(),
        });
        button.setDepth(3);
        this.capsuleButtons.push(button);
      }

      this.add
        .text(88, 778, 'Cada cápsula entrega uma Árvore-Coruja de Maçã.', {
          ...T.textStyle(12, PALETTE.mist),
          wordWrap: { width: 410, useAdvancedWrap: true },
        })
        .setDepth(3)
        .setAlpha(0.85);
    }

    buildHint() {
      this.add
        .text(
          T.GAME_WIDTH / 2,
          872,
          'Clique nos Sóis dourados para coletar · Maçãs atingem os inimigos da mesma linha · Sementes causam dano extra',
          T.textStyle(13, PALETTE.mist),
        )
        .setOrigin(0.5)
        .setDepth(40)
        .setAlpha(0.65);
    }

    // ------------------------------------------------------------ energia/Sóis

    spawnSol() {
      if (this.over) return;

      const x = E.Between(GRID_X + 40, GRID_X + COLS * CELL - 40);
      const y = E.Between(GRID_Y + 40, GRID_Y + ROWS * CELL - 40);

      const container = this.add.container(x, y).setDepth(35);

      const g = this.add.graphics();
      g.fillStyle(PALETTE.gold, 0.16);
      g.fillCircle(0, 0, 26);
      g.fillStyle(PALETTE.gold, 0.24);
      g.fillCircle(0, 0, 18);
      g.fillStyle(PALETTE.goldSoft, 1);
      g.fillCircle(0, 0, 12);
      g.fillStyle(0xffffff, 0.7);
      g.fillCircle(-4, -4, 4);
      container.add(g);

      container.setSize(56, 56);
      container.setInteractive(new E.Circle(0, 0, 28), E.Circle.Contains);
      container.setCursor('pointer');

      this.tweens.add({
        targets: container,
        y: y - 10,
        duration: 1300,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });

      const life = this.time.delayedCall(9000, () => {
        if (!container.active) return;
        this.tweens.add({
          targets: container,
          alpha: 0,
          scale: 0.6,
          duration: 260,
          onComplete: () => container.destroy(true),
        });
      });

      container.on('pointerup', () => {
        if (!container.active) return;
        life.remove();
        this.collectSol(container);
      });
    }

    collectSol(container) {
      this.sols += 1;
      this.refreshHud();

      this.tweens.killTweensOf(container);

      this.tweens.add({
        targets: container,
        x: 100,
        y: 348,
        scale: 0.4,
        alpha: 0.2,
        duration: 320,
        ease: 'Quad.easeIn',
        onComplete: () => container.destroy(true),
      });
    }

    convertSols() {
      if (this.sols < SOLS_POR_ELETRICIDADE) {
        showToast(
          this,
          'Faltam Sóis: você tem ' + this.sols + ' de ' + SOLS_POR_ELETRICIDADE + '.',
          PALETTE.gold,
        );
        return;
      }
      this.sols -= SOLS_POR_ELETRICIDADE;
      this.electricity += 1;
      this.refreshHud();
      showToast(this, 'A máquina transformou os Sóis em eletricidade.', PALETTE.teal);
    }

    forgeStrongSol() {
      if (this.electricity < CUSTO_SOL_FORTE) {
        showToast(this, 'Precisa de ' + CUSTO_SOL_FORTE + ' de eletricidade.', PALETTE.gold);
        return;
      }
      this.electricity -= CUSTO_SOL_FORTE;
      this.strongSols += 1;
      this.refreshHud();
      showToast(this, 'Sol Forte pronto: clique numa Florauna para aprimorar.', PALETTE.orchid);
    }

    openCapsule() {
      if (this.capsules <= 0) {
        showToast(this, 'Não há mais cápsulas nesta batalha.', PALETTE.gold);
        return;
      }
      if (this.electricity < CUSTO_CAPSULA) {
        showToast(this, 'A cápsula precisa de 1 eletricidade. Converta Sóis primeiro.', PALETTE.gold);
        return;
      }

      this.electricity -= CUSTO_CAPSULA;
      this.capsules -= 1;
      this.refreshHud();
      this.startPlacement();
    }

    // -------------------------------------------------------------- posicionar

    startPlacement() {
      this.cancelPlacement();
      this.placing = true;
      this.pendingRefund = true;

      this.ghost = buildAppleOwlTree(this, GRID_X + CELL / 2, this.rowY(2), 0.52)
        .setDepth(30)
        .setAlpha(0.55);

      showToast(this, 'Escolha uma célula verde para plantar a Florauna.', PALETTE.teal);
    }

    moveGhost(x, y) {
      if (!this.ghost) return;
      const cell = this.cellAt(x, y);
      if (!cell) return;
      this.ghost.setPosition(this.colX(cell.col), this.rowY(cell.row));
      this.ghost.setAlpha(this.canPlace(cell.col, cell.row) ? 0.6 : 0.25);
    }

    tryPlace(x, y) {
      const cell = this.cellAt(x, y);
      if (!cell) return;

      if (!this.canPlace(cell.col, cell.row)) {
        showToast(this, 'Só é possível plantar nas colunas verdes, em células vazias.', PALETTE.gold);
        return;
      }

      this.pendingRefund = false;
      this.cancelPlacement();
      this.addPlant(cell.col, cell.row);
    }

    cancelPlacement() {
      if (this.placing && this.pendingRefund) {
        this.capsules += 1;
        this.electricity += CUSTO_CAPSULA;
        this.refreshHud();
      }
      this.pendingRefund = false;
      this.placing = false;
      if (this.ghost) this.ghost.destroy(true);
      this.ghost = null;
    }

    canPlace(col, row) {
      if (col < 0 || col >= PLACE_COLS || row < 0 || row >= ROWS) return false;
      return !this.plants.some((p) => p.alive && p.col === col && p.row === row);
    }

    addPlant(col, row) {
      const x = this.colX(col);
      const y = this.rowY(row);
      const obj = buildAppleOwlTree(this, x, y, 0.52).setDepth(15);

      const bar = this.add.graphics().setDepth(16);

      const plant = {
        obj,
        bar,
        row,
        col,
        hp: 100,
        maxHp: 100,
        cd: 700,
        level: 0,
        alive: true,
      };
      this.plants.push(plant);

      obj.setSize(80, 100);
      obj.setInteractive(new E.Rectangle(-40, -50, 80, 100), E.Rectangle.Contains);
      obj.setCursor('pointer');
      obj.on('pointerup', () => this.onPlantClick(plant));

      obj.setScale(0.2);
      this.tweens.add({ targets: obj, scale: 0.52, duration: 260, ease: 'Back.easeOut' });

      this.drawPlantBar(plant);
    }

    onPlantClick(plant) {
      if (!plant.alive || this.over) return;

      if (this.strongSols <= 0) {
        showToast(
          this,
          'Árvore-Coruja nível ' +
            (plant.level + 1) +
            ' · vida ' +
            Math.max(0, Math.round(plant.hp)) +
            '/' +
            plant.maxHp,
          PALETTE.teal,
        );
        return;
      }

      this.strongSols -= 1;
      plant.level += 1;
      plant.maxHp += 40;
      plant.hp = plant.maxHp;
      this.refreshHud();
      this.drawPlantBar(plant);

      this.tweens.add({
        targets: plant.obj,
        scale: 0.52 * 1.14,
        duration: 160,
        yoyo: true,
        ease: 'Quad.easeOut',
      });

      showToast(this, 'Florauna aprimorada! Nível ' + (plant.level + 1) + '.', PALETTE.orchid);
    }

    // ------------------------------------------------------------------ ondas

    startWave() {
      if (this.over) return;

      this.waveIndex += 1;
      this.refreshHud();

      const total = 1 + this.waveIndex * 2;
      this.pendingSpawns = total;

      for (let i = 0; i < total; i += 1) {
        this.time.delayedCall(600 + i * 850, () => {
          this.pendingSpawns = Math.max(0, this.pendingSpawns - 1);
          if (this.over) return;
          this.spawnEnemy(E.Between(0, ROWS - 1));
        });
      }

      showToast(this, 'Onda ' + this.waveIndex + ' de ' + MAX_ONDA + ' chegando!', PALETTE.magma);
    }

    checkWave() {
      if (this.over || this.waveGuard) return;
      if (this.pendingSpawns > 0) return;
      if (this.enemies.some((e) => e.alive)) return;
      if (this.waveIndex === 0) return;

      this.waveGuard = true;

      if (this.waveIndex >= MAX_ONDA) {
        this.time.delayedCall(700, () => this.finish(true));
        return;
      }

      this.time.delayedCall(1800, () => {
        this.waveGuard = false;
        this.startWave();
      });
    }

    spawnEnemy(row) {
      const x = GRID_X + COLS * CELL + 30;
      const obj = buildCarniceiro(this, x, this.rowY(row), 0.5).setDepth(20);
      const bar = this.add.graphics().setDepth(21);

      const enemy = {
        obj,
        bar,
        row,
        x,
        hp: 55 + this.waveIndex * 12,
        maxHp: 55 + this.waveIndex * 12,
        speed: 24 + this.waveIndex * 4,
        attackCd: 0.6,
        alive: true,
      };
      this.enemies.push(enemy);
      this.drawEnemyBar(enemy);

      obj.setAlpha(0);
      this.tweens.add({ targets: obj, alpha: 1, duration: 260 });
    }

    // ----------------------------------------------------------------- combate

    update(_time, delta) {
      if (this.over) return;
      const dt = delta / 1000;

      for (const enemy of this.enemies) {
        if (!enemy.alive) continue;

        const target = this.plants.find(
          (p) =>
            p.alive &&
            p.row === enemy.row &&
            this.colX(p.col) < enemy.x + 6 &&
            enemy.x - this.colX(p.col) < 40,
        );

        if (target) {
          enemy.attackCd -= dt;
          if (enemy.attackCd <= 0) {
            enemy.attackCd = 1;
            this.damagePlant(target, 9);
            this.tweens.add({
              targets: enemy.obj,
              x: enemy.x - 8,
              duration: 90,
              yoyo: true,
              ease: 'Quad.easeOut',
            });
          }
        } else {
          enemy.x -= enemy.speed * dt;
          enemy.obj.x = enemy.x;
          enemy.bar.setPosition(enemy.x, this.rowY(enemy.row) - 62);
        }

        if (enemy.x < GRID_X - 20) this.leak(enemy);
      }

      for (const plant of this.plants) {
        if (!plant.alive) continue;
        plant.cd -= delta;
        if (plant.cd > 0) continue;

        const inRange = this.enemies.some(
          (e) =>
            e.alive &&
            e.row === plant.row &&
            e.x > this.colX(plant.col) - 40 &&
            e.x < this.colX(plant.col) + 200,
        );
        if (inRange) this.plantAttack(plant);
      }
    }

    plantAttack(plant) {
      plant.cd = 2600 - plant.level * 200;

      const originX = this.colX(plant.col);
      const originY = this.rowY(plant.row) - 18;

      this.tweens.add({
        targets: plant.obj,
        scaleX: 0.58,
        scaleY: 0.46,
        duration: 130,
        yoyo: true,
        ease: 'Quad.easeOut',
      });

      const targets = this.enemies.filter(
        (e) => e.alive && e.row === plant.row && Math.abs(e.x - originX) < 200,
      );

      for (let i = 0; i < 5; i += 1) {
        const apple = buildAppleProjectile(this, originX, originY).setDepth(30);
        const tx = originX + E.Between(60, 180);
        const ty = originY + E.Between(-70, 60);
        this.tweens.add({
          targets: apple,
          x: tx,
          y: ty,
          duration: 260,
          ease: 'Quad.easeOut',
          onComplete: () => apple.destroy(true),
        });
      }

      const appleDamage = 22 + plant.level * 10;
      const seedDamage = 8 + plant.level * 4;

      this.time.delayedCall(270, () => {
        if (!plant.alive || this.over) return;
        for (const enemy of targets) {
          if (enemy.alive) this.damageEnemy(enemy, appleDamage);
        }

        this.time.delayedCall(170, () => {
          if (!plant.alive || this.over) return;
          for (const enemy of targets) {
            if (!enemy.alive) continue;
            const seed = buildSeedProjectile(this, enemy.x - 10, this.rowY(enemy.row) - 10).setDepth(30);
            this.tweens.add({
              targets: seed,
              x: enemy.x,
              y: this.rowY(enemy.row) - 20,
              duration: 140,
              onComplete: () => seed.destroy(),
            });
            this.damageEnemy(enemy, seedDamage);
          }
        });
      });
    }

    damageEnemy(enemy, damage) {
      if (!enemy.alive) return;
      enemy.hp -= damage;
      this.drawEnemyBar(enemy);

      enemy.obj.setAlpha(0.65);
      this.tweens.add({ targets: enemy.obj, alpha: 1, duration: 120 });

      if (enemy.hp <= 0) this.killEnemy(enemy);
    }

    killEnemy(enemy) {
      enemy.alive = false;
      enemy.bar.destroy();

      this.tweens.add({
        targets: enemy.obj,
        alpha: 0,
        scale: 0.3,
        angle: E.Between(-40, 40),
        duration: 280,
        ease: 'Quad.easeIn',
        onComplete: () => enemy.obj.destroy(true),
      });

      this.effectsBurst(enemy.x, this.rowY(enemy.row) - 14, PALETTE.magmaSoft);
    }

    damagePlant(plant, damage) {
      if (!plant.alive) return;
      plant.hp -= damage;
      this.drawPlantBar(plant);

      plant.obj.setAlpha(0.7);
      this.tweens.add({ targets: plant.obj, alpha: 1, duration: 110 });

      if (plant.hp <= 0) {
        plant.alive = false;
        plant.bar.destroy();
        this.effectsBurst(this.colX(plant.col), this.rowY(plant.row), PALETTE.moss);
        this.tweens.add({
          targets: plant.obj,
          alpha: 0,
          scale: 0.2,
          duration: 260,
          onComplete: () => plant.obj.destroy(true),
        });
        showToast(this, 'Uma Florauna caiu.', PALETTE.magmaSoft);
      }
    }

    leak(enemy) {
      enemy.alive = false;
      enemy.bar.destroy();
      enemy.obj.destroy(true);

      this.lives -= 1;
      this.refreshHud();
      this.cameras.main.shake(180, 0.006);

      if (this.lives <= 0) {
        this.finish(false);
        return;
      }
      showToast(this, 'Um Carniceiro passou! Vidas restantes: ' + this.lives + '.', PALETTE.magma);
    }

    effectsBurst(x, y, color) {
      for (let i = 0; i < 8; i += 1) {
        const dot = this.add.circle(x, y, E.FloatBetween(2, 4), color, 0.9).setDepth(31);
        this.tweens.add({
          targets: dot,
          x: x + E.Between(-50, 50),
          y: y + E.Between(-40, 40),
          alpha: 0,
          duration: E.Between(320, 520),
          onComplete: () => dot.destroy(),
        });
      }
    }

    finish(victory) {
      if (this.over) return;
      this.over = true;
      this.cancelPlacement();

      openModal(this, 660, 420, (body, close) => {
        body.add(
          this.add
            .text(
              0,
              -120,
              victory ? 'Onda contida!' : 'O campo caiu',
              T.titleStyle(32, victory ? PALETTE.goldSoft : PALETTE.magmaSoft),
            )
            .setOrigin(0.5),
        );

        body.add(
          this.add
            .text(
              0,
              -40,
              victory
                ? 'As três ondas de Carniceiros de Magma foram derrotadas. A Árvore-Coruja de Maçã provou seu valor.'
                : 'Os Carniceiros atravessaram a defesa. Ajuste o posicionamento das Floraunas e tente de novo.',
              Object.assign(T.textStyle(17, PALETTE.ivory), {
                wordWrap: { width: 520, useAdvancedWrap: true },
                align: 'center',
                lineSpacing: 6,
              }),
            )
            .setOrigin(0.5, 0),
        );

        body.add(
          new GameButton(this, -130, 120, {
            width: 240,
            height: 54,
            label: 'Jogar de novo',
            fontSize: 19,
            onClick: () => {
              close();
              this.scene.restart();
            },
          }),
        );

        body.add(
          new GameButton(this, 130, 120, {
            width: 240,
            height: 54,
            label: 'Voltar ao mapa',
            variant: 'ghost',
            fontSize: 19,
            onClick: () => {
              close();
              this.scene.start(T.SCENES.map);
            },
          }),
        );
      });
    }

    // -------------------------------------------------------------------- HUD

    refreshHud() {
      if (this.hudSols) this.hudSols.setText('Sóis: ' + this.sols);
      if (this.hudElectricity) this.hudElectricity.setText('Eletricidade: ' + this.electricity);
      if (this.hudStrong) this.hudStrong.setText('Sóis Fortes: ' + this.strongSols);
      if (this.hudWave) this.hudWave.setText('Onda ' + Math.min(this.waveIndex, MAX_ONDA) + ' / ' + MAX_ONDA);
      if (this.hudLives) this.hudLives.setText('Vidas: ' + Math.max(0, this.lives));

      if (this.convertButton) this.convertButton.setDisabled(this.sols < SOLS_POR_ELETRICIDADE);
      if (this.strongButton) this.strongButton.setDisabled(this.electricity < CUSTO_SOL_FORTE);

      this.capsuleButtons.forEach((button, index) => {
        const disponivel = index < this.capsules;
        button.setDisabled(!disponivel || this.electricity < CUSTO_CAPSULA);
        button.setLabel(disponivel ? 'Abrir cápsula (' + CUSTO_CAPSULA + ' ⚡)' : 'Cápsula usada');
      });
    }

    drawEnemyBar(enemy) {
      const g = enemy.bar;
      const w = 54;
      const ratio = E.clamp(enemy.hp / enemy.maxHp, 0, 1);

      g.clear();
      g.fillStyle(0x04121a, 0.85);
      g.fillRoundedRect(-w / 2, 0, w, 7, 3.5);
      g.fillStyle(ratio > 0.5 ? PALETTE.magma : PALETTE.magmaSoft, 1);
      g.fillRoundedRect(-w / 2, 0, Math.max(2, w * ratio), 7, 3.5);
      g.setPosition(enemy.x, this.rowY(enemy.row) - 62);
    }

    drawPlantBar(plant) {
      const g = plant.bar;
      const w = 56;
      const ratio = E.clamp(plant.hp / plant.maxHp, 0, 1);

      g.clear();
      g.fillStyle(0x04121a, 0.85);
      g.fillRoundedRect(-w / 2, 0, w, 7, 3.5);
      g.fillStyle(ratio > 0.35 ? PALETTE.moss : PALETTE.gold, 1);
      g.fillRoundedRect(-w / 2, 0, Math.max(2, w * ratio), 7, 3.5);
      g.setPosition(this.colX(plant.col), this.rowY(plant.row) + 34);
    }

    // -------------------------------------------------------------- geometria

    colX(col) {
      return GRID_X + (col + 0.5) * CELL;
    }

    rowY(row) {
      return GRID_Y + (row + 0.5) * CELL;
    }

    cellAt(x, y) {
      const col = Math.floor((x - GRID_X) / CELL);
      const row = Math.floor((y - GRID_Y) / CELL);
      if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return null;
      return { col, row };
    }
  }

  P2M.scenes = P2M.scenes || {};
  P2M.scenes.battle = BattleScene;
})(window);
