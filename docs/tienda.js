{
const WA = '573223820821';
const waLink = t => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
const hello = 'Hola TecStore.OC, vi su página y quiero información.';
{ const v = document.querySelector('video.hv'), b = document.getElementById('snd');
  const ON = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M4 9v6h4l5 4V5L8 9H4Z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>', OFF = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M4 9v6h4l5 4V5L8 9H4Z"/><path d="m16 9 5 6m0-6-5 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  const ui = () => { const on = !v.muted; b.setAttribute('aria-pressed', on); b.querySelector('.i').innerHTML = on ? ON : OFF; b.querySelector('.t').textContent = on ? 'Silenciar' : 'Activar sonido'; };
  b.addEventListener('click', () => { v.muted = !v.muted; if (!v.muted){ v.currentTime = 0; v.volume = 1; } v.play().catch(() => {}); ui(); });
  v.addEventListener('volumechange', ui);
  // Al salir de pantalla se silencia y se pausa; al volver sigue en silencio
  new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else { v.muted = true; v.pause(); } }, {threshold: .25}).observe(v);
}
for (const id of ['visitWa','fab']) document.getElementById(id).href = waLink(hello);

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hexOk = h => /^#[0-9a-f]{3,8}$/i.test(h || '') ? h : '#d9d9d9';
const cop = n => '$' + Math.round(+n || 0).toLocaleString('es-CO');

// Ilustraciones simples para productos sin foto
const phone = c => `<svg viewBox="0 0 100 180"><rect x="10" y="4" width="80" height="172" rx="16" fill="${c}" stroke="rgba(0,0,0,.25)"/><rect x="18" y="14" width="38" height="38" rx="10" fill="rgba(0,0,0,.18)"/><circle cx="29" cy="25" r="7" fill="#1a1a1c"/><circle cx="45" cy="25" r="7" fill="#1a1a1c"/><circle cx="29" cy="41" r="7" fill="#1a1a1c"/><circle cx="47" cy="42" r="3" fill="#f3f0e6"/></svg>`;
const pods = c => `<svg viewBox="0 0 140 140"><rect x="20" y="30" width="100" height="84" rx="34" fill="${c}" stroke="rgba(0,0,0,.18)"/><path d="M20 62h100" stroke="rgba(0,0,0,.15)"/><circle cx="70" cy="86" r="3" fill="#3a9a5b"/></svg>`;
const watch = c => `<svg viewBox="0 0 120 180"><rect x="34" y="0" width="52" height="50" rx="10" fill="${c}" opacity=".85"/><rect x="34" y="130" width="52" height="50" rx="10" fill="${c}" opacity=".85"/><rect x="20" y="36" width="80" height="100" rx="24" fill="#1d1d1f"/><rect x="27" y="43" width="66" height="86" rx="18" fill="#000"/><text x="60" y="94" text-anchor="middle" font-family="Inter,sans-serif" font-size="22" font-weight="600" fill="#fff">10:09</text><rect x="100" y="66" width="6" height="18" rx="3" fill="#888"/></svg>`;
const charger = () => `<svg viewBox="0 0 140 140"><rect x="38" y="30" width="64" height="70" rx="12" fill="#f4f4f2" stroke="rgba(0,0,0,.2)"/><rect x="56" y="62" width="28" height="9" rx="4.5" fill="#2b2b2d"/><rect x="52" y="100" width="7" height="22" rx="2" fill="#bbb"/><rect x="81" y="100" width="7" height="22" rx="2" fill="#bbb"/></svg>`;
const cable = () => `<svg viewBox="0 0 140 140"><path d="M30 40c0 40 80 20 80 60" fill="none" stroke="#e4e4e2" stroke-width="7" stroke-linecap="round"/><rect x="22" y="16" width="16" height="28" rx="5" fill="#e8e8e6" stroke="rgba(0,0,0,.2)"/><rect x="102" y="96" width="16" height="28" rx="5" fill="#e8e8e6" stroke="rgba(0,0,0,.2)"/></svg>`;
const magsafe = () => `<svg viewBox="0 0 140 140"><circle cx="70" cy="64" r="40" fill="#f2f2f0" stroke="rgba(0,0,0,.2)"/><circle cx="70" cy="64" r="26" fill="none" stroke="rgba(0,0,0,.12)" stroke-width="2"/><path d="M70 104c0 14 18 14 30 26" fill="none" stroke="#e4e4e2" stroke-width="6" stroke-linecap="round"/></svg>`;
const tag = () => `<svg viewBox="0 0 140 140"><circle cx="70" cy="70" r="44" fill="#f4f4f2" stroke="rgba(0,0,0,.2)"/><circle cx="70" cy="70" r="30" fill="#e7e7e5"/><circle cx="70" cy="70" r="30" fill="none" stroke="#c9c9c7" stroke-width="3"/></svg>`;
const cover = c => `<svg viewBox="0 0 100 180"><rect x="8" y="2" width="84" height="176" rx="18" fill="${c}" stroke="rgba(0,0,0,.2)"/><rect x="16" y="12" width="42" height="42" rx="11" fill="none" stroke="rgba(0,0,0,.28)" stroke-width="3"/><circle cx="50" cy="110" r="20" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2"/></svg>`;
const glass = () => `<svg viewBox="0 0 100 180"><rect x="10" y="4" width="80" height="172" rx="16" fill="rgba(200,200,200,.25)" stroke="rgba(0,0,0,.25)"/><path d="M24 30l30-14M24 60l50-30" stroke="rgba(255,255,255,.8)" stroke-width="3" stroke-linecap="round"/><rect x="38" y="12" width="24" height="7" rx="3.5" fill="rgba(0,0,0,.35)"/></svg>`;
const ART = {phone, pods, watch, charger, cable, magsafe, tag, cover, glass};

