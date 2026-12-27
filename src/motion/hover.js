/**
 * Hover that also works by tap. With a mouse: on while over `zone` (or until it leaves `within`, if given).
 * On touch: a tap turns it on, and a second tap or a tap anywhere else turns it off.
 */
export function hover(zone, set, within = zone) {
  let on = false, touch = false;
  const to = (next) => { if (next !== on) { on = next; set(on); } };
  zone.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') to(true); });
  within.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') to(false); });
  addEventListener('pointerdown', (e) => {
    touch = e.pointerType === 'touch';
    if (touch && !zone.contains(e.target)) to(false);
  }, { passive: true });
  zone.addEventListener('click', () => { if (touch) to(!on); });
  return () => to(false);
}
