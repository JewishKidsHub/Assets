import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getDatabase, ref, onValue, push, update } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";

const $ = s => document.querySelector(s);
const cfg = window.CLOUD_CONFIG || {};
const GH = cfg.github || {};
const QUOTA = (cfg.quotaGB || 10) * 1073741824, MAX = (cfg.maxFileMB || 50) * 1048576, TRASH_DAYS = 30;
const BRANCH = GH.branch || 'main', DIR = (cfg.folder || 'cloud').replace(/^\/+|\/+$/g, '');
const CDN = (cfg.cdn || `https://raw.githubusercontent.com/${GH.owner}/${GH.repo}/${BRANCH}/`).replace(/\/?$/, '/');
const API = `https://api.github.com/repos/${GH.owner}/${GH.repo}`;
const NODE = 'myCloud';

/* ---------- icons ---------- */
const P = {
  menu: "M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z",
  close: "M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z",
  cloud: "M19.35 10.04A7.49 7.49 0 0 0 12 4C9.11 4 6.6 5.64 5.35 8.04A5.994 5.994 0 0 0 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z",
  file: "M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z",
  photo: "M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z",
  video: "M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z",
  audio: "M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z",
  folder: "M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z",
  star: "M22 9.24l-7.19-.62L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.63-7.03L22 9.24zM12 15.4l-3.76 2.27 1-4.28-3.32-2.88 4.38-.38L12 6.1l1.71 4.04 4.38.38-3.32 2.88 1 4.28L12 15.4z",
  starOn: "M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z",
  trash: "M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z",
  down: "M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z",
  up: "M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z",
  plus: "M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z",
  check: "M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z",
  left: "M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z",
  right: "M10 6 8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z",
  restore: "M13 3a9 9 0 0 0-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42A8.954 8.954 0 0 0 13 21a9 9 0 0 0 0-18z",
  share: "M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z",
  edit: "M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a.996.996 0 0 0 0-1.41l-2.34-2.34a.996.996 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"
};
const ic = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;

/* ---------- utils ---------- */
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const chunks = (l, n) => Array.from({ length: Math.ceil(l.length / n) }, (_, i) => l.slice(i * n, i * n + n));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const clean = o => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
const fmt = b => b < 1024 ? b + ' B' : b < 1048576 ? (b / 1024).toFixed(0) + ' KB' : b < 1073741824 ? (b / 1048576).toFixed(1) + ' MB' : (b / 1073741824).toFixed(2) + ' GB';
const when = d => new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
const dayLabel = d => new Date(d).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
const extOf = n => (n.match(/\.([a-z0-9]{1,5})$/i)?.[1] || '').toLowerCase();
const lsGet = k => { try { return localStorage.getItem(k); } catch { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
const lsDel = k => { try { localStorage.removeItem(k); } catch {} };
let toastT;
const toast = (m, stay) => { const t = $('#toast'); t.textContent = m; t.classList.remove('hidden'); clearTimeout(toastT); if (!stay) toastT = setTimeout(() => t.classList.add('hidden'), 4500); };
const uuid = () => crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16));
const msgOf = e => /PERMISSION_DENIED/i.test(e?.message || '') ? 'Not allowed. Check the code and the database rules.' : (e?.message || 'Something went wrong');
const run = async fn => { try { await fn(); } catch (e) { console.error(e); toast(msgOf(e)); } };

/* ---------- state ---------- */
let db, code = '', unlocked = false, unsub = null, files = [], folders = [], view = 'all', q = '', loaded = false, busy = false;
let selected = new Set(), lbList = [], lbIdx = -1;
const localUrl = {};                                   // blob URLs for files uploaded in this session (they show before the site republishes)
const byId = id => files.find(f => f.id === id);
const isImg = f => f.mime.startsWith('image/') && !!f.thumb_path;
const isVid = f => f.mime.startsWith('video/');
const iconOf = f => isVid(f) ? 'video' : f.mime.startsWith('audio/') ? 'audio' : f.mime.startsWith('image/') ? 'photo' : 'file';
const urlOf = p => p ? (localUrl[p] || CDN + p) : '';
const used = () => files.reduce((s, f) => s + Number(f.size || 0), 0);

