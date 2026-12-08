(() => {
'use strict';

/* ───────── Datos ───────── */
const KEY = 'cn-estetica-v1';
const COLORS = ['#b9825b', '#8a5a3c', '#c9a27e', '#a07a8a', '#7d8f6f', '#6f8a97', '#c4806f', '#9b8a5a'];
const DEFAULT_SERVICES = [
  ['Limpieza facial', 60], ['Peeling', 45], ['Dermaplaning', 45], ['Hidratación facial', 45],
  ['Masaje descontracturante', 60], ['Masaje relajante', 60], ['Depilación', 30],
  ['Perfilado de cejas', 30], ['Lifting de pestañas', 60], ['Radiofrecuencia', 45], ['Tratamiento corporal', 60]
];
const empty = () => ({ clients: [], turnos: [], avisos: [], servicios: null, compras: [], fired: {} });
const seed = () => DEFAULT_SERVICES.map(([nombre, duracion], i) => ({ id: 's' + i + Date.now().toString(36), nombre, duracion, precio: '', color: COLORS[i % COLORS.length] }));
let S = (() => {
  try { return Object.assign(empty(), JSON.parse(localStorage.getItem(KEY))); }
  catch { return empty(); }
})();
if (!Array.isArray(S.servicios)) S.servicios = seed();
if (!Array.isArray(S.compras)) S.compras = [];
const save = () => {
  try { localStorage.setItem(KEY, JSON.stringify(S)); }
  catch { toast('No se pudo guardar los datos'); }
};
save();

/* ───────── Íconos ───────── */
const IC = {
  today: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  calplus: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4M12 13v5M9.5 15.5h5"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.8a3.5 3.5 0 010 6.4M18 14.5c2.2.7 3.5 2.6 3.5 5.5"/>',
  bell: '<path d="M6 16v-5a6 6 0 1112 0v5l1.5 2h-15zM10 21h4"/>',
  leaf: '<path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14M5 19c2-4 5-7 9-9"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="M4.5 12.5l5 5 10-11"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v6M14 11v6"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  left: '<path d="M15 5l-7 7 7 7"/>',
  right: '<path d="M9 5l7 7-7 7"/>',
  phone: '<path d="M6 3h3l1.5 4.5-2 1.5a11 11 0 006 6l1.5-2L21 14v3a2 2 0 01-2 2A16 16 0 014 5a2 2 0 012-2z"/>',
  cake: '<rect x="4" y="11" width="16" height="9" rx="1.5"/><path d="M4 15c2 1.5 4 1.5 6 0s4-1.5 6 0 3 1 4 0M12 11V8M12 6.2c-.8-1-.8-1.7 0-2.7.8 1 .8 1.7 0 2.7"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
  money: '<circle cx="12" cy="12" r="8.5"/><path d="M14.5 9.5c-.5-1-1.4-1.5-2.5-1.5-1.4 0-2.5.8-2.5 2s1 1.7 2.5 2 2.5.8 2.5 2-1.1 2-2.5 2c-1.1 0-2-.5-2.5-1.5M12 6.5V8M12 16v1.5"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  box: '<path d="M3.5 8L12 4l8.5 4v8L12 20l-8.5-4zM3.5 8L12 12l8.5-4M12 12v8"/>'
};
const icon = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;

/* ───────── Utilidades ───────── */
const $ = s => document.querySelector(s);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const toStr = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const todayStr = () => toStr(new Date());
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return toStr(d); };
const mondayOf = s => addDays(s, -((parse(s).getDay() + 6) % 7));
const fmtDate = s => parse(s).toLocaleDateString('es-AR', { weekday: 'short', day: 'numeric', month: 'short' });
const fmtFull = s => parse(s).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' });
const fmtLong = s => parse(s).toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' });
const money = n => n ? '$' + Number(n).toLocaleString('es-AR') : '';
const fmtMoney = n => '$' + Number(n || 0).toLocaleString('es-AR');
const toMin = h => { const [a, b] = h.split(':').map(Number); return a * 60 + b; };
const minToStr = m => `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`;
const dur = t => Number(t.duracion) || 60;
const endTime = t => minToStr(toMin(t.hora) + dur(t));
const byTime = (a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora);
const client = id => S.clients.find(c => c.id === id);
const cname = id => client(id)?.nombre || '(clienta eliminada)';
const svcById = id => S.servicios.find(s => s.id === id);
const colorOf = t => svcById(t.servicioId)?.color || '#b78a67';

let toastTimer;
function toast(msg, ms = 2800) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), ms);
}

function waUrl(tel, msg) {
  let d = String(tel || '').replace(/\D/g, '').replace(/^0+/, '');
  if (!d) return null;
  if (!d.startsWith('54')) d = '549' + d.replace(/^9/, '');
  return 'https://wa.me/' + d + '?text=' + encodeURIComponent(msg);
}

/* ───────── Tema ───────── */
const mqDark = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
function themePref() { try { return localStorage.getItem('cn-theme') || 'auto'; } catch { return 'auto'; } }
function applyTheme() {
  const p = themePref();
  const dark = p === 'dark' || (p === 'auto' && mqDark && mqDark.matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  const m = document.querySelector('meta[name=theme-color]');
  if (m) m.content = dark ? '#241a15' : '#8a5a3c';
}
function setTheme(p) { try { localStorage.setItem('cn-theme', p); } catch {} applyTheme(); }
if (mqDark && mqDark.addEventListener) mqDark.addEventListener('change', applyTheme);
applyTheme();

/* ───────── Estado de vista ───────── */
const TABS = [['hoy', 'Hoy', 'today'], ['agenda', 'Agenda', 'calendar'], ['clientas', 'Clientas', 'users'], ['avisos', 'Avisos', 'bell'], ['compras', 'Compras', 'box'], ['servicios', 'Servicios', 'leaf']];
let view = { tab: 'hoy', fichaId: null, q: '', cm: todayStr().slice(0, 7), ag: { mode: window.innerWidth >= 800 ? 'semana' : 'dia', date: todayStr() } };
function go(v) { view = { ...view, ...v }; render(); window.scrollTo(0, 0); }

/* ───────── Render ───────── */
let lastTab = '';
function render() {
  document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === view.tab));
  $('#fab').style.display = (view.tab === 'clientas' && view.fichaId) ? 'none' : '';
  const v = $('#view');
  if (view.tab === 'hoy') v.innerHTML = hoyHTML();
  else if (view.tab === 'agenda') v.innerHTML = agendaHTML();
  else if (view.tab === 'clientas' && view.fichaId) v.innerHTML = fichaHTML();
  else if (view.tab === 'clientas') {
    v.innerHTML = `<input id="q" type="search" placeholder="Buscar clienta…" value="${esc(view.q)}"><div id="list"></div>`;
    listHTML();
  } else if (view.tab === 'avisos') v.innerHTML = avisosHTML();
  else if (view.tab === 'compras') v.innerHTML = comprasHTML();
  else v.innerHTML = serviciosHTML();
  if (view.tab === 'hoy' && lastTab !== 'hoy') countUp();
  lastTab = view.tab;
  document.querySelector('main').style.maxWidth = (view.tab === 'agenda' || view.tab === 'hoy') ? '1180px' : '';
  const due = S.avisos.filter(a => a.estado === 'pendiente' && a.fecha <= todayStr()).length;
  const b = $('#badge');
  b.hidden = !due; b.textContent = due;
}

