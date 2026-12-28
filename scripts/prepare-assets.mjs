// Copies runtime assets (app logo + offline OCR data) into public/ before building.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const nm = path.join(root, 'node_modules');

function copy(src, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
  return fs.statSync(dest).size;
}

// 1) App logo (prefer the high-res raster logo; otherwise render the SVG source)
const logoJpg = path.join(root, 'assets/chek-logo.jpg');
const logoOut = path.join(root, 'public/brand/logo.jpg');
if (fs.existsSync(logoJpg)) {
  copy(logoJpg, logoOut);
} else {
  const { default: sharp } = await import('sharp');
  fs.mkdirSync(path.dirname(logoOut), { recursive: true });
  await sharp(path.join(root, 'assets/chek-logo.svg'), { density: 300 }).resize(512, 512).jpeg({ quality: 90 }).toFile(logoOut);
}

// 2) Offline OCR data for Tesseract.js (Arabic + English)
const tess = path.join(root, 'public/tessdata');
fs.mkdirSync(tess, { recursive: true });
const files = [
  [path.join(nm, 'tesseract.js/dist/worker.min.js'), path.join(tess, 'worker.min.js')],
  [path.join(nm, 'tesseract.js-core/tesseract-core-simd-lstm.wasm.js'), path.join(tess, 'tesseract-core-simd-lstm.wasm.js')],
  [path.join(nm, 'tesseract.js-core/tesseract-core-relaxedsimd-lstm.wasm.js'), path.join(tess, 'tesseract-core-relaxedsimd-lstm.wasm.js')],
  [path.join(nm, 'tesseract.js-core/tesseract-core-lstm.wasm.js'), path.join(tess, 'tesseract-core-lstm.wasm.js')],
  [path.join(nm, '@tesseract.js-data/ara/4.0.0_best_int/ara.traineddata.gz'), path.join(tess, 'ara.traineddata.gz')],
  [path.join(nm, '@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz'), path.join(tess, 'eng.traineddata.gz')],
];
let total = 0;
for (const [src, dest] of files) {
  if (!fs.existsSync(src)) {
    console.warn('missing asset source:', src);
    continue;
  }
  total += copy(src, dest);
}
console.log(`assets ready: logo + tessdata (${(total / 1024 / 1024).toFixed(1)} MB)`);
