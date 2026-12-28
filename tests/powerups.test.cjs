const { test } = require('node:test');
const pilot = require('./pilot.cjs');

test('the first two normal drops introduce both patterns and boss repair takes priority', () => {
  pilot()(`
    for(let i=0;i<17;i++)kill(spawn(1,300,200));
    assert.deepEqual(pickups.map(item=>item.kind).sort(),['cyclone','halo']);
    player.hp=1;
    assert.equal(dropKind(true),'repair');
    player.x=300;player.y=200;
    projectiles(.01);
    assert.equal(pickups.length,0);
    assert.ok(player.cyclone && player.halo);
  `);
});

test('Cyclone sweeps a full turn in two opposite streams independently of the primary gun', () => {
  for (const frames of [12, 24, 48])
    pilot()(`
    collect({kind:'cyclone',x:player.x,y:player.y});
    pointMouse(player.x,player.y-120);
    for(let i=0;i<${frames};i++) {
      const dt=.4/${frames};
      tickPowers(dt,false);
      moveShip(dt);
    }
    assert.ok(Math.abs(player.spin-TAU)<1e-9);
    const bolts=shots.filter(s=>s.tint);
    assert.equal(bolts.length,24);
    for(let i=0;i<bolts.length;i+=2) {
      assert.ok(Math.abs(bolts[i].vx+bolts[i+1].vx)<1e-8);
      assert.ok(Math.abs(bolts[i].vy+bolts[i+1].vy)<1e-8);
    }
    assert.ok(shots.some(s=>!s.tint));
    assert.ok(shots.filter(s=>!s.tint).every(s=>s.a===-PI/2));
  `);
});

test('Halo fires immediately, then alternates gaps on the beat without double firing', () => {
  pilot()(`
    collect({kind:'halo',x:player.x,y:player.y});
    assert.equal(shots.length,20);
    for(let j=0;j<20;j++) assert.ok(Math.abs(shots[j].a-j*TAU/20)<1e-8);
    tickPowers(.01,true);
    tickPowers(.38,false);
    assert.equal(shots.length,20);
    tickPowers(.01,true);
    assert.equal(shots.length,40);
    assert.equal(shots[20].a,TAU/40);
    tickPowers(.01,false);
    assert.equal(shots.length,40);
  `);
});

test('both pickups stack, respect Tractor Beam, freeze during drafts, expire and reset', () => {
  pilot()(`
    pick('haul');
    function power(kind){collect({kind,x:player.x,y:player.y})}
    power('cyclone');
    power('halo');
    assert.equal(player.cyclone,7);
    assert.equal(player.halo,8);
    game.offer=['ward'];
    update(.1);
    assert.equal(player.cyclone,7);
    game.offer=null;
    tickPowers(.4,true);
    assert.ok(shots.some(b=>b.tint===powers.cyclone.color));
    assert.equal(shots.filter(b=>b.tint===powers.halo.color).length,40);
    for(let i=0;i<801;i++)tickPowers(.01,false);
    shots.length=0;
    tickPowers(.01,true);
    assert.equal(shots.length,0);
    power('halo');power('cyclone');
    freshGame();
    assert.equal(player.halo,0);
    assert.equal(player.cyclone,0);
    assert.equal(shots.length,0);
  `);
});
