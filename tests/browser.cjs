const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

const game = pathToFileURL(path.resolve(__dirname, '../dist/index.html')).href;

// Sample the arena itself. The HTML menus still work over a blank or frozen canvas.
async function checkAnimation(page) {
  const animated = await page.locator('#space').evaluate(async (arena) => {
    const sample = document.createElement('canvas');
    sample.width = 64;
    sample.height = 36;
    const ctx = sample.getContext('2d', { willReadFrequently: true });
    const pixels = () => {
      ctx.drawImage(arena, 0, 0, sample.width, sample.height);
      return ctx.getImageData(0, 0, sample.width, sample.height).data;
    };
    const before = pixels();
    for (let frame = 0; frame < 12; frame++) {
      await new Promise(requestAnimationFrame);
      const after = pixels();
      let min = 255,
        max = 0,
        changed = 0;
      for (let i = 0; i < after.length; i += 4) {
        const bright = Math.max(after[i], after[i + 1], after[i + 2]);
        min = Math.min(min, bright);
        max = Math.max(max, bright);
        if (after[i] !== before[i] || after[i + 1] !== before[i + 1] || after[i + 2] !== before[i + 2])
          changed++;
      }
      if (max - min > 30 && changed > 5) return true;
    }
    return false;
  });
  assert.ok(animated, 'Arena canvas is blank or frozen');
}

async function exercise(page, touch) {
  const activate = (key, selector) => (touch ? page.tap(selector) : page.keyboard.press(key));
  const mode = (name) => page.locator('body[data-mode="' + name + '"]').waitFor({ state: 'attached' });
  const pause = async () => {
    await activate('Escape', '#pause');
    await page.locator('#panel[open] #heading').waitFor();
    assert.equal(await page.textContent('#heading'), 'Paused');
  };
  const home = async () => {
    await pause();
    if (touch) await page.tap('#home');
    else await page.locator('#home').press('Enter');
    await mode('title');
    await page.locator('#start').waitFor();
  };

  await page.goto(game);
  await mode('title');
  const loadedFonts = await page.evaluate(async () => {
    await document.fonts.ready;
    return Array.from(document.fonts)
      .filter((font) => font.status === 'loaded')
      .map((font) => font.family);
  });
  for (const font of ['Orbitron', 'Oxanium']) assert.ok(loadedFonts.includes(font), 'Missing ' + font);
  if (touch) {
    const music = await page.locator('#music').boundingBox();
    const help = await page.locator('#help').boundingBox();
    assert.ok(music.x + music.width < help.x, 'Music and How to play must not overlap');
    await page.tap('#help');
    assert.equal(await page.getAttribute('#twinTouch', 'aria-pressed'), 'true');
    await page.tap('#singleTouch');
    assert.equal(await page.textContent('#moveTouch'), 'Drag anywhere');
    await page.tap('#close');
  } else {
    await page.click('#controlBar #trackpadAim');
  }
  await page.reload();
  await mode('title');
  if (!touch) assert.equal(await page.getAttribute('#trackpadAim', 'aria-pressed'), 'true');
  await activate('Enter', '#start');
  await mode('play');
  await checkAnimation(page);
  const tracking = page.locator('#space.tracking');
  if (!touch) {
    await page.mouse.move(852, 334);
    await tracking.waitFor({ state: 'attached' });
    await tracking.waitFor({ state: 'detached' });
  }
  await activate('Space', '#pulse');
  await page.locator('#pulse.cool').waitFor();
  await pause();
  if (touch) {
    assert.equal(await page.getAttribute('#singleTouch', 'aria-pressed'), 'true');
    assert.ok(
      await page.locator('#panel').evaluate((p) => p.scrollHeight <= p.clientHeight + 1),
      'All pause actions should fit on a small phone'
    );
    await page.tap('#twinTouch');
  } else {
    await page.click('#autoAim');
    assert.equal(await page.getAttribute('#autoAim', 'aria-pressed'), 'true');
  }
  await activate('e', '#showRecipes');
  await page.locator('#recipeBook[open] #recipeList article').first().waitFor();
  assert.match(await page.textContent('#recipeList'), /Laser choir/i);
  await activate('e', '#closeRecipes');
  await page.locator('#recipeBook').waitFor({ state: 'hidden' });
  await activate('p', '#accept');
  await page.locator('#panel').waitFor({ state: 'hidden' });
  if (!touch) {
    await page.mouse.move(955, 354);
    assert.equal(await tracking.count(), 0);
    await page.mouse.down();
    await tracking.waitFor({ state: 'attached' });
    await page.mouse.up();
    await tracking.waitFor({ state: 'detached' });
    await page.keyboard.press('q');
    await page.mouse.move(640, 220);
    await tracking.waitFor({ state: 'attached' });
  }
  await activate('Shift', '#skill');
  await page.locator('#skill.cool').waitFor();
  await home();

  await activate('r', '#bosses');
  await page.locator('#bossRoom[open]').waitFor();
  await activate('2', '.bossCard:has-text("Vesper")');
  await mode('play');
  // Sample every animation frame because the two-beat warning is brief.
  await page.waitForFunction(() =>
    /^Lock [12]$/.test(document.querySelector('#bossBeat b').textContent)
  );
  if (touch) {
    const [score, life, lock] = await Promise.all([
      page.locator('#score').boundingBox(),
      page.locator('#bossLife').boundingBox(),
      page.locator('#bossBeat b').evaluate((el) => parseFloat(getComputedStyle(el).fontSize)),
    ]);
    assert.ok(score.x + score.width < life.x, 'Boss HP must clear the score');
    assert.ok(lock >= 12, 'Keep the countdown legible on small phones');
  }
  assert.match(await page.textContent('#wave'), /Practice.*Vesper/);
  await checkAnimation(page);
  await home();

  await activate('v', '#viz');
  await mode('viz');
  const initial = await page.textContent('#preset');
  await activate('ArrowRight', '#next');
  assert.notEqual(await page.textContent('#preset'), initial);
  await checkAnimation(page);
  await activate('Escape', '#back');
  await mode('title');
}

