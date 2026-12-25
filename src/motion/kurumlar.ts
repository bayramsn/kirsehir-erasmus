// "Bu yolu kim açtı?": her AB yıldızı ortaya uçup büyür, içinden bir kurumun logosu açılır, logo alttaki yerine oturur.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { onPage, prefersReducedMotion } from '../engine';
import { yildiz } from './yildiz';

const bant = gsap.utils.clamp(0, 1), io = gsap.parseEase('power2.inOut');
const kar = (a: number, b: number, t: number) => a + (b - a) * t;

onPage(() => {
  const bolum = document.querySelector<HTMLElement>('[data-kurumlar]');
  if (!bolum || prefersReducedMotion()) return;
  const sahne = bolum.querySelector<HTMLElement>('[data-kurum-sahne]')!, son = bolum.querySelector<HTMLElement>('[data-kurum-son]')!, bas = bolum.querySelector<HTMLElement>('h2')!;
  const k = [...bolum.querySelectorAll<HTMLElement>('[data-kurum]')].map((li) => ({ a: li.querySelector('a')!, y: li.querySelector('svg')!, img: li.querySelector('img')!, rol: li.querySelector<HTMLElement>('[data-rol]')!, dx: 0, dy: 0, L: 1, S: 1 }));
  const olc = () => {
    const w = sahne.clientWidth, h = sahne.clientHeight, dar = w < 900 && h > w;
    k.forEach((e) => {
      const li = e.a.parentElement!; // sahne ve satır konumlu değil: offset değerleri sahneye göre
      e.dx = w * (dar ? 0.5 : 0.7) - (li.offsetLeft + li.offsetWidth / 2);
      e.dy = h * (dar ? 0.34 : 0.43) - (li.offsetTop + e.a.offsetHeight / 2);
      const en = Math.min(w * (dar ? 0.74 : 0.36), +e.img.getAttribute('width')! * 1.7, (h * 0.34 * e.img.offsetWidth) / e.img.offsetHeight);
      e.L = en / e.img.offsetWidth; e.S = (h * (dar ? 0.34 : 0.56)) / e.y.clientHeight;
    });
  };
  const ciz = (p: number) => {
    const v = p * (k.length + 0.75) - 0.1;
    k.forEach((e, i) => {
      const y = v - i, git = io(bant(y / 0.32)), ac = io(bant((y - 0.3) / 0.22)), don = io(bant((y - 0.78) / 0.22)), yer = git * (1 - don);
      e.a.style.transform = `translate3d(${(e.dx * yer).toFixed(1)}px,${(e.dy * yer - Math.sin(git * Math.PI) * 60 * (1 - don)).toFixed(1)}px,0)`;
      e.a.style.zIndex = y > 0 && y < 1 ? '3' : '1';
      e.y.style.transform = `scale(${(kar(1, e.S, git) * (1 - ac)).toFixed(3)}) rotate(${(git * 72).toFixed(1)}deg)`;
      e.img.style.clipPath = ac > 0.999 ? 'none' : yildiz(e.img.offsetWidth, e.img.offsetHeight, ac);
      e.img.style.transform = `scale(${kar(e.L, 1, don).toFixed(3)})`;
      const t = io(bant((y - 0.32) / 0.16)) * (1 - io(bant((y - 0.78) / 0.12)));
      e.rol.style.opacity = String(t); e.rol.style.visibility = t ? 'visible' : 'hidden'; e.rol.style.transform = `translate3d(0,${((1 - t) * 40).toFixed(1)}px,0)`;
    });
    const s = io(bant((v - k.length) / 0.35));
    son.style.opacity = String(s); son.style.transform = `translate3d(0,${((1 - s) * 40).toFixed(1)}px,0)`;
    bas.style.opacity = String(1 - s);
  };
  olc(); ciz(0);
  ScrollTrigger.create({ trigger: bolum, start: 'top top', end: 'bottom bottom', scrub: 0.5, onRefresh: (t) => { olc(); ciz(t.progress); }, animation: gsap.fromTo({ p: 0 }, { p: 0 }, { p: 1, ease: 'none', onUpdate() { ciz((this.targets()[0] as { p: number }).p); } }) });
});

// Giriş ve altbilgi şeridi: logolar birer yıldızdan sırayla çıkar.
onPage(({ intro }) => {
  if (prefersReducedMotion()) return;
  document.querySelectorAll<HTMLElement>('.kunye').forEach((s) => {
    const tl = gsap.timeline();
    s.querySelectorAll<HTMLElement>('li').forEach((li, i) => {
      const img = li.querySelector('img')!, y = li.querySelector('svg')!, o = { r: 0 }, t = i * 0.16;
      gsap.set(img, { clipPath: 'circle(0px)' });
      tl.fromTo(y, { scale: 0, rotation: -72 }, { scale: 1, rotation: 0, duration: 0.5, ease: 'back.out(2)' }, t)
        .to(o, { r: 1, duration: 0.8, ease: 'power3.inOut', onUpdate: () => { img.style.clipPath = o.r > 0.999 ? 'none' : yildiz(img.offsetWidth, img.offsetHeight, o.r); } }, t + 0.4)
        .to(y, { scale: 0, duration: 0.4, ease: 'power2.in' }, t + 0.55);
    });
    if (s.closest('[data-gok]')) intro.add(tl, 0.7);
    else ScrollTrigger.create({ trigger: s, start: 'top bottom-=40', once: true, animation: tl });
  });
});