window.imgRetry = img => {                              // a new upload can take a minute to appear on the file site
  const n = +img.dataset.r || 0, base = img.dataset.src; if (n >= 12 || !base || base.startsWith('blob:')) return;
  setTimeout(() => { img.dataset.r = n + 1; img.src = base + (base.includes('?') ? '&' : '?') + 'r=' + (n + 1); }, 5000);
};

/* ---------- data ---------- */
async function dbWrite(updates) { updates[NODE + 'Key'] = code; await update(ref(db), updates); }
function listen() {
  unsub = onValue(ref(db, NODE), snap => {
    const v = snap.val() || {};
    files = Object.entries(v.files || {}).map(([id, f]) => ({ mime: 'application/octet-stream', size: 0, ...f, id }))
      .sort((a, b) => new Date(b.modified_at) - new Date(a.modified_at) || (a.id < b.id ? 1 : -1));
    folders = Object.entries(v.folders || {}).map(([id, f]) => ({ ...f, id })).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    loaded = true; render(); if (lbIdx >= 0) lbRefresh(); purgeOld();
  }, e => toast(msgOf(e), true));
}
async function patch(list, change) {
  for (const part of chunks(list, 100)) {
    const u = {};
    part.forEach(f => { for (const [k, v] of Object.entries(change)) u[`${NODE}/files/${f.id}/${k}`] = v === undefined ? null : v; });
    await dbWrite(u);
  }
}

/* ---------- file storage ---------- */
async function gh(path, opts = {}) {
  const r = await fetch(API + path, { ...opts, headers: { Authorization: `Bearer ${code}`, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' } });
  if (!r.ok) { const e = new Error(`Request failed (${r.status})`); e.status = r.status; throw e; }
  return r.status === 204 ? null : r.json();
}
const toB64 = blob => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result.split(',')[1]); r.onerror = rej; r.readAsDataURL(blob); });
async function commitChanges(adds, dels, message) {      // one commit per call: adds go up as blobs, dels are removed
  const entries = []; let idx = 0;
  await Promise.all(Array.from({ length: 3 }, async () => {
    while (idx < adds.length) {
      const a = adds[idx++];
      const r = await gh('/git/blobs', { method: 'POST', body: JSON.stringify({ content: await toB64(a.blob), encoding: 'base64' }) });
      entries.push({ path: a.path, mode: '100644', type: 'blob', sha: r.sha });
    }
  }));
  dels.forEach(p => entries.push({ path: p, mode: '100644', type: 'blob', sha: null }));
  let last;
  for (let i = 0; i < 5; i++) {
    try {
      const head = await gh(`/git/ref/heads/${BRANCH}`);
      const base = await gh(`/git/commits/${head.object.sha}`);
      let tree; try { tree = await gh('/git/trees', { method: 'POST', body: JSON.stringify({ base_tree: base.tree.sha, tree: entries }) }); } catch (e) { e.where = 'tree'; throw e; }
      const c = await gh('/git/commits', { method: 'POST', body: JSON.stringify({ message, tree: tree.sha, parents: [head.object.sha] }) });
      await gh(`/git/refs/heads/${BRANCH}`, { method: 'PATCH', body: JSON.stringify({ sha: c.sha }) });
      return;
    } catch (e) { last = e; if (e.where === 'tree' || (e.status !== 422 && e.status !== 409)) throw e; await sleep(800 * (i + 1)); }
  }
  throw last;
}
async function destroy(list) {
  for (const part of chunks(list, 50)) {
    const paths = part.flatMap(f => [f.path, f.thumb_path]).filter(Boolean);
    try { await commitChanges([], paths, `Remove ${part.length} file${part.length === 1 ? '' : 's'}`); }
    catch (e) { if (!(e.where === 'tree' && e.status === 422)) throw e; }      // files already gone: still clear the records
    const u = {}; part.forEach(f => u[`${NODE}/files/${f.id}`] = null); await dbWrite(u);
  }
}
let purging = false;
async function purgeOld() {
  if (purging || !unlocked) return;
  const cutoff = Date.now() - TRASH_DAYS * 864e5;
  const old = files.filter(f => f.trashed_at && +new Date(f.trashed_at) < cutoff);
  if (!old.length) return;
  purging = true; try { await destroy(old); } catch (e) { console.error(e); } purging = false;
}

