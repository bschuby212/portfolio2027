/** The black pill: scroll progress, current section, and a list that jumps to each section. */
const SECTIONS = {
  'vbss-2026': ['intro-vb-fixed', 'approach', 'constraint-ssolutions-vb', 'user-feedback-vb', 'invoice-redesign', 'contract-redesign', 'dashboard-redesign', 'final-ui', 'reception-vb'],
  'healthy-mind-map': ['introduction', 'rebrand', 'onboarding', 'design-rationale', 'gamification', 'final-product-ui'],
};
/** The Healthy Mind Map list folds away after a jump, the Vendor Bridge one stays open, as on the live site. */
const CLOSES = new Set(['healthy-mind-map']);

export function mount(root) {
  const page = document.body.dataset.page;
  const nav = root.querySelector('nav');
  const [bar, list] = nav.children;
  const ring = nav.querySelectorAll('circle')[1];
  const percent = bar.lastElementChild;
  const caret = bar.querySelector('span[aria-hidden]');
  const items = [...list.querySelectorAll('button')];
  const targets = SECTIONS[page].map((id) => document.getElementById(id));
  const length = parseFloat(ring.getAttribute('stroke-dasharray'));
  let open = false;

  const setOpen = (v) => {
    open = v;
    nav.style.setProperty('--open-height', `${68 + items.at(-1).offsetTop + items.at(-1).offsetHeight - items[0].offsetTop}px`);
    nav.classList.toggle('is-open', v);
    caret.style.transform = v ? 'rotate(180deg)' : '';
    list.style.cssText += v ? ';opacity:1;transform:none;pointer-events:auto' : ';opacity:0;transform:translateY(-6px);pointer-events:none';
    list.inert = !v;
    bar.setAttribute('aria-expanded', v);
  };

  const update = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = Math.max(0, Math.min(1, scrollY / max));
    ring.setAttribute('stroke-dashoffset', length * (1 - p));
    percent.textContent = `${Math.round(p * 100)}%`;
    let active = 0;
    targets.forEach((t, i) => { if (t.getBoundingClientRect().top <= innerHeight * 0.35) active = i; });
    items.forEach((b, i) => {
      b.style.color = i === active ? 'rgb(255, 255, 255)' : 'rgb(181, 181, 181)';
      b.firstElementChild.style.opacity = i === active ? 1 : 0;
    });
  };

  list.style.width = '212px';                           // its open width, so labels never wrap while closed
  bar.tabIndex = 0;
  bar.style.cursor = 'pointer';
  bar.setAttribute('role', 'button');
  bar.addEventListener('click', () => setOpen(!open));
  bar.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpen(!open); } });
  items.forEach((b, i) => b.addEventListener('click', () => {
    scrollTo({ top: targets[i].getBoundingClientRect().top + scrollY, behavior: 'smooth' });
    if (CLOSES.has(page)) setOpen(false);
  }));
  document.addEventListener('pointerdown', (e) => { if (open && !nav.contains(e.target)) setOpen(false); });
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  setOpen(false);
  update();
}
