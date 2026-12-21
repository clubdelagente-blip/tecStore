// Trae la TRM oficial (Superintendencia Financiera, vía datos.gov.co) y recalcula los precios en Supabase.
// Lo ejecuta GitHub Actions todos los días (.github/workflows/trm.yml).
// Secretos del repositorio (Settings → Secrets and variables → Actions):
//   SUPABASE_URL         https://xxxx.supabase.co
//   SUPABASE_SECRET_KEY  la clave "service_role" o "secret" de Supabase (nunca en el código)

import { writeFileSync } from 'node:fs';

const TRM_URL = 'https://www.datos.gov.co/resource/32sa-8pi3.json?$order=vigenciadesde%20DESC&$limit=1';
const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) { console.error('Faltan los secretos SUPABASE_URL y SUPABASE_SECRET_KEY'); process.exit(1); }

const r = await fetch(TRM_URL);
if (!r.ok) { console.error('datos.gov.co respondió ' + r.status); process.exit(1); }
const [row] = await r.json();
const trm = Number(row?.valor);
if (!(trm > 1000 && trm < 20000)) { console.error('TRM inválida: ' + row?.valor); process.exit(1); }
const fecha = String(row.vigenciadesde || '').slice(0, 10);

const headers = { apikey: key, 'Content-Type': 'application/json' };
if (key.startsWith('eyJ')) headers.Authorization = `Bearer ${key}`; // clave "service_role" antigua
const s = await fetch(`${url}/rest/v1/rpc/aplicar_trm`, { method: 'POST', headers, body: JSON.stringify({ p_trm: trm, p_fecha: fecha }) });
const body = await s.text();
if (!s.ok) { console.error('Supabase respondió ' + s.status + ': ' + body.slice(0, 300)); process.exit(1); }

console.log(`TRM ${trm} (vigente ${fecha}) aplicada a ${body} productos.`);
// Registro público de la última TRM (no contiene datos del negocio); mantiene activo el repositorio.
writeFileSync('docs/trm.json', JSON.stringify({ trm, fecha }) + '\n');
