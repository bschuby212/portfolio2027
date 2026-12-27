/** Keyboard rules both dropdown menus share: the first link takes focus, and tabbing off either end closes the menu and
    puts you back on its button. */
export function menuKeys(panel, button, close) {
  const links = [...panel.querySelectorAll('a[href]')];
  panel.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab' || document.activeElement !== (e.shiftKey ? links[0] : links.at(-1))) return;
    e.preventDefault();
    close();
    button.focus();
  });
  links[0].focus({ preventScroll: true });
}
