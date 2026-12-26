/** The white "View →" pill that replaces the cursor over project images. */
const PILL = `<div style="display:inline-flex;align-items:center;gap:10px;padding:10px 15px;border-radius:999px;background:#FFFFFF;box-shadow:0px 12px 24px rgba(0,0,0,0.2);color:#212324;font-family:Inter, sans-serif;font-size:20px;font-weight:500;line-height:1;white-space:nowrap;transform:scale(1);transition:transform 140ms ease"><span>View</span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" stroke="rgba(168,168,168,1)" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"></path></svg></div>`;

/** Shows the pill inside `root` while the pointer is over anything matching `selector`. */
export function viewCursor(root, selector) {
  const holder = root.style.position ? root : Object.assign(root, { style: `${root.style.cssText};position:relative` });
  const pill = document.createElement('div');
  pill.setAttribute('aria-hidden', 'true');
  pill.style.cssText = 'position:absolute;left:0;top:0;z-index:50;pointer-events:none;opacity:0;transition:opacity 140ms;transform:translate3d(-200px,-200px,0) translate(-50%,-50%)';
  pill.innerHTML = PILL;
  holder.append(pill);
  root.addEventListener('pointermove', (e) => {
    const over = e.pointerType !== 'touch' && !!e.target.closest(selector);
    pill.style.opacity = over ? 1 : 0;
    if (!over) return;
    const box = root.getBoundingClientRect();
    pill.style.transform = `translate3d(${e.clientX - box.x}px, ${e.clientY - box.y}px, 0) translate(-50%, -50%)`;
  });
  root.addEventListener('pointerleave', () => { pill.style.opacity = 0; });
}