/* ---------- views ---------- */
const folderOf = () => view.startsWith('folder:') ? view.slice(7) : null;
function visible() {
  let l = files.filter(f => view === 'bin' ? f.trashed_at : !f.trashed_at);
  if (view === 'photos') l = l.filter(f => isImg(f) || isVid(f));
  if (view === 'starred') l = l.filter(f => f.starred);
  if (folderOf()) l = l.filter(f => f.folder_id === folderOf());
  if (q) l = l.filter(f => f.name.toLowerCase().includes(q));
  return l;
}
function render() {
  document.querySelectorAll('.nav').forEach(b => b.classList.toggle('active', b.dataset.view === view || (b.dataset.view === 'folders' && !!folderOf())));
  if (!loaded) return;
  const total = used();
  $('#meterB').style.width = Math.min(100, total / QUOTA * 100) + '%';
  $('#meterT').textContent = `${fmt(total)} of ${fmt(QUOTA)} used`;
  selected = new Set([...selected].filter(id => byId(id)));
  const list = view === 'folders' ? [] : visible();
  const selecting = selected.size > 0, fid = folderOf();
  const img = (p, alt) => `<img loading="lazy" src="${urlOf(p)}" data-src="${urlOf(p)}" alt="${esc(alt)}" onerror="imgRetry(this)">`;
  let html = '';
  if (selecting) {
    html += `<div class="bar sel"><button class="ib" data-act="clear">${ic('close')}</button><b>${selected.size} selected</b><span class="sp"></span>`;
    if (view === 'bin') html += `<button class="ib" data-act="restore">${ic('restore')}Restore</button><button class="ib danger" data-act="purge">Delete forever</button>`;
    else {
      html += `<button class="ib" data-act="star">${ic('star')}Star</button><button class="ib" data-act="move">${ic('folder')}Move</button>`;
      if (selected.size === 1) html += `<button class="ib" data-act="rename">${ic('edit')}Rename</button>`;
      html += `<button class="ib" data-act="download">${ic('down')}Download</button>`;
      if (fid) html += `<button class="ib" data-act="unfile">Remove from folder</button>`;
      html += `<button class="ib" data-act="trash">${ic('trash')}Bin</button>`;
    }
    html += `</div>`;
  } else {
    const titles = { all: 'All files', photos: 'Photos & videos', folders: 'Folders', starred: 'Starred', bin: 'Bin' };
    const title = fid ? esc(folders.find(f => f.id === fid)?.name || 'Folder') : titles[view];
    html += `<div class="bar">${fid ? `<button class="ib" data-act="back">${ic('left')}</button>` : ''}<h2>${title}</h2><span class="sp"></span>`;
    if (view === 'bin' && list.length) html += `<button class="ib danger" data-act="empty">Empty bin</button>`;
    if (view === 'folders') html += `<button class="ib" data-act="newFolder">${ic('plus')}New folder</button>`;
    if (fid) html += `<button class="ib" data-act="renameFolder">Rename</button><button class="ib danger" data-act="deleteFolder">Delete folder</button>`;
    html += `</div>`;
  }
  if (view === 'bin') html += `<p class="note">Items in the bin are deleted forever after ${TRASH_DAYS} days.</p>`;

  if (view === 'folders') {
    html += `<div class="cards">` + folders.map(f => {
      const n = files.filter(x => x.folder_id === f.id && !x.trashed_at).length;
      return `<div class="card folder" data-folder="${f.id}"><div class="cover">${ic('folder')}</div><div class="cap"><b>${esc(f.name)}</b><small>${n} item${n === 1 ? '' : 's'}</small></div></div>`;
    }).join('') + `</div>`;
    if (!folders.length) html += `<div class="empty">${ic('folder')}<p>No folders yet.</p></div>`;
    $('#main').innerHTML = html; return;
  }
  if (!list.length) {
    const msg = view === 'bin' ? 'The bin is empty.' : q ? 'No matches.' : view === 'starred' ? 'Nothing starred yet.' : 'Nothing here yet. Press Upload or drag files onto this page.';
    $('#main').innerHTML = html + `<div class="empty">${ic(view === 'bin' ? 'trash' : 'cloud')}<p>${msg}</p></div>`; return;
  }
  const tick = f => `<div class="chk" data-chk="${f.id}">${ic('check')}</div>`;
  const starred = f => f.starred ? `<div class="star">${ic('starOn')}</div>` : '';
  if (view === 'photos') {
    const groups = new Map();
    for (const f of list) { const k = dayLabel(f.modified_at); (groups.get(k) || groups.set(k, []).get(k)).push(f); }
    html += `<div class="${selecting ? 'selecting' : ''}">`;
    for (const [k, fs] of groups) html += `<div class="day">${k}</div><div class="row">` + fs.map(f =>
      `<div class="ph ${selected.has(f.id) ? 'on' : ''}" data-id="${f.id}" style="--ar:${((f.w / f.h) || 1.33).toFixed(3)}" title="${esc(f.name)}">${
        f.thumb_path ? img(f.thumb_path, f.name) : `<div class="ico">${ic(iconOf(f))}</div>`}${tick(f)}${starred(f)}</div>`).join('') + `</div>`;
    html += `</div>`;
  } else {
    html += `<div class="cards ${selecting ? 'selecting' : ''}">` + list.map(f =>
      `<div class="card ${selected.has(f.id) ? 'on' : ''}" data-id="${f.id}"><div class="cover">${
        f.thumb_path ? img(f.thumb_path, '') : `<div>${ic(iconOf(f))}${extOf(f.name) ? `<small>${esc(extOf(f.name).toUpperCase())}</small>` : ''}</div>`}</div>
        <div class="cap"><b title="${esc(f.name)}">${esc(f.name)}</b><small>${fmt(f.size)} · ${when(f.modified_at)}</small></div>${tick(f)}${starred(f)}</div>`).join('') + `</div>`;
  }
  $('#main').innerHTML = html;
}
function setView(v) { view = v; selected.clear(); $('#side').classList.remove('open'); $('#main').scrollTop = 0; render(); }

