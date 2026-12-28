// Generates Android launcher icons and splash screens from the CheK logo.
// Uses assets/chek-logo.jpg when present, otherwise renders assets/chek-logo.svg.
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const res = path.join(root, 'android/app/src/main/res');
const rasterLogo = path.join(root, 'assets/chek-logo.jpg');
const src = fs.existsSync(rasterLogo) ? rasterLogo : path.join(root, 'assets/chek-logo.svg');
const svgDensity = 600;

const DENSITIES = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };

const mask = (size, radius) =>
  Buffer.from(
    `<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg"><rect width="${size}" height="${size}" rx="${radius}" ry="${radius}" fill="#fff"/></svg>`,
  );

async function roundedLogo(size) {
  const radius = Math.round(size * 0.22);
  const input = src.endsWith('.svg') ? sharp(src, { density: svgDensity }) : sharp(src);
  return input
    .resize(size, size, { fit: 'cover' })
    .composite([{ input: mask(size, radius), blend: 'dest-in' }])
    .png()
    .toBuffer();
}

async function foreground(size) {
  const inner = Math.round(size * 0.6);
  const logo = await roundedLogo(inner);
  return sharp({
    create: { width: size, height: size, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite([{ input: logo, gravity: 'center' }])
    .png()
    .toBuffer();
}

for (const [d, scale] of Object.entries(DENSITIES)) {
  const dir = path.join(res, `mipmap-${d}`);
  if (!fs.existsSync(dir)) continue;
  const icon = Math.round(48 * scale);
  const launcher = await roundedLogo(icon);
  fs.writeFileSync(path.join(dir, 'ic_launcher.png'), launcher);
  fs.writeFileSync(path.join(dir, 'ic_launcher_round.png'), launcher);
  fs.writeFileSync(path.join(dir, 'ic_launcher_foreground.png'), await foreground(Math.round(108 * scale)));
  console.log('icons', d, icon);
}

// Splash screens: replace every splash.png with a branded one of the same size.
function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name === 'splash.png') out.push(p);
  }
  return out;
}

for (const file of walk(res)) {
  const meta = await sharp(file).metadata();
  const w = meta.width || 1080;
  const h = meta.height || 1920;
  const bg = Buffer.from(
    `<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="g" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="#0F7D5A"/><stop offset="0.55" stop-color="#0A5D44"/><stop offset="1" stop-color="#063A2B"/></linearGradient></defs>
      <rect width="${w}" height="${h}" fill="url(#g)"/>
      <circle cx="${w * 0.85}" cy="${h * 0.12}" r="${Math.min(w, h) * 0.22}" fill="#ffffff" fill-opacity="0.06"/>
      <circle cx="${w * 0.1}" cy="${h * 0.86}" r="${Math.min(w, h) * 0.2}" fill="#ffffff" fill-opacity="0.05"/>
    </svg>`,
  );
  const logoSize = Math.round(Math.min(w, h) * 0.3);
  const logo = await roundedLogo(logoSize);
  await sharp(bg)
    .composite([{ input: logo, gravity: 'center' }])
    .png()
    .toFile(file);
  console.log('splash', path.relative(res, file), w, h);
}
