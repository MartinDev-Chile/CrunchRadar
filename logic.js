// Crunch Radar: finds out whether a student's work fits before each deadline.
// Pure functions, no dependencies. Days are whole numbers (days since 1970, UTC).
(function (root) {
  const DAY = 86400000;
  const toDay = iso => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
    if (!m) return null;
    const ms = Date.UTC(+m[1], m[2] - 1, +m[3]);
    return new Date(ms).toISOString().slice(0, 10) === iso ? ms / DAY : null;
  };
  const toISO = day => new Date(day * DAY).toISOString().slice(0, 10);
  const isWeekend = day => [0, 6].includes(new Date(day * DAY).getUTCDay());

  // Place work as late as possible, last deadline first. Work must end the day before it is due.
  // What does not fit between today and the deadline is the shortfall, and it is the smallest possible.
  function plan(tasks, today, hours) {
    const free = new Map(), days = new Map();
    const left = d => free.has(d) ? free.get(d) : (isWeekend(d) ? hours.weekend : hours.weekday);
    const result = [...tasks].sort((a, b) => b.due - a.due).map(t => {
      let need = t.hours, start = null;
      for (let d = t.due - 1; d >= today && need > 1e-9; d--) {
        const use = Math.min(left(d), need);
        if (use <= 0) continue;
        free.set(d, left(d) - use);
        need -= use;
        start = d;
        if (!days.has(d)) days.set(d, []);
        days.get(d).push({ id: t.id, hours: use });
      }
      return { ...t, start, missing: need > 1e-9 ? need : 0 };
    }).sort((a, b) => a.due - b.due);
    return { tasks: result, days, missing: result.reduce((s, t) => s + t.missing, 0) };
  }

  // Which single deadline, moved by a few days, helps the most? Smaller moves win ties.
  function bestMove(tasks, today, hours, steps = [2, 4, 7]) {
    const before = plan(tasks, today, hours).missing;
    let best = null;
    if (before === 0) return null;
    for (const by of steps) for (const t of tasks) {
      const after = plan(tasks.map(x => x.id === t.id ? { ...x, due: x.due + by } : x), today, hours).missing;
      if (after < before - 1e-9 && (!best || after < best.after - 1e-9)) best = { id: t.id, by, before, after };
    }
    return best;
  }

  const api = { toDay, toISO, isWeekend, plan, bestMove };
  if (typeof module !== "undefined") module.exports = api; else root.Crunch = api;
})(this);