const K = (n,h) => ({n,h});
const NEG=K('Negro','#2b2b2d'), PLA=K('Plata','#e3e1dc'), AZU=K('Azul','#9db3d1'), VIN=K('Vino','#6b2a35'), BLA=K('Blanco','#f2f2f0'),
      SAL=K('Salvia','#b9c7b0'), LAV=K('Lavanda','#cdc3e6'), DOR=K('Dorado','#e6d3b3'), MED=K('Medianoche','#2f3542'), ROS=K('Rosa','#f1c9cf'), CEL=K('Celeste','#bcd6ea');
const O = (n,precio) => ({n,precio});

// Catálogo de respaldo: se ve si no hay conexión con el inventario del panel
let P = [
  {id:'17pro', cat:'iphone', etiqueta:'Nuevo', nombre:'iPhone 17 Pro', desc:'Pantalla de 6,3", triple cámara de 48 MP y chip A19 Pro.', arte:'phone', colores:[NEG,PLA,AZU,VIN], opciones:[O('256 GB',5899000),O('512 GB',6899000),O('1 TB',7999000)]},
  {id:'17promax', cat:'iphone', etiqueta:'Más batería', nombre:'iPhone 17 Pro Max', desc:'La pantalla más grande, 6,9", y la mayor duración de batería.', arte:'phone', colores:[NEG,PLA,AZU,VIN], opciones:[O('256 GB',6499000),O('512 GB',7499000),O('1 TB',8599000)]},
  {id:'air', cat:'iphone', etiqueta:'El más delgado', nombre:'iPhone Air', desc:'Ultradelgado y liviano, con pantalla de 6,5".', arte:'phone', colores:[NEG,BLA,DOR,CEL], opciones:[O('256 GB',4999000),O('512 GB',5899000)]},
  {id:'17', cat:'iphone', etiqueta:'', nombre:'iPhone 17', desc:'Pantalla de 6,3" a 120 Hz y doble cámara de 48 MP.', arte:'phone', colores:[NEG,BLA,SAL,LAV], opciones:[O('256 GB',4199000),O('512 GB',5099000)]},
  {id:'16', cat:'iphone', etiqueta:'Mejor precio', nombre:'iPhone 16', desc:'Chip A18, botón de cámara y 6,1" de pantalla.', arte:'phone', colores:[NEG,BLA,ROS,AZU], opciones:[O('128 GB',3299000),O('256 GB',3799000)]},
  {id:'app3', cat:'audio', etiqueta:'Nuevo', nombre:'AirPods Pro 3', desc:'Cancelación activa de ruido y estuche con carga USB‑C.', arte:'pods', colores:[], opciones:[O('Único',1249000)]},
  {id:'ap4', cat:'audio', etiqueta:'', nombre:'AirPods 4', desc:'Sonido espacial y diseño abierto más cómodo.', arte:'pods', colores:[], opciones:[O('Sin cancelación',699000),O('Con cancelación',899000)]},
  {id:'s11', cat:'watch', etiqueta:'Nuevo', nombre:'Apple Watch Series 11', desc:'Salud, entrenamiento y notificaciones en tu muñeca.', arte:'watch', colores:[MED,PLA,ROS], opciones:[O('42 mm',1999000),O('46 mm',2199000)]},
  {id:'se', cat:'watch', etiqueta:'', nombre:'Apple Watch SE', desc:'Lo esencial del Watch a un precio más bajo.', arte:'watch', colores:[MED,PLA], opciones:[O('40 mm',1199000),O('44 mm',1349000)]},
  {id:'funda', cat:'acc', etiqueta:'Más vendido', nombre:'Funda de silicona MagSafe', desc:'Para iPhone 16 y 17. Suave por dentro y por fuera.', arte:'cover', colores:[NEG,VIN,SAL,ROS], opciones:[O('Única',189000)]},
  {id:'vidrio', cat:'acc', etiqueta:'', nombre:'Vidrio templado', desc:'Protección de pantalla 9H con instalación incluida.', arte:'glass', colores:[], opciones:[O('Única',49000)]},
  {id:'cargador', cat:'acc', etiqueta:'', nombre:'Cargador USB‑C 20 W', desc:'Carga rápida para iPhone, AirPods y iPad.', arte:'charger', colores:[], opciones:[O('Único',119000)]},
  {id:'cable', cat:'acc', etiqueta:'', nombre:'Cable USB‑C a USB‑C', desc:'Trenzado, 1 metro. Para iPhone 15 en adelante.', arte:'cable', colores:[], opciones:[O('1 m',99000)]},
  {id:'magsafe', cat:'acc', etiqueta:'', nombre:'Cargador MagSafe', desc:'Carga inalámbrica que se pega al iPhone.', arte:'magsafe', colores:[], opciones:[O('1 m',229000)]},
  {id:'airtag', cat:'acc', etiqueta:'', nombre:'AirTag', desc:'Encuentra tus llaves, maleta o billetera desde el iPhone.', arte:'tag', colores:[], opciones:[O('1 unidad',159000),O('Pack x4',529000)]}
];

