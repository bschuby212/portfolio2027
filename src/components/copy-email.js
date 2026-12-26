const CHECK = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" style="display:block;width:14px;height:14px;flex-shrink:0"><path d="M3.25 8.2L6.55 11.45L12.75 4.95" stroke="rgb(46, 189, 89)" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"></path></svg>';

/** Email pill in the mobile header: copies the address and says "Copied" for five seconds. */
export function mount(button) {
  const [icon, label] = button.children;
  const rest = { name: button.getAttribute('aria-label'), icon: icon.innerHTML, label: label.textContent };
  const email = rest.name.replace('Copy ', '');
  let timer = 0;
  button.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(email); } catch { location.href = `mailto:${email}`; return; }
    button.setAttribute('aria-label', 'Copied');
    icon.innerHTML = CHECK;
    label.textContent = 'Copied';
    clearTimeout(timer);
    timer = setTimeout(() => {
      button.setAttribute('aria-label', rest.name);
      icon.innerHTML = rest.icon;
      label.textContent = rest.label;
    }, 5000);
  });
}
