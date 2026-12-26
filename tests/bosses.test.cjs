const { test } = require('node:test');
const pilot = require('./pilot.cjs');

test('boss rotation wraps and a campaign clear still awards one draft', () => {
  pilot()(`
  for(let n=4;n<=32;n+=4){
    freshGame();
    enemies.length=0;
    game.wave=n-1;
    nextWave();
    const boss=game.boss;
    assert.equal(boss.id,(n/4-1)%4);
    assert.ok(boss.full>=126);
    attackBeat(boss,0);
    kill(boss);
    assert.equal(boss.charge,null);
    assert.equal(hostile.length,0);
    for(let i=0;i<165;i++)update(1/90);
    assert.equal(game.offer.length,3);
    const score=game.score;
    update(1/60);
    assert.equal(game.score,score);
    chooseUpgrade(0);
    assert.equal(game.wave,n+1);
    assert.equal(game.boss,null);
    assert.equal(game.offer,null);
  }
  `);
});
test('a practice win returns to results without drafting', () => {
  pilot()(`
  for(let id=0;id<4;id++){
    mode='play';
    freshGame(id);
    assert.equal(game.boss.id,id);
    kill(game.boss);
    for(let i=0;i<200&&mode==='play';i++)update(1/90);
    assert.equal(mode,'over');
    assert.equal(game.offer,null);
  }
  `);
});
test('boss cadence follows the beat at different tempos, including in silence', () => {
  pilot()(`
    for(const tempo of [90,150,196]){
      freshGame(0);
      bpm=tempo;
      player.immune=100;
      game.boss.hp=1e5;
      for(let i=0;i<480;i++){
        sceneTime=i/120;
        analyse(1/120);
        update(1/120);
      }
      const expected=floor((479/120)*tempo/60)-Math.ceil(1.25*tempo/60);
      assert.equal(game.boss.count,expected);
    }
  `);
});
// Sample a synthetic clock in milliseconds from the downbeat. As in render(),
// multiple simulation steps share one analysis sample.
function fight(id, checks) {
  pilot()(`
    freshGame(${id});
    const b=game.boss;
    bpm=150;
    playing=true;
    choice=0;
    source={};
    ac={currentTime:0};
    analyser={getByteFrequencyData(){},getByteTimeDomainData(){}};
    function frame(ms){
      ac.currentTime=downbeat+ms/1000;
      analyse(.02);
      update(.01);
      update(.01);
    }
    frame(396);
    game.waveTime=2;
    b.x=160;b.y=360;
    player.immune=0;
    frame(416);
    ${checks}
  `);
}
test('Vesper counts a 480 ms gap at 150 BPM even when phase increases', () => {
  fight(1, `
    assert.equal(beat.toFixed(2),'0.04');
    assert.equal(b.count,0);
    assert.equal(b.charge.at-b.count,2);
    frame(896);
    assert.equal(beat.toFixed(2),'0.24');
    assert.equal(b.count,1);
    assert.equal(b.charge.at-b.count,1);
    assert.equal(b.charge.active,false);
    assert.equal(player.hp,3);
    frame(1204);
    assert.equal(beat.toFixed(2),'0.01');
    assert.equal(b.count,2);
    assert.equal(b.charge.active,true);
    assert.equal(player.hp,2);
  `);
});
test('a whole beat counts once and a stall only fires the current Helix volley', () => {
  fight(0, `
    hostile.length=0;
    frame(816);
    assert.equal(b.count,1);
    assert.equal(hostile.length,5);
    hostile.length=0;
    frame(2416);
    assert.equal(b.count,5);
    frame(2420);
    assert.equal(hostile.length,5);
  `);
});
test('a missed warning cannot hit on recovery or shorten the next lock', () => {
  fight(1, `
    frame(1216);
    assert.equal(b.count,2);
    assert.equal(b.charge,null);
    assert.equal(player.hp,3);
    frame(3616);
    assert.equal(b.count,8);
    assert.equal(b.charge.at-b.count,2);
    assert.equal(hostile.length,0);
    frame(4016);
    assert.equal(b.charge.active,false);
    frame(4416);
    assert.equal(b.charge.active,true);
  `);
});
test('resuming combat or replacing the clock cannot spend the last warning beat', () => {
  fight(1, `
    frame(804);
    frame(1100);
    assert.equal(b.count,1);
    cleanInput(); // pause clears input before suspending combat
    frame(4816);
    assert.equal(b.count,1);
    frame(5100);
    source={};
    frame(9216);
    assert.equal(b.count,1);
    frame(16); // clock wraps back to the start
    assert.equal(b.count,1);
    assert.equal(player.hp,3);
    frame(416);
    assert.equal(b.charge.active,true);
  `);
});
test('beats during a draft do not trigger upgrades on the first frame back', () => {
  pilot()(`
    game.wave=2;
    openUpgrades();
    sceneTime=9.59;
    analyse(.02);
    chooseUpgrade(0);
    sceneTime=9.61;
    analyse(.02);
    update(.01);
    assert.equal(game.beats,0);
    sceneTime=10.01;
    analyse(.02);
    update(.01);
    assert.equal(game.beats,1);
  `);
});
test('two beats of warning, fixed aim, safe lanes and a damaging core', () => {
  for (const id of [1, 2, 3])
    for (const dodge of [false, true]) {
      pilot()(`
    freshGame(${id});player.immune=0;
    const b=game.boss;
    b.x=160;b.y=360;
    attackBeat(b,0);
    assert.ok(!b.charge.active);
    const target=JSON.stringify(b.charge.points);
    if(${dodge})player.y=215;
    attackBeat(b,1);
    assert.equal(b.charge.active,false);
    applyBossAttack(b,.1);
    assert.equal(player.hp,3);
    assert.equal(JSON.stringify(b.charge.points),target);
    attackBeat(b,1);
    assert.ok(b.charge.active);
    for(let j=0;j<60;j++)applyBossAttack(b,.01);
    assert.equal(b.charge,null);
    assert.equal(player.hp,${dodge ? 3 : 2});
    `);
    }
});
test('phase two adds spokes, lasers, rushes and wells', () => {
  pilot()(`
    for(let id=0;id<4;id++){
      freshGame(id);
      const b=game.boss;
      b.x=300;b.y=360;
      b.hp=b.full/2;
      game.waveTime=2;
      bossStep(b,.01,true,0);
      assert.equal(b.phase,2);
      if(id===0)assert.equal(hostile.length,12);
      if(id===1)assert.equal(b.charge.points.length,5);
      if(id===2){
        b.charge=null;
        b.count=3;
        attackBeat(b,0);
        assert.equal(b.charge.kind,'rush');
      }
      if(id===3)assert.equal(b.charge.points.length,5);
    }
  `);
});
test('a shield blocks an impact and Time Warp does not prolong a beam', () => {
  pilot()(`
    freshGame(1);
    const b=game.boss;
    b.x=200;b.y=360;
    game.waveTime=2;
    player.immune=0;player.guard=.8;
    for(let i=0;i<3;i++)attackBeat(b,0);
    for(let i=0;i<20;i++)bossStep(b,.0025,false,0,.01);
    assert.equal(player.hp,3);
    assert.equal(b.charge,null);
  `);
});
