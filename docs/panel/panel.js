{
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hexOk = h => /^#[0-9a-f]{3,8}$/i.test(h || '') ? h : '#cccccc';
const urlOk = u => /^https:\/\//.test(u || '') ? u : '';
const num = v => +String(v ?? '').replace(/\D/g, '') || 0;
const miles = v => { const n = num(v); return n ? n.toLocaleString('es-CO') : ''; };
// Campos de pesos con puntos de miles mientras se escribe
document.addEventListener('input', e => {
  const t = e.target; if (!t.classList?.contains('money')) return;
  const pos = t.selectionStart ?? t.value.length, dig = t.value.slice(0, pos).replace(/\D/g, '').length;
  t.value = miles(t.value);
  let i = 0, c = 0; while (i < t.value.length && c < dig){ if (/\d/.test(t.value[i])) c++; i++; }
  t.setSelectionRange(i, i);
});
const cop = n => (n < 0 ? '-$' : '$') + Math.abs(Math.round(+n || 0)).toLocaleString('es-CO');
const ymd = d => d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
const today = () => ymd(new Date());
const daysAgo = n => { const d = new Date(); d.setDate(d.getDate() - n); return ymd(d); };
const CAT = {iphone:'iPhone', audio:'AirPods', watch:'Watch', acc:'Accesorios'};
const ARTE = {phone:'Celular', pods:'AirPods', watch:'Reloj', cover:'Funda', glass:'Vidrio', charger:'Cargador', cable:'Cable', magsafe:'MagSafe', tag:'AirTag'};
const METODOS = ['Efectivo','Nequi','Daviplata','Transferencia','Tarjeta'];
const PER = [['hoy','Hoy'],['7d','7 días'],['mes','Este mes'],['todo','Todo']];
const TRM_URL = 'https://www.datos.gov.co/resource/32sa-8pi3.json?$order=vigenciadesde%20DESC&$limit=1';

let sb = null, prods = [], costos = {}, ventas = [], retomas = [], resenas = [], cfg = {precios:{margen:15, redondeo:'10000'}, trm:null};
let tab = 'resumen', periodo = 'mes', ed = null, armed = {};
const st = (t, err) => { const e = $('#st'); e.textContent = t || ''; e.className = 'st' + (err ? ' err' : ''); };
const P = id => prods.find(p => p.id === id);
const minS = p => (typeof p.min === 'number' ? p.min : 2);
const costOf = (pid, n) => +(costos[pid]?.c?.[n]) || 0;
const errMsg = e => (e?.message || '').replace(/^.*?:\s*/, '') || 'Inténtalo de nuevo.';

/* ---------- sesión ---------- */
function show(view){ $('#v-login').hidden = view !== 'login'; $('#app').hidden = view !== 'app'; $('#tabs').hidden = view !== 'app'; $('#out').hidden = $('#pw').hidden = view !== 'app'; }
async function boot(){
  const c = window.TS_CONFIG || {};
  if (!c.url || !c.key || !window.supabase){ show('login'); $('#lMsg').textContent = 'Falta configurar la conexión con la base de datos (config.js).'; $('#lMsg').className = 'msg err'; $('#lBtn').disabled = true; return; }
  // El enlace del correo trae sus datos en la dirección; se miran antes de que la librería los borre
  const h = new URLSearchParams(location.hash.slice(1)), rec = h.get('type') === 'recovery', roto = h.has('error_code') || h.has('error');
  sb = window.supabase.createClient(c.url, c.key);
  const { data } = await sb.auth.getSession();
  if (roto || (rec && !data.session)){
    history.replaceState(null, '', location.pathname); show('login');
    $('#lMsg').className = 'msg err'; $('#lMsg').textContent = 'El enlace venció o ya se usó. Pide uno nuevo en “¿Olvidaste tu contraseña?”.';
    return;
  }
  if (rec){ show('login'); return pwAbrir(true, data.session); }
  data.session ? enter() : show('login');
}
$('#lOlv').addEventListener('click', async () => {
  const m = $('#lMsg'), email = $('#lEmail').value.trim();
  const di = (t, c) => { m.className = 'msg ' + c; m.textContent = t; };
  if (!email || !$('#lEmail').checkValidity()){ di('Escribe arriba tu correo y vuelve a tocar “¿Olvidaste tu contraseña?”.', 'err'); return $('#lEmail').focus(); }
  $('#lOlv').disabled = true; di('Enviando…', '');
  let error = null;
  try { ({ error } = await sb.auth.resetPasswordForEmail(email, {redirectTo: location.origin + location.pathname})); } catch (err) { error = err; }
  $('#lOlv').disabled = false;
  if (error) return di(error.status === 429 ? 'Ya se pidieron varios enlaces. Espera un rato e inténtalo de nuevo.' : 'No se pudo enviar el correo. Inténtalo más tarde.', 'err');
  di('Si ese correo tiene cuenta, te llegará un enlace para crear una contraseña nueva. Revisa también la carpeta de spam.', 'ok');
});
$('#lf').addEventListener('submit', async e => {
  e.preventDefault();
  const m = $('#lMsg'); m.className = 'msg'; m.textContent = 'Entrando…'; $('#lBtn').disabled = true;
  const { error } = await sb.auth.signInWithPassword({email: $('#lEmail').value.trim(), password: $('#lPass').value});
  $('#lBtn').disabled = false;
  if (error){ m.className = 'msg err'; m.textContent = 'Correo o contraseña incorrectos.'; return; }
  $('#lPass').value = ''; m.textContent = '';
  enter();
});
$('#out').addEventListener('click', async () => { await sb.auth.signOut({scope: 'local'}); location.reload(); });

/* ---------- cambiar contraseña ---------- */
const pwSay = (t, c) => { $('#pwM').textContent = t; $('#pwM').className = 'msg ' + (c || ''); };
let pwRec = false; // true: llegó desde el enlace del correo, no se pide la contraseña actual
function pwAbrir(rec, session){
  pwRec = rec; $('#pwF').reset(); pwSay('');
  $('#pwU').value = session?.user?.email || '';
  $('#pwAD').hidden = rec; $('#pwT').textContent = rec ? 'Crea tu contraseña nueva' : 'Cambiar contraseña'; $('#pwX').textContent = rec ? 'Cancelar' : 'Cerrar';
  $('#pwD').showModal();
}
$('#pw').addEventListener('click', async () => { const { data } = await sb.auth.getSession(); pwAbrir(false, data.session); });
$('#pwX').addEventListener('click', () => $('#pwD').close());
$('#pwD').addEventListener('close', async () => {
  $('#pwF').reset();
  if (!pwRec) return;
  // Cerró sin crear la contraseña: el enlace no debe dejar el panel abierto
  pwRec = false; await sb.auth.signOut({scope: 'local'});
  $('#lMsg').className = 'msg'; $('#lMsg').textContent = 'No se cambió la contraseña.';
});
$('#pwF').addEventListener('submit', async e => {
  e.preventDefault();
  const a = $('#pwA').value, n = $('#pwN').value, email = $('#pwU').value;
  if (!pwRec && !a) return pwSay('Escribe tu contraseña actual.', 'err');
  if (n.length < 10) return pwSay('La nueva debe tener al menos 10 caracteres.', 'err');
  if (n !== $('#pwR').value) return pwSay('Las dos contraseñas nuevas no coinciden.', 'err');
  if (n === a) return pwSay('La nueva debe ser distinta de la actual.', 'err');
  $('#pwB').disabled = true; pwSay('Guardando…');
  try {
    // Entrar de nuevo comprueba la contraseña actual, por si alguien encontró el panel abierto
    const { error: e1 } = pwRec ? {} : await sb.auth.signInWithPassword({email, password: a});
    if (e1) return pwSay(e1.code === 'invalid_credentials' ? 'La contraseña actual no es correcta.' : 'No se pudo comprobar la contraseña actual. Inténtalo más tarde.', 'err');
    const { error: e2 } = await sb.auth.updateUser(pwRec ? {password: n} : {password: n, current_password: a});
    if (e2) return pwSay(e2.code === 'same_password' ? 'La nueva debe ser distinta de la que ya tenías.' : e2.code === 'weak_password' ? 'Esa contraseña es muy débil. Combina mayúsculas, minúsculas, números y símbolos.' : 'No se pudo cambiar: ' + errMsg(e2), 'err');
    const { error: e3 } = await sb.auth.signOut({scope: 'others'});
    if (pwRec){ pwRec = false; $('#pwD').close(); $('#lMsg').textContent = ''; await enter(); return; }
    $('#pwF').reset(); $('#pwU').value = email;
    pwSay(e3 ? 'Contraseña cambiada, pero no se pudieron cerrar las sesiones de otros dispositivos.' : 'Contraseña cambiada. Se cerró la sesión en tus otros dispositivos.', 'ok');
  } catch { pwSay('No hay conexión. Comprueba si la contraseña cambió antes de intentarlo de nuevo.', 'err'); }
  finally { $('#pwB').disabled = false; }
});
async function enter(){
  const { data: u } = await sb.auth.getUser();
  const { data: a } = await sb.from('admins').select('user_id').eq('user_id', u?.user?.id || '').maybeSingle();
  if (!a){ await sb.auth.signOut(); show('login'); $('#lMsg').className = 'msg err'; $('#lMsg').textContent = 'Esta cuenta no tiene acceso al panel.'; return; }
  show('app'); go(location.hash.slice(1) || 'resumen'); st('Cargando…');
  await loadAll();
}
// Tabla completa, de lo más nuevo a lo más viejo, para que los totales no se queden cortos
const todas = async (t, f) => {
  try { return {data: (await tablaCompleta(t, 'id')).sort((a, b) => a[f] < b[f] ? 1 : a[f] > b[f] ? -1 : 0)}; }
  catch (error) { return {error}; }
};
async function loadAll(){
  const [p, c, v, k, rt, rv] = await Promise.all([
    sb.from('productos').select('*').order('orden'),
    sb.from('costos').select('*'),
    todas('ventas', 'ts'),
    sb.from('config').select('*'),
    todas('retomas', 'creada'),
    todas('resenas', 'creada')
  ]);
  retomas = rt.error ? [] : rt.data; resenas = rv.error ? [] : rv.data;
  const err = p.error || c.error || v.error || k.error;
  if (err){ st('No se pudieron cargar los datos: ' + errMsg(err), true); return; }
  prods = p.data; ventas = v.data;
  costos = Object.fromEntries(c.data.map(x => [x.producto_id, x]));
  for (const r of k.data) cfg[r.clave] = r.valor;
  st(`${prods.length} productos · ${ventas.length} ventas registradas`);
  renderAll();
}

/* ---------- pestañas ---------- */
function go(t){
  if (!['resumen','vender','inventario','ventas','retomas','resenas'].includes(t)) t = 'resumen';
  tab = t;
  for (const b of document.querySelectorAll('#tabs button')) b.dataset.t === t ? b.setAttribute('aria-current','page') : b.removeAttribute('aria-current');
  for (const s of document.querySelectorAll('#app > section')) s.hidden = s.id !== 't-' + t;
  if (location.hash.slice(1) !== t) history.replaceState(null, '', '#' + t);
}
$('#tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) go(b.dataset.t); });
addEventListener('hashchange', () => go(location.hash.slice(1)));

/* ---------- resumen ---------- */
function inPer(v){
  if (periodo === 'hoy') return v.fecha === today();
  if (periodo === '7d') return v.fecha >= daysAgo(6);
  if (periodo === 'mes') return (v.fecha || '').slice(0,7) === today().slice(0,7);
  return true;
}
function bars(el, map, fmt){
  const arr = Object.entries(map).sort((a,b) => b[1] - a[1]).slice(0, 6), max = arr[0]?.[1] || 1;
  el.innerHTML = arr.length ? arr.map(([k,v]) => `<div class="row"><span>${esc(k)}</span><b>${fmt(v)}</b><div class="bar"><i style="width:${Math.max(2, v/max*100)}%"></i></div></div>`).join('') : '<p class="empty">Todavía no hay ventas en este periodo.</p>';
}
function renderResumen(){
  $('#per').innerHTML = PER.map(([k,l]) => `<button data-p="${k}" aria-pressed="${periodo===k}">${l}</button>`).join('');
  const vs = ventas.filter(inPer);
  const ing = vs.reduce((a,v) => a + +v.total, 0), gan = vs.reduce((a,v) => a + +v.ganancia, 0), uni = vs.reduce((a,v) => a + +v.cantidad, 0);
  const invC = prods.reduce((a,p) => a + Math.max(0, +p.stock) * costOf(p.id, p.opciones?.[0]?.n), 0);
  const invU = prods.reduce((a,p) => a + Math.max(0, +p.stock), 0);
  const perL = PER.find(x => x[0] === periodo)[1].toLowerCase();
  $('#kpis').innerHTML = `
    <div class="kpi main"><span>Ingresos · ${perL}</span><b>${cop(ing)}</b><small>${vs.length} ${vs.length === 1 ? 'venta' : 'ventas'}</small></div>
    <div class="kpi"><span>Ganancia · ${perL}</span><b class="up">${cop(gan)}</b><small>${ing ? Math.round(gan / ing * 100) + '% de margen' : 'Sin ventas'}</small></div>
    <div class="kpi"><span>Unidades vendidas</span><b>${uni}</b><small>${perL}</small></div>
    <div class="kpi"><span>Inventario a costo</span><b>${cop(invC)}</b><small>${invU} unidades en stock</small></div>`;
  const byDay = {};
  for (const v of ventas) byDay[v.fecha] = (byDay[v.fecha] || 0) + +v.total;
  const ds = [...Array(14)].map((_,i) => daysAgo(13 - i)), mx = Math.max(1, ...ds.map(d => byDay[d] || 0));
  $('#days').innerHTML = ds.map(d => { const v = byDay[d] || 0; return `<div class="${d === today() ? 'today' : ''}" title="${d}: ${cop(v)}">${v === mx && v ? `<em>${cop(v)}</em>` : ''}<i style="height:${v / mx * 100}%"></i>${+d.slice(8)}</div>`; }).join('');
  const top = {}, met = {};
  for (const v of vs){ top[v.producto] = (top[v.producto] || 0) + +v.total; const k = v.metodo || 'Sin dato'; met[k] = (met[k] || 0) + +v.total; }
  bars($('#top'), top, cop); bars($('#met'), met, cop);
  const low = prods.filter(p => p.activo && p.stock <= minS(p)).sort((a,b) => a.stock - b.stock);
  $('#low').innerHTML = low.length ? `<ul>${low.map(p => `<li><span>${esc(p.nombre)}</span><b>${p.stock <= 0 ? 'Agotado' : p.stock + ' en stock'}</b></li>`).join('')}</ul>` : '<p class="empty">Todo tiene stock suficiente.</p>';
}
$('#per').addEventListener('click', e => { const b = e.target.closest('button'); if (b){ periodo = b.dataset.p; renderResumen(); } });

/* ---------- copia de seguridad ---------- */
const COPIA = {productos:'id', costos:'producto_id', ventas:'id', config:'clave', retomas:'id', resenas:'id'};
// Trae la tabla completa por partes: la base de datos entrega un máximo de filas por consulta
async function tablaCompleta(t, llave){
  const filas = [];
  for (;;){
    const { data, error, count } = await sb.from(t).select('*', {count:'exact'}).order(llave).range(filas.length, filas.length + 999);
    if (error) throw error;
    filas.push(...data);
    if (filas.length >= count) return filas;
    if (!data.length) throw new Error('La tabla ' + t + ' llegó incompleta');
  }
}
const cpUlt = () => { let f = ''; try { f = localStorage.getItem('ts_copia') || ''; } catch {} $('#cpM').className = 'msg'; $('#cpM').textContent = f ? 'Última copia en este dispositivo: ' + new Date(f).toLocaleString('es-CO', {dateStyle:'long', timeStyle:'short'}) : 'Aún no has descargado una copia en este dispositivo.'; };
cpUlt();
$('#cpB').addEventListener('click', async () => {
  const m = $('#cpM'); $('#cpB').disabled = true; m.className = 'msg'; m.textContent = 'Preparando la copia…';
  try {
    const nombres = Object.keys(COPIA), datos = await Promise.all(nombres.map(t => tablaCompleta(t, COPIA[t])));
    const tablas = Object.fromEntries(nombres.map((t, i) => [t, datos[i]])), fecha = new Date().toISOString();
    const url = URL.createObjectURL(new Blob([JSON.stringify({tienda:'TecStore.OC', fecha, tablas}, null, 2)], {type:'application/json'}));
    const a = document.createElement('a'); a.href = url; a.download = 'tecstore-copia-' + today() + '.json';
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
    try { localStorage.setItem('ts_copia', fecha); } catch {}
    m.className = 'msg ok'; m.textContent = `Copia lista: ${tablas.productos.length} productos, ${tablas.ventas.length} ventas, ${tablas.retomas.length} retomas y ${tablas.resenas.length} reseñas.`;
  } catch (err) { m.className = 'msg err'; m.textContent = 'No se pudo hacer la copia: ' + errMsg(err); }
  finally { $('#cpB').disabled = false; }
});

/* ---------- registrar venta ---------- */
$('#vMet').innerHTML = METODOS.map(m => `<option>${m}</option>`).join('');
$('#vFecha').value = today();
const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function fillProd(){
  const cur = $('#vProd').value, q = norm($('#vQ').value).trim();
  const list = prods.filter(p => !q || q.split(/\s+/).every(w => norm(p.nombre + ' ' + (CAT[p.cat] || '') + ' ' + (p.condicion || 'nuevo')).includes(w)));
  $('#vProd').innerHTML = list.length ? list.map(p => `<option value="${esc(p.id)}">${esc(p.nombre)}${p.condicion === 'usado' ? ' (usado)' : ''} · ${+p.stock} en stock</option>`).join('') : `<option value="">${prods.length ? 'Ningún producto coincide con la búsqueda' : 'No hay productos'}</option>`;
  if (list.some(p => p.id === cur)) $('#vProd').value = cur; else fillOpts();
}
function fillOpts(){
  const p = P($('#vProd').value);
  $('#vOpt').innerHTML = (p?.opciones || []).map((o,i) => `<option value="${i}">${esc(o.n)} · ${cop(o.precio)}</option>`).join('') || '<option value="">—</option>';
  $('#vCol').innerHTML = p?.colores?.length ? p.colores.map(c => `<option>${esc(c.n)}</option>`).join('') : '<option value="">Sin color</option>';
  setPrice();
}
function setPrice(){ const p = P($('#vProd').value), o = p?.opciones?.[+$('#vOpt').value]; $('#vPrice').value = o ? miles(o.precio) : ''; calc(); }
function calc(){
  const p = P($('#vProd').value), o = p?.opciones?.[+$('#vOpt').value];
  const q = Math.max(0, +$('#vQty').value || 0), pr = num($('#vPrice').value);
  $('#vTotal').textContent = cop(q * pr);
  $('#vGan').textContent = cop(q * (pr - costOf(p?.id, o?.n)));
  $('#vStock').textContent = p ? `Quedan ${p.stock} en stock` : '';
}
$('#vProd').addEventListener('change', fillOpts);
$('#vQ').addEventListener('input', fillProd);
$('#vOpt').addEventListener('change', setPrice);
$('#vQty').addEventListener('input', calc);
$('#vPrice').addEventListener('input', calc);
$('#vf').addEventListener('submit', async e => {
  e.preventDefault();
  const msg = $('#vMsg'), say = (t, ok) => { msg.textContent = t; msg.className = 'msg ' + (ok ? 'ok' : 'err'); };
  const p = P($('#vProd').value), o = p?.opciones?.[+$('#vOpt').value];
  const q = Math.floor(+$('#vQty').value || 0), pr = num($('#vPrice').value);
  if (!p || !o) return say('Elige un producto.');
  if (q < 1) return say('La cantidad debe ser al menos 1.');
  if (pr <= 0) return say('Escribe el precio de venta.');
  if (p.stock < q) return say(`Solo hay ${p.stock} en stock. Actualiza el inventario si llegó mercancía.`);
  $('#vBtn').disabled = true;
  const { error } = await sb.rpc('registrar_venta', {p_producto: p.id, p_opcion: o.n, p_color: $('#vCol').value, p_cantidad: q, p_precio: pr, p_metodo: $('#vMet').value, p_cliente: $('#vCli').value.trim(), p_nota: $('#vNota').value.trim(), p_fecha: $('#vFecha').value || today()});
  $('#vBtn').disabled = false;
  if (error) return say('No se pudo guardar la venta: ' + errMsg(error));
  say(`Venta registrada: ${q} × ${p.nombre} por ${cop(q * pr)}.`, true);
  $('#vQty').value = 1; $('#vCli').value = ''; $('#vNota').value = ''; $('#vFecha').value = today();
  await loadAll(); setPrice();
});

/* ---------- inventario ---------- */
const thumb = p => urlOk(p.foto) ? `<div class="th"><img src="${esc(p.foto)}" alt=""></div>` : `<div class="th"><span style="background:${hexOk(p.colores?.[0]?.h || '#d9d9d9')}"></span></div>`;
let iCond = 'todos';
function renderInv(){
  const q = $('#iq').value.trim().toLowerCase();
  const nU = prods.filter(p => p.condicion === 'usado').length;
  $('#iCond').innerHTML = [['todos', 'Todos', prods.length], ['nuevo', 'Nuevos', prods.length - nU], ['usado', 'Usados', nU]].map(([k, l, n]) => `<button type="button" data-c="${k}" aria-pressed="${iCond === k}">${l} · ${n}</button>`).join('');
  const list = prods.filter(p => (iCond === 'todos' || (p.condicion || 'nuevo') === iCond) && (!q || norm(p.nombre + ' ' + (CAT[p.cat] || '')).includes(norm(q))));
  $('#inv tbody').innerHTML = list.length ? list.map(p => {
    const min = Math.min(...(p.opciones || []).map(o => +o.precio || 0));
    return `<tr data-id="${esc(p.id)}">
      <td>${thumb(p)}</td>
      <td><b>${esc(p.nombre)}</b>${p.condicion === 'usado' ? '<span class="tag us">Usado</span>' : ''}${p.auto_trm ? '<span class="tag">TRM</span>' : ''}<br><span class="sub">${esc(CAT[p.cat] || p.cat)} · ${(p.opciones || []).length} ${(p.opciones || []).length === 1 ? 'opción' : 'opciones'}</span></td>
      <td class="n">${isFinite(min) ? cop(min) : '—'}</td>
      <td><span class="stk${p.stock <= minS(p) ? ' lowq' : ''}"><button type="button" data-s="-1" aria-label="Quitar uno">−</button><input type="number" inputmode="numeric" value="${+p.stock}" aria-label="Stock de ${esc(p.nombre)}" data-si><button type="button" data-s="1" aria-label="Sumar uno">+</button></span></td>
      <td><button type="button" class="pill${p.activo ? ' on' : ''}" data-a>${p.activo ? 'Visible' : 'Oculto'}</button></td>
      <td><button type="button" class="btn ghost sm" data-e>Editar</button></td>
    </tr>`;
  }).join('') : `<tr><td colspan="6" class="empty">${prods.length ? 'Ningún producto coincide.' : 'Aún no hay productos. Usa “Agregar producto”.'}</td></tr>`;
}
async function patchProd(p, data){
  const { error } = await sb.from('productos').update({...data, updated_at: new Date().toISOString()}).eq('id', p.id);
  if (error){ st('No se pudo guardar: ' + errMsg(error), true); return false; }
  Object.assign(p, data); renderInv(); renderResumen(); fillProd(); return true;
}
$('#inv').addEventListener('click', async e => {
  const tr = e.target.closest('tr[data-id]'), b = e.target.closest('button'); if (!tr || !b) return;
  const p = P(tr.dataset.id); if (!p) return;
  if (b.dataset.s){ b.disabled = true; await patchProd(p, {stock: Math.max(0, p.stock + +b.dataset.s)}); b.disabled = false; }
  else if ('a' in b.dataset){ b.disabled = true; await patchProd(p, {activo: !p.activo}); }
  else if ('e' in b.dataset) openEditor(p);
});
$('#inv').addEventListener('change', e => { if ('si' in e.target.dataset){ const p = P(e.target.closest('tr').dataset.id); const n = Math.max(0, Math.floor(+e.target.value || 0)); if (p && n !== p.stock) patchProd(p, {stock: n}); } });
$('#iq').addEventListener('input', renderInv);
$('#iCond').addEventListener('click', e => { const b = e.target.closest('button'); if (b){ iCond = b.dataset.c; renderInv(); } });

/* ---------- editor de productos ---------- */
const blank = () => ({id:null, nombre:'', cat:'iphone', etiqueta:'', descr:'', arte:'phone', foto:'', colores:[{n:'Negro', h:'#2b2b2d'}], opciones:[{n:'128 GB', precio:0, antes:0, costo:0, usd:'', pa:'', pb:''}], stock:0, min:2, orden:prods.length + 1, activo:true, auto_trm:false, margen:'', antes_pct:'', condicion: iCond === 'usado' ? 'usado' : 'nuevo'});
const trmHoy = () => +cfg.trm?.valor || 0;
const redJS = v => { const m = String(cfg.precios?.redondeo ?? '10000'); if (m === '900') return Math.ceil((v + 1000) / 100000) * 100000 - 1000; const s = Math.max(1, +m || 1000); return Math.ceil(v / s) * s; };
function conv(o){
  const t = trmHoy(), pa = +o.pa, pb = +o.pb;
  if (!(pa > 0)) return 'Escribe el precio ahora en dólares.';
  if (!t) return 'Se convierte a pesos cuando se actualice la TRM.';
  return `En pesos: <b>${cop(redJS(pa * t))}</b>${pb > pa ? ` · antes <s>${cop(redJS(pb * t))}</s> (−${Math.round((1 - pa / pb) * 100)} %)` : ''}`;
}
function openEditor(p){
  ed = p ? JSON.parse(JSON.stringify({...blank(), ...p})) : blank();
  if (p){ const c = costos[p.id] || {}; ed.opciones.forEach(o => { o.costo = +(c.c?.[o.n]) || 0; o.usd = c.usd?.[o.n] ?? ''; o.pa = c.precio_usd?.[o.n]?.ahora ?? ''; o.pb = c.precio_usd?.[o.n]?.antes ?? ''; }); }
  armed.del = false; renderEditor();
  $('#editor').scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block:'start'});
}
$('#newP').addEventListener('click', () => openEditor(null));
function renderEditor(){
  const box = $('#editor');
  if (!ed){ box.hidden = true; box.innerHTML = ''; return; }
  box.hidden = false;
  box.innerHTML = `
    <div class="ed-h"><h2 style="margin:0">${ed.id ? 'Editar producto' : 'Nuevo producto'}</h2><button type="button" class="btn ghost sm" data-x="close">Cerrar</button></div>
    <div class="form">
      <div class="wide"><label for="eNombre">Nombre</label><input id="eNombre" data-k="nombre" value="${esc(ed.nombre)}" placeholder="iPhone 17 Pro"></div>
      <div><label for="eCat">Categoría</label><select id="eCat" data-k="cat">${Object.entries(CAT).map(([k,l]) => `<option value="${k}"${ed.cat === k ? ' selected' : ''}>${l}</option>`).join('')}</select></div>
      <div><label for="eCond">Estado</label><select id="eCond" data-k="condicion"><option value="nuevo"${ed.condicion !== 'usado' ? ' selected' : ''}>Nuevo</option><option value="usado"${ed.condicion === 'usado' ? ' selected' : ''}>Usado</option></select></div>
      <div><label for="eEtq">Etiqueta (opcional)</label><input id="eEtq" data-k="etiqueta" value="${esc(ed.etiqueta)}" placeholder="Nuevo, Oferta…"></div>
      <div><label for="eStock">Stock</label><input id="eStock" data-k="stock" data-num type="number" min="0" inputmode="numeric" value="${+ed.stock || 0}"></div>
      <div><label for="eMin">Avisar cuando queden</label><input id="eMin" data-k="min" data-num type="number" min="0" inputmode="numeric" value="${+ed.min || 0}"></div>
      <div><label for="eOrden">Orden en la tienda</label><input id="eOrden" data-k="orden" data-num type="number" inputmode="numeric" value="${+ed.orden || 0}"></div>
      <div class="wide"><label for="eDesc">Descripción</label><textarea id="eDesc" data-k="descr">${esc(ed.descr)}</textarea></div>
      <div class="wide"><label>Foto</label>
        <div class="photo">
          ${urlOk(ed.foto) ? `<div class="th"><img src="${esc(ed.foto)}" alt="Foto del producto"></div><button type="button" class="btn ghost sm" data-x="nofoto">Quitar foto</button>` : `<div class="th"><span style="background:${hexOk(ed.colores[0]?.h)}"></span></div>`}
          <label class="btn sm" style="color:var(--on);margin:0">Subir foto<input id="eFoto" type="file" accept="image/*" hidden></label>
          <span class="sub" id="fMsg" role="status"></span>
        </div>
        ${urlOk(ed.foto) ? '' : `<div style="margin-top:10px;max-width:280px"><label for="eArte">Dibujo mientras no haya foto</label><select id="eArte" data-k="arte">${Object.entries(ARTE).map(([k,l]) => `<option value="${k}"${ed.arte === k ? ' selected' : ''}>${l}</option>`).join('')}</select></div>`}
      </div>
      <div class="wide"><label id="eModoL">¿Cómo se pone el precio?</label>
        <div class="seg" role="radiogroup" aria-labelledby="eModoL">
          <label><input type="radio" name="eModo" value="trm" ${ed.auto_trm ? 'checked' : ''}><span><b>Aplicar TRM</b>Precios en dólares que se ajustan solos cada día</span></label>
          <label><input type="radio" name="eModo" value="manual" ${ed.auto_trm ? '' : 'checked'}><span><b>Precio manual</b>Precios en pesos que solo cambian si tú los cambias</span></label>
        </div>
        ${ed.auto_trm ? `<p class="sub" style="margin:8px 0 0">Se convierten a pesos con la TRM${cfg.trm?.valor ? ' (hoy ' + cop(cfg.trm.valor) + ')' : ''} y se actualizan todos los días a las 8:00 a. m.</p>` : ''}
      </div>
      <div class="wide"><label>Precios por opción</label>
        <div class="opts">
          ${ed.opciones.map((o,i) => {
            const u = ed.auto_trm ? 'USD' : 'COP', st = ed.auto_trm ? '1' : '1000', im = ed.auto_trm ? 'decimal' : 'numeric';
            const f = (k, lbl, ph, req) => `<label class="fld"><span>${lbl}${req ? ' <em>*</em>' : ''}</span>${ed.auto_trm ? `<input data-o="${i}" data-f="${k}" type="number" min="0" step="any" inputmode="decimal" value="${esc(o[k])}" placeholder="${ph}">` : `<input data-o="${i}" data-f="${k}" type="text" inputmode="numeric" class="money" value="${miles(o[k])}" placeholder="${ph}">`}</label>`;
            return `<div class="opt">
              <div class="oh"><label class="fld"><span>Opción (capacidad, tamaño…)</span><input data-o="${i}" data-f="n" value="${esc(o.n)}" placeholder="Ej. 256 GB"></label><button type="button" class="x" data-x="delO" data-i="${i}" aria-label="Quitar opción">×</button></div>
              <div class="og">${ed.auto_trm
                ? f('pb', 'Precio antes (USD)', 'Opcional', 0) + f('pa', 'Precio ahora (USD)', 'Ej. 1299', 1) + f('usd', 'Costo (USD)', 'Opcional', 0)
                : f('antes', 'Precio antes (COP)', 'Opcional', 0) + f('precio', 'Precio ahora (COP)', 'Ej. 5.899.000', 1) + f('costo', 'Costo (COP)', 'Opcional', 0)}</div>
              ${ed.auto_trm ? `<p class="cv" id="cv${i}">${conv(o)}</p>` : ''}
            </div>`;
          }).join('')}
        </div>
        <button type="button" class="btn ghost sm" data-x="addO" style="margin-top:8px">Agregar opción</button>
        <p class="sub" style="margin:8px 0 0">El “precio antes” sale tachado en la tienda con el % de descuento. Déjalo vacío si no hay descuento.</p>
      </div>
      <div class="wide"><label>Colores</label>
        <div class="lst">${ed.colores.map((c,i) => `<div class="it c"><input data-c="${i}" data-f="n" value="${esc(c.n)}" placeholder="Negro" aria-label="Nombre del color"><input data-c="${i}" data-f="h" type="color" value="${hexOk(c.h).length === 7 ? hexOk(c.h) : '#cccccc'}" aria-label="Tono"><button type="button" class="x" data-x="delC" data-i="${i}" aria-label="Quitar color">×</button></div>`).join('')}</div>
        <button type="button" class="btn ghost sm" data-x="addC" style="margin-top:8px">Agregar color</button>
      </div>
      <div class="wide"><label class="chk"><input type="checkbox" id="eAct" data-k="activo" ${ed.activo ? 'checked' : ''}>Mostrar en la tienda</label></div>
    </div>
    <div class="bar2" style="margin-top:18px">
      <button type="button" class="btn" data-x="save">Guardar producto</button>
      ${ed.id ? `<button type="button" class="btn danger" data-x="del">${armed.del ? 'Toca otra vez para eliminar' : 'Eliminar producto'}</button>` : ''}
      <span class="msg" id="eMsg" role="status"></span>
    </div>`;
}
$('#editor').addEventListener('input', e => {
  const t = e.target, d = t.dataset;
  if (d.k) ed[d.k] = t.type === 'checkbox' ? t.checked : 'num' in d ? +t.value || 0 : t.value;
  if (d.o){ ed.opciones[+d.o][d.f] = ['n','usd','pa','pb'].includes(d.f) ? t.value : num(t.value); const cv = document.getElementById('cv' + d.o); if (cv) cv.innerHTML = conv(ed.opciones[+d.o]); }
  if (d.c) ed.colores[+d.c][d.f] = t.value;
});
$('#editor').addEventListener('change', async e => {
  const t = e.target;
  if (t.name === 'eModo'){ ed.auto_trm = t.value === 'trm'; renderEditor(); document.querySelector(`input[name=eModo][value=${t.value}]`)?.focus(); return; }
  if (t.id === 'eAct'){ ed.activo = t.checked; return; }
  if (t.id === 'eArte'){ ed.arte = t.value; return; }
  if (t.id !== 'eFoto' || !t.files[0]) return;
  const m = $('#fMsg'); m.textContent = 'Subiendo foto…';
  try {
    const blob = await shrink(t.files[0]);
    const ext = blob.type === 'image/webp' ? 'webp' : blob.type === 'image/png' ? 'png' : 'jpg';
    const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await sb.storage.from('fotos').upload(path, blob, {contentType: blob.type || 'image/jpeg', cacheControl: '31536000'});
    if (error) throw error;
    ed.foto = sb.storage.from('fotos').getPublicUrl(path).data.publicUrl;
    renderEditor(); $('#fMsg').textContent = 'Foto lista. Guarda el producto para que salga en la tienda.';
  } catch (err) { m.textContent = 'No se pudo subir la foto: ' + errMsg(err); }
});
async function shrink(file){
  try {
    const bmp = await createImageBitmap(file);
    const s = Math.min(1, 1000 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    return (await new Promise(r => c.toBlob(r, 'image/webp', .85))) || file;
  } catch { return file; }
}
const slug = s => (s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'producto') + '-' + Math.random().toString(36).slice(2, 6);
$('#editor').addEventListener('click', async e => {
  const b = e.target.closest('button[data-x]'); if (!b) return;
  const x = b.dataset.x, i = +b.dataset.i;
  const say = (t, ok) => { const m = $('#eMsg'); if (m){ m.textContent = t; m.className = 'msg ' + (ok ? 'ok' : 'err'); } };
  if (x === 'close'){ ed = null; return renderEditor(); }
  if (x === 'addO'){ ed.opciones.push({n:'', precio:0, antes:0, costo:0, usd:'', pa:'', pb:''}); return renderEditor(); }
  if (x === 'delO'){ if (ed.opciones.length > 1){ ed.opciones.splice(i, 1); renderEditor(); } else say('Debe quedar al menos una opción.'); return; }
  if (x === 'addC'){ ed.colores.push({n:'', h:'#cccccc'}); return renderEditor(); }
  if (x === 'delC'){ ed.colores.splice(i, 1); return renderEditor(); }
  if (x === 'nofoto'){ ed.foto = ''; return renderEditor(); }
  if (x === 'del'){
    if (!armed.del){ armed.del = true; return renderEditor(); }
    b.disabled = true;
    const { error } = await sb.from('productos').delete().eq('id', ed.id);
    if (error){ say('No se pudo eliminar: ' + errMsg(error)); b.disabled = false; return; }
    ed = null; renderEditor(); st('Producto eliminado.'); return loadAll();
  }
  if (x === 'save'){
    const nombre = ed.nombre.trim();
    const t = trmHoy();
    const ops = ed.opciones.map(o => {
      const r = {n: String(o.n).trim() || 'Único', precio: Math.round(+o.precio || 0), antes: Math.round(+o.antes || 0), costo: Math.round(+o.costo || 0), usd: +o.usd > 0 ? +o.usd : null, pa: +o.pa > 0 ? +o.pa : null, pb: +o.pb > 0 ? +o.pb : null};
      if (ed.auto_trm && t){
        if (r.pa){ r.precio = redJS(r.pa * t); r.antes = r.pb > r.pa ? redJS(r.pb * t) : 0; }
        if (r.usd) r.costo = Math.round(r.usd * t);
      }
      return r;
    });
    if (!nombre) return say('Escribe el nombre del producto.');
    if (new Set(ops.map(o => o.n)).size !== ops.length) return say('Cada opción debe tener un nombre distinto.');
    if (ed.auto_trm && ops.some(o => !o.pa)) return say('Escribe el precio ahora en dólares de cada opción.');
    if (!ed.auto_trm && ops.some(o => o.precio <= 0)) return say('Escribe el precio ahora de cada opción.');
    const id = ed.id || slug(nombre);
    const prod = {id, nombre, cat: ed.cat, etiqueta: ed.etiqueta.trim(), descr: ed.descr.trim(), arte: ed.arte, foto: urlOk(ed.foto), colores: ed.colores.filter(c => String(c.n).trim()).map(c => ({n: String(c.n).trim(), h: hexOk(c.h)})), opciones: ops.map(o => o.antes > o.precio ? {n: o.n, precio: o.precio, antes: o.antes} : {n: o.n, precio: o.precio}), stock: Math.max(0, Math.floor(+ed.stock || 0)), min: Math.max(0, Math.floor(+ed.min || 0)), orden: +ed.orden || 0, activo: !!ed.activo, auto_trm: !!ed.auto_trm, condicion: ed.condicion === 'usado' ? 'usado' : 'nuevo', updated_at: new Date().toISOString()};
    const cost = {producto_id: id, c: Object.fromEntries(ops.map(o => [o.n, o.costo])), usd: Object.fromEntries(ops.filter(o => o.usd).map(o => [o.n, o.usd])), ...(ed.auto_trm ? {precio_usd: Object.fromEntries(ops.map(o => [o.n, o.pb > o.pa ? {ahora: o.pa, antes: o.pb} : {ahora: o.pa}]))} : {})};
    b.disabled = true;
    const r1 = await sb.from('productos').upsert(prod);
    const r2 = r1.error ? r1 : await sb.from('costos').upsert(cost);
    b.disabled = false;
    if (r2.error) return say('No se pudo guardar: ' + errMsg(r2.error));
    if (prod.auto_trm && cfg.trm?.valor) await sb.rpc('aplicar_trm', {p_trm: +cfg.trm.valor, p_fecha: cfg.trm.fecha || today()});
    st(`“${nombre}” guardado. Ya se ve en la tienda.`); ed = null; renderEditor(); loadAll();
  }
});

/* ---------- ventas ---------- */
const vRow = v => [v.fecha, v.producto + (v.opcion && !/^[ÚU]nic/i.test(v.opcion) ? ' ' + v.opcion : '') + (v.color ? ' · ' + v.color : ''), v.cantidad, v.total, v.ganancia, v.metodo, v.cliente];
const VPAG = 200; let vMax = VPAG;
function renderVentas(){
  const q = $('#sq').value.trim().toLowerCase();
  const list = ventas.filter(v => !q || [v.producto, v.cliente, v.metodo, v.nota, v.color].join(' ').toLowerCase().includes(q));
  $('#vMasD').hidden = list.length <= vMax;
  $('#vMasT').textContent = `Mostrando ${Math.min(vMax, list.length).toLocaleString('es-CO')} de ${list.length.toLocaleString('es-CO')} ventas`;
  $('#vt tbody').innerHTML = list.length ? list.slice(0, vMax).map(v => `<tr data-id="${esc(v.id)}">
    <td>${esc(v.fecha)}</td>
    <td><b>${esc(v.producto)}</b><br><span class="sub">${esc([v.opcion, v.color].filter(Boolean).join(' · '))}${v.nota ? ' · ' + esc(v.nota) : ''}</span></td>
    <td class="n">${+v.cantidad}</td><td class="n">${cop(v.total)}</td><td class="n up">${cop(v.ganancia)}</td>
    <td>${esc(v.metodo)}</td><td>${esc(v.cliente)}</td>
    <td><button type="button" class="btn danger sm" data-d>${armed[v.id] ? 'Confirmar' : 'Anular'}</button></td>
  </tr>`).join('') : `<tr><td colspan="8" class="empty">${ventas.length ? 'Ninguna venta coincide.' : 'Aún no hay ventas. Regístralas en “Registrar venta”.'}</td></tr>`;
}
$('#sq').addEventListener('input', () => { vMax = VPAG; renderVentas(); });
$('#vMas').addEventListener('click', () => { vMax += VPAG; renderVentas(); });
$('#vt').addEventListener('click', async e => {
  const b = e.target.closest('button[data-d]'); if (!b) return;
  const id = b.closest('tr').dataset.id;
  if (!armed[id]){ armed[id] = true; return renderVentas(); }
  b.disabled = true; delete armed[id];
  const { error } = await sb.rpc('anular_venta', {p_id: id});
  if (error){ st('No se pudo anular la venta: ' + errMsg(error), true); b.disabled = false; return; }
  st('Venta anulada. El stock se devolvió al inventario.'); loadAll();
});
$('#csv').addEventListener('click', async () => {
  const rows = [['Fecha','Producto','Cantidad','Total','Ganancia','Pago','Cliente'], ...ventas.map(vRow)];
  try { await navigator.clipboard.writeText(rows.map(r => r.map(c => String(c ?? '').replace(/[\t\n]/g, ' ')).join('\t')).join('\n')); $('#csvMsg').textContent = 'Copiado. Pégalo en Excel o Google Sheets.'; }
  catch { $('#csvMsg').textContent = 'No se pudo copiar en este navegador.'; }
});

/* ---------- dólar y precios ---------- */
function renderDolar(){
  const t = cfg.trm, pr = cfg.precios || {};
  $('#tVal').textContent = t?.valor ? cop(t.valor) : 'Sin datos todavía';
  $('#tFecha').textContent = t?.valor ? `Vigente para el ${t.fecha} · actualizada ${new Date(t.actualizado).toLocaleString('es-CO')}` : 'Toca “Actualizar ahora” para traer la TRM de hoy.';
  if (document.activeElement !== $('#cMargen')) $('#cMargen').value = pr.margen ?? 15;
  $('#cRed').value = String(pr.redondeo ?? '10000');
}
async function aplicar(trm, fecha, out){
  const { data, error } = await sb.rpc('aplicar_trm', {p_trm: trm, p_fecha: fecha});
  if (error){ out.className = 'msg err'; out.textContent = 'No se pudo aplicar: ' + errMsg(error); return; }
  out.className = 'msg ok'; out.textContent = `TRM ${cop(trm)} aplicada. ${data} ${data === 1 ? 'producto actualizado' : 'productos actualizados'}.`;
  loadAll();
}
$('#tHoy').addEventListener('click', async () => {
  const m = $('#tMsg'); m.className = 'msg'; m.textContent = 'Consultando la TRM oficial…'; $('#tHoy').disabled = true;
  try {
    const r = await fetch(TRM_URL); const [row] = await r.json();
    const trm = +row?.valor; if (!trm) throw new Error('sin dato');
    await aplicar(trm, String(row.vigenciadesde || '').slice(0, 10) || today(), m);
  } catch { m.className = 'msg err'; m.textContent = 'No se pudo consultar la TRM oficial. Puedes escribirla en “Usar otra TRM”.'; }
  $('#tHoy').disabled = false;
});
$('#tApl').addEventListener('click', () => { const v = +$('#tMan').value; if (v >= 1000 && v <= 20000) aplicar(v, today(), $('#tMsg')); else { $('#tMsg').className = 'msg err'; $('#tMsg').textContent = 'Escribe una TRM válida, por ejemplo 4100.'; } });
$('#cSave').addEventListener('click', async () => {
  const m = $('#cMsg'), margen = +$('#cMargen').value;
  if (!(margen >= 0 && margen <= 300)){ m.className = 'msg err'; m.textContent = 'Escribe un margen entre 0 y 300.'; return; }
  const valor = {margen, redondeo: $('#cRed').value};
  const { error } = await sb.from('config').upsert({clave: 'precios', valor});
  if (error){ m.className = 'msg err'; m.textContent = 'No se pudo guardar: ' + errMsg(error); return; }
  cfg.precios = valor;
  if (cfg.trm?.valor){ await aplicar(+cfg.trm.valor, cfg.trm.fecha || today(), m); m.textContent = 'Reglas guardadas. ' + m.textContent; }
  else { m.className = 'msg ok'; m.textContent = 'Reglas guardadas.'; }
});

/* ---------- plan retoma ---------- */
const GEST = {nueva:'Nueva', contactado:'Contactado', cerrada:'Cerrada (se hizo)', descartada:'Descartada'};
const fechaH = s => new Date(s).toLocaleString('es-CO', {day:'numeric', month:'short', hour:'numeric', minute:'2-digit'});
const waTo = t => { let d = String(t).replace(/\D/g, ''); if (d.length === 10) d = '57' + d; return 'https://wa.me/' + d; };
function renderRetomas(){
  const n = retomas.filter(r => r.gestion === 'nueva').length;
  $('#bRt').hidden = !n; $('#bRt').textContent = n;
  const f = $('#rtF').value;
  const list = retomas.filter(r => f === 'todas' || (f === 'activas' ? ['nueva','contactado'].includes(r.gestion) : r.gestion === f));
  $('#rtList').innerHTML = list.length ? list.map(r => `<article class="rc${r.gestion === 'nueva' ? ' pend' : ''}" data-id="${esc(r.id)}">
    <div class="acts" style="justify-content:space-between"><h3>${esc(r.modelo)}${r.capacidad ? ' · ' + esc(r.capacidad) : ''}</h3><span class="sub">${fechaH(r.creada)}</span></div>
    <dl><dt>Cliente</dt><dd>${esc(r.nombre)}</dd><dt>WhatsApp</dt><dd>${esc(r.telefono)}</dd><dt>Batería</dt><dd>${r.bateria == null ? 'No sabe' : r.bateria + ' %'}</dd><dt>Estado</dt><dd>${esc(r.estado || '—')}</dd>${r.interes ? `<dt>Le interesa</dt><dd>${esc(r.interes)}</dd>` : ''}${r.detalles ? `<dt>Detalles</dt><dd>${esc(r.detalles)}</dd>` : ''}</dl>
    <div class="two"><div><label>Gestión</label><select data-g>${Object.entries(GEST).map(([k,l]) => `<option value="${k}"${r.gestion === k ? ' selected' : ''}>${l}</option>`).join('')}</select></div><div><label>Oferta (COP)</label><input data-o type="text" inputmode="numeric" class="money" value="${miles(r.oferta)}" placeholder="Ej. 1.500.000"></div></div>
    <div><label>Nota interna</label><input data-n maxlength="500" value="${esc(r.nota || '')}"></div>
    <div class="acts"><a class="btn sm" target="_blank" rel="noopener" href="${esc(waTo(r.telefono))}">Escribirle por WhatsApp</a><button type="button" class="btn ghost sm" data-save>Guardar</button><button type="button" class="btn danger sm" data-del>${armed['rt' + r.id] ? 'Confirmar' : 'Eliminar'}</button><span class="sub" data-m role="status"></span></div>
  </article>`).join('') : '<p class="empty">No hay postulaciones en este filtro.</p>';
}
$('#rtF').addEventListener('change', renderRetomas);
$('#rtList').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  const card = b.closest('.rc'), id = card.dataset.id, r = retomas.find(x => x.id === id); if (!r) return;
  const m = card.querySelector('[data-m]');
  if ('save' in b.dataset){
    const o = card.querySelector('[data-o]').value;
    const data = {gestion: card.querySelector('[data-g]').value, oferta: o.trim() === '' ? null : num(o), nota: card.querySelector('[data-n]').value.trim() || null};
    b.disabled = true;
    const { error } = await sb.from('retomas').update(data).eq('id', id);
    b.disabled = false;
    if (error){ m.textContent = 'No se pudo guardar: ' + errMsg(error); return; }
    Object.assign(r, data); renderRetomas(); st('Postulación guardada.');
  }
  if ('del' in b.dataset){
    if (!armed['rt' + id]){ armed['rt' + id] = true; return renderRetomas(); }
    delete armed['rt' + id]; b.disabled = true;
    const { error } = await sb.from('retomas').delete().eq('id', id);
    if (error){ m.textContent = 'No se pudo eliminar: ' + errMsg(error); b.disabled = false; return; }
    retomas = retomas.filter(x => x.id !== id); renderRetomas(); st('Postulación eliminada.');
  }
});

