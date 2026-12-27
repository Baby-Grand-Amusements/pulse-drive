const assert = require('node:assert/strict');
const fs = require('node:fs'),
  path = require('node:path'),
  vm = require('node:vm');
const code = [
  'core',
  'audio',
  'fleet',
  'bosses',
  'controls',
  'powerups',
  'combat',
  'upgrades',
  'evolutions',
]
  .map((file) => fs.readFileSync(path.join(__dirname, '..', 'src', file + '.js'), 'utf8'))
  .join('\n');

// Run the actual combat code against a seeded random stream without a renderer.
function pilot(ship = 0) {
  let state = 391;
  const math = Object.create(Math);
  math.random = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296;
  const stub = {
    children: [],
    getContext() {
      return {};
    },
    close() {},
  };
  const context = vm.createContext({
    Math: math,
    assert,
    document: { getElementById: () => stub },
    matchMedia: () => ({ matches: false }),
  });
  vm.runInContext(
    code +
      `
    function showUpgrades(){}
    function celebrate(){}
    function endRun(){mode="over"}
    function initFlightHUD(){}
    syncHud=()=>{};
    mode='play';w=1280;h=720;U=1;
    pilotId=${ship};
    freshGame();
    function clearField(){enemies.length=0;player.immune=0;player.a=0;beat=.45}
    function pick(id){
      game.offer=[id];
      chooseUpgrade(0);
      clearField();
    }
    clearField();
  `,
    context
  );
  return (script) => vm.runInContext(script, context);
}
module.exports = pilot;