/* ── Hoy ── */
function countUp() {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.stat b').forEach(el => {
    const txt = el.textContent, n = parseInt(txt.replace(/\D/g, ''), 10);
    if (!n) return;
    const pre = txt.startsWith('$') ? '$' : '', t0 = performance.now(), D = 800;
    const tick = now => {
      const k = Math.min(1, (now - t0) / D), v = Math.round(n * (1 - Math.pow(1 - k, 3)));
      el.textContent = pre + v.toLocaleString('es-AR');
      if (k < 1 && el.isConnected) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

function proximoHTML() {
  const now = Date.now();
  const t = S.turnos.filter(x => x.estado === 'pendiente' && new Date(`${x.fecha}T${x.hora}`).getTime() + dur(x) * 60000 > now)
    .sort(byTime)[0];
  if (!t) return '';
  const start = new Date(`${t.fecha}T${t.hora}`).getTime();
  const m = Math.round((start - now) / 60000);
  let when;
  if (m <= 0) when = 'En curso ahora';
  else if (m < 60) when = `Empieza en ${m} min`;
  else if (m < 1440) when = `Empieza en ${Math.floor(m / 60)} h${m % 60 ? ' ' + (m % 60) + ' min' : ''}`;
  else when = t.fecha === addDays(todayStr(), 1) ? 'Mañana' : fmtDate(t.fecha);
  return `<div class="next" data-act="turno-open" data-id="${t.id}" style="--c:${colorOf(t)}">
    <div class="next-l"><p class="eyebrow">Próximo turno</p>
      <h3>${esc(cname(t.clientId))}</h3>
      <p>${esc(t.tratamiento || 'Turno')} · ${dur(t)} min</p></div>
    <div class="next-r"><b>${esc(t.hora)}</b><small>${esc(when)}</small></div>
  </div>`;
}

function chartHTML() {
  const months = [];
  const base = parse(todayStr().slice(0, 7) + '-01');
  for (let i = 5; i >= 0; i--) { const d = new Date(base.getFullYear(), base.getMonth() - i, 1); months.push(toStr(d).slice(0, 7)); }
  const trats = S.clients.flatMap(c => c.tratamientos || []);
  const rows = months.map(ym => ({
    ym,
    ing: trats.filter(t => t.fecha.startsWith(ym)).reduce((s, t) => s + (Number(t.precio) || 0), 0),
    gas: S.compras.filter(c => c.fecha.startsWith(ym)).reduce((s, c) => s + (Number(c.total) || 0), 0)
  }));
  const max = Math.max(...rows.map(r => Math.max(r.ing, r.gas)), 1);
  if (rows.every(r => !r.ing && !r.gas)) return '';
  const cur = rows[5];
  return `<h2 class="sec">Últimos 6 meses</h2>
  <div class="chart-card">
    <div class="chart-top">
      <div><small>Ganancia del mes</small><b>${fmtMoney(cur.ing - cur.gas)}</b></div>
      <div class="legend"><span><i class="l-ing"></i>Ingresos</span><span><i class="l-gas"></i>Compras</span></div>
    </div>
    <div class="chart">${rows.map(r => `
      <div class="col">
        <div class="bars">
          <div class="bar ing" style="height:${Math.max(r.ing / max * 100, r.ing ? 3 : 0)}%" title="Ingresos: ${fmtMoney(r.ing)}"></div>
          <div class="bar gas" style="height:${Math.max(r.gas / max * 100, r.gas ? 3 : 0)}%" title="Compras: ${fmtMoney(r.gas)}"></div>
        </div>
        <span>${parse(r.ym + '-01').toLocaleDateString('es-AR', { month: 'short' }).replace('.', '')}</span>
      </div>`).join('')}</div>
  </div>`;
}
function turnoCard(t, showDate) {
  const pend = t.estado === 'pendiente';
  return `
  <div class="card click turno ${t.estado}" style="--c:${colorOf(t)}" data-act="turno-open" data-id="${t.id}">
    <div class="when"><b>${esc(t.hora)}</b><small>${showDate ? fmtDate(t.fecha) : endTime(t)}</small></div>
    <div class="info">
      <b>${esc(cname(t.clientId))}</b>
      <span>${esc(t.tratamiento || 'Turno')} · ${dur(t)} min</span>
      ${t.notas ? `<em>${esc(t.notas)}</em>` : ''}
      ${!pend ? `<span class="tag">${t.estado}</span>` : ''}
    </div>
    ${pend ? `<div class="acts"><button data-act="turno-done" data-id="${t.id}" aria-label="Marcar realizado" title="Marcar realizado">${icon('check')}</button></div>` : ''}
  </div>`;
}

function hoyHTML() {
  const td = todayStr(), ym = td.slice(0, 7), h = new Date().getHours();
  const sal = h < 12 ? 'Buen día' : h < 20 ? 'Buenas tardes' : 'Buenas noches';
  const hoy = S.turnos.filter(t => t.fecha === td && t.estado === 'pendiente').sort(byTime);
  const avs = S.avisos.filter(a => a.estado === 'pendiente' && a.fecha <= td).sort((a, b) => a.fecha.localeCompare(b.fecha));
  const prox = S.turnos.filter(t => t.estado === 'pendiente' && t.fecha > td && t.fecha <= addDays(td, 7)).sort(byTime);
  const mesTurnos = S.turnos.filter(t => t.fecha.startsWith(ym) && t.estado !== 'cancelado').length;
  const ingresos = S.clients.flatMap(c => c.tratamientos || []).filter(t => t.fecha.startsWith(ym)).reduce((s, t) => s + (Number(t.precio) || 0), 0);
  const nuevas = S.clients.filter(c => (c.alta || '').startsWith(ym)).length;
  const gastos = S.compras.filter(c => c.fecha.startsWith(ym)).reduce((s, c) => s + (Number(c.total) || 0), 0);
  const cumples = [];
  for (let i = 0; i <= 7; i++) {
    const d = addDays(td, i);
    S.clients.filter(c => c.nac && c.nac.slice(5) === d.slice(5)).forEach(c => cumples.push({ c, d, i }));
  }
  return `
  <div class="hero">
    <p class="eyebrow">${fmtLong(td)}</p>
    <h2>${sal}, Camila</h2>
  </div>
  <div class="stats">
    <div class="stat"><small>Turnos del mes</small><b>${mesTurnos}</b></div>
    <div class="stat"><small>Ingresos del mes</small><b>${fmtMoney(ingresos)}</b></div>
    <div class="stat"><small>Clientas nuevas</small><b>${nuevas}</b></div>
    <div class="stat"><small>Compras del mes</small><b>${fmtMoney(gastos)}</b></div>
  </div>
  ${proximoHTML()}
  <div class="cols">
    <div>
      <h2 class="sec">Turnos de hoy</h2>
      ${hoy.length ? hoy.map(t => turnoCard(t)).join('') : '<p class="empty">No tenés turnos pendientes para hoy.</p>'}
      ${prox.length ? `<h2 class="sec">Próximos 7 días</h2>${prox.map(t => turnoCard(t, true)).join('')}` : ''}
    </div>
    <div>
      <h2 class="sec">Avisos para hoy</h2>
      ${avs.length ? avs.map(avisoCard).join('') : '<p class="empty">Sin avisos pendientes.</p>'}
      ${cumples.length ? `<h2 class="sec">Cumpleaños</h2>${cumples.map(({ c, i, d }) => `
        <div class="card click" data-act="open-ficha" data-id="${c.id}">
          <div class="avatar">${icon('cake')}</div>
          <div class="info"><b>${esc(c.nombre)}</b><span>${i === 0 ? 'Hoy' : fmtDate(d)}</span></div>
        </div>`).join('')}` : ''}
    </div>
  </div>
  ${chartHTML()}`;
}

/* ── Clientas ── */
function listHTML() {
  const q = view.q.trim().toLowerCase();
  const l = S.clients
    .filter(c => !q || (c.nombre + ' ' + (c.tel || '')).toLowerCase().includes(q))
    .sort((a, b) => a.nombre.localeCompare(b.nombre));
  let letter = '';
  $('#list').innerHTML = l.length ? l.map(c => {
    const last = (c.tratamientos || []).map(t => t.fecha).sort().pop();
    const L = (c.nombre[0] || '?').toUpperCase();
    const head = (!q && L !== letter) ? `<h3 class="letter">${esc(L)}</h3>` : '';
    letter = L;
    return `${head}<div class="card click" data-act="open-ficha" data-id="${c.id}">
      <div class="avatar">${esc((c.nombre[0] || '?').toUpperCase())}</div>
      <div class="info"><b>${esc(c.nombre)}</b><span>${last ? 'Última visita: ' + fmtDate(last) : 'Sin tratamientos aún'}</span></div>
    </div>`;
  }).join('') : `<p class="empty">${q ? 'Sin resultados' : 'Todavía no hay clientas.<br>Tocá + para agregar la primera.'}</p>`;
}

function fichaHTML() {
  const c = client(view.fichaId);
  if (!c) { view.fichaId = null; return ''; }
  const tr = [...(c.tratamientos || [])].sort((a, b) => b.fecha.localeCompare(a.fecha));
  const av = S.avisos.filter(a => a.clientId === c.id && a.estado === 'pendiente');
  const wa = waUrl(c.tel, `Hola ${c.nombre.split(' ')[0]}! Te escribo de CN Estética 🌿`);
  const total = tr.reduce((s, t) => s + (Number(t.precio) || 0), 0);
  return `
    <button class="back" data-act="back">${icon('left')} Clientas</button>
    <div class="ficha-head">
      <div class="avatar">${esc((c.nombre[0] || '?').toUpperCase())}</div>
      <h2>${esc(c.nombre)}</h2>
      ${c.tel ? `<p>${icon('phone')} ${esc(c.tel)}</p>` : ''}
      ${c.nac ? `<p>${icon('cake')} ${fmtFull(c.nac)}</p>` : ''}
      ${total ? `<p>${icon('money')} Total en tratamientos: ${fmtMoney(total)}</p>` : ''}
    </div>
    ${c.alergias ? `<div class="info-box"><b>Alergias / sensibilidades:</b>\n${esc(c.alergias)}</div>` : ''}
    ${c.notas ? `<div class="info-box"><b>Notas:</b>\n${esc(c.notas)}</div>` : ''}
    <div class="row left" style="margin-bottom:6px">
      <button class="ghost" data-act="edit-client" data-id="${c.id}">${icon('edit')} Editar</button>
      ${wa ? `<a class="ghost" href="${wa}" target="_blank" rel="noopener">${icon('chat')} WhatsApp</a>` : ''}
      <button class="ghost" data-act="new-turno" data-id="${c.id}">${icon('calplus')} Turno</button>
      <button class="danger" data-act="del-client" data-id="${c.id}">${icon('trash')}</button>
    </div>
    ${av.length ? `<h2 class="sec">Avisos pendientes</h2>${av.map(avisoCard).join('')}` : ''}
    <h2 class="sec">Historial de tratamientos</h2>
    <div class="row left" style="margin:0 0 16px"><button class="primary" data-act="new-trat" data-id="${c.id}">${icon('plus')} Cargar tratamiento</button></div>
    ${tr.length ? tr.map(t => `
      <div class="hist">
        <div class="h-top"><b>${esc(t.tratamiento)}</b><small>${fmtFull(t.fecha)}</small></div>
        ${t.detalle ? `<p>${esc(t.detalle)}</p>` : ''}
        ${t.precio ? `<small>${money(t.precio)}</small>` : ''}
        <div class="acts">
          <button data-act="edit-trat" data-id="${c.id}" data-id2="${t.id}" aria-label="Editar">${icon('edit')}</button>
          <button data-act="del-trat" data-id="${c.id}" data-id2="${t.id}" aria-label="Eliminar">${icon('trash')}</button>
        </div>
      </div>`).join('') : '<p class="empty">Todavía no hay tratamientos cargados.</p>'}
  `;
}

/* ── Avisos ── */
function avisoCard(a) {
  const c = client(a.clientId);
  const vencido = a.estado === 'pendiente' && a.fecha <= todayStr();
  const wa = c && waUrl(c.tel, `Hola ${c.nombre.split(' ')[0]}! Te escribo de CN Estética 🌿 ¿Querés que agendemos tu próximo turno?`);
  return `
  <div class="card ${vencido ? 'vencido' : ''} ${a.estado === 'hecho' ? 'hecho' : ''}">
    <div class="info">
      <b>${esc(cname(a.clientId))}</b>
      <span>Avisar el ${fmtFull(a.fecha)}${a.semanas ? ` · a las ${a.semanas} sem` : ''}</span>
      ${a.nota ? `<em>${esc(a.nota)}</em>` : ''}
      ${vencido ? '<span class="tag">Para avisar hoy</span>' : ''}
    </div>
    <div class="acts">
      ${wa ? `<a href="${wa}" target="_blank" rel="noopener" aria-label="WhatsApp" title="WhatsApp">${icon('chat')}</a>` : ''}
      <button data-act="aviso-turno" data-id="${a.id}" aria-label="Agendar turno" title="Agendar turno">${icon('calplus')}</button>
      <button data-act="aviso-done" data-id="${a.id}" aria-label="Hecho" title="Hecho">${icon('check')}</button>
      <button data-act="aviso-del" data-id="${a.id}" aria-label="Eliminar" title="Eliminar">${icon('trash')}</button>
    </div>
  </div>`;
}

function avisosHTML() {
  const pend = S.avisos.filter(a => a.estado === 'pendiente').sort((a, b) => a.fecha.localeCompare(b.fecha));
  const hechos = S.avisos.filter(a => a.estado === 'hecho').sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 10);
  return `<h2 class="sec">Avisos de nuevo turno</h2>
    ${pend.length ? `<div class="grid">${pend.map(avisoCard).join('')}</div>` : '<p class="empty">No hay avisos pendientes.<br>Se crean al cargar un tratamiento.</p>'}
    ${hechos.length ? `<h2 class="sec">Realizados</h2><div class="grid">${hechos.map(avisoCard).join('')}</div>` : ''}`;
}

/* ── Compras de productos ── */
function comprasHTML() {
  const ym = view.cm;
  const mes = S.compras.filter(c => c.fecha.startsWith(ym)).sort((a, b) => b.fecha.localeCompare(a.fecha));
  const total = mes.reduce((s, c) => s + (Number(c.total) || 0), 0);
  const label = parse(ym + '-01').toLocaleDateString('es-AR', { month: 'long', year: 'numeric' });
  const map = {};
  S.compras.forEach(c => { const k = c.producto.trim().toLowerCase(); (map[k] = map[k] || []).push(c); });
  const prods = Object.values(map).map(l => l.sort((a, b) => b.fecha.localeCompare(a.fecha)))
    .sort((a, b) => a[0].producto.localeCompare(b[0].producto));
  const card = c => `
    <div class="card click" data-act="edit-compra" data-id="${c.id}">
      <div class="avatar">${icon('box')}</div>
      <div class="info"><b>${esc(c.producto)}</b>
        <span>${Number(c.cantidad)} × ${fmtMoney(c.unit)} · ${fmtDate(c.fecha)}${c.proveedor ? ' · ' + esc(c.proveedor) : ''}</span>
        ${c.notas ? `<em>${esc(c.notas)}</em>` : ''}
      </div>
      <b style="font-family:var(--serif);font-size:21px;font-weight:500;color:var(--bronze)">${fmtMoney(c.total)}</b>
      <div class="acts"><button data-act="del-compra" data-id="${c.id}" aria-label="Eliminar">${icon('trash')}</button></div>
    </div>`;
  const precio = l => {
    const a = l[0], b = l[1];
    let v = '';
    if (b && Number(b.unit) > 0) {
      const p = (a.unit - b.unit) / b.unit * 100;
      if (Math.abs(p) >= 1) v = `<span class="tag">${p > 0 ? 'Subió' : 'Bajó'} ${Math.abs(Math.round(p))}% vs compra anterior</span>`;
    }
    return `<div class="card"><div class="avatar">${icon('money')}</div><div class="info"><b>${esc(a.producto)}</b>
      <span>Último precio: ${fmtMoney(a.unit)} por unidad · ${fmtDate(a.fecha)}</span>${v}</div></div>`;
  };
  return `<div class="ag-bar"><div class="ag-nav">
      <button class="sq" data-act="cm-prev" aria-label="Mes anterior">${icon('left')}</button>
      <button class="ghost sm" data-act="cm-now">Este mes</button>
      <button class="sq" data-act="cm-next" aria-label="Mes siguiente">${icon('right')}</button></div>
      <h2 class="ag-title">${label}</h2></div>
    <div class="stats">
      <div class="stat"><small>Gastado en el mes</small><b>${fmtMoney(total)}</b></div>
      <div class="stat"><small>Compras registradas</small><b>${mes.length}</b></div>
    </div>
    <h2 class="sec">Compras del mes</h2>
    ${mes.length ? `<div class="grid">${mes.map(card).join('')}</div>` : '<p class="empty">No hay compras este mes.<br>Tocá + para registrar una.</p>'}
    ${prods.length ? `<h2 class="sec">Precios por producto</h2><div class="grid">${prods.map(precio).join('')}</div>` : ''}`;
}

/* ── Servicios ── */
function serviciosHTML() {
  const l = [...S.servicios].sort((a, b) => a.nombre.localeCompare(b.nombre));
  return `<h2 class="sec">Catálogo de servicios</h2>
    <p class="note">Al agendar un turno, la duración y el precio se completan solos. La agenda usa la duración para armar los bloques y avisarte si se superponen.</p>
    ${l.length ? `<div class="grid">${l.map(s => `
      <div class="card click svc" style="--c:${s.color}" data-act="edit-svc" data-id="${s.id}">
        <span class="dot"></span>
        <div class="info"><b>${esc(s.nombre)}</b>
          <div class="svc-meta"><span>${icon('clock')} ${Number(s.duracion) || 60} min</span><span>${icon('money')} ${s.precio ? fmtMoney(s.precio) : 'Sin precio'}</span></div>
        </div>
        <div class="acts"><button data-act="del-svc" data-id="${s.id}" aria-label="Eliminar">${icon('trash')}</button></div>
      </div>`).join('')}</div>` : '<p class="empty">No hay servicios. Tocá + para agregar.</p>'}`;
}

/* ── Agenda ── */
function turnoListCard(t) { return turnoCard(t, true); }

function agendaHTML() {
  const { mode, date } = view.ag;
  const modes = [['dia', 'Día'], ['semana', 'Semana'], ['mes', 'Mes'], ['lista', 'Lista']];
  let title = '';
  if (mode === 'dia') title = fmtLong(date);
  else if (mode === 'semana') {
    const a = parse(mondayOf(date)), b = parse(addDays(mondayOf(date), 6));
    const f = (d, y) => d.toLocaleDateString('es-AR', { day: 'numeric', month: 'short', ...(y ? { year: 'numeric' } : {}) });
    title = `${f(a)} – ${f(b, true)}`;
  } else if (mode === 'mes') title = parse(date).toLocaleDateString('es-AR', { month: 'long', year: 'numeric' });
  else title = 'Turnos';
  const nav = mode !== 'lista' ? `<div class="ag-nav">
      <button class="sq" data-act="ag-prev" aria-label="Anterior">${icon('left')}</button>
      <button class="ghost sm" data-act="ag-today">Hoy</button>
      <button class="sq" data-act="ag-next" aria-label="Siguiente">${icon('right')}</button></div>` : '';
  const bar = `<div class="ag-bar">${nav}<h2 class="ag-title">${title}</h2>
    <div class="seg">${modes.map(([m, l]) => `<button data-act="ag-mode" data-id="${m}" class="${m === mode ? 'on' : ''}">${l}</button>`).join('')}</div></div>`;
  let body = '';
  if (mode === 'dia') body = timeGrid([date]);
  else if (mode === 'semana') { const m = mondayOf(date); body = timeGrid([0, 1, 2, 3, 4, 5, 6].map(i => addDays(m, i))); }
  else if (mode === 'mes') body = monthGrid(date);
  else body = listaHTML();
  return bar + body;
}

function listaHTML() {
  const now = todayStr();
  const prox = S.turnos.filter(t => t.estado === 'pendiente' && t.fecha >= now).sort(byTime);
  const ant = S.turnos.filter(t => !(t.estado === 'pendiente' && t.fecha >= now)).sort((a, b) => byTime(b, a)).slice(0, 15);
  let html = '<h2 class="sec">Próximos turnos</h2>';
  html += prox.length ? `<div class="grid">${prox.map(turnoListCard).join('')}</div>` : '<p class="empty">No hay turnos agendados.<br>Tocá + para agregar uno.</p>';
  if (ant.length) html += `<h2 class="sec">Anteriores</h2><div class="grid">${ant.map(turnoListCard).join('')}</div>`;
  return html;
}

function layout(evs) {
  evs.sort((a, b) => a.s - b.s || b.e - a.e);
  const out = []; let cluster = [], cEnd = 0;
  const flush = () => {
    const lanes = [];
    cluster.forEach(ev => {
      let i = lanes.findIndex(end => end <= ev.s);
      if (i < 0) { i = lanes.length; lanes.push(0); }
      lanes[i] = ev.e; ev.lane = i;
    });
    cluster.forEach(ev => { ev.lanes = lanes.length; });
    out.push(...cluster); cluster = [];
  };
  evs.forEach(ev => {
    if (cluster.length && ev.s >= cEnd) flush();
    cluster.push(ev);
    cEnd = cluster.length === 1 ? ev.e : Math.max(cEnd, ev.e);
  });
  if (cluster.length) flush();
  return out;
}

function timeGrid(dates) {
  const td = todayStr();
  const evs = S.turnos.filter(t => dates.includes(t.fecha) && t.estado !== 'cancelado');
  let minH = 8, maxH = 21;
  evs.forEach(t => {
    const s = toMin(t.hora);
    minH = Math.min(minH, Math.floor(s / 60));
    maxH = Math.max(maxH, Math.min(24, Math.ceil((s + dur(t)) / 60)));
  });
  const hours = [];
  for (let h = minH; h <= maxH; h++) hours.push(`<span style="top:${(h - minH) * 60}px">${h < maxH ? pad(h) + ':00' : ''}</span>`);
  const nowMin = new Date().getHours() * 60 + new Date().getMinutes();
  const cols = dates.map(d => {
    const day = layout(evs.filter(t => t.fecha === d).map(t => ({ t, s: toMin(t.hora), e: toMin(t.hora) + dur(t) })));
    const html = day.map(({ t, s, e, lane, lanes }) => `
      <div class="ev ${t.estado}" data-act="turno-open" data-id="${t.id}" style="--c:${colorOf(t)};top:${s - minH * 60}px;height:${Math.max(e - s, 30) - 2}px;left:calc(${lane / lanes * 100}% + 2px);width:calc(${100 / lanes}% - 4px)">
        <b>${esc(cname(t.clientId))}</b><span>${esc(t.hora)}–${endTime(t)} · ${esc(t.tratamiento || 'Turno')}</span>
      </div>`).join('');
    const now = d === td && nowMin >= minH * 60 && nowMin <= maxH * 60 ? `<div class="now" style="top:${nowMin - minH * 60}px"></div>` : '';
    return `<div class="tg-col" data-act="slot" data-date="${d}" data-min="${minH * 60}">${html}${now}</div>`;
  }).join('');
  const heads = dates.map(d => {
    const dt = parse(d);
    return `<div class="tg-dh ${d === td ? 'today' : ''}" data-act="goday" data-date="${d}"><small>${dt.toLocaleDateString('es-AR', { weekday: 'short' }).replace('.', '')}</small><b>${dt.getDate()}</b></div>`;
  }).join('');
  return `<div class="tg" style="--n:${dates.length}">
    <div class="tg-head"><div></div>${heads}</div>
    <div class="tg-body" style="height:${(maxH - minH) * 60}px"><div class="tg-hours">${hours.join('')}</div>${cols}</div>
  </div>
  <p class="note">Tocá un horario vacío para agendar un turno, o un turno para ver el detalle.</p>`;
}

function monthGrid(date) {
  const td = todayStr();
  const first = date.slice(0, 7) + '-01';
  const start = mondayOf(first);
  const last = toStr(new Date(parse(first).getFullYear(), parse(first).getMonth() + 1, 0));
  const end = addDays(mondayOf(last), 6);
  const ym = first.slice(0, 7);
  let cells = '';
  for (let d = start; d <= end; d = addDays(d, 1)) {
    const ts = S.turnos.filter(t => t.fecha === d && t.estado !== 'cancelado').sort(byTime);
    cells += `<div class="mc ${d.slice(0, 7) !== ym ? 'out' : ''} ${d === td ? 'today' : ''}" data-act="goday" data-date="${d}">
      <span class="mn">${parse(d).getDate()}</span>
      ${ts.slice(0, 3).map(t => `<span class="chip" style="--c:${colorOf(t)}"><i></i><em>${esc(t.hora)} ${esc(cname(t.clientId).split(' ')[0])}</em></span>`).join('')}
      ${ts.length > 3 ? `<div class="more">+${ts.length - 3} más</div>` : ''}
    </div>`;
  }
  const dn = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  return `<div class="mg"><div class="mg-h">${dn.map(x => `<div>${x}</div>`).join('')}</div><div class="mg-b">${cells}</div></div>`;
}

/* ───────── Formularios ───────── */
const dlg = $('#dlg');
function showDlg() { if (!dlg.open) dlg.showModal(); }
function openForm(title, body, onSubmit, submitLabel = 'Guardar') {
  dlg.innerHTML = `<form id="f"><h3>${title}</h3>${body}
    <div class="row"><button type="button" class="ghost" data-close>Cancelar</button><button class="primary">${submitLabel}</button></div></form>`;
  showDlg();
  $('#f').onsubmit = e => { e.preventDefault(); if (onSubmit(new FormData(e.target)) !== false) dlg.close(); };
}
dlg.addEventListener('click', e => { if (e.target.closest('[data-close]')) dlg.close(); });

const clientOptions = sel => S.clients.slice().sort((a, b) => a.nombre.localeCompare(b.nombre))
  .map(c => `<option value="${c.id}" ${c.id === sel ? 'selected' : ''}>${esc(c.nombre)}</option>`).join('');
const svcOptions = sel => `<option value="">Otro / personalizado</option>` + S.servicios.slice().sort((a, b) => a.nombre.localeCompare(b.nombre))
  .map(s => `<option value="${s.id}" ${s.id === sel ? 'selected' : ''}>${esc(s.nombre)}</option>`).join('');

function clientForm(c = {}) {
  openForm(c.id ? 'Editar clienta' : 'Nueva clienta', `
    <label>Nombre y apellido<input name="nombre" required value="${esc(c.nombre)}"></label>
    <label>Teléfono / WhatsApp<input name="tel" type="tel" placeholder="Ej: 2984123456 (sin 0 ni 15)" value="${esc(c.tel)}"></label>
    <label>Fecha de nacimiento<input name="nac" type="date" value="${esc(c.nac)}"></label>
    <label>Alergias / sensibilidades<textarea name="alergias">${esc(c.alergias)}</textarea></label>
    <label>Notas<textarea name="notas">${esc(c.notas)}</textarea></label>`,
  f => {
    const d = { nombre: f.get('nombre').trim(), tel: f.get('tel').trim(), nac: f.get('nac'), alergias: f.get('alergias').trim(), notas: f.get('notas').trim() };
    if (c.id) Object.assign(client(c.id), d);
    else { const n = { id: uid(), tratamientos: [], alta: todayStr(), ...d }; S.clients.push(n); view.fichaId = n.id; view.tab = 'clientas'; }
    save(); render();
  });
}

function tratForm(cid, t = {}, opts = {}) {
  openForm(opts.turnoId ? 'Registrar tratamiento realizado' : t.id ? 'Editar tratamiento' : 'Cargar tratamiento', `
    <label>Fecha<input name="fecha" type="date" required value="${t.fecha || todayStr()}"></label>
    <label>Tratamiento<input name="tratamiento" list="trats" required value="${esc(t.tratamiento)}" placeholder="Ej: Limpieza facial profunda"></label>
    <datalist id="trats">${S.servicios.map(x => `<option value="${esc(x.nombre)}">`).join('')}</datalist>
    <label>Detalle (productos, equipos, observaciones)<textarea name="detalle">${esc(t.detalle)}</textarea></label>
    <label>Precio (opcional)<input name="precio" type="number" min="0" step="any" inputmode="decimal" value="${esc(t.precio)}"></label>
    <label>Avisarme para nuevo turno
      <select name="semanas">
        <option value="">Sin aviso</option>
        <option value="1">En 1 semana</option>
        <option value="2">En 2 semanas</option>
        <option value="3">En 3 semanas</option>
        <option value="4">En 4 semanas</option>
      </select>
    </label>
    <p class="note">El aviso te llega con notificación a las 9:00 del día correspondiente.</p>`,
  f => {
    const d = { fecha: f.get('fecha'), tratamiento: f.get('tratamiento').trim(), detalle: f.get('detalle').trim(), precio: f.get('precio') };
    const c = client(cid);
    if (t.id) Object.assign(c.tratamientos.find(x => x.id === t.id), d);
    else c.tratamientos.push({ id: uid(), ...d });
    if (opts.turnoId) { const tu = S.turnos.find(x => x.id === opts.turnoId); if (tu) tu.estado = 'realizado'; }
    const w = Number(f.get('semanas'));
    if (w) {
      S.avisos.push({ id: uid(), clientId: cid, fecha: addDays(d.fecha, w * 7), semanas: w, nota: d.tratamiento, estado: 'pendiente' });
      toast(`Aviso creado para el ${fmtFull(addDays(d.fecha, w * 7))}`);
    }
    save(); render();
  }, opts.turnoId ? 'Guardar en historial' : 'Guardar');
}

function turnoForm(t = {}, opts = {}) {
  if (!S.clients.length) { toast('Primero cargá una clienta'); return; }
  const cid = t.clientId || opts.clientId || '';
  openForm(t.id ? 'Editar turno' : 'Nuevo turno', `
    <label>Clienta<select name="clientId" required>${clientOptions(cid)}</select></label>
    <label>Servicio<select name="servicioId">${svcOptions(t.servicioId || opts.servicioId)}</select></label>
    <label>Detalle del tratamiento<input name="tratamiento" value="${esc(t.tratamiento || opts.tratamiento)}"></label>
    <div class="two">
      <label>Fecha<input name="fecha" type="date" required value="${t.fecha || opts.fecha || todayStr()}"></label>
      <label>Hora<input name="hora" type="time" required value="${t.hora || opts.hora || '10:00'}"></label>
    </div>
    <div class="two">
      <label>Duración (min)<input name="duracion" type="number" min="5" step="5" required value="${t.duracion || 60}"></label>
      <label>Precio<input name="precio" type="number" min="0" step="any" inputmode="decimal" value="${esc(t.precio)}"></label>
    </div>
    <label>Notas<textarea name="notas">${esc(t.notas)}</textarea></label>
    <label>Recordatorio
      <select name="rem">
        ${[[-1, 'Sin recordatorio'], [0, 'A la hora del turno'], [30, '30 minutos antes'], [60, '1 hora antes'], [120, '2 horas antes'], [1440, '1 día antes']]
          .map(([v, l]) => `<option value="${v}" ${Number(t.rem ?? 60) === v ? 'selected' : ''}>${l}</option>`).join('')}
      </select>
    </label>`,
  f => {
    const d = {
      clientId: f.get('clientId'), servicioId: f.get('servicioId'), tratamiento: f.get('tratamiento').trim(),
      fecha: f.get('fecha'), hora: f.get('hora'), duracion: Number(f.get('duracion')) || 60,
      precio: f.get('precio'), notas: f.get('notas').trim(), rem: Number(f.get('rem'))
    };
    const s = toMin(d.hora), e = s + d.duracion;
    const clash = S.turnos.find(x => x.id !== t.id && x.estado === 'pendiente' && x.fecha === d.fecha && toMin(x.hora) < e && s < toMin(x.hora) + dur(x));
    if (clash && !confirm(`Se superpone con el turno de ${cname(clash.clientId)} (${clash.hora}–${endTime(clash)}). ¿Guardar igual?`)) return false;
    if (t.id) { Object.assign(S.turnos.find(x => x.id === t.id), d); delete S.fired['t' + t.id]; }
    else S.turnos.push({ id: uid(), estado: 'pendiente', ...d });
    if (opts.avisoId) { const a = S.avisos.find(x => x.id === opts.avisoId); if (a) a.estado = 'hecho'; }
    view.ag.date = d.fecha;
    save(); render(); check();
    toast('Turno guardado');
  });
}

function servicioForm(s = {}) {
  const color = s.color || COLORS[S.servicios.length % COLORS.length];
  openForm(s.id ? 'Editar servicio' : 'Nuevo servicio', `
    <label>Nombre<input name="nombre" required value="${esc(s.nombre)}"></label>
    <div class="two">
      <label>Duración (min)<input name="duracion" type="number" min="5" step="5" required value="${s.duracion || 60}"></label>
      <label>Precio<input name="precio" type="number" min="0" step="any" inputmode="decimal" value="${esc(s.precio)}"></label>
    </div>
    <label>Color en la agenda
      <div class="sw-row">${COLORS.map(c => `<label class="sw" style="--c:${c}"><input type="radio" name="color" value="${c}" ${c === color ? 'checked' : ''}><span></span></label>`).join('')}</div>
    </label>`,
  f => {
    const d = { nombre: f.get('nombre').trim(), duracion: Number(f.get('duracion')) || 60, precio: f.get('precio'), color: f.get('color') };
    if (s.id) Object.assign(svcById(s.id), d);
    else S.servicios.push({ id: uid(), ...d });
    save(); render();
  });
}

function compraForm(c = {}) {
  const prods = [...new Set(S.compras.map(x => x.producto))];
  const provs = [...new Set(S.compras.map(x => x.proveedor).filter(Boolean))];
  openForm(c.id ? 'Editar compra' : 'Nueva compra', `
    <label>Fecha<input name="fecha" type="date" required value="${c.fecha || todayStr()}"></label>
    <label>Producto<input name="producto" list="prods" required value="${esc(c.producto)}" placeholder="Ej: Crema hidratante 250 ml"></label>
    <datalist id="prods">${prods.map(x => `<option value="${esc(x)}">`).join('')}</datalist>
    <div class="two">
      <label>Cantidad<input name="cantidad" type="number" min="0" step="any" required value="${c.cantidad || 1}"></label>
      <label>Precio por unidad<input name="unit" type="number" min="0" step="any" inputmode="decimal" required value="${esc(c.unit)}"></label>
    </div>
    <p class="note" id="ctot">Total: ${fmtMoney(c.total)}</p>
    <label>Proveedor (opcional)<input name="proveedor" list="provs" value="${esc(c.proveedor)}"></label>
    <datalist id="provs">${provs.map(x => `<option value="${esc(x)}">`).join('')}</datalist>
    <label>Notas<textarea name="notas">${esc(c.notas)}</textarea></label>`,
  f => {
    const cantidad = Number(f.get('cantidad')) || 0, unit = Number(f.get('unit')) || 0;
    const d = { fecha: f.get('fecha'), producto: f.get('producto').trim(), cantidad, unit, total: Math.round(cantidad * unit * 100) / 100, proveedor: f.get('proveedor').trim(), notas: f.get('notas').trim() };
    if (c.id) Object.assign(S.compras.find(x => x.id === c.id), d);
    else S.compras.push({ id: uid(), ...d });
    view.cm = d.fecha.slice(0, 7);
    save(); render();
  });
}

function avisoForm() {
  if (!S.clients.length) { toast('Primero cargá una clienta'); return; }
  openForm('Nuevo aviso', `
    <label>Clienta<select name="clientId" required>${clientOptions('')}</select></label>
    <label>Avisar el día<input name="fecha" type="date" required value="${addDays(todayStr(), 7)}"></label>
    <label>Nota<input name="nota" placeholder="Ej: Retoque de cejas"></label>`,
  f => {
    S.avisos.push({ id: uid(), clientId: f.get('clientId'), fecha: f.get('fecha'), semanas: 0, nota: f.get('nota').trim(), estado: 'pendiente' });
    save(); render();
  });
}

function turnoDetail(id) {
  const t = S.turnos.find(x => x.id === id);
  if (!t) return;
  const c = client(t.clientId);
  const pend = t.estado === 'pendiente';
  const wa = c && waUrl(c.tel, `Hola ${c.nombre.split(' ')[0]}! Te confirmo tu turno de ${t.tratamiento || 'estética'} el ${fmtLong(t.fecha)} a las ${t.hora} en CN Estética 🌿`);
  dlg.innerHTML = `<h3>${esc(cname(t.clientId))}</h3>
    <div class="det-line">${icon('calendar')} <span style="text-transform:capitalize">${fmtLong(t.fecha)}</span></div>
    <div class="det-line">${icon('clock')} ${t.hora} – ${endTime(t)} (${dur(t)} min)</div>
    <div class="det-line">${icon('leaf')} ${esc(t.tratamiento || 'Turno')}</div>
    ${t.precio ? `<div class="det-line">${icon('money')} ${fmtMoney(t.precio)}</div>` : ''}
    ${t.notas ? `<div class="info-box" style="margin-top:10px">${esc(t.notas)}</div>` : ''}
    ${!pend ? `<p class="tag" style="margin:8px 0">${t.estado}</p>` : ''}
    <div class="row left" style="margin-top:16px">
      ${pend ? `<button class="primary" data-x data-act="turno-done" data-id="${t.id}">${icon('check')} Realizado</button>` : ''}
      <button class="ghost" data-x data-act="turno-edit" data-id="${t.id}">${icon('edit')} Editar</button>
      ${wa ? `<a class="ghost" href="${wa}" target="_blank" rel="noopener">${icon('chat')} WhatsApp</a>` : ''}
      <button class="ghost" data-act="turno-ics" data-id="${t.id}">${icon('calplus')} Calendario</button>
    </div>
    <div class="row left">
      ${pend ? `<button class="danger sm" data-x data-act="turno-cancel" data-id="${t.id}">Cancelar turno</button>` : ''}
      <button class="danger sm" data-x data-act="turno-del" data-id="${t.id}">${icon('trash')} Eliminar</button>
      <button class="ghost sm" data-close style="margin-left:auto">Cerrar</button>
    </div>`;
  showDlg();
}

function settingsForm() {
  const perm = 'Notification' in window ? Notification.permission : 'unsupported';
  const txt = { granted: 'Activadas', denied: 'Bloqueadas (activalas desde los ajustes del navegador)', default: 'Todavía no activadas', unsupported: 'Este navegador no las soporta' }[perm];
  const th = themePref();
  dlg.innerHTML = `<h3>Ajustes</h3>
    <p><b>Apariencia</b></p>
    <div class="seg" style="margin:4px 0 16px">${[['light', 'Claro'], ['dark', 'Oscuro'], ['auto', 'Automático']].map(([k, l]) => `<button data-act="theme" data-id="${k}" class="${th === k ? 'on' : ''}">${l}</button>`).join('')}</div>
    <p><b>Notificaciones:</b> ${txt}</p>
    <div class="row left">
      <button class="primary" data-act="notif-on">Activar</button>
      <button class="ghost" data-act="notif-test">Probar</button>
    </div>
    <p class="note">Las notificaciones salen mientras la app está abierta o en segundo plano. Para recordatorios 100% seguros, usá el botón Calendario de cada turno para agregarlo al calendario del celular.</p>
    <h3 style="margin-top:18px">Copia de seguridad</h3>
    <p class="note">Los datos se guardan solo en este dispositivo. Exportá una copia de vez en cuando.</p>
    <div class="row left">
      <button class="ghost" data-act="export">Exportar</button>
      <button class="ghost" data-act="import">Importar</button>
    </div>
    <input type="file" id="file" accept="application/json" hidden>
    <div class="row"><button class="primary" data-close>Cerrar</button></div>`;
  showDlg();
}

/* ───────── Notificaciones ───────── */
async function notify(title, body, tag) {
  toast(`${title} — ${body}`, 7000);
  if ('Notification' in window && Notification.permission === 'granted') {
    try {
      const r = await navigator.serviceWorker?.getRegistration();
      if (r) { r.showNotification(title, { body, tag, icon: 'icon-192.png', badge: 'icon-192.png', vibrate: [200, 100, 200] }); return; }
    } catch {}
    try { new Notification(title, { body, tag, icon: 'icon-192.png' }); } catch {}
  }
}

function check() {
  const now = Date.now();
  let changed = false;
  S.turnos.forEach(t => {
    if (t.estado !== 'pendiente' || t.rem < 0 || S.fired['t' + t.id]) return;
    const start = new Date(`${t.fecha}T${t.hora}`).getTime();
    if (now >= start - t.rem * 60000 && now < start + 3600000) {
      S.fired['t' + t.id] = 1; changed = true;
      notify(`Turno: ${cname(t.clientId)}`, `${t.tratamiento || 'Turno'} · ${fmtDate(t.fecha)} ${t.hora}`, 't' + t.id);
    }
  });
  S.avisos.forEach(a => {
    if (a.estado !== 'pendiente' || S.fired['a' + a.id]) return;
    if (now >= new Date(`${a.fecha}T09:00`).getTime()) {
      S.fired['a' + a.id] = 1; changed = true;
      notify(`Avisar a ${cname(a.clientId)}`, `Ofrecer nuevo turno${a.nota ? ' · ' + a.nota : ''}`, 'a' + a.id);
    }
  });
  if (changed) { save(); render(); }
}

/* ───────── Calendario (.ics) ───────── */
function downloadIcs(t) {
  const st = t.fecha.replace(/-/g, '') + 'T' + t.hora.replace(':', '') + '00';
  const e = new Date(new Date(`${t.fecha}T${t.hora}`).getTime() + dur(t) * 60000);
  const en = `${e.getFullYear()}${pad(e.getMonth() + 1)}${pad(e.getDate())}T${pad(e.getHours())}${pad(e.getMinutes())}00`;
  const clean = s => String(s || '').replace(/[,;\n]/g, ' ');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//CN Estetica//ES', 'BEGIN:VEVENT',
    `UID:${t.id}@cn-estetica`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
    `DTSTART:${st}`, `DTEND:${en}`,
    `SUMMARY:${clean(cname(t.clientId))} - ${clean(t.tratamiento || 'Turno')}`,
    `DESCRIPTION:${clean(t.notas)}`];
  if (t.rem >= 0) lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Turno', `TRIGGER:-PT${t.rem}M`, 'END:VALARM');
  lines.push('END:VEVENT', 'END:VCALENDAR');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar' }));
  a.download = `turno-${t.fecha}.ics`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

/* ───────── Eventos ───────── */
document.addEventListener('input', e => {
  if (e.target.id === 'q') { view.q = e.target.value; listHTML(); return; }
  const fm = e.target.closest('#f');
  if (fm && fm.elements.unit && fm.elements.cantidad) {
    if (e.target.name === 'producto') {
      const last = S.compras.filter(x => x.producto.toLowerCase() === e.target.value.trim().toLowerCase()).sort((a, b) => b.fecha.localeCompare(a.fecha))[0];
      if (last && !fm.elements.unit.value) fm.elements.unit.value = last.unit;
    }
    const t = $('#ctot');
    if (t) t.textContent = 'Total: ' + fmtMoney((Number(fm.elements.cantidad.value) || 0) * (Number(fm.elements.unit.value) || 0));
  }
  if (e.target.name === 'tratamiento' && e.target.form?.elements.precio && e.target.closest('#f') && e.target.getAttribute('list') === 'trats') {
    const s = S.servicios.find(x => x.nombre.toLowerCase() === e.target.value.trim().toLowerCase());
    const p = e.target.form.elements.precio;
    if (s && s.precio && !p.value) p.value = s.precio;
  }
});

document.addEventListener('change', e => {
  if (e.target.name === 'servicioId' && e.target.closest('#f')) {
    const s = svcById(e.target.value), f = e.target.form.elements;
    if (s) { f.duracion.value = s.duracion || 60; f.precio.value = s.precio || ''; f.tratamiento.value = s.nombre; }
    return;
  }
  if (e.target.id !== 'file') return;
  const file = e.target.files[0];
  if (!file) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result);
      if (!Array.isArray(d.clients)) throw 0;
      if (!confirm('Esto reemplaza los datos actuales de este dispositivo. ¿Continuar?')) return;
      S = Object.assign(empty(), d);
      if (!Array.isArray(S.servicios)) S.servicios = seed();
      if (!Array.isArray(S.compras)) S.compras = [];
      save(); render(); dlg.close(); toast('Datos importados');
    } catch { toast('Archivo no válido'); }
  };
  r.readAsText(file);
});