const F = [['all','Todo'],['iphone','iPhone'],['audio','AirPods'],['watch','Watch'],['acc','Accesorios'],['usado','Usados']];
const sel = {};
let filter = 'all';
const tabs = document.getElementById('tabs'), grid = document.getElementById('grid');
const S = id => sel[id] || (sel[id] = {c:0, k:0});
const single = n => /^[ÚU]nic[oa]$/i.test(n);

function card(p){
  const s = S(p.id), cols = p.colores || [], opts = p.opciones || [];
  if (s.c >= cols.length) s.c = 0;
  if (s.k >= opts.length) s.k = 0;
  const col = cols[s.c], o = opts[s.k] || {n:'', precio:0}, hex = hexOk(col?.h);
  const out = typeof p.stock === 'number' && p.stock <= 0;
  const art = /^https:\/\//.test(p.foto || '') ? `<img src="${esc(p.foto)}" alt="${esc(p.nombre)}" loading="lazy">` : (ART[p.arte] || phone)(hex);
  const used = p.condicion === 'usado';
  const what = `${p.nombre}${used ? ' (usado)' : ''}${single(o.n) ? '' : ' ' + o.n}${col ? ' color ' + col.n : ''}`;
  const msg = out ? `Hola TecStore.OC, ¿cuándo les llega ${what}?` : `Hola TecStore.OC, quiero pedir: ${what} (${cop(o.precio)}). ¿Está disponible?`;
  return `<article class="card${out ? ' out' : ''}" data-id="${esc(p.id)}">
    <div class="art">${art}</div>
    <div class="tag">${used ? '<span class="usd">Usado</span>' : ''}${out ? 'Agotado' : esc(p.etiqueta)}</div>
    <h3>${esc(p.nombre)}</h3>
    <p class="d">${esc(p.desc)}</p>
    ${cols.length ? `<div class="opts" role="group" aria-label="Color">${cols.map((c,i) => `<button class="c" data-c="${i}" style="background:${hexOk(c.h)}" aria-label="${esc(c.n)}" aria-pressed="${s.c===i}"></button>`).join('')}</div><p class="cn">${esc(col.n)}</p>` : ''}
    ${opts.length > 1 ? `<div class="opts" role="group" aria-label="Opción">${opts.map((x,i) => `<button class="g" data-k="${i}" aria-pressed="${s.k===i}">${esc(x.n)}</button>`).join('')}</div>` : ''}
    <div class="p">${+o.antes > +o.precio ? `<span class="was"><s>${cop(o.antes)}</s><span class="off">-${Math.round((1 - o.precio / o.antes) * 100)}%</span></span>` : ''}${cop(o.precio)}<small>${single(o.n) ? '' : esc(o.n)}</small></div>
    <a class="btn buy${out ? ' ghost' : ''}" target="_blank" rel="noopener" href="${esc(waLink(msg))}">${out ? 'Avisarme cuando llegue' : 'Comprar'}</a>
  </article>`;
}
function render(){
  tabs.innerHTML = F.filter(([k]) => k !== 'usado' || P.some(p => p.condicion === 'usado')).map(([k,l]) => `<button data-f="${k}" aria-pressed="${filter===k}">${l}</button>`).join('');
  const list = P.filter(p => filter==='all' || (filter==='usado' ? p.condicion==='usado' : p.cat===filter));
  grid.innerHTML = list.length ? list.map(card).join('') : '<p class="d">Pronto tendremos productos en esta sección.</p>';
}
tabs.addEventListener('click', e => { const b = e.target.closest('button'); if (b){ filter = b.dataset.f; render(); } });
grid.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const el = b.closest('.card'), id = el.dataset.id;
  if (b.dataset.c) S(id).c = +b.dataset.c;
  if (b.dataset.k) S(id).k = +b.dataset.k;
  const p = P.find(x => String(x.id) === id);
  el.outerHTML = card(p);
  const sel2 = b.dataset.c ? `[data-c="${b.dataset.c}"]` : `[data-k="${b.dataset.k}"]`;
  [...grid.querySelectorAll('.card')].find(c => c.dataset.id === id)?.querySelector(sel2)?.focus();
});
document.addEventListener('click', e => { const a = e.target.closest('a[data-f]'); if (a){ filter = a.dataset.f; render(); } });
addEventListener('claude:export', e => e.detail.setRows('#grid', P.map(p => ({Producto:p.nombre, Categoría:(F.find(f=>f[0]===p.cat)||[,''])[1], Descripción:p.desc, Colores:(p.colores||[]).map(c=>c.n).join(', '), Opciones:(p.opciones||[]).map(o=>`${o.n}: ${cop(o.precio)}`).join(' · '), Disponible: typeof p.stock==='number' ? (p.stock>0?'Sí':'Agotado') : ''}))));
render();


