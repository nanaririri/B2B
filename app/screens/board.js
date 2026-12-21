// 익명게시판: 목록 · 글 쓰기 · 현장의 소리 상세(답변)
{
  const { on, ab, box, inp, ta, F, B, E, tag, sheet, esc } = K.ui;
  const stamp = () => `${K.today()} ${K.now()}`;

  K.add('board', {
    name: '익명게시판', group: 'board',
    note: '제목 검색은 입력하는 대로 걸러진다. 글을 누르면 상세, 아래 버튼으로 새 글.',
    render: () => {
      const q = (K.state.f.board.q || '').trim(), list = K.state.posts.filter(p => !q || p.title.includes(q) || p.body.includes(q));
      return `${ab('익명게시판', { back: 'home' })}<div class="bd">
      ${inp('f.board.q', { ph: '제목 · 내용으로 검색', lead: 'search', live: 1 })}
      <div class="sec">전체 글<small>총 ${list.length}건</small></div>
      <div class="card" style="gap:0;padding-block:4px">${list.length ? list.map(p => `<div class="li"${on('post-open', p.id)}><span class="m"><b style="font-weight:600">${esc(p.title)}</b><small>${esc(p.author)} · ${esc(p.date)}</small></span>${p.answer ? tag('답변완료', 's') : tag('답변대기', 'w')}</div>`).join('') : E(q ? '검색 결과가 없습니다.' : '아직 글이 없습니다.')}</div></div>
      <div class="ft">${B('글 등록', 'p', 'pencil-line', 'blk', { act: 'write-open' })}</div>`;
    }
  });

  K.add('write', {
    name: '글 쓰기', group: 'board',
    note: '제목 · 내용을 적어 등록하면 목록 맨 위에 익명으로 올라간다.',
    render: () => sheet('board', '현장의 소리 쓰기', `
      <div class="note">이름 없이 익명으로 올라갑니다. (시안 — 이 브라우저에만 저장)</div>
      ${F('제목', inp('f.write.title', { ph: '제목' }))}
      ${F('내용', ta('f.write.body', '현장에서 느낀 점이나 바라는 점을 적어 주세요.'))}`,
      `<div class="g2">${B('취소', 'g', '', '', 'board')}${B('등록', 'p', '', '', { act: 'write-save' })}</div>`)
  });

  K.add('voice', {
    name: '현장의 소리 상세', group: 'board',
    note: '답변이 없으면 답변을 적어 등록할 수 있다(관리자 화면을 겸한 시안).',
    render: () => {
      const p = K.state.posts.find(x => x.id === K.state.f.voice.id) || K.state.posts[0];
      if (!p) return K.screens.board.render();
      return sheet('board', '현장의 소리 상세', `
      ${F('제목', box(p.title, { ro: 1 }))}
      <div class="g2">${F('등록일시', box(p.date, { ro: 1, ph: '—' }))}${F('작성자', box(p.author, { ro: 1 }))}</div>
      ${F('내용', box(p.body, { ta: 1, ro: 1 }))}
      ${p.answer ? `${F('답변', box(p.answer, { ta: 1, ro: 1 }))}<div class="g2">${F('답변 작성자', box(p.answerBy, { ro: 1 }))}${F('답변일시', box(p.answerAt, { ro: 1 }))}</div>`
          : F('답변', ta('f.voice.answer', '답변을 적어 주세요.'))}`,
        `<div class="g2">${B('닫기', 'g', '', '', 'board')}${p.answer ? B('삭제', 'g', 'trash-2', '', { act: 'post-del' }) : B('답변 등록', 'p', '', '', { act: 'answer-save' })}</div>`);
    }
  });

  K.act({
    'post-open'(id) { K.state.f.voice = { id, answer: '' }; K.save(); K.go('voice'); },
    'write-open'() { K.state.f.write = { title: '', body: '' }; K.save(); K.go('write'); },
    'write-save'() {
      const f = K.state.f.write;
      if (!f.title.trim()) return K.toast('제목을 적어 주세요.');
      if (!f.body.trim()) return K.toast('내용을 적어 주세요.');
      K.state.posts.unshift({ id: 'b' + Date.now(), title: f.title.trim(), body: f.body.trim(), date: stamp(), author: '익명', answer: '', answerBy: '', answerAt: '' });
      K.state.f.board.q = ''; K.save(); K.go('board'); setTimeout(() => K.toast('글을 등록했습니다.'), 50);
    },
    'answer-save'() {
      const f = K.state.f.voice, p = K.state.posts.find(x => x.id === f.id);
      if (!f.answer.trim()) return K.toast('답변을 적어 주세요.');
      Object.assign(p, { answer: f.answer.trim(), answerBy: K.state.user.name, answerAt: stamp() });
      f.answer = ''; K.save(); K.render(); K.toast('답변을 등록했습니다.');
    },
    'post-del'() {
      K.ask({ title: '이 글을 삭제할까요?', ok: '삭제' }, () => {
        K.state.posts = K.state.posts.filter(x => x.id !== K.state.f.voice.id); K.save(); K.go('board');
      });
    }
  });
}
