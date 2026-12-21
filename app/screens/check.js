// 현장체크: 현장체크기록 · 안전점검기록 · 현장기록조회
// 흐름: 현장 카드 고르기 → 현장체크 → 안전점검 6문항 + 서명 → 저장 → 출근 완료 · 기록 추가
{
  const { I, on, ab, inp, F, B, E, tag, sheet, esc } = K.ui;
  const kind = { '가능': 'p', '불가': 'n', '완료': 's' };

  const MAP = `<div class="mapbox"><img src="img/check-map.png" alt="지도 · 현재 위치"><span class="zm"><span class="ib w"${on('soon', '지도 확대는 실제 지도 API에서 됩니다.')}>${I('plus')}</span><span class="ib w"${on('soon', '지도 축소는 실제 지도 API에서 됩니다.')}>${I('minus')}</span></span></div>`;

  K.add('check', {
    name: '현장체크기록', group: 'check',
    note: '출근 가능한 현장을 골라 현장체크 → 안전점검. 반경 밖(불가) 현장은 막힌다.',
    render: () => {
      const f = K.state.f.check; if (!f.date) f.date = K.today();
      const sites = K.state.sites;
      return `${ab('현장체크기록', { back: 'home' })}<div class="bd">
      <div class="dtr"><span class="lb">일자</span>${inp('f.check.date', { type: 'date' })}${B('변경', 'o', '', 'md', { act: 'date-pick' })}</div>
      ${MAP}
      <div class="g3">${B('내 위치', 'g', 'locate-fixed', 'md', { act: 'soon', arg: '현재 위치를 다시 찾았습니다. (시안)' })}${B('기록조회', 's', 'history', 'md', 'records')}${B('현장체크', 'p', 'map-pin', 'md', { act: 'check-start' })}</div>
      <div class="sec">오늘 현장<small>${sites.length}곳 · 출근 ${sites.filter(s => s.status === '완료').length}</small></div>
      <div class="card" style="gap:4px;padding:6px">${sites.map(s => `<div class="li${f.site === s.id ? ' sel' : ''}" style="padding:12px 10px;border-bottom:0"${on('site-pick', s.id)}><span class="m"><b style="font-weight:600">${esc(s.name)}</b><small>${esc(s.item)} · ${esc(s.co)}</small></span><span class="e">${tag('출근 ' + s.status, kind[s.status])}${s.time || (s.status === '불가' ? '반경 밖' : '—')}</span></div>`).join('')}</div>
      <p style="font-size:12px;color:var(--text-tertiary)">현장 카드를 눌러 고른 뒤 현장체크를 누르세요.</p></div>`;
    }
  });

  const qs = ['개인 안전보호구를 착용하였습니까?', '금일 건강 상태는 문제가 없습니까?', '안전고리는 준비되었습니까?', '현장 정리정돈은 잘 되어 있습니까?', '작업장갑은 준비되었습니까?', '작업하기 위한 충분한 조도가 확보되어 있습니까?'];
  K.add('safety', {
    name: '안전점검기록', group: 'check',
    note: '6문항 모두 답하고 서명해야 저장된다. 아니오가 있으면 한 번 더 묻는다.',
    render: () => {
      const f = K.state.f.safety, site = K.state.sites.find(s => s.id === K.state.f.check.site);
      return sheet('check', '안전점검기록', `
      <p style="font-size:13px;color:var(--text-secondary)">${site ? `<b style="color:var(--text-primary)">${esc(site.name)}</b> · ` : ''}6개 항목에 모두 답한 뒤 서명해 주세요.</p>
      <div class="card" style="gap:0;padding-block:2px">${qs.map((q, i) => `<div class="q"><span class="n">${i + 1}</span><p>${q}</p><div class="yn"><button type="button" class="${f.ans[i] === 1 ? 'on' : ''}" data-act="yn" data-arg="${i}:1">예</button><button type="button" class="no${f.ans[i] === 0 ? ' on' : ''}" data-act="yn" data-arg="${i}:0">아니오</button></div></div>`).join('')}</div>
      <div class="sec">서명<button type="button" class="btn g xs" data-act="sig-clear">${I('eraser')}지우기</button></div>
      <canvas class="sig" data-bind="f.safety.signed" aria-label="서명 칸: 손가락이나 마우스로 그려 주세요"></canvas>`,
        B('저장', 'p', '', 'blk', { act: 'safety-save' }));
    }
  });

  const recList = () => {
    const q = K.state.f.rec.q; if (!q) return K.state.records;
    return K.state.records.filter(r => (!q.from || r.date >= q.from) && (!q.to || r.date <= q.to) && (!q.site || r.site.includes(q.site)) && (!q.item || r.item.includes(q.item)));
  };
  K.add('records', {
    name: '현장기록조회', group: 'check',
    note: '기간 · 현장명 · 품목으로 출근 기록을 거른다.',
    render: () => {
      const f = K.state.f.rec; if (!f.to) f.to = K.today();
      const list = recList();
      return sheet('check', '현장기록조회', `
      <div class="g2">${F('시작일', inp('f.rec.from', { type: 'date' }))}${F('종료일', inp('f.rec.to', { type: 'date' }))}</div>
      <div class="g2">${inp('f.rec.site', { ph: '현장명', lead: 'search' })}${inp('f.rec.item', { ph: '품목', lead: 'search' })}</div>
      ${B('조회', 'p', 'search', 'blk md', { act: 'rec-search' })}
      <div class="sec">출근 기록<small>${list.length}건</small></div>
      <div class="card" style="gap:0;padding-block:4px">${list.length ? list.map(r => `<div class="li"><span class="m"><b style="font-weight:600">${esc(r.site)}</b><small>${esc(r.item)}</small></span><span class="e"><span class="mono" style="color:var(--text-primary);font-size:13px">${esc(r.date)}</span>${esc(r.time)}</span></div>`).join('') : E()}</div>`);
    }
  });

  K.act({
    'date-pick'() {
      const el = document.querySelector('#app .dtr input');
      if (!el) return;
      try { el.showPicker(); } catch { el.focus(); }
    },
    'site-pick'(id) { K.state.f.check.site = id; K.save(); K.render(); },
    'check-start'() {
      const s = K.state.sites.find(x => x.id === K.state.f.check.site);
      if (!s) return K.toast('출근할 현장을 먼저 고르세요.');
      if (s.status === '불가') return K.toast('현장 반경 밖이라 출근 체크를 할 수 없습니다.');
      if (s.status === '완료') return K.toast('이미 출근 체크한 현장입니다.');
      K.state.f.safety = { ans: [null, null, null, null, null, null], signed: false }; K.save(); K.go('safety');
    },
    yn(arg, el) {
      const [i, v] = arg.split(':').map(Number);
      K.state.f.safety.ans[i] = v; K.save();
      for (const b of el.parentNode.children) b.classList.toggle('on', b === el);   // 서명이 지워지지 않게 다시 그리지 않는다
    },
    'sig-clear'() { const cv = document.querySelector('.sig'); if (cv) cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); K.state.f.safety.signed = false; K.save(); },
    'safety-save'() {
      const f = K.state.f.safety, left = f.ans.filter(a => a === null).length;
      if (left) return K.toast(`답하지 않은 항목이 ${left}개 있습니다.`);
      if (!f.signed) return K.toast('서명해 주세요.');
      const done = () => {
        const s = K.state.sites.find(x => x.id === K.state.f.check.site), t = K.now();
        Object.assign(s, { status: '완료', time: t });
        K.state.records.unshift({ date: K.state.f.check.date || K.today(), site: s.name, item: s.item, time: t });
        K.save(); K.go('check'); setTimeout(() => K.toast(`${s.name} 출근 체크를 저장했습니다. (${t})`), 50);
      };
      if (f.ans.includes(0)) K.ask({ title: '아니오로 답한 항목이 있습니다', msg: '그래도 저장할까요? 현장 관리자에게 알림이 갑니다. (시안)', ok: '저장' }, done);
      else done();
    },
    'rec-search'() { const f = K.state.f.rec; f.q = { from: f.from, to: f.to, site: f.site.trim(), item: f.item.trim() }; K.save(); K.render(); }
  });
}
