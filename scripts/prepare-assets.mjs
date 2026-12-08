// Converts the supplied reference photos (left untouched in the project root)
// into optimised WebP assets under public/assets.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '..');
const files = fs.readdirSync(root).filter((f) => /\.(jpe?g|png)$/i.test(f));
const find = (needle) => {
  const f = files.find((x) => x.includes(needle));
  if (!f) throw new Error('missing asset: ' + needle);
  return path.join(root, f);
};

const landscapes = {
  asir: 'رجال ألمع', riyadh: 'حي الطريف', makkah: 'المسجد الحرام', madinah: 'المسجد النبوي',
  eastern: 'الأحساء', qassim: 'بالمذنب', hail: 'أعيرف', tabuk: 'الديسة', jouf: 'قلعة مارد',
  northern: 'درب زبيدة', jazan: 'فرسان', najran: 'قصر العان', baha: 'ذي عين',
};
const foods = {
  asir: 'عسير —', riyadh: 'الرياض —', makkah: 'مكة المكرمة — السليق', madinah: 'الأرز المديني',
  eastern: 'الشرقية —', qassim: 'القصيم —', hail: 'حائل —', tabuk: 'تبوك —', jouf: 'الجوف —',
  northern: 'الحدود الشمالية —', jazan: 'جازان —', najran: 'نجران —', baha: 'الباحة —',
};

const out = (...p) => {
  const f = path.join(root, 'public', 'assets', ...p);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  return f;
};

for (const [id, needle] of Object.entries(landscapes)) {
  const src = find(needle);
  const meta = await sharp(src).metadata();
  await sharp(src).rotate().resize({ width: 1920, withoutEnlargement: true }).webp({ quality: 80 }).toFile(out('landscapes', `${id}.webp`));
  await sharp(src).rotate().resize({ width: 900, withoutEnlargement: true }).webp({ quality: 72 }).toFile(out('landscapes', `${id}-sm.webp`));
  console.log('landscape', id, meta.width + 'x' + meta.height);
}
for (const [id, needle] of Object.entries(foods)) {
  const src = find(needle);
  const meta = await sharp(src).metadata();
  await sharp(src).rotate().resize({ width: 1200, withoutEnlargement: true }).webp({ quality: 82 }).toFile(out('foods', `${id}.webp`));
  await sharp(src).rotate().resize({ width: 480, withoutEnlargement: true }).webp({ quality: 70 }).toFile(out('foods', `${id}-sm.webp`));
  console.log('food', id, meta.width + 'x' + meta.height);
}
const logo = find('WhatsApp');
await sharp(logo).resize({ width: 640 }).webp({ quality: 86 }).toFile(out('brand', 'logo.webp'));
await sharp(logo).extract({ left: 280, top: 130, width: 270, height: 270 }).resize(64, 64).png().toFile(path.join(root, 'public', 'favicon.png'));
console.log('done');