// ---------- Animaciones al hacer scroll ----------
if (matchMedia('(prefers-reduced-motion: no-preference)').matches && 'IntersectionObserver' in window){
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }), {rootMargin: '0px 0px -12% 0px'});
  const mark = (sel, cls = 'rv', step = 0) => document.querySelectorAll(sel).forEach((el, i) => { el.classList.add(cls); if (step) el.style.setProperty('--d', (i * step) + 's'); io.observe(el); });
  mark('main section:not(.hero) h2');
  mark('.colors p, .sw, .case p, .retoma .lead, .faq details', 'rv', .06);
  mark('.steps > div, .retoma li', 'rv', .12);
  mark('.colors img, .case img', 'rvi');
  mark('.grid, .rcols, .retoma form, .visit .big, .visit .links');
  const hero = document.querySelector('.hero');
  let tick = false;
  addEventListener('scroll', () => { if (tick) return; tick = true; requestAnimationFrame(() => { const r = hero.getBoundingClientRect(); hero.style.setProperty('--p', Math.min(1, Math.max(0, -r.top / r.height)).toFixed(3)); tick = false; }); }, {passive: true});
}

// ---------- Base de datos (escritura pública limitada) ----------
const DB = window.TS_CONFIG || {};
const dbPost = (tabla, data) => fetch(DB.url + '/rest/v1/' + tabla, {method: 'POST', headers: {apikey: DB.key, 'Content-Type': 'application/json', Prefer: 'return=minimal'}, body: JSON.stringify(data)});
const say = (el, t, err) => { el.textContent = t; el.className = 'msg' + (err ? ' err' : ''); };

