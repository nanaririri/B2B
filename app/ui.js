// 빌트인 시공 앱 공통 부품 + 화면 실행기.
// - 화면: screens/*.js 가 K.add(id, { name, group, note, render }) 로 등록한다.
// - 동작: K.act({ 이름(arg, el) { … } }) 로 등록하고 마크업에 data-act="이름" data-arg="값".
// - 이동: data-go="화면id" 또는 K.go(id).
// - 입력: K.ui.inp('f.out.size') 처럼 상태 경로에 묶는다. 값은 K.state 에 바로 들어가고 이 브라우저에 저장된다.
// 서버 · 실제 로그인은 없다 — 데이터는 data.js 의 예시다.
window.K = (() => {
  const screens = {}, order = [], acts = {}, mem = { photos: {}, dd: null, ddOpts: {} };
  const groups = { start: '시작', out: '출고요청', check: '현장체크', inbound: '입고확인 · 사진등록', board: '익명게시판', my: '나의 정보' };
  const KEY = 'bkit-state-v2';
  const K = { screens, order, groups, acts, mem, state: null };

  const pad = n => String(n).padStart(2, '0');
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const now = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(K.state)); } catch {} };
  const load = () => {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(KEY)); } catch {}
    const seed = K.seed();
    if (!s) return seed;
    s.f = { ...seed.f, ...(s.f || {}) };
    return s;
  };
  const get = p => p.split('.').reduce((o, k) => o == null ? undefined : o[k], K.state);
  const set = (p, v) => { const ks = p.split('.'); let o = K.state; for (const k of ks.slice(0, -1)) o = (o[k] ??= {}); o[ks[ks.length - 1]] = v; save(); };

  const add = (id, def) => {
    const src = document.currentScript && document.currentScript.getAttribute('src');
    screens[id] = { id, file: src || '', ...def };
    order.push(id);
  };
  const act = m => Object.assign(acts, m);

  // ---------- 부품 ----------
  const I = n => `<i data-lucide="${n}"></i>`;
  const go = (to, label) => to ? ` data-go="${to}"${label ? ` aria-label="${label}"` : ''} role="button" tabindex="0"` : '';
  const on = (a, arg, label) => a ? ` data-act="${a}"${arg != null ? ` data-arg="${esc(arg)}"` : ''}${label ? ` aria-label="${label}"` : ''} role="button" tabindex="0"` : '';

  const ab = (t, o = {}) => `<div class="ab">${o.back ? `<span class="ib"${go(o.back, '뒤로')}>${I('chevron-left')}</span>` : '<span></span>'}<h2>${t}<em class="env">개발</em></h2>${o.menu === false ? '<span></span>' : `<span class="ib"${go('drawer', '메뉴')}>${I('menu')}</span>`}</div>`;

  // 보기 전용 칸
  const box = (v, o = {}) => `<div class="in${o.ro ? ' ro' : ''}${o.ta ? ' ta' : ''}">${o.lead ? `<span class="ld">${I(o.lead)}</span>` : ''}<span class="v${v ? '' : ' ph'}">${esc(v || o.ph || '')}</span></div>`;

  // 입력칸: inp('상태.경로', { ph, lead, type, mode, find: 'order'|'vendor', live })
  const inp = (path, o = {}) => `<label class="in">${o.lead ? `<span class="ld">${I(o.lead)}</span>` : ''}<input class="v" data-bind="${path}" value="${esc(get(path))}" placeholder="${esc(o.ph || '')}"${o.type ? ` type="${o.type}"` : ''}${o.mode ? ` inputmode="${o.mode}"` : ''}${o.live ? ' data-live="1"' : ''} autocomplete="off">${o.find ? `<span class="sq"${on('find', o.find, '찾기')}>${I('search')}</span>` : ''}</label>`;
  // 드롭다운: sel('상태.경로', ['보기'…], { icons: ['아이콘'…] }) — 누르면 아래로 펼쳐지는 목록(밖을 누르거나 Esc 로 닫힘)
  const sel = (path, opts, o = {}) => {
    let v = get(path);
    if (!opts.includes(v)) { v = opts[0]; set(path, v); }
    mem.ddOpts[path] = opts;
    const open = mem.dd === path, ic = i => o.icons && o.icons[i] ? o.icons[i] : '';
    const cur = opts.indexOf(v);
    return `<div class="dd${open ? ' open' : ''}"><button type="button" class="in ddb" data-act="dd-open" data-arg="${path}" aria-haspopup="listbox" aria-expanded="${open}">${ic(cur) ? `<span class="ld">${I(ic(cur))}</span>` : ''}<span class="v">${esc(v)}</span><span class="tr">${I('chevron-down')}</span></button>${open ? `<div class="ddl" role="listbox">${opts.map((x, i) => `<button type="button" role="option" aria-selected="${x === v}" class="ddo${x === v ? ' on' : ''}" data-act="dd-pick" data-arg="${esc(path)}|${i}">${ic(i) ? `<span class="c">${I(ic(i))}</span>` : ''}<span class="t">${esc(x)}</span>${x === v ? I('check') : ''}</button>`).join('')}</div>` : ''}</div>`;
  };
  const ta = (path, ph = '') => `<label class="in ta"><textarea class="v" data-bind="${path}" rows="4" placeholder="${esc(ph)}">${esc(get(path))}</textarea></label>`;

  const F = (lb, ...b) => `<div class="f"><span class="lb">${lb}</span>${b.join('')}</div>`;

  // 버튼: B('글자', 'p'|'s'|'g', '아이콘', 'md|xs|blk', 'go 화면' 또는 { act, arg, go })
  const B = (t, k = 'p', ic = '', c = '', o = '') => {
    if (typeof o === 'string') o = { go: o };
    return `<button type="button" class="btn ${k} ${c}"${o.go ? ` data-go="${o.go}"` : ''}${o.act ? ` data-act="${o.act}"` : ''}${o.arg != null ? ` data-arg="${esc(o.arg)}"` : ''}>${ic ? I(ic) : ''}${t}</button>`;
  };
  const E = (t = '조회된 데이터가 없습니다.', ic = 'inbox') => `<div class="emp"><span class="c">${I(ic)}</span>${t}</div>`;
  const CB = (checked, a, arg) => `<span class="cb${checked ? ' on' : ''}"${on(a, arg, '선택')}>${I('check')}</span>`;
  const tag = (t, k) => `<span class="tag ${k}">${esc(t)}</span>`;

  // 표: T(['열'…], [{ d:[…], id, on, mis, cb }], '선택 묶음 이름')
  const T = (cols, rows, group) => {
    const all = rows.filter(r => r.cb !== false), allOn = all.length > 0 && all.every(r => r.on);
    return `<div class="twr"><div class="tw"><table><thead><tr>${group ? `<th>${CB(allOn, 'selall', group)}</th>` : ''}${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr class="${r.mis ? 'mis' : ''}">${group ? `<td>${r.cb === false ? '<span class="cb dis"></span>' : CB(r.on, 'sel', group + ':' + r.id)}</td>` : ''}${r.d.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div><div class="tws" aria-hidden="true"><i></i></div></div>`;
  };
  // 표 아래 슬라이드 막대: 보이는 폭 = 막대 길이, 민 만큼 막대가 움직인다. 막대를 끌거나 길을 눌러도 표가 밀린다.
  const twMark = t => {
    const w = t.parentElement;
    if (!w || !w.classList.contains('twr')) return;
    const max = t.scrollWidth - t.clientWidth, over = max > 4;
    w.classList.toggle('over', over);
    w.classList.toggle('more', over && t.scrollLeft < max - 4);
    w.classList.toggle('moved', t.scrollLeft > 4);
    const tr = w.querySelector('.tws'), th = tr && tr.firstElementChild;
    if (!th || !over) return;
    const ratio = t.clientWidth / t.scrollWidth, tw = tr.clientWidth;
    th.style.width = Math.max(28, tw * ratio) + 'px';
    th.style.transform = `translateX(${(tw - Math.max(28, tw * ratio)) * (t.scrollLeft / max)}px)`;
  };
  const twDrag = e => {
    const tr = e.target.closest('.tws'); if (!tr) return;
    const t = tr.parentElement.querySelector('.tw'), th = tr.firstElementChild, r = tr.getBoundingClientRect();
    const span = r.width - th.offsetWidth, max = t.scrollWidth - t.clientWidth;
    let grab = th.offsetWidth / 2;
    if (e.target === th) grab = e.clientX - th.getBoundingClientRect().left;
    const move = x => { t.scrollLeft = Math.min(1, Math.max(0, (x - r.left - grab) / span)) * max; twMark(t); };
    move(e.clientX);
    tr.setPointerCapture(e.pointerId); tr.classList.add('drag');
    const mv = ev => move(ev.clientX), up = () => { tr.classList.remove('drag'); tr.removeEventListener('pointermove', mv); tr.removeEventListener('pointerup', up); tr.removeEventListener('pointercancel', up); };
    tr.addEventListener('pointermove', mv); tr.addEventListener('pointerup', up); tr.addEventListener('pointercancel', up);
    e.preventDefault();
  };
  const twAll = () => document.querySelectorAll('#app .tw').forEach(twMark);

  const sheet = (base, title, body, foot) => screens[base].render() + `<div class="dim"${go(base, '닫기')}></div><div class="sh"><i class="hd"></i><div class="shh"><h3>${title}</h3><span class="x"${go(base, '닫기')}>${I('x')}</span></div><div class="bd">${body}</div>${foot ? `<div class="ft">${foot}</div>` : ''}</div>`;
  const searchBtns = (reset, search, wide) => `<div class="g2${wide ? ' sbw' : ''}">${B('초기화', 'g', 'rotate-ccw', 'md', { act: reset })}${B('조회', 'p', 'search', 'md', { act: search })}</div>`;

  // ---------- 알림 · 확인 ----------
  const toast = msg => {
    const scr = document.querySelector('#app .screen'); if (!scr) return;
    for (const t of scr.querySelectorAll('.toast')) t.remove();
    const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
    scr.append(t); setTimeout(() => t.remove(), 2400);
  };
  const ask = (o, fn) => {
    const scr = document.querySelector('#app .screen'); if (!scr) return;
    const w = document.createElement('div');
    w.innerHTML = `<div class="dim" style="z-index:40"></div><div class="dlg ask" role="dialog" style="z-index:41"><h3>${esc(o.title)}</h3>${o.msg ? `<p>${esc(o.msg)}</p>` : ''}<div class="g2"><button type="button" class="btn g md" data-no>취소</button><button type="button" class="btn p md" data-ok>${esc(o.ok || '확인')}</button></div></div>`;
    scr.append(w);
    w.addEventListener('click', e => {
      e.stopPropagation();
      if (e.target.closest('[data-ok]')) { w.remove(); fn(); }
      else if (e.target.closest('[data-no]') || e.target.classList.contains('dim')) w.remove();
    });
    w.querySelector('[data-ok]').focus();
  };

  // ---------- 실행기 ----------
  let cur = '';
  const render = id => {
    const s = screens[id] || screens[order[0]];
    const same = s.id === cur;
    if (!same) mem.dd = null;
    const scroll = same ? [...document.querySelectorAll('#app .bd, #app .tw')].map(e => [e.scrollTop, e.scrollLeft]) : [];
    cur = s.id;
    document.getElementById('app').innerHTML = `<div class="screen" data-screen="${s.id}">${s.render()}</div>`;
    if (window.lucide) lucide.createIcons({ attrs: { 'stroke-width': 1.75 } });
    [...document.querySelectorAll('#app .bd, #app .tw')].forEach((e, i) => { if (scroll[i]) { e.scrollTop = scroll[i][0]; e.scrollLeft = scroll[i][1]; } });
    twAll();
    initSig();
    if (parent !== window) {
      const seen = new Set(), links = [];
      const layer = document.querySelector('#app .sh, #app .dlg, #app .dr') || document.getElementById('app');
      for (const el of layer.querySelectorAll('[data-go]')) {
        const to = el.dataset.go, label = el.getAttribute('aria-label') || el.textContent.trim().replace(/\s+/g, ' ').slice(0, 24);
        if (!to || !label || seen.has(label + to)) continue;
        seen.add(label + to); links.push([label, to]);
      }
      parent.postMessage({ kit: 'screen', id: s.id, links }, '*');
    }
  };
  const rerender = () => {
    const a = document.activeElement, bind = a && a.dataset && a.dataset.bind, pos = a && a.selectionStart;
    render(cur);
    if (bind) { const n = document.querySelector(`[data-bind="${bind}"]`); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch {} } }
  };
  const goTo = id => { if (location.hash.slice(1) === id) render(id); else location.hash = id; };

  const initSig = () => {
    for (const cv of document.querySelectorAll('.sig')) {
      const r = devicePixelRatio || 1;
      cv.width = cv.clientWidth * r; cv.height = cv.clientHeight * r;
      const x = cv.getContext('2d');
      x.scale(r, r); x.lineWidth = 2.2; x.lineCap = 'round'; x.lineJoin = 'round';
      x.strokeStyle = getComputedStyle(cv).color;
      let down = false, moved = 0;
      const pt = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
      cv.addEventListener('pointerdown', e => { down = true; cv.setPointerCapture(e.pointerId); const [a, b] = pt(e); x.beginPath(); x.moveTo(a, b); });
      cv.addEventListener('pointermove', e => { if (!down) return; const [a, b] = pt(e); x.lineTo(a, b); x.stroke(); moved++; });
      cv.addEventListener('pointerup', () => { down = false; if (moved > 3 && cv.dataset.bind) set(cv.dataset.bind, true); });
    }
  };

  // 공통 동작
  act({
    toggle(path) { set(path, !get(path)); rerender(); },
    sel(arg) { const [g, id] = arg.split(':'); const s = K.state.f[g].sel; const i = s.indexOf(id); if (i < 0) s.push(id); else s.splice(i, 1); save(); rerender(); },
    selall(g) { const ids = (K.selectable[g] || (() => []))(); const s = K.state.f[g].sel; const all = ids.length && ids.every(id => s.includes(id)); K.state.f[g].sel = all ? [] : ids; save(); rerender(); },
    soon(msg) { toast(msg || '이 시안에는 아직 없는 기능입니다.'); },
    'dd-open'(path) { mem.dd = mem.dd === path ? null : path; rerender(); },
    'dd-pick'(arg) { const i = arg.lastIndexOf('|'), path = arg.slice(0, i); set(path, mem.ddOpts[path][+arg.slice(i + 1)]); mem.dd = null; rerender(); }
  });

  const start = () => {
    K.state = load();
    addEventListener('hashchange', () => render(location.hash.slice(1)));
    addEventListener('message', e => {
      const d = e.data || {};
      if (d.kit === 'safe') {
        document.documentElement.style.setProperty('--safe-top', (d.top || 0) + 'px');
        document.documentElement.style.setProperty('--safe-bottom', (d.bottom || 0) + 'px');
        render(cur);
      }
      if (d.kit === 'go' && screens[d.id]) goTo(d.id);
      if (d.kit === 'reset') { K.state = K.seed(); save(); mem.photos = {}; render(cur); toast('예시 데이터를 처음 상태로 되돌렸습니다.'); }
    });
    document.addEventListener('scroll', e => { if (e.target.classList && e.target.classList.contains('tw')) twMark(e.target); }, true);
    addEventListener('resize', twAll);
    document.addEventListener('pointerdown', twDrag);
    document.addEventListener('click', e => {
      if (mem.dd && !e.target.closest('.dd')) { mem.dd = null; rerender(); return; }
      const a = e.target.closest('[data-act]');
      if (a) { const fn = acts[a.dataset.act]; if (fn) { e.preventDefault(); fn(a.dataset.arg, a); } return; }
      const g = e.target.closest('[data-go]');
      if (g) { goTo(g.dataset.go); return; }
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && mem.dd) { const p = mem.dd; mem.dd = null; rerender(); const b = document.querySelector(`[data-act="dd-open"][data-arg="${p}"]`); if (b) b.focus(); return; }
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-go],[data-act]') && !e.target.matches('button')) { e.preventDefault(); e.target.click(); }
    });
    document.addEventListener('input', e => {
      const el = e.target; if (!el.dataset || !el.dataset.bind) return;
      set(el.dataset.bind, el.value);
      if (el.dataset.live) rerender();
    });
    document.addEventListener('change', e => {
      const el = e.target;
      if (el.tagName === 'SELECT' && el.dataset.bind) { set(el.dataset.bind, el.value); if (el.dataset.live) rerender(); }
      if (el.dataset && el.dataset.file && acts[el.dataset.file]) acts[el.dataset.file](el.files, el);
    });
    if (parent !== window) parent.postMessage({ kit: 'list', groups, screens: order.map(id => { const { render, ...rest } = screens[id]; return rest; }) }, '*');
    render(location.hash.slice(1));
  };

  K.selectable = {};
  K.add = add; K.act = act; K.start = start; K.go = goTo; K.render = rerender; K.save = save; K.get = get; K.set = set;
  K.toast = toast; K.ask = ask; K.today = today; K.now = now; K.esc = esc; K.current = () => cur;
  K.ui = { I, go, on, ab, box, inp, sel, ta, F, B, E, CB, tag, T, sheet, searchBtns, esc };
  return K;
})();
