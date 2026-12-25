// İmza an ve yolculuk. Tek sürücü: u = bölümde kaydırılan ekran sayısı.
//   0..GIRIS            halka, Kırşehir merkezli gök haritasına açılır
//   GIRIS..+N*DURAK     kamera durakları tarih sırasıyla gezer
//   son CIKIS           kamera geri çekilir, bütün ışınlar görünür
// Azimutal eş uzaklık izdüşümünde merkezden çıkan her düz çizgi gerçek yön ve gerçek uzaklıktır.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CIKIS, DURAK, GIRIS } from '../data/hikaye';
import { isTouch, onPage, prefersReducedMotion } from '../engine';
import { yildiz } from './yildiz';

const bant = gsap.utils.clamp(0, 1);
const inOut = gsap.parseEase('power2.inOut');
const kar = (a: number, b: number, t: number) => a + (b - a) * t;
type Kamera = { x: number; y: number; s: number; ex: number; ey: number }; // dünya odağı (km), ölçek, odağın ekrandaki yeri

onPage(({ intro }) => {
  const bolum = document.querySelector<HTMLElement>('[data-gok]');
  if (!bolum) return;
  const sec = <T extends Element = HTMLElement>(q: string) => bolum.querySelector<T>(q)!;
  const hepsi = <T extends Element = HTMLElement>(q: string) => [...bolum.querySelectorAll<T>(q)];
  const yildizlar = hepsi<HTMLAnchorElement>('[data-yildiz]');
  const okuma = sec('[data-okuma]'), ilkOkuma = okuma.textContent!;
  yildizlar.forEach((y) => {
    const goster = () => { okuma.textContent = y.dataset.bilgi!; }, sil = () => { okuma.textContent = ilkOkuma; };
    y.addEventListener('pointerenter', goster); y.addEventListener('focus', goster);
    y.addEventListener('pointerleave', sil); y.addEventListener('blur', sil);
  });
  if (prefersReducedMotion()) return;

  const sahne = sec('[data-sahne]'), tuval = sec<HTMLCanvasElement>('canvas'), c = tuval.getContext('2d')!;
  const satirlar = hepsi('[data-satir] > span'), giris = sec('[data-giris]'), not = sec('[data-not]'), son = sec('[data-son]'), gec = sec('.gok__gec');
  const sayac = sec('[data-sayac]'), km = sec('[data-sayac] [data-km]'), yon = sec('[data-sayac] [data-yon]'), ay = sec('[data-ay]');
  const kartlar = hepsi('[data-kart]').map((el) => ({ el, foto: el.querySelector<HTMLElement>('[data-foto]')!, img: el.querySelector<HTMLElement>('[data-foto] img')!, rozet: el.querySelector<HTMLElement>('[data-rozet]')!, kutu: el.querySelector<HTMLElement>('[data-yazi]')!, yazi: el.querySelectorAll<HTMLElement>('[data-yazi] > *') }));
  const veri = yildizlar.map((el) => ({ el, x: +el.dataset.x!, y: +el.dataset.y!, km: +el.dataset.km!, yon: el.dataset.yon!, gun: +el.dataset.gun!, svg: el.querySelector<SVGElement>('svg')!, et: el.querySelector<HTMLElement>('[data-etiket]')! }));
  // Aynı yere giden yıldızlar tam üst üste iner; o an varılan, yoksa ilki görünür.
  const ayniYer = veri.map((d) => veri.flatMap((v, i) => (v.x === d.x && v.y === d.y ? [i] : [])));
  const dolgu = hepsi('[data-dolgu]'), N = veri.length, HALKA = N + dolgu.length, TOPLAM = GIRIS + N * DURAK + CIKIS;

  let kara: Path2D | null = null, secili: Path2D | null = null, kirli = true;
  fetch(sec<HTMLImageElement>('.gok__yedek').src).then((r) => r.text()).then((t) => { const d = [...t.matchAll(/ d="([^"]*)"/g)]; kara = new Path2D(d[0]![1]); secili = new Path2D(d[1]![1]); kirli = true; }).catch(() => {});

  let w = 0, h = 0, dpr = 1, dar = false, R = 0, mx = 0, my = 0, tam: Kamera, duraklar: Kamera[] = [];
  const olc = () => {
    w = sahne.clientWidth; h = sahne.clientHeight; dar = w < 900 && h > w; dpr = Math.min(devicePixelRatio, dar ? 1.5 : 1.75);
    tuval.width = w * dpr; tuval.height = h * dpr;
    // Dar ekranda halkanın tepesi iki satırlık menünün altında kalmasın (86 px menü + yarım yıldız).
    R = dar ? Math.min(w * 0.38, h * 0.142, h * 0.262 - 106) : Math.min(h * 0.35, w * 0.32, h * 0.487 - (h < 500 ? 86 : 100));
    mx = w / 2; my = dar ? h * 0.262 : h * 0.487;
    tam = dar ? { x: 0, y: 0, s: (w * 0.84) / 3800, ex: w * 0.93, ey: h * 0.5 } : { x: 0, y: 0, s: Math.min(w * 0.72, h * 1.28) / 3900, ex: w * 0.8, ey: h * 0.76 };
    const ex = dar ? w * 0.5 : w * 0.24, ey = dar ? h * 0.2 : h * 0.4;
    duraklar = veri.map((v) => ({ x: v.x, y: v.y, s: tam.s * (dar ? 5 : 3.6), ex, ey }));
    kirli = true;
  };
  olc();
  const S = { hedef: 0, u: 0, dogus: 0, aci: 0, ix: 0, iy: 0, tx: 0, ty: 0 };
  const st = ScrollTrigger.create({ trigger: bolum, start: 'top top', end: 'bottom bottom', onUpdate: (t) => { S.hedef = t.progress * TOPLAM; }, onRefresh: (t) => { olc(); S.hedef = t.progress * TOPLAM; } });
  const isaretci = (e: PointerEvent) => { S.tx = (e.clientX / innerWidth - 0.5) * 26; S.ty = (e.clientY / innerHeight - 0.5) * 26; };
  if (!isTouch()) addEventListener('pointermove', isaretci, { passive: true });

  const ara = (a: Kamera, b: Kamera, t: number): Kamera => {
    // Uzak duraklar arasında kamera önce yükselir, sonra alçalır.
    const cokus = Math.min(0.62, Math.hypot(a.x - b.x, a.y - b.y) / 3200) * Math.sin(Math.PI * t);
    return { x: kar(a.x, b.x, t), y: kar(a.y, b.y, t), s: Math.exp(kar(Math.log(a.s), Math.log(b.s), t)) * (1 - cokus * 0.75), ex: kar(a.ex, b.ex, t), ey: kar(a.ey, b.ey, t) };
  };
  const yaz = (el: HTMLElement, t: string) => { if (el.textContent !== t) el.textContent = t; };

  function ciz(k: Kamera, acilis: number, isin: (i: number) => number) {
    const ox = k.ex - k.x * k.s, oy = k.ey - k.y * k.s;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, tuval.width, tuval.height);
    if (acilis <= 0) return;
    c.setTransform(k.s * dpr, 0, 0, k.s * dpr, ox * dpr, oy * dpr);
    const px = 1 / k.s;
    if (kara && secili) {
      c.globalAlpha = bant(acilis * 1.6 - 0.3); c.lineWidth = px * 0.8; c.lineJoin = 'round';
      c.fillStyle = '#0932bd'; c.strokeStyle = '#3f66ea'; c.fill(kara); c.stroke(kara);
      c.fillStyle = '#2f5cf0'; c.strokeStyle = '#8aa5ff'; c.fill(secili); c.stroke(secili);
    }
    c.lineWidth = px; c.strokeStyle = '#a9bdff';
    for (let r = 500; r <= 4500; r += 500) { c.globalAlpha = 0.5 * acilis; c.beginPath(); c.arc(0, 0, r * (0.2 + 0.8 * inOut(acilis)), 0, Math.PI * 2); c.stroke(); }
    c.strokeStyle = '#ffd21f';
    veri.forEach((v, i) => {
      const t = isin(i); if (t <= 0) return;
      c.globalAlpha = 0.95; c.lineWidth = px * 1.6; c.beginPath(); c.moveTo(0, 0); c.lineTo(v.x * t, v.y * t); c.stroke();
    });
    c.globalAlpha = acilis; c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, px * 5, 0, Math.PI * 2); c.fill();
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.font = `600 13px Archivo`; c.textAlign = dar ? 'right' : 'left'; c.fillText('Kırşehir', ox + (dar ? -8 : 12), oy + (dar ? 20 : 5));
    c.font = '500 12px Archivo'; c.fillStyle = '#cdd8ff'; c.globalAlpha = acilis * 0.95; c.textAlign = 'center';
    for (let r = 1000; r <= 4000; r += 1000) c.fillText(`${r.toLocaleString('tr-TR')} km`, ox - r * k.s * 0.94, oy + r * k.s * 0.34);
  }

  let oncekiU = -1;
  const kare = (zaman: number, dt: number) => {
    const kutu = bolum.getBoundingClientRect();
    if (kutu.bottom < 0 || kutu.top > innerHeight) return;
    S.u += (S.hedef - S.u) * Math.min(1, dt * 0.008);
    if (Math.abs(S.hedef - S.u) < 0.0004) S.u = S.hedef;
    S.aci += dt * 0.00004;
    S.ix += (S.tx - S.ix) * 0.06; S.iy += (S.ty - S.iy) * 0.06;
    const u = S.u, hareketli = Math.abs(u - oncekiU) > 0.0003 || kirli;

    const v = (u - GIRIS) / DURAK, i = Math.floor(v), f = v - i;
    const cikis = bant((u - GIRIS - N * DURAK) / (CIKIS * 0.7));
    let k = tam, etkin = -1, yol = 0;
    if (v >= 0 && i < N) { etkin = i; yol = inOut(bant(f / 0.42)); k = ara(i ? duraklar[i - 1]! : tam, duraklar[i]!, yol); }
    else if (v >= N) k = ara(duraklar[N - 1]!, tam, inOut(cikis));
    const ox = k.ex - k.x * k.s, oy = k.ey - k.y * k.s;

    const halka = (n: number) => {
      const a = -Math.PI / 2 + (n / HALKA) * Math.PI * 2 + S.aci + (1 - S.dogus) * 1.3, r = R * S.dogus;
      return { a, hx: mx + Math.cos(a) * r + S.ix, hy: my + Math.sin(a) * r + S.iy };
    };
    // Hareketliliği olmayan yıldızlar haritaya uçmaz: halkada küçülüp söner.
    dolgu.forEach((el, i) => {
      const { hx, hy } = halka(N + i), t = inOut(bant((u - 0.1 - i * 0.04) / 0.5));
      el.style.transform = `translate3d(${hx.toFixed(1)}px,${hy.toFixed(1)}px,0) scale(${(1 - t).toFixed(3)}) rotate(${(t * 72).toFixed(1)}deg)`;
      el.style.visibility = t < 1 ? 'visible' : 'hidden';
    });
    veri.forEach((d, n) => {
      const t = inOut(bant((u - 0.22 - n * 0.05) / 1.05)), { a, hx, hy } = halka(n);
      const gx = ox + d.x * k.s, gy = oy + d.y * k.s, kavis = Math.sin(t * Math.PI) * 80;
      d.el.style.transform = `translate3d(${(kar(hx, gx, t) + kavis * Math.sin(a)).toFixed(1)}px,${(kar(hy, gy, t) - kavis * Math.cos(a)).toFixed(1)}px,0)`;
      const varis = n === etkin ? yol : 0, kirp = t > 0.99 ? 1 + 0.09 * Math.sin(zaman * 1.6 + n * 1.9) : 1;
      d.svg.style.transform = `scale(${(kar(1, kar(dar ? 0.3 : 0.36, 0.95, varis), t) * kirp).toFixed(3)}) rotate(${(t * 72 + varis * 72).toFixed(1)}deg)`;
      // Yolculukta sayaç ile kartın altına düşen yıldızlar çekilir; varılan yerin adını kart söyler.
      const engel = etkin >= 0 && n !== etkin && (gx < 0 || gx > w || gy < 0 || gy > h || (dar ? gy < h * 0.17 || gy > h * 0.33 : gx < w * 0.42 && gy > h * 0.74));
      d.el.style.visibility = engel || (t > 0.99 && n !== (ayniYer[n]!.includes(etkin) ? etkin : ayniYer[n]![0])) ? 'hidden' : 'visible';
      d.et.style.opacity = String(bant((t - 0.85) / 0.15) * (n === etkin ? 1 - yol : 1));
    });

    if (hareketli) {
      ciz(k, bant((u - 0.35) / 1), (n) => (cikis > 0 || n < etkin ? 1 : n === etkin ? yol : 0));
      satirlar.forEach((el, n) => { el.style.transform = `translate3d(0,${(-150 * inOut(bant((u - 0.06 - n * 0.06) / 0.5))).toFixed(1)}%,0)`; });
      const g = 1 - bant((u - 0.04) / 0.3); giris.style.opacity = String(g); giris.style.visibility = g ? 'visible' : 'hidden';
      const nt = bant((u - 1.35) / 0.25) * (1 - bant((u - GIRIS + 0.1) / 0.2)); not.style.opacity = String(nt); not.style.visibility = nt ? 'visible' : 'hidden';
      gec.style.opacity = String(1 - g); gec.style.visibility = g === 1 ? 'hidden' : 'visible';
      const so = bant((cikis - 0.6) / 0.4); son.style.opacity = String(so); son.style.visibility = so ? 'visible' : 'hidden';
      const sy = etkin >= 0 ? bant(v * 6) : 1 - bant(cikis * 4); const syg = u < GIRIS ? 0 : sy; sayac.style.opacity = String(syg);
      if (etkin >= 0) { yaz(km, Math.round(veri[etkin]!.km * yol).toLocaleString('tr-TR')); yaz(yon, veri[etkin]!.yon); }
      ay.style.transform = `scaleX(${(etkin < 0 ? +(v >= N) * veri[N - 1]!.gun : kar(etkin ? veri[etkin - 1]!.gun : 0, veri[etkin]!.gun, yol)).toFixed(4)})`;
      kartlar.forEach((kt, n) => {
        const y = v - n; // kartın yerel zamanı
        kt.el.style.display = y > -2 && y < 2 ? 'block' : ''; // görseller sırası yaklaşınca iner
        const acik = inOut(bant((y - 0.12) / 0.26)) * (n === N - 1 ? 1 - inOut(bant(cikis / 0.35)) : 1 - inOut(bant((y - 0.95) / 0.18)));
        kt.el.style.visibility = acik > 0.001 ? 'visible' : 'hidden';
        if (acik <= 0.001) return;
        kt.foto.style.clipPath = acik > 0.999 ? 'none' : yildiz(kt.foto.clientWidth, kt.foto.clientHeight, acik, (1 - acik) * 0.9);
        kt.kutu.style.clipPath = `inset(0 0 ${((1 - acik) * 100).toFixed(1)}% 0)`;
        kt.img.style.transform = `scale(${(1.22 - 0.16 * bant(y)).toFixed(4)})`;
        const rz = inOut(bant((y - 0.36) / 0.22)) * acik; kt.rozet.style.transform = `scale(${rz.toFixed(3)}) rotate(${((1 - rz) * -90 + y * 14).toFixed(1)}deg)`;
        kt.yazi.forEach((el, m) => { const t = inOut(bant((y - 0.3 - m * 0.03) / 0.2)) * acik; el.style.opacity = String(t); el.style.transform = `translate3d(0,${((1 - t) * 34).toFixed(1)}px,0)`; });
      });
      kirli = false; oncekiU = u;
    }
  };
  gsap.ticker.add(kare);
  intro.to(S, { dogus: 1, duration: 1.8, ease: 'expo.out' }, 0);
  return () => { gsap.ticker.remove(kare); st.kill(); removeEventListener('pointermove', isaretci); };
});
