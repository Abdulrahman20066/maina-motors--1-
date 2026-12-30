import { VEHICLES, LOCATIONS, BUSINESS, naira, fullName, silhouette } from './vehicleData.js';
import { reveal } from './animations.js';

// A photo that fails to load becomes the drawn silhouette.
document.addEventListener('error', e => {
  const v = e.target.dataset?.car && VEHICLES.find(x => x.id === e.target.dataset.car);
  if (v) e.target.outerHTML = silhouette(v);
}, true);

export const root = document.body.dataset.root || '';
const page = document.body.dataset.page;
export const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('maina:' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('maina:' + k, JSON.stringify(v)); return true; } catch { return false; } }
};
export const location_ = () => store.get('location', LOCATIONS[0]);

export function toast(msg) {
  let t = document.querySelector('.toast');
  if (!t) { t = document.body.appendChild(document.createElement('div')); t.className = 'toast'; t.setAttribute('role', 'status'); }
  t.textContent = msg; t.classList.add('on');
  clearTimeout(t.timer); t.timer = setTimeout(() => t.classList.remove('on'), 3200);
}

const link = (href, label, key) => `<a href="${root}${href}" ${key === page ? 'class="active" aria-current="page"' : ''}>${label}</a>`;
const options = sel => LOCATIONS.map(l => `<option ${l === sel ? 'selected' : ''}>${l}</option>`).join('');

document.body.insertAdjacentHTML('afterbegin', `
<header class="nav">
  <a class="brand" href="${root}index.html"><img src="${root}assets/icons/logo.svg" alt="">MAINA <span>MOTORS</span></a>
  <button class="menu" aria-label="Menu" aria-expanded="false">☰</button>
  <nav>${link('index.html','Showroom','showroom')}${link('pages/inventory.html','Inventory','inventory')}${link('index.html#customise','Customise','customise')}${link('pages/about.html','About','about')}${link('pages/contact.html','Contact','contact')}</nav>
  <select id="location" aria-label="Showroom location">${options(location_())}</select>
  <button class="profile" aria-label="My requests and builds">◉</button>
</header>`);
document.body.insertAdjacentHTML('beforeend', `
<footer><strong>MAINA MOTORS</strong><span>Drive your dream.</span><span>Abuja · Bauchi · Kaduna</span><span>Demonstration inventory</span></footer>
<dialog id="buy"></dialog><dialog id="me"></dialog>`);

const nav = document.querySelector('.nav'), menu = nav.querySelector('.menu');
const setMenu = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
menu.onclick = () => setMenu(!nav.classList.contains('open'));
nav.querySelector('nav').onclick = () => setMenu(false);
document.getElementById('location').onchange = e => {
  store.set('location', e.target.value);
  document.dispatchEvent(new CustomEvent('location', { detail: e.target.value }));
  toast(`Showroom set to ${e.target.value}`);
};

document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => {
  if (e.target === d || e.target.closest('[data-close]')) d.close();
}));

nav.querySelector('.profile').onclick = () => {
  const me = document.getElementById('me');
  const reqs = store.get('requests', []), builds = store.get('builds', {});
  me.innerHTML = `<button class="x" data-close aria-label="Close">×</button><h2>My garage</h2>
    <h3>Saved builds</h3>${Object.keys(builds).map(id => { const v = VEHICLES.find(x => x.id === id); return v ? `<p><a href="${root}index.html?car=${id}#customise">${esc(fullName(v))}</a></p>` : ''; }).join('') || '<p class="muted">None yet. Apply changes in the showroom.</p>'}
    <h3>Request drafts on this device</h3>${reqs.map(r => `<p>${esc(r.vehicle)} · ${esc(r.location)} · ${esc(r.date)}</p>`).join('') || '<p class="muted">None yet.</p>'}
    <button class="btn ghost" id="clear">Clear my data</button>`;
  me.querySelector('#clear').onclick = () => { store.set('requests', []); store.set('builds', {}); me.close(); toast('Saved data cleared'); };
  me.showModal();
};

/* Sends a prepared message by whichever channel is configured; never claims delivery. */
export function deliver(container, subject, text) {
  container.innerHTML = `<h2>Ready to send</h2>
    <p><strong>This has not been sent yet and nothing has been paid or reserved.</strong> Choose how to send it.</p>
    <pre>${esc(text)}</pre><div class="row">
    ${BUSINESS.whatsapp ? `<a class="btn" target="_blank" rel="noopener" href="https://wa.me/${BUSINESS.whatsapp}?text=${encodeURIComponent(text)}">Send on WhatsApp</a>` : ''}
    ${BUSINESS.email ? `<a class="btn" href="mailto:${BUSINESS.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}">Send by email</a>` : ''}
    <button type="button" class="btn ghost" data-copy>Copy message</button></div>
    ${BUSINESS.whatsapp || BUSINESS.email ? '' : '<p class="muted">The dealership WhatsApp number and email have not been added yet, so copy the message for now.</p>'}`;
  const copy = container.querySelector('[data-copy]');
  copy.onclick = async () => {
    try { await navigator.clipboard.writeText(text); copy.textContent = 'Copied'; }
    catch { copy.textContent = 'Select the text above and copy it'; }
  };
}

export function openPurchase(v, buildNote = '') {
  const d = document.getElementById('buy');
  d.innerHTML = `<button class="x" data-close aria-label="Close">×</button>
  <form><h2>${v.available ? 'Reservation request' : 'Ask about similar cars'}</h2>
    <p class="big">${esc(fullName(v))} <span>${naira(v.price)}</span></p>
    ${v.available ? '' : '<p class="status sold">Sold</p>'}
    <label>Name<input name="name" required autocomplete="name"></label>
    <label>Phone<input name="phone" type="tel" required pattern="[0-9+ ()-]{7,}" autocomplete="tel"></label>
    <label>Email<input name="email" type="email" required autocomplete="email"></label>
    <label>Preferred location<select name="location">${options(location_())}</select></label>
    <label>Message<textarea name="message" rows="3"></textarea></label>
    <button class="btn">Prepare request</button></form>`;
  const form = d.querySelector('form');
  form.onsubmit = e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(form));
    const text = `MAINA MOTORS ${v.available ? 'reservation request' : 'enquiry'}\nVehicle: ${v.year} ${fullName(v)} (${naira(v.price)})${buildNote ? '\nPreferred look: ' + buildNote : ''}\nName: ${f.name}\nPhone: ${f.phone}\nEmail: ${f.email}\nLocation: ${f.location}\nMessage: ${f.message || '-'}`;
    store.set('requests', [{ vehicle: fullName(v), location: f.location, date: new Date().toLocaleDateString('en-NG') }, ...store.get('requests', [])].slice(0, 20));
    deliver(form, `Request: ${fullName(v)}`, text);
  };
  d.showModal();
}

document.addEventListener('click', e => {
  const a = e.target.closest('a[href]');
  if (!a || a.target || e.ctrlKey || e.metaKey || e.shiftKey || a.protocol === 'mailto:' || a.protocol === 'tel:') return;
  const url = new URL(a.href);
  if (url.pathname === window.location.pathname) return;
  e.preventDefault(); document.body.classList.add('leaving');
  setTimeout(() => { window.location.href = a.href; }, 220);
});
window.addEventListener('pageshow', () => document.body.classList.remove('leaving'));
reveal();
