/** Quote with three faces under it. Clicking a face shows that person's quote. */
const PEOPLE = [
  { name: 'Waseem H.', role: 'Director Product Delivery', tracking: '0.01em', slot: 'framer-1ngfowq',
    quote: 'Blake - thank you for jumping in with such enthusiasm and making an immediate impact since joining the team. Your dedication to enhancing the UI and UX has not gone unnoticed. I truly appreciate your thoughtfulness and hard work you bring to improving our users’s experience, and I value your partnership every step of the way.',
    on: { variant: 'framer-v-1nm58ne', img: '/img/XjGOZwXo3Tdf29HMEKZLQzyhIqo.webp' }, off: { variant: 'framer-v-1lds2hm', img: '/img/XjGOZwXo3Tdf29HMEKZLQzyhIqo.webp' } },
  { name: 'Matt C', role: 'AVP Finance Delivery', tracking: '0.02em', slot: 'framer-6v3dg9',
    quote: 'Thank you for being a UX design weapon on the Service Sync project. I want to recognize you for: Raising the bar on Service Sync design, providing high quality design iterations in a timely manner, being a true advocate of the customer by leading VoC sessions and incorporating their feedback into our solutions, leading client facing UX presentations, collaborating with the engineering team to address design feedback, and being a great design partner. Looking forward to our continued collaboration.',
    on: { variant: 'framer-v-i1dwrp', img: '/img/QfS0Z2D8aYu934EzHKVvOXdfh4.webp' }, off: { variant: 'framer-v-1atwz20', img: '/img/tCJ21q1Ur3AwvF7kQ1c0nn27iU.webp' } },
  { name: 'Joseph D.', role: 'Mayo Clinic', tracking: '-0.025em', slot: 'framer-1ngfowq',
    quote: 'Now this feels like a product I would actually pay for. We are very excited with this direction',
    on: { variant: 'framer-v-161ogvt', img: '/img/Oad3yjWfQ3tR44Rn8gtrMXIrgC8.webp' }, off: { variant: 'framer-v-md4pxw', img: '/img/Oad3yjWfQ3tR44Rn8gtrMXIrgC8.webp' } },
];
/** The case study uses the large card, the summary the small one. */
const SIZES = [
  ['framer-v-1t1538v', 'framer-v-pha4yw', 'framer-v-17r8ig7'],
  ['framer-v-2g61md', 'framer-v-mfvldp', 'framer-v-1fz1c0m'],
];
const VEIL = '<div class="framer-r06lmw" style="background-color:rgba(242, 243, 245, 0.75)"></div>';

export function mount(root) {
  const size = SIZES.find(([first]) => root.classList.contains(first)) || SIZES[0];
  const quote = root.querySelector('.framer-1ngfowq');
  const name = root.querySelector('.framer-1mqklxp > *'), role = root.querySelector('.framer-17ab0hv > *');
  const buttons = ['framer-oo66de', 'framer-14zo7b1', 'framer-bqphtc'].map((c) => root.querySelector(`.${c}`));
  const body = quote.closest('.framer-7a6ya9'), stars = quote.parentElement;
  let at = 0;

  const show = (n) => {
    if (n === at) return;
    at = n;
    const who = PEOPLE[n];
    root.classList.remove(...size);
    root.classList.add(size[n]);
    quote.classList.remove('framer-1ngfowq', 'framer-6v3dg9');
    quote.classList.add(who.slot);
    (who.slot === 'framer-6v3dg9' ? body : stars).append(quote);   // Matt's quote sits outside the stars group
    quote.firstElementChild.textContent = who.quote;
    quote.firstElementChild.style.setProperty('--framer-letter-spacing', who.tracking);
    name.textContent = who.name;
    role.textContent = who.role;
    buttons.forEach((button, i) => {
      const person = PEOPLE[i], on = i === n, face = button.querySelector('.framer-TFVlW'), ring = face.querySelector('.framer-11gwfdw');
      face.classList.remove(person.on.variant, person.off.variant);
      face.classList.add(person[on ? 'on' : 'off'].variant);
      ring.style.setProperty('--border-color', on ? 'rgb(75, 75, 75)' : 'rgba(0, 0, 0, 0.5)');
      face.querySelector('img').src = person[on ? 'on' : 'off'].img;
      face.querySelector('.framer-r06lmw')?.remove();
      if (!on) ring.insertAdjacentHTML('afterend', VEIL);
      button.setAttribute('aria-pressed', on);
    });
    body.animate({ opacity: [0, 1] }, { duration: 300, easing: 'ease-out' });
  };
  buttons.forEach((button, i) => {
    button.setAttribute('role', 'button');
    button.setAttribute('aria-label', `Show quote from ${PEOPLE[i].name}`);
    button.setAttribute('aria-pressed', i === 0);
    button.style.cursor = 'pointer';
    button.addEventListener('click', () => show(i));
    button.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(i); } });
  });
}
