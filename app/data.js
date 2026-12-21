// 예시 데이터 — 모두 가짜 값이다. 작업대 «데이터 처음으로» 를 누르면 이 상태로 돌아간다.
// 화면에서 바꾼 것은 이 브라우저(localStorage)에만 남는다. 서버로 보내지 않는다.
K.seed = () => {
  const P = (id, order, cha, size, dong, no, status, x = {}) => ({
    id, order, sales: '특판', item: x.item || '빌트인 주방', cha, preset: x.preset || 'Y', size, dong, no,
    made: x.made || '2026-12-10', maker: x.maker || '이천공장', loc: x.loc || 'A-3', status,
    reqDate: x.reqDate || '', inDate: x.inDate || '', reqBy: x.reqBy || '', recvBy: x.recvBy || '',
    mis: !!x.mis, misType: x.misType || '', misBody: x.misBody || ''
  });
  return {
    user: { id: '100234', name: '홍길동', phone: '010-0000-0000', role: '빌트인 시공', pwChanged: '2026-12-14', pwLeft: 89 },
    vendors: [
      { code: 'S03140', name: '한빛건설(주)' }, { code: 'S03155', name: '새온종합건설(주)' },
      { code: 'S03201', name: '(주)미래천양' }, { code: 'S03222', name: '기영건설' }],
    orders: [
      { no: '25-2604-0002-01', vendor: 'S03140', site: '빌트인 기획개발 테스트', items: ['빌트인 주방', '붙박이장'] },
      { no: '26-1305-0952-06', vendor: 'S03140', site: '고양삼송 주상복합', items: ['빌트인 주방', '빌트인 가구'] },
      { no: '26-2611-0001-01', vendor: 'S03140', site: '청라 리버뷰 2단지', items: ['빌트인 주방'] },
      { no: '26-2610-0004-01', vendor: 'S03155', site: '해운대 오피스텔', items: ['빌트인 가구', '붙박이장'] },
      { no: '26-2609-0001-06', vendor: 'S03201', site: '부영 부산 1차', items: ['빌트인 주방', '빌트인 가구', '붙박이장'] },
      { no: '26-2606-0003-01', vendor: 'S03222', site: '거래 기본 테스트', items: ['빌트인 가구'] }],
    pallets: [
      P('p1', '25-2604-0002-01', '1차', '84A', '101', 'P-0011', '대기'),
      P('p2', '25-2604-0002-01', '1차', '84A', '102', 'P-0012', '대기', { loc: 'A-4' }),
      P('p3', '25-2604-0002-01', '1차', '84A', '103', 'P-0013', '출고요청', { loc: 'A-5', reqDate: '2026-12-15', reqBy: '홍길동' }),
      P('p4', '25-2604-0002-01', '2차', '59B', '101', 'P-0031', '대기', { item: '붙박이장', preset: 'N', made: '2026-12-11', maker: '오산공장', loc: 'B-1' }),
      P('p5', '25-2604-0002-01', '2차', '59B', '102', 'P-0032', '대기', { item: '붙박이장', preset: 'N', made: '2026-12-11', maker: '오산공장', loc: 'B-2' }),
      P('p6', '26-1305-0952-06', '1차', '84A', '101', 'P-0101', '출고요청', { reqDate: '2026-12-14', reqBy: '홍길동' }),
      P('p7', '26-1305-0952-06', '1차', '84A', '102', 'P-0102', '출고요청', { reqDate: '2026-12-14', reqBy: '홍길동', loc: 'A-4' }),
      P('p8', '26-1305-0952-06', '1차', '84B', '103', 'P-0103', '입고', { reqDate: '2026-12-12', inDate: '2026-12-13', reqBy: '홍길동', recvBy: '이현장', loc: 'A-6' }),
      P('p9', '26-1305-0952-06', '1차', '84B', '104', 'P-0104', '입고', { reqDate: '2026-12-12', inDate: '2026-12-13', reqBy: '홍길동', recvBy: '이현장', loc: 'A-7', mis: true, misType: '파손', misBody: '상부장 문짝 모서리 찍힘' }),
      P('p10', '26-1305-0952-06', '1차', '59A', '105', 'P-0105', '승인', { reqDate: '2026-12-10', inDate: '2026-12-11', reqBy: '홍길동', recvBy: '이현장', loc: 'B-3' }),
      P('p11', '26-2611-0001-01', '1차', '74A', '201', 'P-0201', '대기', { made: '2026-12-12' }),
      P('p12', '26-2611-0001-01', '1차', '74A', '202', 'P-0202', '대기', { made: '2026-12-12', loc: 'A-4' })],
    sites: [
      { id: 's1', name: '송도 리버뷰 OT', item: '빌트인 주방', co: '(주)다온아트텍', status: '가능', time: '' },
      { id: 's2', name: '개나리 4차 MH', item: '빌트인 가구', co: '(주)한결퍼니처', status: '가능', time: '' },
      { id: 's3', name: '빌트인 기획개발 테스트', item: '빌트인 가구', co: '(주)한결퍼니처', status: '불가', time: '' },
      { id: 's4', name: '청라 2단지', item: '빌트인 주방', co: '라온산업(주)', status: '불가', time: '' },
      { id: 's5', name: '해운대 1차', item: '빌트인 주방', co: '(주)다온아트텍', status: '불가', time: '' }],
    records: [
      { date: '2026-12-12', site: '송도 리버뷰 OT', item: '빌트인 주방', time: '08:05' },
      { date: '2026-12-11', site: '개나리 4차 MH', item: '빌트인 가구', time: '07:58' },
      { date: '2026-12-09', site: '청라 2단지', item: '빌트인 주방', time: '08:21' }],
    photos: [
      { id: 'ph1', contract: 'C-2612-0031', name: '청라 리버뷰 2단지 빌트인', seq: '03', item: '빌트인 주방', orderer: '한빛건설(주)', builder: '(주)다온아트텍', count: 0, done: false },
      { id: 'ph2', contract: 'C-2612-0044', name: '송도 리버뷰 OT 빌트인', seq: '01', item: '빌트인 가구', orderer: '새온종합건설(주)', builder: '(주)한결퍼니처', count: 0, done: false }],
    posts: [{ id: 'b1', title: '테스트', body: '테스트 테스트', date: '2026-12-15 17:40', author: '익명', answer: '', answerBy: '', answerAt: '' }],
    // 화면별 입력 상태
    f: {
      login: { sys: '리바트 모바일', id: '100234', save: true },
      out: { orderNo: '25-2604-0002-01', vendorCode: '', cha: '전체', size: '', dong: '', q: null, sel: [] },
      inbound: { orderNo: '26-1305-0952-06', vendorCode: '', size: '', dong: '', inDate: '', appr: '전체', req: '', recv: '', q: null, sel: [] },
      find: { from: 'out', kind: 'order', a: '', b: '', q: {}, pick: '' },
      pdetail: { from: 'out', ids: [] },
      mis: { ids: [], type: '수량 부족', body: '' },
      check: { date: '', site: '' },
      safety: { ans: [null, null, null, null, null, null], signed: false },
      rec: { from: '2026-12-01', to: '', site: '', item: '', q: null },
      photo: { id: '' },
      board: { q: '' },
      write: { title: '', body: '' },
      voice: { id: 'b1', answer: '' }
    }
  };
};

// 자주 쓰는 찾기
K.db = {
  order: no => K.state.orders.find(o => o.no === no),
  vendor: code => K.state.vendors.find(v => v.code === code),
  pallet: id => K.state.pallets.find(p => p.id === id),
  orderLabel: no => { const o = K.db.order(no); if (!o) return ''; const v = K.db.vendor(o.vendor); return `[${v ? v.name : ''}] ${o.site}`; }
};
