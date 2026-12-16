// Startpunkt des Spiels
const config = {
  type: Phaser.AUTO,
  parent: 'game',
  width: GAME_W,
  height: GAME_H,
  backgroundColor: '#1f2430',
  physics: { default: 'arcade', arcade: { debug: false } },
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  input: { activePointers: 2 },
  scene: [
    BootScene, MenuScene, GameScene,
    PizzaPrepScene, CarRepairScene, DoorInstallScene, LaptopScene,
    SummaryScene, ShopScene, PauseScene, HelpScene,
  ],
};

window.game = new Phaser.Game(config);
