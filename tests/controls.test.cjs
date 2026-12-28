const { test } = require('node:test');
const pilot = require('./pilot.cjs');

test('hover aims all three ships through 360 degrees without moving or holding click', () => {
  for (let ship = 0; ship < 3; ship++)
    pilot(ship)(`
    const p=player;
    for(let i=0;i<32;i++) {
      const a=i*TAU/32;
      pointMouse(p.x+200*cos(a),p.y+200*sin(a));
      p.fire=0;
      shots.length=0;
      moveShip(.01);
      assert.ok(Math.abs(cos(p.a-a)-1) < 1e-10);
      assert.ok(Math.abs(cos(shots[0].a-a)-1) < 1e-10);
      assert.equal(mouse.held,false);
      assert.equal(p.x,w/2);
      assert.equal(p.y,h/2);
    }
  `);
});

test('strafe and dash use movement while fire follows the pointer', () => {
  pilot()(`
    pointMouse(player.x,120);
    keys.add('KeyD');
    moveShip(.01);
    assert.ok(player.x>w/2);
    assert.ok(shots[0].vy<0);
    assert.equal(player.a,atan2(mouse.y-player.y,mouse.x-player.x));
    const before=player.x;
    useSkill();
    assert.ok(player.x>before);
    assert.equal(player.y,h/2);
    cleanInput();
    assert.equal(mouse.active,false);
    assert.equal(keys.size,0);
  `);
});

test('automatic targeting ignores hover and keeps deliberate aim overrides', () => {
  pilot()(`
    aimMode='auto';
    const e=spawn(1,player.x-100,player.y);
    e.vx=e.vy=0;
    pointMouse(player.x+100,player.y);
    moveShip(.01);
    assert.ok(shots[0].vx<0);
    mouse.held=true;
    pointMouse(player.x+100,player.y);
    moveShip(.01);
    assert.equal(player.a,0);
    cleanInput();
    keys.add('ArrowUp');
    moveShip(.01);
    assert.equal(player.a,-PI/2);
    cleanInput();
    aimStick={dx:25,dy:25};
    moveStick={dx:-40,dy:0};
    moveShip(.01);
    assert.equal(player.a,PI/4);
    assert.ok(player.x<w/2);
  `);
});

test('controller sticks are independent, ignore drift and release on disconnect', () => {
  pilot()(`
    const device={axes:[0.1,-0.1,-0.04,0.07],buttons:[]};
    readPad(device);
    moveShip(.01);
    assert.equal(player.x,w/2);
    assert.equal(shots.length,0);
    device.axes=[-.65,0,.4,-.9];
    device.buttons[5]={pressed:true};
    assert.equal(readPad(device),padButtons.skill);
    assert.equal(readPad(device),0);
    moveShip(.01);
    assert.ok(player.vx<0);
    assert.ok(Math.abs(player.a-atan2(-.9,.4))<1e-9);
    assert.ok(shots[0].vx>0 && shots[0].vy<0);
    const x=player.x;
    useSkill();
    assert.ok(player.x<x);
    readPad(null);
    assert.deepEqual(moveDirection(),[0,0]);
    assert.deepEqual(aimDirection(player),[0,0]);
  `);
});

test('trackpad aims on a glide and resumes automatic fire when the finger rests', () => {
  pilot()(`
    aimMode='trackpad';
    const e=spawn(1,player.x-100,player.y);
    e.vx=e.vy=0;
    pointMouse(player.x+100,player.y);
    game.t+=.6;
    moveShip(.01);
    assert.equal(player.a,0);
    assert.equal(mouse.held,false);
    pointMouse(player.x,player.y-100);
    game.t+=.6;
    moveShip(.01);
    assert.equal(player.a,-PI/2);
    game.t+=.3;
    player.fire=0;
    moveShip(.01);
    assert.equal(mouse.active,false);
    assert.ok(shots.at(-1).vx<0);
    mouse.held=true;
    pointMouse(player.x+100,player.y);
    game.t+=2;
    moveShip(.01);
    assert.equal(player.a,0);
    cleanInput();
    assert.equal(mouse.active,false);
  `);
});

