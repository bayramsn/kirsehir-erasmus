// Site geneli hareket: yıldız perdesi, yükleyici, geri çekilen üst çubuk. İlk sayfadan önce bir kez çalışır.
import { gsap } from 'gsap';
import { onScroll, setLoaderExit, setLoaderFormat, setTransition } from '../engine';
import { delik, yildiz } from './yildiz';

function perde(el: HTMLElement, bicim: typeof yildiz, sure: number) {
  const o = { r: 0 };
  return gsap.to(o, { r: 1, duration: sure, ease: 'power3.inOut', onUpdate: () => { el.style.clipPath = bicim(innerWidth, innerHeight, o.r, (1 - o.r) * 0.9); } });
}

export function setupMotion() {
  setTransition({
    leave: (c) => gsap.timeline().set(c, { autoAlpha: 1 }).add(perde(c, yildiz, 0.75)),
    enter: (c) => gsap.timeline().add(perde(c, delik, 0.95)).set(c, { autoAlpha: 0, clipPath: 'none' }),
  });
  setLoaderFormat((p) => String(Math.round(p * 0.12)));
  setLoaderExit((root) => {
    const tl = gsap.timeline().to(root.querySelector('[data-loader-out]'), { autoAlpha: 0, duration: 0.2 });
    // Ana sayfada yükleyicinin tek yıldızı yerinde on ikiye bölünür: zemin aynı, geçiş görünmez.
    return document.querySelector('[data-gok]') ? tl.set(root, { autoAlpha: 0 }) : tl.add(perde(root, delik, 0.9));
  });

  let son = 0;
  onScroll(({ y }) => {
    const h = document.documentElement.classList;
    h.toggle('kaydi', y > 40);
    if (Math.abs(y - son) < 4) return;
    h.toggle('cekil', y > 200 && y > son);
    son = y;
  });
}
