import { VEHICLES, naira, fullName, picture } from './vehicleData.js';
import { root, openPurchase, esc } from './main.js';

export const card = (v, selected = false) => `<article class="card${selected ? ' selected' : ''}" data-id="${v.id}">
  <button type="button" class="pick" aria-pressed="${selected}" aria-label="View ${esc(fullName(v))}">
    <span class="pic">${picture(v, root)}</span>
    <span class="name">${esc(fullName(v))}</span>
    <span class="price">${naira(v.price)}</span>
    <span class="status ${v.available ? 'ok' : 'sold'}">${v.available ? 'Available' : 'Sold'}</span>
  </button></article>`;

const form = document.getElementById('filters');
if (form) {
  const grid = document.getElementById('grid'), count = document.getElementById('count');
  form.brand.insertAdjacentHTML('beforeend', [...new Set(VEHICLES.map(v => v.make))].sort().map(m => `<option>${esc(m)}</option>`).join(''));
  const sorts = { featured: () => 0, low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price, newest: (a, b) => b.year - a.year, power: (a, b) => b.hp - a.hp };
  const render = () => {
    const f = Object.fromEntries(new FormData(form));
    const q = f.q.trim().toLowerCase();
    const list = VEHICLES.filter(v =>
      (!q || `${fullName(v)} ${v.year} ${v.engine}`.toLowerCase().includes(q)) &&
      (!f.category || v.categories.includes(f.category)) &&
      (!f.brand || v.make === f.brand) &&
      (!f.max || v.price <= +f.max) &&
      (!f.status || String(v.available) === f.status)
    ).sort(sorts[f.sort]);
    count.textContent = `${list.length} vehicle${list.length === 1 ? '' : 's'}`;
    grid.innerHTML = list.map(v => card(v).replace('</article>', `<div class="row"><a class="btn ghost" href="${root}index.html?car=${v.id}">View in 3D</a><button class="btn" data-buy="${v.id}">${v.available ? 'Buy now' : 'Enquire'}</button></div></article>`)).join('')
      || '<p class="muted">No vehicles match. Try another category or reset the filters.</p>';
  };
  form.addEventListener('input', render);
  form.addEventListener('submit', e => e.preventDefault());
  form.addEventListener('reset', () => setTimeout(render));
  grid.onclick = e => {
    const buy = e.target.closest('[data-buy]');
    if (buy) return openPurchase(VEHICLES.find(v => v.id === buy.dataset.buy));
    const pick = e.target.closest('.pick');
    if (pick) window.location.href = `${root}index.html?car=${pick.closest('.card').dataset.id}`;
  };
  render();
}
