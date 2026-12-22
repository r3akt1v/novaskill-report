const assert = require('node:assert');
const { monthStats, loadFor, staffing } = require('./calc.js');

assert.strictEqual(loadFor(6).status, 'deficit');
assert.strictEqual(loadFor(7).status, 'balance');
assert.strictEqual(loadFor(8).status, 'balance');
assert.strictEqual(loadFor(9).status, 'reserve');
assert.strictEqual(loadFor(6).spare, -6);
assert.strictEqual(staffing().base52, 10);
assert.strictEqual(staffing().reserve, 12);
assert.strictEqual(staffing().sixShifts, 9);
assert.strictEqual(staffing().sixShiftsExact, 8);
assert.ok(Math.abs(monthStats('aug').warmPerHot - 9.8) < 0.05);
assert.strictEqual(monthStats('aug').totalWarm, 5456);
assert.strictEqual(monthStats('jun').warmDelta, null);
assert.strictEqual(Math.round(monthStats('aug').warmDelta), 39);

console.log('OK');
