// 나의 정보: 정보 · 비밀번호 변경
// 시안이라 비밀번호는 입력받지 않는다 — 확인을 누르면 변경일 · 잔여일만 바뀐다.
{
  const { I, go, ab, box, F, B, esc } = K.ui;

  K.add('my', {
    name: '나의 정보', group: 'my',
    note: '프로필 카드 + 기본 정보. 비밀번호 만료 잔여일을 함께 보여 준다.',
    render: () => {
      const u = K.state.user;
      return `${ab('나의 정보', { back: 'home' })}<div class="bd">
      <div class="card" style="grid-template-columns:auto 1fr;align-items:center"><span class="av" style="width:56px;height:56px;font-size:20px">${esc(u.name.slice(0, 1))}</span><div><div style="font-size:20px;font-weight:600">${esc(u.name)}</div><small style="color:var(--text-secondary);font-size:13px">${esc(u.role)}</small></div></div>
      <div class="sec">기본 정보</div>
      <div class="card" style="gap:0;padding-block:4px"><div class="kv"><span>아이디</span><b class="mono">${esc(u.id)}</b></div><div class="kv"><span>성명</span><b>${esc(u.name)}</b></div><div class="kv"><span>휴대폰 번호</span><b class="mono">${esc(u.phone)}</b></div><div class="kv"><span>비밀번호 만료까지</span><b>${u.pwLeft}일</b></div></div>
      ${B('비밀번호 변경', 's', 'key-round', 'blk', 'pw')}</div>`;
    }
  });

  K.add('pw', {
    name: '비밀번호 변경', group: 'my',
    note: '시안에서는 비밀번호 칸을 그림으로 둔다. 확인하면 변경일이 오늘로 바뀐다.',
    render: () => {
      const u = K.state.user;
      return K.screens.my.render() + `<div class="dim"${go('my', '닫기')}></div><div class="dlg">
      <div class="shh"><h3>비밀번호 변경</h3><span class="x"${go('my', '닫기')}>${I('x')}</span></div>
      ${F('아이디', box(u.id, { ro: 1 }))}
      <div class="g2">${F('최근 변경일', box(u.pwChanged, { ro: 1 }))}${F('만료 잔여일', box(u.pwLeft + '일', { ro: 1 }))}</div>
      ${F('현재 비밀번호', box('', { ph: '시안 — 입력하지 않습니다', lead: 'lock', ro: 1 }))}
      ${F('새 비밀번호', box('', { ph: '시안 — 입력하지 않습니다', lead: 'lock', ro: 1 }))}
      ${F('새 비밀번호 확인', box('', { ph: '시안 — 입력하지 않습니다', lead: 'lock', ro: 1 }))}
      <div class="note">${I('info')}<span>영문 대 · 소문자, 숫자, 특수문자를 섞어 주세요. 2종류는 10자리 이상, 3종류 이상은 8자리 이상이어야 합니다.</span></div>
      <div class="g2">${B('취소', 'g', '', 'md', 'my')}${B('확인', 'p', '', 'md', { act: 'pw-save' })}</div></div>`;
    }
  });

  K.act({
    'pw-save'() {
      Object.assign(K.state.user, { pwChanged: K.today(), pwLeft: 90 });
      K.save(); K.go('my'); setTimeout(() => K.toast('비밀번호 변경일을 오늘로 바꿨습니다. (시안)'), 50);
    }
  });
}