function shiftAgenda(k) {
  const { mode, date } = view.ag;
  if (mode === 'dia') view.ag.date = addDays(date, k);
  else if (mode === 'semana') view.ag.date = addDays(date, 7 * k);
  else if (mode === 'mes') { const d = parse(date.slice(0, 7) + '-01'); d.setMonth(d.getMonth() + k); view.ag.date = toStr(d); }
  render();
}

document.addEventListener('click', async e => {
  const tab = e.target.closest('.tabs [data-tab]');
  if (tab) return go({ tab: tab.dataset.tab, fichaId: null });
  if (e.target.closest('#btnSettings')) return settingsForm();
  if (e.target.closest('#fab')) {
    if (view.tab === 'clientas') return clientForm();
    if (view.tab === 'avisos') return avisoForm();
    if (view.tab === 'servicios') return servicioForm();
    if (view.tab === 'compras') return compraForm();
    return turnoForm({}, { fecha: view.tab === 'agenda' ? view.ag.date : todayStr() });
  }
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const { act, id, id2, date, min } = b.dataset;
  if (b.hasAttribute('data-x')) dlg.close();
  const c = client(id);
  switch (act) {
    case 'open-ficha': return go({ tab: 'clientas', fichaId: id });
    case 'back': return go({ fichaId: null });
    case 'edit-client': return clientForm(c);
    case 'del-client':
      if (confirm(`¿Eliminar a ${c.nombre} y todo su historial?`)) {
        S.clients = S.clients.filter(x => x.id !== id);
        S.turnos = S.turnos.filter(x => x.clientId !== id);
        S.avisos = S.avisos.filter(x => x.clientId !== id);
        save(); go({ fichaId: null });
      }
      return;
    case 'new-trat': return tratForm(id);
    case 'edit-trat': return tratForm(id, c.tratamientos.find(t => t.id === id2));
    case 'del-trat':
      if (confirm('¿Eliminar este tratamiento del historial?')) { c.tratamientos = c.tratamientos.filter(t => t.id !== id2); save(); render(); }
      return;
    case 'new-turno': return turnoForm({}, { clientId: id, fecha: view.tab === 'agenda' ? view.ag.date : todayStr() });
    case 'turno-open': return turnoDetail(id);
    case 'turno-edit': return turnoForm(S.turnos.find(t => t.id === id));
    case 'turno-done': {
      const t = S.turnos.find(x => x.id === id);
      if (!client(t.clientId)) { t.estado = 'realizado'; save(); render(); return; }
      return tratForm(t.clientId, { fecha: t.fecha, tratamiento: t.tratamiento, precio: t.precio, detalle: t.notas }, { turnoId: t.id });
    }
    case 'turno-cancel': S.turnos.find(t => t.id === id).estado = 'cancelado'; save(); render(); return;
    case 'turno-ics': return downloadIcs(S.turnos.find(t => t.id === id));
    case 'turno-del':
      if (confirm('¿Eliminar este turno?')) { S.turnos = S.turnos.filter(t => t.id !== id); save(); render(); }
      return;
    case 'slot': {
      const r = b.getBoundingClientRect();
      const m = Number(min) + Math.floor((e.clientY - r.top) / 30) * 30;
      return turnoForm({}, { fecha: date, hora: minToStr(m) });
    }
    case 'goday': view.ag = { mode: 'dia', date }; return render();
    case 'ag-prev': return shiftAgenda(-1);
    case 'ag-next': return shiftAgenda(1);
    case 'ag-today': view.ag.date = todayStr(); return render();
    case 'ag-mode': view.ag.mode = id; return render();
    case 'aviso-done': S.avisos.find(a => a.id === id).estado = 'hecho'; save(); render(); return;
    case 'aviso-del': S.avisos = S.avisos.filter(a => a.id !== id); save(); render(); return;
    case 'aviso-turno': {
      const a = S.avisos.find(x => x.id === id);
      return turnoForm({}, { clientId: a.clientId, fecha: a.fecha < todayStr() ? todayStr() : a.fecha, avisoId: a.id, tratamiento: a.nota });
    }
    case 'edit-compra': return compraForm(S.compras.find(x => x.id === id));
    case 'del-compra':
      if (confirm('¿Eliminar esta compra?')) { S.compras = S.compras.filter(x => x.id !== id); save(); render(); }
      return;
    case 'cm-prev': case 'cm-next': {
      const d = parse(view.cm + '-01'); d.setMonth(d.getMonth() + (act === 'cm-next' ? 1 : -1));
      view.cm = toStr(d).slice(0, 7); return render();
    }
    case 'cm-now': view.cm = todayStr().slice(0, 7); return render();
    case 'edit-svc': return servicioForm(svcById(id));
    case 'del-svc':
      if (confirm('¿Eliminar este servicio? Los turnos ya cargados no se pierden.')) { S.servicios = S.servicios.filter(s => s.id !== id); save(); render(); }
      return;
    case 'theme': setTheme(id); return settingsForm();
    case 'notif-on':
      if (!('Notification' in window)) return toast('Este navegador no soporta notificaciones');
      await Notification.requestPermission(); return settingsForm();
    case 'notif-test': return notify('CN Estética', 'Así se ven tus recordatorios 🌿', 'test');
    case 'export': {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' }));
      a.download = `cn-estetica-backup-${todayStr()}.json`; a.click();
      return;
    }
    case 'import': return $('#file').click();
  }
});

/* ───────── Inicio ───────── */
$('#tabs').innerHTML = TABS.map(([k, l, i]) => `<button data-tab="${k}">${icon(i)}<span>${l}</span>${k === 'avisos' ? '<em id="badge" class="badge" hidden></em>' : ''}</button>`).join('');
$('#btnSettings').innerHTML = icon('gear');
$('#fab').innerHTML = icon('plus');
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
render();
check();
setInterval(check, 30000);
setInterval(() => { if (!document.hidden && view.tab === 'agenda' && !dlg.open) render(); }, 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { check(); render(); } });
})();
