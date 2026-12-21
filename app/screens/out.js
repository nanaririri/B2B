// 출고요청: 빌트인 출고요청 · 담당 시공거래선 찾기 · 제작의뢰 찾기 · 파렛트 상세내역
// 찾기 시트와 상세 시트는 입고확인에서도 쓴다(f.find.from / f.pdetail.from 이 돌아갈 화면).
{
  const { I, ab, box, inp, sel, F, B, E, T, tag, sheet, searchBtns, esc } = K.ui;
  const st = { '대기': 'n', '출고요청': 'p', '입고': 'w', '승인': 's' };

  const outList = () => {
    const f = K.state.f.out, q = f.q;
    if (!q) return [];
    return K.state.pallets.filter(p => p.order === q.no && p.status === '대기'
      && (q.cha === '전체' || p.cha === q.cha) && (!q.size || p.size.includes(q.size)) && (!q.dong || p.dong.includes(q.dong))
      && (!q.vendor || (K.db.order(p.order) || {}).vendor === q.vendor));
  };
  K.selectable.out = () => outList().filter(p => p.status === '대기').map(p => p.id);

  // 조회했는데 맞는 파렛트가 없을 때
  const none = () => `<div class="emp none"><span class="c">${I('package-search')}</span><b>조회된 데이터가 없습니다.</b></div>`;

  const outView = empty => {
      const f = K.state.f.out, list = empty ? [] : outList(), v = K.db.vendor(f.vendorCode);
      const q = empty ? (f.q || {}) : f.q;
      if (!empty) f.sel = f.sel.filter(id => list.some(p => p.id === id && p.status === '대기'));
      const nSel = empty ? 0 : f.sel.length;
      return `${ab('빌트인 출고요청', { back: 'home' })}<div class="bd">
      <div class="card"><div class="ch">조회 조건</div>
        ${F('제작의뢰 No / 명', inp('f.out.orderNo', { ph: '00-0000-0000-00', find: 'order', live: 1 }), box(K.db.orderLabel(f.orderNo), { ro: 1, ph: '제작의뢰명' }))}
        ${F('담당 시공거래선 / 명', inp('f.out.vendorCode', { ph: '거래선 코드', find: 'vendor', live: 1 }), box(v ? v.name : '', { ro: 1, ph: '거래선명' }))}
        ${F('분철차수', sel('f.out.cha', ['전체', '1차', '2차', '3차']))}
        <div class="g2">${F('평형', inp('f.out.size', { ph: '예) 84A' }))}${F('동', inp('f.out.dong', { ph: '예) 101', mode: 'numeric' }))}</div>
        ${searchBtns('out-reset', 'out-search', 1)}</div>
      <div class="sec" id="out-result">조회 결과<small>${q ? `${list.length}건 · ${nSel}건 선택` : '조회 전'}</small></div>
      <div class="card" style="padding-top:0;padding-bottom:10px;overflow:hidden">${!q ? E('조건을 넣고 조회를 눌러 주세요.', 'search') : list.length ? T(['영업구분', '품목구분', '분철차수', '사전세팅', '평형', '동', '파렛트번호', '생산일', '제작처', '상차위치'],
        list.map(p => ({ id: p.id, on: f.sel.includes(p.id), d: [p.sales, p.item, p.cha, p.preset, p.size, p.dong, p.no, p.made, p.maker, p.loc] })), 'out') : none()}</div></div>
      <div class="ft ft2">${B('파렛트 상세 조회', 'o', '', '', { act: 'detail', arg: 'out' })}${B(`파렛트 선택완료 · 출고요청${nSel ? ` (${nSel})` : ''}`, 'p', '', '', empty ? { act: 'soon', arg: '출고요청할 파렛트를 먼저 고르세요.' } : { act: 'out-request' })}</div>`;
  };
  K.add('out', {
    name: '빌트인 출고요청', group: 'out',
    note: '제작의뢰를 찾아 조회 → 대기 파렛트를 골라 출고요청. 출고요청한 파렛트는 결과에서 빠진다. 돋보기는 찾기 시트.',
    render: () => outView(false)
  });
  K.add('outnone', {
    name: '출고요청 · 결과 없음', group: 'out',
    note: '조회했는데 맞는 파렛트가 없을 때(0건) «조회된 데이터가 없습니다.» 만 보인다. 실제 출고요청 화면에서도 0건이면 이 모양이 나온다.',
    render: () => outView(true)
  });

  // ---------- 찾기 시트 ----------
  const findList = () => {
    const f = K.state.f.find, q = f.q || {};
    if (f.kind === 'vendor') return K.state.vendors.filter(v => (!q.a || v.code.includes(q.a.toUpperCase())) && (!q.b || v.name.includes(q.b))).map(v => ({ key: v.code, t: v.name, s: v.code }));
    return K.state.orders.filter(o => (!q.a || o.no.includes(q.a)) && (!q.b || K.db.orderLabel(o.no).includes(q.b))).map(o => ({ key: o.no, t: o.no, s: K.db.orderLabel(o.no), o }));
  };
  // 제작의뢰 한 줄: 번호(제목) 아래에 거래선명 · 제작의뢰명 · 품목을 «이름표 | 값» 으로 나눠 보여 준다
  const orderRow = (r, on) => {
    const o = r.o, v = K.db.vendor(o.vendor);
    const items = o.items || [...new Set(K.state.pallets.filter(p => p.order === o.no).map(p => p.item))];
    return `<div class="li pick ord${on ? ' on' : ''}" data-act="find-pick" data-arg="${esc(r.key)}"><span class="rd"></span>
      <div class="m"><span class="no mono">${esc(o.no)}</span>
        <dl><dt>거래선명</dt><dd>${esc(v ? v.name : o.vendor)}</dd>
        <dt>제작의뢰명</dt><dd>${esc(o.site)}</dd>
        <dt>품목</dt><dd class="it">${items.length ? items.map(x => `<span class="tag n">${esc(x)}</span>`).join('') : '-'}</dd></dl></div></div>`;
  };
  const findBody = (la, pa, lb, pb) => {
    const f = K.state.f.find, list = findList();
    return `<div class="g2">${F(la, inp('f.find.a', { ph: pa }))}${F(lb, inp('f.find.b', { ph: pb }))}</div>
      ${B('조회', 'p', 'search', 'blk md', { act: 'find-search' })}
      <div class="sec">검색 결과<small>${list.length}건</small></div>
      <div>${list.length ? list.map(r => r.o ? orderRow(r, r.key === f.pick) : `<div class="li pick${r.key === f.pick ? ' on' : ''}" data-act="find-pick" data-arg="${esc(r.key)}"><span class="rd"></span><span class="m"><span class="mono" style="font-weight:600">${esc(r.t)}</span><small>${esc(r.s)}</small></span></div>`).join('') : E('맞는 결과가 없습니다.')}</div>`;
  };
  K.add('vendor', {
    name: '담당 시공거래선 찾기', group: 'out',
    note: '코드나 이름으로 조회 → 하나 골라 선택하면 앞 화면 칸에 들어간다.',
    render: () => sheet(K.state.f.find.from || 'out', '담당 시공거래선 찾기', findBody('거래선 코드', '예) S03140', '거래선명', '예) 한빛'), B('선택', 'p', '', 'blk', { act: 'find-ok' }))
  });
  K.add('order', {
    name: '제작의뢰 찾기', group: 'out',
    note: '번호 일부나 현장 · 거래선명으로 조회 → 선택.',
    render: () => sheet(K.state.f.find.from || 'out', '제작의뢰 찾기', findBody('제작의뢰 No', '예) 25-2604-0002-01', '제작의뢰명', '현장명 · 거래선명'), B('선택', 'p', '', 'blk', { act: 'find-ok' }))
  });

  // ---------- 파렛트 상세 ----------
  K.add('pdetail', {
    name: '파렛트 상세내역', group: 'out',
    note: '고른 파렛트의 전체 항목. 출고요청 · 입고확인 양쪽에서 연다.',
    render: () => {
      const f = K.state.f.pdetail, ps = f.ids.map(K.db.pallet).filter(Boolean);
      return sheet(f.from || 'out', `파렛트 상세내역 · ${ps.length}개`, ps.map(p => `<div class="card" style="gap:0">
        <div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:8px"><b class="mono" style="font-size:16px">${p.no}</b>${tag(p.status, st[p.status])}</div>
        ${[['제작의뢰', `${p.order}`], ['현장', K.db.orderLabel(p.order)], ['품목', `${p.sales} · ${p.item}`], ['분철차수 · 사전세팅', `${p.cha} · ${p.preset}`], ['평형 / 동', `${p.size} / ${p.dong}`], ['생산일 · 제작처', `${p.made} · ${p.maker}`], ['상차위치', p.loc], ['출고요청', p.reqDate ? `${p.reqDate} · ${p.reqBy}` : '—'], ['입고', p.inDate ? `${p.inDate} · ${p.recvBy}` : '—']]
          .map(([k, v]) => `<div class="kv" style="padding:9px 0;font-size:14px"><span>${k}</span><span style="color:var(--text-primary);text-align:right">${esc(v)}</span></div>`).join('')}
        ${p.mis ? `<div class="note" style="background:var(--warning-bg);color:var(--warning-ink);margin-top:8px">${I('triangle-alert')}<span>불일치 접수 · ${esc(p.misType)}${p.misBody ? ` — ${esc(p.misBody)}` : ''}</span></div>` : ''}</div>`).join(''),
        B('닫기', 'g', '', 'blk', f.from || 'out'));
    }
  });

  K.act({
    'out-search'() {
      const f = K.state.f.out, no = f.orderNo.trim();
      if (!no) return K.toast('제작의뢰 No를 넣거나 돋보기로 찾아 주세요.');
      if (!K.db.order(no)) return K.toast('없는 제작의뢰 No입니다.');
      if (f.vendorCode && !K.db.vendor(f.vendorCode.toUpperCase())) return K.toast('없는 거래선 코드입니다.');
      f.q = { no, cha: f.cha, size: f.size.trim(), dong: f.dong.trim(), vendor: f.vendorCode.trim().toUpperCase() };
      f.sel = []; K.save(); K.render();
      // 조회 결과 머리(«조회 결과»)가 화면 위쪽에 오도록 내려 준다
      const bd = document.querySelector('#app .bd'), sec = document.getElementById('out-result');
      if (bd && sec) bd.scrollTo({ top: bd.scrollTop + sec.getBoundingClientRect().top - bd.getBoundingClientRect().top - 8, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    },
    'out-reset'() { Object.assign(K.state.f.out, { orderNo: '', vendorCode: '', cha: '전체', size: '', dong: '', q: null, sel: [] }); K.save(); K.render(); },
    'out-request'() {
      const f = K.state.f.out;
      if (!f.sel.length) return K.toast('출고요청할 파렛트를 먼저 고르세요.');
      K.ask({ title: `파렛트 ${f.sel.length}개를 출고요청할까요?`, msg: '요청 뒤에는 입고확인 화면에서 볼 수 있습니다.', ok: '출고요청' }, () => {
        for (const id of f.sel) Object.assign(K.db.pallet(id), { status: '출고요청', reqDate: K.today(), reqBy: K.state.user.name });
        const n = f.sel.length; f.sel = []; K.save(); K.render(); K.toast(`파렛트 ${n}개를 출고요청했습니다.`);
      });
    },
    detail(from) {
      const ids = K.state.f[from].sel;
      if (!ids.length) return K.toast('상세를 볼 파렛트를 먼저 고르세요.');
      K.state.f.pdetail = { from, ids: [...ids] }; K.save(); K.go('pdetail');
    },
    find(kind) {
      const from = K.current();
      K.state.f.find = { from, kind, a: '', b: '', q: {}, pick: kind === 'vendor' ? K.state.f[from].vendorCode : K.state.f[from].orderNo };
      K.save(); K.go(kind);
    },
    'find-search'() { const f = K.state.f.find; f.q = { a: f.a.trim(), b: f.b.trim() }; K.save(); K.render(); },
    'find-pick'(key) { K.state.f.find.pick = key; K.save(); K.render(); },
    'find-ok'() {
      const f = K.state.f.find;
      if (!f.pick || !findList().some(r => r.key === f.pick)) return K.toast('목록에서 하나를 골라 주세요.');
      const to = K.state.f[f.from];
      if (f.kind === 'vendor') to.vendorCode = f.pick;
      else { to.orderNo = f.pick; }
      K.save(); K.go(f.from);
    }
  });
}
