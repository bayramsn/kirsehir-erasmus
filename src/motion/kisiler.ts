// Her yıldız bir kişi: dağınık gökten sayıya, role ve ilçeye dizilir.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { onPage, prefersReducedMotion } from '../engine';

onPage(() => {
  const bolum = document.querySelector<HTMLElement>('[data-kisiler]');
  if (!bolum || prefersReducedMotion()) return;
  const alan = bolum.querySelector<HTMLElement>('[data-kisi-alan]')!, adimlar = [...bolum.querySelectorAll<HTMLElement>('[data-adim]')];
  const y = [...alan.querySelectorAll<HTMLElement>('[data-kisi]')], etiketler = [...alan.querySelectorAll<HTMLElement>('[data-grup]')];
  const ease = gsap.parseEase('power3.inOut');
  let dizilis: { x: number; y: number }[][] = [];
  const rasgele = (i: number, k: number) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };

  const olc = () => {
    const W = alan.clientWidth, H = alan.clientHeight;
    const kur = (tur: string, sutun: number) => {
      const g = etiketler.filter((e) => e.dataset.grup === tur), satir = Math.ceil(g.length / sutun), gw = W / sutun, gh = H / satir;
      const n = g.map((e) => y.filter((k) => tur === 'hep' || k.dataset[tur] === e.dataset.deger));
      const buyuk = Math.max(...n.map((a) => a.length)), ust = 44;
      let kol = 1, c = 0;
      for (let k = 1; k <= buyuk; k++) { const b = Math.min((gw - 24) / k, (gh - ust - 16) / Math.ceil(buyuk / k)); if (b > c) { c = b; kol = k; } }
      c = Math.min(c, 70);
      const yer: { x: number; y: number }[] = [];
      g.forEach((e, i) => {
        const gx = (i % sutun) * gw, gy = Math.floor(i / sutun) * gh;
        e.style.left = `${gx}px`; e.style.top = `${gy}px`;
        n[i]!.forEach((k, m) => { yer[y.indexOf(k)] = { x: gx + (m % kol) * c + c / 2, y: gy + ust + Math.floor(m / kol) * c + c / 2 }; });
      });
      return yer;
    };
    const dar = W < 620;
    dizilis = [y.map((_, i) => ({ x: (rasgele(i, 1) * 1.5 - 0.25) * W, y: (rasgele(i, 2) * 1.3 - 0.15) * H })), kur('hep', 1), kur('rol', dar ? 1 : 2), kur('ilce', dar ? 2 : 3)];
  };
  olc();
  const uygula = (p: number) => {
    const v = Math.min(p * 3.5, 3); // dağınık → 88 → rol → ilçe, sonda bekler
    y.forEach((el, i) => {
      const t = gsap.utils.clamp(0, 2.9999, v * 1.0), a = Math.floor(t), f = ease(gsap.utils.clamp(0, 1, ((t - a) * 1.75) - (i / y.length) * 0.55));
      const A = dizilis[a]![i]!, B = dizilis[a + 1]![i]!;
      const s = a === 0 ? 0.35 + f * 0.65 : 1;
      el.style.transform = `translate3d(${(A.x + (B.x - A.x) * f).toFixed(1)}px,${(A.y + (B.y - A.y) * f).toFixed(1)}px,0) rotate(${((a + f) * 72).toFixed(1)}deg) scale(${s.toFixed(3)})`;
    });
    const adim = v < 1.35 ? 0 : v < 2.35 ? 1 : 2;
    adimlar.forEach((el, i) => el.classList.toggle('etkin', i === adim));
    etiketler.forEach((e) => { const k = { hep: 1, rol: 2, ilce: 3 }[e.dataset.grup!]!; e.style.opacity = String(gsap.utils.clamp(0, 1, 1 - (Math.abs(v - k) - 0.12) * 4)); });
  };
  uygula(0);
  ScrollTrigger.create({ trigger: bolum, start: 'top 60%', end: 'bottom bottom', scrub: 0.6, onUpdate: (t) => uygula(t.progress), onRefresh: (t) => { olc(); uygula(t.progress); } });
});
