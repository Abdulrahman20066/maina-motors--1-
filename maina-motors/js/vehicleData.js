/* EDIT ME: all stock and business details live in this file.
   Specs below are DEMONSTRATION values. Verify each one before publishing. */

export const BUSINESS = {
  whatsapp: '',        // international format, digits only, e.g. '234XXXXXXXXXX'
  phone: '',           // shown on the contact page
  email: '',           // enquiries address
  paystackPublicKey: '' // for later; see README
};

export const LOCATIONS = ['Abuja', 'Bauchi', 'Kaduna'];

/* shape: drives the built-in 3D car and the card silhouette.
   model: path (from project root) to a .glb to replace the built-in car.
   image: path (from project root) to a photo to replace the silhouette. */
/* SAMPLE photos, loaded from Wikimedia Commons. Replace with your own, e.g. image:'assets/images/c300.jpg' */
const commons = file => 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(file) + '?width=900';
export const creditUrl = v => v.image?.includes('Special:FilePath/') ? v.image.replace('Special:FilePath/', 'File:').split('?')[0] : null;

export const VEHICLES = [
  { id:'c300', make:'Mercedes-Benz', model_name:'C300', year:2022, price:98000000, engine:'2.0L Turbo', hp:245, transmission:'Automatic', fuel:'Petrol', available:true, categories:['luxury','sedans'], paint:'#c5c9cc', shape:'sedan', model:null, image:commons('Mercedes-Benz W206 C300 AMG Line Black (1).jpg') },
  { id:'m3gtr', make:'BMW', model_name:'M3 GTR', year:2001, price:120000000, engine:'4.0L V8', hp:380, transmission:'Manual', fuel:'Petrol', available:true, categories:['sports'], paint:'#1668ff', shape:'coupe', model:null, image:commons('BMW M3 E46 GTR.jpg') },
  { id:'r34', make:'Nissan', model_name:'Skyline R34', year:1999, price:110000000, engine:'2.6L Twin-Turbo', hp:276, transmission:'Manual', fuel:'Petrol', available:true, categories:['sports'], paint:'#3b2a8f', shape:'gtr', model:null, image:commons('Skyline R34 GT-R.jpg') },
  { id:'supra', make:'Toyota', model_name:'Supra MK5', year:2021, price:125000000, engine:'3.0L Turbo', hp:382, transmission:'Automatic', fuel:'Petrol', available:false, categories:['sports'], paint:'#c4101c', shape:'fastback', model:null, image:commons('Toyota GR Supra 3.0 A90 J29 Prominence Red (49).jpg') },
  { id:'911', make:'Porsche', model_name:'911 Carrera', year:2022, price:130000000, engine:'3.0L Twin-Turbo', hp:379, transmission:'Dual-clutch', fuel:'Petrol', available:true, categories:['sports','luxury'], paint:'#f1f1ee', shape:'rear', model:null, image:commons('Porsche 992 Carrera S (3).jpg') },
  { id:'r8', make:'Audi', model_name:'R8', year:2020, price:150000000, engine:'5.2L V10', hp:562, transmission:'Dual-clutch', fuel:'Petrol', available:false, categories:['supercars'], paint:'#0b0b0d', shape:'mid', model:null, image:commons('2018 Audi R8 Coupe V10 plus Front.jpg') }
];

