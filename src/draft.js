// The emblems use a common 80-unit view box with two layers of cut metal.
const emblems = {
  lance: [
    'M12 59 28 29 38 39 75 5 47 49 51 58 23 71 31 50ZM8 32 21 7 30 21ZM71 45 63 71 50 67Z',
    'M8 72 38 40 75 5 42 49Z M13 29 21 9 22 19ZM58 65 69 49 62 63Z',
  ],
  nova: [
    'M40 1 49 21 69 11 60 31 79 40 60 49 69 69 49 60 40 79 31 60 11 69 20 49 1 40 20 31 11 11 31 21ZM40 18 18 40 40 62 62 40Z',
    'M40 23 45 35 57 40 45 45 40 57 35 45 23 40 35 35Z M40 3 44 17 40 12 36 17Z',
  ],
  warp: [
    'M9 6H71V14H61V27L49 40 61 53V66H71V74H9V66H19V53L31 40 19 27V14H9ZM27 14V24L40 38 53 24V14ZM27 66H53V56L40 42 27 56Z',
    'M28 21H52L40 34ZM31 62 40 50 49 62ZM10 7H70V10H10ZM10 67H70V70H10Z',
  ],
  wings: [
    'M40 6 48 42 40 58 32 42ZM26 37 7 24 19 54 36 66ZM54 37 73 24 61 54 44 66Z',
    'M38 30 40 17 42 30V43L40 47 38 43ZM12 32 24 41 29 54ZM68 32 56 41 51 54Z',
  ],
  drone: [
    'M40 4 57 35 40 60 23 35ZM13 34 24 53 13 73 2 53ZM67 34 78 53 67 73 56 53Z',
    'M40 18 49 35 40 46 31 35ZM13 48 17 54 13 61 9 54ZM67 48 71 54 67 61 63 54Z',
  ],
  tempo: [
    'M10 26 40 8 70 26 61 33 40 21 19 33ZM10 45 40 27 70 45 61 52 40 40 19 52ZM10 64 40 46 70 64 61 71 40 59 19 71Z',
    'M13 26 40 10 67 26 40 16ZM13 45 40 29 67 45 40 35ZM13 64 40 48 67 64 40 54Z',
  ],
  heavy: [
    'M4 39H17L28 15 39 53 49 5 61 37H76V46H56L51 32 41 76 28 37 23 48H4Z',
    'M4 39H17L28 15 39 53 35 48 28 25 19 42H4ZM44 34 49 5 61 37H76V40H59L50 16Z',
  ],
  bank: [
    'M3 32 13 27 29 56 53 21 42 18 72 6 71 38 62 28 29 72ZM7 73H61V78H7Z',
    'M3 32 7 30 30 63 60 19 48 18 71 8 29 70Z',
  ],
  power: ['M46 4 12 47 34 46 26 76 68 30 46 32 59 4Z', 'M46 5 17 44 41 41 31 68 54 35 39 37Z'],
  echo: [
    'M34 19 14 40 34 61 39 55 25 40 39 25ZM46 19 41 25 55 40 41 55 46 61 66 40ZM40 31 48 40 40 49 32 40Z',
    'M25 10 2 40 25 70 28 66 9 40 28 14ZM55 10 78 40 55 70 52 66 71 40 52 14Z',
  ],
  ward: [
    'M40 4 70 16 65 48 54 64 40 76 26 64 15 48 10 16ZM40 15 21 22 25 46 40 63 55 46 59 22Z',
    'M40 19 54 25 51 43 40 57ZM40 6 13 17 16 20 40 11 64 20 67 17Z',
  ],
  haul: [
    'M10 13H25V45L31 54H49L55 45V13H70V49L56 69H24L10 49Z',
    'M10 13H25V25H10ZM55 13H70V25H55ZM40 6 48 22 40 38 32 22Z',
  ],
  boost: [
    'M8 44A32 32 0 0 1 60 15L70 7 72 33 45 30 54 22A23 23 0 0 0 18 44ZM72 39A32 32 0 0 1 20 66L10 74 8 49 35 52 26 60A23 23 0 0 0 62 39Z',
    'M43 20 25 46 38 45 35 60 55 35 43 36 50 20Z',
  ],
  hull: [
    'M40 5 71 22V57L40 75 9 57V22ZM40 13 16 27V53L40 67 64 53V27Z',
    'M34 21H46V34H59V46H46V59H34V46H21V34H34Z',
  ],
  chain: [
    'M13 20H29L51 49H64V31H54L46 40 40 31 50 20H70L76 26V54L70 60H46L23 31H15V49H25L33 40 40 49 29 60H10L4 54V26Z',
    'M8 25 13 20H29L51 49H64V54H49L27 25ZM47 30 51 21H70L74 25H52Z',
  ],
  flare: [
    'M40 1 47 24 67 12 56 32 79 40 56 48 67 68 47 56 40 79 33 56 13 68 24 48 1 40 24 32 13 12 33 24Z',
    'M40 16 45 35 63 40 45 45 40 64 35 45 17 40 35 35Z',
  ],
  ghost: [
    'M40 4 70 64 40 50 10 64ZM40 22 27 48 40 42 53 48ZM40 58 62 68 40 64 18 68Z',
    'M40 5 42 14 21 54 12 62ZM40 29 46 41 40 39 34 41ZM40 70 55 75H25Z',
  ],
  relay: [
    'M28 6H49L34 32 56 29 18 75 25 44H10ZM55 9H65L52 24H46ZM63 31H75L40 68Z',
    'M30 9H39L20 39 34 38 22 66 27 42H14ZM65 32H73L47 61Z',
  ],
  split: [
    'M40 72 31 42 40 7 49 42ZM28 44 10 16 12 44 34 68ZM52 44 70 16 68 44 46 68Z',
    'M40 17 43 45 40 58 37 45ZM14 29 25 46 27 55 17 44ZM66 29 55 46 53 55 63 44Z',
  ],
  coil: [
    'M40 4 70 16 65 48 54 64 40 76 26 64 15 48 10 16ZM40 13 19 22 23 46 40 65 57 46 61 22Z',
    'M39 19H51L41 36 54 34 33 60 37 43 26 44Z',
  ],
  rear: [
    'M6 7 34 25V52L19 74 22 40ZM74 7 46 25V52L61 74 58 40Z',
    'M9 11 29 30 25 55 24 39ZM71 11 51 30 55 55 56 39ZM40 31 44 57 40 71 36 57Z',
  ],
};
function modArt(id) {
  const [shell, inlay] = emblems[id],
    R = seed((modIds.indexOf(id) + 1) * 997);
  let stars = '';
  for (let j = 0; j < 95; j++) {
    const x = R() * 310 - 15,
      y = R() * 174;
    stars +=
      '<circle cx="' +
      floor(x) +
      '" cy="' +
      floor(y) +
      '" r="' +
      (0.3 + R()).toFixed(1) +
      '" fill="currentColor" opacity="' +
      (0.1 + R() * 0.9).toFixed(2) +
      '"/>';
  }
  return (
    '<svg class="emblem" viewBox="0 0 280 174" aria-hidden="true" stroke="none">' +
    '<defs><linearGradient id="steel-' +
    id +
    '" x1="0" y1="0" x2=".32" y2="1"><stop stop-color="white"/><stop offset=".3" stop-color="currentColor"/><stop offset=".56" stop-color="currentColor"/><stop offset="1" stop-color="var(--shade)"/></linearGradient></defs>' +
    '<g stroke="none">' +
    stars +
    '</g>' +
    '<g transform="translate(140 87)" stroke-width="1">' +
    '<g opacity=".45"><circle r="76" stroke-dasharray="1 5"/><circle r="70" stroke-dasharray="45 15 27 23"/>' +
    '<path d="M-70 0H-140M70 0H140M-75 -6H-121M75 6H121M-75 6H-90M75 -6H90"/></g>' +
    '<circle r="65" stroke-width="2" stroke-dasharray="38 64" stroke-dashoffset="-32"/>' +
    '<path d="M0 -59 51 -29V29L0 59 -51 29V-29Z" fill="var(--shade)" fill-opacity=".3" stroke-opacity=".65"/>' +
    '<path d="M-97 0l6 -5 6 5 -6 5Z M97 0l-6 -5 -6 5 6 5Z" fill="currentColor"/>' +
    '<g transform="translate(-40 -40)" class="symbol"><path d="' +
    shell +
    '" transform="translate(0 4)" fill="#160d36" fill-rule="evenodd"/>' +
    '<path d="' +
    shell +
    '" fill="url(#steel-' +
    id +
    ')" stroke="white" stroke-width="1.2" fill-rule="evenodd"/>' +
    '<path d="' +
    inlay +
    '" fill="white" stroke="none"/></g></g></svg>'
  );
}
function modClass(id) {
  return 'tier' + rarity(id) + 'Mod';
}
function showUpgrades() {
  const dialog = $('draftPanel');
  setText('draftWave', 'Wave ' + waveNumber(game.wave) + ' clear  ·  ' + fleet[player.id].name);
  $('choices').replaceChildren();
  game.offer.forEach((id, i) => {
    const mod = mods[id],
      level = rank(id) + 1;
    const button = document.createElement('button');
    const recipe = matchingRecipe(id);
    button.className = 'modCard ' + modClass(id) + (recipe ? ' canEvolve' : '');
    button.setAttribute('aria-keyshortcuts', String(i + 1));
    let pips = '';
    if (isFinite(mod.max))
      for (let j = 1; j <= mod.max; j++) pips += '<i class="' + (j <= level ? 'lit' : '') + '"></i>';
    button.innerHTML =
      '<span class="modTop"><span class="pickKey">' +
      (i + 1) +
      '</span><b>' +
      rarity(id) +
      '</b></span>' +
      '<span class="modImage">' +
      modArt(id) +
      '</span>' +
      '<span class="modCopy"><strong>' +
      mod.name +
      '</strong><span>' +
      mod.text(level) +
      '</span>' +
      (recipe ? '<em>↗ ' + recipe.name + '</em>' : '') +
      '</span>' +
      '<span class="modLevel"><span><b>' +
      modLabel(mod) +
      ' · </b>' +
      (level === 1 ? 'New' : 'Lv ' + (level - 1) + ' &rarr; ' + level) +
      '</span><span aria-hidden="true">' +
      pips +
      '</span></span>';
    button.onclick = () => chooseUpgrade(i);
    $('choices').appendChild(button);
  });
  const active = Object.keys(game.build);
  $('draftTips').innerHTML = active.length
    ? '<b>Build</b>' +
      active
        .map(
          (id) =>
            '<span class="' +
            modClass(id) +
            '">' +
            mods[id].name +
            (rank(id) > 1 ? ' ×' + rank(id) : '') +
            '</span>'
        )
        .join('')
    : '<span class="desktop">Press <b>1–3</b> or click a card.</span><span class="mobile">Tap a card.</span> Upgrades last for this run.';
  const ready = game.offer.map(matchingRecipe).filter(Boolean);
  if (ready.length)
    $('draftTips').innerHTML = ready
      .map((r) => '<span class="evoHint"><b>' + r.name + '</b> ' + r.text + '</span>')
      .join('');
  dialog.showModal();
  $('draftTitle').focus({ preventScroll: true });
  dialog.scrollTop = 0;
}
$('pauseDraft').onclick = () => pause();
$('draftPanel').oncancel = (e) => {
  e.preventDefault();
  if (!stopped) pause();
};
function focusUpgrade(back) {
  const buttons = [...$('choices').children];
  const at = buttons.indexOf(document.activeElement);
  const count = buttons.length;
  const next = at < 0 ? (back ? count - 1 : 0) : (at + (back ? -1 : 1) + count) % count;
  buttons[next].focus();
}
function upgradeKeys(e) {
  const key = e.code;
  if (key === 'Tab') return;
  if (key === 'Enter' || key === 'Space' || key === 'NumpadEnter') {
    // A held pulse key must never auto-select a card.
    if (e.repeat || document.activeElement === $('draftTitle')) e.preventDefault();
    return;
  }
  e.preventDefault();
  if (e.repeat) return;
  if (key === 'KeyP' || key === 'Escape') pause();
  if (key === 'KeyM') setMute(!muted);
  const digit = key.match(/^(?:Digit|Numpad)([1-3])$/);
  if (digit) chooseUpgrade(+digit[1] - 1);
  if (key.startsWith('Arrow')) focusUpgrade(key === 'ArrowLeft' || key === 'ArrowUp');
}
function showBuild(over) {
  const active = Object.keys(game.build),
    info = $('buildInfo');
  const count = Object.values(game.build).reduce((a, b) => a + b, 0);
  info.hidden = !count;
  info.open = false;
  setText(
    'buildName',
    fleet[player.id].name + '  ·  ' + count + (count === 1 ? ' upgrade' : ' upgrades')
  );
  $('buildItems').innerHTML = active
    .map(
      (id) =>
        '<div class="' +
        modClass(id) +
        '"><b>' +
        mods[id].name +
        ' · Lv ' +
        rank(id) +
        '</b><span>' +
        mods[id].text(rank(id)) +
        '</span></div>'
    )
    .join('');
  const enabled = recipes.filter((r) => evolved(r.key));
  $('buildItems').insertAdjacentHTML(
    'afterbegin',
    enabled
      .map(
        (r) => '<div class="evolvedMod"><b>' + r.name + ' · Evolved</b><span>' + r.text + '</span></div>'
      )
      .join('')
  );
  setText('showRecipes', 'Evolutions' + (enabled.length ? ' · ' + enabled.length + ' active' : ''));
  $('nextUpgrade').hidden = over;
  setText(
    'nextUpgrade',
    game.offer ? 'Upgrade ready' : 'Next upgrade after wave ' + waveNumber(game.wave + (game.wave % 2))
  );
}

function openRecipes() {
  const list = availableRecipes().sort((a, b) => parts(b) - parts(a));
  function parts(r) {
    return r.pair.filter(rank).length;
  }
  setText(
    'recipeProgress',
    fleet[player.id].name +
      ' · ' +
      list.filter((r) => evolved(r.key)).length +
      ' / ' +
      list.length +
      ' active'
  );
  $('recipeList').innerHTML = list
    .map((r) => {
      const count = parts(r);
      const pair = r.pair
        .map(
          (id) =>
            '<span class="' +
            (rank(id) ? 'collected' : '') +
            '">' +
            (rank(id) ? '✓ ' : '') +
            mods[id].name +
            '</span>'
        )
        .join(' + ');
      return (
        '<article data-count="' +
        count +
        '"><div><b>' +
        r.name +
        '</b><span>' +
        pair +
        '</span></div><p>' +
        r.text +
        '</p><small>' +
        (count === 2 ? 'Active' : count + ' / 2') +
        '</small></article>'
      );
    })
    .join('');
  $('recipeBook').showModal();
  $('recipeBook').scrollTop = 0;
}
$('showRecipes').onclick = $('draftRecipes').onclick = openRecipes;
$('closeRecipes').onclick = () => $('recipeBook').close();
