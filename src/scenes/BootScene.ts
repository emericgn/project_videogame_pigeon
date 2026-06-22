import Phaser from 'phaser';
import {
  advanceCrumbCourier,
  createInitialQuestState,
  getObjectiveText,
} from '../game/questState';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('boot');
  }

  create(): void {
    const { width, height } = this.scale;
    const activeState = advanceCrumbCourier(createInitialQuestState(), 'accept');

    this.cameras.main.setBackgroundColor('#223047');

    this.add.rectangle(width / 2, height / 2 + 112, 620, 96, 0x3f6f5d);
    this.add.rectangle(width / 2, height / 2 + 158, 620, 18, 0x28483f);
    this.add.rectangle(width / 2, height / 2 - 50, 680, 210, 0xf2d6a2);
    this.add.rectangle(width / 2, height / 2 - 150, 680, 20, 0xb95845);

    this.add.text(width / 2, 86, 'Paris Pigeon Adventure', {
      color: '#fff8e8',
      fontFamily: 'Arial, Helvetica, sans-serif',
      fontSize: '42px',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    this.add.text(width / 2, 146, 'Rue des Miettes', {
      color: '#223047',
      fontFamily: 'Arial, Helvetica, sans-serif',
      fontSize: '20px',
    }).setOrigin(0.5);

    this.add.ellipse(width / 2, height / 2 + 24, 90, 58, 0x7f8794);
    this.add.ellipse(width / 2 + 34, height / 2 - 4, 46, 38, 0x9aa3ad);
    this.add.triangle(
      width / 2 + 64,
      height / 2 - 4,
      0,
      0,
      28,
      10,
      0,
      20,
      0xd7a13b,
    );
    this.add.circle(width / 2 + 44, height / 2 - 10, 4, 0x152033);
    this.add.ellipse(width / 2 - 6, height / 2 + 18, 52, 26, 0x65707f);
    this.add.line(
      width / 2 - 22,
      height / 2 + 54,
      0,
      0,
      -14,
      30,
      0x2a2526,
    ).setLineWidth(3);
    this.add.line(
      width / 2 + 18,
      height / 2 + 54,
      0,
      0,
      14,
      30,
      0x2a2526,
    ).setLineWidth(3);

    this.add.text(width / 2, height - 86, getObjectiveText(activeState), {
      align: 'center',
      backgroundColor: '#152033',
      color: '#fff8e8',
      fixedWidth: 720,
      fontFamily: 'Arial, Helvetica, sans-serif',
      fontSize: '22px',
      padding: { x: 18, y: 12 },
      wordWrap: { width: 680 },
    }).setOrigin(0.5);
  }
}
