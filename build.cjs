const fs = require('fs'),
  src = (file) => fs.readFileSync(__dirname + '/src/' + file, 'utf8'),
  font = (f, n) =>
    fs.readFileSync(
      __dirname + '/node_modules/@fontsource/' + f + '/files/' + f + '-latin-' + n + '-normal.woff2',
      'base64'
    );
let i = 71,
  R = () => (i = (Math.imul(i, 1664525) + 1013904223) >>> 0) / 4294967296,
  grain = '';
for (let j = 0; j < 630; j++) {
  const x = Math.floor(R() * 670 - 20),
    y = Math.floor(R() * 228 - 18),
    b = j % 5 ? 6 + R() * 47 : 1 + R() * 8;
  grain +=
    'M' +
    x +
    ' ' +
    y +
    'l' +
    b.toFixed(1) +
    ' ' +
    (-b * (j % 4 ? 0.114 : 0.78)).toFixed(1) +
    ' -' +
    (b * 0.8).toFixed(1) +
    ' ' +
    (b * (j % 4 ? 0.091 : 0.624) + 0.2 + R() * 1.5).toFixed(1) +
    'z';
}
const songs = ['night-circuit', 'ion', 'solar', 'red'].map((file) =>
  fs.readFileSync(__dirname + '/assets/' + file + '.mp3', 'base64')
);
const code =
  [
    'core',
    'audio',
    'art',
    'fleet',
    'space',
    'visuals',
    'fields',
    'scenes',
    'roads',
    'bosses',
    'boss-art',
    'controls',
    'powerups',
    'combat',
    'studio',
    'hangar',
    'upgrades',
    'evolutions',
    'draft',
    'boss-room',
    'ui',
  ]
    .map((k) => src(k + '.js'))
    .join('\n') +
  '\nconst songs=' +
  JSON.stringify(songs) +
  ';';
const out = src('index.html')
  .replace(
    '__CSS__',
    () =>
      src('style.css') +
      src('hangar.css') +
      src('draft.css') +
      src('bosses.css') +
      src('scores.css') +
      '\n' +
      src('studio.css').replace('__ATLAS__', fs.readFileSync(__dirname + '/assets/atlas.jpg', 'base64'))
  )
  .replace('__ORBITRON__', font('orbitron', 900))
  .replace('__OXANIUM__', font('oxanium', 700))
  .replace('__LOGO__', () => src('logo.svg').replace('__GRAIN__', grain))
  .replace('__SCORECADE__', () => fs.readFileSync(__dirname + '/node_modules/scorecade/dist/scorecade.js', 'utf8'))
  .replace('__CODE__', () => code)
  .replace(
    '__LICENSES__',
    () =>
      ['NOTICE.md', 'LICENSE']
        .map((file) => fs.readFileSync(__dirname + '/' + file, 'utf8'))
        .join('\n') +
      '\n' +
      ['@fontsource/orbitron', '@fontsource/oxanium', 'scorecade']
        .map((a) =>
          fs
            .readFileSync(__dirname + '/node_modules/' + a + '/LICENSE', 'utf8')
            .replaceAll('--', '—')
        )
        .join('\n')
  );
new (require('node:vm').Script)(out.split('<script>')[1].split('</script>')[0]);
if (/__[A-Z]+__/.test(out)) throw new Error('Unresolved template placeholder');
fs.mkdirSync(__dirname + '/dist', { recursive: true });
fs.writeFileSync(__dirname + '/dist/index.html', out);
