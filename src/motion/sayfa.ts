// Sayfa parçaları: dizin önizlemesi, fotoğraf nehri, yanan metin, ölçekler, açılan kapak, kapanış halkası, büyüteç.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { isTouch, onPage, onScroll, prefersReducedMotion, startScroll, stopScroll } from '../engine';
import { yildiz } from './yildiz';

onPage(() => {
  const liste = document.querySelector<HTMLElement>('[data-dizin]'), kutu = document.querySelector<HTMLElement>('[data-onizleme]');
  if (!liste || !kutu || isTouch() || prefersReducedMotion()) return;
  const img = kutu.querySelector('img')!;
  const x = gsap.quickTo(kutu, 'x', { duration: 0.7, ease: 'power3.out' }), y = gsap.quickTo(kutu, 'y', { duration: 0.7, ease: 'power3.out' });
  gsap.set(kutu, { scale: 0, rotate: -45 });
  let px = 0, py = 0, acik = false;
  const git = (e: PointerEvent) => { px = e.clientX; py = e.clientY; x(px); y(py); };
  const ac = (e: Event) => { acik = true; img.src = (e.currentTarget as HTMLElement).dataset.foto!; gsap.to(kutu, { scale: 1, rotate: 0, duration: 0.7, ease: 'expo.out', overwrite: 'auto' }); };
  // Bir kez kapanır: her kaydırma adımında yeniden başlarsa ekranda takılı kalır.
  const kapat = () => { if (acik) gsap.to(kutu, { scale: 0, rotate: 45, duration: 0.45, ease: 'power3.in', overwrite: 'auto' }); acik = false; };
  liste.querySelectorAll('a').forEach((a) => a.addEventListener('pointerenter', ac));
  liste.addEventListener('pointerleave', kapat);
  addEventListener('pointermove', git, { passive: true });
  const birak = onScroll(() => { if (!liste.contains(document.elementFromPoint(px, py))) kapat(); });
  return () => { removeEventListener('pointermove', git); birak(); };
});

onPage(() => {
  if (prefersReducedMotion()) return;
  // Ülke adları dar kesimden kendi genişliğine açılır.
  gsap.utils.toArray<HTMLElement>('[data-genis]').forEach((el) => {
    gsap.fromTo(el, { fontStretch: '62%' }, { fontStretch: `${el.dataset.genis}%`, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 94%', once: true } });
  });
  // Fotoğraf nehri: üç sıra, karşıt yönler. Yalnızca kaydırmayla akar.
  gsap.utils.toArray<HTMLElement>('[data-nehir]').forEach((el, i) => {
    const pay = () => el.scrollWidth - innerWidth;
    // Klavyeyle gelinen kare ekran dışındaysa sıra ona kadar kayar.
    let dx = 0;
    const odak = () => {
      const a = el.querySelector('a:focus-visible'), r = a?.getBoundingClientRect(), once = dx;
      dx = r ? gsap.utils.clamp(24 - (r.left - dx), innerWidth - 24 - (r.right - dx), 0) : 0;
      if (dx !== once) el.style.translate = `${dx}px`;
    };
    el.addEventListener('focusin', odak); el.addEventListener('focusout', () => requestAnimationFrame(odak));
    gsap.fromTo(el, { x: () => (i % 2 ? -pay() : 0) }, { x: () => (i % 2 ? 0 : -pay()), ease: 'none', onUpdate: odak, scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.8, invalidateOnRefresh: true } });
  });
  // Kelime kelime yanan cümle
  gsap.utils.toArray<HTMLElement>('[data-yan]').forEach((el) => {
    gsap.fromTo(el.querySelectorAll('span'), { opacity: 0.42 }, { opacity: 1, stagger: 0.5, ease: 'none', scrollTrigger: { trigger: el, start: 'top 78%', end: 'bottom 45%', scrub: true } });
  });
  gsap.utils.toArray<HTMLElement>('[data-cubuk]').forEach((el) => {
    gsap.from(el, { scaleX: 0, ease: 'none', scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 55%', scrub: 0.5 } });
  });
  // Hareketlilik kapağı: yıldız biçimli kare, kaydırdıkça bütün ekranı açar.
  const kapak = document.querySelector<HTMLElement>('[data-kapak]');
  if (kapak) {
    const o = { t: 0.17 }, img = kapak.querySelector<HTMLElement>('img')!;
    const ciz = () => { kapak.style.clipPath = o.t > 0.995 ? 'none' : yildiz(kapak.offsetWidth, kapak.offsetHeight, o.t); };
    ciz();
    gsap.timeline({ scrollTrigger: { trigger: kapak.parentElement, start: 'top bottom', end: 'top top', scrub: 0.5, onRefresh: ciz } })
      .to(o, { t: 1, ease: 'power1.in', onUpdate: ciz }, 0).fromTo(img, { scale: 1.3 }, { scale: 1, ease: 'none' }, 0);
  }
  // Kapanış: on iki yıldız halkaya döner.
  const halka = document.querySelector<HTMLElement>('[data-halka]');
  if (halka) {
    gsap.fromTo(halka, { scale: 1.9 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: halka.closest('footer'), start: 'top 85%', end: 'bottom bottom', scrub: 0.8 } });
    // Halka döner, yıldızlar bayraktaki gibi dik kalır.
    gsap.to(halka.firstElementChild, { rotation: 360, duration: 160, ease: 'none', repeat: -1 });
    gsap.to(halka.querySelectorAll('svg'), { rotation: '-=360', transformOrigin: '50% 50%', duration: 160, ease: 'none', repeat: -1 });
  }
});

onPage(() => {
  const d = document.querySelector<HTMLDialogElement>('[data-buyutec]');
  const kareler = [...document.querySelectorAll<HTMLButtonElement>('[data-buyut]')];
  if (!d || !kareler.length) return;
  const img = d.querySelector('img')!, yazi = d.querySelector<HTMLElement>('[data-yazi]')!;
  let i = 0;
  const koy = (n: number) => {
    i = (n + kareler.length) % kareler.length;
    const k = kareler[i]!;
    img.src = k.dataset.buyut!; img.alt = k.querySelector('img')!.alt;
    yazi.textContent = `${k.dataset.yazi} (${i + 1}/${kareler.length})`;
    if (!prefersReducedMotion()) gsap.fromTo(img, { scale: 0.94, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'expo.out' });
  };
  kareler.forEach((k, n) => k.addEventListener('click', () => { koy(n); d.showModal(); stopScroll(); }));
  d.querySelector('[data-onceki]')!.addEventListener('click', () => koy(i - 1));
  d.querySelector('[data-sonraki]')!.addEventListener('click', () => koy(i + 1));
  d.querySelector('[data-kapat]')!.addEventListener('click', () => d.close());
  d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
  d.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') koy(i - 1); if (e.key === 'ArrowRight') koy(i + 1); });
  d.addEventListener('close', () => { startScroll(); kareler[i]?.focus(); });
});

document.fonts?.ready.then(() => ScrollTrigger.refresh());
