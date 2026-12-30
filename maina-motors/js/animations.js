export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function reveal() {
  const items = document.querySelectorAll('.reveal');
  if (calm || !('IntersectionObserver' in window)) return items.forEach(i => i.classList.add('in'));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
  items.forEach(i => io.observe(i));
}

export function swapIn(el) {
  if (!calm && window.gsap) gsap.fromTo(el, { x: 30, opacity: 0 }, { x: 0, opacity: 1, duration: .5, ease: 'power3.out', overwrite: true });
}

export function hideLoader() {
  const l = document.querySelector('.loader');
  if (l) setTimeout(() => l.classList.add('done'), calm ? 0 : 900);
}
