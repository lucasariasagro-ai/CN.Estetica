(() => {
'use strict';

/* ───────── Datos ───────── */
const KEY = 'cn-estetica-v1';
const empty = () => ({ clients: [], turnos: [], avisos: [], fired: {} });
let S = (() => {
  try { return Object.assign(empty(), JSON.parse(localStorage.getItem(KEY))); }
  catch { return empty(); }
})();
const save = () => {
  try { localStorage.setItem(KEY, JSON.stringify(S)); }
  catch { toast('No se pudo guardar los datos'); }
};

/* ───────── Utilidades ───────── */
const $ = s => document.querySelector(s);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const toStr = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const todayStr = () => toStr(new Date());
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return toStr(d); };
const fmtDate = s => parse(s).toLocaleDateString('es-AR', { weekday: 'short', day: 'numeric', month: 'short' });
const fmtFull = s => parse(s).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' });
const client = id => S.clients.find(c => c.id === id);
const cname = id => client(id)?.nombre || '(clienta eliminada)';
const money = n => n ? '$' + Number(n).toLocaleString('es-AR') : '';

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

/* ───────── Estado de vista ───────── */
let view = { tab: 'clientas', fichaId: null, q: '' };
function go(v) { view = { ...view, ...v }; render(); window.scrollTo(0, 0); }

/* ───────── Render ───────── */
function render() {
  document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === view.tab));
  $('#fab').style.display = (view.tab === 'clientas' && view.fichaId) ? 'none' : '';
  const v = $('#view');
  if (view.tab === 'clientas' && view.fichaId) v.innerHTML = fichaHTML();
  else if (view.tab === 'clientas') {
    v.innerHTML = `<input id="q" type="search" placeholder="Buscar clienta…" value="${esc(view.q)}"><div id="list"></div>`;
    listHTML();
  } else if (view.tab === 'agenda') v.innerHTML = agendaHTML();
  else v.innerHTML = avisosHTML();
  const due = S.avisos.filter(a => a.estado === 'pendiente' && a.fecha <= todayStr()).length;
  const b = $('#badge');
  b.hidden = !due; b.textContent = due;
}

