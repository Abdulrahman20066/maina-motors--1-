import { VEHICLES, naira, fullName, silhouette, picture, creditUrl } from './vehicleData.js';
import { root, store, openPurchase, location_, toast } from './main.js';
import { createGarage } from './customization.js';
import { card } from './inventory.js';
import { swapIn, hideLoader, calm } from './animations.js';

const $ = s => document.querySelector(s);
const stage = $('#stage'), strip = $('#strip'), panel = $('#garage'), info = $('#info');
let index = Math.max(0, VEHICLES.findIndex(v => v.id === new URLSearchParams(window.location.search).get('car')));
let showroom = null;

const garage = createGarage(panel, build => {
  if (showroom) showroom.apply(build);
  else drawFallback();
});
const drawFallback = () => { $('#fallback').innerHTML = silhouette(VEHICLES[index], garage.build.paint); };

async function select(i, scroll = true) {
  index = (i + VEHICLES.length) % VEHICLES.length;
  const v = VEHICLES[index];
  info.innerHTML = `<figure>${picture(v, root)}${creditUrl(v) ? `<figcaption><a href="${creditUrl(v)}" target="_blank" rel="noopener">Sample photo: Wikimedia Commons</a></figcaption>` : ''}</figure><p class="make">${v.make}</p><h1>${v.model_name}</h1><p class="muted">${v.year} Model</p>
    <p class="cost">${naira(v.price)}</p>
    <dl><div><dt>Engine</dt><dd>${v.engine}</dd></div><div><dt>Power</dt><dd>${v.hp} HP</dd></div><div><dt>Gearbox</dt><dd>${v.transmission}</dd></div><div><dt>Fuel</dt><dd>${v.fuel}</dd></div></dl>
    <p class="status ${v.available ? 'ok' : 'sold'}">${v.available ? 'Available' : 'Sold'}</p>
    <button class="btn" id="buyNow">${v.available ? 'Buy now' : 'Ask for similar'}</button>`;
  $('#buyNow').onclick = () => openPurchase(v, garage.describe());
  swapIn(info);
  strip.innerHTML = VEHICLES.map((x, n) => card(x, n === index)).join('');
  if (scroll) {
    const el = strip.children[index];
    strip.scrollTo({ left: el.offsetLeft - (strip.clientWidth - el.clientWidth) / 2, behavior: calm ? 'auto' : 'smooth' });
  }
  garage.load(v);
  if (showroom) {
    const supports = await showroom.show(v, () => garage.build);
    if (supports) garage.setSupports(supports);
  } else drawFallback();
}

strip.onclick = e => {
  const c = e.target.closest('.card');
  if (c) { select(VEHICLES.findIndex(v => v.id === c.dataset.id)); stage.scrollIntoView({ block: 'end', behavior: calm ? 'auto' : 'smooth' }); }
};
$('#prev').onclick = () => select(index - 1);
$('#next').onclick = () => select(index + 1);

const openGarage = open => { panel.classList.toggle('open', open); $('#toggleGarage').setAttribute('aria-expanded', open); };
$('#toggleGarage').onclick = () => openGarage(!panel.classList.contains('open'));
$('#closeGarage').onclick = () => openGarage(false);
const route = () => { if (window.location.hash === '#customise') openGarage(true); };
window.addEventListener('hashchange', route);
document.querySelector('.nav a[href$="#customise"]').addEventListener('click', () => openGarage(true));

const controls = { zoomIn: s => s.zoom(.85), zoomOut: s => s.zoom(1.18), left: s => s.rotate(-.5), right: s => s.rotate(.5), home: s => s.resetView() };
for (const [id, fn] of Object.entries(controls)) $('#' + id).onclick = () => showroom ? fn(showroom) : toast('3D view is not available on this device');

const city = () => { $('#city').textContent = `${location_()} showroom`; };
document.addEventListener('location', city);
city(); route();

(async () => {
  setTimeout(hideLoader, 4000); // never trap the visitor behind a slow CDN
  await select(index, false);
  try {
    const { createShowroom } = await import('./showroom.js');
    showroom = createShowroom(stage, root);
    stage.classList.add('live');
    await select(index, false);
  } catch (err) {
    console.warn('3D unavailable:', err);
    showroom = null;
    stage.querySelector('canvas')?.remove();
    stage.classList.remove('live');
    $('#notice').textContent = '3D view unavailable. It needs WebGL and an internet connection for the 3D library.';
    drawFallback();
  }
  hideLoader();
})();
