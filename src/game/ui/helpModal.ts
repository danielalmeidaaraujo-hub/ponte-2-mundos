import Phaser from 'phaser';
import { PALETTE, textStyle, titleStyle } from '../theme';
import { GameButton, openModal } from './widgets';

/** Explica o ciclo de energia definido no documento de design. */
export function openHelpModal(scene: Phaser.Scene): void {
  openModal(scene, 800, 680, (body, close) => {
    body.add(scene.add.text(0, -252, 'Como funciona', titleStyle(34, PALETTE.ivory)).setOrigin(0.5));
    body.add(
      scene.add
        .text(0, -206, 'O ciclo de energia das Floraunas', textStyle(17, PALETTE.mist))
        .setOrigin(0.5),
    );

    const steps = [
      'Os girassóis produzem Sóis.',
      'Você coleta os Sóis no campo.',
      'A máquina de energia transforma os Sóis em eletricidade.',
      'A eletricidade abre cápsulas que contêm Floraunas.',
    ];

    steps.forEach((step, index) => {
      const y = -140 + index * 76;

      const badge = scene.add.graphics();
      badge.fillStyle(PALETTE.teal, 0.16);
      badge.fillCircle(-300, y + 10, 22);
      badge.lineStyle(2, PALETTE.teal, 0.7);
      badge.strokeCircle(-300, y + 10, 22);
      body.add(badge);
      body.add(
        scene.add
          .text(-300, y + 10, String(index + 1), titleStyle(20, PALETTE.tealSoft))
          .setOrigin(0.5),
      );
      body.add(
        scene.add.text(-258, y, step, {
          ...textStyle(19, PALETTE.ivory),
          wordWrap: { width: 520, useAdvancedWrap: true },
          lineSpacing: 4,
        }),
      );
    });

    body.add(
      scene.add
        .text(
          0,
          196,
          'Uma segunda função da máquina produz um Sol mais forte, usado para aprimorar as Floraunas.',
          {
            ...textStyle(15, PALETTE.goldSoft),
            wordWrap: { width: 640, useAdvancedWrap: true },
            align: 'center',
          },
        )
        .setOrigin(0.5, 0),
    );

    body.add(
      scene.add
        .text(0, 258, 'Este sistema ainda não está jogável neste protótipo.', textStyle(13, PALETTE.mist))
        .setOrigin(0.5)
        .setAlpha(0.7),
    );

    body.add(
      new GameButton(scene, 0, 300, {
        width: 220,
        height: 52,
        label: 'Entendi',
        fontSize: 19,
        onClick: close,
      }),
    );
  });
}