// ---------- Plan Retoma ----------
const MODELOS = ['iPhone 17 Pro Max','iPhone 17 Pro','iPhone Air','iPhone 17','iPhone 16 Pro Max','iPhone 16 Pro','iPhone 16 Plus','iPhone 16','iPhone 16e','iPhone 15 Pro Max','iPhone 15 Pro','iPhone 15 Plus','iPhone 15','iPhone 14 Pro Max','iPhone 14 Pro','iPhone 14 Plus','iPhone 14','iPhone 13 Pro Max','iPhone 13 Pro','iPhone 13','iPhone 13 mini','iPhone 12 Pro Max','iPhone 12 Pro','iPhone 12','iPhone 12 mini','iPhone 11 Pro Max','iPhone 11 Pro','iPhone 11','iPhone SE','Otro modelo'];
const rt = id => document.getElementById(id);
rt('rtModelo').innerHTML = '<option value="">Elige el modelo</option>' + MODELOS.map(m => `<option>${m}</option>`).join('');
function fillInteres(){
  const cur = rt('rtInt').value;
  rt('rtInt').innerHTML = '<option value="">Aún no sé</option>' + [...new Map(P.filter(p => p.cat === 'iphone').map(p => { const n = p.nombre.trim() + (p.condicion === 'usado' ? ' (usado)' : ''); return [n.toLowerCase(), n]; })).values()].map(n => `<option>${esc(n)}</option>`).join('');
  rt('rtInt').value = cur;
}
fillInteres();
rt('rtForm').addEventListener('submit', async e => {
  e.preventDefault();
  const m = rt('rtMsg');
  if (rt('rtWeb').value) return;
  const d = {modelo: rt('rtModelo').value, capacidad: rt('rtCap').value || null, bateria: rt('rtBat').value === '' ? null : Math.round(+rt('rtBat').value), estado: rt('rtEstado').value, detalles: rt('rtDet').value.trim() || null, interes: rt('rtInt').value || null, nombre: rt('rtNom').value.trim(), telefono: rt('rtTel').value.trim()};
  if (!d.modelo){ say(m, 'Elige el modelo de tu iPhone.', 1); return rt('rtModelo').focus(); }
  if (d.bateria !== null && !(d.bateria >= 0 && d.bateria <= 100)){ say(m, 'La batería va de 0 a 100 %. Si no la sabes, déjala vacía.', 1); return rt('rtBat').focus(); }
  if (d.nombre.length < 2){ say(m, 'Escribe tu nombre.', 1); return rt('rtNom').focus(); }
  if (!/^[0-9 +()-]{7,20}$/.test(d.telefono)){ say(m, 'Escribe un número de WhatsApp válido.', 1); return rt('rtTel').focus(); }
  if (!rt('rtOk').checked){ say(m, 'Marca la autorización de datos para poder contactarte.', 1); return rt('rtOk').focus(); }
  rt('rtBtn').disabled = true; say(m, 'Enviando…');
  let guardado = false;
  if (DB.url && DB.key){ try { guardado = (await dbPost('retomas', d)).ok; } catch {} }
  rt('rtBtn').disabled = false;
  const txt = `Hola TecStore.OC, quiero el Plan Retoma.\nMi equipo: ${d.modelo}${d.capacidad ? ' de ' + d.capacidad : ''}\nBatería: ${d.bateria !== null ? d.bateria + ' %' : 'no sé'}\nEstado: ${d.estado}${d.detalles ? '\nDetalles: ' + d.detalles : ''}${d.interes ? '\nMe interesa: ' + d.interes : ''}\nSoy ${d.nombre}.`;
  rt('rtForm').querySelectorAll('div,label.ok,h3').forEach(x => x.hidden = true);
  m.className = 'msg'; m.textContent = '';
  const done = document.createElement('div');
  done.className = 'done';
  done.innerHTML = `<h3>${guardado ? '¡Recibimos tu solicitud!' : 'Último paso'}</h3><p>${guardado ? 'Te escribiremos pronto con tu oferta. Si quieres ir más rápido, mándanos fotos del equipo por WhatsApp.' : 'Envíanos tu solicitud por WhatsApp para darte la oferta.'}</p><a class="btn wa" target="_blank" rel="noopener" href="${esc(waLink(txt))}">${guardado ? 'Enviar fotos por WhatsApp' : 'Enviar por WhatsApp'}</a>`;
  rt('rtForm').append(done);
  done.querySelector('h3').setAttribute('tabindex', '-1'); done.querySelector('h3').focus();
});

