(function () {
  function fmt(n) {
    return Number(n).toLocaleString('ko-KR');
  }

  function renderSparkline(history) {
    if (!history || history.length < 2) return '';
    const min = Math.min(...history);
    const max = Math.max(...history);
    const range = max - min || 1;
    const w = 120;
    const h = 36;
    const pts = history
      .map((v, i) => {
        const x = (i / (history.length - 1)) * w;
        const y = h - ((v - min) / range) * (h - 6) - 3;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
    const isUp = history[history.length - 1] >= history[0];
    const color = isUp ? '#10b981' : '#ef4444';
    return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><polyline fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="${pts}"/></svg>`;
  }

  function renderStudentView(tab) {
    const store = window.EduStore;
    const state = store.getState();
    const student = store.getCurrentStudent();
    if (!student) return '<p>로그인 정보가 없습니다.</p>';

    const c = state.classInfo.currency;
    const lvInfo = store.getLevelInfo(student.exp);
    const netWorth = store.getStudentNetWorth(student.id);
    const myJob = state.jobs.find((j) => j.id === student.jobId);

    if (tab === 'home') {
      const myTx = state.transactions.filter((t) => t.studentId === student.id).slice(0, 6);
      return `
        <div class="grid grid-3 mb-4">
          <div class="card">
            <div class="kpi-label">총자산 (현금+예적금+투자)</div>
            <div class="kpi-value">${fmt(netWorth.total)} ${c}</div>
            <div class="kpi-sub">현금 ${fmt(netWorth.cash)} · 예적금 ${fmt(netWorth.savings)} · 투자 ${fmt(netWorth.stocks)}</div>
          </div>
          <div class="card">
            <div class="kpi-label">나의 1인 1역</div>
            <div class="kpi-value">${myJob ? myJob.title : '미배정'}</div>
            <div class="kpi-sub">${myJob ? `주급 ${fmt(myJob.salary)} ${c} (세율 ${state.classInfo.incomeTaxRate}%)` : '1인 1역 메뉴에서 직업에 지원하세요!'}</div>
          </div>
          <div class="card">
            <div class="kpi-label">우리 반 국고</div>
            <div class="kpi-value">${fmt(state.classInfo.treasuryBalance)} ${c}</div>
            <div class="kpi-sub">세금이 모여 학급 공동 복지에 쓰여요</div>
          </div>
        </div>

        <div class="grid grid-2">
          <div class="card">
            <div class="card-header">
              <div class="card-title">내 캐릭터 & 성장</div>
              <div class="flex-row">
                <span class="badge badge-primary">Lv.${lvInfo.current.level} ${lvInfo.current.title}</span>
                <button class="btn btn-outline btn-sm" data-action="change-my-pin">🔑 PIN 변경</button>
              </div>
            </div>
            <div class="avatar-stage mb-3">
              <div class="avatar-svg-box">${window.EduAvatar.renderAvatar(student.equipped)}</div>
              <div class="mt-2" style="font-weight:700;">${student.number}번 ${student.name}</div>
            </div>
            <div class="mb-3">
              <div class="space-between mb-2">
                <strong style="font-size:13px;">🏡 나의 싸이월드 미니룸</strong>
                <button class="btn btn-outline btn-sm" data-nav="shop">방 꾸미기</button>
              </div>
              <div style="width:100%;max-width:420px;margin:0 auto;">
                ${window.EduAvatar.renderMiniroom(student.roomEquipped, student.equipped)}
              </div>
            </div>
            <div class="space-between mb-3" style="font-size:13px;">
              <span>경험치 (EXP): <strong>${student.exp}</strong></span>
              <span>${lvInfo.next ? `다음 Lv.${lvInfo.next.level}까지 ${lvInfo.next.minExp - student.exp} EXP` : '최고 레벨 달성!'}</span>
            </div>
            <div class="progress-wrap mb-3">
              <div class="progress-fill" style="width:${lvInfo.progressPct}%"></div>
            </div>
            <div class="kpi-sub">💡 현재 레벨 혜택: 예·적금 우대 금리 <strong>+${lvInfo.current.rateBonus}%</strong></div>
          </div>

          <div class="card">
            <div class="card-header">
              <div class="card-title">최근 거래 및 세금 내역</div>
              <button class="btn btn-outline btn-sm" data-nav="bank">전체 보기</button>
            </div>
            ${
              myTx.length === 0
                ? '<p class="text-muted">아직 거래 내역이 없습니다.</p>'
                : `<div class="table-wrap"><table>
                    <thead><tr><th>구분</th><th>내용</th><th class="text-right">금액</th></tr></thead>
                    <tbody>
                      ${myTx
                        .map(
                          (t) => `<tr>
                            <td><span class="badge badge-gray">${t.type}</span></td>
                            <td>${t.detail}</td>
                            <td class="text-right ${t.amount >= 0 ? 'text-success' : 'text-danger'}">${t.amount >= 0 ? '+' : ''}${fmt(t.amount)} ${c}</td>
                          </tr>`
                        )
                        .join('')}
                    </tbody>
                  </table></div>`
            }
          </div>
        </div>
      `;
    }

    if (tab === 'jobs') {
      const myApps = state.jobApplications.filter((a) => a.studentId === student.id && a.status === 'pending');
      return `
        <div class="card mb-4">
          <div class="card-header">
            <div class="card-title">현재 나의 1인 1역</div>
            ${myJob ? `<span class="badge badge-success">활동 중</span>` : `<span class="badge badge-warning">미배정</span>`}
          </div>
          ${
            myJob
              ? (() => {
                  const tax = Math.round((myJob.salary * state.classInfo.incomeTaxRate) / 100);
                  const net = myJob.salary - tax;
                  return `
                    <p style="font-size:18px;font-weight:800;">${myJob.title}</p>
                    <p class="text-muted mt-2">${myJob.description}</p>
                    <div class="flex-row mt-3">
                      <span class="badge badge-gray">세전 급여: ${fmt(myJob.salary)} ${c}</span>
                      <span class="badge badge-danger">근로소득세(${state.classInfo.incomeTaxRate}%): -${fmt(tax)} ${c}</span>
                      <span class="badge badge-primary">실수령액: ${fmt(net)} ${c}</span>
                    </div>
                  `;
                })()
              : '<p class="text-muted">아직 맡은 역할이 없습니다. 아래 직업 게시판에서 원하는 1인 1역에 지원해 보세요!</p>'
          }
        </div>

        <div class="card">
          <div class="card-header">
            <div class="card-title">학급 1인 1역 직업 게시판</div>
          </div>
          <div class="grid grid-2">
            ${state.jobs
              .map((job) => {
                const assignedCount = state.students.filter((s) => s.jobId === job.id).length;
                const isPending = myApps.some((a) => a.jobId === job.id);
                const isMine = student.jobId === job.id;
                return `
                  <div class="card" style="box-shadow:none;background:var(--surface-alt);">
                    <div class="space-between">
                      <strong>${job.title}</strong>
                      <span class="badge badge-primary">Lv.${job.minLevel}+</span>
                    </div>
                    <p class="text-muted mt-2" style="font-size:13px;">${job.description}</p>
                    <div class="space-between mt-3">
                      <span style="font-size:13px;font-weight:700;">급여 ${fmt(job.salary)} ${c} · 인원 ${assignedCount}/${job.capacity}</span>
                      ${
                        isMine
                          ? '<span class="badge badge-success">내 직업</span>'
                          : isPending
                          ? '<span class="badge badge-warning">지원 대기중</span>'
                          : `<button class="btn btn-primary btn-sm" data-action="apply-job" data-job-id="${job.id}" data-job-title="${job.title}">지원하기</button>`
                      }
                    </div>
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>
      `;
    }

    if (tab === 'bank') {
      const myAccounts = state.savingsAccounts.filter((a) => a.studentId === student.id);
      const myTx = state.transactions.filter((t) => t.studentId === student.id);
      return `
        <div class="grid grid-2 mb-4">
          <div class="card">
            <div class="card-header">
              <div class="card-title">예·적금 상품 가입</div>
              <span class="badge badge-primary">내 레벨 우대 +${lvInfo.current.rateBonus}%</span>
            </div>
            <div class="grid" style="gap:12px;">
              ${state.savingsProducts
                .map(
                  (p) => `
                  <div class="card" style="box-shadow:none;background:var(--surface-alt);padding:14px;">
                    <div class="space-between">
                      <strong>${p.name}</strong>
                      <span class="badge badge-success">이율 ${p.baseRate + lvInfo.current.rateBonus}%</span>
                    </div>
                    <div class="kpi-sub mt-2">${p.durationLabel} · 최소 ${fmt(p.minAmount)} ${c}</div>
                    <div class="flex-row mt-3">
                      <input type="number" id="sav-amt-${p.id}" placeholder="가입 금액" min="${p.minAmount}" step="100" style="max-width:160px;" />
                      <button class="btn btn-primary btn-sm" data-action="open-savings" data-product-id="${p.id}">가입하기</button>
                    </div>
                  </div>
                `
                )
                .join('')}
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <div class="card-title">내 예·적금 계좌</div>
            </div>
            ${
              myAccounts.length === 0
                ? '<p class="text-muted">가입한 예·적금 계좌가 없습니다.</p>'
                : `<div class="grid" style="gap:10px;">
                    ${myAccounts
                      .map(
                        (a) => `
                        <div class="card" style="box-shadow:none;padding:12px;">
                          <div class="space-between">
                            <strong>${a.productName}</strong>
                            <span class="badge ${a.status === 'active' ? 'badge-success' : 'badge-gray'}">${a.status === 'active' ? '운용중' : a.status === 'matured' ? '만기완료' : '중도해지'}</span>
                          </div>
                          <div class="kpi-sub mt-2">원금 ${fmt(a.principal)} ${c} · 약정 이율 ${a.rate}% · 가입일 ${a.createdAt}</div>
                          ${
                            a.status === 'active'
                              ? `<div class="flex-row mt-2">
                                  <button class="btn btn-success btn-sm" data-action="settle-savings" data-acc-id="${a.id}" data-early="false">만기 정산 받기</button>
                                  <button class="btn btn-outline btn-sm" data-action="settle-savings" data-acc-id="${a.id}" data-early="true">중도 해지</button>
                                </div>`
                              : ''
                          }
                        </div>
                      `
                      )
                      .join('')}
                  </div>`
            }
          </div>
        </div>

        <div class="card">
          <div class="card-header"><div class="card-title">전체 입출금 통장 내역</div></div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>날짜</th><th>구분</th><th>상세 내용</th><th class="text-right">금액</th></tr></thead>
              <tbody>
                ${myTx
                  .map(
                    (t) => `<tr>
                      <td>${t.date}</td>
                      <td><span class="badge badge-gray">${t.type}</span></td>
                      <td>${t.detail}</td>
                      <td class="text-right ${t.amount >= 0 ? 'text-success' : 'text-danger'}">${t.amount >= 0 ? '+' : ''}${fmt(t.amount)} ${c}</td>
                    </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    if (tab === 'invest') {
      const mkt = store.isMarketOpen();
      const myHoldings = state.holdings.filter((h) => h.studentId === student.id && h.quantity > 0);
      const myLogs = state.investmentLogs.filter((l) => l.studentId === student.id).slice(0, 8);

      let totalInvested = 0;
      let totalEvaluated = 0;
      myHoldings.forEach((h) => {
        const st = state.stocks.find((x) => x.id === h.stockId);
        totalInvested += h.avgPrice * h.quantity;
        totalEvaluated += (st ? st.price : 0) * h.quantity;
      });
      const totalPnl = totalEvaluated - totalInvested;
      const totalReturnPct = totalInvested > 0 ? ((totalPnl / totalInvested) * 100).toFixed(2) : '0.00';
      const isProfit = totalPnl >= 0;

      return `
        <div class="grid grid-4 mb-4">
          <div class="card">
            <div class="kpi-label">나의 총 투자금 (매입원금)</div>
            <div class="kpi-value">${fmt(totalInvested)} ${c}</div>
            <div class="kpi-sub">보유 종목 ${myHoldings.length}개</div>
          </div>
          <div class="card">
            <div class="kpi-label">총 평가금액</div>
            <div class="kpi-value">${fmt(totalEvaluated)} ${c}</div>
            <div class="kpi-sub">현재 시세 기준</div>
          </div>
          <div class="card">
            <div class="kpi-label">평가손익 · 등락률</div>
            <div class="kpi-value ${isProfit ? 'text-success' : 'text-danger'}">${isProfit ? '+' : ''}${fmt(totalPnl)} ${c}</div>
            <div class="kpi-sub ${isProfit ? 'text-success' : 'text-danger'}">${isProfit ? '▲' : '▼'} ${totalReturnPct}%</div>
          </div>
          <div class="card">
            <div class="kpi-label">투자 가능 현금</div>
            <div class="kpi-value">${fmt(student.cash)} ${c}</div>
            <div class="kpi-sub">보유 현금 잔액</div>
          </div>
        </div>

        <div class="card mb-4" style="border-left:5px solid ${mkt.open ? 'var(--success)' : 'var(--danger)'};">
          <div class="space-between">
            <div>
              <div class="card-title">${mkt.open ? '🟢 코스피(KOSPI) 모의 투자소 개장중' : '🔴 모의 투자소 휴장일'}</div>
              <div class="kpi-sub mt-2">${mkt.reason} (정규 개장: 매주 화요일 · 목요일 종일)</div>
            </div>
            <span class="badge ${mkt.open ? 'badge-success' : 'badge-danger'}">${mkt.open ? '거래 가능' : '거래 불가'}</span>
          </div>
        </div>

        <div class="card mb-4">
          <div class="card-header">
            <div class="card-title">한국 코스피 시총 상위 ${state.stocks.length}종목</div>
            <div class="flex-row">
              <input type="text" id="stock-search-input" placeholder="종목명 · 코드 · 업종 검색" style="max-width:220px;padding:7px 12px;" />
              <span class="badge badge-gray">금융소득세 ${state.classInfo.financeTaxRate}%</span>
            </div>
          </div>
          <div class="grid grid-2" id="stock-list-grid">
            ${state.stocks
              .map((st, idx) => {
                const prev = st.history[st.history.length - 2] || st.price;
                const diff = st.price - prev;
                const pct = prev ? ((diff / prev) * 100).toFixed(1) : '0.0';
                const holding = myHoldings.find((h) => h.stockId === st.id);
                return `
                  <div class="card stock-card-item" data-search="${(st.name + ' ' + (st.code || '') + ' ' + st.theme).toLowerCase()}" style="box-shadow:none;background:var(--surface-alt);">
                    <div class="space-between">
                      <div>
                        <strong>${idx + 1}. ${st.name}</strong> ${st.code ? `<span class="text-muted" style="font-size:12px;">(${st.code})</span>` : ''}
                        <div class="kpi-sub">${st.theme}</div>
                      </div>
                      ${renderSparkline(st.history)}
                    </div>
                    <div class="space-between mt-3">
                      <div>
                        <span style="font-size:20px;font-weight:800;">${fmt(st.price)} ${c}</span>
                        <span class="${diff >= 0 ? 'text-success' : 'text-danger'}" style="font-size:13px;margin-left:6px;">
                          ${diff >= 0 ? '▲' : '▼'} ${fmt(Math.abs(diff))} (${pct}%)
                        </span>
                      </div>
                      <span class="badge badge-primary">보유: ${holding ? holding.quantity : 0}주</span>
                    </div>
                    <div class="flex-row mt-3">
                      <button class="btn btn-primary btn-sm" data-action="trade-stock" data-mode="buy" data-stock-id="${st.id}" ${!mkt.open ? 'disabled' : ''}>매수</button>
                      <button class="btn btn-outline btn-sm" data-action="trade-stock" data-mode="sell" data-stock-id="${st.id}" ${!holding || !mkt.open ? 'disabled' : ''}>매도</button>
                    </div>
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>

        <div class="grid grid-2">
          <div class="card">
            <div class="card-header"><div class="card-title">내 투자 포트폴리오</div></div>
            ${
              myHoldings.length === 0
                ? '<p class="text-muted">보유 중인 종목이 없습니다.</p>'
                : `<div class="table-wrap"><table>
                    <thead><tr><th>종목</th><th>수량</th><th>평균단가</th><th class="text-right">평가손익</th></tr></thead>
                    <tbody>
                      ${myHoldings
                        .map((h) => {
                          const st = state.stocks.find((x) => x.id === h.stockId);
                          const cur = st ? st.price : 0;
                          const pnl = (cur - h.avgPrice) * h.quantity;
                          return `<tr>
                            <td><strong>${st ? st.name : ''}</strong></td>
                            <td>${h.quantity}주</td>
                            <td>${fmt(h.avgPrice)} ${c}</td>
                            <td class="text-right ${pnl >= 0 ? 'text-success' : 'text-danger'}">${pnl >= 0 ? '+' : ''}${fmt(pnl)} ${c}</td>
                          </tr>`;
                        })
                        .join('')}
                    </tbody>
                  </table></div>`
            }
          </div>

          <div class="card">
            <div class="card-header"><div class="card-title">나의 투자 일지</div></div>
            ${
              myLogs.length === 0
                ? '<p class="text-muted">작성된 투자 일지가 없습니다.</p>'
                : `<div class="grid" style="gap:8px;">
                    ${myLogs
                      .map(
                        (l) => `<div style="padding:10px;border:1px solid var(--border);border-radius:8px;font-size:13px;">
                          <div class="space-between">
                            <strong>${l.stockName} (${l.action} ${l.quantity}주 · ${fmt(l.price)}${c})</strong>
                            <span class="text-muted">${l.date}</span>
                          </div>
                          <div class="text-muted mt-2">"${l.memo}"</div>
                        </div>`
                      )
                      .join('')}
                  </div>`
            }
          </div>
        </div>
      `;
    }

    if (tab === 'shop') {
      const myCoupons = state.coupons.filter((cp) => cp.studentId === student.id);
      const avatarItems = state.shopItems.filter((i) => i.kind === 'avatar');
      const roomItems = state.shopItems.filter((i) => i.kind === 'room');
      const couponItems = state.shopItems.filter((i) => i.kind === 'coupon');
      const roomCatLabels = {
        wall: '벽지',
        floor: '바닥',
        rug: '러그',
        desk: '책상',
        bed: '침대',
        prop: '소품'
      };
      const today = new Date().toISOString().slice(0, 10);
      const todayPurchases = (state.itemPurchases || [])
        .filter((p) => p.studentId === student.id && p.date === today)
        .map((p) => p.itemId);
      const maxSlots = lvInfo.current.maxAvatarItems || 6;
      const slotFull = student.ownedItems.length >= maxSlots;
      const catLabels = {
        base: '게임 아바타',
        bg: '배경',
        hair: '헤어',
        outfit: '의상',
        accessory: '액세서리',
        pet: '펫'
      };
      const shopTiers = [
        { lv: 1, title: 'Lv.1 기본 게임 상점 (블록 탐험가)', desc: '처음 시작하는 누구나 구매할 수 있는 기본 상점' },
        { lv: 2, title: 'Lv.2 인기 상점 오픈! (슬라임 용사)', desc: '경험치 100 EXP 달성 시 오픈 · 보유 한도 10개' },
        { lv: 3, title: 'Lv.3 레어 상점 오픈! (스타 슈터)', desc: '경험치 250 EXP 달성 시 오픈 · 보유 한도 15개' },
        { lv: 4, title: 'Lv.4 에픽 상점 오픈! (사이버 기사)', desc: '경험치 450 EXP 달성 시 오픈 · 보유 한도 22개' },
        { lv: 5, title: 'Lv.5 전설 마스터 상점! (드래곤 마스터)', desc: '경험치 700 EXP 달성 시 오픈 · 보유 한도 무제한!' }
      ];

      return `
        <div class="grid grid-2 mb-4">
          <div class="card">
            <div class="card-header">
              <div class="card-title">내 게임 캐릭터 & 옷장</div>
              <span class="badge badge-primary">보유 ${student.ownedItems.length} / ${maxSlots === 999 ? '무제한' : maxSlots + '개'}</span>
            </div>
            <div class="avatar-stage mb-3">
              <div class="avatar-svg-box">${window.EduAvatar.renderAvatar(student.equipped)}</div>
              <div class="kpi-sub mt-2">Lv.${student.level} ${lvInfo.current.title} · ${lvInfo.next ? `Lv.${lvInfo.next.level} 달성 시 최대 ${lvInfo.next.maxAvatarItems === 999 ? '무제한' : lvInfo.next.maxAvatarItems + '개'}까지 구매 가능!` : '최고 레벨: 무제한 구매 가능!'}</div>
            </div>
            <div class="kpi-sub mb-3">보유 중인 아바타·아이템을 클릭하여 바로 착용할 수 있습니다.</div>
            <div class="flex-row">
              ${student.ownedItems
                .map((id) => {
                  const item = state.shopItems.find((x) => x.id === id);
                  if (!item) return '';
                  const isEquipped = student.equipped[item.category] === item.id;
                  return `<button class="btn btn-sm ${isEquipped ? 'btn-primary' : 'btn-outline'}" data-action="equip-item" data-cat="${item.category}" data-item-id="${item.id}">${item.name} ${isEquipped ? '✓' : ''}</button>`;
                })
                .join('')}
              ${student.equipped.accessory && student.equipped.accessory !== 'acc_none' ? `<button class="btn btn-sm btn-ghost" data-action="equip-item" data-cat="accessory" data-item-id="acc_none">액세서리 해제</button>` : ''}
              ${student.equipped.pet && student.equipped.pet !== 'pet_none' ? `<button class="btn btn-sm btn-ghost" data-action="equip-item" data-cat="pet" data-item-id="pet_none">펫 해제</button>` : ''}
            </div>
          </div>

          <div class="card">
            <div class="card-header"><div class="card-title">내 특권 쿠폰함</div></div>
            ${
              myCoupons.length === 0
                ? '<p class="text-muted">보유한 특권 쿠폰이 없습니다.</p>'
                : `<div class="grid" style="gap:10px;">
                    ${myCoupons
                      .map(
                        (cp) => `<div class="space-between" style="padding:12px;border:1px solid var(--border);border-radius:10px;">
                          <div>
                            <strong>${cp.name}</strong>
                            <div class="kpi-sub">구매일: ${cp.boughtAt}</div>
                          </div>
                          ${
                            cp.status === 'unused'
                              ? `<div class="flex-row">
                                  <button class="btn btn-success btn-sm" data-action="use-coupon" data-coupon-id="${cp.id}">사용 요청</button>
                                  ${cp.boughtAt === today ? `<button class="btn btn-outline btn-sm text-danger" data-action="cancel-coupon-purchase" data-coupon-id="${cp.id}">당일 취소</button>` : ''}
                                </div>`
                              : `<span class="badge ${cp.status === 'pending' ? 'badge-warning' : 'badge-gray'}">${cp.status === 'pending' ? '선생님 승인 대기' : '사용 완료'}</span>`
                          }
                        </div>`
                      )
                      .join('')}
                  </div>`
            }
          </div>
        </div>

        ${shopTiers
          .map((tier) => {
            const tierItems = avatarItems.filter((i) => i.requiredLevel === tier.lv);
            if (tierItems.length === 0) return '';
            const tierUnlocked = student.level >= tier.lv;
            return `
              <div class="card mb-4" style="${!tierUnlocked ? 'opacity:0.72;' : ''}">
                <div class="card-header">
                  <div>
                    <div class="card-title">${tierUnlocked ? '🔓' : '🔒'} ${tier.title}</div>
                    <div class="kpi-sub">${tier.desc}</div>
                  </div>
                  <span class="badge ${tierUnlocked ? 'badge-success' : 'badge-danger'}">${tierUnlocked ? '상점 오픈' : `Lv.${tier.lv} 필요`}</span>
                </div>
                <div class="grid grid-4">
                  ${tierItems
                    .map((item) => {
                      const owned = student.ownedItems.includes(item.id);
                      const locked = !tierUnlocked;
                      return `
                        <div class="card" style="box-shadow:none;background:var(--surface-alt);padding:14px;">
                          <div class="space-between">
                            <span class="badge badge-gray">${catLabels[item.category] || item.category}</span>
                            <span class="badge ${locked ? 'badge-danger' : 'badge-primary'}">Lv.${item.requiredLevel}+</span>
                          </div>
                          <div class="mt-2" style="font-weight:700;">${item.name}</div>
                          <div class="kpi-sub mt-2">${fmt(item.price)} ${c}</div>
                          <div class="mt-3 flex-row">
                            <button class="btn btn-outline btn-sm" data-action="preview-item" data-item-id="${item.id}">👁️ 미리보기</button>
                            ${
                              owned
                                ? todayPurchases.includes(item.id)
                                  ? `<button class="btn btn-outline btn-sm text-danger" data-action="cancel-item-purchase" data-item-id="${item.id}">당일 취소</button>`
                                  : '<span class="badge badge-success">보유 중</span>'
                                : `<button class="btn btn-primary btn-sm" style="flex:1;" data-action="buy-item" data-item-id="${item.id}" ${locked || slotFull ? 'disabled' : ''}>${locked ? '잠김' : slotFull ? '한도 초과' : '구매'}</button>`
                            }
                          </div>
                        </div>
                      `;
                    })
                    .join('')}
                </div>
              </div>
            `;
          })
          .join('')}

        <div class="card mb-4">
          <div class="card-header">
            <div class="card-title">🏡 싸이월드 미니룸 방꾸미기</div>
            <span class="badge badge-primary">벽지·바닥·가구·소품</span>
          </div>
          <div class="grid grid-2 mb-4">
            <div class="avatar-stage">
              <div style="width:100%;max-width:380px;">${window.EduAvatar.renderMiniroom(student.roomEquipped, student.equipped)}</div>
              <div class="kpi-sub mt-2">내 미니룸 미리보기</div>
            </div>
            <div>
              <div style="font-weight:700;margin-bottom:8px;">내 미니룸 가구 창고 (클릭해서 배치)</div>
              <div class="flex-row">
                ${student.ownedItems
                  .map((id) => {
                    const item = state.shopItems.find((x) => x.id === id && x.kind === 'room');
                    if (!item) return '';
                    const isEquipped = student.roomEquipped && student.roomEquipped[item.category] === item.id;
                    return `<button class="btn btn-sm ${isEquipped ? 'btn-primary' : 'btn-outline'}" data-action="equip-room-item" data-cat="${item.category}" data-item-id="${item.id}">${item.name} ${isEquipped ? '✓' : ''}</button>`;
                  })
                  .join('')}
              </div>
            </div>
          </div>
          <div class="grid grid-4">
            ${roomItems
              .map((item) => {
                const owned = student.ownedItems.includes(item.id);
                const locked = student.level < item.requiredLevel;
                return `
                  <div class="card" style="box-shadow:none;background:var(--surface-alt);padding:14px;">
                    <div class="space-between">
                      <span class="badge badge-gray">${roomCatLabels[item.category] || item.category}</span>
                      <span class="badge ${locked ? 'badge-danger' : 'badge-primary'}">Lv.${item.requiredLevel}+</span>
                    </div>
                    <div class="mt-2" style="font-weight:700;">${item.name}</div>
                    <div class="kpi-sub mt-2">${fmt(item.price)} ${c}</div>
                    <div class="mt-3 flex-row">
                      <button class="btn btn-outline btn-sm" data-action="preview-item" data-item-id="${item.id}">👁️ 미리보기</button>
                      ${
                        owned
                          ? todayPurchases.includes(item.id)
                            ? `<button class="btn btn-outline btn-sm text-danger" data-action="cancel-item-purchase" data-item-id="${item.id}">당일 취소</button>`
                            : '<span class="badge badge-success">보유 중</span>'
                          : `<button class="btn btn-primary btn-sm" style="flex:1;" data-action="buy-item" data-item-id="${item.id}" ${locked ? 'disabled' : ''}>${locked ? '잠김' : '구매'}</button>`
                      }
                    </div>
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>

        <div class="card">
          <div class="card-header"><div class="card-title">학급 특권 쿠폰 상점</div></div>
          <div class="grid grid-3">
            ${couponItems
              .map((item) => {
                const locked = student.level < item.requiredLevel;
                return `
                  <div class="card" style="box-shadow:none;background:var(--surface-alt);padding:16px;">
                    <div class="space-between">
                      <strong>🎫 ${item.name}</strong>
                      <span class="badge badge-primary">Lv.${item.requiredLevel}+</span>
                    </div>
                    <p class="text-muted mt-2" style="font-size:13px;">${item.description || ''}</p>
                    <div class="space-between mt-3">
                      <strong>${fmt(item.price)} ${c}</strong>
                      <button class="btn btn-primary btn-sm" data-action="buy-item" data-item-id="${item.id}" ${locked ? 'disabled' : ''}>구매하기</button>
                    </div>
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>
      `;
    }

    if (tab === 'morning') {
      const acts = state.morningActivities || window.EduDefaults.MORNING_ACTIVITIES;
      const today = new Date().toISOString().slice(0, 10);
      const dayNames = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
      const todayDayName = dayNames[new Date().getDay()];
      const myTodayReqs = (state.morningRequests || []).filter(
        (r) => r.studentId === student.id && r.date === today
      );
      const doneCount = myTodayReqs.filter((r) => r.status === 'approved').length;

      return `
        <div class="card mb-4">
          <div class="card-header">
            <div class="card-title">☀️ 요일별 아침활동 (${today} · ${todayDayName})</div>
            <span class="badge badge-primary">오늘 완료 ${doneCount} / ${acts.length}</span>
          </div>
          <p class="kpi-sub">월요일부터 금요일까지 요일별 아침활동을 마친 뒤 선생님께 인증을 요청하면 급여(${c})와 경험치(EXP)가 지급됩니다.</p>
        </div>

        <div class="grid grid-2">
          ${acts
            .map((act) => {
              const req = myTodayReqs.find((r) => r.activityId === act.id);
              const isApproved = req && req.status === 'approved';
              const isPending = req && req.status === 'pending';
              const isTodayAct = act.day === todayDayName;
              return `
                <div class="card" style="box-shadow:none;background:${isApproved ? 'var(--success-soft)' : 'var(--surface-alt)'};${isTodayAct ? 'border:2px solid var(--primary);' : ''}">
                  <div class="space-between">
                    <div class="flex-row">
                      <span class="badge ${isTodayAct ? 'badge-primary' : 'badge-gray'}">${act.day || '매일'}</span>
                      <strong>${act.name}</strong>
                    </div>
                    ${
                      isApproved
                        ? '<span class="badge badge-success">급여 지급 완료 ✓</span>'
                        : isPending
                        ? '<span class="badge badge-warning">선생님 인증 대기</span>'
                        : '<span class="badge badge-gray">진행 가능</span>'
                    }
                  </div>
                  <p class="text-muted mt-2" style="font-size:13px;">${act.description}</p>
                  <div class="space-between mt-3">
                    <span style="font-size:13px;font-weight:700;">급여: ${fmt(act.rewardCash)} ${c} · +${act.rewardExp} EXP</span>
                    <div class="flex-row">
                      ${
                        !req
                          ? `<button class="btn btn-primary btn-sm" data-action="request-morning" data-act-id="${act.id}">선생님께 인증 요청</button>`
                          : isPending
                          ? `<button class="btn btn-outline btn-sm text-danger" data-action="cancel-morning" data-req-id="${req.id}">인증 취소</button>`
                          : ''
                      }
                    </div>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      `;
    }

    if (tab === 'volunteer') {
      const list = state.volunteerActivities || window.EduDefaults.VOLUNTEER_ACTIVITIES;
      const today = new Date().toISOString().slice(0, 10);
      const myTodayReqs = (state.volunteerRequests || []).filter(
        (r) => r.studentId === student.id && r.date === today
      );
      const doneCount = myTodayReqs.filter((r) => r.status === 'approved').length;

      return `
        <div class="card mb-4">
          <div class="card-header">
            <div class="card-title">🤝 학급 봉사활동 (${today})</div>
            <span class="badge badge-primary">오늘 완료 ${doneCount}건</span>
          </div>
          <p class="kpi-sub">혼자 또는 친구들과 함께 봉사활동을 실천하고 선생님께 인증을 받으면 <strong>10,000${c}</strong>(기본)과 경험치(EXP)가 지급됩니다.</p>
        </div>

        <div class="grid grid-2">
          ${list
            .map((v) => {
              const req = myTodayReqs.find((r) => r.activityId === v.id);
              const isApproved = req && req.status === 'approved';
              const isPending = req && req.status === 'pending';
              return `
                <div class="card" style="box-shadow:none;background:${isApproved ? 'var(--success-soft)' : 'var(--surface-alt)'};">
                  <div class="space-between">
                    <div class="flex-row">
                      <span class="badge badge-gray">${v.mode || '혼자·함께'}</span>
                      <strong>${v.name}</strong>
                    </div>
                    ${
                      isApproved
                        ? '<span class="badge badge-success">인증 완료 ✓</span>'
                        : isPending
                        ? '<span class="badge badge-warning">선생님 인증 대기</span>'
                        : '<span class="badge badge-primary">참여 가능</span>'
                    }
                  </div>
                  <p class="text-muted mt-2" style="font-size:13px;">${v.description}</p>
                  <div class="space-between mt-3">
                    <span style="font-size:13px;font-weight:700;">보상: ${fmt(v.rewardCash)} ${c} · +${v.rewardExp} EXP</span>
                    <div class="flex-row">
                      ${
                        !req
                          ? `<button class="btn btn-primary btn-sm" data-action="request-volunteer" data-vol-id="${v.id}">완료 인증 요청</button>`
                          : isPending
                          ? `<button class="btn btn-outline btn-sm text-danger" data-action="cancel-volunteer" data-req-id="${req.id}">인증 취소</button>`
                          : ''
                      }
                    </div>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      `;
    }

    if (tab === 'exercise') {
      const stages = state.jumpRopeStages || window.EduDefaults.JUMP_ROPE_STAGES;
      const myStage = student.jumpRopeStage || 0;
      const pendingReqs = (state.jumpRopeRequests || []).filter(
        (r) => r.studentId === student.id && r.status === 'pending'
      );
      const pct = Math.round((myStage / stages.length) * 100);

      return `
        <div class="card mb-4">
          <div class="card-header">
            <div class="card-title">🏃 줄넘기 6단계 도전 현황</div>
            <span class="badge badge-primary">현재 ${myStage} / ${stages.length} 단계 완료</span>
          </div>
          <div class="progress-wrap mb-3">
            <div class="progress-fill" style="width:${pct}%"></div>
          </div>
          <p class="kpi-sub">1단계부터 6단계까지 순서대로 통과하면 용돈(${c})과 경험치(EXP) 보상을 받습니다!</p>
        </div>

        <div class="grid grid-2">
          ${stages
            .map((st) => {
              const passed = myStage >= st.stage;
              const isNext = myStage + 1 === st.stage;
              const pendingReq = pendingReqs.find((r) => r.stage === st.stage);
              const isPending = Boolean(pendingReq);
              return `
                <div class="card" style="box-shadow:none;background:${passed ? 'var(--success-soft)' : 'var(--surface-alt)'};">
                  <div class="space-between">
                    <strong>${st.name}</strong>
                    ${
                      passed
                        ? '<span class="badge badge-success">통과 완료 ✓</span>'
                        : isPending
                        ? '<span class="badge badge-warning">선생님 인증 대기</span>'
                        : isNext
                        ? '<span class="badge badge-primary">도전 가능</span>'
                        : '<span class="badge badge-gray">잠김</span>'
                    }
                  </div>
                  <div class="kpi-sub mt-2">목표: <strong>${st.target}</strong></div>
                  <div class="space-between mt-3">
                    <span style="font-size:13px;font-weight:700;">보상: ${fmt(st.rewardCash)} ${c} · +${st.rewardExp} EXP</span>
                    ${
                      isNext && !isPending
                        ? `<button class="btn btn-primary btn-sm" data-action="request-jumprope" data-stage="${st.stage}">인증 요청하기</button>`
                        : isPending
                        ? `<button class="btn btn-outline btn-sm text-danger" data-action="cancel-jumprope" data-req-id="${pendingReq.id}">인증 취소</button>`
                        : ''
                    }
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      `;
    }

    if (tab === 'reading') {
      const myLogs = (state.readingLogs || []).filter((r) => r.studentId === student.id);
      const approvedLogs = myLogs.filter((r) => r.status === 'approved');
      const totalEarned = approvedLogs.reduce((s, r) => s + (r.rewardCash || 0), 0);
      const rewardCash = state.classInfo.readingRewardCash || 5000;
      const rewardExp = state.classInfo.readingRewardExp || 25;

      return `
        <div class="grid grid-3 mb-4">
          <div class="card">
            <div class="kpi-label">인증 완료한 책</div>
            <div class="kpi-value">${approvedLogs.length}권</div>
          </div>
          <div class="card">
            <div class="kpi-label">독서통장 누적 보상</div>
            <div class="kpi-value">${fmt(totalEarned)} ${c}</div>
          </div>
          <div class="card">
            <div class="kpi-label">1권 인증 시 추가금</div>
            <div class="kpi-value">${fmt(rewardCash)} ${c}</div>
            <div class="kpi-sub">+${rewardExp} EXP 함께 지급</div>
          </div>
        </div>

        <div class="card mb-4">
          <div class="card-header"><div class="card-title">📚 독서록 작성 및 인증 요청</div></div>
          <form id="reading-log-form">
            <div class="grid grid-2">
              <div class="form-group">
                <label>책 제목</label>
                <input type="text" id="rl-title" placeholder="예: 열두 살에 부자가 된 키라" required />
              </div>
              <div class="form-group">
                <label>지은이</label>
                <input type="text" id="rl-author" placeholder="예: 보도 섀퍼" />
              </div>
            </div>
            <div class="form-group">
              <label>느낀 점 / 기억에 남는 내용</label>
              <textarea id="rl-summary" rows="3" placeholder="책을 읽고 배운 점이나 느낀 점을 자유롭게 적어보세요!" required></textarea>
            </div>
            <button type="submit" class="btn btn-primary">선생님께 독서 인증 요청하기</button>
          </form>
        </div>

        <div class="card">
          <div class="card-header"><div class="card-title">나의 독서통장 기록 (${myLogs.length}건)</div></div>
          ${
            myLogs.length === 0
              ? '<p class="text-muted">아직 작성한 독서록이 없습니다. 첫 독서록을 작성해 보세요!</p>'
              : `<div class="grid" style="gap:10px;">
                  ${myLogs
                    .map(
                      (r) => `
                      <div style="padding:12px;border:1px solid var(--border);border-radius:10px;background:${r.status === 'approved' ? 'var(--success-soft)' : 'var(--surface-alt)'};">
                        <div class="space-between">
                          <strong>📖 ${r.title} (${r.author})</strong>
                          <div class="flex-row">
                            <span class="text-muted" style="font-size:12px;">${r.date}</span>
                            ${
                              r.status === 'approved'
                                ? `<span class="badge badge-success">인증 완료 (+${fmt(r.rewardCash)}${c})</span>`
                                : `<span class="badge badge-warning">선생님 인증 대기</span>
                                   <button class="btn btn-outline btn-sm text-danger" data-action="cancel-reading" data-log-id="${r.id}">인증 취소</button>`
                            }
                          </div>
                        </div>
                        <p class="text-muted mt-2" style="font-size:13px;">"${r.summary}"</p>
                      </div>
                    `
                    )
                    .join('')}
                </div>`
          }
        </div>
      `;
    }

    if (tab === 'treasury') {
      return `
        <div class="grid grid-3 mb-4">
          <div class="card">
            <div class="kpi-label">현재 학급 국고 잔액</div>
            <div class="kpi-value">${fmt(state.classInfo.treasuryBalance)} ${c}</div>
          </div>
          <div class="card">
            <div class="kpi-label">근로소득세율</div>
            <div class="kpi-value">${state.classInfo.incomeTaxRate}%</div>
          </div>
          <div class="card">
            <div class="kpi-label">금융소득세율 (이자·투자)</div>
            <div class="kpi-value">${state.classInfo.financeTaxRate}%</div>
          </div>
        </div>

        <div class="card">
          <div class="card-header"><div class="card-title">우리 반 세금(국고) 입출금 투명 공개</div></div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>날짜</th><th>구분</th><th>내역</th><th class="text-right">금액</th></tr></thead>
              <tbody>
                ${state.treasuryLogs
                  .map(
                    (l) => `<tr>
                      <td>${l.date}</td>
                      <td><span class="badge ${l.type === '세입' ? 'badge-success' : 'badge-warning'}">${l.type}</span></td>
                      <td>${l.detail}</td>
                      <td class="text-right ${l.amount >= 0 ? 'text-success' : 'text-danger'}">${l.amount >= 0 ? '+' : ''}${fmt(l.amount)} ${c}</td>
                    </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    return '';
  }

  window.EduStudentUI = { renderStudentView };
})();
