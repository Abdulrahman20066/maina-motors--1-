import { BUSINESS, LOCATIONS } from './vehicleData.js';
import { deliver, location_, toast } from './main.js';

const $ = s => document.querySelector(s);
const form = $('#contact');
form.location.innerHTML = LOCATIONS.map(l => `<option>${l}</option>`).join('');
$('#places').innerHTML = LOCATIONS.map(l => `<button type="button" class="glass place" data-city="${l}"><h3>${l}</h3><span class="muted">Address to be added</span></button>`).join('');

function setCity(city) {
  form.location && (form.location.value = city);
  $('#maplink').href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(city + ', Nigeria')}`;
  $('#maplink').textContent = `Open ${city} in Google Maps`;
  document.querySelectorAll('.place').forEach(p => p.classList.toggle('on', p.dataset.city === city));
}
$('#places').onclick = e => { const p = e.target.closest('.place'); if (p) setCity(p.dataset.city); };
form.location.onchange = () => setCity(form.location.value);
document.addEventListener('location', e => setCity(e.detail));
setCity(location_());

$('#phone').textContent = BUSINESS.phone || 'to be added';
$('#email').textContent = BUSINESS.email || 'to be added';
$('#wa').onclick = () => BUSINESS.whatsapp ? window.open(`https://wa.me/${BUSINESS.whatsapp}`, '_blank', 'noopener') : toast('WhatsApp number has not been added yet');

form.onsubmit = e => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(form));
  deliver(form, 'Website enquiry', `MAINA MOTORS enquiry\nName: ${f.name}\nPhone: ${f.phone}\nEmail: ${f.email}\nShowroom: ${f.location}\nMessage: ${f.message}`);
};