/* ---------- dialogs ---------- */
const dlg = $('#dlg');
function modal(title, body, ok, onOk) {
  dlg.onclick = null;
  dlg.innerHTML = `<form><h3>${title}</h3>${body}<p class="err hidden"></p><div class="actions"><button type="button" class="btn" data-x>Cancel</button><button class="btn primary">${ok}</button></div></form>`;
  const f = dlg.querySelector('form'), err = f.querySelector('.err'), btn = f.querySelector('.primary');
  f.onsubmit = async e => {
    e.preventDefault(); btn.disabled = true; err.classList.add('hidden');
    try { await onOk(new FormData(f)); dlg.close(); } catch (x) { err.textContent = msgOf(x); err.classList.remove('hidden'); }
    btn.disabled = false;
  };
  f.querySelector('[data-x]').onclick = () => dlg.close();
  dlg.showModal(); f.querySelector('input')?.focus();
}
const askName = (title, val, cb) => modal(title, `<input name="n" value="${esc(val)}" maxlength="120" required>`, 'Save', f => cb(String(f.get('n')).trim()));
async function makeFolder(name) {
  const id = push(ref(db, `${NODE}/folders`)).key, f = { name, created_at: new Date().toISOString() };
  await dbWrite({ [`${NODE}/folders/${id}`]: f }); return { ...f, id };
}
function pickFolder(ids) {
  dlg.innerHTML = `<h3>Move to folder</h3><button class="opt" data-none>${ic('cloud')}No folder</button><button class="opt" data-new>${ic('plus')}New folder</button>` +
    folders.map(f => `<button class="opt" data-f="${f.id}">${ic('folder')}${esc(f.name)}</button>`).join('') + `<div class="actions"><button class="btn" data-close>Cancel</button></div>`;
  dlg.onclick = e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.matches('[data-close]')) return dlg.close();
    if (t.matches('[data-new]')) { dlg.close(); return askName('New folder', '', async name => { const f = await makeFolder(name); await moveTo(ids, f.id); }); }
    dlg.close(); run(() => moveTo(ids, t.dataset.f || null));
  };
  dlg.showModal();
}
async function moveTo(ids, folder_id) { await patch(ids.map(byId).filter(Boolean), { folder_id }); selected.clear(); render(); toast('Moved'); }

