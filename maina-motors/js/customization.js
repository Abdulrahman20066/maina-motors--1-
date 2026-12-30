import { PAINTS, RIMS, KIT_PARTS, KIT_PRESETS, defaultBuild } from './vehicleData.js';
import { store, toast } from './main.js';

export function createGarage(panel, onChange) {
  let vehicle, build, supports = null, tab = 'paint';
  const body = panel.querySelector('.options');
  const saved = v => ({ ...defaultBuild(v), ...store.get('builds', {})[v.id] });
  const can = key => !supports || (key === 'paint' ? supports.paint : key === 'rim' ? supports.rim : supports.kits.includes(key));
  const chip = (attr, label, on, ok = true) => `<button type="button" class="chip${on ? ' on' : ''}" aria-pressed="${on}" ${attr} ${ok ? '' : 'disabled'}>${label}</button>`;

  function render() {
    panel.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
    if (tab === 'paint') body.innerHTML = PAINTS.map(([n, c]) => `<button type="button" class="swatch${build.paint === c ? ' on' : ''}" style="--c:${c}" data-paint="${c}" title="${n}" aria-label="${n}" ${can('paint') ? '' : 'disabled'}></button>`).join('')
      + `<label class="custom">Custom <input type="color" value="${build.paint}" ${can('paint') ? '' : 'disabled'}></label>`;
    if (tab === 'rim') body.innerHTML = Object.entries(RIMS).map(([id, r]) => chip(`data-rim="${id}"`, r.label, build.rim === id, can('rim'))).join('');
    if (tab === 'kit') {
      const match = p => Object.keys(KIT_PARTS).every(k => build[k] === p[k]);
      body.innerHTML = Object.entries(KIT_PRESETS).map(([id, p]) => chip(`data-preset="${id}"`, p.label, match(p), id === 'standard' || Object.keys(KIT_PARTS).some(can))).join('')
        + '<hr>' + Object.entries(KIT_PARTS).map(([id, label]) => chip(`data-part="${id}"`, label, build[id], can(id))).join('');
    }
  }
  const update = () => { render(); onChange(build); };

  panel.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || !vehicle) return;
    const d = b.dataset;
    if (d.tab) { tab = d.tab; return render(); }
    if (d.paint) build.paint = d.paint;
    else if (d.rim) build.rim = d.rim;
    else if (d.part) build[d.part] = !build[d.part];
    else if (d.preset) { const { label, ...parts } = KIT_PRESETS[d.preset]; Object.assign(build, parts); }
    else if (b.id === 'apply') return toast(store.set('builds', { ...store.get('builds', {}), [vehicle.id]: build }) ? 'Changes saved on this device' : 'This browser blocked saving');
    else if (b.id === 'reset') {
      build = defaultBuild(vehicle);
      const all = store.get('builds', {}); delete all[vehicle.id]; store.set('builds', all);
      toast('Customisation reset');
    } else return;
    update();
  });
  panel.addEventListener('input', e => { if (e.target.type === 'color') { build.paint = e.target.value; onChange(build); } });

  return {
    load(v) { vehicle = v; build = saved(v); supports = null; render(); },
    setSupports(s) { supports = s; render(); },
    get build() { return build; },
    describe() {
      const paint = PAINTS.find(p => p[1] === build.paint)?.[0] || build.paint;
      const parts = Object.entries(KIT_PARTS).filter(([k]) => build[k]).map(([, l]) => l.toLowerCase());
      return `${paint} paint, ${RIMS[build.rim].label.toLowerCase()} rims${parts.length ? ', ' + parts.join(', ') : ''}`;
    }
  };
}