/* Side profiles, front = +x, metres. body = lower shell, glass = cabin outline. */
export const SHAPES = {
  sedan:    { axle:1.45, body:[[2.3,.34],[2.34,.68],[2.1,.84],[1.0,.98],[-1.45,1.04],[-2.25,1.0],[-2.34,.6],[-2.24,.34]], glass:[[1.02,.96],[.28,1.43],[-.7,1.45],[-1.55,1.02]] },
  coupe:    { axle:1.38, body:[[2.2,.32],[2.25,.66],[1.95,.82],[.8,.95],[-1.5,1.03],[-2.18,1.02],[-2.25,.58],[-2.12,.32]], glass:[[.82,.93],[.05,1.37],[-.75,1.38],[-1.55,1.01]] },
  gtr:      { axle:1.38, body:[[2.24,.32],[2.28,.72],[2.1,.85],[.85,.96],[-1.45,1.02],[-2.22,1.04],[-2.27,.58],[-2.18,.32]], glass:[[.87,.94],[.2,1.37],[-.7,1.39],[-1.45,1.01]] },
  fastback: { axle:1.3,  body:[[2.18,.3],[2.2,.55],[1.85,.72],[.55,.94],[-1.4,1.02],[-2.05,1.08],[-2.16,.62],[-2.0,.3]], glass:[[.58,.92],[-.2,1.3],[-.72,1.31],[-1.7,1.02]] },
  rear:     { axle:1.28, body:[[2.18,.32],[2.22,.58],[1.9,.76],[.82,.9],[-1.3,1.0],[-2.1,.84],[-2.24,.55],[-2.1,.32]], glass:[[.85,.88],[.18,1.3],[-.55,1.31],[-1.75,.93]] },
  mid:      { axle:1.34, body:[[2.22,.27],[2.24,.48],[1.75,.67],[.9,.8],[-.9,1.0],[-2.05,.98],[-2.22,.58],[-2.08,.27]], glass:[[.95,.79],[.05,1.21],[-.5,1.21],[-1.4,.97]] }
};

export const PAINTS = [['Glossy black','#08080a'],['Pearl white','#f1f1ee'],['Metallic silver','#c5c9cc'],['Electric blue','#1668ff'],['Racing red','#c4101c'],['Yellow','#f4c20d'],['Purple','#5b21a8'],['Forest green','#1f5c38'],['Orange','#f36a10']];
export const RIMS = { sport:{label:'Sport',spokes:5,w:.07,color:'#b9bdc2'}, luxury:{label:'Luxury',spokes:10,w:.035,color:'#e4e6e8'}, racing:{label:'Racing',spokes:6,w:.045,color:'#c9973a'}, multi:{label:'Multi-spoke',spokes:18,w:.018,color:'#aeb3b8'}, black:{label:'Black alloy',spokes:7,w:.06,color:'#141416'}, silver:{label:'Silver alloy',spokes:5,w:.11,color:'#cfd3d6'} };
export const KIT_PARTS = { front:'Front bumper', rear:'Rear bumper', skirts:'Side skirts', spoiler:'Spoiler' };
export const KIT_PRESETS = { standard:{label:'Standard',front:false,rear:false,skirts:false,spoiler:false}, sport:{label:'Sport kit',front:true,rear:false,skirts:true,spoiler:false}, racing:{label:'Racing kit',front:true,rear:true,skirts:true,spoiler:true} };

export const naira = n => '₦' + n.toLocaleString('en-NG');
export const fullName = v => `${v.make} ${v.model_name}`;
export const defaultBuild = v => ({ paint:v.paint, rim:'sport', front:false, rear:false, skirts:false, spoiler:false });

export function silhouette(v, color = v.paint) {
  const s = SHAPES[v.shape] || SHAPES.coupe;
  const pts = a => a.map(([x, y]) => `${(x * 60 + 160).toFixed(0)},${(110 - y * 60).toFixed(0)}`).join(' ');
  const wheel = x => `<circle cx="${160 + x * 60}" cy="89" r="22" fill="#050505"/><circle cx="${160 + x * 60}" cy="89" r="12" fill="none" stroke="#c5c5c5" stroke-width="4"/>`;
  return `<svg viewBox="0 0 320 120" role="img" aria-label="${fullName(v)} silhouette"><ellipse cx="160" cy="110" rx="145" ry="6" fill="#000"/><polygon points="${pts(s.glass)}" fill="#1b2633" stroke="#8a929c"/><polygon points="${pts(s.body)}" fill="${color}" stroke="#8a929c" stroke-linejoin="round"/>${wheel(s.axle)}${wheel(-s.axle)}</svg>`;
}
export const picture = (v, root) => v.image
  ? `<img data-car="${v.id}" src="${/^https?:/.test(v.image) ? '' : root}${v.image}" alt="${fullName(v)}">`
  : silhouette(v);