// ---------- Reseñas ----------
const starTxt = n => `<span class="stars" aria-label="${n} de 5 estrellas">${'★'.repeat(n)}<span class="o">${'★'.repeat(5 - n)}</span></span>`;
const fecha = s => new Date(s).toLocaleDateString('es-CO', {month: 'long', year: 'numeric'});
let RV = [], rvAll = false;
function renderRv(){
  const list = rt('rvList');
  if (!RV.length){ list.innerHTML = '<p class="rempty">Aún no hay reseñas publicadas. ¿Ya compraste en TecStore.OC? Cuéntanos cómo te fue.</p>'; rt('rvAvg').hidden = true; return; }
  const avg = RV.reduce((a, r) => a + r.estrellas, 0) / RV.length;
  rt('rvAvg').hidden = false;
  rt('rvAvg').innerHTML = `<b>${avg.toFixed(1).replace('.', ',')}</b><span>${starTxt(Math.round(avg))}<br>${RV.length} ${RV.length === 1 ? 'reseña' : 'reseñas'}</span>`;
  const show = rvAll ? RV : RV.slice(0, 6);
  list.innerHTML = show.map(r => `<figure class="rcard">${starTxt(r.estrellas)}<p>${esc(r.texto)}</p><footer><b>${esc(r.nombre)}</b>${r.producto ? ' · ' + esc(r.producto) : ''} · ${fecha(r.creada)}</footer></figure>`).join('')
    + (RV.length > 6 && !rvAll ? '<p><button class="btn ghost" type="button" id="rvMore">Ver todas las reseñas</button></p>' : '');
}
rt('rvList').addEventListener('click', e => { if (e.target.id === 'rvMore'){ rvAll = true; renderRv(); } });
(async () => {
  if (!DB.url || !DB.key){ renderRv(); return; }
  try {
    const r = await fetch(DB.url + '/rest/v1/resenas?select=nombre,estrellas,texto,producto,creada&aprobada=eq.true&order=creada.desc&limit=100', {headers: {apikey: DB.key}});
    RV = r.ok ? await r.json() : [];
  } catch { RV = []; }
  renderRv();
})();
rt('rvForm').addEventListener('submit', async e => {
  e.preventDefault();
  const m = rt('rvMsg');
  if (rt('rvWeb').value) return;
  const s = +(document.querySelector('input[name=rvS]:checked')?.value || 0);
  const d = {estrellas: s, nombre: rt('rvNom').value.trim(), producto: rt('rvProd').value.trim() || null, texto: rt('rvTxt').value.trim()};
  if (!s){ say(m, 'Elige de 1 a 5 estrellas.', 1); return rt('rvS5').focus(); }
  if (d.nombre.length < 2){ say(m, 'Escribe tu nombre.', 1); return rt('rvNom').focus(); }
  if (d.texto.length < 10){ say(m, 'Cuéntanos un poco más (mínimo 10 caracteres).', 1); return rt('rvTxt').focus(); }
  if (!DB.url || !DB.key){ say(m, 'Las reseñas no están disponibles en este momento.', 1); return; }
  rt('rvBtn').disabled = true; say(m, 'Enviando…');
  let ok = false;
  try { ok = (await dbPost('resenas', d)).ok; } catch {}
  rt('rvBtn').disabled = false;
  if (!ok){ say(m, 'No se pudo enviar la reseña. Inténtalo de nuevo en un momento.', 1); return; }
  rt('rvForm').reset();
  say(m, '¡Gracias! Tu reseña aparecerá en la página cuando la revisemos.');
});

// Inventario en vivo desde la base de datos
(async () => {
  const cfg = window.TS_CONFIG || {};
  if (!cfg.url || !cfg.key) return;
  try {
    const r = await fetch(cfg.url + '/rest/v1/productos?select=*&activo=eq.true&order=orden.asc', {headers: {apikey: cfg.key}});
    if (!r.ok) return;
    const rows = await r.json();
    if (!Array.isArray(rows) || !rows.length) return;
    P = rows.filter(p => p.nombre).map(p => ({...p, desc: p.descr, colores: Array.isArray(p.colores) ? p.colores : [], opciones: Array.isArray(p.opciones) ? p.opciones : []}));
    render(); fillInteres();
  } catch {}
})();
}
