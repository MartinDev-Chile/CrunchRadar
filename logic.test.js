const test = require("node:test");
const assert = require("node:assert");
const { toDay, toISO, plan, bestMove } = require("./logic.js");

const MON = toDay("2027-03-01"); // a Monday
const H = { weekday: 2, weekend: 4 };
const task = (id, due, hours) => ({ id, due: MON + due, hours });

test("dates survive a round trip and impossible dates are refused", () => {
  assert.equal(toISO(MON), "2027-03-01");
  assert.equal(toDay("2027-02-30"), null);
  assert.equal(toDay("soon"), null);
});
test("work goes as late as possible and never on the due day", () => {
  const p = plan([task("a", 4, 4)], MON, H);
  assert.equal(p.tasks[0].start, MON + 2);
  assert.equal(p.days.has(MON + 4), false);
  assert.equal(p.missing, 0);
});
test("two deadlines on one day compete for the same hours", () => {
  assert.equal(plan([task("a", 3, 4), task("b", 3, 4)], MON, H).missing, 2);
});
test("no day goes over its limit", () => {
  const p = plan([task("a", 8, 9), task("b", 6, 7), task("c", 3, 5)], MON, H);
  for (const [d, list] of p.days) {
    const max = [0, 6].includes(new Date(d * 86400000).getUTCDay()) ? 4 : 2;
    assert.ok(list.reduce((s, x) => s + x.hours, 0) <= max + 1e-9);
  }
});
test("shortfall matches the theoretical minimum on random cases", () => {
  let seed = 7;
  const rnd = n => (seed = (seed * 1103515245 + 12345) % 2147483648) % n;
  for (let k = 0; k < 300; k++) {
    const ts = Array.from({ length: 1 + rnd(6) }, (_, i) => task(i, rnd(12), 1 + rnd(8)));
    let bound = 0;
    for (let end = 0; end <= 12; end++) {
      let cap = 0;
      for (let d = 0; d < end; d++) cap += (d % 7 >= 5) ? 4 : 2;
      bound = Math.max(bound, ts.filter(t => t.due <= MON + end).reduce((s, t) => s + t.hours, 0) - cap);
    }
    assert.ok(Math.abs(plan(ts, MON, H).missing - bound) < 1e-9);
  }
});
test("suggests the smallest single move that helps most", () => {
  const m = bestMove([task("a", 3, 4), task("b", 3, 4)], MON, H);
  assert.deepEqual([m.by, m.before, m.after], [2, 2, 0]);
  assert.equal(bestMove([task("a", 9, 2)], MON, H), null);
});
test("a past deadline is all shortfall", () => {
  assert.equal(plan([task("a", -1, 3)], MON, H).missing, 3);
});
