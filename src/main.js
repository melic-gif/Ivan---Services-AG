// Startpunkt des Spiels
const config = {
  type: Phaser.AUTO,
  parent: 'game',
  width: GAME_W * HD,       // doppelte Auflösung → scharfe Grafik
  height: GAME_H * HD,
  backgroundColor: '#1f2430',
  physics: { default: 'arcade', arcade: { debug: false } },
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  input: { activePointers: 2 },
  scene: [
    BootScene, MenuScene, GameScene,
    PizzaPrepScene, CarRepairScene, DoorInstallScene, LaptopScene, CleanSpotScene,
    SummaryScene, ShopScene, PauseScene, ConfirmScene, HelpScene, TasksScene,
  ],
};

// Zuerst die Schrift laden, dann starten
let started = false;
function startGame() {
  if (started) return;   // (window.game wäre sonst das <div id="game">)
  started = true;
  window.game = new Phaser.Game(config);
}
const fontsReady = (document.fonts && document.fonts.load)
  ? Promise.all([document.fonts.load('500 16px Fredoka'), document.fonts.load('700 16px Fredoka')])
  : Promise.resolve();
Promise.race([fontsReady, new Promise((r) => setTimeout(r, 2500))]).then(startGame, startGame);
