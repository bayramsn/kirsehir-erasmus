// Astro adapter (ClientRouter). Call start(setup) once from the layout's <script>.
// The leave animation runs IN PARALLEL with fetching the next page, so transitions add no latency.
import { boot, cleanup, enter, leave, startScroll, syncFlags } from './index';
import { playEnter } from './transition';

let navigating = false;
let y = 0;
let last: Event | null = null;
// Scroll position per history entry. Astro's own restore runs before .motion is back on <html>,
// so it is clamped to the shorter static page; keep the true value here.
const positions = new Map<number, number>();
let entry = 0;

export function start(setup?: () => void) {
  entry = history.state?.index ?? 0;
  document.addEventListener('astro:before-preparation', (e) => {
    last = e;
    positions.set(entry, scrollY);
    y = e.navigationType === 'traverse' ? (positions.get(history.state?.index) ?? history.state?.scrollY ?? 0) : 0;
    const load = e.loader;
    e.loader = async () => {
      await Promise.all([leave(), load()]);
      // Aborted by a same-page link: Astro fires no further events, so lift the curtain here.
      if (e.signal.aborted && last === e) { await playEnter(); startScroll(); }
    };
  });
  document.addEventListener('astro:before-swap', () => cleanup());
  document.addEventListener('astro:after-swap', () => {
    navigating = true; // set at the swap, so a late page-load of the previous page cannot clear it
    syncFlags(); // Astro replaces <html> attributes; restore flags before paint
    document.getElementById('loader')?.remove(); // the loader is first-load only
  });
  document.addEventListener('astro:page-load', () => {
    entry = history.state?.index ?? entry;
    if (!navigating) return void boot(setup); // first load (boot is idempotent)
    navigating = false;
    enter({ y });
  });
  // Module scripts run after parsing: boot now instead of waiting for the first astro:page-load.
  boot(setup);
}
