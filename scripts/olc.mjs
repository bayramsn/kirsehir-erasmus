// Archivo genişlik eksenini ölçer: her kelime hedef ölçüyü (em) dolduracak font-stretch değerini bulur.
import { chromium } from 'playwright';
const b = await chromium.launch(), p = await b.newPage(); await p.goto('http://127.0.0.1:4400/404');
const bul = (kelimeler, agirlik, aralik, hedef) => p.evaluate(async ([ks, a, ls, h]) => {
  await document.fonts.ready; await document.fonts.load(`${a} 100px Archivo`, 'Kırşehirİ');
  const e = document.createElement('span'); e.style.cssText = `position:absolute;white-space:nowrap;font:${a} 100px Archivo;letter-spacing:${ls}em`; document.body.append(e);
  const olc = (k, g) => { e.textContent = k; e.style.fontStretch = g + '%'; return e.offsetWidth / 100; };
  return Object.fromEntries(ks.map((k) => { let l = 62, r = 125; for (let i = 0; i < 14; i++) { const m = (l + r) / 2; olc(k, m) < h ? (l = m) : (r = m); } return [k, [+l.toFixed(1), olc(k, l), olc(k, 62), olc(k, 125)]]; }));
}, [kelimeler, agirlik, aralik, hedef]);
console.log(await bul(['Portekiz', 'Polonya', 'İspanya', 'Danimarka', 'Macaristan', 'Hollanda', 'Yunanistan', 'İtalya', 'Malta', 'Çekya', 'Romanya', 'Almanya', 'Litvanya', 'Kuzey Makedonya'], 820, -0.025, 4.3));
console.log(await bul(['ERASMUS+', 'OKUL EĞİTİMİ', 'AKREDİTASYONU'], 850, -0.02, 6.1));
await b.close();
