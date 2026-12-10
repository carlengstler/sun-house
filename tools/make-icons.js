// Draws the Sun House icon as SVG and writes every PNG the app needs:
//   npm run icons
// iOS app icon (1024, no transparency), splash screens, and web/home-screen icons.
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');

// isometric projection: world (x, y up, z south) -> svg point
function scene(cx, cy, k) {
  const P = ([x, y, z]) => [cx + (x - z) * k * 0.866, cy + (x + z) * k * 0.5 - y * k];
  const poly = (pts, fill) => `<polygon points="${pts.map(P).map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')}" fill="${fill}"/>`;
  const I = 1.25, T = 0.24, H = 0.66, R = 0.55, O = 1.08, A = [0, H + R, 0];
  return [
    // island underside (inverted pyramid) and dirt sides
    poly([[I, -T, -I], [I, -T, I], [0, -1.7, 0]], '#6e4f37'),
    poly([[-I, -T, I], [I, -T, I], [0, -1.7, 0]], '#8a6545'),
    poly([[I, 0, -I], [I, 0, I], [I, -T, I], [I, -T, -I]], '#9a7049'),
    poly([[-I, 0, I], [I, 0, I], [I, -T, I], [-I, -T, I]], '#b88555'),
    // grass top
    poly([[-I, 0, -I], [I, 0, -I], [I, 0, I], [-I, 0, I]], '#8fbf68'),
    // walls: east (shade) and south (sunlit)
    poly([[1, 0, -1], [1, 0, 1], [1, H, 1], [1, H, -1]], '#d9c9ae'),
    poly([[-1, 0, 1], [1, 0, 1], [1, H, 1], [-1, H, 1]], '#fbf3e2'),
    // south glass front and an east window
    poly([[-0.8, 0.1, 1.001], [0.8, 0.1, 1.001], [0.8, 0.5, 1.001], [-0.8, 0.5, 1.001]], '#fbfaf6'),
    poly([[-0.75, 0.13, 1.002], [0.75, 0.13, 1.002], [0.75, 0.47, 1.002], [-0.75, 0.47, 1.002]], '#7fbde4'),
    poly([[-0.03, 0.13, 1.003], [0.03, 0.13, 1.003], [0.03, 0.47, 1.003], [-0.03, 0.47, 1.003]], '#fbfaf6'),
    poly([[1.001, 0.22, -0.55], [1.001, 0.22, -0.15], [1.001, 0.5, -0.15], [1.001, 0.5, -0.55]], '#6aa6cc'),
    // hip roof: back faces first, then the two front faces
    poly([[-O, H - 0.04, -O], [O, H - 0.04, -O], A], '#c8664a'),
    poly([[-O, H - 0.04, -O], [-O, H - 0.04, O], A], '#c8664a'),
    poly([[O, H - 0.04, -O], [O, H - 0.04, O], A], '#9c4631'),
    poly([[-O, H - 0.04, O], [O, H - 0.04, O], A], '#b9553b'),
    // solar panels on the south slope
    poly([[-0.45, H + 0.1, 0.82], [0.45, H + 0.1, 0.82], [0.25, H + 0.33, 0.4], [-0.25, H + 0.33, 0.4]], '#1f3a64'),
  ].join('');
}
function sun(x, y, r) {
  let rays = '';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2, r1 = r * 1.25, r2 = r * (i % 2 ? 1.6 : 1.85);
    rays += `<line x1="${x + Math.cos(a) * r1}" y1="${y + Math.sin(a) * r1}" x2="${x + Math.cos(a) * r2}" y2="${y + Math.sin(a) * r2}"/>`;
  }
  return `<circle cx="${x}" cy="${y}" r="${r * 2.3}" fill="url(#glow)"/><g stroke="#ffd24d" stroke-width="${r * 0.16}" stroke-linecap="round">${rays}</g><circle cx="${x}" cy="${y}" r="${r}" fill="#ffd24d"/>`;
}
const defs = `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#78b0dc"/><stop offset=".55" stop-color="#b6d8ef"/><stop offset="1" stop-color="#f5e2bf"/></linearGradient>
<radialGradient id="glow"><stop offset="0" stop-color="#ffe9a0" stop-opacity=".9"/><stop offset="1" stop-color="#ffe9a0" stop-opacity="0"/></radialGradient></defs>`;

const icon = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024">${defs}<rect width="1024" height="1024" fill="url(#sky)"/>${sun(245, 235, 80)}${scene(540, 520, 168)}</svg>`;
const splash = `<svg xmlns="http://www.w3.org/2000/svg" width="2732" height="2732">${defs}<rect width="2732" height="2732" fill="url(#sky)"/>${sun(1180, 1080, 70)}${scene(1386, 1400, 160)}</svg>`;

(async () => {
  const out = async (svg, size, file) => {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    await sharp(Buffer.from(svg)).resize(size, size).flatten({ background: '#78b0dc' }).png().toFile(file);
    console.log('wrote', path.relative(root, file));
  };
  const ios = path.join(root, 'ios/App/App/Assets.xcassets');
  await out(icon, 1024, path.join(ios, 'AppIcon.appiconset/AppIcon-512@2x.png'));
  for (const f of ['splash-2732x2732.png', 'splash-2732x2732-1.png', 'splash-2732x2732-2.png'])
    await out(splash, 2732, path.join(ios, 'Splash.imageset', f));
  await out(icon, 1024, path.join(root, 'assets/icon-1024.png'));
  await out(icon, 512, path.join(root, 'www/icon-512.png'));
  await out(icon, 180, path.join(root, 'www/icon-180.png'));
})();
