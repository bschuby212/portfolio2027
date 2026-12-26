// @ts-nocheck
/* Page change: the clicked thumbnail grows into the first picture on the next page. The browser does the morph
   (cross-page view transitions: Chrome, Edge, Safari 18.2+; elsewhere it is a normal page load). This only says
   which picture is "hero" on the page being left. The page being opened names its own in src/style.css, and the
   trip back is set up by the inline script in index.html, which has to run before the first paint. */
const NAME = 'hero';
let named = null;
const clear = () => { if (named) named.style.viewTransitionName = ''; named = null; };

document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href]');
  if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const pic = a.querySelector('.mw-img, .case-still') || (a.closest('.tornado') && document.querySelector('.tn-hit'));
  if (!pic) return;
  clear();
  if (pic.matches('.tn-hit')) pic.dispatchEvent(new Event('freeze')); // the tornado is a canvas, so it swaps in a real image
  pic.style.viewTransitionName = NAME;
  named = pic;
});
addEventListener('pageshow', (e) => { if (e.persisted) { clear(); document.querySelector('.tn-hit')?.dispatchEvent(new Event('thaw')); } });

// have the next page's main picture ready by the time it is clicked
const warm = new Set();
const preload = (e) => {
  const a = e.target.closest?.('a[data-cover], .mw a, a.case'), src = a?.dataset.cover || a?.querySelector('img')?.src;
  if (src && !warm.has(src)) { warm.add(src); new Image().src = src; }
};
addEventListener('pointerover', preload, { passive: true });
addEventListener('focusin', preload);

export {};