async function monitorAudio(page, blockStart = false) {
  await page.addInitScript((block) => {
    window.AudioContext = class extends window.AudioContext {
      constructor(...args) {
        super(...args);
        window.phoneAudio = this;
        if (block) this.suspend();
      }
    };
    // Sample the actual output. A running context can still be silent.
    const connect = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (dest, ...args) {
      if (dest === window.phoneAudio?.destination) {
        const meter = window.phoneAudio.createAnalyser();
        connect.call(this, meter);
        const data = new Float32Array(meter.fftSize);
        window.hasSignal = () => {
          meter.getFloatTimeDomainData(data);
          return data.some((sample) => Math.abs(sample) > 0.01);
        };
      }
      return connect.call(this, dest, ...args);
    };
  }, blockStart);
}

async function titleMusic(page, blocked) {
  await monitorAudio(page, blocked);
  await page.goto(game);
  const label = () => page.getAttribute('#listen', 'aria-label');
  if (blocked) {
    assert.equal(await label(), 'Play music');
    assert.match(await page.textContent('#tempo'), /tap for music/i);
    await page.tap('#help');
    await page.waitForFunction(() => window.hasSignal?.());
    await page.tap('#close');
  }
  await page.waitForFunction(() => window.hasSignal?.(), null, { timeout: 3500 });
  assert.equal(await label(), 'Pause music');
  await page.tap('#listen');
  await page.setViewportSize({ width: 844, height: 390 });
  // Resizing the viewport can finish before the game receives its resize event.
  const logo = page.locator('#title.wide h1');
  await logo.waitFor();
  const title = await logo.boundingBox();
  const start = await page.locator('#start').boundingBox();
  assert.ok(
    title.x + title.width < start.x && start.height >= 44,
    'Wide phone menu fits beside the logo'
  );
  await page.touchscreen.tap(75, 215);
  assert.equal(await label(), 'Play music', 'A deliberate pause must survive rotation and taps');
  await page.waitForFunction(() => !window.hasSignal());
  await page.tap('#mute');
  await page.reload();
  assert.equal(await label(), 'Play music');
  await page.touchscreen.tap(75, 215);
  assert.equal(await page.getAttribute('#mute', 'aria-label'), 'Unmute (M)');
  assert.equal(await page.evaluate(() => !!window.hasSignal?.()), false);
  await page.tap('#mute');
  await page.waitForFunction(() => window.hasSignal?.());
}

