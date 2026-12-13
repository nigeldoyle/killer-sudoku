// Small boolean solver with cardinality constraints: each constraint says
// "between lo and hi of these literals are true". A literal is var*2 (true) or var*2+1 (negated).
// Used to check that generated puzzles have exactly one solution.
class CardSolver {
  constructor(n) { this.n = n; this.cons = []; this.occ = [...Array(n)].map(() => []); }
  add(lits, lo, hi) {
    const k = this.cons.length; this.cons.push({ lits, lo, hi });
    for (const l of lits) this.occ[l >> 1].push(k);
    return this;
  }
  // Returns {count, sol}. count stops at limit. check(assign) can veto a full assignment.
  solve(limit = 2, check = null, fixed = null, maxNodes = 2e6) {
    const n = this.n, A = new Int8Array(n).fill(-1), trail = [];
    const cons = this.cons, occ = this.occ;
    let count = 0, sol = null, nodes = 0;
    const lv = l => { const a = A[l >> 1]; return a < 0 ? -1 : a ^ (l & 1); };
    const set = (v, x, q) => { A[v] = x; trail.push(v); q.push(v); };
    const prop = q => {
      while (q.length) {
        const v = q.pop();
        for (const k of occ[v]) {
          const c = cons[k]; let t = 0, u = 0;
          for (const l of c.lits) { const x = lv(l); if (x === 1) t++; else if (x < 0) u++; }
          if (t > c.hi || t + u < c.lo) return false;
          if (u && (t === c.hi || t + u === c.lo)) {
            const val = t === c.hi ? 0 : 1;
            for (const l of c.lits) if (A[l >> 1] < 0) set(l >> 1, val ^ (l & 1), q);
          }
        }
      }
      return true;
    };
    const order = [...Array(n).keys()].sort((a, b) => occ[b].length - occ[a].length);
    const go = () => {
      if (++nodes > maxNodes) { count = limit; return; } // too slow: treat as not unique
      let v = -1; for (const x of order) if (A[x] < 0) { v = x; break; }
      if (v < 0) { if (!check || check(A)) { count++; if (!sol) sol = Array.from(A); } return; }
      for (const x of [1, 0]) {
        const mark = trail.length;
        const q = []; set(v, x, q);
        if (prop(q)) go();
        while (trail.length > mark) A[trail.pop()] = -1;
        if (count >= limit) return;
      }
    };
    const q = [];
    if (fixed) for (const [v, x] of fixed) { if (A[v] >= 0 && A[v] !== x) return { count: 0, sol: null }; if (A[v] < 0) set(v, x, q); }
    for (let v = 0; v < n; v++) if (occ[v].length) q.push(v);
    if (prop(q)) go();
    return { count, sol };
  }
}
if (typeof module !== 'undefined') module.exports = { CardSolver };
