// Shared helpers for the Puzzles app: game switcher, storage, timer, win dialog.
const GAMES = [
  ['index.html', 'Killer Sudoku'],
  ['balance.html', 'Balance'],
  ['futoshiki.html', 'Futoshiki'],
  ['queens.html', 'Queens'],
  ['nonogram.html', 'Nonograms'],
  ['akari.html', 'Light Up'],
  ['hashi.html', 'Bridges'],
  ['numberlink.html', 'Numberlink'],
  ['minesweeper.html', 'Minesweeper'],
  ['hangman.html', 'Hangman'],
  ['dots.html', 'Dots and Boxes'],
  ['chess.html', 'Chess'],
  ['chessdoku.html', 'Chessdoku'],
  ['simplechessdoku.html', 'Simple Chessdoku'],
  ['numbersums.html', 'Number Sums'],
];
const HERE = location.pathname.split('/').pop() || 'index.html';
try { localStorage.setItem('puzzles-last', HERE); sessionStorage.setItem('puzzles-nav', '1'); } catch (e) {}

document.addEventListener('DOMContentLoaded', () => {
  const s = document.getElementById('game');
  if (s) {
    s.innerHTML = GAMES.map(([f, n]) => `<option value="${f}"${f === HERE ? ' selected' : ''}>${n}</option>`).join('');
    s.onchange = () => { location.href = s.value; };
  }
});
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}

const rnd = n => Math.floor(Math.random() * n);
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function store(key) {
  return {
    get() { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } },
    set(v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {} },
  };
}
const fmtTime = s => `${(s / 60) | 0}:${String(s % 60).padStart(2, '0')}`;
// Timer counts state.secs while the page is visible and the puzzle isn't done.
function makeTimer(el, getState, onTick) {
  let id = null;
  const show = () => { const S = getState(); if (S) el.textContent = fmtTime(S.secs || 0); };
  return {
    start() { clearInterval(id); show(); id = setInterval(() => { const S = getState(); if (!S || S.done || document.hidden) return; S.secs = (S.secs || 0) + 1; show(); if (S.secs % 5 === 0 && onTick) onTick(); }, 1000); },
    stop() { clearInterval(id); },
    show,
  };
}
// Win dialog, built on first use.
function showWin(title, text, onNew) {
  let d = document.getElementById('winDlg');
  if (!d) {
    d = document.createElement('dialog'); d.id = 'winDlg';
    d.innerHTML = '<h2></h2><p></p><button type="button">New puzzle</button>';
    document.body.appendChild(d);
  }
  d.querySelector('h2').textContent = title;
  d.querySelector('p').textContent = text;
  d.querySelector('button').onclick = () => { try { d.close(); } catch (e) {} d.removeAttribute('open'); onNew(); };
  setTimeout(() => { try { d.showModal(); } catch (e) { d.setAttribute('open', ''); } }, 250);
}
const levelName = l => l[0].toUpperCase() + l.slice(1);
function winText(S) { return `${levelName(S.level)} in ${fmtTime(S.secs || 0)}` + (S.hints ? ` with ${S.hints} hint${S.hints > 1 ? 's' : ''}` : ''); }
// Run slow work after the "Generating…" message has painted.
function later(msgEl, fn) { msgEl.textContent = 'Generating…'; setTimeout(() => { msgEl.textContent = ''; fn(); }, 30); }
