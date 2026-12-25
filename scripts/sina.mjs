// Gezinme sınaması: arama, #sayfa bağlantısı, geri tuşu, büyüteç, konsol. node scripts/sina.mjs [kök]
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
const kok = process.argv[2] ?? 'http://127.0.0.1:4400';
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 800 } }), hata = [];
p.on('pageerror', (e) => hata.push(e.message)); p.on('console', (m) => m.type() === 'error' && hata.push(m.text()));
const dur = (ms) => p.waitForTimeout(ms), ust = (q) => p.evaluate((q) => document.querySelector(q).getBoundingClientRect().top, q);
await p.goto(kok + '/arsiv/'); await dur(2800);
await p.fill('#q', 'BÖCEK'); await p.waitForSelector('[data-sonuc] a');
assert.ok((await p.textContent('[data-sonuc]')).includes('Böcek'));
await p.fill('#q', 'forma'); await dur(400);
assert.ok(!(await p.locator('[data-sonuc] mark').evaluateAll((m) => m.some((x) => /[\p{L}]$/u.test(x.previousSibling.data)))), 'sözcük ortasından eşleşti');
await p.fill('#q', '<img src=x onerror=alert(1)>'); await dur(400);
assert.ok((await p.textContent('[data-durum]')).includes('raporda geçmiyor'));
await p.fill('#q', 'böcek'); await dur(400);
const href = await p.locator('[data-sonuc] a').first().getAttribute('href');
await p.locator('[data-sonuc] a').first().click(); await dur(2800);
const id = href.split('#')[1]; assert.ok(p.url().endsWith(href));
assert.ok(Math.abs((await ust('#' + id)) - 88) < 40, `#${id} hedefe inmedi: ${await ust('#' + id)}`);
await p.goto(kok + '/hareketlilik/polonya-zamosc/'); await dur(2600);
await p.locator('[data-buyut]').nth(3).click(); assert.ok(await p.locator('dialog[open]').isVisible());
await p.keyboard.press('ArrowRight'); assert.ok((await p.textContent('[data-yazi][aria-live]')).includes('(5/'));
await p.keyboard.press('Escape'); assert.equal(await p.locator('dialog[open]').count(), 0);
await p.goto(kok + '/'); await dur(3000);
await p.evaluate(() => document.querySelector('.dizin li:nth-child(6)').scrollIntoView({ behavior: 'instant', block: 'center' })); await dur(700);
const y0 = await p.evaluate(() => scrollY); await p.locator('.dizin li:nth-child(6) a').click(); await dur(2800);
assert.ok(p.url().includes('zamosc')); assert.ok(await p.evaluate(() => scrollY) < 5);
await p.goBack(); await dur(2800);
assert.ok(Math.abs((await p.evaluate(() => scrollY)) - y0) < 60, `geri tuşu: ${y0} yerine ${await p.evaluate(() => scrollY)}`);
// İleri tuşu, aramaya dönüş, yarıda kesilen ve üst üste gelen gezinmeler
await p.goto(kok + '/karsilastirma/'); await dur(2000); await p.evaluate(() => scrollTo({ top: 2000, behavior: 'instant' })); await dur(500);
await p.evaluate(() => document.querySelector('header a[href="/okullar/"]').click()); await dur(2300); await p.goBack(); await dur(2300);
assert.ok(Math.abs((await p.evaluate(() => scrollY)) - 2000) < 60, 'geri'); await p.goBack(); await dur(500); await p.goForward(); await dur(2500);
assert.ok(Math.abs((await p.evaluate(() => scrollY)) - 2000) < 60, `ileri: ${await p.evaluate(() => scrollY)}`);
await p.goto(kok + '/arsiv/?q=okul'); await dur(2500); await p.evaluate(() => scrollTo({ top: 6000, behavior: 'instant' })); await dur(500);
await p.evaluate(() => document.querySelectorAll('[data-sonuc] a')[20].click()); await dur(2500); await p.goBack(); await dur(2500);
assert.ok(Math.abs((await p.evaluate(() => scrollY)) - 6000) < 60, `aramaya dönüş: ${await p.evaluate(() => scrollY)}`);
await p.evaluate(() => { document.querySelector('header a[href="/okullar/"]').click(); setTimeout(() => document.querySelector('.skip-link').click(), 200); }); await dur(2800);
assert.equal(await p.evaluate(() => getComputedStyle(document.getElementById('curtain')).visibility), 'hidden', 'perde takılı kaldı');
await p.evaluate(() => { document.querySelector('header a[href="/okullar/"]').click(); document.addEventListener('astro:after-swap', () => document.querySelector('header a[href="/karsilastirma/"]').click(), { once: true }); }); await dur(3800);
assert.ok(p.url().endsWith('/karsilastirma/')); assert.equal(await p.evaluate(() => getComputedStyle(document.querySelector('h1')).visibility), 'visible', 'üst üste gezinme');
const q = await b.newPage(); await q.route(/\.js(\?|$)/, (r) => r.abort()); await q.goto(kok + '/'); await q.waitForTimeout(7300);
assert.ok(!(await q.locator('#loader').isVisible()) && (await q.locator('h1').isVisible()), 'betiksiz açılış'); await q.close();
// Yıllar: her yılın ana sayfası halkada 12 yıldızla açılır, yıl düğmesi aynı türden sayfaya götürür, arama eski yılları da bulur
for (const [y, n] of [['2021', 9], ['2022', 9], ['2023', 7], ['2024', 8]]) {
  await p.goto(`${kok}/${y}/`);
  assert.deepEqual(await p.evaluate(() => ['.dizin li', '.gok__yildizlar a', '[data-dolgu]'].map((s) => document.querySelectorAll(s).length)), [n, n, 12 - n], y);
}
// Üç yol: haritada ülkeye basınca listesi açılır; ülkeler de türler de 45 hareketliliğin hepsini kapsar
await p.goto(kok + '/'); await dur(3000); await p.click('.gok__yollar a[href="#ulkeler"]'); await dur(2500);
await p.locator('[data-kod="380"] circle').click(); await dur(400);
assert.ok(await p.locator('[data-ulke="380"][open] a').first().isVisible(), 'haritadan ülke açılmadı');
assert.deepEqual(await p.evaluate(() => ['.yillar a', '.ulkeler li', '.turler li'].map((s) => document.querySelectorAll(s).length)), [5, 45, 45]);
await p.goto(kok + '/okullar/'); await dur(2000); await p.click('.ust__yil a[href="/2023/okullar/"]'); await dur(2500);
assert.ok(p.url().endsWith('/2023/okullar/')); assert.equal(await p.textContent('.ust__yil [aria-current]'), '2023');
await p.goto(kok + '/arsiv/?q=Tefeyyüz'); await p.waitForSelector('[data-sonuc] a');
assert.ok((await p.textContent('[data-sonuc]')).includes('2023'), 'eski yıllar aranmıyor');
assert.deepEqual(hata, []); console.log('gezinme sınaması geçti'); await b.close();
