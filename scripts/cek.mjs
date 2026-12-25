// Kaydırma kareleri: node scripts/cek.mjs <yol> <genişlik> <yükseklik> <çıktı> <ekran,ekran,...>
import { chromium } from 'playwright';
const [, , yol, w, h, cikti, duraklar] = process.argv;
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: +w, height: +h }, hasTouch: +w < 800, isMobile: +w < 800 });
p.on('console', (m) => m.type() === 'error' && console.log('KONSOL', m.text())); p.on('pageerror', (e) => console.log('HATA', e.message));
await p.goto('http://127.0.0.1:4400' + yol); await p.waitForTimeout(3600);
const boy = await p.evaluate(() => [document.body.scrollHeight / innerHeight, document.documentElement.scrollWidth - innerWidth]);
console.log(yol, 'boy(ekran)', boy[0].toFixed(1), 'taşma', boy[1]);
let i = 0;
for (const d of duraklar.split(',')) {
  await p.evaluate((d) => scrollTo({ top: d < 0 ? document.body.scrollHeight : d * innerHeight, behavior: 'instant' }), +d);
  await p.waitForTimeout(1500); await p.screenshot({ path: `${cikti}-${String(i++).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 70 });
}
await b.close();
