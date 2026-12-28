// Builds public/data/seed.json from curated Egyptian staples + Open Food Facts (Egypt) pages.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dataDir = path.join(root, 'data');

const curatedRaw = JSON.parse(fs.readFileSync(path.join(dataDir, 'curated.json'), 'utf8'));

const CAT_EMOJI = {
  dairy: '🥛', produce: '🍅', groceries: '🛒', beverages: '🥤', tea: '☕', meat: '🍗',
  frozen: '🧊', bakery: '🍞', snacks: '🍫', canned: '🥫', detergents: '🧼',
  personal: '🧴', baby: '🍼', spices: '🧂', home: '🧻', other: '📦',
};

const products = [];
const seenBarcodes = new Set();

curatedRaw.forEach((row, i) => {
  const [name, nameEn, brand, category, price, priceUnit, size, emoji, barcode] = row;
  products.push({
    id: `c-${i + 1}`,
    barcode: barcode || '',
    name,
    nameEn: nameEn || '',
    brand: brand || '',
    category,
    price: typeof price === 'number' ? price : null,
    priceUnit,
    size: size || '',
    emoji: emoji || CAT_EMOJI[category] || '📦',
    keywords: '',
    source: 'curated',
  });
  if (barcode) seenBarcodes.add(barcode);
});

function mapCategory(tags, name) {
  const t = (tags || []).join(' ').toLowerCase();
  const n = (name || '').toLowerCase();
  const has = (...keys) => keys.some((k) => t.includes(k) || n.includes(k));
  if (has('baby', 'infant formula', 'diaper')) return 'baby';
  if (has('detergent', 'cleaning', 'laundry', 'dishwash', 'bleach', 'soap', 'air freshener', 'household')) return 'detergents';
  if (has('cosmetic', 'shampoo', 'toothpaste', 'hygiene', 'deodorant', 'skin', 'hair', 'shaving', 'personal care')) return 'personal';
  if (has('tea', 'coffee', 'cocoa', 'cappuccino', 'nescafe')) return 'tea';
  if (has('water', 'beverage', 'juice', 'soda', 'soft drink', 'energy drink', 'nectar', 'drink')) return 'beverages';
  if (has('dairy', 'milk', 'cheese', 'yogurt', 'yoghurt', 'butter', 'cream', 'egg', 'labneh')) return 'dairy';
  if (has('bread', 'bakery', 'biscuit', 'croissant', 'cake', 'toast', 'rusk')) return 'bakery';
  if (has('frozen', 'ice cream')) return 'frozen';
  if (has('meat', 'poultry', 'chicken', 'beef', 'fish', 'seafood', 'sausage', 'burger', 'lamb')) return 'meat';
  if (has('snack', 'chocolate', 'candy', 'confectionery', 'chips', 'crisps', 'gum', 'sweet', 'popcorn', 'nuts')) return 'snacks';
  if (has('canned', 'preserved', 'olive', 'tuna', 'tomato paste', 'fava', 'beans')) return 'canned';
  if (has('spice', 'pepper', 'salt', 'herb', 'condiment', 'sauce', 'vinegar', 'ketchup', 'mayonnaise', 'dressing')) return 'spices';
  if (has('fruit', 'vegetable', 'fresh produce', 'potato', 'onion', 'tomato')) return 'produce';
  if (has('cereal', 'rice', 'pasta', 'flour', 'sugar', 'oil', 'grain', 'legume', 'honey', 'jam', 'halva', 'tahini', 'food cupboard')) return 'groceries';
  return 'other';
}

let offCount = 0;
const offFiles = [];
for (let p = 1; p <= 50; p++) offFiles.push(`off_${p}.json`);
for (const fname of fs.readdirSync(dataDir)) {
  if (/^catq_.*\.json$/.test(fname)) offFiles.push(fname);
}
for (const fname of offFiles) {
  const f = path.join(dataDir, fname);
  if (!fs.existsSync(f)) continue;
  let d;
  try {
    d = JSON.parse(fs.readFileSync(f, 'utf8'));
  } catch {
    continue;
  }
  for (const it of d.products || []) {
    offCount++;
    const code = String(it.code || '').replace(/\D/g, '');
    if (!/^\d{8,14}$/.test(code) || seenBarcodes.has(code)) continue;
    const nameEn = (it.product_name || it.product_name_en || '').trim();
    const nameAr = (it.product_name_ar || '').trim();
    const name = nameAr || nameEn;
    if (!name || name.length < 2) continue;
    seenBarcodes.add(code);
    const category = mapCategory(it.categories_tags, `${name} ${nameEn}`);
    products.push({
      id: `o-${code}`,
      barcode: code,
      name: name.slice(0, 90),
      nameEn: nameEn && nameEn !== name ? nameEn.slice(0, 90) : '',
      brand: (it.brands || '').split(',')[0].trim().slice(0, 50),
      category,
      price: null,
      priceUnit: 'piece',
      size: (it.quantity || it.serving_size || '').toString().trim().slice(0, 30),
      emoji: CAT_EMOJI[category],
      keywords: '',
      source: 'off',
    });
  }
}

fs.mkdirSync(path.join(root, 'public/data'), { recursive: true });
fs.writeFileSync(path.join(root, 'public/data/seed.json'), JSON.stringify(products));
const byCat = {};
for (const p of products) byCat[p.category] = (byCat[p.category] || 0) + 1;
console.log('curated:', curatedRaw.length, '| OFF raw:', offCount, '| total:', products.length);
console.log('by category:', JSON.stringify(byCat));
console.log('size KB:', Math.round(JSON.stringify(products).length / 1024));
