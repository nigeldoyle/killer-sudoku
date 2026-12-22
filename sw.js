// Offline cache for the Puzzles app. Bump VERSION when files change.
const VERSION = 'puzzles-v10';
const FILES = ['./', './index.html', './balance.html', './futoshiki.html', './queens.html', './nonogram.html', './akari.html', './hashi.html', './numberlink.html', './minesweeper.html', './hangman.html', './dots.html', './chess.html', './chessdoku.html', './simplechessdoku.html', './numbersums.html', './chess/chess.js', './chess/stockfish-19-lite-single.js', './chess/stockfish-19-lite-single.wasm', './games.js', './solver.js', './common.css', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => (k.startsWith('puzzles-') || k.startsWith('ks-')) && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Network first (so updates arrive when online), cache fallback when offline
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(r => {
      const copy = r.clone();
      caches.open(VERSION).then(c => c.put(e.request, copy));
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(m => m || caches.match('./index.html')))
  );
});