/* ---------- actions ---------- */
const sel = () => [...selected].map(byId).filter(Boolean);
async function download(list) {
  for (const f of list) {
    try {
      const r = await fetch(urlOf(f.path)); if (!r.ok) throw new Error('not ready');
      const a = document.createElement('a'); a.href = URL.createObjectURL(await r.blob()); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    } catch { window.open(urlOf(f.path), '_blank'); }
    await sleep(300);
  }
}
async function rename(f) { askName('Rename', f.name, async name => { await patch([f], { name }); selected.clear(); render(); if (lbIdx >= 0) lbRefresh(true); }); }
const actions = {
  clear() { selected.clear(); render(); },
  back() { setView('folders'); },
  async star() { const l = sel(), all = l.every(f => f.starred); await patch(l, { starred: !all }); selected.clear(); render(); },
  move() { pickFolder([...selected]); },
  rename() { rename(sel()[0]); },
  async download() { await download(sel()); },
  async unfile() { await patch(sel(), { folder_id: null }); selected.clear(); render(); },
  async trash() { const l = sel(); await patch(l, { trashed_at: new Date().toISOString() }); selected.clear(); render(); toast(`${l.length} moved to bin`); },
  async restore() { await patch(sel(), { trashed_at: null }); selected.clear(); render(); },
  async purge() { if (!confirm(`Delete ${selected.size} item(s) forever? This can't be undone.`)) return; const l = sel(); selected.clear(); await destroy(l); render(); toast('Deleted'); },
  async empty() { const l = files.filter(f => f.trashed_at); if (!confirm(`Delete ${l.length} item(s) forever? This can't be undone.`)) return; await destroy(l); render(); toast('Bin emptied'); },
  newFolder() { askName('New folder', '', async name => { await makeFolder(name); render(); }); },
  renameFolder() { const f = folders.find(x => x.id === folderOf()); askName('Rename folder', f.name, async name => { await dbWrite({ [`${NODE}/folders/${f.id}/name`]: name }); }); },
  async deleteFolder() {
    const id = folderOf(); if (!confirm('Delete this folder? The files inside stay in All files.')) return;
    const u = { [`${NODE}/folders/${id}`]: null };
    files.filter(f => f.folder_id === id).forEach(f => u[`${NODE}/files/${f.id}/folder_id`] = null);
    await dbWrite(u); setView('folders');
  }
};

/* ---------- upload ---------- */
async function preview(file) {
  const src = URL.createObjectURL(file), vid = file.type.startsWith('video/');
  try {
    const m = await new Promise((ok, fail) => {
      const el = document.createElement(vid ? 'video' : 'img');
      const t = setTimeout(() => fail(new Error('timeout')), 15000); el.onerror = fail;
      if (vid) { el.muted = true; el.playsInline = true; el.preload = 'auto'; el.onloadeddata = () => { el.onseeked = () => { clearTimeout(t); ok(el); }; el.currentTime = Math.min(0.5, el.duration / 2 || 0); }; }
      else el.onload = () => { clearTimeout(t); ok(el); };
      el.src = src;
    });
    const w = m.videoWidth || m.naturalWidth, h = m.videoHeight || m.naturalHeight, s = Math.min(1, 400 / Math.max(w, h));
    const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * s)); c.height = Math.max(1, Math.round(h * s));
    c.getContext('2d').drawImage(m, 0, 0, c.width, c.height);
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.8));
    return blob ? { blob, w, h } : null;
  } catch { return null; } finally { URL.revokeObjectURL(src); }
}
// Web-page style files would run as pages on the file site, so they are stored with a plain extension (the real name is kept for downloads).
const storedExt = n => { const e = extOf(n); return /^(html?|xhtml|svg|xml|js|mjs|php)$/.test(e) ? 'bin' : e; };

