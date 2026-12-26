const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'),
  path = require('node:path'),
  vm = require('node:vm');
const code = ['core', 'audio', 'fleet', 'combat', 'upgrades', 'evolutions']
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
test('all three ships get a legal, distinct hand and a first boss pairing', () => {
  for (let ship = 0; ship < 3; ship++)
    pilot(ship)(`
    for(let trial=0;trial<160;trial++){
      freshGame();
      game.wave=2;
      const start=rollUpgrades();
      assert.equal(mods[start[2]].ship,player.id);
      assert.ok(start.every(id=>rarity(id)!=='Legendary'));
      pick(start[trial%3]);
      game.wave=4;
      assert.ok(rollUpgrades().some(matchingRecipe));
    }
    freshGame();
    for(let i=1;i<=150;i++){
      game.wave=i*2;
      openUpgrades();
      const ids=game.offer;
      assert.equal(new Set(ids).size,3);
      assert.equal(ids.length,3);
      for(const id of ids){
        assert.ok(mods[id]&&rank(id)<mods[id].max);
        assert.ok([undefined,player.id].includes(mods[id].ship));
      }
      assert.equal(mods[ids[0]].type,'Weapon');
      assert.equal(mods[ids[1]].type,'System');
      assert.ok(ids.filter(id=>rarity(id)==='Legendary').length<=1);
      const finite=ids.findIndex(id=>Number.isFinite(mods[id].max));
      chooseUpgrade(max(0,finite));
      clearField();
    }
  `);
});
test('every third boss without a legendary offer guarantees one while available', () => {
  pilot()(`
    game.wave=12;game.dryBosses=2;
    openUpgrades();
    assert.ok(game.offer.some(id=>rarity(id)==='Legendary'));
    assert.equal(game.dryBosses,0);
  `);
});
test('pairing works in either order, keeps both ranks and resets on replay', () => {
  for (let ship = 0; ship < 3; ship++)
    pilot(ship)(`
    assert.equal(availableRecipes().length,7);
    for(const r of availableRecipes())for(const [a,b] of [r.pair,r.pair.slice().reverse()]){
      freshGame();pick(a);assert.equal(matchingRecipe(b).key,r.key);
      assert.ok(!evolved(r.key));
      pick(b);assert.ok(evolved(r.key));
      assert.equal(rank(a)+rank(b),2);
      assert.equal(matchingRecipe(a),null);
      freshGame();assert.ok(!evolved(r.key));assert.equal(rank(a),0);
    }
  `);
});
test('legendary effects respect kills, beats, piercing and hostile time', () => {
  pilot()(`
    pick('nova');
    const rock=spawn(4,600,380);
    for(let i=0;i<8;i++)kill(spawn(1,650,360));
    fireAt(rock,0,100);
    assert.equal(game.novas.length,1);
    tickNovas();
    assert.equal(rock.hp,87);
    assert.equal(hostile.length,0);
    pick('lance');pick('warp');
    const a=spawn(4,780,360),b=spawn(4,1050,360);
    beatUpgrades();
    assert.equal(a.hp,83);assert.equal(b.hp,83);
    fireAt(a,0,100);projectiles(.2);
    assert.equal(hostile[0].x,785);
    for(let i=0;i<3;i++)beatUpgrades();
    assert.equal(a.hp,83);
    beatUpgrades();assert.equal(a.hp,71);
  `);
});
test('shared evolutions transform bounces, beats, echoes, pickups, shields and specials', () => {
  pilot()(`
    pick('wings');pick('bank');
    bounce({x:w,y:200,vx:2,vy:1,bounces:1});
    assert.equal(shots.length,2);
    pick('drone');pick('heavy');
    spawn(4,820,360);beatUpgrades();
    assert.ok(game.beams.some(b=>b.type==='laser'));
    pick('echo');pick('power');shots.length=0;
    pulse();tickEcho(.5);assert.equal(shots.length,18);
    pick('chain');pick('haul');shots.length=0;
    collect({kind:'shield',x:200,y:200});assert.equal(shots.length,12);
    assert.equal(game.score,500);
    pick('hull');pick('ward');player.shield=0;shots.length=0;
    fireAt(player,0,30);hurt();assert.equal(hostile.length,0);assert.equal(shots[0].damage,4);
    pick('tempo');pick('boost');useSkill();
    assert.equal(player.rapid,2);assert.equal(player.spread,2);
  `);
});
test('ship evolutions modify Dash, Arc and Guard', () => {
  pilot(0)(
    `pick('flare');pick('ghost');useSkill();assert.equal(shots.length,24);assert.ok(shots.every(b=>b.seek>0))`
  );
  pilot(1)(
    `pick('relay');pick('split');spawn(1,750,360);spawn(1,890,360);useSkill();assert.equal(shots.length,16)`
  );
  pilot(2)(
    `pick('coil');pick('rear');for(let j=0;j<4;j++)spawn(1,750+j*50,360);useSkill();beatUpgrades();assert.equal(shots.length,12);assert.equal(game.kills,3)`
  );
});
