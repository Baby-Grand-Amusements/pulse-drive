const { test } = require('node:test');
const pilot = require('./pilot.cjs');

// Keep the real mute, playback and analysis paths. Fake only the audio device,
// decoding and the DOM used by the soundtrack menu.
const device = `
  const studio={open:false};
  const prefs = new Map();
  globalThis.localStorage = {
    setItem(key,value) { prefs.set(key,value) },
    getItem(key) { return prefs.get(key) ?? null }
  };
  const clip = {duration: 8, sampleRate: 44100, getChannelData: () => new Float32Array(8*44100)};
  const file = {name:'local.wav',arrayBuffer:async()=>new ArrayBuffer(1)};
  ac = {
    currentTime:0,
    createBufferSource:()=>({connect(){},start(){},stop(){},disconnect(){}}),
    createGain:()=>({connect(){},disconnect(){},gain:{}}),
    decodeAudioData:async()=>clip
  };
  master={gain:{setTargetAtTime(value){this.value=value}}};
  analyser={getByteFrequencyData(values){values.fill(128)},getByteTimeDomainData(){}};
  updateAudioUI=()=>{};
  for(let i=0;i<library.length;i++)decoded[i]=Promise.resolve(clip);
`;

for (const muted of [true, false]) {
  test(
    'soundtrack changes preserve ' + (muted ? 'muted' : 'audible') + ' playback and storage',
    async () => {
      await pilot()(
        device +
          `
      (async()=>{
        setMute(${muted});
        for(const args of [[null,1],[null,-1],[file],[null]]){
          await selectTrack(...args);
          assert.equal(muted,${muted});
          assert.equal(get('mute',''),muted?'1':'0');
          assert.equal(master.gain.value,muted?0:.82);
          assert.ok(playing && source);
          assert.equal(custom,!!args[0]);
          assert.equal(choice,args[0]?-2:args[1]??-1);
          ac.currentTime=started+.4;
          analyse(.01);
          const before=beat;
          ac.currentTime+=.1;
          analyse(.01);
          assert.notEqual(beat,before);
          assert.ok(spectrum[0]>0);
        }
        setMute(!muted);
        assert.equal(muted,${!muted});
        assert.equal(get('mute',''),muted?'1':'0');
      })()
    `
      );
    }
  );
}

test('starting a new track during a boss lock cannot trigger an immediate release', async () => {
  await pilot()(
    device +
      `
    (async()=>{
      freshGame(1);
      game.waveTime=2;
      game.boss.y=150;
      await selectTrack(null,1);
      function frame(t){
        ac.currentTime=started+t;
        analyse(.016);update(.008);
      }
      frame(.35); frame(.37); frame(.77);
      const b=game.boss;
      assert.equal(b.charge.at-b.count,1);
      await selectTrack(null,2);
      frame(.05);
      assert.equal(b.charge.at-b.count,2);
      frame(.37);
      assert.equal(b.charge.active,false);
      frame(.77);
      assert.equal(b.charge.active,true);
    })()
  `
  );
});

test('rapid pause and resume never suspend a starting audio clock', async () => {
  await pilot()(`
    (async()=>{
      const calls = [];
      let finish;
      ac = {
        resume() {
          calls.push('resume');
          return new Promise(resolve => { finish = resolve });
        },
        suspend() {
          calls.push('suspend');
          return Promise.resolve();
        }
      };
      const starting = setAudioRunning(true);
      setAudioRunning(false);
      setAudioRunning(true);
      assert.deepEqual(calls, ['resume']);
      finish();
      await starting;
      assert.deepEqual(calls, ['resume']);

      await setAudioRunning(false);
      const restarting = setAudioRunning(true);
      setAudioRunning(false);
      assert.deepEqual(calls, ['resume', 'suspend', 'resume']);
      finish();
      await restarting;
      assert.deepEqual(calls, ['resume', 'suspend', 'resume', 'suspend']);
    })()
  `);
});

test('starting playback on an interrupted mobile context requests a resume', async () => {
  await pilot()(
    device +
      `
    (async()=>{
      ac.state='interrupted';
      ac.resume=async()=>{ ac.state='running' };
      await play(true);
      assert.equal(ac.state,'running');
      assert.ok(playing && source);
    })()
  `
  );
});

test('request a media playback session only while music is audible', async () => {
  await pilot()(
    device +
      `
    (async()=>{
      const session={type:'auto'};
      globalThis.navigator={audioSession:session};
      ac.state='running';
      ac.suspend=async()=>{ac.state='suspended'};
      ac.resume=async()=>{ac.state='running'};
      setMute(true);
      await play(true);
      assert.equal(session.type,'auto');
      setMute(false);
      assert.equal(session.type,'playback');
      await setAudioRunning(false);
      assert.equal(session.type,'auto');
      await setAudioRunning(true);
      assert.equal(session.type,'playback');
      setMute(true);
      assert.equal(session.type,'auto');
      setMute(false);
      await play(false);
      assert.equal(session.type,'auto');
    })()
  `
  );
});