function listHTML() {
  const q = view.q.trim().toLowerCase();
  const l = S.clients
    .filter(c => !q || (c.nombre + ' ' + (c.tel || '')).toLowerCase().includes(q))
    .sort((a, b) => a.nombre.localeCompare(b.nombre));
  $('#list').innerHTML = l.length ? l.map(c => {
    const last = (c.tratamientos || []).map(t => t.fecha).sort().pop();
    return `<div class="card click" data-act="open-ficha" data-id="${c.id}">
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
  return `
    <button class="back" data-act="back">← Clientas</button>
    <div class="ficha-head">
      <div class="avatar">${esc((c.nombre[0] || '?').toUpperCase())}</div>
      <h2>${esc(c.nombre)}</h2>
      ${c.tel ? `<p>📞 ${esc(c.tel)}</p>` : ''}
      ${c.nac ? `<p>🎂 ${fmtFull(c.nac)}</p>` : ''}
    </div>
    ${c.alergias ? `<div class="info-box"><b>Alergias / sensibilidades:</b>\n${esc(c.alergias)}</div>` : ''}
    ${c.notas ? `<div class="info-box"><b>Notas:</b>\n${esc(c.notas)}</div>` : ''}
    <div class="row left" style="margin-bottom:6px">
      <button class="ghost" data-act="edit-client" data-id="${c.id}">Editar</button>
      ${wa ? `<a class="ghost" style="text-decoration:none;border-radius:999px;padding:11px 20px;border:1px solid var(--bronze);color:var(--bronze)" href="${wa}" target="_blank" rel="noopener">WhatsApp</a>` : ''}
      <button class="ghost" data-act="new-turno" data-id="${c.id}">+ Turno</button>
      <button class="danger" data-act="del-client" data-id="${c.id}">Eliminar</button>
    </div>
    ${av.length ? `<h2 class="sec">Avisos pendientes</h2>${av.map(avisoCard).join('')}` : ''}
    <h2 class="sec">Historial de tratamientos</h2>
    <div class="row left" style="margin:0 0 14px"><button class="primary" data-act="new-trat" data-id="${c.id}">+ Cargar tratamiento</button></div>
    ${tr.length ? tr.map(t => `
      <div class="hist">
        <div class="h-top"><b>${esc(t.tratamiento)}</b><small>${fmtFull(t.fecha)}</small></div>
        ${t.detalle ? `<p>${esc(t.detalle)}</p>` : ''}
        ${t.precio ? `<small>${money(t.precio)}</small>` : ''}
        <div class="acts">
          <button data-act="edit-trat" data-id="${c.id}" data-id2="${t.id}" aria-label="Editar">✎</button>
          <button data-act="del-trat" data-id="${c.id}" data-id2="${t.id}" aria-label="Eliminar">✕</button>
        </div>
      </div>`).join('') : '<p class="empty">Todavía no hay tratamientos cargados.</p>'}
  `;
}

const turnoCard = t => `
  <div class="card turno ${t.estado}">
    <div class="when"><b>${esc(t.hora)}</b><small>${fmtDate(t.fecha)}</small></div>
    <div class="info">
      <b>${esc(cname(t.clientId))}</b>
      <span>${esc(t.tratamiento || 'Turno')}</span>
      ${t.notas ? `<em>${esc(t.notas)}</em>` : ''}
      ${t.estado !== 'pendiente' ? `<span class="tag">${t.estado}</span>` : ''}
    </div>
    <div class="acts">
      ${t.estado === 'pendiente' ? `<button data-act="turno-done" data-id="${t.id}" aria-label="Marcar realizado">✓</button>` : ''}
      <button data-act="turno-ics" data-id="${t.id}" aria-label="Agregar al calendario">📅</button>
      <button data-act="turno-edit" data-id="${t.id}" aria-label="Editar">✎</button>
      <button data-act="turno-del" data-id="${t.id}" aria-label="Eliminar">✕</button>
    </div>
  </div>`;

function agendaHTML() {
  const now = todayStr();
  const prox = S.turnos.filter(t => t.estado === 'pendiente' && t.fecha >= now)
    .sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));
  const ant = S.turnos.filter(t => !(t.estado === 'pendiente' && t.fecha >= now))
    .sort((a, b) => (b.fecha + b.hora).localeCompare(a.fecha + a.hora)).slice(0, 15);
  let html = '<h2 class="sec">Próximos turnos</h2>';
  if (!prox.length) html += '<p class="empty">No hay turnos agendados.<br>Tocá + para agregar uno.</p>';
  else {
    let day = '';
    prox.forEach(t => {
      if (t.fecha !== day) { day = t.fecha; html += `<p class="note" style="margin:10px 0 6px"><b>${t.fecha === now ? 'HOY' : fmtDate(t.fecha).toUpperCase()}</b></p>`; }
      html += turnoCard(t);
    });
  }
  if (ant.length) html += `<h2 class="sec">Anteriores</h2>${ant.map(turnoCard).join('')}`;
  return html;
}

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
      ${wa ? `<a href="${wa}" target="_blank" rel="noopener" style="text-decoration:none;display:grid;place-items:center;border:1px solid var(--line);border-radius:8px;width:34px;height:34px;color:var(--bronze)" aria-label="WhatsApp">💬</a>` : ''}
      <button data-act="aviso-turno" data-id="${a.id}" aria-label="Agendar turno">📅</button>
      <button data-act="aviso-done" data-id="${a.id}" aria-label="Hecho">✓</button>
      <button data-act="aviso-del" data-id="${a.id}" aria-label="Eliminar">✕</button>
    </div>
  </div>`;
}

function avisosHTML() {
  const pend = S.avisos.filter(a => a.estado === 'pendiente').sort((a, b) => a.fecha.localeCompare(b.fecha));
  const hechos = S.avisos.filter(a => a.estado === 'hecho').sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 10);
  return `<h2 class="sec">Avisos de nuevo turno</h2>
    ${pend.length ? pend.map(avisoCard).join('') : '<p class="empty">No hay avisos pendientes.<br>Se crean al cargar un tratamiento.</p>'}
    ${hechos.length ? `<h2 class="sec">Realizados</h2>${hechos.map(avisoCard).join('')}` : ''}`;
}

/* ───────── Formularios ───────── */
const dlg = $('#dlg');
function openForm(title, body, onSubmit, submitLabel = 'Guardar') {
  dlg.innerHTML = `<form id="f"><h3>${title}</h3>${body}
    <div class="row"><button type="button" class="ghost" data-close>Cancelar</button><button class="primary">${submitLabel}</button></div></form>`;
  dlg.showModal();
  $('#f').onsubmit = e => { e.preventDefault(); onSubmit(new FormData(e.target)); dlg.close(); };
}
dlg.addEventListener('click', e => { if (e.target.closest('[data-close]')) dlg.close(); });

const clientOptions = sel => S.clients.slice().sort((a, b) => a.nombre.localeCompare(b.nombre))
  .map(c => `<option value="${c.id}" ${c.id === sel ? 'selected' : ''}>${esc(c.nombre)}</option>`).join('');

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
    else { const n = { id: uid(), tratamientos: [], ...d }; S.clients.push(n); view.fichaId = n.id; }
    save(); render();
  });
}

