// Lightweight module bootstrapper so the entry bundle stays small and code-splits heavy subsystems cleanly.
Promise.all([
  import('../config/player.tier4.config.js'),
  import('../config/player.tier5.config.js'),
  import('../ui/uiShop.js'),
  import('../ui/uiEvolutionTree.js'),
  import('../entities/weapons.js'),
  import('../entities/allyTank.js'),
  import('./audio.js')
])
  .then(() => import('./main.js'))
  .catch((err) => {
    console.error('[BOOT] Failed to load application modules:', err);
  });
