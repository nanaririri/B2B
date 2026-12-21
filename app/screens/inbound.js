// 입고확인 · 사진등록: 빌트인 입고확인 · 불일치 접수 · 시공작업완료 사진등록 · 사진 올리기
{
  const { I, ab, box, inp, sel, ta, F, B, E, T, tag, sheet, searchBtns, esc } = K.ui;
  const lab = { '출고요청': ['배송중', 'n'], '입고': ['입고', 'p'], '승인': ['승인', 's'] };

  const inList = () => {
    const q = K.state.f.inbound.q; if (!q) return [];
    return K.state.pallets.filter(p => p.order === q.no && lab[p.status]
      && (!q.size || p.size.includes(q.size)) && (!q.dong || p.dong.includes(q.dong))
      && (!q.vendor || (K.db.order(p.order) || {}).vendor === q.vendor)
      && (!q.inDate || p.inDate === q.inDate)
      && (q.appr === '전체' || (q.appr === '승인' ? p.status === '승인' : p.status !== '승인'))
      && (!q.req || p.reqBy.includes(q.req)) && (!q.recv || p.recvBy.includes(q.recv)));
  };
  K.selectable.inbound = () => inList().map(p => p.id);

  K.add('inbound', {
    name: '빌트인 입고확인', group: 'inbound',
    note: '조회 → 파렛트 고르기 → 입고완료 확인(승인) 또는 불일치 접수. 노란 행 = 불일치 접수 건.',
    render: () => {
      const f = K.state.f.inbound, v = K.db.vendor(f.vendorCode);
      if (!f.q && f.orderNo && K.db.order(f.orderNo)) f.q = { no: f.orderNo, size: '', dong: '', vendor: '', inDate: '', appr: '전체', req: '', recv: '' };
      const list = inList();
      f.sel = f.sel.filter(id => list.some(p => p.id === id));
      return `${ab('빌트인 입고확인', { back: 'home' })}<div class="bd">
      <div class="card"><div class="ch">조회 조건</div>
        ${F('제작의뢰 No / 명', inp('f.inbound.orderNo', { ph: '00-0000-0000-00', find: 'order', live: 1 }), box(K.db.orderLabel(f.orderNo), { ro: 1, ph: '제작의뢰명' }))}
        <div class="g2">${F('평형', inp('f.inbound.size', { ph: '예) 84A' }))}${F('동', inp('f.inbound.dong', { ph: '예) 101', mode: 'numeric' }))}</div>
        ${F('담당 시공거래선 / 명', inp('f.inbound.vendorCode', { ph: '거래선 코드', find: 'vendor', live: 1 }), box(v ? v.name : '', { ro: 1, ph: '거래선명' }))}
        <div class="g2">${F('입고일자', inp('f.inbound.inDate', { type: 'date' }))}${F('승인여부', sel('f.inbound.appr', ['전체', '승인', '미승인']))}</div>
        <div class="g2">${F('출고요청자', inp('f.inbound.req', { ph: '이름' }))}${F('인수자', inp('f.inbound.recv', { ph: '이름' }))}</div>
        ${searchBtns('in-reset', 'in-search')}</div>
      <div class="sec">조회 결과 <small style="margin-left:6px">${f.q ? `${list.length}건 · ${f.sel.length}건 선택` : '조회 전'}</small><span class="lgd" style="margin-left:auto"><i></i>불일치 접수 건</span></div>
      <div class="card" style="padding-top:0;padding-bottom:10px;overflow:hidden">${!f.q ? E('조건을 넣고 조회를 눌러 주세요.', 'search') : list.length ? T(['상태', '평형', '동', '파렛트번호', '입고일', '상차위치', '인수자'],
        list.map(p => ({ id: p.id, on: f.sel.includes(p.id), mis: p.mis, d: [tag(...lab[p.status]), p.size, p.dong, p.no, p.inDate || '—', p.loc, p.recvBy || '—'] })), 'inbound') : E()}</div></div>
      <div class="ft"><div class="g2">${B('파렛트 상세내역', 's', '', 'md', { act: 'detail', arg: 'inbound' })}${B('불일치 접수', 'g', 'triangle-alert', 'md', { act: 'mis-open' })}</div>${B(`입고완료 확인${f.sel.length ? ` (${f.sel.length})` : ''}`, 'p', '', 'blk', { act: 'in-confirm' })}</div>`;
    }
  });

  K.add('mismatch', {
    name: '불일치 접수', group: 'inbound',
    note: '고른 파렛트에 불일치 유형 · 내용을 적어 접수하면 노란 행이 된다.',
    render: () => {
      const f = K.state.f.mis, ps = f.ids.map(K.db.pallet).filter(Boolean);
      return sheet('inbound', '현장출고자재 불일치 접수', `
      <div class="card" style="gap:6px"><span class="lb">대상 파렛트 ${ps.length}개</span><div style="display:flex;flex-wrap:wrap;gap:6px">${ps.map(p => `<span class="tag p mono">${p.no}</span>`).join('')}</div></div>
      ${F('불일치 유형', sel('f.mis.type', ['수량 부족', '파손', '품목 다름', '규격 다름', '기타']))}
      ${F('내용', ta('f.mis.body', '어떤 자재가 어떻게 다른지 적어 주세요.'))}`,
        `<div class="g2">${B('취소', 'g', '', '', 'inbound')}${B('접수', 'p', '', '', { act: 'mis-save' })}</div>`);
    }
  });

  K.add('photo', {
    name: '시공작업완료 사진등록', group: 'inbound',
    note: '현장마다 완료 사진을 골라 등록하면 등록 완료로 바뀐다.',
    render: () => {
      const ps = K.state.photos;
      return `${ab('시공작업완료 사진등록', { back: 'home' })}<div class="bd">
      <div class="sec">출력 현장 조회<small>${ps.length}곳 · 남은 ${ps.filter(p => !p.done).length}</small></div>
      ${ps.length ? ps.map(p => `<div class="card">
        <div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start"><div><small class="mono" style="color:var(--text-tertiary);font-size:12px">${esc(p.contract)} · 현장순번 ${esc(p.seq)}</small><div style="font-size:16px;font-weight:600">${esc(p.name)}</div></div>${p.done ? tag(`등록 완료 · ${p.count}장`, 's') : tag(p.item, 'p')}</div>
        <div class="kv" style="padding:8px 0"><span>발주거래선</span>${esc(p.orderer)}</div>
        <div class="kv" style="padding:8px 0"><span>시공거래선</span>${esc(p.builder)}</div>
        ${B(p.done ? '사진 다시 보기 · 추가' : '완료 사진 등록', p.done ? 'g' : 's', 'camera', 'blk md', { act: 'photo-open', arg: p.id })}
      </div>`).join('') : `<div class="card">${E('출력할 현장이 없습니다.', 'image')}</div>`}</div>`;
    }
  });

  K.add('photoup', {
    name: '완료 사진 올리기', group: 'inbound',
    note: '사진 파일을 고르면 미리보기가 뜨고, 등록하면 현장이 등록 완료가 된다. 사진은 이 화면에만 있고 어디로도 보내지 않는다.',
    render: () => {
      const p = K.state.photos.find(x => x.id === K.state.f.photo.id) || K.state.photos[0];
      const imgs = K.mem.photos[p.id] || [];
      return sheet('photo', '완료 사진 등록', `
      <div class="card" style="gap:2px"><small class="mono" style="color:var(--text-tertiary);font-size:12px">${esc(p.contract)} · 현장순번 ${esc(p.seq)}</small><b style="font-size:16px">${esc(p.name)}</b></div>
      <label class="upl">${I('image-plus')}<b>사진 고르기</b><span>여러 장 한꺼번에 고를 수 있습니다</span><input type="file" accept="image/*" multiple data-file="photo-files"></label>
      ${imgs.length ? `<div class="sec">고른 사진<small>${imgs.length}장</small></div><div class="thumbs">${imgs.map(u => `<img src="${u}" alt="고른 사진">`).join('')}</div>` : p.count ? `<p style="font-size:13px;color:var(--text-secondary)">이미 ${p.count}장 등록했습니다. 새로 고르면 더해집니다.</p>` : ''}`,
        B(`등록${imgs.length ? ` (${imgs.length}장)` : ''}`, 'p', '', 'blk', { act: 'photo-save' }));
    }
  });

  K.act({
    'in-search'() {
      const f = K.state.f.inbound, no = f.orderNo.trim();
      if (!no) return K.toast('제작의뢰 No를 넣거나 돋보기로 찾아 주세요.');
      if (!K.db.order(no)) return K.toast('없는 제작의뢰 No입니다.');
      f.q = { no, size: f.size.trim(), dong: f.dong.trim(), vendor: f.vendorCode.trim().toUpperCase(), inDate: f.inDate, appr: f.appr, req: f.req.trim(), recv: f.recv.trim() };
      f.sel = []; K.save(); K.render();
    },
    'in-reset'() { Object.assign(K.state.f.inbound, { orderNo: '', vendorCode: '', size: '', dong: '', inDate: '', appr: '전체', req: '', recv: '', q: null, sel: [] }); K.save(); K.render(); },
    'in-confirm'() {
      const f = K.state.f.inbound, ps = f.sel.map(K.db.pallet).filter(p => p.status !== '승인');
      if (!f.sel.length) return K.toast('입고완료 확인할 파렛트를 먼저 고르세요.');
      if (!ps.length) return K.toast('고른 파렛트는 이미 모두 승인됐습니다.');
      K.ask({ title: `파렛트 ${ps.length}개 입고를 확인할까요?`, msg: `인수자 ${K.state.user.name} · 입고일 ${K.today()}`, ok: '입고완료 확인' }, () => {
        for (const p of ps) Object.assign(p, { status: '승인', inDate: p.inDate || K.today(), recvBy: p.recvBy || K.state.user.name });
        f.sel = []; K.save(); K.render(); K.toast(`파렛트 ${ps.length}개를 입고완료 확인했습니다.`);
      });
    },
    'mis-open'() {
      const ids = K.state.f.inbound.sel;
      if (!ids.length) return K.toast('불일치 접수할 파렛트를 먼저 고르세요.');
      K.state.f.mis = { ids: [...ids], type: '수량 부족', body: '' }; K.save(); K.go('mismatch');
    },
    'mis-save'() {
      const f = K.state.f.mis;
      if (!f.body.trim()) return K.toast('불일치 내용을 적어 주세요.');
      for (const id of f.ids) Object.assign(K.db.pallet(id), { mis: true, misType: f.type, misBody: f.body.trim() });
      K.state.f.inbound.sel = []; K.save(); K.go('inbound'); setTimeout(() => K.toast(`${f.ids.length}개 파렛트를 불일치 접수했습니다.`), 50);
    },
    'photo-open'(id) { K.state.f.photo.id = id; K.save(); K.go('photoup'); },
    'photo-files'(files) {
      const id = K.state.f.photo.id, list = K.mem.photos[id] ||= [];
      for (const fl of files) if (fl.type.startsWith('image/')) list.push(URL.createObjectURL(fl));
      K.render();
    },
    'photo-save'() {
      const id = K.state.f.photo.id, p = K.state.photos.find(x => x.id === id), imgs = K.mem.photos[id] || [];
      if (!imgs.length) return K.toast('등록할 사진을 골라 주세요.');
      p.count += imgs.length; p.done = true; K.mem.photos[id] = [];
      K.save(); K.go('photo'); setTimeout(() => K.toast(`${p.name} 완료 사진 ${imgs.length}장을 등록했습니다.`), 50);
    }
  });
}