async function uploadFiles(list) {
  if (busy) return toast('Please wait for the current upload to finish.');
  const all = [...list]; if (!all.length) return;
  busy = true;
  const failed = []; let n = 0, ok = 0, fatal = false, taken = used(); const folder_id = folderOf();
  const paint = () => { $('#progT').textContent = `Uploading ${n} of ${all.length}`; $('#progB').style.width = (n / all.length * 100) + '%'; };
  $('#prog').classList.remove('hidden'); paint();
  let batch = [], bytes = 0;
  const flush = async () => {
    if (!batch.length) return;
    const cur = batch; batch = []; bytes = 0;
    try {
      await commitChanges(cur.flatMap(x => x.adds), [], `Add ${cur.length} file${cur.length === 1 ? '' : 's'}`);
      const u = {}; cur.forEach(x => u[`${NODE}/files/${x.id}`] = x.row); await dbWrite(u);
      ok += cur.length;
    } catch (e) {
      console.error(e); taken -= cur.reduce((s, x) => s + x.size, 0);
      cur.forEach(x => failed.push(`${x.row.name} (${msgOf(e)})`));
      if (e.status === 401 || e.status === 403) fatal = true;
    }
    n += cur.length; paint();
  };
  try {
    for (const file of all) {
      if (fatal) { failed.push(`${file.name} (the code was not accepted)`); continue; }
      try {
        if (file.size > MAX) throw new Error(`over ${fmt(MAX)}`);
        if (taken + file.size > QUOTA) throw new Error(`not enough space, the limit is ${fmt(QUOTA)}`);
        const id = uuid(), ext = storedExt(file.name), base = `${DIR}/${id}`, mime = file.type || 'application/octet-stream';
        const path = base + (ext ? '.' + ext : ''), adds = [{ path, blob: file }], local = { [path]: URL.createObjectURL(file) };
        const pv = /^(image|video)\//.test(mime) ? await preview(file) : null;
        let thumb_path;
        if (pv) { thumb_path = base + '_t.jpg'; adds.push({ path: thumb_path, blob: pv.blob }); local[thumb_path] = URL.createObjectURL(pv.blob); }
        const size = file.size + (pv?.blob.size || 0);
        Object.assign(localUrl, local); taken += size; bytes += size;
        batch.push({ id, size, adds, row: clean({ name: file.name, path, thumb_path, mime, size, w: pv?.w, h: pv?.h, folder_id: folder_id || undefined, modified_at: new Date(file.lastModified || Date.now()).toISOString(), created_at: new Date().toISOString() }) });
        if (batch.length >= 8 || bytes >= 60e6) await flush();
      } catch (e) { console.error(e); failed.push(`${file.name} (${msgOf(e)})`); n++; paint(); }
    }
    await flush();
  } finally {
    busy = false; $('#prog').classList.add('hidden');
    render(); toast(`${ok} uploaded${ok ? '. New files can take a minute to open on other devices.' : ''}`);
    if (failed.length) alert('Not uploaded:\n' + failed.join('\n'));
  }
}