test('laptop keys can aim diagonally while strafing, without a pointer', () => {
  pilot()(`
    keys.add('KeyD');
    keys.add('KeyI');
    keys.add('KeyJ');
    moveShip(.02);
    assert.ok(player.vx>0);
    assert.equal(player.a,-3*PI/4);
    keys.delete('KeyI');
    keys.delete('KeyJ');
    keys.add('KeyK');
    keys.add('KeyL');
    moveShip(.02);
    assert.equal(player.a,PI/4);
    keys.delete('KeyK');
    keys.delete('KeyL');
    moveShip(.02);
    assert.equal(player.manual,false);
  `);
});

test('two thumbs stay independent across the midpoint and reverse after a long swipe', () => {
  for (const [width, height] of [
    [320, 568],
    [844, 390],
    [820, 1180],
  ])
    pilot()(`
    w=${width};h=${height};player.x=w/2;player.y=h/2;
    startStick(7,50,200);
    slideStick(7,52,198);
    assert.deepEqual(moveDirection(),[0,0]);
    startStick(8,w-50,200);
    slideStick(8,w-50,130);
    slideStick(7,w-70,200);
    assert.deepEqual(moveDirection(),[1,0]);
    moveShip(.02);
    assert.ok(player.vx>0);
    assert.equal(player.a,-PI/2);
    startStick(9,30,100);
    assert.equal(moveStick.id,7);
    releaseStick(9);
    slideStick(7,w-70-2*stickRadius(),200);
    assert.deepEqual(moveDirection(),[-1,0]);
    releaseStick(8);
    assert.deepEqual(aimDirection(player),[0,0]);
    assert.equal(moveStick.id,7);
    releaseStick(7);
    assert.deepEqual(moveDirection(),[0,0]);
  `);
});

test('one thumb can steer on either side with automatic aim and independent abilities', () => {
  pilot()(`
    oneThumb=true;
    const e=spawn(1,player.x,player.y+150);
    e.vx=e.vy=0;
    for(const x of [100,w-100]){
      startStick(1,x,200);
      slideStick(1,x+60,200);
      moveShip(.02);
      assert.ok(player.vx>0);
      assert.equal(player.manual,false);
      assert.ok(sin(player.a)>.95);
      assert.equal(aimStick,null);
      releaseStick(1);
    }
    startStick(2,w-50,200);
    slideStick(2,w-125,200);
    const before=player.x;
    useSkill();
    assert.ok(player.x<before);
    cleanInput();
    assert.equal(moveStick,null);
  `);
});

test('pressing the movement ring immediately steers relative to its fixed center', () => {
  pilot()(`
    const base={x:120,y:540};
    startStick(1,120,500,base);
    assert.ok(moveDirection()[1]<-.5);
    slideStick(1,320,540);
    assert.deepEqual(moveDirection(),[1,0]);
    slideStick(1,120,540);
    assert.deepEqual(moveDirection(),[0,0]);
    slideStick(1,85,540);
    assert.ok(moveDirection()[0]<-.5);
    releaseStick(1);
    assert.deepEqual(moveDirection(),[0,0]);
  `);
});

test('a press on the landscape aim ring fires immediately while strafing either way', () => {
  pilot()(`
    w=844;h=390;player.x=w/2;player.y=h/2;
    for(const right of [false,true]){
      moveRight=right;
      const move={x:right?704:140,y:235},aim={x:w-move.x,y:235};
      startStick(1,move.x+(right?-36:36),235,move);
      startStick(2,aim.x,205,aim);
      player.fire=0;
      moveShip(.02);
      assert.equal(player.a,-PI/2);
      assert.ok(shots.at(-1).vy<0);
      assert.ok(right?player.vx<0:player.vx>0);
      releaseStick(2);
      assert.deepEqual(aimDirection(player),[0,0]);
      releaseStick(1);
    }
  `);
});

test('a right-side movement stick also mirrors aim and dash without swapping active touches', () => {
  pilot()(`
    moveRight=true;
    startStick(5,1100,540);
    startStick(6,140,540);
    slideStick(5,1040,540);
    slideStick(6,140,470);
    moveShip(.02);
    assert.ok(player.vx<0);
    assert.equal(player.a,-PI/2);
    const before=player.x;
    useSkill();
    assert.ok(player.x<before);
    releaseStick(6);
    assert.deepEqual(aimDirection(player),[0,0]);
    assert.deepEqual(moveDirection(),[-1,0]);
  `);
});
