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
  await activate('Enter', '#start');
  await mode('play');
  await checkAnimation(page);
  await activate('Space', '#pulse');
  await page.locator('#pulse.cool').waitFor();
  await pause();
  await activate('e', '#showRecipes');
  await page.locator('#recipeBook[open] #recipeList article').first().waitFor();
  assert.match(await page.textContent('#recipeList'), /Laser choir/i);
  await activate('e', '#closeRecipes');
  await page.locator('#recipeBook').waitFor({ state: 'hidden' });
  await activate('p', '#accept');
  await page.locator('#panel').waitFor({ state: 'hidden' });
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

for (const [name, width, height, touch] of [
  ['keyboard', 1280, 720, false],
  ['touch', 320, 568, true],
]) {
  test('standalone game offline — ' + name, async (t) => {
    const browser = await chromium.launch();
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
      await exercise(page, touch);
      assert.equal(problems.length, 0, 'Errors while playing offline');
    } catch (error) {
      const screenshot = path.join('test-results', name + '.png');
      await page.screenshot({ path: screenshot, timeout: 5000 }).catch((e) => t.diagnostic(e.message));
      for (const problem of problems) t.diagnostic(problem);
      throw error;
    }
  });
}