/* ---------- viewer ---------- */
function openLb(id) { lbList = visible().map(f => f.id); lbIdx = lbList.indexOf(id); $('#lb').classList.remove('hidden'); lbRefresh(); }
function closeLb() { lbIdx = -1; $('#lb').classList.add('hidden'); $('#stage').innerHTML = ''; $('#stage').dataset.id = ''; }
function lbRefresh(force) {
  lbList = lbList.filter(id => byId(id));
  if (!lbList.length) return closeLb();
  lbIdx = Math.max(0, Math.min(lbIdx, lbList.length - 1));
  const f = byId(lbList[lbIdx]), st = $('#stage');
  $('#lbStar').innerHTML = ic(f.starred ? 'starOn' : 'star'); $('#lbMove').innerHTML = ic('folder'); $('#lbRename').innerHTML = ic('edit');
  $('#lbShare').innerHTML = ic('share'); $('#lbDl').innerHTML = ic('down'); $('#lbTrash').innerHTML = ic(f.trashed_at ? 'restore' : 'trash');
  $('#lbTrash').title = f.trashed_at ? 'Restore' : 'Move to bin';
  document.querySelectorAll('#lbMove,#lbShare,#lbRename,#lbStar').forEach(b => b.classList.toggle('hidden', !!f.trashed_at));
  $('#lbMeta').textContent = `${f.name} · ${fmt(f.size)} · ${when(f.modified_at)}`;
  $('#lbPrev').style.visibility = lbIdx > 0 ? '' : 'hidden'; $('#lbNext').style.visibility = lbIdx < lbList.length - 1 ? '' : 'hidden';
  if (st.dataset.id === f.id && !force) return;
  st.dataset.id = f.id; st.innerHTML = '';
  const kind = f.mime.startsWith('video/') ? 'video' : f.mime.startsWith('audio/') ? 'audio' : f.mime === 'application/pdf' ? 'pdf' : f.mime.startsWith('image/') && f.mime !== 'image/heic' && f.mime !== 'image/heif' ? 'img' : 'none';
  if (kind === 'none') { st.innerHTML = `<div class="big">${ic(iconOf(f))}<p>${esc(f.name)}</p><p class="mute">No preview for this kind of file.</p></div>`; return; }
  const u = urlOf(f.path);
  if (kind === 'pdf') {                                  // GitHub labels PDFs as a generic download, so open it from a typed copy
    st.innerHTML = `<div class="big"><p>Opening…</p></div>`;
    fetch(u).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(buf => {
      if (st.dataset.id !== f.id) return;
      st.innerHTML = `<iframe src="${URL.createObjectURL(new Blob([buf], { type: 'application/pdf' }))}" title="${esc(f.name)}"></iframe>`;
    }).catch(() => { if (st.dataset.id === f.id) st.innerHTML = `<div class="big">${ic('file')}<p>${esc(f.name)}</p><p class="mute">Couldn't open this yet. If it was just uploaded, try again in a minute.</p></div>`; });
    return;
  }
  st.innerHTML = kind === 'video' ? `<video src="${u}" controls autoplay playsinline></video>` : kind === 'audio' ? `<audio src="${u}" controls autoplay></audio>` : `<img src="${u}" data-src="${u}" alt="${esc(f.name)}" onerror="imgRetry(this)">`;
  const m = st.firstElementChild;                        // if the browser won't play it as labelled, reopen it with the right type
  if (kind !== 'img' && !u.startsWith('blob:')) m.onerror = () => {
    m.onerror = null;
    fetch(u).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => { if (st.dataset.id === f.id) { m.src = URL.createObjectURL(new Blob([b], { type: f.mime })); m.play?.().catch(() => {}); } }).catch(() => {});
  };
}
const cur = () => byId(lbList[lbIdx]);
const lbMove = d => { const n = lbIdx + d; if (n >= 0 && n < lbList.length) { lbIdx = n; lbRefresh(); } };