async function mobileAudio(page) {
  // Keep Chromium's real audio engine and simulate an OS interruption.
  await monitorAudio(page);
  await page.goto(game);
  await page.tap('#start');
  await page.waitForFunction(() => window.phoneAudio?.currentTime > 0.1);
  await page.evaluate(() => window.phoneAudio.suspend());
  const frozen = await page.evaluate(() => window.phoneAudio.currentTime);
  await page.touchscreen.tap(72, 570);
  await page.waitForFunction((t) => window.phoneAudio.currentTime > t + 0.05, frozen, { timeout: 2500 });
  await page.evaluate(() => window.phoneAudio.suspend());
  await page.tap('#soundRetry');
  await page.waitForFunction(() => window.phoneAudio.state === 'running');
  await page.locator('#soundRetry').waitFor({ state: 'hidden' });
  await page.tap('#pause');
  await page.waitForFunction(() => window.phoneAudio.state === 'suspended');
  await page.tap('#singleTouch');
  assert.equal(await page.evaluate(() => window.phoneAudio.state), 'suspended');
  await page.evaluate(() => {
    window.phoneAudio.resume = function () {
      delete this.resume;
      return Promise.reject(new DOMException('Needs another tap', 'NotAllowedError'));
    };
  });
  await page.tap('#accept');
  await page.locator('#soundRetry').waitFor({ timeout: 2000 });
  await page.tap('#soundRetry');
  await page.waitForFunction(() => window.phoneAudio.state === 'running');
}

