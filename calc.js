(function (root) {
  const DATA = {
    months: {
      jun: { warm: 92, hot: 9, days: 30 },
      jul: { warm: 127, hot: 14, days: 31 },
      aug: { warm: 176, hot: 18, days: 31 }
    },
    funnel: { warm: [100, 64, 18, 7], hot: [100, 82, 61, 43] },
    needHours: 48,
    shiftHours: 7,
    contractorShiftHours: 9.2,
    contractorStaff: 12
  };
  const ORDER = ['jun', 'jul', 'aug'];

  function monthStats(key) {
    const m = DATA.months[key];
    const prev = DATA.months[ORDER[ORDER.indexOf(key) - 1]];
    const delta = f => prev ? (m[f] / prev[f] - 1) * 100 : null;
    return {
      warm: m.warm, hot: m.hot, days: m.days,
      warmPerHot: m.warm / m.hot,
      totalWarm: m.warm * m.days,
      totalHot: m.hot * m.days,
      warmDelta: delta('warm'),
      hotDelta: delta('hot')
    };
  }

  function loadFor(n) {
    const pct = DATA.needHours / (DATA.shiftHours * n) * 100;
    return {
      hours: DATA.needHours / n,
      pct,
      status: pct > 100 ? 'deficit' : pct >= 85 ? 'balance' : 'reserve',
      spare: DATA.shiftHours * n - DATA.needHours
    };
  }

  function staffing() {
    const raw = DATA.needHours / DATA.shiftHours;
    const perShift = Math.ceil(raw);
    const base52 = Math.ceil(perShift * 7 / 5);
    return {
      raw,
      perShift,
      base52,
      reserve: Math.round(base52 * 1.2),
      sixShifts: Math.ceil(perShift * 7 / 6),
      sixShiftsExact: DATA.needHours * 7 / (DATA.shiftHours * 6)
    };
  }

  const Calc = { DATA, monthStats, loadFor, staffing };
  root.Calc = Calc;
  if (typeof module !== 'undefined' && module.exports) module.exports = Calc;
})(typeof window !== 'undefined' ? window : globalThis);