/* ---------- events ---------- */
function wire() {
  $('#menuBtn').innerHTML = ic('menu'); $('#logoMark').innerHTML = ic('cloud'); $('#authLogo').innerHTML = ic('cloud');
  $('#uploadBtn').innerHTML = ic('up') + 'Upload'; $('#lbClose').innerHTML = ic('close'); $('#lbPrev').innerHTML = ic('left'); $('#lbNext').innerHTML = ic('right');
  const navs = { all: ['cloud', 'All files'], photos: ['photo', 'Photos'], folders: ['folder', 'Folders'], starred: ['star', 'Starred'], bin: ['trash', 'Bin'] };
  document.querySelectorAll('.nav').forEach(b => { const [i, t] = navs[b.dataset.view]; b.innerHTML = ic(i) + t; b.onclick = () => setView(b.dataset.view); });
  $('#menuBtn').onclick = () => $('#side').classList.toggle('open');
  $('#search').oninput = e => { q = e.target.value.trim().toLowerCase(); if (view === 'folders') view = 'all'; render(); };
  $('#uploadBtn').onclick = () => $('#file').click();
  $('#file').onchange = e => { const l = [...e.target.files]; e.target.value = ''; uploadFiles(l); };
  $('#main').onclick = e => {
    const act = e.target.closest('[data-act]')?.dataset.act; if (act) return run(actions[act]);
    const fo = e.target.closest('[data-folder]'); if (fo) return setView('folder:' + fo.dataset.folder);
    const chk = e.target.closest('[data-chk]'); if (chk) return (selected.has(chk.dataset.chk) ? selected.delete(chk.dataset.chk) : selected.add(chk.dataset.chk), render());
    const t = e.target.closest('[data-id]'); if (!t) return;
    if (selected.size) { selected.has(t.dataset.id) ? selected.delete(t.dataset.id) : selected.add(t.dataset.id); render(); } else openLb(t.dataset.id);
  };
  $('#lbClose').onclick = closeLb; $('#lbPrev').onclick = () => lbMove(-1); $('#lbNext').onclick = () => lbMove(1);
  $('#lbStar').onclick = () => run(async () => { const f = cur(); await patch([f], { starred: !f.starred }); render(); lbRefresh(); });
  $('#lbMove').onclick = () => pickFolder([cur().id]);
  $('#lbRename').onclick = () => rename(cur());
  $('#lbDl').onclick = () => run(() => download([cur()]));
  $('#lbShare').onclick = () => run(async () => {
    if (!confirm('Anyone with this link can open this file. Copy the link?')) return;
    const link = CDN + cur().path;
    try { await navigator.clipboard.writeText(link); toast('Link copied'); } catch { prompt('Copy this link:', link); }
  });
  $('#lbTrash').onclick = () => run(async () => { const f = cur(); await patch([f], { trashed_at: f.trashed_at ? null : new Date().toISOString() }); render(); lbRefresh(); });
  addEventListener('keydown', e => {
    if ($('#lb').classList.contains('hidden') || dlg.open) return;
    if (e.key === 'Escape') closeLb(); else if (e.key === 'ArrowLeft') lbMove(-1); else if (e.key === 'ArrowRight') lbMove(1);
  });
  let tx; $('#stage').addEventListener('touchstart', e => tx = e.touches[0].clientX, { passive: true });
  $('#stage').addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 60) lbMove(dx < 0 ? 1 : -1); });
  const hasFiles = e => unlocked && e.dataTransfer?.types.includes('Files');
  addEventListener('dragover', e => { if (hasFiles(e)) { e.preventDefault(); $('#drop').classList.remove('hidden'); } });
  addEventListener('dragleave', e => { if (!e.relatedTarget) $('#drop').classList.add('hidden'); });
  addEventListener('drop', e => { if (!hasFiles(e)) return; e.preventDefault(); $('#drop').classList.add('hidden'); uploadFiles(e.dataTransfer.files); });
  addEventListener('beforeunload', e => { if (busy) e.preventDefault(); });
}

/* ---------- unlock (the upload code replaces the old sign-in) ---------- */
async function verify(c) {
  try {
    const r = await fetch(API, { headers: { Authorization: `Bearer ${c}`, Accept: 'application/vnd.github+json' } });
    if (!r.ok) return false;
    const j = await r.json();
    return j.permissions ? j.permissions.push !== false : true;
  } catch { return false; }
}
function setUnlocked(on) {
  unlocked = on; unsub?.(); unsub = null;
  $('#auth').classList.toggle('hidden', on); $('#app').classList.toggle('hidden', !on);
  files = []; folders = []; selected.clear(); view = 'all'; q = ''; loaded = false; $('#search').value = ''; closeLb(); $('#main').innerHTML = '';
  if (on) listen();
}
const say = m => $('#authMsg').textContent = m;
wire();
const missing = !cfg.firebase?.databaseURL || !GH.owner || !GH.repo || /^YOUR_/.test(GH.owner + GH.repo);
if (missing) $('#setup').classList.remove('hidden');
else {
  db = getDatabase(initializeApp(cfg.firebase));
  $('#auth').classList.remove('hidden');
  const open = async c => {
    if (!(await verify(c))) return false;
    code = c; lsSet('myCloudCode', c); setUnlocked(true); return true;
  };
  $('#authForm').onsubmit = async e => {
    e.preventDefault(); say('Checking…');
    say(await open($('#code').value.trim()) ? '' : "That code didn't work.");
  };
  $('#signout').onclick = () => { code = ''; lsDel('myCloudCode'); $('#code').value = ''; say(''); setUnlocked(false); };
  const saved = lsGet('myCloudCode');
  if (saved) { say('Opening…'); open(saved).then(ok => { if (!ok) { lsDel('myCloudCode'); say(''); } else say(''); }); }
}