async function tabletControls(page) {
  await page.goto(game);
  await page.tap('#start');
  const joystick = page.locator('#movePad');
  const aim = page.locator('#aimPad');
  assert.ok(await aim.isHidden(), 'Portrait keeps the floating aim control');
  assert.ok(await joystick.isVisible(), 'Show a movement stick before the first touch');
  const origin = await joystick.boundingBox();
  assert.ok(origin.x + origin.width < 410);
  const cdp = await page.context().newCDPSession(page);
  const drag = (type, ...touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
  await drag('touchStart', { id: 1, x: 110, y: 800 }, { id: 2, x: 690, y: 800 });
  await drag('touchMove', { id: 1, x: 180, y: 800 }, { id: 2, x: 690, y: 740 });
  await drag('touchEnd');
  await page.setViewportSize({ width: 1180, height: 820 });
  assert.ok(await aim.isVisible(), 'Landscape shows both sticks');
  const target = await aim.boundingBox();
  assert.ok(target.x > 590);
  await drag('touchStart', {
    id: 2,
    x: target.x + target.width / 2 + 28,
    y: target.y + target.height / 2,
  });
  await page.waitForFunction(() => {
    const cap = document.querySelector('#aimCap').getBoundingClientRect();
    const ring = document.querySelector('#aimPad').getBoundingClientRect();
    return cap.x + cap.width / 2 > ring.x + ring.width / 2 + 20;
  });
  await page.setViewportSize({ width: 820, height: 1180 });
  await page.locator('#aimPad.engaged').waitFor({ state: 'detached' });
  await drag('touchEnd');
  await page.setViewportSize({ width: 1180, height: 820 });
  const [skill, pulse] = await Promise.all(
    ['#skill', '#pulse'].map((s) => page.locator(s).boundingBox())
  );
  assert.ok(skill.x > 590 && pulse.x + pulse.width <= 1180);
  assert.ok(skill.height >= 44 && pulse.height >= 44);
  // Hold the movement stick while tapping Dash with the other thumb.
  const move = { id: 1, x: 185, y: 530 };
  await drag('touchStart', { id: 1, x: 130, y: 540 });
  await drag('touchMove', move);
  await drag('touchStart', move, { id: 2, x: skill.x + skill.width / 2, y: skill.y + skill.height / 2 });
  await page.locator('#skill.cool').waitFor();
  await drag('touchEnd');
  await page.keyboard.press('i');
  await page.keyboard.press('Escape');
  await page.locator('#panel[open] #aimModes').waitFor();
  await page.tap('#accept');
  await page.setViewportSize({ width: 568, height: 320 });
  await page.tap('#pause');
  await page.locator('#panel[open] #touchModes').waitFor();
  const bounds = await page.locator('#accept').boundingBox();
  assert.ok(bounds.y >= 0 && bounds.y + bounds.height <= 320, 'Resume must be visible in landscape');
  assert.ok(
    await page.locator('#panel').evaluate((p) => p.scrollHeight <= p.clientHeight + 1),
    'All pause actions should fit in landscape'
  );
  await page.tap('#close', { timeout: 3000 });
  await page.locator('#panel').waitFor({ state: 'hidden' });
  await page.tap('#pause');
  await page.tap('#moveRight');
  await page.tap('#accept');
  const right = await joystick.boundingBox();
  assert.ok(right.x > 284);
  const left = await aim.boundingBox();
  assert.ok(left.x + left.width < 284);
  assert.ok(left.y + left.height < (await page.locator('#actions').boundingBox()).y);
  assert.ok((await page.locator('#actions').boundingBox()).x < 284);
  await page.tap('#pulse');
  await page.locator('#pulse.cool').waitFor();
  await page.reload();
  await page.tap('#help');
  assert.equal(await page.getAttribute('#moveRight', 'aria-pressed'), 'true');
  await page.tap('#singleTouch');
  await page.tap('#accept');
  assert.ok(await aim.isHidden(), 'One thumb never needs an aim stick');
  assert.ok((await joystick.boundingBox()).x > 284);
  await page.tap('#pause');
  await page.tap('#moveLeft');
  await page.tap('#accept');
  assert.ok((await joystick.boundingBox()).x < 284);
}

for (const [name, width, height, touch] of [
  ['keyboard', 1280, 720, false],
  ['touch', 320, 568, true],
  ['tablet', 820, 1180, true],
  ['mobile audio', 390, 844, true],
  ['title music', 390, 844, true],
  ['title music blocked', 390, 844, true],
]) {
  test('standalone game offline — ' + name, async (t) => {
    const browser = await chromium.launch({
      args: name.startsWith('title') ? ['--autoplay-policy=no-user-gesture-required'] : [],
    });
    t.after(() => browser.close());
    const page = await browser.newPage({
      viewport: { width, height },
      isMobile: touch,
      hasTouch: touch,
      offline: true,
    });
    page.setDefaultTimeout(10000);
    const problems = [];
    page.on('pageerror', (error) => problems.push(error.stack || error.message));
    page.on('request', (request) => {
      const url = request.url();
      // The scoreboard is allowed to try. Everything has to work without an answer.
      if (url !== game && !/^(data|blob):|^https:\/\/scores\.shwimp\.dev\//.test(url))
        problems.push('External request: ' + url.slice(0, 200));
    });
    try {
      if (name === 'mobile audio') await mobileAudio(page);
      else if (name.startsWith('title')) await titleMusic(page, name.endsWith('blocked'));
      else if (name === 'tablet') await tabletControls(page);
      else await exercise(page, touch);
      assert.equal(problems.length, 0, 'Errors while playing offline');
    } catch (error) {
      const screenshot = path.join('test-results', name + '.png');
      await page.screenshot({ path: screenshot, timeout: 5000 }).catch((e) => t.diagnostic(e.message));
      for (const problem of problems) t.diagnostic(problem);
      throw error;
    }
  });
}
