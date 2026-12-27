const { test } = require('node:test');
const pilot = require('./pilot.cjs');

// Use the same Web Audio clock and fractional beat as the renderer. The
// simulation can take several small steps after each audio sample.
const setup = `
  freshGame(1);
  game.waveTime=1.24;
  game.delay=10;
  const boss=game.boss;
  boss.x=player.x; boss.y=120;
  ac={currentTime:0};
  choice=audible=1;
  playing=true;
  source={};
  analyser={getByteFrequencyData(){},getByteTimeDomainData(){}};
  function sample(position){
    ac.currentTime=started+downbeat+position*60/bpm;
    analyse(.016);
    update(.008);update(.008);
  }
  sample(3.98);
  sample(4.04);
  assert.equal(boss.count,0);
  assert.equal(boss.charge.active,false);
`;
test('a 480 ms delay at 150 BPM still counts the missing beat exactly once', () => {
  pilot()(
    setup +
      `
    sample(5.24);
    assert.equal(boss.count,1);
    assert.equal(boss.charge.active,false);
    sample(6.01);
    assert.equal(boss.count,2);
    assert.equal(boss.charge.active,true);
  `
  );
});
test('after a long stall, skip stale attacks and give the next lock two beats', () => {
  pilot()(
    setup +
      `
    sample(11.2);
    assert.equal(boss.count,7);
    assert.equal(boss.charge,null);
    assert.equal(hostile.length,0);
    sample(12.02);
    assert.equal(boss.count,8);
    assert.equal(boss.charge.active,false);
    sample(13.04);
    assert.equal(boss.charge.active,false);
    sample(14.03);
    assert.equal(boss.charge.active,true);
  `
  );
});

test('a normal wrap advances one step and a late release cannot hit on recovery', () => {
  pilot()(
    setup +
      `
    sample(4.98);
    sample(5.02);
    assert.equal(boss.count,1);
    player.immune=0;
    sample(6.22);
    assert.equal(boss.count,2);
    assert.equal(boss.charge,null);
    assert.equal(player.hp,3);
  `
  );
});
test('resume discards preview time and restores a pending warning', () => {
  pilot()(
    setup +
      `
    sample(5.04);
    resetCombatBeat();
    sample(21.96);
    assert.equal(boss.count,1);
    assert.equal(boss.charge.at-boss.count,2);
    sample(22.02);
    assert.equal(boss.charge.active,false);
    sample(23.01);
    assert.equal(boss.charge.active,true);
  `
  );
});
test('draft time cannot advance combat or award catch-up shots', () => {
  pilot()(`
    freshGame();
    game.wave=2;
    enemies.length=0;
    game.offer=['tempo','ward','ghost'];
    sceneTime=25;analyse(.016);update(.008);
    const count=game.beats;
    chooseUpgrade(0);
    sceneTime=29;analyse(.016);update(.008);
    assert.equal(game.beats,count);
    sceneTime=29.21;analyse(.016);update(.008);
    assert.equal(game.beats,count+1);
  `);
});
test('a non-integral custom loop does not add a spurious beat at the seam', () => {
  pilot()(
    setup +
      `
    custom=true;
    track={duration:2.15};
    downbeat=.1;
    function at(seconds){
      ac.currentTime=seconds;
      analyse(.016);update(.008);
    }
    resetCombatBeat();
    at(2.14);
    const count=boss.count;
    at(2.16);
    assert.equal(boss.count,count);
    at(2.26);
    assert.equal(boss.count,count+1);
  `
  );
});
