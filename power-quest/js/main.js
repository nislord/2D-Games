// Phaser 3 Game Configuration & Bootstrap
(function () {
  const config = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: 960,
    height: 600,
    pixelArt: true,
    roundPixels: true,
    backgroundColor: '#050816',
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { y: 980 },
        debug: false
      }
    },
    scene: [MenuScene, GameScene, UpgradeScene]
  };

  window.PowerQuestGame = new Phaser.Game(config);
})();
