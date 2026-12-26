/** Before and after slider: the range input is the handle. */
export function mount(root) {
  const range = root.querySelector('.compare-range');
  const set = () => {
    root.querySelector('.compare-top').style.clipPath = `inset(0px 0px 0px ${range.value}%)`;
    root.querySelector('.compare-divider').style.left = `${range.value}%`;
  };
  range.step = 'any';
  range.addEventListener('input', set);
  set();
}
