// 各ステージの想定解。pass: true は「予算内で目標を達成できる」ことを検証する解
// ctx.line(折れ線) / ctx.fly(x,y) / ctx.tool(name,x,y) は費用を ctx.used に積む
module.exports = {
  s1: {
    southEast: { pass: true, fn: c => c.line([[15, 14], [29, 14]]) },
  },
  s2: {
    northBridge: { pass: true, fn: c => c.line([[5, 5], [22, 5]]) },
  },
  s3: {
    flyWest: { fn: c => { c.fly(8, 9); c.fly(8, 10); } },
    flyWestCutEast: { pass: true, fn: c => { c.fly(8, 9); c.fly(8, 10); c.tool('remove', 22, 9); c.tool('remove', 22, 10); } },
  },
  s4: {
    flyCenter: { pass: true, fn: c => c.fly(15, 10) },
  },
  s5: {
    bridgeOnly: { fn: c => { c.line([[17, 3], [17, 12]]); c.fly(21, 12); } },
    bridgeAndStation: { pass: true, fn: c => { c.line([[17, 3], [17, 12]]); c.fly(21, 12); c.line([[12, 11], [9, 11], [9, 19]]); } },
  },
  s6: {
    southBridge: { fn: c => c.line([[9, 19], [33, 19]]) },
    portExit: { fn: c => c.line([[10, 25], [10, 19], [33, 19]]) },
    icRoute: { pass: true, fn: c => c.line([[9, 19], [32, 19], [32, 7], [39, 7]]) },
    icRouteExit: { fn: c => c.line([[10, 25], [10, 19], [32, 19], [32, 7], [39, 7]]) },
  },
  s7: {
    flyH: { pass: true, fn: c => { c.fly(8, 12); c.fly(8, 13); c.fly(31, 12); c.fly(31, 13); } },
    flyWestV: { fn: c => { c.fly(8, 12); c.fly(8, 13); c.fly(20, 5); c.fly(20, 20); } },
    flyEastV: { fn: c => { c.fly(31, 12); c.fly(31, 13); c.fly(20, 5); c.fly(20, 20); } },
    flyEastCutWest: { pass: true, fn: c => { c.fly(31, 12); c.fly(31, 13); c.tool('remove', 8, 12); c.tool('remove', 8, 13); c.fly(20, 5); c.fly(20, 20); } },
  },
  s8: {
    westBridges: { pass: true, fn: c => { c.line([[10, 4], [10, 14]]); c.line([[10, 14], [10, 23]]); } },
    eastBridges: { fn: c => { c.line([[33, 4], [33, 14]]); c.line([[33, 14], [33, 23]]); } },
    diag: { fn: c => { c.line([[10, 4], [10, 14]]); c.line([[33, 14], [33, 23]]); } },
    three: { fn: c => { c.line([[10, 4], [10, 14]]); c.line([[33, 14], [33, 23]]); c.line([[33, 4], [33, 14]]); } },
  },
  s9: {
    west: { fn: c => c.line([[8, 22], [8, 8]]) },
    westEast: { pass: true, fn: c => { c.line([[8, 22], [8, 8]]); c.line([[36, 20], [36, 8]]); } },
    ring: { fn: c => { c.line([[8, 22], [8, 8]]); c.line([[36, 20], [36, 8]]); c.line([[12, 22], [12, 10], [16, 10]]); } },
    danIC3: { fn: c => { c.line([[10, 27], [10, 20], [33, 20], [33, 10], [43, 10]]); c.line([[8, 22], [8, 8]]); } },
    southArtery: { fn: c => { c.line([[0, 11], [1, 11], [1, 21], [41, 21], [41, 27]]); c.line([[43, 18], [41, 18], [41, 21]]); } },
  },
  s10: {
    southFlyOnly: { fn: c => c.fly(25, 24) },
    bothFly: { fn: c => { c.fly(25, 24); c.fly(34, 8); } },
    north: { fn: c => c.line([[0, 7], [42, 7]]) },
    northFly: { pass: true, fn: c => { c.line([[0, 7], [42, 7]]); c.fly(25, 24); } },
    bothFlyWiden: { pass: true, fn: c => { c.fly(25, 24); c.fly(34, 8); for (let x = 0; x <= 25; x++) c.tool('widen', x, 8); } },
    northSouth: { fn: c => { c.line([[0, 7], [42, 7]]); c.fly(25, 24); c.line([[0, 25], [13, 25]]); } },
  },
};