const TRATS = ['Limpieza facial', 'Peeling', 'Dermaplaning', 'Hidratación facial', 'Masaje descontracturante', 'Masaje relajante', 'Depilación', 'Perfilado de cejas', 'Lifting de pestañas', 'Radiofrecuencia', 'Tratamiento corporal'];

function tratForm(cid, t = {}) {
  openForm(t.id ? 'Editar tratamiento' : 'Cargar tratamiento', `
    <label>Fecha<input name="fecha" type="date" required value="${t.fecha || todayStr()}"></label>
    <label>Tratamiento<input name="tratamiento" list="trats" required value="${esc(t.tratamiento)}" placeholder="Ej: Limpieza facial profunda"></label>
    <datalist id="trats">${TRATS.map(x => `<option value="${x}">`).join('')}</datalist>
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
    const w = Number(f.get('semanas'));
    if (w) {
      S.avisos.push({ id: uid(), clientId: cid, fecha: addDays(d.fecha, w * 7), semanas: w, nota: d.tratamiento, estado: 'pendiente' });
      toast(`Aviso creado para el ${fmtFull(addDays(d.fecha, w * 7))}`);
    }
    save(); render();
  });
}

function turnoForm(t = {}, opts = {}) {
  if (!S.clients.length) { toast('Primero cargá una clienta'); return; }
  const cid = t.clientId || opts.clientId || '';
  openForm(t.id ? 'Editar turno' : 'Nuevo turno', `
    <label>Clienta<select name="clientId" required>${clientOptions(cid)}</select></label>
    <label>Fecha<input name="fecha" type="date" required value="${t.fecha || opts.fecha || todayStr()}"></label>
    <label>Hora<input name="hora" type="time" required value="${t.hora || '10:00'}"></label>
    <label>Tratamiento<input name="tratamiento" list="trats2" value="${esc(t.tratamiento)}"></label>
    <datalist id="trats2">${TRATS.map(x => `<option value="${x}">`).join('')}</datalist>
    <label>Notas<textarea name="notas">${esc(t.notas)}</textarea></label>
    <label>Recordatorio
      <select name="rem">
        ${[[-1, 'Sin recordatorio'], [0, 'A la hora del turno'], [30, '30 minutos antes'], [60, '1 hora antes'], [120, '2 horas antes'], [1440, '1 día antes']]
          .map(([v, l]) => `<option value="${v}" ${Number(t.rem ?? 60) === v ? 'selected' : ''}>${l}</option>`).join('')}
      </select>
    </label>`,
  f => {
    const d = { clientId: f.get('clientId'), fecha: f.get('fecha'), hora: f.get('hora'), tratamiento: f.get('tratamiento').trim(), notas: f.get('notas').trim(), rem: Number(f.get('rem')) };
    if (t.id) { Object.assign(S.turnos.find(x => x.id === t.id), d); delete S.fired['t' + t.id]; }
    else S.turnos.push({ id: uid(), estado: 'pendiente', ...d });
    if (opts.avisoId) { const a = S.avisos.find(x => x.id === opts.avisoId); if (a) a.estado = 'hecho'; }
    save(); render(); check();
    toast('Turno guardado');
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

function settingsForm() {
  const perm = 'Notification' in window ? Notification.permission : 'unsupported';
  const txt = { granted: '✅ Activadas', denied: '⛔ Bloqueadas (activalas desde los ajustes del navegador)', default: 'Todavía no activadas', unsupported: 'Este navegador no las soporta' }[perm];
  dlg.innerHTML = `<h3>Ajustes</h3>
    <p><b>Notificaciones:</b> ${txt}</p>
    <div class="row left">
      <button class="primary" data-act="notif-on">Activar</button>
      <button class="ghost" data-act="notif-test">Probar</button>
    </div>
    <p class="note">Las notificaciones salen mientras la app está abierta o en segundo plano. Para recordatorios 100% seguros, usá el botón 📅 de cada turno para agregarlo al calendario del celular.</p>
    <h3 style="margin-top:18px">Copia de seguridad</h3>
    <p class="note">Los datos se guardan solo en este dispositivo. Exportá una copia de vez en cuando.</p>
    <div class="row left">
      <button class="ghost" data-act="export">Exportar</button>
      <button class="ghost" data-act="import">Importar</button>
    </div>
    <input type="file" id="file" accept="application/json" hidden>
    <div class="row"><button class="primary" data-close>Cerrar</button></div>`;
  dlg.showModal();
}

/* ───────── Notificaciones ───────── */
async function notify(title, body, tag) {
  toast(`${title} — ${body}`, 7000);
  if ('Notification' in window && Notification.permission === 'granted') {
    try {
      const r = await navigator.serviceWorker?.getRegistration();
      if (r) { r.showNotification(title, { body, tag, icon: 'icon.svg', badge: 'icon.svg', vibrate: [200, 100, 200] }); return; }
    } catch {}
    try { new Notification(title, { body, tag, icon: 'icon.svg' }); } catch {}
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
  const e = new Date(new Date(`${t.fecha}T${t.hora}`).getTime() + 3600000);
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
  if (e.target.id === 'q') { view.q = e.target.value; listHTML(); }
});

document.addEventListener('change', e => {
  if (e.target.id !== 'file') return;
  const file = e.target.files[0];
  if (!file) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result);
      if (!Array.isArray(d.clients)) throw 0;
      if (!confirm('Esto reemplaza los datos actuales de este dispositivo. ¿Continuar?')) return;
      S = Object.assign(empty(), d); save(); render(); dlg.close(); toast('Datos importados');
    } catch { toast('Archivo no válido'); }
  };
  r.readAsText(file);
});

document.addEventListener('click', async e => {
  const tab = e.target.closest('.tabs [data-tab]');
  if (tab) return go({ tab: tab.dataset.tab, fichaId: null });
  if (e.target.closest('#btnSettings')) return settingsForm();
  if (e.target.closest('#fab')) {
    if (view.tab === 'clientas') return clientForm();
    if (view.tab === 'agenda') return turnoForm();
    return avisoForm();
  }
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const { act, id, id2 } = b.dataset;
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
    case 'new-turno': return turnoForm({}, { clientId: id });
    case 'turno-edit': return turnoForm(S.turnos.find(t => t.id === id));
    case 'turno-done': S.turnos.find(t => t.id === id).estado = 'realizado'; save(); render(); return;
    case 'turno-ics': return downloadIcs(S.turnos.find(t => t.id === id));
    case 'turno-del':
      if (confirm('¿Eliminar este turno?')) { S.turnos = S.turnos.filter(t => t.id !== id); save(); render(); }
      return;
    case 'aviso-done': S.avisos.find(a => a.id === id).estado = 'hecho'; save(); render(); return;
    case 'aviso-del': S.avisos = S.avisos.filter(a => a.id !== id); save(); render(); return;
    case 'aviso-turno': {
      const a = S.avisos.find(x => x.id === id);
      return turnoForm({ tratamiento: a.nota }, { clientId: a.clientId, fecha: a.fecha < todayStr() ? todayStr() : a.fecha, avisoId: a.id });
    }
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
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
render();
check();
setInterval(check, 30000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { check(); render(); } });
})();