/* ---------- reseñas ---------- */
function renderResenas(){
  const n = resenas.filter(r => !r.aprobada).length;
  $('#bRv').hidden = !n; $('#bRv').textContent = n;
  const list = [...resenas].sort((a, b) => a.aprobada - b.aprobada);
  $('#rvList').innerHTML = list.length ? list.map(r => `<article class="rc${r.aprobada ? '' : ' pend'}" data-id="${esc(r.id)}">
    <div class="acts" style="justify-content:space-between"><span class="stars" aria-label="${r.estrellas} de 5">${'★'.repeat(r.estrellas)}${'☆'.repeat(5 - r.estrellas)}</span><span class="sub">${r.aprobada ? 'Publicada' : 'Pendiente'} · ${fechaH(r.creada)}</span></div>
    <p>${esc(r.texto)}</p>
    <p class="sub"><b style="color:var(--ink)">${esc(r.nombre)}</b>${r.producto ? ' · ' + esc(r.producto) : ''}</p>
    <div class="acts"><button type="button" class="btn sm${r.aprobada ? ' ghost' : ''}" data-ap>${r.aprobada ? 'Ocultar de la tienda' : 'Aprobar y publicar'}</button><button type="button" class="btn danger sm" data-del>${armed['rv' + r.id] ? 'Confirmar' : 'Eliminar'}</button></div>
  </article>`).join('') : '<p class="empty">Aún no han llegado reseñas. Comparte el enlace tecstore.digital/#resenas con tus clientes después de cada compra.</p>';
}
$('#rvList').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  const id = b.closest('.rc').dataset.id, r = resenas.find(x => x.id === id); if (!r) return;
  if ('ap' in b.dataset){
    b.disabled = true;
    const { error } = await sb.from('resenas').update({aprobada: !r.aprobada}).eq('id', id);
    if (error){ st('No se pudo actualizar la reseña: ' + errMsg(error), true); b.disabled = false; return; }
    r.aprobada = !r.aprobada; renderResenas(); st(r.aprobada ? 'Reseña publicada en la tienda.' : 'Reseña oculta.');
  }
  if ('del' in b.dataset){
    if (!armed['rv' + id]){ armed['rv' + id] = true; return renderResenas(); }
    delete armed['rv' + id]; b.disabled = true;
    const { error } = await sb.from('resenas').delete().eq('id', id);
    if (error){ st('No se pudo eliminar: ' + errMsg(error), true); b.disabled = false; return; }
    resenas = resenas.filter(x => x.id !== id); renderResenas(); st('Reseña eliminada.');
  }
});

function renderAll(){ renderResumen(); fillProd(); renderInv(); renderVentas(); renderDolar(); renderRetomas(); renderResenas(); }
boot();
}
