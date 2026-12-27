{
/* ห้องเรียนออนไลน์ — หน้าเว็บ (ครู + นักเรียน) */
const CFG = window.APP_CONFIG || {};
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const main = $('#main');
const ST = { present: 'มา', late: 'สาย', sick: 'ป่วย', leave: 'กิจ', absent: 'ขาด' };
const ST_FULL = { present: 'เข้าเรียน', late: 'มาสาย', sick: 'ลาป่วย', leave: 'ลากิจ', absent: 'ขาดเรียน' };
const KEYS = Object.keys(ST);
/* มาสคอตสามเณรน้อยพนมมือ (วาดเอง) โผล่เหนือการ์ด */
const MASCOT = `<svg class="mascot" viewBox="0 0 110 76" aria-hidden="true"><g stroke="#221c15" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">
<path d="M14 78c3-17 20-26 41-26s38 9 41 26z" fill="#f39a2e"/><path d="M38 55c10 6 20 14 28 23" fill="none" stroke="#c46a10"/><path d="M71 54c-4 4-6 9-6 15" fill="none" stroke="#c46a10"/>
<circle cx="28" cy="35" r="6" fill="#f5d2b0"/><circle cx="82" cy="35" r="6" fill="#f5d2b0"/>
<circle cx="55" cy="32" r="26" fill="#f5d2b0"/><path d="M29.5 29a26 26 0 0 1 51 0c-7-7-16-10-25.5-10S36.5 22 29.5 29z" fill="#c9ad8c" opacity=".45" stroke="none"/>
<path d="M44 34q4-4 8 0M58 34q4-4 8 0" fill="none"/><path d="M50 43q5 4 10 0" fill="none"/>
<path d="M55 78V60c-3-1-6 2-6 6v12zM55 78V60c3-1 6 2 6 6v12z" fill="#f5d2b0"/></g>
<ellipse cx="40" cy="41" rx="5" ry="3" fill="#ffb3c4"/><ellipse cx="70" cy="41" rx="5" ry="3" fill="#ffb3c4"/></svg>`;
const ICON = {
  att: '<svg viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 9l2 2 4-4M8 15h8"/></svg>',
  hist: '<svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/></svg>',
  work: '<svg viewBox="0 0 24 24"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/></svg>',
  more: '<svg viewBox="0 0 24 24"><circle cx="6" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="18" cy="12" r="1.5"/></svg>',
  ppl: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><circle cx="17" cy="9" r="2.6"/><path d="M17 14.5c2.4 0 4 1.5 4.6 4"/></svg>',
  mem: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="9" cy="11" r="2.2"/><path d="M5.8 16c.6-1.6 1.7-2.4 3.2-2.4s2.6.8 3.2 2.4M15 10h3M15 14h3"/></svg>',
  stat: '<svg viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  dash: '<svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 9 9h-9z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15z"/></svg>'
};
const S = { me: null, line: null, D: null, view: '', att: {}, hist: {}, work: { tab: 'active', subject: '' }, grade: {}, stat: {}, ppl: {}, stu: { view: 'work' } };

/* ---------- เครื่องมือ ---------- */
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2600); }
function today() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function thDate(d, withTime) {
  if (!d) return '-';
  const x = /^\d{4}-\d{2}-\d{2}$/.test(d) ? new Date(d + 'T00:00:00') : new Date(d);
  if (isNaN(x)) return '-';
  const o = { day: 'numeric', month: 'short' }; if (x.getFullYear() !== new Date().getFullYear()) o.year = '2-digit';
  return x.toLocaleDateString('th-TH', o) + (withTime ? ' ' + x.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }) : '');
}
function toInput(iso) { if (!iso) return ''; const d = new Date(iso); if (isNaN(d)) return ''; const p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; }
/* ช่องวันเวลาของเบราว์เซอร์แสดงตามภาษาเครื่อง (อาจเป็น mm/dd AM/PM) จึงเขียนวันที่แบบไทยกำกับไว้ใต้ช่อง */
function thLong(v) {
  const d = new Date(v); if (!v || isNaN(d)) return '';
  return d.toLocaleDateString('th-TH', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + ' เวลา ' + d.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', hour12: false }) + ' น.';
}
function thDates(root) {
  $$('input[type=datetime-local]', root).forEach(inp => {
    let n = inp.nextElementSibling; if (!n || !n.classList.contains('thd')) { n = document.createElement('div'); n.className = 'thd small'; inp.after(n); }
    const up = () => { n.textContent = thLong(inp.value) || 'ยังไม่กำหนด'; }; up(); inp.addEventListener('input', up); inp.addEventListener('change', up);
  });
}
function fromInput(v) { return v ? new Date(v).toISOString() : ''; }
const truthy = v => v === true || v === 'true' || v === 'TRUE';
const num = v => { const n = Number(v); return isFinite(n) ? n : 0; };
const byId = (t, id) => (S.D[t] || []).find(x => String(x.id) === String(id));
const nameOf = (t, id) => (byId(t, id) || {}).name || '-';
function classStudents(cid) {
  return S.D.students.filter(s => s.class_id === cid && truthy(s.active === '' ? true : s.active))
    .sort((a, b) => (num(a.no) - num(b.no)) || String(a.id).localeCompare(String(b.id)));
}
/* ---------- วิชาแยกตามระดับชั้น ----------
 * รหัสวิชาไทย: ตัวเลขหลักแรก 1 = ประถม, 2 = ม.ต้น, 3 = ม.ปลาย ส่วนหลักที่สอง = ปีที่ (ท21102 → ม.1, ท31102 → ม.4)
 * ชื่อห้อง: "ม.1 สวนดอก", "ม.1/2", "ป.3" */
function subLevel(x) {
  const m = /^\D*(\d)(\d)/.exec(String(x && x.code || '')); if (!m) return '';
  const a = +m[1], b = +m[2];
  if (a === 1 && b >= 1 && b <= 6) return 'p' + b;
  if (a === 2 && b >= 1 && b <= 3) return 'm' + b;
  if (a === 3 && b >= 1 && b <= 3) return 'm' + (b + 3);
  return '';
}
function classLevel(cid) {
  const n = String(((S.D.all_classes || []).find(c => c.id === cid) || byId('classes', cid) || {}).name || ''), m = /(ม|ป)\.?\s*(\d)/.exec(n);
  return m ? (m[1] === 'ม' ? 'm' : 'p') + m[2] : '';
}
const lvLabel = l => l ? (l[0] === 'm' ? 'ม.' : 'ป.') + l.slice(1) : 'ไม่ระบุชั้น';
/* ชื่อเล่นในตาราง: ตัดคำนำหน้าและนามสกุล เหลือชื่อจริง (ตารางแคบบนมือถือ) */
/* ชื่อสั้นของครู: ชื่อเล่น -> "ครูโอ๋" (พระ/สามเณร/ครู ใช้ตามที่กรอก), ไม่มีชื่อเล่นใช้ชื่อจริงแบบย่อ */
function teaName(m) {
  m = m || {};
  const nk = String(m.nickname || '').trim();
  if (nk) {
    if (/^(ครู|พระ|พอ\.|พม\.|พ\.อ\.|พ\.ม\.|สามเณร|หลวง|อาจารย์|ผอ)/.test(nk)) return nk;
    const fu = String(m.full_name || '').trim(), ab = /^(พม\.|พอ\.|พ\.ม\.|พ\.อ\.)/.exec(fu);
    return (ab ? ab[1] : /^(พระ|หลวง)/.test(fu) ? 'พอ.' : 'ครู') + nk;
  }
  const fn = String(m.full_name || '').trim().split(/\s+/);
  return (/^(สามเณร|พระมหา|พระ|นาย|นางสาว|นาง|ครู)$/.test(fn[0]) && fn[1] ? fn[0] + ' ' + fn[1] : fn[0]) || m.display_name || '';
}
function nameEditor(m) {
  const self = m.id === S.me.id;
  modal(`<h2>${self ? 'แก้ชื่อของฉัน' : 'แก้ชื่อครู'}</h2>
    <label class="f" for="neF">ชื่อ-สกุล</label><input id="neF" value="${esc(m.full_name || '')}" maxlength="120" placeholder="เช่น นางสาวจันทร์จิรา เบ็ญจวรรณ">
    <label class="f" for="neN" style="margin-top:10px">ชื่อเล่น</label><input id="neN" value="${esc(m.nickname || '')}" maxlength="40" placeholder="เช่น โอ๋ (ไม่ต้องพิมพ์คำว่าครู)">
    <p class="muted small" id="neP" style="margin:8px 0 0"></p>
    <div class="bar" style="margin-top:14px"><button class="btn" data-close>ยกเลิก</button><button class="btn pri" id="neOk">บันทึก</button></div>`);
  const prev = () => { $('#neP').textContent = 'ชื่อที่แสดงในเว็บและบอท: ' + (teaName({ full_name: $('#neF').value, nickname: $('#neN').value.replace(/^ครู\s*/, '') }) || '-'); };
  $('#neF').oninput = prev; $('#neN').oninput = prev; prev();
  $('#neOk').onclick = e => run(e.currentTarget, async () => {
    const r = await api('saveName', { id: m.id, full_name: $('#neF').value, nickname: $('#neN').value });
    if (self) { S.me = Object.assign({}, S.me, r); renderWho(); }
    if (S.D && S.D.members) { const i = S.D.members.findIndex(x => x.id === r.id); if (i >= 0) S.D.members[i] = r; }
    closeModal(); toast('บันทึกชื่อแล้ว');
    if (S.view === 'mem' && $('.memgrp')) vMem();
  }, 'กำลังบันทึก…');
}
function firstName(st) {
  const t = String(st.full_name || '').trim().replace(/^(สามเณร|พระมหา|พระ|เด็กชาย|เด็กหญิง|ด\.ช\.|ด\.ญ\.|นางสาว|นาย|นาง|น\.ส\.)\s*/, '').split(/\s+/)[0];
  return t || st.full_name || '';
}
const subLabel = x => x ? x.name + (x.code ? ` (${x.code})` : '') : '-';
/* วิชาของห้องนี้ = ระดับชั้นตรงกัน หรือมีครูสอนวิชานั้นในห้องนี้ */
function subjectsFor(cid, list) {
  list = list || S.D.subjects;
  const lv = classLevel(cid), taught = new Set((S.D.teaching || []).filter(t => t.class_id === cid).map(t => t.subject_id));
  const main = list.filter(x => taught.has(x.id) || (lv && subLevel(x) === lv));
  return { main, rest: list.filter(x => !main.includes(x)) };
}
function subOpts(list, sel, empty, cid) {
  const o = x => `<option value="${esc(x.id)}" ${String(x.id) === String(sel) ? 'selected' : ''}>${esc(subLabel(x))}</option>`;
  const grp = (label, xs) => xs.length ? `<optgroup label="${esc(label)}">${xs.map(o).join('')}</optgroup>` : '';
  let html = empty ? `<option value="">${esc(empty)}</option>` : '';
  if (cid) {
    const f = subjectsFor(cid, list);
    if (f.main.length && f.rest.length) return html + grp('วิชาของ ' + nameOf('classes', cid), f.main) + grp('วิชาชั้นอื่น', f.rest);
    return html + list.map(o).join('');
  }
  const lvs = [...new Set(list.map(subLevel))];
  if (lvs.length < 2) return html + list.map(o).join('');
  const order = l => l ? (l[0] === 'p' ? 0 : 10) + +l.slice(1) : 99;
  return html + lvs.sort((a, b) => order(a) - order(b)).map(l => grp(lvLabel(l), list.filter(x => subLevel(x) === l))).join('');
}
/* ย้ายห้องแล้ว ให้วิชาตามไปด้วย: ชื่อเดียวกันในชั้นใหม่ หรือวิชาแรกของชั้นนั้น */
function subGroups(list) {
  const lvs = [...new Set(list.map(subLevel))];
  if (lvs.length < 2) return [{ label: '', items: list }];
  const order = l => l ? (l[0] === 'p' ? 0 : 10) + +l.slice(1) : 99;
  return lvs.sort((a, b) => order(a) - order(b)).map(l => ({ label: lvLabel(l), items: list.filter(x => subLevel(x) === l) }));
}
function followSubject(st) {
  if (!st.subject_id) return;
  const f = subjectsFor(st.class_id);
  if (!f.main.length || f.main.some(x => x.id === st.subject_id)) return;
  const cur = byId('subjects', st.subject_id), same = cur && f.main.find(x => x.name === cur.name);
  st.subject_id = (same || f.main[0]).id;
}
function opts(list, sel, empty) { return (empty ? `<option value="">${esc(empty)}</option>` : '') + list.map(x => `<option value="${esc(x.id)}" ${String(x.id) === String(sel) ? 'selected' : ''}>${esc(x.name)}</option>`).join(''); }
function safeUrl(u) { u = String(u || ''); return /^https:\/\//i.test(u) || /^data:(image|audio)\//i.test(u) ? u : ''; }
const isAudio = f => /^audio\//.test(f.mime || '') || /\.(m4a|mp3|wav|aac|ogg|oga|opus|webm|amr|3gp)$/i.test(f.name || '');
/* เล่นเสียงในหน้า: ไฟล์บน Drive ใช้ตัวเล่นของ Drive, เดโมใช้ data URL */
function audioHtml(f) {
  const u = safeUrl(f.url);
  const player = /^data:audio\//.test(u) ? `<audio controls preload="none" src="${esc(u)}"></audio>`
    : f.id ? `<iframe src="https://drive.google.com/file/d/${encodeURIComponent(f.id)}/preview" title="${esc(f.name)}" loading="lazy" allow="autoplay"></iframe>` : '';
  return `<div class="aud"><div class="aud-h">🎧 ${esc(f.name)}${u ? ` <a class="small" href="${esc(u)}" target="_blank" rel="noopener">เปิด</a>` : ''}</div>${player}</div>`;
}
function fileThumb(f) {
  if (!/^image\//.test(f.mime || '')) return '';
  if (/^data:image\//.test(f.url || '')) return f.url;
  return f.id ? 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(f.id) + '&sz=w1200' : '';
}
function filesHtml(files, big) {
  files = files || []; if (!files.length) return '';
  const imgs = files.filter(fileThumb), auds = files.filter(f => !fileThumb(f) && isAudio(f)), rest = files.filter(f => !fileThumb(f) && !isAudio(f));
  return (auds.length ? `<div class="auds">${auds.map(audioHtml).join('')}</div>` : '') + (imgs.length ? `<div class="${big ? 'viewer' : 'thumbs'}">${imgs.map(f => `<a href="${esc(safeUrl(f.url))}" target="_blank" rel="noopener"><img src="${esc(fileThumb(f))}" alt="${esc(f.name)}" loading="lazy"></a>`).join('')}</div>` : '') +
    (rest.length ? `<div class="files" style="margin-top:8px">${rest.map(f => `<a class="f" href="${esc(safeUrl(f.url))}" target="_blank" rel="noopener">📄 ${esc(f.name)}</a>`).join('')}</div>` : '');
}
function linksHtml(links) { return (links || []).map(u => safeUrl(u) || /^http:\/\//.test(u) ? `<div><a href="${esc(u)}" target="_blank" rel="noopener">${esc(u)}</a></div>` : '').join(''); }
function modal(html) { $('#modalBody').innerHTML = html; $('#modal').hidden = false; const f = $('#modalBody input,#modalBody textarea,#modalBody select'); if (f) f.focus(); }
function closeModal() { $('#modal').hidden = true; $('#modalBody').innerHTML = ''; }
$('#modal').addEventListener('click', e => { if ($('#modalBody [aria-busy=true]')) return; if (e.target.id === 'modal' || e.target.closest('[data-close]')) closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#modal').hidden) closeModal(); });

/* ---------- เชื่อมต่อหลังบ้าน ---------- */
async function api(action, payload) {
  if (S.termView && OLDTERM_OK.indexOf(action) < 0) throw new Error('กำลังดูภาคเรียนเก่า (ดูอย่างเดียว) กด "กลับภาคเรียนปัจจุบัน" ก่อนบันทึก');
  if (window.DEMO_BACKEND) {
    net(true);
    try { await new Promise(r => setTimeout(r, window.DEMO_DELAY || 0)); return await window.DEMO_BACKEND(action, payload, S.viewAs); }
    finally { net(false); if (window.DEMO_META) applyMeta(window.DEMO_META(), action); }
  }
  const token = window.liff && liff.getIDToken();
  let j;
  net(true);
  try {
    const r = await fetch(CFG.API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action, payload, token, view_as: S.viewAs || undefined }) });
    j = await r.json();
  } catch (e) { throw new Error('เชื่อมต่อไม่ได้ ตรวจสอบอินเทอร์เน็ตแล้วลองใหม่'); }
  finally { net(false); }
  applyMeta(j.meta, action);
  if (!j.ok) {
    if (/หมดอายุ/.test(j.error) && window.liff) { liff.logout(); liff.login({ redirectUri: location.href }); }
    throw new Error(j.error);
  }
  return j.data;
}
/* ---------- ตัวแสดงสถานะกำลังโหลด ----------
 * 1) แถบวิ่งบนสุดของจอ: ขึ้นทุกครั้งที่คุยกับหลังบ้าน
 * 2) ปุ่ม: หมุน + ข้อความตามงานของปุ่มนั้น และล็อกปุ่มอื่นในแถวเดียวกันกันกดซ้ำ
 * 3) หน้าจอบัง (busy): งานหนัก เช่น ส่งงานพร้อมไฟล์ นำเข้ารายชื่อ บอกขั้นตอนและเตือนถ้าเน็ตช้า */
const SPIN = '<span class="spin" aria-hidden="true"></span>';
const tick = () => new Promise(r => setTimeout(r, 30));
let netN = 0;
function net(on) { netN = Math.max(0, netN + (on ? 1 : -1)); document.body.classList.toggle('net', netN > 0); }
let busyT;
function busy(msg, sub) {
  let el = $('#busy');
  if (!el) {
    el = document.createElement('div'); el.id = 'busy'; el.className = 'busy'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite');
    el.innerHTML = `<div class="busy-card">${MASCOT}<div class="dots" aria-hidden="true"><i></i><i></i><i></i></div><b class="bm"></b><div class="bs muted small"></div><div class="slow small" hidden>สัญญาณช้า ระบบยังทำงานอยู่ อย่าเพิ่งปิดหน้านี้นะ</div></div>`;
    document.body.appendChild(el);
  }
  $('.bm', el).textContent = msg; $('.bs', el).textContent = sub || '';
  if (!el.classList.contains('on')) { $('.slow', el).hidden = true; clearTimeout(busyT); busyT = setTimeout(() => { $('.slow', el).hidden = false; }, 8000); el.classList.add('on'); }
}
function unbusy() { const el = $('#busy'); if (el) el.classList.remove('on'); clearTimeout(busyT); }
function bootScreen(msg) { main.innerHTML = `<div class="boot" role="status">${MASCOT}<div class="dots" aria-hidden="true"><i></i><i></i><i></i></div><b>${esc(msg)}</b><div class="muted small">${esc(CFG.SCHOOL_NAME || '')}</div></div>`; }
const sb = e => e.submitter || $('button:not([type=button])', e.target);
/* run(ปุ่ม, งาน, 'ข้อความตอนโหลด' หรือ { label, overlay, sub }) */
async function run(btn, fn, opt) {
  opt = typeof opt === 'string' ? { label: opt } : (opt || {});
  if (btn && btn._busy) return new Promise(() => {});
  const isBtn = btn && btn.tagName === 'BUTTON';
  const grp = isBtn ? btn.closest('.bar,form,.tbl-actions') : null;
  const others = grp ? $$('button', grp).filter(b => b !== btn && !b.disabled) : [];
  if (btn) {
    btn._busy = true; btn.disabled = true; btn.setAttribute('aria-busy', 'true');
    if (isBtn) { btn._h = btn.innerHTML; btn.style.minWidth = btn.offsetWidth + 'px'; btn.innerHTML = SPIN + esc(opt.label || 'กำลังบันทึก…'); }
  }
  others.forEach(b => b.disabled = true);
  if (opt.overlay) busy(opt.overlay === true ? (opt.label || 'กำลังโหลด…') : opt.overlay, opt.sub);
  try { return await fn(); } catch (e) { toast(e.message || String(e)); throw e; }
  finally {
    if (opt.overlay) unbusy();
    others.forEach(b => b.disabled = false);
    if (btn) {
      btn._busy = false; btn.removeAttribute('aria-busy');
      if (btn.isConnected) { btn.disabled = false; if (isBtn) { btn.innerHTML = btn._h; btn.style.minWidth = ''; } }
    }
  }
}
async function reload() {
  const p = isAdmin() && S.mine && !S.viewing ? { mine: true } : {};
  if (S.termView) p.term_id = S.termView;
  S.D = await api('bootstrap', p);
  if (S.termView && S.D.term && S.D.term.current) S.termView = '';
  drawTermBar();
}
const OLDTERM_OK = ['bootstrap', 'me', 'studentHome', 'testStatus'];

/* ---------- สถานะระบบจากหลังบ้าน: โหมดทดสอบ + รอบการรีเซ็ต ---------- */
function applyMeta(m, action) {
  if (!m) return;
  S.test = m.test && m.test.on ? m.test : null; document.body.classList.toggle('testing', !!S.test);
  let b = $('#testPill');
  if (S.test && !b) { b = document.createElement('div'); b.id = 'testPill'; b.className = 'testpill'; b.setAttribute('role', 'note'); b.textContent = '🧪 โหมดทดสอบ'; b.title = 'โหมดทดสอบ · ข้อมูลจะถูกล้างเมื่อจบการทดสอบ'; document.body.appendChild(b); }
  if (b) b.hidden = !S.test;
  const ep = m.epoch || '';
  if (S.epoch != null && S.epoch !== ep && !/^test/.test(action || '')) {
    toast('แอดมินรีเซ็ตข้อมูลระบบแล้ว กำลังโหลดใหม่…');
    setTimeout(() => location.reload(), 1600);
  }
  S.epoch = ep;
}

/* ---------- ไฟล์: ย่อรูป / อ่าน base64 ---------- */
function readB64(file) { return new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = no; r.readAsDataURL(file); }); }
async function packFile(file) {
  if (/^image\/(jpeg|png|webp|heic|heif)/.test(file.type) || /\.(jpe?g|png|webp)$/i.test(file.name)) {
    try {
      const bmp = await createImageBitmap(file);
      const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
      const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
      c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
      const data = c.toDataURL('image/jpeg', 0.82).split(',')[1];
      return { name: file.name.replace(/\.\w+$/, '') + '.jpg', mime: 'image/jpeg', data };
    } catch (e) { /* ใช้ไฟล์เดิม */ }
  }
  if (file.size > 10 * 1024 * 1024) throw new Error('ไฟล์ ' + file.name + ' ใหญ่เกิน 10MB');
  return { name: file.name, mime: file.type || 'application/octet-stream', data: await readB64(file) };
}
async function packAll(input, onStep) {
  const out = [], list = Array.from(input.files || []).slice(0, 10);
  for (let i = 0; i < list.length; i++) { if (onStep) onStep(i + 1, list.length, list[i].name); out.push(await packFile(list[i])); }
  return out;
}

/* ---------- Excel ---------- */
async function saveXlsx(filename, sheets) {
  if (!window.XLSX) return toast('โหลดตัวสร้าง Excel ไม่สำเร็จ');
  const wb = XLSX.utils.book_new();
  sheets.forEach(s => { const ws = XLSX.utils.aoa_to_sheet(s.rows); ws['!cols'] = s.rows[0].map((_, i) => ({ wch: i < 3 ? 18 : 10 })); XLSX.utils.book_append_sheet(wb, ws, s.name.slice(0, 31)); });
  const data = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  if (window.DEMO_SAVE) return window.DEMO_SAVE(filename, blob);
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}

/* ================= เริ่มระบบ ================= */
async function boot() {
  try {
    if (!window.DEMO_BACKEND) {
      if (!window.liff) throw new Error('โหลด LINE SDK ไม่สำเร็จ ลองเปิดใหม่');
      bootScreen('กำลังเชื่อมต่อ LINE…');
      await liff.init({ liffId: CFG.LIFF_ID });
      if (!liff.isLoggedIn()) { liff.login({ redirectUri: location.href }); return; }
    }
    bootScreen('กำลังตรวจสอบบัญชี…');
    if ($('#clsWrap')) $('#clsWrap').remove();
    let r;
    try { r = await api('me'); }
    catch (e) { if (S.viewAs) { setViewAs(null); toast('เปิดมุมมองนั้นไม่ได้ กลับเป็นแอดมินแล้ว'); r = await api('me'); } else throw e; }
    S.me = r.member; S.line = r.line; S.meta = r; S.viewing = r.viewing || null;
    S.mine = false; try { S.mine = !!(S.me && localStorage.getItem('mine-' + S.me.id)); } catch (e) {}
    drawViewBar();
    renderWho();
    if (!S.me) return viewRegister();
    if (S.me.role === 'pending') return viewPending();
    if (S.me.role === 'blocked') { main.innerHTML = '<div class="card empty">บัญชีนี้ถูกระงับ ติดต่อแอดมิน</div>'; return; }
    if (S.me.role === 'student') return studentApp();
    bootScreen('กำลังโหลดข้อมูลห้องเรียน…');
    await reload();
    teacherApp();
  } catch (e) {
    main.innerHTML = `<div class="card"><h2>เปิดระบบไม่สำเร็จ</h2><p class="muted">${esc(e.message || e)}</p><button class="btn pri" onclick="location.reload()">ลองอีกครั้ง</button></div>`;
  }
}
function renderWho() {
  const l = (S.viewing ? {} : S.line) || {}, roleTh = { admin: 'แอดมิน', teacher: 'ครู', student: 'นักเรียน', pending: 'รออนุมัติ' };
  const h = new Date().getHours(), greet = h < 12 ? 'สวัสดีตอนเช้า' : h < 16 ? 'สวัสดีตอนบ่าย' : 'สวัสดีตอนเย็น';
  const name = (S.me && S.me.full_name ? (S.me.role === 'student' ? firstName(S.me) : teaName(S.me)) : '') || l.displayName || '';
  $('#hello').textContent = greet + ' · ' + (CFG.SCHOOL_NAME || 'ห้องเรียนออนไลน์');
  const canEdit = S.me && !S.viewing && (S.me.role === 'teacher' || S.me.role === 'admin');
  $('#appTitle').innerHTML = esc(name || 'ยินดีต้อนรับ') + (canEdit ? ' <button type="button" class="editname" id="editName" aria-label="แก้ชื่อของฉัน">✏️</button>' : '');
  if ($('#editName')) $('#editName').onclick = () => nameEditor(S.me);
  const d = new Date();
  $('#chips').innerHTML = `<span class="chip pink">${esc(d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short' }))}</span><span class="chip blue">${esc(d.toLocaleDateString('th-TH', { weekday: 'long' }))}</span>` +
    (S.me ? `<span class="chip green">${esc(roleTh[S.me.role] || '')}</span>` : '') +
    (S.me && S.me.role === 'admin' && !S.viewing ? `<button type="button" class="chip out viewbtn" id="viewBtn">👁 สลับมุมมอง</button>` : '');
  if ($('#viewBtn')) $('#viewBtn').onclick = viewPicker;
  if (S.D) drawTermBar();
  $('#who').innerHTML = safeUrl(l.pictureUrl) ? `<img src="${esc(l.pictureUrl)}" alt="">` : esc((name.trim()[0]) || '?');
}

/* ---------- สลับมุมมอง (แอดมินดูเป็นครู/นักเรียน แบบดูอย่างเดียว) ---------- */
try { S.viewAs = JSON.parse(sessionStorage.getItem('viewAs') || 'null'); } catch (e) { S.viewAs = null; }
function setViewAs(v) { S.viewAs = v; try { v ? sessionStorage.setItem('viewAs', JSON.stringify(v)) : sessionStorage.removeItem('viewAs'); } catch (e) {} }
function reboot(msg) { closeModal(); $('#tabs').hidden = true; $('#bnav').hidden = true; bootScreen(msg); (window.APP_BOOT || boot)(); }
function drawViewBar() {
  let b = $('#viewBar');
  if (!S.viewing) { if (b) b.remove(); document.body.classList.remove('viewing'); return; }
  if (!b) { b = document.createElement('div'); b.id = 'viewBar'; b.className = 'viewbar'; document.body.insertBefore(b, $('header.top')); }
  const rt = { teacher: 'ครู', admin: 'แอดมิน', student: 'นักเรียน' }[S.viewing.role] || '';
  b.innerHTML = `<span>👁 กำลังดูในมุมมองของ <b>${esc(S.viewing.name)}</b> (${rt}) · ดูอย่างเดียว บันทึกไม่ได้</span><button type="button" class="btn sm" id="viewExit">กลับเป็นแอดมิน</button>`;
  document.body.classList.add('viewing');
  $('#viewExit').onclick = () => { setViewAs(null); reboot('กำลังกลับเป็นแอดมิน…'); };
}
/* ---------- ภาคเรียน ---------- */
function drawTermBar() {
  const D = S.D || {}, t = D.term || {};
  const chips = $('#chips');
  if (chips && S.me && (S.me.role === 'teacher' || S.me.role === 'admin')) {
    let c = $('#termBtn');
    if (!c) { c = document.createElement('button'); c.type = 'button'; c.id = 'termBtn'; c.className = 'chip out yellow'; chips.insertBefore(c, $('#viewBtn')); c.onclick = termPicker; }
    c.textContent = '📅 ' + (t.name ? 'เทอม ' + t.name : (isAdmin() ? 'ตั้งภาคเรียน' : 'ภาคเรียน'));
  }
  let b = $('#termBar');
  if (!S.termView || t.current !== false) { if (b) b.remove(); document.body.classList.remove('oldterm'); return; }
  if (!b) { b = document.createElement('div'); b.id = 'termBar'; b.className = 'viewbar termbar'; document.body.insertBefore(b, $('header.top')); }
  b.innerHTML = `<span>📅 กำลังดูภาคเรียน <b>${esc(t.name)}</b> (ปิดแล้ว) · ดูอย่างเดียว บันทึกไม่ได้</span><button type="button" class="btn sm" id="termExit">กลับภาคเรียนปัจจุบัน</button>`;
  document.body.classList.add('oldterm');
  $('#termExit').onclick = e => switchTerm('', e.currentTarget);
}
function switchTerm(id, btn) {
  return run(btn, async () => {
    S.termView = id; await reload(); initStates(); closeModal();
    toast(S.termView ? 'กำลังดูภาคเรียน ' + S.D.term.name : 'กลับภาคเรียนปัจจุบันแล้ว');
    go(S.view === 'grade' ? 'work' : S.view || 'att');
  }, { label: 'กำลังโหลด…', overlay: 'Loading...' });
}
function termPicker() {
  const D = S.D || {}, ts = (D.terms || []).slice().reverse(), cur = ts.find(t => t.current), admin = isAdmin() && !S.viewing;
  modal(`<h2>ภาคเรียน</h2>
    ${cur ? `<p>ภาคเรียนปัจจุบัน <span class="chip yellow">${esc(cur.name)}</span></p>` : '<p class="warnbox small">ยังไม่ได้ตั้งภาคเรียน ข้อมูลที่มีอยู่ตอนนี้จะถูกนับเป็นภาคเรียนแรกเมื่อแอดมินตั้งชื่อ</p>'}
    ${ts.length > 1 ? `<label class="f" for="tmSel">ดูข้อมูลภาคเรียน</label><select id="tmSel">${ts.map(t => `<option value="${esc(t.current ? '' : t.id)}" ${String((S.termView || '')) === String(t.current ? '' : t.id) ? 'selected' : ''}>${esc(t.name)}${t.current ? ' (ปัจจุบัน)' : ' (ดูอย่างเดียว)'}</option>`).join('')}</select>
      <button type="button" class="btn" id="tmGo" style="margin-top:10px;width:100%">เปิดดู</button>` : ''}
    ${admin ? `<div class="sep" style="margin:16px 0 10px;border-top:2px dashed var(--line)"></div>
      <button type="button" class="btn acc" id="tmNew" style="width:100%">${cur ? '➕ ขึ้นภาคเรียนใหม่ / เลื่อนชั้น' : '➕ ตั้งภาคเรียนแรก'}</button>
      <button type="button" class="btn" id="tmTeach" style="width:100%;margin-top:10px">👩‍🏫 จัดครูประจำวิชา (ทีละห้อง)</button>` : ''}
    <div class="bar" style="margin-top:14px"><button class="btn" data-close>ปิด</button></div>`);
  if ($('#tmGo')) $('#tmGo').onclick = e => switchTerm($('#tmSel').value, e.currentTarget);
  if ($('#tmNew')) $('#tmNew').onclick = () => { if (S.termView) return toast('กลับภาคเรียนปัจจุบันก่อน'); termWizard(); };
  if ($('#tmTeach')) $('#tmTeach').onclick = () => { if (S.termView) return toast('กลับภาคเรียนปัจจุบันก่อน'); classTeachEditor(S.cls); };
}
/* ชื่อห้องชั้นถัดไป: "ม.1 สวนดอก" -> "ม.2 สวนดอก", "ม.1/2" -> "ม.2/2" */
function nextClassId(c, cls) {
  const m = /(ม|ป)\.?\s*(\d)/.exec(String(c.name || '')); if (!m) return '';
  const n = +m[2], lastLv = m[1] === 'ม' ? 6 : 6;
  if (n >= lastLv) return 'grad';
  const want = String(c.name).replace(m[0], m[0].replace(m[2], String(n + 1)));
  const hit = cls.find(x => x.name === want); if (hit) return hit.id;
  return '';
}
function termWizard() {
  const D = S.D, cur = (D.terms || []).find(t => t.current);
  const cls = (D.all_classes || D.classes || []).filter(c => !truthy(c.archived));
  const cnt = cid => (D.students || []).filter(s => s.class_id === cid && truthy(s.active === '' ? true : s.active)).length;
  const guess = (() => { if (!cur) return ''; const m = /^(\d)\/(\d{4})$/.exec(cur.name || ''); if (!m) return ''; return m[1] === '1' ? '2/' + m[2] : '1/' + (+m[2] + 1); })();
  if (!cur) {
    modal(`<h2>ตั้งภาคเรียนแรก</h2><p class="muted small">ตั้งชื่อภาคเรียนปัจจุบัน ข้อมูลที่มีอยู่ทั้งหมด (เช็คชื่อ งาน ตารางสอน) จะเป็นของภาคเรียนนี้ ไม่มีอะไรถูกย้ายหรือลบ</p>
      <label class="f" for="twN">ชื่อภาคเรียน</label><input id="twN" placeholder="เช่น 2/2569" value="${esc((cls[0] || {}).term || '')}">
      <div class="bar" style="margin-top:14px"><button class="btn" data-close>ยกเลิก</button><button class="btn pri" id="twOk">ตั้งภาคเรียน</button></div>`);
    $('#twOk').onclick = e => run(e.currentTarget, async () => { await api('startTerm', { name: $('#twN').value }); await reload(); closeModal(); toast('ตั้งภาคเรียนแล้ว'); go(S.view || 'att'); }, 'กำลังบันทึก…');
    return;
  }
  let mode = guess && guess[0] === '1' ? 'year' : 'semester';
  const mapOpts = c => { const g = nextClassId(c, cls); return `<option value="" ${g === '' ? 'selected' : ''}>อยู่ห้องเดิม</option>` + cls.filter(x => x.id !== c.id).map(x => `<option value="${esc(x.id)}" ${g === x.id ? 'selected' : ''}>ย้ายไป ${esc(x.name)}</option>`).join('') + `<option value="grad" ${g === 'grad' ? 'selected' : ''}>🎓 จบการศึกษา</option>`; };
  modal(`<h2>ขึ้นภาคเรียนใหม่</h2><p class="muted small">ภาคเรียนปัจจุบัน <b>${esc(cur.name)}</b> จะถูกปิดไว้ ข้อมูลเดิมไม่หาย ยังเปิดดูย้อนหลังได้ (ดูอย่างเดียว)</p>
    <label class="f" for="twN">ชื่อภาคเรียนใหม่</label><input id="twN" placeholder="เช่น 1/2570" value="${esc(guess)}">
    <label class="f" style="margin-top:10px">แบบไหน</label>
    <div class="seg" id="twMode" role="group"><button type="button" data-m="semester">เทอมถัดไป</button><button type="button" data-m="year">ปีใหม่ เลื่อนชั้น</button></div>
    <div id="twMap" style="margin-top:10px"></div>
    <label class="chk" style="margin-top:12px"><input type="checkbox" id="twCopy"> คัดลอกตารางสอน (ครูประจำวิชา) จากภาคเรียน ${esc(cur.name)} แล้วค่อยแก้</label>
    <p class="muted small">ถ้าไม่คัดลอก ครูทุกคนจะยังไม่มีห้องที่สอน จนกว่าแอดมินจะจัดครูประจำวิชาใหม่</p>
    <label class="chk" style="margin-top:8px"><input type="checkbox" id="twOk1"> เข้าใจแล้ว ภาคเรียน ${esc(cur.name)} จะแก้ไขไม่ได้อีก</label>
    <p class="muted small">แนะนำ: ลองใน "โหมดทดสอบ" (หน้าสมาชิก) ก่อนได้ ล้างกลับได้ทั้งหมด</p>
    <div class="bar" style="margin-top:14px"><button class="btn" data-close>ยกเลิก</button><button class="btn pri" id="twOk" disabled>เริ่มภาคเรียนใหม่</button></div>`);
  const draw = () => {
    $$('#twMode button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === mode));
    $('#twCopy').checked = mode === 'semester';
    $('#twMap').innerHTML = mode === 'year' ? `<p class="muted small">นักเรียนแต่ละห้องจะไปอยู่ห้องไหน (ระบบเดาจากชื่อห้องให้แล้ว ตรวจอีกครั้ง) นักเรียนรายคนที่ซ้ำชั้นหรือย้ายออก แก้ทีหลังได้ที่หน้า "ห้องและนักเรียน"</p>
      <div class="scrollbox"><table><tbody>${cls.map(c => `<tr><td><b>${esc(c.name)}</b> <span class="muted small">${cnt(c.id)} คน</span></td><td class="right"><select data-map="${esc(c.id)}" style="width:auto;max-width:48vw">${mapOpts(c)}</select></td></tr>`).join('')}</tbody></table></div>` : '<p class="muted small">นักเรียนอยู่ห้องเดิม เริ่มเช็คชื่อและสั่งงานของเทอมใหม่</p>';
  };
  draw();
  $('#twMode').onclick = e => { const b = e.target.closest('button[data-m]'); if (b) { mode = b.dataset.m; draw(); } };
  $('#twOk1').onchange = e => { $('#twOk').disabled = !e.target.checked; };
  $('#twOk').onclick = e => run(e.currentTarget, async () => {
    const class_map = {}; $$('#twMap select[data-map]').forEach(s => { class_map[s.dataset.map] = s.value; });
    const r = await api('startTerm', { name: $('#twN').value, mode, class_map, copy_teaching: $('#twCopy').checked });
    S.termView = ''; await reload(); initStates(); closeModal();
    toast(`เริ่มภาคเรียน ${r.term.name} แล้ว` + (mode === 'year' ? ` · เลื่อนชั้น ${r.moved} คน · จบ ${r.graduated} คน` : '') + (r.copied ? ` · คัดลอกตารางสอน ${r.copied} รายการ` : ''));
    if (!r.copied) classTeachEditor(S.cls); else go(S.view || 'att');
  }, { label: 'กำลังเริ่มภาคเรียนใหม่…', overlay: 'กำลังขึ้นภาคเรียนใหม่…' });
}
/* จัดครูประจำวิชาทีละห้อง: ห้อง -> แต่ละวิชาเลือกครู (สลับครูได้แค่เปลี่ยนตัวเลือก) */
function classTeachEditor(cid0) {
  const D = S.D, cls = (D.all_classes || D.classes || []).filter(c => !truthy(c.archived)), subs = D.all_subjects || D.subjects || [];
  const teachers = (D.members || []).filter(m => (m.role === 'teacher' || m.role === 'admin') && !m.alias_of);
  let cid = cls.some(c => c.id === cid0) ? cid0 : (cls[0] || {}).id || '';
  modal(`<h2>จัดครูประจำวิชา</h2><p class="muted small">เลือกห้อง แล้วเลือกครูของแต่ละวิชา${D.term && D.term.name ? ' (ภาคเรียน ' + esc(D.term.name) + ')' : ''} ครูจะเห็นเฉพาะห้องและวิชาที่ได้รับ</p>
    <label class="f" for="ctC">ห้อง</label><select id="ctC">${opts(cls, cid)}</select>
    <div id="ctList" style="margin-top:10px"></div>
    <div class="bar" style="margin-top:14px"><button class="btn" data-close>ปิด</button><button class="btn pri" id="ctOk">บันทึกห้องนี้</button></div>`);
  const draw = () => {
    const lv = classLevel(cid), cur = D.teaching.filter(t => t.class_id === cid);
    let list = lv ? subs.filter(x => subLevel(x) === lv) : [];
    if (!list.length) list = subs.slice();
    cur.forEach(t => { if (!list.some(x => x.id === t.subject_id)) { const x = subs.find(y => y.id === t.subject_id); if (x) list.push(x); } });
    $('#ctList').innerHTML = list.length ? `<div class="scrollbox" style="max-height:52vh"><table class="ctt"><tbody>${list.map(x => {
      const has = cur.filter(t => t.subject_id === x.id).map(t => t.teacher_id);
      return `<tr><td><b>${esc(x.name)}</b> <span class="muted small">${esc(x.code || '')}</span>${has.length > 1 ? `<div class="muted small">มีครู ${has.length} คน บันทึกแล้วจะเหลือคนที่เลือก</div>` : ''}</td>
        <td class="right"><select data-sj="${esc(x.id)}" style="width:auto;max-width:46vw"><option value="">— ยังไม่มีครู —</option>${teachers.map(m => `<option value="${esc(m.id)}" ${has[0] === m.id ? 'selected' : ''}>${esc(teaName(m))}${m.nickname ? '' : ''}</option>`).join('')}</select></td></tr>`;
    }).join('')}</tbody></table></div>` : '<p class="muted">ยังไม่มีวิชา เพิ่มวิชาในหน้า "ห้องและนักเรียน" ก่อน</p>';
  };
  draw();
  $('#ctC').onchange = e => { cid = e.target.value; draw(); };
  $('#ctOk').onclick = e => run(e.currentTarget, async () => {
    const pairs = $$('#ctList select[data-sj]').map(s => ({ subject_id: s.dataset.sj, teacher_id: s.value }));
    await api('setClassTeaching', { class_id: cid, pairs });
    await reload(); initStates(); toast('บันทึกครูประจำวิชา ' + nameOf('classes', cid) + ' แล้ว');
    draw();
  }, 'กำลังบันทึก…');
}
function viewPicker() {
  const D = S.D || {}, teachers = (D.members || []).filter(m => (m.role === 'teacher' || m.role === 'admin') && m.id !== S.me.id && !m.alias_of);
  const cls = (D.all_classes || D.classes || []).filter(c => !truthy(c.archived));
  let type = teachers.length ? 'teacher' : 'student', cid = S.cls || (cls[0] || {}).id || '';
  const draw = () => {
    const sts = (D.students || []).filter(x => x.class_id === cid).sort((a, b) => num(a.no) - num(b.no));
    $('#vwBody').innerHTML = type === 'teacher'
      ? (teachers.length ? `<label class="f" for="vwM">ครู</label><select id="vwM">${teachers.map(m => `<option value="${esc(m.id)}">${esc(m.full_name || m.display_name)}${m.nickname ? ' (' + esc(teaName(m)) + ')' : ''}${m.role === 'admin' ? ' (แอดมิน)' : ''} · สอน ${(D.teaching || []).filter(t => t.teacher_id === m.id).length} คู่</option>`).join('')}</select>` : '<p class="muted">ยังไม่มีครูคนอื่นในระบบ</p>')
      : `<div class="row"><div><label class="f" for="vwC">ห้อง</label><select id="vwC">${opts(cls, cid)}</select></div>
         <div><label class="f" for="vwS">นักเรียน</label><select id="vwS">${sts.map(x => `<option value="${esc(x.id)}">${esc(x.no ? x.no + '. ' : '')}${esc(x.full_name)}</option>`).join('')}</select></div></div>${sts.length ? '' : '<p class="muted">ห้องนี้ยังไม่มีนักเรียน</p>'}`;
    $$('#vwT button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === type));
    if ($('#vwC')) $('#vwC').onchange = e => { cid = e.target.value; draw(); };
    $('#vwGo').disabled = type === 'teacher' ? !teachers.length : !sts.length;
  };
  modal(`<h2>👁 สลับมุมมอง</h2><p class="muted">ดูหน้าจอแบบที่ครูหรือนักเรียนคนนั้นเห็นจริง เช่น เช็คว่าครูเห็นห้องและวิชาถูกไหม หรือนักเรียนเห็นงานอะไรบ้าง ระหว่างนี้<b>ดูได้อย่างเดียว บันทึกไม่ได้</b></p>
  <div class="seg" id="vwT" style="margin:8px 0 12px"><button type="button" data-t="teacher">ครู</button><button type="button" data-t="student">นักเรียน</button></div>
  <div id="vwBody"></div>
  <div class="bar" style="margin-top:14px"><button class="btn" data-close>ยกเลิก</button><button class="btn pri" id="vwGo">ดูในมุมมองนี้</button></div>`);
  $('#vwT').onclick = e => { const b = e.target.closest('button'); if (b) { type = b.dataset.t; draw(); } };
  draw();
  $('#vwGo').onclick = () => {
    const v = type === 'teacher' ? { role: 'teacher', id: $('#vwM').value } : { role: 'student', student_id: $('#vwS').value };
    setViewAs(v); reboot('กำลังเปิดมุมมอง…');
  };
}

/* ---------- ลงทะเบียน ---------- */
function viewRegister() {
  const first = S.meta.needsAdmin;
  const hint = new URLSearchParams(location.search).get('c') || '', hintCls = S.meta.classes.find(c => c.id === hint);
  main.innerHTML = `<div class="hero">${MASCOT}<div class="in"><div class="lbl">ลงทะเบียนครั้งแรก</div><h2 style="margin-top:6px">ยินดีต้อนรับ ${esc((S.line || {}).displayName || '')}</h2><p class="muted" style="margin:.3em 0 0">เลือกว่าคุณเป็นนักเรียนหรือครู ทำครั้งเดียวจบ</p></div></div>
  <div class="grid2" style="margin-top:14px">
    <form class="card" id="fStu"><h2>ฉันเป็นนักเรียน</h2><p class="muted small">ใช้รหัสนักเรียนที่ครูนำเข้าไว้ ระบบจะผูกกับ LINE นี้</p>${hintCls ? `<p><span class="chip out yellow">ลงทะเบียนห้อง ${esc(hintCls.name)}</span></p>` : ''}
      <label class="f" for="rSid">รหัสนักเรียน</label><input id="rSid" inputmode="numeric" autocomplete="off" required>
      <label class="f" for="rPin" style="margin-top:10px">รหัสยืนยัน (PIN) ถ้าครูแจ้งไว้</label><input id="rPin" inputmode="numeric" autocomplete="off">
      <button class="btn acc" style="margin-top:14px;width:100%">ยืนยันเป็นนักเรียน</button></form>
    <form class="card" id="fTea"><h2>ฉันเป็นครู</h2><p class="muted small">${first ? 'ยังไม่มีแอดมิน ครูคนแรกที่ลงทะเบียนจะเป็นแอดมินของระบบ' : 'ลงทะเบียนแล้วรอแอดมินอนุมัติ แอดมินจะกำหนดวิชาและห้องที่สอนให้'}</p>
      <label class="f" for="rName">ชื่อ-สกุล</label><input id="rName" required placeholder="เช่น นางสาวจันทร์จิรา เบ็ญจวรรณ">
      <label class="f" for="rNick" style="margin-top:10px">ชื่อเล่น</label><input id="rNick" maxlength="40" placeholder="เช่น โอ๋ (ไม่ต้องพิมพ์คำว่าครู)">
      <button class="btn" style="margin-top:14px;width:100%">ยืนยันเป็นครู</button></form>
  </div>`;
  $('#fStu').onsubmit = e => { e.preventDefault(); run(sb(e), () => api('register', { role: 'student', student_id: $('#rSid').value, pin: $('#rPin').value, class_hint: hintCls ? hint : '' }), 'กำลังลงทะเบียน…').then(boot); };
  $('#fTea').onsubmit = e => { e.preventDefault(); run(sb(e), () => api('register', { role: 'teacher', full_name: $('#rName').value, nickname: $('#rNick').value }), 'กำลังลงทะเบียน…').then(boot); };
}
function viewPending() {
  main.innerHTML = `<div class="card"><h2>รอแอดมินอนุมัติ</h2><p class="muted">ลงทะเบียนแล้ว แอดมินจะตั้งบทบาทให้คุณ เมื่ออนุมัติแล้วกดปุ่มด้านล่าง</p><button class="btn pri" id="again">ตรวจสอบอีกครั้ง</button></div>`;
  $('#again').onclick = boot;
}

/* ================= ฝั่งครู ================= */
const TABS = [['att', 'เช็คชื่อ'], ['hist', 'ประวัติเข้าเรียน'], ['work', 'งาน'], ['stat', 'สถานะงาน'], ['dash', 'สรุป'], ['ppl', 'ห้องและนักเรียน'], ['mem', 'สมาชิก']];
const MORE = { stat: 1, dash: 1, ppl: 1, mem: 1 };
function teacherApp() {
  const nav = $('#tabs'); nav.hidden = false;
  const pend = S.D.members.filter(m => m.role === 'pending').length;
  nav.innerHTML = TABS.filter(t => t[0] !== 'mem' || S.me.role === 'admin').map(t => `<button data-v="${t[0]}">${t[1]}${t[0] === 'mem' && pend ? ' (' + pend + ')' : ''}</button>`).join('');
  nav.onclick = e => { const b = e.target.closest('button[data-v]'); if (b) go(b.dataset.v); };
  const bn = $('#bnav'); bn.hidden = false; bn.className = 'bnav';
  bn.innerHTML = `<button data-v="att">${ICON.att}<span>เช็คชื่อ</span></button><button data-v="hist">${ICON.hist}<span>ประวัติ</span></button>
    <button class="fab" data-v="new" aria-label="สร้างงาน"><i>+</i><span>สร้างงาน</span></button><button data-v="work">${ICON.work}<span>งาน</span></button><button data-v="more">${ICON.more}<span>เพิ่มเติม${pend ? ' •' : ''}</span></button>`;
  bn.onclick = e => {
    const b = e.target.closest('button[data-v]'); if (!b) return;
    if (b.dataset.v === 'new') { if (!needSetup()) { go('work'); editAssignment(null); } return; }
    if (b.dataset.v === 'more') return moreMenu();
    go(b.dataset.v);
  };
  initStates();
  go(needSetup(true) && wide() ? 'ppl' : 'att');
}
const isAdmin = () => !!S.me && S.me.role === 'admin';
/* เห็นทั้งโรงเรียน = แอดมินที่ไม่ได้เลือก "ที่ฉันสอน" */
const wide = () => isAdmin() && !S.mine;
/* คู่ ห้อง+วิชา ที่ครูคนนี้สอน */
function myPairs() {
  return S.D.teaching.filter(t => t.teacher_id === S.me.id && byId('classes', t.class_id) && byId('subjects', t.subject_id))
    .map(t => ({ class_id: t.class_id, subject_id: t.subject_id, label: nameOf('subjects', t.subject_id) + ' · ' + nameOf('classes', t.class_id) }))
    .sort((a, b) => a.label.localeCompare(b.label, 'th'));
}
/* ห้องที่เลือกได้ที่หัวจอ: แอดมิน = ทุกห้อง, ครู = ห้องที่สอน */
function myClasses() { return wide() ? activeClasses() : activeClasses().filter(c => myPairs().some(p => p.class_id === c.id)); }
/* วิชาที่เลือกได้ในห้องนี้: แอดมิน = ทุกวิชา (วิชาของชั้นนี้ขึ้นก่อน), ครู = วิชาที่สอนห้องนี้ */
function teachSubs(cid) { return wide() ? S.D.subjects : S.D.subjects.filter(x => myPairs().some(p => p.class_id === cid && p.subject_id === x.id)); }
function initStates() {
  const cs = myClasses();
  let saved = ''; try { saved = localStorage.getItem('cls-' + S.me.id) || ''; } catch (e) {}
  /* เปิดจากลิงก์ไลน์กลุ่มห้องไหน (?c=) ให้เปิดห้องนั้น ถ้าเป็นห้องที่สอน (ใช้ครั้งแรกที่เปิดเท่านั้น) */
  let hint = ''; if (!S.hintUsed) { S.hintUsed = true; try { hint = new URLSearchParams(location.search).get('c') || ''; } catch (e) {} }
  if (hint && cs.some(c => c.id === hint)) { saved = hint; try { localStorage.setItem('cls-' + S.me.id, hint); } catch (e) {} }
  S.cls = cs.some(c => c.id === saved) ? saved : (cs[0] || {}).id || '';
  S.att = { class_id: S.cls, subject_id: '', date: today(), periods: 1 };
  S.hist = { class_id: S.cls, subject_id: '' }; S.stat = { class_id: S.cls, subject_id: '' }; S.dash = { class_id: S.cls, subject_id: '' }; S.ppl = { class_id: S.cls };
  S.work.subject = '';
  syncCls();
}
function fixSub(st, allowAll) {
  if (allowAll && !st.subject_id) return;
  const subs = teachSubs(st.class_id);
  if (wide() && st.subject_id && byId('subjects', st.subject_id)) { followSubject(st); return; }
  if (subs.some(x => x.id === st.subject_id)) return;
  const cur = byId('subjects', st.subject_id), same = cur && subs.find(x => x.name === cur.name);
  st.subject_id = (same || (wide() && subjectsFor(st.class_id).main[0]) || subs[0] || {}).id || '';
}
function syncCls() {
  if (!myClasses().some(c => c.id === S.cls)) S.cls = (myClasses()[0] || {}).id || '';
  [S.att, S.hist].forEach(st => { st.class_id = S.cls; fixSub(st, false); });
  S.stat.class_id = S.cls; fixSub(S.stat, true);
  if (S.dash) { S.dash.class_id = S.cls; fixSub(S.dash, true); }
  S.ppl.class_id = S.cls;
  if (S.work.subject && !teachSubs(S.cls).some(x => x.id === S.work.subject)) S.work.subject = '';
}
function setCls(cid) { S.cls = cid; try { localStorage.setItem('cls-' + S.me.id, cid); } catch (e) {} syncCls(); }
function drawClsPick() {
  let w = $('#clsWrap');
  if (!w) { w = document.createElement('div'); w.id = 'clsWrap'; w.className = 'clswrap'; $('header.top > div').appendChild(w); }
  const cs = myClasses();
  w.innerHTML = (isAdmin() && !S.viewing ? `<div class="seg mine" id="mineSw" role="group" aria-label="ขอบเขตที่แสดง"><button type="button" data-m="" aria-pressed="${!S.mine}">ทั้งโรงเรียน</button><button type="button" data-m="1" aria-pressed="${!!S.mine}">เฉพาะที่ฉันสอน</button></div>` : '') +
    (cs.length ? `<label class="clspick"><span>ห้อง</span><select id="clsPick" aria-label="เลือกห้อง">${opts(cs, S.cls)}</select></label>` : '');
  if ($('#clsPick')) $('#clsPick').onchange = e => { setCls(e.target.value); go(S.view === 'grade' ? 'work' : S.view); };
  if ($('#mineSw')) $('#mineSw').onclick = e => { const b = e.target.closest('button[data-m]'); if (b && !!b.dataset.m !== !!S.mine) setMine(!!b.dataset.m, b); };
}
function setMine(on, btn) {
  return run(btn, async () => {
    S.mine = on; try { on ? localStorage.setItem('mine-' + S.me.id, '1') : localStorage.removeItem('mine-' + S.me.id); } catch (e) {}
    await reload(); initStates(); toast(on ? 'แสดงเฉพาะห้องและวิชาที่คุณสอน' : 'แสดงทั้งโรงเรียน');
    go(S.view === 'mem' || S.view === 'grade' ? 'att' : S.view || 'att');
  }, { label: 'กำลังสลับ…', overlay: 'Loading...' });
}
/* ตัวเลือกวิชา (ห้องเลือกที่หัวจอแล้ว) */
function pairPicker(st, allSubj) {
  const subs = teachSubs(st.class_id);
  const html = wide() ? subOpts(S.D.subjects, st.subject_id, allSubj ? 'ทุกวิชา' : '', st.class_id)
    : subOpts(subs, st.subject_id, allSubj && subs.length > 1 ? 'ทุกวิชาที่สอน' : '');
  return `<div><label class="f" for="pkS">วิชา · ${esc(nameOf('classes', st.class_id))}</label><select id="pkS">${html}</select></div>`;
}
function bindPair(st, redraw) {
  if ($('#pkC')) $('#pkC').onchange = e => { st.class_id = e.target.value; followSubject(st); redraw(); };
  if ($('#pkS')) $('#pkS').onchange = e => { st.subject_id = e.target.value; redraw(); };
  if ($('#pkP')) $('#pkP').onchange = e => { const [c, sj] = e.target.value.split('|'); st.class_id = c; st.subject_id = sj; redraw(); };
}
function moreMenu() {
  const it = [['dash', 'สรุปภาพรวม', 'กราฟการมาเรียน + การส่งงาน', 'orange'], ['stat', 'สถานะงาน', 'ตารางส่งงาน + ค้างส่ง', 'blue'], ['ppl', 'ห้องและนักเรียน', 'ห้อง วิชา นำเข้า Excel', 'green']];
  if (S.me.role === 'admin') it.push(['mem', 'สมาชิก', 'ตั้งบทบาทนักเรียน/ครู', 'pink']);
  if (S.me.role === 'admin' && !S.viewing) it.push(['view', 'สลับมุมมอง', 'ดูหน้าจอแบบที่ครูหรือนักเรียนเห็น', 'purple']);
  modal(`<h2>เมนูเพิ่มเติม</h2><div style="margin-top:14px">${it.map(x => `<button class="tile menu-i" data-go="${x[0]}"><span class="ic" style="background:var(--${x[3]})">${ICON[x[0]] || ICON.more}</span><span><b>${x[1]}</b><br><span class="muted small">${x[2]}</span></span></button>`).join('')}</div><button class="btn" data-close style="width:100%">ปิด</button>`);
  $$('[data-go]').forEach(b => b.onclick = () => { closeModal(); b.dataset.go === 'view' ? viewPicker() : go(b.dataset.go); });
}
function go(v) {
  S.view = v;
  if (S.att && v !== 'mem') { syncCls(); drawClsPick(); }
  $$('#tabs button').forEach(b => b.setAttribute('aria-current', b.dataset.v === v));
  $$('#bnav button').forEach(b => b.setAttribute('aria-current', b.dataset.v === v || (b.dataset.v === 'more' && !!MORE[v]) || (b.dataset.v === 'work' && v === 'grade')));
  ({ att: vAtt, hist: vHist, work: vWork, grade: vGrade, stat: vStat, dash: vDash, ppl: vPpl, mem: vMem })[v]();
  window.scrollTo(0, 0);
}
const activeClasses = () => S.D.classes.filter(c => !truthy(c.archived));
function needSetup(check) {
  if (!wide()) {
    if (myPairs().length) return false;
    if (check) return true;
    if (isAdmin()) {
      main.innerHTML = `<div class="hero">${MASCOT}<div class="in"><div class="lbl">โหมด "ที่ฉันสอน"</div><h2 style="margin-top:6px">ยังไม่ได้กำหนดวิชาที่คุณสอน</h2><p class="muted">ตั้งวิชาและห้องที่คุณสอนเอง หรือกลับไปดูทั้งโรงเรียน</p><div class="row"><button class="btn acc" id="gp">ตั้งวิชาที่ฉันสอน</button><button class="btn" id="gw">ดูทั้งโรงเรียน</button></div></div></div>`;
      $('#gp').onclick = () => teachingEditor(S.me.id); $('#gw').onclick = e => setMine(false, e.currentTarget); return true;
    }
    main.innerHTML = `<div class="hero">${MASCOT}<div class="in"><div class="lbl">อนุมัติแล้ว</div><h2 style="margin-top:6px">รอแอดมินกำหนดวิชาและห้องที่สอน</h2><p class="muted">เมื่อแอดมินกำหนดให้แล้ว ห้องและวิชาของคุณจะขึ้นที่นี่ กดปุ่มด้านล่างเพื่อเช็คอีกครั้ง</p><button class="btn acc" id="gp">เช็คอีกครั้ง</button></div></div>`;
    $('#gp').onclick = e => run(e.currentTarget, async () => { await reload(); initStates(); go(S.view || 'att'); }, 'กำลังเช็ค…'); return true;
  }
  if (S.D.classes.length && S.D.subjects.length) return false;
  if (check) return true;
  main.innerHTML = `<div class="card empty"><h2>เริ่มจากเพิ่มห้องและวิชา</h2><p>ไปที่แท็บ "ห้องและนักเรียน" เพื่อเพิ่มห้อง วิชา และนำเข้ารายชื่อนักเรียนจาก Excel</p><button class="btn pri" id="gp">ไปตั้งค่า</button></div>`;
  $('#gp').onclick = () => go('ppl'); return true;
}

/* ---------- เช็คชื่อ ---------- */
function findSession(a) { return S.D.att_sessions.find(x => x.class_id === a.class_id && x.subject_id === a.subject_id && x.date === a.date); }
function loadAtt() {
  const a = S.att, sess = findSession(a);
  a.session_id = sess ? sess.id : ''; a.marks = {}; a.notes = {};
  a.holiday = sess ? truthy(sess.holiday) : false; a.holiday_name = sess ? sess.holiday_name : '';
  if (sess) { a.periods = num(sess.periods) || 1; S.D.att_records.filter(r => r.session_id === sess.id).forEach(r => { a.marks[r.student_id] = r.status; a.notes[r.student_id] = r.note; }); }
}
function vAtt() {
  if (needSetup()) return;
  const a = S.att; loadAtt();
  const sess = findSession(a);
  main.innerHTML = `<div class="card"><div class="row">
    ${pairPicker(a)}
    <div><label class="f" for="aD">วันที่</label><input type="date" id="aD" value="${esc(a.date)}" max="${today()}"></div>
    <div class="fit"><label class="f">จำนวนคาบ</label><div class="seg" id="aP">${[1, 2].map(n => `<button type="button" data-p="${n}" aria-pressed="${a.periods === n}">${n} คาบ</button>`).join('')}<button type="button" data-p="x" aria-pressed="${a.periods > 2}">${a.periods > 2 ? a.periods + ' คาบ' : 'อื่น ๆ'}</button></div></div>
  </div>
  <div class="bar" style="margin:12px 0 0"><span class="muted small">${sess ? 'มีบันทึกแล้ว แก้ไขล่าสุด ' + esc(thDate(sess.updated_at, true)) + ' โดย ' + esc(sess.updated_by) : 'ยังไม่ได้เช็คชื่อวันนี้'}</span>
  <label class="nowrap"><input type="checkbox" id="aH" ${a.holiday ? 'checked' : ''}> วันหยุด / ไม่มีเรียน</label></div></div>
  <div id="attBody"></div>`;
  main.insertAdjacentHTML('afterbegin', `<div class="hero">${MASCOT}<div class="in"><div class="lbl">เช็คชื่อ ${esc(nameOf('classes', a.class_id))} · ${esc(nameOf('subjects', a.subject_id))}</div><div class="big" id="hBig">0<small>/0 คน</small></div><div class="muted small">${esc(thDate(a.date))}${sess ? ' · บันทึกแล้ว แก้ไขได้' : ' · ยังไม่ได้บันทึก'}</div></div><div class="foot" id="hFoot"></div></div>`);
  $('.card', main).querySelector('.bar span.muted').remove();
  bindPair(a, vAtt);
  $('#aD').onchange = e => { a.date = e.target.value || today(); vAtt(); };
  $('#aP').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.p === 'x') {
      modal(`<h2>จำนวนคาบ</h2><p class="muted">เช็คครั้งนี้นับเป็นกี่คาบ</p><input type="number" id="pN" min="1" max="10" value="${Math.max(3, a.periods)}"><div class="bar" style="margin-top:14px"><button class="btn" data-close>ยกเลิก</button><button class="btn pri" id="pOk">ตกลง</button></div>`);
      $('#pOk').onclick = () => { a.periods = Math.max(1, Math.min(10, num($('#pN').value) || 1)); closeModal(); drawPeriods(); };
    } else { a.periods = num(b.dataset.p); drawPeriods(); }
  };
  $('#aH').onchange = e => { a.holiday = e.target.checked; drawAtt(); };
  drawAtt();
}
function drawPeriods() { const a = S.att; $$('#aP button').forEach(b => { const p = b.dataset.p; b.setAttribute('aria-pressed', p === 'x' ? a.periods > 2 : num(p) === a.periods); if (p === 'x') b.textContent = a.periods > 2 ? a.periods + ' คาบ' : 'อื่น ๆ'; }); }
function drawAtt() {
  const a = S.att, list = classStudents(a.class_id), box = $('#attBody');
  if ($('#hFoot') && (a.holiday || !list.length)) $('#hFoot').innerHTML = a.holiday ? '<span class="chip out c-holiday">วันหยุด ไม่นับในเปอร์เซ็นต์</span>' : '<span class="chip out">ยังไม่มีนักเรียน</span>';
  if (a.holiday) {
    box.innerHTML = `<div class="card"><label class="f" for="hN">ชื่อวันหยุด (ไม่บังคับ)</label><input id="hN" value="${esc(a.holiday_name || '')}" placeholder="เช่น วันพ่อแห่งชาติ, กีฬาสี">
    <div class="bar" style="margin-top:14px"><span class="muted small">วันหยุดจะไม่นับในเปอร์เซ็นต์การเข้าเรียน</span><span class="tbl-actions">${a.session_id ? '<button class="btn danger" id="delS">ลบบันทึกวันนี้</button>' : ''}<button class="btn pri" id="saveH">บันทึกวันหยุด</button></span></div></div>`;
    $('#saveH').onclick = e => run(e.currentTarget, () => saveAtt({ holiday: true, holiday_name: $('#hN').value }), 'กำลังบันทึก…');
    if ($('#delS')) $('#delS').onclick = delSession;
    return;
  }
  if (!list.length) { box.innerHTML = `<div class="card empty">ห้องนี้ยังไม่มีนักเรียน <button class="btn" id="gp">นำเข้ารายชื่อ</button></div>`; $('#gp').onclick = () => go('ppl'); return; }
  box.innerHTML = `<div class="bar"><span class="muted small">กดสถานะทีละคน หรือกด "มาทั้งหมด" แล้วแก้เฉพาะคน</span><span class="tbl-actions"><button class="btn" id="allP">มาทั้งหมด</button>${a.session_id ? '<button class="btn danger" id="delS">ลบ</button>' : ''}</span></div>
  <div class="roll" id="roll">${list.map(s => `<div class="rr" data-s="${esc(s.id)}"><span class="no">${esc(s.no)}</span>
    <div class="nm"><b>${esc(s.full_name)}</b> ${s.nickname ? `<span class="muted">(${esc(s.nickname)})</span>` : ''}<div class="note">${a.notes[s.id] ? '📝 ' + esc(a.notes[s.id]) : ''}</div></div>
    <div class="marks">${KEYS.map(k => `<button class="mk ${k}" data-k="${k}" aria-pressed="${a.marks[s.id] === k}" title="${ST_FULL[k]}">${ST[k]}</button>`).join('')}<button class="mk nt" data-k="note" title="หมายเหตุ" aria-label="เพิ่มหมายเหตุ">✎</button></div></div>`).join('')}</div>
  <div class="sumbar"><div class="stats" id="attSum"></div><button class="btn acc" id="saveA">บันทึกเช็คชื่อ</button></div>`;
  $('#roll').onclick = e => {
    const b = e.target.closest('.mk'); if (!b) return;
    const sid = b.closest('.rr').dataset.s;
    if (b.dataset.k === 'note') {
      modal(`<h2>หมายเหตุ</h2><p class="muted">${esc((byId('students', sid) || {}).full_name)}</p><input id="nT" value="${esc(a.notes[sid] || '')}" maxlength="200" placeholder="เช่น ไปแข่งกีฬา, ป่วยมีใบรับรองแพทย์"><div class="bar" style="margin-top:14px"><button class="btn" data-close>ยกเลิก</button><button class="btn pri" id="nOk">ตกลง</button></div>`);
      $('#nOk').onclick = () => { a.notes[sid] = $('#nT').value.trim(); closeModal(); drawAtt(); };
      return;
    }
    a.marks[sid] = a.marks[sid] === b.dataset.k ? '' : b.dataset.k;
    $$('.mk', b.parentNode).forEach(x => x.setAttribute('aria-pressed', x.dataset.k === a.marks[sid]));
    drawSum();
  };
  $('#allP').onclick = () => { list.forEach(s => { if (!a.marks[s.id]) a.marks[s.id] = 'present'; }); drawAtt(); };
  $('#saveA').onclick = e => run(e.currentTarget, () => saveAtt({}), 'กำลังบันทึก…');
  if ($('#delS')) $('#delS').onclick = delSession;
  drawSum();
}
function drawSum() {
  const a = S.att, list = classStudents(a.class_id), n = list.length, c = { present: 0, late: 0, sick: 0, leave: 0, absent: 0 };
  let done = 0; list.forEach(s => { if (a.marks[s.id]) { done++; c[a.marks[s.id]]++; } });
  const pct = x => n ? Math.round(x / n * 100) + '%' : '0%';
  $('#attSum').innerHTML = `<span>เช็คแล้ว <b>${done}</b>/${n}</span><span>มาเรียน <b>${c.present + c.late}</b> (${pct(c.present + c.late)})</span>` +
    KEYS.map(k => `<span><i class="dot c-${k}"></i>${ST_FULL[k]} ${c[k]}</span>`).join('');
  if ($('#hBig')) { $('#hBig').innerHTML = `${done}<small>/${n} คน</small>`; $('#hFoot').innerHTML = KEYS.map(k => `<span class="chip out c-${k}">${ST[k]} ${c[k]}</span>`).join('') + `<b class="mitr">มาเรียน ${pct(c.present + c.late)}</b>`; }
}
async function saveAtt(extra) {
  const a = S.att, list = classStudents(a.class_id);
  if (!extra.holiday) {
    const miss = list.filter(s => !a.marks[s.id]).length;
    if (miss && !saveAtt._ok) { saveAtt._ok = true; toast(`ยังไม่ได้เช็ค ${miss} คน กดบันทึกอีกครั้งเพื่อยืนยัน`); setTimeout(() => saveAtt._ok = false, 4000); return; }
  }
  saveAtt._ok = false;
  const r = await api('saveAttendance', {
    session: { id: a.session_id, class_id: a.class_id, subject_id: a.subject_id, date: a.date, periods: a.periods, holiday: !!extra.holiday, holiday_name: extra.holiday_name || '' },
    records: extra.holiday ? [] : list.filter(s => a.marks[s.id]).map(s => ({ student_id: s.id, status: a.marks[s.id], note: a.notes[s.id] || '' }))
  });
  S.D.att_sessions = S.D.att_sessions.filter(x => x.id !== r.session.id).concat(r.session);
  S.D.att_records = S.D.att_records.filter(x => x.session_id !== r.session.id).concat(r.records);
  toast(extra.holiday ? 'บันทึกวันหยุดแล้ว' : 'บันทึกเช็คชื่อแล้ว'); vAtt();
}
function delSession(e) {
  const a = S.att;
  modal(`<h2>ลบบันทึกวันที่ ${esc(thDate(a.date))}?</h2><p class="muted">ข้อมูลเช็คชื่อของวันนี้ในวิชานี้จะหายทั้งหมด</p><div class="bar"><button class="btn" data-close>ยกเลิก</button><button class="btn danger" id="dOk">ลบ</button></div>`);
  $('#dOk').onclick = ev => run(ev.currentTarget, async () => {
    await api('deleteSession', { id: a.session_id });
    S.D.att_sessions = S.D.att_sessions.filter(x => x.id !== a.session_id); S.D.att_records = S.D.att_records.filter(x => x.session_id !== a.session_id);
    closeModal(); toast('ลบแล้ว'); vAtt();
  });
}

/* ---------- ประวัติเข้าเรียน ---------- */
function attMatrix(cid, sid) {
  const sessions = S.D.att_sessions.filter(x => x.class_id === cid && x.subject_id === sid).sort((a, b) => a.date.localeCompare(b.date));
  const rec = {}; S.D.att_records.forEach(r => { rec[r.session_id + '|' + r.student_id] = r; });
  const students = classStudents(cid).map(s => {
    const c = { present: 0, late: 0, sick: 0, leave: 0, absent: 0 }; let total = 0;
    const cells = sessions.map(x => {
      if (truthy(x.holiday)) return { st: 'holiday' };
      const r = rec[x.id + '|' + s.id]; if (!r) return { st: '' };
      const w = num(x.periods) || 1; c[r.status] += w; total += w; return { st: r.status, note: r.note };
    });
    return { s, cells, c, total, pct: total ? Math.round((c.present + c.late) / total * 100) : null };
  });
  return { sessions, students };
}
function vHist() {
  if (needSetup()) return;
  const h = S.hist, m = attMatrix(h.class_id, h.subject_id);
  main.innerHTML = `<div class="card"><div class="row">
    ${pairPicker(h)}
    <div class="fit"><button class="btn" id="hX">Export Excel</button></div></div>
    <div class="legend">${KEYS.map(k => `<span><i class="dot c-${k}"></i>${ST_FULL[k]}</span>`).join('')}<span><i class="dot c-holiday"></i>วันหยุด</span><span>กดหัวคอลัมน์วันที่เพื่อแก้ไขย้อนหลัง</span></div></div>
  ${m.sessions.length ? `<div class="card scroll" style="padding:0"><table class="ledger"><thead><tr><th>เลขที่</th><th class="nmcol">ชื่อ</th>
    ${m.sessions.map((x, i) => `<th class="dt" data-d="${esc(x.date)}" title="แก้ไขวันนี้">${i + 1}. ${esc(thDate(x.date))}${num(x.periods) > 1 ? `<br><span class="small">${x.periods} คาบ</span>` : ''}</th>`).join('')}
    <th>มา/สาย/ป่วย/กิจ/ขาด</th><th>% เข้าเรียน</th></tr></thead><tbody>
    ${m.students.map(r => `<tr><td>${esc(r.s.no)}</td><td class="nmcol" title="${esc(r.s.full_name)}">${esc(firstName(r.s))}</td>${r.cells.map(c => `<td>${c.st ? `<span class="cell c-${c.st}" title="${esc(c.note || '')}">${c.st === 'holiday' ? 'หยุด' : ST[c.st]}</span>` : '<span class="muted">·</span>'}</td>`).join('')}
      <td class="nowrap">${KEYS.map(k => r.c[k]).join('/')}</td><td class="nowrap" style="color:${r.pct != null && r.pct < 80 ? '#c2253c' : 'inherit'}"><b>${r.pct == null ? '-' : r.pct + '%'}</b> <span class="muted small">${r.c.present + r.c.late}/${r.total}</span></td></tr>`).join('')}
    </tbody></table></div><p class="muted small">% เข้าเรียน = (มา + สาย) ÷ จำนวนคาบที่เช็ค ไม่นับวันหยุด · ตัวแดงคือต่ำกว่า 80%</p>`
    : '<div class="card empty">ยังไม่มีประวัติเช็คชื่อของห้องและวิชานี้</div>'}`;
  bindPair(h, vHist);
  $$('th.dt').forEach(th => th.onclick = () => { Object.assign(S.att, { class_id: h.class_id, subject_id: h.subject_id, date: th.dataset.d }); go('att'); });
  $('#hX').onclick = e => run(e.currentTarget, async () => { await tick();
    const head = ['เลขที่', 'รหัส', 'ชื่อ-สกุล'].concat(m.sessions.map((x, i) => (i + 1) + '. ' + x.date + (truthy(x.holiday) ? ' (หยุด)' : '')), KEYS.map(k => ST_FULL[k]), ['% เข้าเรียน']);
    const rows = m.students.map(r => [r.s.no, r.s.id, r.s.full_name].concat(r.cells.map(c => c.st === 'holiday' ? 'หยุด' : (ST[c.st] || '')), KEYS.map(k => r.c[k]), [r.pct == null ? '' : r.pct]));
    await saveXlsx(`เช็คชื่อ_${nameOf('classes', h.class_id)}_${nameOf('subjects', h.subject_id)}.xlsx`.replace(/[\/\\]/g, '-'), [{ name: 'เช็คชื่อ', rows: [head].concat(rows) }]);
  }, 'กำลังสร้างไฟล์…');
}

/* ---------- งาน ---------- */
function workCell(a, t, s, sub) {
  const now = Date.now(), due = t && t.due_at ? new Date(t.due_at).getTime() : 0, late = num(a.late_days) * 86400000;
  if (sub && sub.status === 'excused') return { cls: 'excused', txt: 'ไม่ต้องส่ง', key: 'excused' };
  if (sub && sub.status === 'returned') return { cls: 'returned', txt: 'ส่งกลับ', key: 'returned' };
  if (sub && sub.submitted_at) {
    const tm = sub.timing || 'ontime', score = sub.status === 'graded' && sub.score !== '' ? sub.score : (sub.status === 'graded' ? '✓' : 'รอตรวจ');
    return { cls: tm === 'late' ? 'wlate' : tm, txt: score, key: sub.status === 'graded' ? 'graded' : 'waiting', timing: tm };
  }
  if (sub && sub.status === 'graded') return { cls: 'ontime', txt: sub.score === '' ? '✓' : sub.score, key: 'graded' };
  if (!due || now <= due) return { cls: 'pending', txt: '-', key: 'pending' };
  return { cls: 'missing', txt: now > due + late ? '!!!' : '!', key: 'missing' };
}
function targetStats(a, t) {
  const st = classStudents(t.class_id), subs = S.D.submissions.filter(x => x.assignment_id === a.id);
  let sent = 0, wait = 0, missing = 0;
  st.forEach(s => { const sub = subs.find(x => x.student_id === s.id); const c = workCell(a, t, s, sub); if (sub && sub.submitted_at) sent++; if (c.key === 'waiting') wait++; if (c.key === 'missing') missing++; });
  return { total: st.length, sent, wait, missing };
}
function vWork() {
  if (needSetup()) return;
  const w = S.work, D = S.D;
  const inCls = a => { const ts = D.targets.filter(t => t.assignment_id === a.id); return !ts.length || ts.some(t => t.class_id === S.cls); };
  let list = D.assignments.filter(a => inCls(a) && (!w.subject || a.subject_id === w.subject));
  const drafts = list.filter(a => a.status !== 'published');
  list = w.tab === 'draft' ? drafts : list.filter(a => a.status === 'published');
  list.sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
  main.innerHTML = `<div class="bar"><div class="seg" id="wTab"><button data-t="active" aria-pressed="${w.tab === 'active'}">มอบแล้ว</button><button data-t="draft" aria-pressed="${w.tab === 'draft'}">ฉบับร่าง (${drafts.length})</button></div>
    <span class="tbl-actions"><select id="wSub" style="width:auto;max-width:60vw">${wide() ? subOpts(D.subjects, w.subject, 'ทุกวิชา', S.cls) : subOpts(teachSubs(S.cls), w.subject, 'ทุกวิชา')}</select><button class="btn pri" id="wNew">+ สร้างงาน</button></span></div>
  ${list.length ? list.map(a => {
    const all = D.targets.filter(t => t.assignment_id === a.id), tg = all.filter(t => t.class_id === S.cls), nOther = all.length - tg.length;
    const tot = tg.reduce((s, t) => { const x = targetStats(a, t); s.total += x.total; s.sent += x.sent; s.wait += x.wait; return s; }, { total: 0, sent: 0, wait: 0 });
    return `<div class="card asg"><div class="hd"><div><h3>${esc(a.title)}</h3><div class="muted small">${esc(subLabel(byId('subjects', a.subject_id)))}${nOther ? ` · มอบให้ห้องอื่นด้วย ${nOther} ห้อง` : ''}${truthy(a.has_score) ? ' · เต็ม ' + esc(a.max_score) + ' คะแนน' : ''}${a.weight !== '' && a.weight != null ? ' · คะแนนเก็บ ' + esc(a.weight) + '%' : ''}</div></div>
      <span class="tbl-actions">${a.status !== 'published' ? '<span class="chip draft">ร่าง</span>' : ''}<button class="btn sm" data-a="edit" data-id="${esc(a.id)}">แก้ไข</button>${a.status === 'published' ? `<button class="btn sm acc" data-a="grade" data-id="${esc(a.id)}">ตรวจ${tot.wait ? ' (' + tot.wait + ')' : ''}</button>` : ''}</span></div>
      ${a.status === 'published' ? `<div class="small">ส่งแล้ว ${tot.sent}/${tot.total}</div><div class="prog"><i style="width:${tot.total ? tot.sent / tot.total * 100 : 0}%"></i></div>` +
      tg.map(t => { const x = targetStats(a, t); return `<div class="cls"><div><b>${esc(nameOf('classes', t.class_id))}</b> <span class="small">ส่ง ${x.sent}/${x.total}</span>${x.missing ? ` <span class="small" style="color:#c2253c">ค้าง ${x.missing}</span>` : ''}<div class="muted small">กำหนดส่ง ${esc(thDate(t.due_at, true))}${truthy(t.closed) ? ' · ปิดรับแล้ว' : ''}${truthy(t.results_published) ? ' · ประกาศผลแล้ว' : ''}</div></div>
        <span class="tbl-actions"><button class="btn sm" data-a="tgt" data-id="${esc(t.id)}">ตั้งค่า</button><button class="btn sm" data-a="grade" data-id="${esc(a.id)}" data-c="${esc(t.class_id)}">ตรวจ${x.wait ? ' (' + x.wait + ')' : ''}</button></span></div>`; }).join('') : ''}</div>`;
  }).join('') : `<div class="card empty">${w.tab === 'draft' ? 'ไม่มีฉบับร่าง' : 'ยังไม่มีงานที่มอบหมาย กด "+ สร้างงาน" เพื่อเริ่ม'}</div>`}`;
  $('#wTab').onclick = e => { const b = e.target.closest('button'); if (b) { w.tab = b.dataset.t; vWork(); } };
  $('#wSub').onchange = e => { w.subject = e.target.value; vWork(); };
  $('#wNew').onclick = () => editAssignment(null);
  main.onclick = e => {
    const b = e.target.closest('[data-a]'); if (!b || S.view !== 'work') return;
    if (b.dataset.a === 'edit') editAssignment(byId('assignments', b.dataset.id));
    if (b.dataset.a === 'grade') { S.grade = { aid: b.dataset.id, cls: b.dataset.c || S.cls, sid: '' }; go('grade'); }
    if (b.dataset.a === 'tgt') targetMenu(byId('targets', b.dataset.id));
  };
}
function editAssignment(a) {
  const D = S.D, isNew = !a;
  const pairsOk = (c, sj) => wide() || myPairs().some(x => x.class_id === c && x.subject_id === sj);
  a = a || { subject_id: S.work.subject || S.att.subject_id || (teachSubs(S.cls)[0] || {}).id, title: '', description: '', links: [], files: [], has_score: true, max_score: 10, pass_score: '', weight: '', late_days: 3, allow_resubmit: false };
  const tg = a.id ? D.targets.filter(t => t.assignment_id === a.id) : [];
  const due0 = toInput(new Date(Date.now() + 7 * 86400000).setHours(16, 30, 0, 0));
  const myT = tg.find(t => t.class_id === S.cls), otherT = tg.filter(t => t.class_id !== S.cls);
  let hasDue = !myT || !!myT.due_at;
  let files = (a.files || []).slice();
  main.onclick = null;
  main.innerHTML = `<div class="bar"><h2>${isNew ? 'สร้างงานใหม่' : 'แก้ไขงาน'}</h2><button class="btn" id="eBack">กลับ</button></div>
  <form class="card" id="eF">
    <div class="row"><div><label class="f" for="eS">วิชา *</label><select id="eS">${wide() ? subOpts(D.subjects, a.subject_id, '', S.cls) : subOpts(teachSubs(S.cls).concat(isNew || teachSubs(S.cls).some(x => x.id === a.subject_id) ? [] : [byId('subjects', a.subject_id)].filter(Boolean)), a.subject_id)}</select></div></div>
    <label class="f" for="eT" style="margin-top:10px">ชื่องาน *</label><input id="eT" value="${esc(a.title)}" placeholder="เช่น ใบงานที่ 1 เรื่องเศษส่วน" required maxlength="150">
    <label class="f" for="eD" style="margin-top:10px">รายละเอียด / คำสั่งงาน</label><textarea id="eD">${esc(a.description)}</textarea>
    <label class="f" for="eL" style="margin-top:10px">ลิงก์ (บรรทัดละ 1 ลิงก์)</label><textarea id="eL" style="min-height:60px" placeholder="https://">${esc((a.links || []).join('\n'))}</textarea>
    <label class="f" for="eFi" style="margin-top:10px">ไฟล์แนบ / รูปใบงาน</label><div id="eFiles" class="files"></div><input type="file" id="eFi" multiple style="margin-top:6px">
    <h3 style="margin:18px 0 8px">คะแนน</h3>
    <label><input type="checkbox" id="eHas" ${truthy(a.has_score) ? 'checked' : ''}> งานนี้มีคะแนน</label>
    <div class="row" id="eScore" style="margin-top:8px">
      <div><label class="f" for="eMax">คะแนนเต็ม</label><input type="number" id="eMax" min="0" step="0.5" value="${esc(a.max_score)}"></div>
      <div><label class="f" for="ePass">คะแนนผ่าน (ไม่บังคับ)</label><input type="number" id="ePass" min="0" step="0.5" value="${esc(a.pass_score)}"></div></div>
    <h3 style="margin:18px 0 8px">การส่ง</h3>
    <p class="muted small" style="margin:0 0 8px">มอบให้ ${esc(nameOf('classes', S.cls))}</p>
    <div class="seg" id="eDueMode" role="group" aria-label="กำหนดส่ง"><button type="button" data-d="1" aria-pressed="${hasDue}">กำหนดส่ง</button><button type="button" data-d="" aria-pressed="${!hasDue}">ไม่กำหนด</button></div>
    <div id="eDueBox" style="margin-top:10px${hasDue ? '' : ';display:none'}"><label class="f" for="eDue">ส่งภายใน</label><input type="datetime-local" id="eDue" value="${esc(myT && myT.due_at ? toInput(myT.due_at) : due0)}"></div>
    <p style="margin-top:12px"><label><input type="checkbox" id="eRe" ${truthy(a.allow_resubmit) ? 'checked' : ''}> ให้นักเรียนแก้/ส่งใหม่ได้หลังครูตรวจ</label></p>
    ${otherT.length ? `<p class="muted small">งานนี้มอบให้ ${esc(otherT.map(t => nameOf('classes', t.class_id)).join(', '))} ด้วย กำหนดส่งของห้องเหล่านั้นไม่เปลี่ยน</p>` : ''}
    <div class="bar" style="margin-top:18px">${isNew ? '<span></span>' : '<button type="button" class="btn danger" id="eDel">ลบงาน</button>'}<span class="tbl-actions"><button type="button" class="btn" id="eDraft">บันทึกฉบับร่าง</button><button class="btn pri" id="ePub">${a.status === 'published' ? 'บันทึก' : 'มอบหมายงาน'}</button></span></div>
  </form>`;
  thDates(main);
  const drawFiles = () => { $('#eFiles').innerHTML = files.map((f, i) => `<span class="f" style="border:1px solid var(--line);border-radius:8px;padding:4px 8px;font-size:14px">${esc(f.name)} <button type="button" class="btn sm" data-rm="${i}" aria-label="เอาออก">×</button></span>`).join(''); };
  drawFiles();
  $('#eFiles').onclick = e => { const b = e.target.closest('[data-rm]'); if (b) { files.splice(+b.dataset.rm, 1); drawFiles(); } };
  $('#eFi').onchange = async e => {
    const inp = e.target, lock = $$('#ePub,#eDraft'); inp.disabled = true; lock.forEach(b => b.disabled = true);
    $('#eFiles').insertAdjacentHTML('beforeend', `<span class="muted small" id="eWait">${SPIN}กำลังเตรียมไฟล์…</span>`);
    try { files = files.concat(await packAll(inp, (i, n) => { const w = $('#eWait'); if (w) w.innerHTML = `${SPIN}กำลังเตรียมไฟล์ ${i}/${n}…`; })); inp.value = ''; }
    catch (x) { toast(x.message); }
    finally { inp.disabled = false; lock.forEach(b => b.disabled = false); drawFiles(); }
  };
  const sc = () => $('#eScore').style.display = $('#eHas').checked ? '' : 'none'; sc(); $('#eHas').onchange = sc;
  $('#eDueMode').onclick = e => { const b = e.target.closest('button[data-d]'); if (!b) return; hasDue = !!b.dataset.d;
    $$('#eDueMode button').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#eDueBox').style.display = hasDue ? '' : 'none'; };
  $('#eBack').onclick = () => go('work');
  const collect = status => ({
    assignment: { id: a.id, subject_id: $('#eS').value, title: $('#eT').value, description: $('#eD').value, links: $('#eL').value.split(/\s*\n\s*/).filter(Boolean), files,
      has_score: $('#eHas').checked, max_score: $('#eMax').value, pass_score: $('#ePass').value, weight: a.weight || '', late_days: a.late_days === undefined || a.late_days === '' ? 3 : a.late_days, allow_resubmit: $('#eRe').checked, status },
    targets: otherT.filter(t => pairsOk(t.class_id, $('#eS').value)).map(t => ({ class_id: t.class_id, due_at: t.due_at, close_at: t.close_at, closed: t.closed }))
      .concat([{ class_id: S.cls, due_at: hasDue ? fromInput($('#eDue').value) : '', close_at: myT ? myT.close_at || '' : '', closed: myT ? myT.closed : false }])
  });
  const save = (btn, status) => run(btn, async () => {
    if (files.some(f => f.data)) busy('กำลังอัปโหลดไฟล์แนบ…', 'อย่าปิดหน้านี้จนกว่าจะเสร็จ');
    const p = collect(status);
    if (status === 'published' && hasDue && !$('#eDue').value) throw new Error('ใส่วันกำหนดส่ง หรือเลือก "ไม่กำหนด"');
    const r = await api('saveAssignment', p);
    S.D.assignments = S.D.assignments.filter(x => x.id !== r.assignment.id).concat(r.assignment);
    S.D.targets = S.D.targets.filter(x => x.assignment_id !== r.assignment.id).concat(r.targets);
    S.work.tab = status === 'published' ? 'active' : 'draft';
    toast(status === 'published' ? 'มอบหมายงานแล้ว' : 'บันทึกฉบับร่างแล้ว'); go('work');
  }, { label: status === 'published' ? 'กำลังมอบหมาย…' : 'กำลังบันทึกร่าง…' }).finally(unbusy);
  $('#eF').onsubmit = e => { e.preventDefault(); save($('#ePub'), 'published'); };
  $('#eDraft').onclick = e => save(e.currentTarget, 'draft');
  if ($('#eDel')) $('#eDel').onclick = () => {
    modal(`<h2>ลบงาน "${esc(a.title)}"?</h2><p class="muted">งานที่นักเรียนส่งและคะแนนของงานนี้จะถูกลบด้วย (ไฟล์ใน Drive ยังอยู่)</p><div class="bar"><button class="btn" data-close>ยกเลิก</button><button class="btn danger" id="dOk">ลบ</button></div>`);
    $('#dOk').onclick = ev => run(ev.currentTarget, async () => { await api('deleteAssignment', { id: a.id }); await reload(); closeModal(); toast('ลบงานแล้ว'); go('work'); }, 'กำลังลบ…');
  };
}
function targetMenu(t) {
  const a = byId('assignments', t.assignment_id);
  modal(`<h2>${esc(nameOf('classes', t.class_id))}</h2><p class="muted">${esc(a.title)}</p>
  <label class="f" for="tDue">กำหนดส่ง (ลบวันที่ออก = ไม่กำหนด)</label><input type="datetime-local" id="tDue" value="${esc(toInput(t.due_at))}">
  <p><label><input type="checkbox" id="tClosed" ${truthy(t.closed) ? 'checked' : ''}> ปิดรับส่งงานห้องนี้ทันที</label></p>
  <p><label><input type="checkbox" id="tPub" ${truthy(t.results_published) ? 'checked' : ''}> ประกาศผล (นักเรียนห้องนี้เห็นคะแนนและความเห็น)</label></p>
  <div class="bar"><button class="btn" data-close>ยกเลิก</button><button class="btn pri" id="tOk">บันทึก</button></div>`);
  thDates($('#modalBody'));
  $('#tOk').onclick = e => run(e.currentTarget, async () => {
    const r = await api('updateTarget', { id: t.id, due_at: fromInput($('#tDue').value), closed: $('#tClosed').checked, results_published: $('#tPub').checked });
    S.D.targets = S.D.targets.map(x => x.id === r.id ? r : x); closeModal(); toast('บันทึกแล้ว'); go(S.view);
  });
}

/* ---------- ตรวจงาน ---------- */
const CHIP = { waiting: 'รอตรวจ', graded: 'ตรวจแล้ว', returned: 'ส่งกลับ', excused: 'ไม่ต้องส่ง', missing: 'ค้างส่ง', pending: 'ยังไม่ส่ง' };
function vGrade() {
  const g = S.grade, a = byId('assignments', g.aid); if (!a) return go('work');
  const tg = S.D.targets.filter(t => t.assignment_id === a.id && (!g.cls || t.class_id === g.cls));
  const rows = [];
  tg.forEach(t => classStudents(t.class_id).forEach(s => { const sub = S.D.submissions.find(x => x.assignment_id === a.id && x.student_id === s.id); rows.push({ s, t, sub, c: workCell(a, t, s, sub) }); }));
  const order = { waiting: 0, returned: 1, graded: 2, missing: 3, pending: 4, excused: 5 };
  rows.sort((x, y) => (order[x.c.key] - order[y.c.key]) || (x.sub && y.sub ? String(x.sub.submitted_at).localeCompare(String(y.sub.submitted_at)) : 0) || (num(x.s.no) - num(y.s.no)));
  if (!g.sid && rows[0]) g.sid = rows[0].s.id;
  const cur = rows.find(r => r.s.id === g.sid);
  const done = rows.filter(r => r.c.key === 'graded').length, sent = rows.filter(r => r.sub && r.sub.submitted_at).length;
  main.onclick = null;
  main.innerHTML = `<div class="bar"><div><h2>${esc(a.title)}</h2><div class="muted small">${esc(nameOf('subjects', a.subject_id))} · ส่งแล้ว ${sent}/${rows.length} · ตรวจแล้ว ${done}</div></div><button class="btn" id="gBack">กลับ</button></div>
  <div class="bar"><div class="seg" id="gCls"><button data-c="" aria-pressed="${!g.cls}">ทุกห้อง</button>${S.D.targets.filter(t => t.assignment_id === a.id).map(t => `<button data-c="${esc(t.class_id)}" aria-pressed="${g.cls === t.class_id}">${esc(nameOf('classes', t.class_id))}</button>`).join('')}</div>
  ${tg.length === 1 ? `<label class="nowrap"><input type="checkbox" id="gPub" ${truthy(tg[0].results_published) ? 'checked' : ''}> ประกาศผลให้ห้องนี้เห็นคะแนน</label>` : '<span class="muted small">เลือกห้องเพื่อประกาศผล</span>'}</div>
  <div class="split"><div class="card list" style="padding:0" id="gList">${rows.map(r => `<button class="li" data-s="${esc(r.s.id)}" aria-current="${r.s.id === g.sid}"><span><b>${esc(r.s.no)}</b> ${esc(r.s.full_name)}<br><span class="muted small">${esc(nameOf('classes', r.s.class_id))}</span></span><span class="cell c-${r.c.cls}">${esc(r.c.key === 'graded' ? r.c.txt : CHIP[r.c.key])}</span></button>`).join('') || '<div class="empty">ไม่มีนักเรียน</div>'}</div>
  <div class="card" id="gPane">${cur ? gradePane(a, cur) : '<div class="empty">เลือกนักเรียน</div>'}</div></div>`;
  $('#gBack').onclick = () => go('work');
  $('#gCls').onclick = e => { const b = e.target.closest('button'); if (b) { g.cls = b.dataset.c; g.sid = ''; vGrade(); } };
  $('#gList').onclick = e => { const b = e.target.closest('.li'); if (b) { g.sid = b.dataset.s; vGrade(); } };
  if ($('#gPub')) $('#gPub').onchange = e => { const ck = e.target, lb = ck.closest('label'); if (lb) lb.classList.add('wait'); run(ck, async () => { const r = await api('updateTarget', { id: tg[0].id, results_published: ck.checked }); S.D.targets = S.D.targets.map(x => x.id === r.id ? r : x); toast(ck.checked ? 'ประกาศผลแล้ว นักเรียนเห็นคะแนน' : 'ซ่อนผลแล้ว'); }).catch(() => { ck.checked = !ck.checked; }).finally(() => lb && lb.classList.remove('wait')); };
  if (!cur) return;
  const next = () => { const i = rows.findIndex(r => r.s.id === g.sid); const n = rows.slice(i + 1).find(r => r.c.key === 'waiting') || rows[i + 1]; g.sid = n ? n.s.id : g.sid; vGrade(); };
  $('#gForm') && ($('#gForm').onsubmit = e => {
    e.preventDefault();
    run(sb(e), async () => {
      const r = await api('grade', { id: cur.sub ? cur.sub.id : '', assignment_id: a.id, student_id: cur.s.id, status: ($('input[name=gst]:checked') || {}).value || 'graded', score: $('#gScore') ? $('#gScore').value : '', comment: $('#gCom').value });
      S.D.submissions = S.D.submissions.filter(x => x.id !== r.id).concat(r); toast('บันทึกแล้ว'); next();
    }, 'กำลังบันทึก…');
  });
  $('#gFor') && ($('#gFor').onclick = () => submitDialog(a, cur.s, cur.sub, true));
}
function gradePane(a, r) {
  const sub = r.sub, st = sub ? sub.status : '';
  return `<h3>${esc(r.s.no)}. ${esc(r.s.full_name)}${r.s.nickname ? ' (' + esc(r.s.nickname) + ')' : ''}</h3>
  <div class="muted small">${sub && sub.submitted_at ? `ส่งเมื่อ ${esc(thDate(sub.submitted_at, true))} · ${({ ontime: 'ตรงเวลา', late: 'ส่งช้า', verylate: 'ช้ามาก' })[sub.timing] || ''}${String(sub.submitted_by || '').startsWith('teacher:') ? ' · ครูส่งแทน' : String(sub.submitted_by || '').startsWith('friend:') ? ' · เพื่อนส่งแทน (' + esc(String(sub.submitted_by).split(':').slice(2).join(':')) + ')' : ''}` : 'ยังไม่ได้ส่งงาน · กำหนดส่ง ' + esc(thDate(r.t.due_at, true))}</div>
  <div style="margin:12px 0">${sub ? (sub.text ? `<p style="white-space:pre-wrap">${esc(sub.text)}</p>` : '') + linksHtml(sub.links) + filesHtml(sub.files, true) : ''}
  <button class="btn sm" id="gFor" type="button">${sub && sub.submitted_at ? 'แก้งานแทนนักเรียน' : 'ส่งงานแทนนักเรียน'}</button></div>
  <form id="gForm"><div class="seg" role="radiogroup" style="flex-wrap:wrap">${[['graded', 'ตรวจแล้ว'], ['returned', 'ตีกลับให้แก้'], ['submitted', 'ยังไม่ตรวจ'], ['excused', 'ไม่ต้องส่ง']].map(([v, l]) => `<label><input type="radio" name="gst" value="${v}" ${(st && st !== 'submitted' ? st : 'graded') === v ? 'checked' : ''}> ${l}</label>`).join('')}</div>
  ${truthy(a.has_score) ? `<label class="f" for="gScore" style="margin-top:10px">คะแนน (เต็ม ${esc(a.max_score)})</label><input type="number" id="gScore" step="0.5" min="0" max="${esc(a.max_score)}" value="${esc(sub ? sub.score : '')}">` : ''}
  <label class="f" for="gCom" style="margin-top:10px">ข้อความจากครู</label><textarea id="gCom" placeholder="เช่น ดีมาก แก้ข้อ 3 อีกนิด">${esc(sub ? sub.comment : '')}</textarea>
  <div class="bar" style="margin-top:12px"><span class="muted small">${truthy(r.t.results_published) ? 'ห้องนี้ประกาศผลแล้ว นักเรียนเห็นทันที' : 'นักเรียนจะเห็นคะแนนเมื่อประกาศผล'}</span><button class="btn pri">บันทึกและคนถัดไป</button></div></form>`;
}
/* ---------- อัดเสียงในหน้าส่งงาน ---------- */
function canRecord() { return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder); }
function recMime() {
  const c = ['audio/mp4', 'audio/aac', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus'];
  for (const m of c) { try { if (MediaRecorder.isTypeSupported(m)) return m; } catch (e) {} }
  return '';
}
function recorder(btn, timeEl, listEl) {
  if (!btn) return null;
  const MAX = 10 * 60; // 10 นาที
  let mr = null, stream = null, chunks = [], t0 = 0, tick = null, n = 0;
  const out = [];
  const fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const draw = () => {
    listEl.innerHTML = out.map((r, i) => `<div class="recitem"><audio controls src="${r.url}"></audio><span class="muted small">${esc(r.file.name)} · ${fmt(r.sec)}</span><button type="button" class="btn sm" data-rr="${i}" aria-label="ลบเสียงนี้">×</button></div>`).join('');
  };
  listEl.onclick = e => { const b = e.target.closest('[data-rr]'); if (b) { const r = out.splice(+b.dataset.rr, 1)[0]; if (r) URL.revokeObjectURL(r.url); draw(); } };
  const stop = () => { if (mr && mr.state !== 'inactive') mr.stop(); };
  btn.onclick = async () => {
    if (mr && mr.state === 'recording') return stop();
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch (e) { toast('เปิดไมค์ไม่ได้ อนุญาตให้ใช้ไมโครโฟนก่อน หรืออัดด้วยแอปบันทึกเสียงแล้วแนบไฟล์แทน'); return; }
    const mime = recMime();
    try { mr = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream); }
    catch (e) { stream.getTracks().forEach(t => t.stop()); toast('เครื่องนี้อัดเสียงในหน้าเว็บไม่ได้ ใช้แอปบันทึกเสียงแล้วแนบไฟล์แทน'); return; }
    chunks = [];
    mr.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    mr.onstop = () => {
      clearInterval(tick); stream.getTracks().forEach(t => t.stop());
      const type = (mr.mimeType || mime || 'audio/webm').split(';')[0], ext = /mp4|aac/.test(type) ? 'm4a' : /ogg/.test(type) ? 'ogg' : 'webm';
      const blob = new Blob(chunks, { type }), sec = (Date.now() - t0) / 1000;
      btn.textContent = '🎙️ อัดเสียง'; btn.classList.remove('recording'); timeEl.textContent = '';
      if (!blob.size) return toast('ไม่ได้เสียง ลองอีกครั้ง');
      n++;
      const file = new File([blob], `เสียง-${n}.${ext}`, { type });
      out.push({ file, url: URL.createObjectURL(blob), sec }); draw();
      toast('อัดเสียงแล้ว ฟังก่อนส่งได้');
    };
    mr.start(1000); t0 = Date.now();
    btn.textContent = '⏹ หยุด'; btn.classList.add('recording');
    tick = setInterval(() => { const s = (Date.now() - t0) / 1000; timeEl.textContent = '● กำลังอัด ' + fmt(s); if (s >= MAX) stop(); }, 500);
  };
  return { files: () => out.map(r => r.file), recording: () => !!(mr && mr.state === 'recording') };
}
function submitDialog(a, st, sub, asTeacher, asFriend) {
  let keep = sub ? (sub.files || []).slice() : [];
  const inModal = asTeacher || asFriend;
  const html = `<h2>${inModal ? 'ส่งงานแทน ' + esc(st.full_name) : 'ส่งงาน'}</h2>${asFriend ? `<p class="warnbox small">ส่งงาน "${esc(a.title)}" ในชื่อของเพื่อน ครูจะเห็นว่าคุณเป็นคนส่งแทน</p>` : ''}
  <form id="sF"><label class="f" for="sT">ข้อความ / คำตอบ</label><textarea id="sT">${esc(sub ? sub.text : '')}</textarea>
  <label class="f" for="sL" style="margin-top:10px">ลิงก์ผลงาน (บรรทัดละ 1 ลิงก์)</label><textarea id="sL" style="min-height:56px" placeholder="https://">${esc(sub ? (sub.links || []).join('\n') : '')}</textarea>
  <label class="f" style="margin-top:10px">รูปภาพ / ไฟล์ / เสียง (รูปจะถูกย่อให้อัตโนมัติ · ไฟล์ละไม่เกิน 10MB)</label><div id="sKeep" class="files"></div>
  <input type="file" id="sFi" multiple accept="image/*,audio/*,.m4a,.mp3,.wav,.aac,.ogg,.opus,.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt" style="margin-top:6px">
  ${canRecord() ? '<div class="rec"><button type="button" class="btn" id="recBtn">🎙️ อัดเสียง</button><span id="recT" class="muted small"></span></div><div id="recList"></div>' : ''}
  <div class="bar" style="margin-top:14px">${inModal ? '<button type="button" class="btn" data-close>ยกเลิก</button>' : '<span></span>'}<button class="btn pri" id="sGo">${asFriend ? 'ส่งแทนเพื่อน' : 'ส่งงาน'}</button></div></form>`;
  if (inModal) modal(html); else $('#sBox').innerHTML = html;
  const drawKeep = () => { $('#sKeep').innerHTML = keep.map((f, i) => `<span class="f" style="border:1px solid var(--line);border-radius:8px;padding:4px 8px;font-size:14px">${esc(f.name)} <button type="button" class="btn sm" data-rm="${i}" aria-label="เอาออก">×</button></span>`).join(''); };
  drawKeep(); $('#sKeep').onclick = e => { const b = e.target.closest('[data-rm]'); if (b) { keep.splice(+b.dataset.rm, 1); drawKeep(); } };
  const rec = recorder($('#recBtn'), $('#recT'), $('#recList'));
  $('#sF').onsubmit = e => {
    e.preventDefault();
    if (rec && rec.recording()) return toast('กด "หยุด" การอัดเสียงก่อนส่ง');
    run($('#sGo'), async () => {
      const files = await packAll($('#sFi'), (i, n, nm) => busy(`กำลังเตรียมไฟล์ ${i}/${n}`, nm));
      if (rec) for (const f of rec.files()) files.push(await packFile(f));
      busy(inModal ? 'กำลังส่งงานแทน…' : 'กำลังส่งงาน…', files.length ? `อัปโหลด ${files.length} ไฟล์ อย่าปิดหน้านี้จนกว่าจะเสร็จ` : 'อย่าปิดหน้านี้จนกว่าจะเสร็จ');
      const p = { assignment_id: a.id, student_id: st.id, text: $('#sT').value, links: $('#sL').value.split(/\s*\n\s*/).filter(Boolean), keep_files: keep, files };
      const r = await api(asTeacher ? 'submitFor' : asFriend ? 'submitForFriend' : 'submit', p);
      if (asFriend) { busy('ส่งสำเร็จ กำลังอัปเดต…'); await loadStudent(); closeModal(); stuDetail(a.id); toast('ส่งงานแทน ' + (st.nickname || st.full_name) + ' แล้ว'); }
      else if (asTeacher) { S.D.submissions = S.D.submissions.filter(x => x.id !== r.id).concat(r); closeModal(); toast('ส่งงานแทนแล้ว'); S.view === 'stat' ? vStat() : vGrade(); }
      else { busy('ส่งสำเร็จ กำลังอัปเดตรายการงาน…'); await loadStudent(); stuDetail(a.id); toast('ส่งงานแล้ว'); }
    }, { label: 'กำลังส่ง…', overlay: 'กำลังเตรียมงาน…' });
  };
}

/* ---------- สถานะงาน + ค้างส่ง ---------- */
function vStat() {
  if (needSetup()) return;
  const t0 = S.stat, D = S.D;
  const tg = D.targets.filter(t => t.class_id === t0.class_id);
  const as = tg.map(t => ({ t, a: byId('assignments', t.assignment_id) })).filter(x => x.a && x.a.status === 'published' && (!t0.subject_id || x.a.subject_id === t0.subject_id))
    .sort((x, y) => String(x.t.due_at).localeCompare(String(y.t.due_at)));
  const st = classStudents(t0.class_id);
  const grid = st.map(s => ({ s, cells: as.map(x => { const sub = D.submissions.find(y => y.assignment_id === x.a.id && y.student_id === s.id); return workCell(x.a, x.t, s, sub); }) }));
  const overdue = as.map((x, i) => ({ x, miss: grid.filter(r => r.cells[i].key === 'missing').map(r => r.s) })).filter(o => o.miss.length);
  main.innerHTML = `<div class="card"><div class="row">${pairPicker(t0, true)}<div class="fit"><button class="btn" id="sX">Export Excel</button></div></div>
    <div class="legend"><span><i class="dot c-ontime"></i>ส่งตรงเวลา</span><span><i class="dot c-wlate"></i>ส่งช้า</span><span><i class="dot c-verylate"></i>ส่งช้ามาก</span><span><i class="dot c-returned"></i>ส่งกลับ</span><span><i class="dot c-holiday"></i>ไม่ต้องส่ง</span><span>! เลยกำหนด · !!! เลยกำหนดมาก · - ยังไม่ถึงกำหนด</span></div></div>
  ${as.length ? `<div class="card scroll" style="padding:0"><table class="ledger"><thead><tr><th>เลขที่</th><th class="nmcol">ชื่อ</th>${as.map(x => `<th title="${esc(x.a.title)}">${esc(x.a.title.slice(0, 18))}<br><span class="small">${esc(thDate(x.t.due_at))}${truthy(x.a.has_score) ? ' · ' + esc(x.a.max_score) : ''}</span></th>`).join('')}<th>ส่งแล้ว</th><th>คะแนนรวม</th></tr></thead>
    <tbody>${grid.map(r => { const sent = r.cells.filter(c => c.timing).length; const sum = r.cells.reduce((s, c) => s + (c.key === 'graded' ? num(c.txt) : 0), 0);
      return `<tr><td>${esc(r.s.no)}</td><td class="nmcol" title="${esc(r.s.full_name)}">${esc(firstName(r.s))}</td>${r.cells.map((c, i) => c.key === 'missing' || c.key === 'pending' ? `<td><button type="button" class="cell c-${c.cls} sfor" data-sf="${i}|${esc(r.s.id)}" title="ส่งงานแทน ${esc(r.s.full_name)}">${esc(c.txt)}</button></td>` : `<td><span class="cell c-${c.cls}">${esc(c.txt)}</span></td>`).join('')}<td>${sent}/${as.length}</td><td><b>${sum}</b></td></tr>`; }).join('')}</tbody></table></div>`
    : '<div class="card empty">ยังไม่มีงานที่มอบให้ห้องนี้</div>'}
  <div class="card"><div class="bar"><h2>รายชื่อค้างส่ง (เลยกำหนด)</h2>${overdue.length ? '<button class="btn" id="sCopy">คัดลอกข้อความไปทวงในไลน์</button>' : ''}</div>
  ${overdue.length ? overdue.map(o => `<div class="cls"><div><b>${esc(o.x.a.title)}</b> <span class="muted small">กำหนดส่ง ${esc(thDate(o.x.t.due_at, true))}</span><div class="small">${o.miss.map(s => esc(s.no + '. ' + (s.nickname || s.full_name))).join(', ')}</div></div><span class="cell c-missing">${o.miss.length} คน</span></div>`).join('') : '<p class="muted">ไม่มีงานค้างส่ง</p>'}</div>`;
  bindPair(t0, vStat);
  /* กดช่องที่ยังไม่ส่ง = ครูส่งงานแทนนักเรียน */
  $$('[data-sf]').forEach(b => b.onclick = () => { const [i, sid] = b.dataset.sf.split('|'), x = as[+i], s = st.find(y => y.id === sid); if (x && s) submitDialog(x.a, s, null, true); });
  if ($('#sCopy')) $('#sCopy').onclick = () => {
    const txt = `งานค้างส่ง ${nameOf('classes', t0.class_id)}\n` + overdue.map(o => `\n${o.x.a.title} (ครบกำหนด ${thDate(o.x.t.due_at)})\n` + o.miss.map(s => `- เลขที่ ${s.no} ${s.nickname || s.full_name}`).join('\n')).join('\n') + '\n\nส่งงานได้ที่ลิงก์ห้องเรียนในกลุ่มนี้';
    navigator.clipboard.writeText(txt).then(() => toast('คัดลอกแล้ว วางในไลน์กลุ่มได้เลย'), () => modal(`<h2>คัดลอกข้อความนี้</h2><textarea style="min-height:240px">${esc(txt)}</textarea><div class="bar"><span></span><button class="btn" data-close>ปิด</button></div>`));
  };
  $('#sX').onclick = e => run(e.currentTarget, async () => { await tick();
    const head = ['เลขที่', 'รหัส', 'ชื่อ-สกุล'].concat(as.map(x => x.a.title + (truthy(x.a.has_score) ? ` (${x.a.max_score})` : '')));
    const stTxt = c => c.key === 'graded' ? c.txt : ({ waiting: 'รอตรวจ', returned: 'ส่งกลับ', excused: 'ไม่ต้องส่ง', missing: 'ค้างส่ง', pending: '' })[c.key];
    const rows = grid.map(r => [r.s.no, r.s.id, r.s.full_name].concat(r.cells.map(stTxt)));
    await saveXlsx(`สถานะงาน_${nameOf('classes', t0.class_id)}.xlsx`.replace(/[\/\\]/g, '-'), [{ name: 'สถานะงาน', rows: [head].concat(rows) }]);
  }, 'กำลังสร้างไฟล์…');
}

/* ---------- สรุปภาพรวม (แดชบอร์ด) ---------- */
const pctCol = p => p == null ? 'var(--soft)' : p >= 80 ? 'var(--green)' : p >= 60 ? 'var(--yellow)' : 'var(--pink)';
const pctOf = (a, b) => b ? Math.round(a / b * 100) : null;
function hbar(label, p, right, sub) {
  return `<div class="hb"><div class="hb-l">${label}${sub ? `<span class="muted small">${sub}</span>` : ''}</div><div class="hb-t" role="img" aria-label="${p == null ? 'ไม่มีข้อมูล' : p + '%'}"><i style="width:${p || 0}%;background:${pctCol(p)}"></i></div><b class="hb-r">${right}</b></div>`;
}
/* การมาเรียนของห้อง (วิชาเดียว หรือทุกวิชาที่เห็น) */
function attSummary(cid, sid) {
  const ses = S.D.att_sessions.filter(x => x.class_id === cid && (!sid || x.subject_id === sid) && !truthy(x.holiday)).sort((a, b) => a.date.localeCompare(b.date));
  const ids = {}; ses.forEach(x => { ids[x.id] = x; });
  const mix = { present: 0, late: 0, sick: 0, leave: 0, absent: 0 }, per = {}, day = {};
  S.D.att_records.forEach(r => {
    const x = ids[r.session_id]; if (!x || !mix.hasOwnProperty(r.status)) return;
    const w = num(x.periods) || 1, ok = r.status === 'present' || r.status === 'late';
    mix[r.status] += w;
    const p = per[r.student_id] = per[r.student_id] || { tot: 0, ok: 0, absent: 0, late: 0 };
    p.tot += w; if (ok) p.ok += w; if (r.status === 'absent') p.absent += w; if (r.status === 'late') p.late += w;
    const d = day[x.date] = day[x.date] || { tot: 0, ok: 0 }; d.tot += w; if (ok) d.ok += w;
  });
  const tot = KEYS.reduce((s, k) => s + mix[k], 0);
  const days = Object.keys(day).sort().map(d => ({ date: d, pct: pctOf(day[d].ok, day[d].tot) }));
  return { sessions: ses.length, mix, tot, pct: pctOf(mix.present + mix.late, tot), per, days };
}
/* การส่งงานของห้อง: นับเฉพาะงานที่ถึงกำหนดแล้ว */
function workSummary(cid, sid) {
  const st = classStudents(cid), now = Date.now();
  const list = S.D.targets.filter(t => t.class_id === cid).map(t => ({ t, a: byId('assignments', t.assignment_id) }))
    .filter(x => x.a && x.a.status === 'published' && (!sid || x.a.subject_id === sid))
    .sort((x, y) => String(x.t.due_at).localeCompare(String(y.t.due_at)));
  const miss = {}; let sent = 0, need = 0;
  const rows = list.map(x => {
    let s1 = 0, n1 = 0, m1 = 0;
    st.forEach(s => {
      const c = workCell(x.a, x.t, s, S.D.submissions.find(y => y.assignment_id === x.a.id && y.student_id === s.id));
      if (c.key === 'excused') return;
      n1++; if (c.key === 'graded' || c.key === 'waiting' || c.key === 'returned') s1++;
      if (c.key === 'missing') { m1++; miss[s.id] = (miss[s.id] || 0) + 1; }
    });
    const due = x.t.due_at && new Date(x.t.due_at).getTime() < now;
    if (due) { sent += s1; need += n1; }
    return { a: x.a, t: x.t, sent: s1, n: n1, miss: m1, due };
  });
  return { rows, miss, pct: pctOf(sent, need), missTotal: Object.keys(miss).reduce((s, k) => s + miss[k], 0) };
}
function trendSvg(days) {
  const d = days.slice(-30);
  if (!d.length) return '';
  const dm = x => { const t = new Date(x + 'T00:00:00'); return t.getDate() + '/' + (t.getMonth() + 1); };
  return `<div class="tcol-wrap"><div class="tcols" role="img" aria-label="% มาเรียนรายวัน ${d.length} วัน"><i class="t80" title="80%"></i>
    ${d.map(x => `<button type="button" class="tcol" data-dd="${esc(x.date)}" title="${esc(thDate(x.date))} ${x.pct == null ? '-' : x.pct + '%'}"><span class="tv">${x.pct == null ? '-' : x.pct}</span><span class="tb"><i style="height:${Math.max(2, x.pct || 0)}%;background:${pctCol(x.pct)}"></i></span><span class="td">${dm(x.date)}</span></button>`).join('')}</div></div>
    <p class="muted small" style="margin:6px 0 0">ตัวเลขบนแท่ง = % มาเรียน (มา + สาย) · เส้นประ = 80% · กดที่แท่งเพื่อดูว่าวันนั้นเช็ควิชาอะไร</p>`;
}
/* การมาเรียนแยกวิชา (ห้องเดียว ทุกวิชาที่เห็น) */
function attBySubject(cid) {
  const subs = {}; S.D.att_sessions.filter(x => x.class_id === cid && !truthy(x.holiday)).forEach(x => { subs[x.subject_id] = (subs[x.subject_id] || 0) + 1; });
  const rows = Object.keys(subs).map(id => ({ id, n: subs[id], a: attSummary(cid, id) })).sort((x, y) => (x.a.pct == null ? 101 : x.a.pct) - (y.a.pct == null ? 101 : y.a.pct));
  return rows.length ? rows.map(r => hbar(esc(nameOf('subjects', r.id)), r.a.pct, r.a.pct == null ? '-' : r.a.pct + '%', `เช็ค ${r.n} ครั้ง`)).join('') + '<p class="muted small" style="margin:6px 0 0">% มาเรียน (มา + สาย) ของแต่ละวิชา เรียงจากน้อยไปมาก</p>' : '<p class="muted">ยังไม่มีการเช็คชื่อ</p>';
}
/* กดแท่งรายวัน: วันนั้นเช็ควิชาอะไรบ้าง */
function dayDetail(cid, sid, date) {
  const ses = S.D.att_sessions.filter(x => x.class_id === cid && x.date === date && (!sid || x.subject_id === sid));
  const rows = ses.map(x => {
    const rs = S.D.att_records.filter(r => r.session_id === x.id), c = {}; KEYS.forEach(k => { c[k] = rs.filter(r => r.status === k).length; });
    return { x, c, pct: pctOf(c.present + c.late, rs.length) };
  });
  modal(`<h2>${esc(thDate(date))}</h2><p class="muted small">${esc(nameOf('classes', cid))} · เช็คชื่อ ${ses.length} วิชา</p>
    ${rows.map(r => `<div class="dd"><div class="bar"><b>${esc(nameOf('subjects', r.x.subject_id))}</b><span class="cell" style="background:${pctCol(r.pct)}">${truthy(r.x.holiday) ? 'หยุด' : (r.pct == null ? '-' : r.pct + '%')}</span></div>
      <div class="muted small">${truthy(r.x.holiday) ? esc(r.x.holiday_name || 'วันหยุด') : KEYS.filter(k => r.c[k]).map(k => ST[k] + ' ' + r.c[k]).join(' · ')} · ${esc(r.x.periods || 1)} คาบ · บันทึกโดย ${esc(r.x.updated_by || '-')}</div></div>`).join('')}
    <div class="bar" style="margin-top:14px"><span></span><button class="btn" data-close>ปิด</button></div>`);
}
/* กราฟแท่งเทียบทุกห้อง: กรอบ = นักเรียนทั้งหมด, ข้างใน = มาเรียน (ฟ้า) / ส่งงาน (ส้ม) */
function cmpChart(rows) {
  const top = Math.max(10, ...rows.map(r => r.n)), step = top > 40 ? 20 : 10, max = Math.ceil(top / step) * step;
  const H = 220, T0 = 30, P = 6, bw = 62, ib = (bw - 3 * P) / 2, gap = P * 2, L = 30, W = L + rows.length * (bw + gap), y = v => T0 + H - (v / max * H);
  const ink = 'fill:#221c15';
  let s = `<svg class="cmpchart" viewBox="0 0 ${W} ${T0 + H + 44}" style="min-width:${rows.length > 5 ? rows.length * 70 + 30 : 0}px;max-width:${Math.round(W * 1.35)}px;margin:0 auto" role="img" aria-label="เทียบการมาเรียนและส่งงานทุกห้อง">`;
  for (let v = 0; v <= max; v += step) s += `<line x1="${L - 2}" x2="${W}" y1="${y(v)}" y2="${y(v)}" style="stroke:var(--soft)" stroke-width="1"/><text x="${L - 6}" y="${y(v) + 4}" font-size="10" text-anchor="end" style="fill:var(--mute)">${v}</text>`;
  rows.forEach((r, i) => {
    const x = L + gap / 2 + i * (bw + gap), nm = String(r.c.name), sp = nm.indexOf(' ');
    s += `<rect x="${x}" y="${y(r.n)}" width="${bw}" height="${y(0) - y(r.n)}" rx="9" style="fill:var(--soft)" stroke="currentColor" stroke-width="2.5"><title>${esc(nm)} นักเรียน ${r.n} คน</title></rect>`;
    s += `<text x="${x + bw / 2}" y="${y(r.n) - 7}" font-size="12" font-weight="700" text-anchor="middle" fill="currentColor">${r.n} คน</text>`;
    [[r.a, r.ap, '#8fc4ff', 'มาเรียน'], [r.w, r.wp, '#ffb169', 'ส่งงาน']].forEach(([v, p, c, lb], k) => {
      const bx = x + P + k * (ib + P);
      if (v == null) { s += `<text x="${bx + ib / 2}" y="${y(0) - 6}" font-size="11" text-anchor="middle" style="fill:var(--mute)">-</text>`; return; }
      const h = Math.max(2, y(0) - y(v)), inside = h >= 30;
      s += `<rect x="${bx}" y="${y(0) - h}" width="${ib}" height="${h}" rx="5" fill="${c}" stroke="currentColor" stroke-width="2"><title>${lb} ${v} คน (${p}%)</title></rect>`;
      const ty = inside ? y(v) + 15 : y(0) - h - 18;
      s += `<text x="${bx + ib / 2}" y="${ty}" font-size="12" font-weight="700" text-anchor="middle" style="${inside ? ink : 'fill:currentColor'}">${v}</text><text x="${bx + ib / 2}" y="${ty + 12}" font-size="9" text-anchor="middle" style="${inside ? ink : 'fill:currentColor'}">${p}%</text>`;
    });
    s += `<text x="${x + bw / 2}" y="${T0 + H + 16}" font-size="11" font-weight="600" text-anchor="middle" fill="currentColor">${esc(sp > 0 ? nm.slice(0, sp) : nm)}</text>` + (sp > 0 ? `<text x="${x + bw / 2}" y="${T0 + H + 30}" font-size="9.5" text-anchor="middle" style="fill:var(--mute)">${esc(nm.slice(sp + 1).slice(0, 14))}</text>` : '');
  });
  return s + `<line x1="${L - 2}" x2="${W}" y1="${y(0)}" y2="${y(0)}" stroke="currentColor" stroke-width="2.5"/></svg>`;
}
function vDash() {
  if (needSetup()) return;
  const st = S.dash, cid = st.class_id, sid = st.subject_id;
  const A = attSummary(cid, sid), W = workSummary(cid, sid), stu = classStudents(cid);
  const watch = stu.map(s => { const p = A.per[s.id] || { tot: 0, ok: 0, absent: 0 }; return { s, pct: pctOf(p.ok, p.tot), absent: p.absent, miss: W.miss[s.id] || 0 }; })
    .filter(r => (r.pct != null && r.pct < 80) || r.absent >= 2 || r.miss > 0)
    .sort((a, b) => (a.pct == null ? 101 : a.pct) - (b.pct == null ? 101 : b.pct) || b.miss - a.miss);
  const mixBar = A.tot ? `<div class="mixbar">${KEYS.filter(k => A.mix[k]).map(k => `<i class="c-${k}" style="flex:${A.mix[k]}" title="${ST_FULL[k]} ${A.mix[k]}"></i>`).join('')}</div>
    <div class="legend">${KEYS.map(k => `<span><i class="dot c-${k}"></i>${ST[k]} ${A.mix[k]} <span class="muted">(${pctOf(A.mix[k], A.tot)}%)</span></span>`).join('')}</div>` : '';
  let compare = '';
  if (wide()) {
    const rows = activeClasses().map(c => { const n = classStudents(c.id).length, a = attSummary(c.id, ''), w = workSummary(c.id, '');
      return { c, n, a: a.pct == null ? null : Math.round(a.pct * n / 100), ap: a.pct, w: w.pct == null ? null : Math.round(w.pct * n / 100), wp: w.pct }; });
    compare = `<div class="card"><h2>เทียบทุกห้อง <span class="muted small">ทุกวิชา</span></h2>
      ${rows.length ? `<div class="cmpwrap">${cmpChart(rows)}</div>
      <div class="lg"><span><i style="background:var(--soft)"></i>นักเรียนทั้งหมด</span><span><i style="background:#8fc4ff"></i>มาเรียน</span><span><i style="background:#ffb169"></i>ส่งงาน</span></div>` : '<p class="muted">ยังไม่มีห้อง</p>'}
      <p class="muted small">มาเรียน = จำนวนนักเรียนที่มาเฉลี่ยต่อคาบ (มา + สาย) · ส่งงาน = จำนวนที่ส่งเฉลี่ยต่องาน นับเฉพาะงานที่ถึงกำหนดแล้ว ไม่นับคนที่ครูให้ไม่ต้องส่ง</p></div>`;
  }
  main.innerHTML = `<div class="card"><div class="row">${pairPicker(st, true)}</div></div>
  <div class="stats4">
    <div><span class="chip green">มาเรียน</span><b>${A.pct == null ? '-' : A.pct + '%'}</b></div>
    <div><span class="chip blue">เช็คแล้ว</span><b>${A.sessions}<small class="muted" style="font-size:13px"> ครั้ง</small></b></div>
    <div><span class="chip yellow">ส่งงาน</span><b>${W.pct == null ? '-' : W.pct + '%'}</b></div>
    <div><span class="chip pink">ค้างส่ง</span><b>${W.missTotal}<small class="muted" style="font-size:13px"> ชิ้น</small></b></div></div>
  <div class="grid2">
  <div class="card"><div class="bar"><h2>การมาเรียน</h2>${sid ? '' : `<div class="seg sm" id="attMode" role="group" aria-label="แบบกราฟ"><button type="button" data-m="day" aria-pressed="${S.attMode !== 'sub'}">รายวัน</button><button type="button" data-m="sub" aria-pressed="${S.attMode === 'sub'}">รายวิชา</button></div>`}</div>
    ${A.days.length ? (!sid && S.attMode === 'sub' ? attBySubject(cid) : trendSvg(A.days, cid, sid)) + mixBar : '<p class="muted">ยังไม่มีการเช็คชื่อ</p>'}</div>
  <div class="card"><h2>การส่งงานแต่ละชิ้น</h2>${W.rows.length ? W.rows.slice().reverse().map(r => hbar(esc(r.a.title), pctOf(r.sent, r.n), `${r.sent}/${r.n}`, r.due ? (r.miss ? `ค้าง ${r.miss} คน` : 'ครบแล้ว') : 'ยังไม่ถึงกำหนด')).join('') : '<p class="muted">ยังไม่มีงานที่มอบให้</p>'}</div>
  </div>
  <div class="card"><div class="bar"><h2>นักเรียนที่ควรติดตาม</h2><span class="chip pink">${watch.length} คน</span></div>
    ${watch.length ? watch.map(r => `<div class="wl"><span class="wl-no">${esc(r.s.no || '-')}</span><div class="wl-b"><b>${esc(r.s.full_name)}</b>${r.s.nickname ? ` <span class="muted small">(${esc(r.s.nickname)})</span>` : ''}
      <div class="wl-c"><span class="cell" style="background:${pctCol(r.pct)}">มา ${r.pct == null ? '-' : r.pct + '%'}</span>${r.absent ? `<span class="cell c-absent">ขาด ${r.absent} คาบ</span>` : ''}${r.miss ? `<span class="cell c-missing">ค้าง ${r.miss} ชิ้น</span>` : ''}</div></div></div>`).join('') + `
    <p class="muted small">แสดงคนที่มาเรียนต่ำกว่า 80% ขาดตั้งแต่ 2 คาบ หรือมีงานเลยกำหนดที่ยังไม่ส่ง</p>` : '<p class="muted">ไม่มีใครน่าห่วง เยี่ยมมาก</p>'}</div>
  ${compare}
  ${isAdmin() && !S.viewing ? '<div class="card" id="bstCard"></div>' : ''}`;
  bindPair(st, vDash);
  if ($('#attMode')) $('#attMode').onclick = e => { const b = e.target.closest('button[data-m]'); if (b) { S.attMode = b.dataset.m; vDash(); } };
  $$('[data-dd]').forEach(b => b.onclick = () => dayDetail(cid, sid, b.dataset.dd));
  if ($('#bstCard')) botStatCard();
}
/* ---------- สถิติบอท (แอดมิน) ---------- */
async function botStatCard(force) {
  const B = S.bst || (S.bst = { range: 'week', role: '', cls: '', cache: {} });
  const el = $('#bstCard'); if (!el) return;
  const RG = [['today', 'วันนี้'], ['week', 'สัปดาห์นี้'], ['month', 'เดือนนี้'], ['all', 'ทั้งหมด']];
  const head = `<div class="bar"><h2>สถิติการใช้บอท</h2><div class="seg" id="bstR" role="group" aria-label="ช่วงเวลา">${RG.map(r => `<button type="button" data-r="${r[0]}" aria-pressed="${B.range === r[0]}">${r[1]}</button>`).join('')}</div></div>`;
  let d = B.cache[B.range];
  if (!d || force) {
    el.innerHTML = head + '<p class="muted">กำลังโหลด…</p>';
    bindR();
    try { d = await api('botStats', { range: B.range }); B.cache[B.range] = d || { none: true }; }
    catch (e) { el.innerHTML = head + `<p class="muted">${esc(e.message)}</p>`; bindR(); return; }
    if (!$('#bstCard')) return;
  }
  if (!d || d.none) { el.innerHTML = head + '<p class="muted">ยังไม่มีข้อมูล (ยังไม่ได้ติดตั้งบอท หรือ Core.gs ยังเป็นรุ่นเก่า)</p>'; return bindR(); }
  const ppl = (d.people || []).filter(p => (!B.role || p.role === B.role) && (!B.cls || (B.cls === '-' ? !p.cls : p.cls === B.cls)));
  const sum = ppl.reduce((a, p) => { a.ai += +p.ai || 0; a.data += +p.data || 0; return a; }, { ai: 0, data: 0 });
  const cls = d.classes || [], mx = Math.max(1, ...cls.map(c => +c.total || 0));
  const roles = (d.roles || []).map(r => r.role), clsNames = cls.map(c => c.cls);
  el.innerHTML = head + `<div class="stats4 bst4">
      <div><span class="chip blue">ถาม AI</span><b>${sum.ai}</b></div>
      <div><span class="chip orange">ถามข้อมูล</span><b>${sum.data}</b></div>
      <div><span class="chip yellow">รวม</span><b>${sum.ai + sum.data}</b></div>
      <div><span class="chip green">คนที่ใช้</span><b>${ppl.length}</b></div></div>
    ${cls.length ? `<h3 style="margin:14px 0 6px">แยกห้อง <span class="muted small">(นักเรียน)</span></h3>${cls.map(c => `<div class="bsb"><span class="bsb-l">${esc(c.cls)}</span><span class="bsb-t"><i class="ai" style="width:${(+c.ai || 0) / mx * 100}%"></i><i class="dt" style="width:${(+c.data || 0) / mx * 100}%"></i></span><b>${+c.total || 0}</b></div>`).join('')}
      <div class="lg"><span><i style="background:#8fc4ff"></i>ถาม AI</span><span><i style="background:#ffb169"></i>ถามข้อมูล</span></div>` : ''}
    <div class="row" style="margin-top:12px"><select id="bstRole" aria-label="กรองบทบาท"><option value="">ทุกบทบาท</option>${roles.map(r => `<option ${B.role === r ? 'selected' : ''}>${esc(r)}</option>`).join('')}</select>
      <select id="bstCls" aria-label="กรองห้อง"><option value="">ทุกห้อง</option>${clsNames.map(c => `<option ${B.cls === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}<option value="-" ${B.cls === '-' ? 'selected' : ''}>ไม่มีห้อง (ครู/แอดมิน)</option></select></div>
    ${ppl.length ? `<div class="scrollbox" style="max-height:50vh;margin-top:10px"><table class="bstt"><thead><tr><th>ชื่อ</th><th>บทบาท</th><th>ห้อง</th><th class="right">AI</th><th class="right">ข้อมูล</th><th class="right">รวม</th></tr></thead><tbody>
      ${ppl.map(p => `<tr><td><b>${esc(p.name)}</b></td><td class="muted small">${esc(p.role)}</td><td class="muted small">${esc(p.cls || '-')}</td><td class="right">${+p.ai || 0}</td><td class="right">${+p.data || 0}</td><td class="right"><b>${+p.total || 0}</b></td></tr>`).join('')}</tbody></table></div>`
      : '<p class="muted">ไม่มีการใช้บอทในช่วงนี้</p>'}
    <p class="muted small">${esc(d.label || '')} · นับจำนวนครั้งที่ถาม ไม่เก็บข้อความที่ถาม · ถาม AI = คุยทั่วไปกับบอท, ถามข้อมูล = ถามเรื่องเช็คชื่อ/งาน/รายชื่อ</p>`;
  bindR();
  $('#bstRole').onchange = e => { B.role = e.target.value; botStatCard(); };
  $('#bstCls').onchange = e => { B.cls = e.target.value; botStatCard(); };
  function bindR() { const s = $('#bstR'); if (s) s.onclick = e => { const b = e.target.closest('button[data-r]'); if (b && b.dataset.r !== B.range) { B.range = b.dataset.r; botStatCard(); } }; }
}

/* ---------- ห้อง วิชา นักเรียน ---------- */
function vPpl() {
  const p = S.ppl, D = S.D;
  if (!byId('classes', p.class_id)) p.class_id = (activeClasses()[0] || {}).id || '';
  const st = p.class_id ? classStudents(p.class_id) : [];
  const admin = S.me.role === 'admin';
  if (!admin && needSetup()) return;
  const allC = admin ? (D.all_classes || D.classes) : D.classes, allS = admin ? (D.all_subjects || D.subjects) : D.subjects;
  const tN = (D.term || {}).name;
  main.innerHTML = `${admin && !S.viewing ? `<div class="card termcard"><div class="bar"><h2>ภาคเรียน ${tN ? `<span class="chip yellow">${esc(tN)}</span>` : '<span class="chip pink">ยังไม่ได้ตั้ง</span>'}</h2><span class="tbl-actions"><button class="btn sm" id="tcTeach">👩‍🏫 จัดครูประจำวิชา</button><button class="btn sm acc" id="tcNew">${tN ? 'ขึ้นภาคเรียนใหม่ / เลื่อนชั้น' : 'ตั้งภาคเรียนแรก'}</button></span></div></div>` : ''}<div class="grid2">
   ${admin ? `<div class="card"><div class="bar"><h2>ห้องเรียน</h2><button class="btn sm pri" id="cAdd">+ เพิ่มห้อง</button></div>
     ${allC.length ? `<div class="scrollbox"><table><tbody>${allC.map(c => `<tr><td><b>${esc(c.name)}</b> <span class="muted small">${esc(c.term)}${truthy(c.archived) ? ' · ปิดแล้ว' : ''}</span></td><td class="right muted small">${classStudents(c.id).length} คน</td><td class="right"><button class="btn sm" data-ec="${esc(c.id)}">แก้ไข</button></td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">ยังไม่มีห้อง เช่น ม.1/1</p>'}</div>`
     : `<div class="card"><div class="bar"><h2>ห้องที่ฉันสอน</h2></div><div class="chips">${myPairs().map(x => `<span class="chip out yellow">${esc(x.label)}</span>`).join('') || '<span class="muted">ยังไม่ได้ตั้ง</span>'}</div><p class="muted small">เห็นและจัดการได้เฉพาะห้องและวิชาในรายการนี้ ถ้าต้องการเพิ่มหรือแก้ ติดต่อแอดมิน</p></div>`}
   <div class="card"><div class="bar"><h2>วิชา</h2><button class="btn sm pri" id="sAdd">+ เพิ่มวิชา</button></div>
     ${allS.length ? `<div class="scrollbox"><table><tbody>${subGroups(allS).map(g => (g.label ? `<tr class="grp"><td colspan="2">${esc(g.label)} <span class="muted small">${g.items.length} วิชา</span></td></tr>` : '') + g.items.map(s => `<tr><td><b>${esc(s.name)}</b> <span class="muted small">${esc(s.code)}</span></td><td class="right"><button class="btn sm" data-es="${esc(s.id)}">แก้ไข</button></td></tr>`).join('')).join('')}</tbody></table></div>` : '<p class="muted">ยังไม่มีวิชา เช่น คณิตศาสตร์ ค21101</p>'}</div></div>
  <div class="card"><div class="bar"><h2>รายชื่อนักเรียน ${esc(nameOf('classes', p.class_id))}</h2><span class="tbl-actions">
    <button class="btn sm" id="stLink">ลิงก์ไลน์กลุ่ม</button><button class="btn sm" id="stAdd">+ เพิ่มคน</button><button class="btn sm acc" id="stImp">นำเข้าจาก Excel</button></span></div>
    ${st.length ? `<table class="stl"><thead><tr><th>เลขที่</th><th>ชื่อ-สกุล</th><th>รหัส</th><th>LINE</th><th></th></tr></thead><tbody>
    ${st.map(s => `<tr><td class="t-no"><span>${esc(s.no || '-')}</span></td><td class="t-nm"><b>${esc(s.full_name)}</b>${s.nickname ? ` <span class="muted">(${esc(s.nickname)})</span>` : ''}</td><td class="t-id muted small">รหัส ${esc(s.id)}</td><td class="t-ln">${s.has_line ? '<span class="cell c-present">ผูก LINE แล้ว</span>' : '<span class="cell">ยังไม่ผูก</span>'}</td><td class="t-act right"><button class="btn sm" data-est="${esc(s.id)}">แก้ไข</button></td></tr>`).join('')}</tbody></table>
    <p class="muted small">นักเรียนผูก LINE เองตอนเปิดลิงก์ครั้งแรกโดยกรอกรหัสนักเรียน · ${st.filter(s => s.has_line).length}/${st.length} คนผูกแล้ว</p>` : '<p class="muted">ยังไม่มีนักเรียนในห้องนี้ นำเข้าจาก Excel ได้เลย</p>'}</div>`;
  if ($('#pC')) $('#pC').onchange = e => { setCls(e.target.value); go('ppl'); };
  if ($('#tcTeach')) $('#tcTeach').onclick = () => { if (S.termView) return toast('กลับภาคเรียนปัจจุบันก่อน'); classTeachEditor(p.class_id); };
  if ($('#tcNew')) $('#tcNew').onclick = () => { if (S.termView) return toast('กลับภาคเรียนปัจจุบันก่อน'); termWizard(); };
  if ($('#cAdd')) $('#cAdd').onclick = () => editClass({});
  if ($('#stLink')) $('#stLink').onclick = () => p.class_id ? classLink(p.class_id) : toast('ยังไม่มีห้อง');
  $('#sAdd').onclick = () => editSubject({});
  $('#stAdd').onclick = () => p.class_id ? editStudent({ class_id: p.class_id }) : toast('เพิ่มห้องก่อน');
  $('#stImp').onclick = () => p.class_id ? importDialog() : toast('เพิ่มห้องก่อน');
  main.onclick = e => {
    if (S.view !== 'ppl') return;
    const b = e.target.closest('[data-ec],[data-es],[data-est]'); if (!b) return;
    if (b.dataset.ec) editClass(byId('classes', b.dataset.ec));
    if (b.dataset.es) editSubject(byId('subjects', b.dataset.es));
    if (b.dataset.est) editStudent(byId('students', b.dataset.est));
  };
  function editClass(c) {
    modal(`<h2>${c.id ? 'แก้ไขห้อง' : 'เพิ่มห้อง'}</h2><div class="row"><div><label class="f" for="cN">ชื่อห้อง</label><input id="cN" value="${esc(c.name || '')}" placeholder="ม.1/1"></div><div><label class="f" for="cT">ภาคเรียน</label><input id="cT" value="${esc(c.term || '')}" placeholder="2/2569"></div></div>
    ${c.id ? `<p><label><input type="checkbox" id="cA" ${truthy(c.archived) ? 'checked' : ''}> ปิดห้อง (ซ่อนจากรายการ)</label></p>` : ''}
    <div class="bar" style="margin-top:14px">${c.id && admin ? '<button class="btn danger" id="cDel">ลบ</button>' : '<span></span>'}<span class="tbl-actions"><button class="btn" data-close>ยกเลิก</button><button class="btn pri" id="cOk">บันทึก</button></span></div>`);
    $('#cOk').onclick = e => run(e.currentTarget, async () => { const r = await api('saveClass', { id: c.id, name: $('#cN').value, term: $('#cT').value, archived: $('#cA') ? $('#cA').checked : false }); await reload(); if (!S.cls) setCls(r.id); closeModal(); go('ppl'); }, 'กำลังบันทึก…');
    if ($('#cDel')) $('#cDel').onclick = e => run(e.currentTarget, async () => { await api('deleteClass', { id: c.id }); S.D.classes = S.D.classes.filter(x => x.id !== c.id); closeModal(); go('ppl'); }, 'กำลังลบ…');
  }
  function editSubject(s) {
    modal(`<h2>${s.id ? 'แก้ไขวิชา' : 'เพิ่มวิชา'}</h2><div class="row"><div><label class="f" for="sN">ชื่อวิชา</label><input id="sN" value="${esc(s.name || '')}" placeholder="คณิตศาสตร์"></div><div><label class="f" for="sCd">รหัสวิชา</label><input id="sCd" value="${esc(s.code || '')}" placeholder="ค21101"></div></div>
    <div class="bar" style="margin-top:14px">${s.id && admin ? '<button class="btn danger" id="sDel">ลบ</button>' : '<span></span>'}<span class="tbl-actions"><button class="btn" data-close>ยกเลิก</button><button class="btn pri" id="sOk">บันทึก</button></span></div>`);
    $('#sOk').onclick = e => run(e.currentTarget, async () => { const r = await api('saveSubject', { id: s.id, name: $('#sN').value, code: $('#sCd').value }); await reload(); closeModal(); toast(isAdmin() ? 'บันทึกวิชาแล้ว' : 'บันทึกแล้ว อย่าลืมเพิ่มวิชานี้ใน "ห้องที่ฉันสอน"'); vPpl(); }, 'กำลังบันทึก…');
    if ($('#sDel')) $('#sDel').onclick = e => run(e.currentTarget, async () => { await api('deleteSubject', { id: s.id }); S.D.subjects = S.D.subjects.filter(x => x.id !== s.id); closeModal(); vPpl(); }, 'กำลังลบ…');
  }
  function editStudent(s) {
    const isNew = !s.id;
    modal(`<h2>${isNew ? 'เพิ่มนักเรียน' : 'แก้ไขนักเรียน'}</h2>
    <div class="row"><div><label class="f" for="tId">รหัสนักเรียน</label><input id="tId" value="${esc(s.id || '')}" ${isNew ? '' : 'disabled'}></div><div><label class="f" for="tNo">เลขที่</label><input id="tNo" value="${esc(s.no || '')}" inputmode="numeric"></div></div>
    <label class="f" for="tN" style="margin-top:10px">ชื่อ-สกุล</label><input id="tN" value="${esc(s.full_name || '')}">
    <div class="row" style="margin-top:10px"><div><label class="f" for="tNick">ชื่อเล่น</label><input id="tNick" value="${esc(s.nickname || '')}"></div><div><label class="f" for="tC">ห้อง</label><select id="tC">${opts(activeClasses(), s.class_id)}</select></div></div>
    <label class="f" for="tPin" style="margin-top:10px">PIN ยืนยันตอนผูก LINE (ไม่บังคับ)</label><input id="tPin" value="${esc(s.pin || '')}" inputmode="numeric">
    ${s.has_line ? '<p><label><input type="checkbox" id="tUn"> ปลดการผูก LINE (ให้นักเรียนผูกใหม่)</label></p>' : ''}
    ${!isNew ? `<p><label><input type="checkbox" id="tOff" ${truthy(s.active === '' ? true : s.active) ? '' : 'checked'}> ย้ายออก / ไม่แสดงในรายชื่อ</label></p>` : ''}
    <div class="bar" style="margin-top:14px">${!isNew && admin ? '<button class="btn danger" id="tDel">ลบ</button>' : '<span></span>'}<span class="tbl-actions"><button class="btn" data-close>ยกเลิก</button><button class="btn pri" id="tOk">บันทึก</button></span></div>`);
    $('#tOk').onclick = e => run(e.currentTarget, async () => {
      const r = await api('saveStudent', { id: $('#tId').value, no: $('#tNo').value, full_name: $('#tN').value, nickname: $('#tNick').value, class_id: $('#tC').value, pin: $('#tPin').value, unlink: $('#tUn') ? $('#tUn').checked : false, active: $('#tOff') ? !$('#tOff').checked : true });
      r.has_line = !!r.line_user_id; delete r.line_user_id;
      S.D.students = S.D.students.filter(x => x.id !== r.id).concat(r); closeModal(); vPpl();
    });
    if ($('#tDel')) $('#tDel').onclick = e => run(e.currentTarget, async () => { await api('deleteStudent', { id: s.id }); S.D.students = S.D.students.filter(x => x.id !== s.id); closeModal(); vPpl(); }, 'กำลังลบ…');
  }
  function importDialog() {
    let rows = [];
    modal(`<h2>นำเข้ารายชื่อ ${esc(nameOf('classes', p.class_id))}</h2>
    <p class="muted small">ไฟล์ Excel/CSV ที่มีหัวคอลัมน์ เช่น <b>เลขที่ · รหัสนักเรียน · ชื่อ-สกุล</b> (หรือ คำนำหน้า/ชื่อ/นามสกุล แยกกัน) · ชื่อเล่น · PIN ระบบหาหัวตารางให้เอง ถ้ารหัสซ้ำกับที่มีอยู่จะอัปเดตข้อมูลเดิม</p>
    <div class="tbl-actions"><input type="file" id="iF" accept=".xlsx,.xls,.csv"><button class="btn sm" id="iTpl" type="button">ดาวน์โหลดไฟล์ตัวอย่าง</button></div>
    <div id="iPrev" style="margin-top:10px"></div>
    <div class="bar" style="margin-top:14px"><button class="btn" data-close>ยกเลิก</button><button class="btn pri" id="iOk" disabled>นำเข้า</button></div>`);
    $('#iTpl').onclick = () => saveXlsx('ตัวอย่างรายชื่อนักเรียน.xlsx', [{ name: 'รายชื่อ', rows: [['เลขที่', 'รหัสนักเรียน', 'คำนำหน้า', 'ชื่อ', 'นามสกุล', 'ชื่อเล่น', 'PIN'], [1, '12345', 'เด็กชาย', 'สมชาย', 'ใจดี', 'ชาย', ''], [2, '12346', 'เด็กหญิง', 'สมหญิง', 'รักเรียน', 'หญิง', '']] }]);
    $('#iF').onchange = async e => {
      $('#iOk').disabled = true; $('#iPrev').innerHTML = `<p class="muted">${SPIN}กำลังอ่านไฟล์ Excel…</p>`; await tick();
      try { rows = parseRoster(await e.target.files[0].arrayBuffer()); } catch (x) { rows = []; toast(x.message); }
      $('#iPrev').innerHTML = rows.length ? `<p><b>พบ ${rows.length} คน</b></p><div class="scroll" style="max-height:260px"><table><thead><tr><th>เลขที่</th><th>รหัส</th><th>ชื่อ-สกุล</th><th>ชื่อเล่น</th></tr></thead><tbody>${rows.slice(0, 60).map(r => `<tr><td>${esc(r.no)}</td><td>${esc(r.id)}</td><td>${esc(r.full_name)}</td><td>${esc(r.nickname)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">ไม่พบข้อมูล ตรวจว่ามีคอลัมน์รหัสนักเรียน</p>';
      $('#iOk').disabled = !rows.length;
    };
    $('#iOk').onclick = e => run(e.currentTarget, async () => { const r = await api('importStudents', { class_id: p.class_id, rows }); busy('นำเข้าเสร็จแล้ว กำลังโหลดรายชื่อใหม่…'); await reload(); closeModal(); toast(`นำเข้า ${r.count} คนแล้ว`); vPpl(); }, { label: 'กำลังนำเข้า…', overlay: `กำลังนำเข้า ${rows.length} คน…`, sub: 'รายชื่อเยอะอาจใช้เวลาสักครู่' });
  }
}
function parseRoster(buf) {
  if (!window.XLSX) throw new Error('โหลดตัวอ่าน Excel ไม่สำเร็จ');
  const wb = XLSX.read(buf, { type: 'array' });
  const aoa = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: false, defval: '' });
  const norm = v => String(v).replace(/\s+/g, '').toLowerCase();
  const find = (hdr, keys) => hdr.findIndex(h => keys.some(k => norm(h) === k || norm(h).includes(k)));
  let hi = -1, col;
  for (let i = 0; i < Math.min(aoa.length, 15); i++) {
    const h = aoa[i];
    const id = find(h, ['รหัสนักเรียน', 'เลขประจำตัว', 'รหัส', 'studentid', 'id']);
    if (id >= 0) {
      hi = i; col = { id, no: find(h, ['เลขที่', 'no']), full: find(h, ['ชื่อ-สกุล', 'ชื่อ-นามสกุล', 'ชื่อสกุล', 'fullname']), pre: find(h, ['คำนำหน้า', 'prefix']),
        first: h.findIndex(x => norm(x) === 'ชื่อ' || norm(x) === 'firstname'), last: find(h, ['นามสกุล', 'lastname']), nick: find(h, ['ชื่อเล่น', 'nickname']), pin: find(h, ['pin', 'รหัสยืนยัน']) };
      break;
    }
  }
  if (hi < 0) throw new Error('ไม่พบหัวคอลัมน์ "รหัสนักเรียน" ใน 15 แถวแรก');
  const g = (r, i) => i >= 0 ? String(r[i] || '').trim() : '';
  return aoa.slice(hi + 1).map(r => ({
    id: g(r, col.id).replace(/\.0$/, ''), no: g(r, col.no),
    full_name: col.full >= 0 && col.full !== col.last ? g(r, col.full) : [g(r, col.pre), g(r, col.first), g(r, col.last)].filter(Boolean).join(' ').replace(/^(เด็กชาย|เด็กหญิง|นาย|นางสาว|นาง|ด\.ช\.|ด\.ญ\.)\s+/, '$1'),
    nickname: g(r, col.nick), pin: g(r, col.pin)
  })).filter(r => r.id && r.full_name);
}

/* ---------- สมาชิก (แอดมิน) ---------- */
function vMem() {
  const ms = S.D.members.slice().sort((a, b) => (a.role === 'pending' ? -1 : 0) - (b.role === 'pending' ? -1 : 0) || String(a.created_at).localeCompare(String(b.created_at)));
  const RL = { pending: 'รออนุมัติ', student: 'นักเรียน', teacher: 'ครู', admin: 'แอดมิน', blocked: 'ระงับ / ไม่ได้สอนแล้ว' };
  main.onclick = null;
  const mainOf = m => m.alias_of && S.D.members.find(x => x.id === m.alias_of);
  const row = m => mainOf(m) ? `<tr data-m="${esc(m.id)}" class="alias"><td class="t-fn"><b>${esc(teaName(mainOf(m)))}</b> <span class="chip out purple small">บัญชีสำรอง</span></td><td class="t-dn muted small">LINE: ${esc(m.display_name)}</td><td class="t-rl muted small" colspan="2">ใช้สิทธิ์และตารางสอนของ ${esc(mainOf(m).full_name || '')} (LINE: ${esc(mainOf(m).display_name)})</td><td class="t-act right"><span class="tbl-actions"><button class="btn sm" data-al="${esc(m.id)}">เปลี่ยน / ยกเลิก</button></span></td></tr>`
    : `<tr data-m="${esc(m.id)}"><td class="t-fn"><b>${esc(m.full_name || '-')}</b>${m.role !== 'student' && m.nickname ? ` <span class="muted small">(${esc(teaName(m))})</span>` : ''}${m.role !== 'student' ? ` <button type="button" class="editname" data-en="${esc(m.id)}" aria-label="แก้ชื่อ">✏️</button>` : ''}</td><td class="t-dn muted small">LINE: ${esc(m.display_name)}</td><td class="t-rl"><select class="rl" aria-label="บทบาท">${Object.keys(RL).map(k => `<option value="${k}" ${m.role === k ? 'selected' : ''}>${RL[k]}</option>`).join('')}</select></td>
    <td class="t-sid"><input class="sid" value="${esc(m.student_id)}" placeholder="รหัสนักเรียน" aria-label="รหัสนักเรียน"></td><td class="t-act right"><span class="tbl-actions">${m.role === 'pending' ? `<button class="btn sm acc" data-ok="${esc(m.id)}">อนุมัติเป็นครู</button>` : ''}${m.role === 'teacher' || m.role === 'admin' ? `<button class="btn sm${S.D.teaching.some(t => t.teacher_id === m.id) ? '' : ' acc'}" data-tt="${esc(m.id)}">ตารางสอน (${S.D.teaching.filter(t => t.teacher_id === m.id).length})</button>` : ''}${m.id !== S.me.id && m.role !== 'student' && !S.D.members.some(x => x.alias_of === m.id) ? `<button class="btn sm" data-al="${esc(m.id)}" title="ครูคนนี้ใช้ LINE อีกบัญชี">บัญชีสำรอง</button>` : ''}<button class="btn sm pri" data-save>บันทึก</button></span></td></tr>`;
  const head = '<table class="mbl"><thead><tr><th>ชื่อ</th><th>LINE</th><th>บทบาท</th><th>รหัสนักเรียน</th><th></th></tr></thead><tbody>';
  const allSt = S.D.students || [], clsOf = m => { const st = allSt.find(x => String(x.id) === String(m.student_id)); return st ? st.class_id : ''; };
  const pend = ms.filter(m => m.role === 'pending'), tea = ms.filter(m => m.role === 'teacher' || m.role === 'admin'),
    stu = ms.filter(m => m.role === 'student'), blk = ms.filter(m => m.role === 'blocked');
  const cls = (S.D.all_classes || S.D.classes || []).filter(c => !truthy(c.archived));
  if (S.memCls === undefined) S.memCls = '';
  const stuShown = stu.filter(m => !S.memCls || (S.memCls === '-' ? !clsOf(m) : clsOf(m) === S.memCls))
    .sort((x, y) => { const a1 = allSt.find(z => String(z.id) === String(x.student_id)) || {}, b1 = allSt.find(z => String(z.id) === String(y.student_id)) || {}; return String(a1.class_id || '~').localeCompare(String(b1.class_id || '~')) || num(a1.no) - num(b1.no); });
  const group = (title, chip, list, extra, empty) => `<div class="card memgrp"><div class="bar"><h2>${title} <span class="chip ${chip}">${list.length}</span></h2>${extra || ''}</div>
    ${list.length ? head + list.map(row).join('') + '</tbody></table>' : `<p class="muted">${empty}</p>`}</div>`;
  main.innerHTML = `<div class="card"><h2>สมาชิกที่เข้าผ่าน LINE</h2><p class="muted small">ทุกคนในไลน์กลุ่มที่เปิดลิงก์จะมาอยู่ที่นี่ ตั้งบทบาทได้ว่าเป็นนักเรียนหรือครู ครูที่ลงทะเบียนใหม่จะขึ้นเป็น "รออนุมัติ" กด "อนุมัติเป็นครู" แล้วกำหนดวิชาและห้องที่สอน</p></div>
  ${pend.length ? group('รออนุมัติ', 'pink', pend, '', '') : ''}
  ${group('ครูและแอดมิน', 'yellow', tea, '', 'ยังไม่มีครู')}
  ${group('นักเรียน', 'green', stuShown, `<select id="memCls" aria-label="กรองตามห้อง" style="width:auto;max-width:55vw"><option value="">ทุกห้อง (${stu.length})</option>${cls.map(c => `<option value="${esc(c.id)}" ${S.memCls === c.id ? 'selected' : ''}>${esc(c.name)} (${stu.filter(m => clsOf(m) === c.id).length})</option>`).join('')}${stu.some(m => !clsOf(m)) ? `<option value="-" ${S.memCls === '-' ? 'selected' : ''}>ไม่พบห้อง (${stu.filter(m => !clsOf(m)).length})</option>` : ''}</select>`, S.memCls ? 'ไม่มีนักเรียนในห้องนี้ที่ผูก LINE แล้ว' : 'ยังไม่มีนักเรียนลงทะเบียน')}
  ${blk.length ? group('ระงับ / ไม่ได้สอนแล้ว', 'out', blk, '', '') : ''}`;
  $('#memCls').onchange = e => { S.memCls = e.target.value; vMem(); };
  $$('[data-tt]').forEach(b => b.onclick = () => teachingEditor(b.dataset.tt));
  $$('[data-en]').forEach(b => b.onclick = () => nameEditor(S.D.members.find(x => x.id === b.dataset.en)));
  $$('[data-al]').forEach(b => b.onclick = () => aliasEditor(S.D.members.find(x => x.id === b.dataset.al)));
  $$('[data-save]').forEach(b => b.onclick = () => {
    const tr = b.closest('tr');
    const before = (S.D.members.find(x => x.id === tr.dataset.m) || {}).role;
    run(b, async () => {
      const r = await api('setRole', { id: tr.dataset.m, role: $('.rl', tr).value, student_id: $('.sid', tr).value });
      await reload(); toast('บันทึกบทบาทแล้ว');
      if ((r.role === 'teacher' || r.role === 'admin') && before !== r.role && !S.D.teaching.some(t => t.teacher_id === r.id)) teachingEditor(r.id, true); else vMem();
    }, 'กำลังบันทึก…');
  });
  $$('[data-ok]').forEach(b => b.onclick = () => run(b, async () => {
    const r = await api('setRole', { id: b.dataset.ok, role: 'teacher', student_id: '' });
    await reload(); toast('อนุมัติแล้ว ตั้งวิชาและห้องที่สอนต่อได้เลย'); teachingEditor(r.id, true);
  }, 'กำลังอนุมัติ…'));
  if (isAdmin()) { main.insertAdjacentHTML('beforeend', '<div class="card testcard" id="testCard"></div>'); drawTestCard(); }
}

/* ---------- โหมดทดสอบ (แอดมิน) ---------- */
function drawTestCard() {
  const box = $('#testCard'); if (!box) return;
  const t = S.test;
  if (!t) {
    box.classList.remove('on');
    box.innerHTML = `<h2>🧪 โหมดทดสอบ</h2>
    <p class="muted small">ลองใช้ระบบจริงกับครูและนักเรียนได้เต็มที่ (เช็คชื่อ สั่งงาน ส่งงาน ตรวจงาน) แล้วกดปุ่มเดียวให้ทุกอย่างกลับเหมือนก่อนทดสอบ</p>
    <button class="btn acc" id="tsStart">🧪 เริ่มทดสอบ</button>`;
    $('#tsStart').onclick = () => {
      modal(`<h2>🧪 เริ่มทดสอบ</h2>
      <p>ระบบจะบันทึกสำเนาข้อมูลตอนนี้ไว้ทั้งหมด</p>
      <p class="muted">ระหว่างทดสอบ ทุกคนใช้งานได้ตามปกติ ทั้งลงทะเบียน เช็คชื่อ สั่งงาน ส่งงาน และตรวจงาน และทุกหน้าจะมีป้าย "โหมดทดสอบ"</p>
      <p>เมื่อกด "จบการทดสอบ" ทุกอย่างจะกลับเหมือนตอนนี้ <b>รวมถึงห้อง วิชา รายชื่อนักเรียน สมาชิกที่ลงทะเบียน และตารางสอนที่สร้างระหว่างทดสอบ</b></p>
      <p class="warnbox">ตั้งค่าจริงที่ต้องการเก็บไว้ ให้ทำก่อนกดเริ่มทดสอบ</p>
      <div class="bar"><button class="btn" data-close>ยกเลิก</button><button class="btn acc" id="tsGo">เริ่มเลย</button></div>`);
      $('#tsGo').onclick = e => run(e.currentTarget, async () => {
        await api('testStart'); closeModal(); drawTestCard(); toast('เริ่มโหมดทดสอบแล้ว');
      }, { label: 'กำลังเริ่ม…', overlay: 'กำลังบันทึกสำเนาข้อมูลก่อนทดสอบ…', sub: 'ใช้เวลาไม่กี่วินาที' });
    };
    return;
  }
  const mins = Math.max(0, Math.round((Date.now() - Number(t.start)) / 60000));
  box.classList.add('on');
  box.innerHTML = `<h2>🧪 กำลังอยู่ในโหมดทดสอบ</h2>
  <p>เริ่มเมื่อ <b>${esc(thDate(new Date(Number(t.start)).toISOString(), true))}</b> (${mins < 60 ? mins + ' นาที' : Math.floor(mins / 60) + ' ชั่วโมง ' + (mins % 60) + ' นาที'}ที่แล้ว)${t.by ? ' โดย ' + esc(t.by) : ''}</p>
  ${t.snap_url ? `<p class="small"><a href="${esc(safeUrl(t.snap_url))}" target="_blank" rel="noopener">เปิดสำเนาข้อมูลก่อนทดสอบ ↗</a></p>` : ''}
  <div class="tbl-actions"><button class="btn danger" id="tsEnd">🔴 จบการทดสอบ และรีเซ็ต</button><button class="btn sm" id="tsKeep">จบแบบเก็บข้อมูลไว้ใช้ต่อ</button></div>`;
  $('#tsEnd').onclick = () => {
    modal(`<h2>🔴 จบการทดสอบ</h2>
    <p>ระบบจะ</p>
    <ol class="steps">
      <li>สำรองผลการทดสอบไว้ในโฟลเดอร์ <b>สำรองข้อมูล</b> (ชื่อขึ้นต้นด้วย "ผลการทดสอบ")</li>
      <li>ย้ายไฟล์ที่ส่งหรือแนบระหว่างทดสอบไปถังขยะ</li>
      <li>คืนข้อมูลทุกตารางให้เหมือนตอนกดเริ่มทดสอบ: ห้อง วิชา นักเรียน เช็คชื่อ งาน คะแนน สมาชิก ตารางสอน</li>
      <li>ทุกคนที่เปิดหน้าเว็บค้างไว้จะโหลดใหม่ คนที่ลงทะเบียนระหว่างทดสอบต้องลงทะเบียนใหม่</li>
    </ol>
    <p class="warnbox">ใช้เวลาประมาณ 1–2 นาที ระหว่างนี้อย่าปิดหน้านี้</p>
    <label class="small"><input type="checkbox" id="tsOk"> เข้าใจแล้ว ข้อมูลที่ทดสอบจะหายทั้งหมด</label>
    <div class="bar" style="margin-top:12px"><button class="btn" data-close>ยกเลิก</button><button class="btn danger" id="tsGo" disabled>รีเซ็ตเลย</button></div>`);
    $('#tsOk').onchange = e => { $('#tsGo').disabled = !e.target.checked; };
    $('#tsGo').onclick = e => run(e.currentTarget, async () => {
      busy('กำลังรีเซ็ตข้อมูล…', 'สำรองผล → ล้างไฟล์ทดสอบ → คืนข้อมูล อย่าปิดหน้านี้');
      const r = await api('testEnd', { keep: false });
      endDone(r);
    }, { label: 'กำลังรีเซ็ต…' }).finally(unbusy);
  };
  $('#tsKeep').onclick = () => {
    modal(`<h2>จบโหมดทดสอบ แต่เก็บข้อมูลไว้</h2><p class="muted">ข้อมูลที่ทดสอบไว้จะกลายเป็นข้อมูลจริง ใช้ต่อได้เลย ไม่มีการลบหรือคืนค่า สำเนาก่อนทดสอบยังอยู่ในโฟลเดอร์สำรองข้อมูล</p>
    <div class="bar"><button class="btn" data-close>ยกเลิก</button><button class="btn pri" id="tsGo">จบโหมดทดสอบ</button></div>`);
    $('#tsGo').onclick = e => run(e.currentTarget, async () => { const r = await api('testEnd', { keep: true }); endDone(r); }, 'กำลังบันทึก…');
  };
}
function endDone(r) {
  modal(r.kept ? `<h2>จบโหมดทดสอบแล้ว</h2><p>เก็บข้อมูลที่ทดสอบไว้ใช้ต่อเรียบร้อย</p><div class="bar"><span></span><button class="btn pri" id="tsReload">ตกลง</button></div>`
    : `<h2>✅ จบการทดสอบแล้ว</h2><p>ข้อมูลกลับเหมือนก่อนเริ่มทดสอบ</p>
    <ul class="steps"><li>ย้ายไฟล์ทดสอบไปถังขยะ ${Number(r.trashed) || 0} ไฟล์</li><li>ผลการทดสอบเก็บไว้ในโฟลเดอร์สำรองข้อมูล${r.result_url ? ` (<a href="${esc(safeUrl(r.result_url))}" target="_blank" rel="noopener">เปิดดู ↗</a>)` : ''}</li><li>ทุกคนที่เปิดหน้าเว็บค้างไว้จะโหลดใหม่เอง</li></ul>
    <div class="bar"><span></span><button class="btn pri" id="tsReload">เริ่มใช้งานจริง</button></div>`);
  $('#tsReload').onclick = () => { closeModal(); $('#tabs').hidden = true; bootScreen('กำลังโหลดข้อมูลใหม่…'); (window.APP_BOOT || boot)(); };
}

/* ---------- ตารางสอน (ห้อง + วิชา) ---------- */
/* บัญชีสำรอง: ครูคนเดิมใช้ LINE 2 บัญชี */
function aliasEditor(m) {
  const mains = S.D.members.filter(x => (x.role === 'teacher' || x.role === 'admin') && x.id !== m.id && !x.alias_of);
  modal(`<h2>บัญชีสำรอง</h2><p class="muted small">ใช้เมื่อครูคนเดียวกันเข้าระบบด้วย LINE อีกบัญชี บัญชีนี้ (LINE: <b>${esc(m.display_name)}</b>) จะใช้ชื่อ สิทธิ์ และตารางสอนของบัญชีหลักทุกอย่าง ระบบและบอทนับเป็นคนเดียว ตารางสอนเดิมของบัญชีนี้จะถูกลบ งานที่สร้างไว้จะย้ายไปเป็นของบัญชีหลัก</p>
    <label class="f" for="alM">เป็นบัญชีสำรองของ</label><select id="alM"><option value="">— ไม่ใช่บัญชีสำรอง —</option>${mains.map(x => `<option value="${esc(x.id)}" ${m.alias_of === x.id ? 'selected' : ''}>${esc(teaName(x))} · ${esc(x.full_name || '')} (LINE: ${esc(x.display_name)})</option>`).join('')}</select>
    <div class="bar" style="margin-top:14px"><button class="btn" data-close>ยกเลิก</button><button class="btn pri" id="alOk">บันทึก</button></div>`);
  $('#alOk').onclick = e => run(e.currentTarget, async () => {
    await api('setAlias', { id: m.id, main_id: $('#alM').value });
    await reload(); closeModal(); toast($('#alM') && $('#alM').value ? 'ผูกเป็นบัญชีสำรองแล้ว' : 'บันทึกแล้ว'); vMem();
  }, 'กำลังบันทึก…');
}
function teachingEditor(tid, justApproved) {
  const who = (justApproved ? '✅ อนุมัติแล้ว · ' : '') + (tid === S.me.id ? 'ห้องที่ฉันสอน' : 'ตารางสอนของ ' + ((S.D.members.find(m => m.id === tid) || {}).full_name || ''));
  let pairs = S.D.teaching.filter(t => t.teacher_id === tid).map(t => ({ class_id: t.class_id, subject_id: t.subject_id }));
  const cls = S.D.all_classes.filter(c => !truthy(c.archived)), subs = S.D.all_subjects;
  const nm = (l, id) => (l.find(x => x.id === id) || {}).name || '-';
  const draw = () => {
    $('#tPairs').innerHTML = pairs.length ? pairs.map((x, i) => `<span class="chip out yellow" style="font-size:14px">${esc(subLabel(subs.find(s => s.id === x.subject_id)))} · ${esc(nm(cls, x.class_id))} <button type="button" class="btn sm" data-rm="${i}" aria-label="เอาออก" style="min-height:26px;padding:0 8px;box-shadow:none">×</button></span>`).join('') : '<span class="muted">ยังไม่มี เพิ่มด้านล่าง</span>';
  };
  modal(`<h2>${esc(who)}</h2><p class="muted small">เลือกห้อง แล้วเลือกวิชาของชั้นนั้น กด "+ เพิ่มลงรายการ" ทีละวิชา ห้องจะค้างไว้ให้เพิ่มวิชาถัดไปได้ทันที</p>
  <div class="chips" id="tPairs" style="margin:10px 0 14px"></div>
  <div class="row"><div><label class="f" for="tpC">ห้อง</label><select id="tpC">${opts(cls, (cls[0] || {}).id)}</select></div>
  <div><label class="f" for="tpS">วิชา</label><select id="tpS"></select></div></div>
  <button type="button" class="btn" id="tpAdd" style="margin-top:12px;width:100%">+ เพิ่มลงรายการ</button>
  ${subs.length ? '' : '<p class="muted small">ยังไม่มีวิชาในระบบ เพิ่มวิชาในหน้า "ห้องและนักเรียน" ก่อน</p>'}
  <div class="bar" style="margin-top:16px"><button class="btn" data-close>ยกเลิก</button><button class="btn pri" id="tpOk">บันทึก</button></div>`);
  draw();
  if (justApproved) $('#modalBody p.muted').insertAdjacentHTML('afterend', '<p class="warnbox small">เลือกวิชาและห้องที่ครูคนนี้สอน ครูจะเห็นเฉพาะห้องและวิชาเหล่านี้ (ข้ามไปก่อนได้ กำหนดทีหลังได้ที่แท็บสมาชิก ครูจะยังใช้งานไม่ได้จนกว่าจะกำหนด)</p>');
  /* เลือกห้องก่อน แล้วช่องวิชาขึ้นเฉพาะวิชาของชั้นนั้น (ไม่รวมที่เพิ่มไปแล้ว) */
  const fillSubs = () => {
    const cid = $('#tpC').value, lv = classLevel(cid);
    let list = lv ? subs.filter(x => subLevel(x) === lv) : [];
    if (!list.length) list = subs;
    list = list.filter(x => !pairs.some(p => p.class_id === cid && p.subject_id === x.id));
    $('#tpS').innerHTML = `<option value="">${list.length ? 'เลือกวิชา' : 'เพิ่มครบทุกวิชาของห้องนี้แล้ว'}</option>` + list.map(x => `<option value="${esc(x.id)}">${esc(subLabel(x))}</option>`).join('');
  };
  $('#tpC').onchange = fillSubs; fillSubs();
  $('#tPairs').onclick = e => { const b = e.target.closest('[data-rm]'); if (b) { pairs.splice(+b.dataset.rm, 1); draw(); fillSubs(); } };
  $('#tpAdd').onclick = () => {
    const c = $('#tpC').value, sj = $('#tpS').value;
    if (!c || !sj) return toast('เลือกห้องและวิชาก่อน');
    if (!pairs.some(x => x.class_id === c && x.subject_id === sj)) pairs.push({ class_id: c, subject_id: sj });
    draw(); fillSubs();
  };
  $('#tpOk').onclick = e => run(e.currentTarget, async () => {
    await api('setTeaching', { teacher_id: tid, pairs });
    await reload(); closeModal(); toast('บันทึกตารางสอนแล้ว');
    if (tid === S.me.id) initStates();
    go(S.view === 'mem' ? 'mem' : needSetup(true) && wide() ? 'ppl' : S.view || 'att');
  }, 'กำลังบันทึก…');
}
function classLink(cid) {
  const id = CFG.LIFF_ID || 'LIFF_ID', url = `https://liff.line.me/${id}?c=${encodeURIComponent(cid)}`;
  modal(`<h2>ลิงก์สำหรับไลน์กลุ่ม ${esc(nameOf('classes', cid))}</h2><p class="muted small">โพสต์ลิงก์นี้ในไลน์กลุ่มของห้องนี้ ตอนนักเรียนลงทะเบียน ระบบจะเช็คว่ารหัสนักเรียนอยู่ห้องนี้จริง กันกรอกผิดห้อง</p>
  <textarea readonly style="min-height:70px">${esc(url)}</textarea>${CFG.LIFF_ID ? '' : '<p class="muted small">หน้าตัวอย่างยังไม่มี LIFF ID ของจริง ลิงก์จริงจะใช้ LIFF ID ที่ตั้งใน config.js</p>'}
  <div class="bar" style="margin-top:12px"><button class="btn" data-close>ปิด</button><button class="btn acc" id="lkCopy">คัดลอกลิงก์</button></div>`);
  $('#lkCopy').onclick = () => navigator.clipboard.writeText(url).then(() => toast('คัดลอกแล้ว'), () => { $('#modalBody textarea').select(); toast('กดค้างที่ลิงก์เพื่อคัดลอก'); });
}

/* ================= ฝั่งนักเรียน ================= */
async function loadStudent() { S.H = await api('studentHome'); }
async function studentApp() {
  const nav = $('#tabs'); nav.hidden = false;
  nav.innerHTML = '<button data-v="work">งานของฉัน</button><button data-v="att">การเข้าเรียน</button>';
  nav.onclick = e => { const b = e.target.closest('button'); if (b) { S.stu.view = b.dataset.v; stuGo(); } };
  const bn = $('#bnav'); bn.hidden = false; bn.className = 'bnav three';
  bn.innerHTML = `<button data-v="work">${ICON.work}<span>งานของฉัน</span></button><button class="fab" data-v="send" aria-label="ส่งงาน"><i>↑</i><span>ส่งงาน</span></button><button data-v="att">${ICON.att}<span>เข้าเรียน</span></button>`;
  bn.onclick = e => {
    const b = e.target.closest('button[data-v]'); if (!b) return;
    if (!S.H) return toast('กำลังโหลดข้อมูล รอสักครู่…');
    if (b.dataset.v === 'send') { const t = S.H.works.filter(w => stuState(w).g === 'todo').sort((x, y) => String(x.target.due_at).localeCompare(String(y.target.due_at)))[0]; if (t) { S.stu.view = 'work'; stuDetail(t.assignment.id); setTimeout(() => $('#sOpen') && $('#sOpen').click(), 0); } else toast('ไม่มีงานค้าง เยี่ยมมาก'); return; }
    S.stu.view = b.dataset.v; stuGo();
  };
  bootScreen('กำลังโหลดงานของฉัน…');
  await loadStudent(); stuGo();
}
function stuGo() { $$('#tabs button,#bnav button').forEach(b => b.setAttribute('aria-current', b.dataset.v === S.stu.view)); S.stu.view === 'att' ? stuAtt() : stuWork(); window.scrollTo(0, 0); }
function stuState(w) {
  const sub = w.submission, c = workCell(w.assignment, w.target, null, sub);
  if (sub && sub.status === 'graded') return { g: 'done', label: 'ตรวจแล้ว', cls: 'ontime' };
  if (sub && sub.status === 'returned') return { g: 'todo', label: 'ครูส่งกลับให้แก้', cls: 'returned' };
  if (sub && sub.status === 'excused') return { g: 'done', label: 'ไม่ต้องส่ง', cls: 'excused' };
  if (sub && sub.submitted_at) return { g: 'sent', label: sub.hidden_result ? 'ตรวจแล้ว รอครูประกาศผล' : 'ส่งแล้ว รอตรวจ', cls: c.cls };
  return { g: 'todo', label: c.key === 'missing' ? 'เลยกำหนดส่ง' : 'ยังไม่ส่ง', cls: c.key === 'missing' ? 'missing' : 'pending' };
}
function stuWork() {
  const H = S.H, groups = { todo: [], sent: [], done: [] };
  H.works.forEach(w => groups[stuState(w).g].push(w));
  groups.todo.sort((a, b) => String(a.target.due_at || '9').localeCompare(String(b.target.due_at || '9')));
  const PAL = ['pink', 'green', 'blue', 'yellow', 'purple', 'orange'];
  const subjColor = id => PAL[Math.abs(String(id).split('').reduce((h, c) => h * 31 + c.charCodeAt(0) | 0, 7)) % PAL.length];
  const card = w => { const s = stuState(w), sn = (w.subject || {}).name || ''; return `<button class="tile" data-a="${esc(w.assignment.id)}"><span class="ic" style="background:var(--${subjColor(w.assignment.subject_id)})">${esc(sn.slice(0, 4))}</span><span><b>${esc(w.assignment.title)}</b><br><span class="muted small">${w.target.due_at ? 'ส่งภายใน ' + esc(thDate(w.target.due_at, true)) : 'ไม่กำหนดวันส่ง'}</span></span><span class="cell c-${s.cls}">${esc(s.label)}</span></button>`; };
  let tot = 0, pres = 0; H.attendance.forEach(r => { if (!truthy(r.holiday) && r.status) { const w = num(r.periods) || 1; tot += w; if (r.status === 'present' || r.status === 'late') pres += w; } });
  const next = groups.todo[0];
  main.innerHTML = `<div class="hero">${MASCOT}<div class="in"><div class="lbl">งานที่ต้องส่ง · ${esc((H.class || {}).name || '')} เลขที่ ${esc(H.student.no)}</div><div class="big">${groups.todo.length}<small> งาน</small></div>
    <div class="words">${groups.todo.length ? '<b style="background:var(--yellow)">สู้</b><b style="background:var(--blue)">ไป</b><b style="background:var(--pink)">ด้วยกัน</b>' : '<b style="background:var(--green)">ส่ง</b><b style="background:var(--blue)">ครบ</b><b style="background:var(--yellow)">แล้ว</b>'}</div></div>
    <div class="foot ${next ? '' : 'green'}">${next ? `<span>ใกล้ถึงกำหนด: <b>${esc(next.assignment.title)}</b></span><span class="chip out">${esc(thDate(next.target.due_at, true))}</span>` : '<span>ไม่มีงานค้าง เยี่ยมมาก</span>'}</div></div>
  <div class="stats4"><div><span class="chip pink">ต้องส่ง</span><b>${groups.todo.length}</b></div><div><span class="chip blue">รอตรวจ</span><b>${groups.sent.length}</b></div><div><span class="chip green">ตรวจแล้ว</span><b>${groups.done.length}</b></div><div><span class="chip yellow">มาเรียน</span><b>${tot ? Math.round(pres / tot * 100) + '%' : '-'}</b></div></div>
  <h2 style="margin:18px 0 10px">ต้องทำ</h2>${groups.todo.map(card).join('') || '<div class="card empty">ไม่มีงานค้าง เยี่ยมมาก</div>'}
  ${groups.sent.length ? '<h2 style="margin:18px 0 8px">ส่งแล้ว</h2>' + groups.sent.map(card).join('') : ''}
  ${groups.done.length ? '<h2 style="margin:18px 0 8px">ตรวจแล้ว</h2>' + groups.done.map(card).join('') : ''}`;
  main.onclick = e => { const b = e.target.closest('[data-a]'); if (b && S.stu.view === 'work') stuDetail(b.dataset.a); };
}
function stuDetail(aid) {
  const w = S.H.works.find(x => x.assignment.id === aid); if (!w) return stuWork();
  const a = w.assignment, sub = w.submission, s = stuState(w);
  const canEdit = !sub || sub.status === 'submitted' || sub.status === 'returned' || (sub.status === 'graded' && truthy(a.allow_resubmit));
  const closed = truthy(w.target.closed) || (w.target.close_at && Date.now() > new Date(w.target.close_at).getTime());
  main.onclick = null;
  main.innerHTML = `<div class="bar"><button class="btn sm" id="bk">← งานทั้งหมด</button><span class="cell c-${s.cls}">${esc(s.label)}</span></div>
  <div class="card"><h2>${esc(a.title)}</h2><div class="muted small">${esc((w.subject || {}).name || '')} · ${w.target.due_at ? 'ส่งภายใน ' + esc(thDate(w.target.due_at, true)) : 'ไม่กำหนดวันส่ง'}${truthy(a.has_score) ? ' · เต็ม ' + esc(a.max_score) + ' คะแนน' : ''}</div>
    ${a.description ? `<p style="white-space:pre-wrap">${esc(a.description)}</p>` : ''}${linksHtml(a.links)}${filesHtml(a.files)}</div>
  ${sub && (sub.status === 'graded' || sub.status === 'returned') && (sub.score !== '' || sub.comment) ? `<div class="card" style="border-color:var(--accent)"><h3>ผลจากครู</h3>${sub.score !== '' ? `<p style="font-size:28px;margin:.2em 0"><b>${esc(sub.score)}</b> <span class="muted small">/ ${esc(a.max_score)}</span></p>` : ''}${sub.comment ? `<p style="white-space:pre-wrap">${esc(sub.comment)}</p>` : ''}</div>` : ''}
  ${sub && sub.submitted_at ? `<div class="card"><h3>งานที่ส่ง</h3><div class="muted small">ส่งเมื่อ ${esc(thDate(sub.submitted_at, true))}</div>${sub.text ? `<p style="white-space:pre-wrap">${esc(sub.text)}</p>` : ''}${linksHtml(sub.links)}${filesHtml(sub.files)}</div>` : ''}
  <div class="card" id="sBox">${closed ? '<p class="muted">ปิดรับงานนี้แล้ว</p>' : canEdit ? `<button class="btn acc" id="sOpen" style="width:100%">${sub && sub.submitted_at ? 'แก้ไข / ส่งใหม่' : 'ส่งงาน'}</button>` : '<p class="muted">ครูตรวจงานนี้แล้ว</p>'}</div>`;
  $('#bk').onclick = stuWork;
  if ($('#sOpen')) $('#sOpen').onclick = () => submitDialog(a, S.H.student, sub, false);
  if (!closed) {
    const left = (S.H.classmates || []).filter(m => !(m.sent || []).includes(a.id));
    $('#sBox').insertAdjacentHTML('afterend', `<div class="card"><div class="bar"><div><b>ส่งงานแทนเพื่อน</b><div class="muted small">ใช้เมื่อมือถือของเพื่อนเข้าไลน์ไม่ได้ · เพื่อนที่ยังไม่ส่ง ${left.length} คน</div></div>
      <button class="btn sm" id="sFr" ${left.length ? '' : 'disabled'}>เลือกเพื่อน</button></div></div>`);
    $('#sFr').onclick = () => {
      modal(`<h2>ส่งงานแทนเพื่อน</h2><p class="muted small">${esc(a.title)} · แสดงเฉพาะเพื่อนที่ยังไม่ได้ส่งงานนี้</p>
        <label class="f" for="frSel">เพื่อน</label><select id="frSel">${left.sort((x, y) => num(x.no) - num(y.no)).map(m => `<option value="${esc(m.id)}">${esc(m.no ? m.no + '. ' : '')}${esc(m.full_name)}${m.nickname ? ' (' + esc(m.nickname) + ')' : ''}</option>`).join('')}</select>
        <div class="bar" style="margin-top:14px"><button class="btn" data-close>ยกเลิก</button><button class="btn pri" id="frGo">ต่อไป</button></div>`);
      $('#frGo').onclick = () => { const m = left.find(x => x.id === $('#frSel').value); if (m) submitDialog(a, m, null, false, true); };
    };
  }
}
function stuAtt() {
  const H = S.H, bySub = {};
  H.attendance.forEach(r => { (bySub[r.subject_id] = bySub[r.subject_id] || []).push(r); });
  main.onclick = null;
  let aT = 0, aOk = 0; H.attendance.forEach(r => { if (!truthy(r.holiday) && r.status) { const w = num(r.periods) || 1; aT += w; if (r.status === 'present' || r.status === 'late') aOk += w; } });
  const sums = Object.keys(bySub).map(sid => { let t = 0, o = 0; bySub[sid].forEach(r => { if (!truthy(r.holiday) && r.status) { const w = num(r.periods) || 1; t += w; if (r.status === 'present' || r.status === 'late') o += w; } }); return { name: (H.subjects.find(x => x.id === sid) || {}).name || '', pct: pctOf(o, t), t, o }; });
  const top = Object.keys(bySub).length ? `<div class="card"><div class="bar"><h2>สรุปการมาเรียน</h2><b style="font-size:26px">${aT ? pctOf(aOk, aT) + '%' : '-'}</b></div>
    ${sums.map(x => hbar(esc(x.name), x.pct, x.pct == null ? '-' : x.pct + '%', `มา ${x.o}/${x.t} คาบ`)).join('')}<p class="muted small">นับ มา + สาย · เขียว 80% ขึ้นไป · เหลือง 60–79% · ชมพู ต่ำกว่า 60%</p></div>` : '';
  main.innerHTML = top + (Object.keys(bySub).length ? Object.keys(bySub).map(sid => {
    const rs = bySub[sid].sort((a, b) => a.date.localeCompare(b.date)), c = { present: 0, late: 0, sick: 0, leave: 0, absent: 0 }; let tot = 0;
    rs.forEach(r => { if (!truthy(r.holiday) && r.status) { const w = num(r.periods) || 1; c[r.status] += w; tot += w; } });
    const pct = tot ? Math.round((c.present + c.late) / tot * 100) : null;
    const sname = (H.subjects.find(x => x.id === sid) || {}).name || '';
    return `<div class="card"><div class="bar"><h2>${esc(sname)}</h2><b style="font-size:22px">${pct == null ? '-' : pct + '%'}</b></div>
    <div class="legend">${KEYS.map(k => `<span><i class="dot c-${k}"></i>${ST_FULL[k]} ${c[k]}</span>`).join('')}</div>
    <div class="files">${rs.map(r => `<span title="${esc(thDate(r.date))} ${esc(r.note || '')}" class="cell c-${truthy(r.holiday) ? 'holiday' : r.status || 'pending'}" style="min-width:58px">${esc(thDate(r.date))}</span>`).join('')}</div></div>`;
  }).join('') : '<div class="card empty">ยังไม่มีข้อมูลการเข้าเรียน</div>');
}

window.APP_BOOT = boot;
if (!window.DEMO_DEFER) boot();
}
