// 시작: 로그인 · 업무 선택 · 빌트인 시공 홈 · 메뉴(드로어)
{
  const { I, go, on, ab, box, inp, sel, F, B, CB } = K.ui;

  const ART = `<svg class="art" viewBox="0 0 150 90" fill="none"><path d="M14 86V44l40-22 40 22v42z" fill="#DEE7F5"/><path d="M14 44l40-22 40 22" stroke="#EFF3FA" stroke-width="4"/><rect x="28" y="54" width="52" height="32" fill="#16305A"/><rect x="34" y="62" width="12" height="10" fill="#F0B24A"/><rect x="48" y="62" width="12" height="10" fill="#F5C76E"/><rect x="40" y="74" width="12" height="12" fill="#F0B24A"/><rect x="88" y="56" width="44" height="26" rx="3" fill="#fff"/><path d="M132 62h10l8 10v10h-18z" fill="#97B0DA"/><circle cx="100" cy="84" r="6" fill="#101828"/><circle cx="140" cy="84" r="6" fill="#101828"/></svg>`;

  K.add('login', {
    name: '로그인', group: 'start',
    note: '업무 분류(리바트 모바일 · M&S 시공관리 모바일)를 고르고 아이디를 넣어 로그인하면 업무 선택으로. 시안이라 비밀번호는 받지 않는다.',
    render: () => `<div class="bd" style="gap:16px;padding-top:12px">
      <div class="hello"><div><small>빌트인 · 가구 · 물류 현장 업무</small><b>현대리바트 모바일</b></div><span class="tag p">테스트 버전</span></div>
      <div class="hcard photo" style="min-height:140px;--hcard-img:url(img/login-bg.webp);--hcard-size:auto 165%;--hcard-pos:56px 50%"><small>ver 500</small><b>로그인</b><p>현대리바트에 오신 것을 환영합니다.</p></div>
      <div class="card">
        ${F('업무 분류', sel('f.login.sys', ['리바트 모바일', 'M&S 시공관리 모바일']))}
        ${F('아이디', inp('f.login.id', { lead: 'user', mode: 'numeric', ph: '사번 아이디' }))}
        ${F('비밀번호', box('시안에서는 비밀번호를 받지 않습니다', { lead: 'lock', ro: 1 }))}
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:14px"><span style="display:flex;gap:8px;align-items:center"${on('toggle', 'f.login.save')}>${CB(K.state.f.login.save)}아이디 저장</span><span style="color:var(--action);font-weight:600"${on('soon', '비밀번호 재발급은 실제 앱에서만 됩니다.')}>비밀번호 재발급</span></div>
      </div>
      ${B('로그인', 'p', '', 'blk', { act: 'login' })}
      <p style="text-align:center;font-size:12px;color:var(--text-tertiary);margin-top:auto">© 2016 HYUNDAI LIVART. All rights reserved.</p></div>`
  });

  const apps = [['가정용 시공', 'truck'], ['주방용 시공', 'cooking-pot'], ['빌트인 A/S', 'wrench'], ['A/S', 'headset'], ['통합물류', 'warehouse'], ['빌트인물류', 'package'], ['주방매니저', 'utensils-crossed'], ['가구매니저', 'sofa'], ['빌트인시공', 'building-2', 'home'], ['영업사원(본사)', 'briefcase'], ['오피스시공', 'building'], ['오피스매니저', 'monitor'], ['오구가구', 'armchair'], ['모바일 지원', 'smartphone']];
  K.add('apps', {
    name: '업무 선택', group: 'start',
    note: '빌트인시공만 다음 화면으로 이어진다. 다른 업무는 안내만 뜬다.',
    render: () => `<div class="bd">
      <div class="hello"><div><small>안녕하세요</small><b>${K.esc(K.state.user.name)} 님</b></div>${B('로그아웃', 'g', '', 'xs', { act: 'logout' })}</div>
      <div class="sec">업무 선택<small>${apps.length}개</small></div>
      <div class="ag">${apps.map(([n, ic, to]) => `<div class="ai${to ? ' on' : ''}"${to ? go(to) : on('soon', `«${n}» 화면은 이 시안에 없습니다.`)}><span class="c">${I(ic)}</span>${n}</div>`).join('')}</div></div>`
  });

  const menu = [['빌트인 출고요청', 'truck', 'out'], ['현장체크기록', 'map-pin', 'check'], ['빌트인 입고확인', 'package-check', 'inbound'], ['시공작업완료 사진등록', 'camera', 'photo'], ['익명게시판', 'messages-square', 'board'], ['나의 정보', 'user', 'my']];
  // 아직 열지 않는 메뉴: 홈 카드 · 드로어에서 눌리지 않는다(작업대 목록에서는 계속 볼 수 있음)
  const OFF = new Set(['inbound', 'photo', 'board', 'my']);
  const badge = to => {
    const s = K.state;
    if (to === 'out') return s.pallets.filter(p => p.status === '대기').length;
    if (to === 'inbound') return s.pallets.filter(p => p.status === '출고요청' || p.status === '입고').length;
    if (to === 'photo') return s.photos.filter(p => !p.done).length;
    if (to === 'board') return s.posts.filter(p => !p.answer).length;
    return 0;
  };
  K.add('home', {
    name: '빌트인 시공 홈', group: 'start',
    note: '업무 메뉴 카드 6개(건수 표시 없음).',
    render: () => `${ab('빌트인 시공', { back: 'apps' })}<div class="bd">
      <div class="hcard photo" style="min-height:170px;display:flex;flex-direction:column;justify-content:flex-end;--hcard-img:url(img/home-bg.jpg);--hcard-pos:50% 45%"><small>현대리바트 모바일</small><b>빌트인 시공</b></div>
      <div class="sec">업무 메뉴</div>
      <div class="mg">${menu.map(([n, ic, to]) => OFF.has(to)
        ? `<div class="mi off" aria-disabled="true"><span class="top"><span class="c">${I(ic)}</span><span class="tag n">준비 중</span></span><div>${n}</div></div>`
        : `<div class="mi"${go(to)}><span class="c">${I(ic)}</span><div>${n}${I('chevron-right')}</div></div>`).join('')}</div></div>`
  });

  K.add('drawer', {
    name: '메뉴', group: 'start',
    note: '오른쪽 드로어. 위 왼쪽 홈(업무 선택으로), 오른쪽 X 닫기(빌트인 시공 홈으로) · 로그아웃은 계정 이름 오른쪽.',
    render: () => K.screens.home.render() + `<div class="dim"${go('home', '닫기')}></div><aside class="dr">
      <div class="drh"><div class="tools"><span class="ib"${go('apps', '홈')}>${I('house')}</span><span class="ib x"${go('home', '닫기')}>${I('x')}</span></div>
      <div class="me"><div><b>${K.esc(K.state.user.name)}</b><small>${K.esc(K.state.user.role)} · 개발 서버</small></div><button type="button" class="lo" data-act="logout">로그아웃</button></div></div>
      <div class="drl">${menu.map(([n, ic, to]) => OFF.has(to)
        ? `<div class="li off" aria-disabled="true"><span class="c">${I(ic)}</span><span class="m">${n}</span><span class="tag n">준비 중</span></div>`
        : `<div class="li"${go(to)}><span class="c">${I(ic)}</span><span class="m">${n}</span>${I('chevron-right')}</div>`).join('')}</div></aside>`
  });

  K.act({
    login() {
      const f = K.state.f.login;
      if (!String(f.id || '').trim()) return K.toast('아이디를 입력해 주세요.');
      if (!f.save) { f.id = ''; K.save(); }
      K.go('apps');
    },
    logout() { K.ask({ title: '로그아웃할까요?', ok: '로그아웃' }, () => K.go('login')); }
  });
}
