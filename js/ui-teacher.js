(function () {
  function fmt(n) {
    return Number(n).toLocaleString('ko-KR');
  }

  function renderTeacherView(tab) {
    const store = window.EduStore;
    const state = store.getState();
    const c = state.classInfo.currency;

    const totalCash = state.students.reduce((s, x) => s + x.cash, 0);
    const avgLv = state.students.length
      ? (state.students.reduce((s, x) => s + x.level, 0) / state.students.length).toFixed(1)
      : '1.0';
    const pendingApps = state.jobApplications.filter((a) => a.status === 'pending');
    const pendingCoupons = state.coupons.filter((cp) => cp.status === 'pending');

    if (tab === 't_home') {
      const studentsWithMetrics = state.students.map((s) => ({
        ...s,
        netWorth: store.getStudentNetWorth(s.id).total
      }));
      const maxExp = Math.max(100, ...studentsWithMetrics.map((s) => s.exp));
      const maxAsset = Math.max(100000, ...studentsWithMetrics.map((s) => s.netWorth));

      return `
        <div class="grid grid-4 mb-4">
          <div class="card">
            <div class="kpi-label">학생 보유 총 현금</div>
            <div class="kpi-value">${fmt(totalCash)} ${c}</div>
          </div>
          <div class="card">
            <div class="kpi-label">학급 국고 잔액</div>
            <div class="kpi-value">${fmt(state.classInfo.treasuryBalance)} ${c}</div>
          </div>
          <div class="card">
            <div class="kpi-label">등록 학생 수</div>
            <div class="kpi-value">${state.students.length}명</div>
          </div>
          <div class="card">
            <div class="kpi-label">학급 평균 레벨</div>
            <div class="kpi-value">Lv.${avgLv}</div>
          </div>
        </div>

        <div class="grid grid-2 mb-4">
          <div class="card">
            <div class="card-header">
              <div class="card-title">📊 학생별 경험치(EXP) · 레벨 성장</div>
              <span class="badge badge-primary">최고 ${Math.max(0, ...studentsWithMetrics.map((s) => s.exp))} EXP</span>
            </div>
            <div class="bar-chart-list">
              ${studentsWithMetrics
                .slice()
                .sort((a, b) => b.exp - a.exp)
                .map((s) => {
                  const pct = Math.max(4, Math.round((s.exp / maxExp) * 100));
                  return `
                    <div class="bar-row">
                      <span class="bar-label">${s.number}번 ${s.name}</span>
                      <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
                      <span class="bar-val">Lv.${s.level} (${s.exp})</span>
                    </div>
                  `;
                })
                .join('')}
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <div class="card-title">💰 학생별 총자산 · 줄넘기 성장</div>
              <span class="badge badge-gray">현금+예적금+투자</span>
            </div>
            <div class="bar-chart-list">
              ${studentsWithMetrics
                .slice()
                .sort((a, b) => b.netWorth - a.netWorth)
                .map((s) => {
                  const pct = Math.max(4, Math.round((s.netWorth / maxAsset) * 100));
                  const rope = s.jumpRopeStage || 0;
                  return `
                    <div class="bar-row" style="grid-template-columns:96px 1fr 120px;">
                      <span class="bar-label">${s.number}번 ${s.name}</span>
                      <div class="bar-track"><div class="bar-fill bar-fill-asset" style="width:${pct}%"></div></div>
                      <span class="bar-val">${fmt(s.netWorth)}${c} · 🏃${rope}/6</span>
                    </div>
                  `;
                })
                .join('')}
            </div>
          </div>
        </div>

        <div class="card mb-4">
          <div class="space-between">
            <div>
              <div class="card-title">주간 급여 일괄 지급 및 세금 원천징수</div>
              <div class="kpi-sub">1인 1역이 배정된 모든 학생에게 급여를 지급하고 근로소득세(${state.classInfo.incomeTaxRate}%)를 국고로 징수합니다.</div>
            </div>
            <button class="btn btn-primary" data-action="run-payroll">💰 급여 일괄 지급하기</button>
          </div>
        </div>

        <div class="grid grid-2 mb-4">
          <div class="card">
            <div class="card-header">
              <div class="card-title">1인 1역 지원 승인 대기 (${pendingApps.length})</div>
            </div>
            ${
              pendingApps.length === 0
                ? '<p class="text-muted">대기 중인 지원이 없습니다.</p>'
                : `<div class="grid" style="gap:10px;">
                    ${pendingApps
                      .map((app) => {
                        const st = state.students.find((s) => s.id === app.studentId);
                        const job = state.jobs.find((j) => j.id === app.jobId);
                        return `
                          <div class="space-between" style="padding:10px;border:1px solid var(--border);border-radius:8px;">
                            <div>
                              <strong>${st ? st.name : ''} → ${job ? job.title : ''}</strong>
                              <div class="kpi-sub">"${app.reason}"</div>
                            </div>
                            <button class="btn btn-success btn-sm" data-action="approve-job" data-app-id="${app.id}">승인</button>
                          </div>
                        `;
                      })
                      .join('')}
                  </div>`
            }
          </div>

          <div class="card">
            <div class="card-header">
              <div class="card-title">특권 쿠폰 사용 요청 (${pendingCoupons.length})</div>
            </div>
            ${
              pendingCoupons.length === 0
                ? '<p class="text-muted">승인 대기 중인 쿠폰이 없습니다.</p>'
                : `<div class="grid" style="gap:10px;">
                    ${pendingCoupons
                      .map((cp) => {
                        const st = state.students.find((s) => s.id === cp.studentId);
                        return `
                          <div class="space-between" style="padding:10px;border:1px solid var(--border);border-radius:8px;">
                            <div>
                              <strong>${st ? st.name : ''} · ${cp.name}</strong>
                              <div class="kpi-sub">구매일: ${cp.boughtAt}</div>
                            </div>
                            <button class="btn btn-success btn-sm" data-action="approve-coupon" data-coupon-id="${cp.id}">사용 승인</button>
                          </div>
                        `;
                      })
                      .join('')}
                  </div>`
            }
          </div>
        </div>

        <div class="card">
          <div class="card-header"><div class="card-title">데이터 백업 및 초기화</div></div>
          <div class="flex-row">
            <button class="btn btn-outline btn-sm" data-action="export-json">JSON 백업 다운로드</button>
            <label class="btn btn-outline btn-sm" style="cursor:pointer;">
              JSON 복원 불러오기
              <input type="file" id="import-json-input" accept=".json" class="hidden" />
            </label>
            <button class="btn btn-danger btn-sm" data-action="reset-demo">데모 데이터 초기화</button>
          </div>
        </div>
      `;
    }

    if (tab === 't_students') {
      return `
        <div class="grid grid-2 mb-4">
          <div class="card">
            <div class="card-header">
              <div class="card-title">📊 한셀(CSV) 일괄 등록</div>
              <button class="btn btn-outline btn-sm" data-action="download-student-csv">샘플 양식 다운로드</button>
            </div>
            <p class="kpi-sub mb-3">한셀에서 <strong>번호, 이름</strong>(선택: PIN) 열을 복사(Ctrl+C)해 아래에 붙여넣거나 CSV 파일을 불러오세요.</p>
            <form id="bulk-student-form">
              <textarea id="bulk-student-text" rows="4" placeholder="예시 (한셀에서 복사해 붙여넣기):&#10;1&#9;김민준&#9;1234&#10;2&#9;이서연&#9;1234&#10;3&#9;박도윤&#9;1234"></textarea>
              <div class="space-between mt-3">
                <label style="display:flex;align-items:center;gap:6px;font-size:13px;cursor:pointer;">
                  <input type="checkbox" id="bulk-replace-check" style="width:auto;" />
                  기존 학생 명단 덮어쓰기
                </label>
                <div class="flex-row">
                  <label class="btn btn-outline btn-sm" style="cursor:pointer;">
                    CSV 파일 불러오기
                    <input type="file" id="import-student-csv" accept=".csv,.txt" class="hidden" />
                  </label>
                  <button type="submit" class="btn btn-primary btn-sm">일괄 등록하기</button>
                </div>
              </div>
            </form>
          </div>

          <div class="card">
            <div class="card-header"><div class="card-title">개별 학생 등록</div></div>
            <form id="add-student-form">
              <div class="grid grid-2">
                <div class="form-group">
                  <label>번호</label>
                  <input type="number" id="new-st-num" placeholder="번호" min="1" required />
                </div>
                <div class="form-group">
                  <label>PIN (기본 1234)</label>
                  <input type="text" id="new-st-pin" placeholder="1234" maxlength="4" />
                </div>
              </div>
              <div class="form-group">
                <label>학생 이름</label>
                <input type="text" id="new-st-name" placeholder="학생 이름" required />
              </div>
              <button type="submit" class="btn btn-primary btn-block">학생 추가</button>
            </form>
          </div>
        </div>

        <div class="card">
          <div class="card-header"><div class="card-title">학급 학생 및 1인 1역 현황 (${state.students.length}명)</div></div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>번호</th>
                  <th>이름</th>
                  <th>레벨</th>
                  <th>현금 / 총자산</th>
                  <th>1인 1역 배정</th>
                  <th class="text-right">관리</th>
                </tr>
              </thead>
              <tbody>
                ${state.students
                  .map((s) => {
                    const nw = store.getStudentNetWorth(s.id);
                    return `
                      <tr>
                        <td>${s.number}</td>
                        <td><strong>${s.name}</strong></td>
                        <td><span class="badge badge-primary">Lv.${s.level} (${s.exp} EXP)</span></td>
                        <td>${fmt(s.cash)} / <strong>${fmt(nw.total)} ${c}</strong></td>
                        <td>
                          <select data-action="assign-job-direct" data-student-id="${s.id}" style="max-width:180px;padding:6px;">
                            <option value="">미배정</option>
                            ${state.jobs
                              .map((j) => `<option value="${j.id}" ${s.jobId === j.id ? 'selected' : ''}>${j.title}</option>`)
                              .join('')}
                          </select>
                        </td>
                        <td class="text-right">
                          <div class="flex-row" style="justify-content:flex-end;">
                            <button class="btn btn-outline btn-sm" data-action="reward-student" data-student-id="${s.id}" data-student-name="${s.name}">지급/차감</button>
                            <button class="btn btn-outline btn-sm" data-action="reset-student-pin" data-student-id="${s.id}">PIN 초기화</button>
                            <button class="btn btn-outline btn-sm" data-action="edit-student" data-student-id="${s.id}">수정</button>
                          </div>
                        </td>
                      </tr>
                    `;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    if (tab === 't_jobs') {
      return `
        <div class="card mb-4">
          <div class="card-header"><div class="card-title">새 1인 1역(직업) 등록</div></div>
          <form id="add-job-form" class="grid grid-2">
            <div class="form-group">
              <label>직업명</label>
              <input type="text" id="new-job-title" placeholder="예: 칠판 지킴이" required />
            </div>
            <div class="form-group">
              <label>주간 급여 (${c})</label>
              <input type="number" id="new-job-salary" placeholder="예: 1200" min="100" required />
            </div>
            <div class="form-group">
              <label>업무 설명</label>
              <input type="text" id="new-job-desc" placeholder="수행할 역할을 입력하세요" />
            </div>
            <div class="form-group">
              <label>모집 인원 / 최소 레벨</label>
              <div class="flex-row">
                <input type="number" id="new-job-cap" value="2" min="1" style="max-width:100px;" />
                <input type="number" id="new-job-lv" value="1" min="1" max="5" style="max-width:100px;" />
                <button type="submit" class="btn btn-primary">직업 추가</button>
              </div>
            </div>
          </form>
        </div>

        <div class="card">
          <div class="card-header"><div class="card-title">등록된 1인 1역 목록 (${state.jobs.length}개)</div></div>
          <div class="grid grid-2">
            ${state.jobs
              .map((j) => {
                const workers = state.students.filter((s) => s.jobId === j.id).map((s) => s.name);
                return `
                  <div class="card" style="box-shadow:none;background:var(--surface-alt);">
                    <div class="space-between">
                      <strong>${j.title}</strong>
                      <span class="badge badge-primary">Lv.${j.minLevel}+ · ${fmt(j.salary)} ${c}</span>
                    </div>
                    <p class="text-muted mt-2" style="font-size:13px;">${j.description}</p>
                    <div class="space-between mt-3">
                      <span class="kpi-sub">담당자 (${workers.length}/${j.capacity}): ${workers.length ? workers.join(', ') : '없음'}</span>
                      <div class="flex-row">
                        <button class="btn btn-outline btn-sm" data-action="edit-job" data-job-id="${j.id}">수정</button>
                        <button class="btn btn-outline btn-sm text-danger" data-action="delete-job" data-job-id="${j.id}">삭제</button>
                      </div>
                    </div>
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>
      `;
    }

    if (tab === 't_economy') {
      return `
        <div class="grid grid-2 mb-4">
          <div class="card">
            <div class="card-header"><div class="card-title">학급 화폐 및 세율 설정</div></div>
            <form id="class-settings-form">
              <div class="form-group">
                <label>학급명</label>
                <input type="text" id="set-class-name" value="${state.classInfo.name}" required />
              </div>
              <div class="form-group">
                <label>화폐 단위</label>
                <input type="text" id="set-currency" value="${state.classInfo.currency}" required />
              </div>
              <div class="grid grid-2">
                <div class="form-group">
                  <label>근로소득세율 (%)</label>
                  <input type="number" id="set-income-tax" value="${state.classInfo.incomeTaxRate}" min="0" max="50" required />
                </div>
                <div class="form-group">
                  <label>금융소득세율 (%)</label>
                  <input type="number" id="set-fin-tax" value="${state.classInfo.financeTaxRate}" min="0" max="50" required />
                </div>
              </div>
              <button type="submit" class="btn btn-primary">설정 저장</button>
            </form>
          </div>

          <div class="card">
            <div class="card-header">
              <div class="card-title">학급 국고 지출 기록</div>
              <span class="badge badge-primary">잔액 ${fmt(state.classInfo.treasuryBalance)} ${c}</span>
            </div>
            <form id="spend-treasury-form">
              <div class="form-group">
                <label>지출 금액 (${c})</label>
                <input type="number" id="spend-amount" placeholder="예: 3000" min="100" required />
              </div>
              <div class="form-group">
                <label>사용 목적 (학생들에게 공개됩니다)</label>
                <input type="text" id="spend-detail" placeholder="예: 학급 영화 감상 데이 간식비" required />
              </div>
              <button type="submit" class="btn btn-warning">국고 지출 등록</button>
            </form>
          </div>
        </div>

        <div class="card mb-4">
          <div class="card-header">
            <div>
              <div class="card-title">코스피(KOSPI) 모의 투자 시세 관리 (${state.stocks.length}종목)</div>
              <div class="kpi-sub">정규 개장: 매주 화요일·목요일 종일 · 현재 상태: <strong>${store.isMarketOpen().open ? '개장중' : '휴장중'}</strong></div>
            </div>
            <div class="flex-row">
              <button class="btn btn-outline btn-sm" data-action="toggle-market-open">${state.classInfo.marketAlwaysOpen ? '화·목 정규개장으로 전환' : '상시 개장 켜기 (수업/체험용)'}</button>
              <button class="btn btn-outline btn-sm" data-action="add-stock-modal">+ 새 종목 추가</button>
              <button class="btn btn-primary btn-sm" data-action="randomize-market">📈 전체 시세 변동 적용</button>
            </div>
          </div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>종목명</th><th>연동 지표</th><th>현재가</th><th>새 시세 입력</th><th class="text-right">정보 수정</th></tr></thead>
              <tbody>
                ${state.stocks
                  .map(
                    (st) => `<tr>
                      <td><strong>${st.name}</strong></td>
                      <td class="text-muted">${st.theme}</td>
                      <td><strong>${fmt(st.price)} ${c}</strong></td>
                      <td>
                        <div class="flex-row">
                          <input type="number" id="stock-price-${st.id}" value="${st.price}" step="10" style="max-width:120px;" />
                          <button class="btn btn-outline btn-sm" data-action="update-stock" data-stock-id="${st.id}">적용</button>
                        </div>
                      </td>
                      <td class="text-right">
                        <button class="btn btn-outline btn-sm" data-action="edit-stock" data-stock-id="${st.id}">수정</button>
                      </td>
                    </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <div class="card-header"><div class="card-title">예·적금 상품 관리</div></div>
          <div class="grid grid-2">
            ${state.savingsProducts
              .map(
                (p) => `
                <div class="card" style="box-shadow:none;background:var(--surface-alt);">
                  <div class="space-between">
                    <strong>${p.name}</strong>
                    <span class="badge badge-success">기본 이율 ${p.baseRate}%</span>
                  </div>
                  <div class="space-between mt-2">
                    <span class="kpi-sub">${p.durationLabel} · 최소 ${fmt(p.minAmount)} ${c}</span>
                    <button class="btn btn-outline btn-sm" data-action="edit-savings-product" data-product-id="${p.id}">수정</button>
                  </div>
                </div>
              `
              )
              .join('')}
          </div>
        </div>
      `;
    }

    if (tab === 't_morning') {
      const acts = state.morningActivities || window.EduDefaults.MORNING_ACTIVITIES;
      const pendingReqs = (state.morningRequests || []).filter((r) => r.status === 'pending');
      const today = new Date().toISOString().slice(0, 10);
      const todayApproved = (state.morningRequests || []).filter(
        (r) => r.status === 'approved' && r.date === today
      );

      return `
        <div class="card mb-4">
          <div class="card-header">
            <div class="card-title">☀️ 아침활동 인증 대기 (${pendingReqs.length})</div>
            ${
              pendingReqs.length > 0
                ? '<button class="btn btn-primary btn-sm" data-action="approve-all-morning">전체 일괄 급여 지급</button>'
                : ''
            }
          </div>
          ${
            pendingReqs.length === 0
              ? '<p class="text-muted">인증 대기 중인 아침활동 요청이 없습니다.</p>'
              : `<div class="grid" style="gap:10px;">
                  ${pendingReqs
                    .map((req) => {
                      const st = state.students.find((s) => s.id === req.studentId);
                      return `
                        <div class="space-between" style="padding:12px;border:1px solid var(--border);border-radius:10px;">
                          <div>
                            <strong>${st ? `${st.number}번 ${st.name}` : ''} · ${req.activityName}</strong>
                            <div class="kpi-sub">요청일: ${req.date}</div>
                          </div>
                          <div class="flex-row">
                            <button class="btn btn-success btn-sm" data-action="approve-morning" data-req-id="${req.id}">인증 및 급여 지급</button>
                            <button class="btn btn-outline btn-sm text-danger" data-action="cancel-morning" data-req-id="${req.id}">인증 취소</button>
                          </div>
                        </div>
                      `;
                    })
                    .join('')}
                </div>`
          }
        </div>

        <div class="grid grid-2">
          <div class="card">
            <div class="card-header">
              <div class="card-title">요일별 아침활동 (${acts.length}가지)</div>
              <button class="btn btn-outline btn-sm" data-action="add-morning-modal">+ 활동 추가</button>
            </div>
            <div class="grid" style="gap:10px;">
              ${acts
                .map(
                  (a) => `
                  <div style="padding:10px;border:1px solid var(--border);border-radius:8px;background:var(--surface-alt);">
                    <div class="space-between">
                      <div class="flex-row">
                        <span class="badge badge-primary">${a.day || '월요일'}</span>
                        <strong>${a.name}</strong>
                      </div>
                      <div class="flex-row">
                        <span class="badge badge-gray">${fmt(a.rewardCash)} ${c} · +${a.rewardExp} EXP</span>
                        <button class="btn btn-outline btn-sm" data-action="edit-morning" data-act-id="${a.id}">수정</button>
                      </div>
                    </div>
                    <div class="kpi-sub mt-2">${a.description}</div>
                  </div>
                `
                )
                .join('')}
            </div>
          </div>

          <div class="card">
            <div class="card-header"><div class="card-title">오늘(${today}) 급여 지급 완료 (${todayApproved.length}건)</div></div>
            ${
              todayApproved.length === 0
                ? '<p class="text-muted">오늘 승인된 아침활동이 아직 없습니다.</p>'
                : `<div class="table-wrap"><table>
                    <thead><tr><th>학생</th><th>아침활동</th><th>상태</th></tr></thead>
                    <tbody>
                      ${todayApproved
                        .map((r) => {
                          const st = state.students.find((s) => s.id === r.studentId);
                          return `<tr>
                            <td><strong>${st ? `${st.number}번 ${st.name}` : ''}</strong></td>
                            <td>${r.activityName}</td>
                            <td><span class="badge badge-success">지급 완료</span></td>
                          </tr>`;
                        })
                        .join('')}
                    </tbody>
                  </table></div>`
            }
          </div>
        </div>
      `;
    }

    if (tab === 't_volunteer') {
      const list = state.volunteerActivities || window.EduDefaults.VOLUNTEER_ACTIVITIES;
      const pendingReqs = (state.volunteerRequests || []).filter((r) => r.status === 'pending');
      const today = new Date().toISOString().slice(0, 10);
      const todayApproved = (state.volunteerRequests || []).filter(
        (r) => r.status === 'approved' && r.date === today
      );

      return `
        <div class="card mb-4">
          <div class="card-header">
            <div class="card-title">🤝 봉사활동 인증 대기 (${pendingReqs.length})</div>
            ${
              pendingReqs.length > 0
                ? '<button class="btn btn-primary btn-sm" data-action="approve-all-volunteer">전체 일괄 인증 (보상 지급)</button>'
                : ''
            }
          </div>
          ${
            pendingReqs.length === 0
              ? '<p class="text-muted">인증 대기 중인 봉사활동 요청이 없습니다.</p>'
              : `<div class="grid" style="gap:10px;">
                  ${pendingReqs
                    .map((req) => {
                      const st = state.students.find((s) => s.id === req.studentId);
                      return `
                        <div class="space-between" style="padding:12px;border:1px solid var(--border);border-radius:10px;">
                          <div>
                            <strong>${st ? `${st.number}번 ${st.name}` : ''} · ${req.activityName}</strong>
                            <div class="kpi-sub">요청일: ${req.date}</div>
                          </div>
                          <div class="flex-row">
                            <button class="btn btn-success btn-sm" data-action="approve-volunteer" data-req-id="${req.id}">인증 (지급)</button>
                            <button class="btn btn-outline btn-sm text-danger" data-action="cancel-volunteer" data-req-id="${req.id}">인증 취소</button>
                          </div>
                        </div>
                      `;
                    })
                    .join('')}
                </div>`
          }
        </div>

        <div class="grid grid-2">
          <div class="card">
            <div class="card-header">
              <div class="card-title">등록된 봉사활동 (${list.length}가지)</div>
              <button class="btn btn-outline btn-sm" data-action="add-volunteer-modal">+ 봉사활동 추가</button>
            </div>
            <div class="grid" style="gap:10px;">
              ${list
                .map(
                  (v) => `
                  <div style="padding:10px;border:1px solid var(--border);border-radius:8px;background:var(--surface-alt);">
                    <div class="space-between">
                      <div class="flex-row">
                        <span class="badge badge-gray">${v.mode || '혼자·함께'}</span>
                        <strong>${v.name}</strong>
                      </div>
                      <div class="flex-row">
                        <span class="badge badge-primary">${fmt(v.rewardCash)} ${c} · +${v.rewardExp} EXP</span>
                        <button class="btn btn-outline btn-sm" data-action="edit-volunteer" data-vol-id="${v.id}">수정</button>
                        <button class="btn btn-outline btn-sm text-danger" data-action="delete-volunteer" data-vol-id="${v.id}">삭제</button>
                      </div>
                    </div>
                    <div class="kpi-sub mt-2">${v.description}</div>
                  </div>
                `
                )
                .join('')}
            </div>
          </div>

          <div class="card">
            <div class="card-header"><div class="card-title">오늘(${today}) 봉사활동 인증 완료 (${todayApproved.length}건)</div></div>
            ${
              todayApproved.length === 0
                ? '<p class="text-muted">오늘 인증 완료된 봉사활동이 아직 없습니다.</p>'
                : `<div class="table-wrap"><table>
                    <thead><tr><th>학생</th><th>봉사활동</th><th>상태</th></tr></thead>
                    <tbody>
                      ${todayApproved
                        .map((r) => {
                          const st = state.students.find((s) => s.id === r.studentId);
                          return `<tr>
                            <td><strong>${st ? `${st.number}번 ${st.name}` : ''}</strong></td>
                            <td>${r.activityName}</td>
                            <td><span class="badge badge-success">지급 완료</span></td>
                          </tr>`;
                        })
                        .join('')}
                    </tbody>
                  </table></div>`
            }
          </div>
        </div>
      `;
    }

    if (tab === 't_reading') {
      const logs = state.readingLogs || [];
      const pendingLogs = logs.filter((r) => r.status === 'pending');
      const approvedLogs = logs.filter((r) => r.status === 'approved');
      const rewardCash = state.classInfo.readingRewardCash || 5000;
      const rewardExp = state.classInfo.readingRewardExp || 25;

      return `
        <div class="card mb-4">
          <div class="card-header"><div class="card-title">📚 독서통장 인증 추가금 설정</div></div>
          <form id="reading-reward-form" class="flex-row">
            <div class="form-group" style="margin-bottom:0;">
              <label>1권 인증 추가금 (${c})</label>
              <input type="number" id="rr-cash" value="${rewardCash}" min="0" step="500" style="max-width:150px;" required />
            </div>
            <div class="form-group" style="margin-bottom:0;">
              <label>경험치 (EXP)</label>
              <input type="number" id="rr-exp" value="${rewardExp}" min="0" style="max-width:120px;" required />
            </div>
            <button type="submit" class="btn btn-primary" style="margin-top:20px;">기준 저장</button>
          </form>
        </div>

        <div class="card mb-4">
          <div class="card-header">
            <div class="card-title">독서록 인증 대기 (${pendingLogs.length}건)</div>
            ${
              pendingLogs.length > 0
                ? '<button class="btn btn-primary btn-sm" data-action="approve-all-reading">전체 일괄 인증 (추가금 지급)</button>'
                : ''
            }
          </div>
          ${
            pendingLogs.length === 0
              ? '<p class="text-muted">인증 대기 중인 독서록이 없습니다.</p>'
              : `<div class="grid" style="gap:10px;">
                  ${pendingLogs
                    .map((r) => {
                      const st = state.students.find((s) => s.id === r.studentId);
                      return `
                        <div style="padding:12px;border:1px solid var(--border);border-radius:10px;">
                          <div class="space-between">
                            <div>
                              <strong>${st ? `${st.number}번 ${st.name}` : ''} · 📖 ${r.title} (${r.author})</strong>
                              <div class="kpi-sub">작성일: ${r.date}</div>
                            </div>
                            <div class="flex-row">
                              <button class="btn btn-success btn-sm" data-action="approve-reading" data-log-id="${r.id}">인증 (${fmt(rewardCash)}${c} 지급)</button>
                              <button class="btn btn-outline btn-sm text-danger" data-action="cancel-reading" data-log-id="${r.id}">인증 취소</button>
                            </div>
                          </div>
                          <p class="text-muted mt-2" style="font-size:13px;">"${r.summary}"</p>
                        </div>
                      `;
                    })
                    .join('')}
                </div>`
          }
        </div>

        <div class="card">
          <div class="card-header"><div class="card-title">최근 독서록 인증 완료 (${approvedLogs.length}건)</div></div>
          ${
            approvedLogs.length === 0
              ? '<p class="text-muted">인증 완료된 독서록이 없습니다.</p>'
              : `<div class="table-wrap"><table>
                  <thead><tr><th>작성일</th><th>학생</th><th>책 제목</th><th class="text-right">지급 추가금</th></tr></thead>
                  <tbody>
                    ${approvedLogs
                      .slice(0, 15)
                      .map((r) => {
                        const st = state.students.find((s) => s.id === r.studentId);
                        return `<tr>
                          <td>${r.date}</td>
                          <td><strong>${st ? `${st.number}번 ${st.name}` : ''}</strong></td>
                          <td>${r.title}</td>
                          <td class="text-right text-success">+${fmt(r.rewardCash || rewardCash)} ${c}</td>
                        </tr>`;
                      })
                      .join('')}
                  </tbody>
                </table></div>`
          }
        </div>
      `;
    }

    if (tab === 't_exercise') {
      const stages = state.jumpRopeStages || window.EduDefaults.JUMP_ROPE_STAGES;
      const pendingReqs = (state.jumpRopeRequests || []).filter((r) => r.status === 'pending');

      return `
        <div class="card mb-4">
          <div class="card-header">
            <div class="card-title">🏃 줄넘기 단계 인증 요청 대기 (${pendingReqs.length})</div>
          </div>
          ${
            pendingReqs.length === 0
              ? '<p class="text-muted">인증 대기 중인 줄넘기 요청이 없습니다.</p>'
              : `<div class="grid" style="gap:10px;">
                  ${pendingReqs
                    .map((req) => {
                      const st = state.students.find((s) => s.id === req.studentId);
                      return `
                        <div class="space-between" style="padding:12px;border:1px solid var(--border);border-radius:10px;">
                          <div>
                            <strong>${st ? `${st.number}번 ${st.name}` : ''} · ${req.stageName}</strong>
                            <div class="kpi-sub">요청일: ${req.date}</div>
                          </div>
                          <button class="btn btn-success btn-sm" data-action="approve-jumprope" data-req-id="${req.id}">통과 인증 (보상 지급)</button>
                        </div>
                      `;
                    })
                    .join('')}
                </div>`
          }
        </div>

        <div class="card mb-4">
          <div class="card-header"><div class="card-title">줄넘기 6단계 기준 및 보상 관리</div></div>
          <div class="grid grid-2">
            ${stages
              .map(
                (st) => `
                <div style="padding:12px;border:1px solid var(--border);border-radius:8px;background:var(--surface-alt);">
                  <div class="space-between">
                    <strong>${st.name}</strong>
                    <button class="btn btn-outline btn-sm" data-action="edit-jumprope-stage" data-stage="${st.stage}">수정</button>
                  </div>
                  <div class="kpi-sub mt-2">목표: ${st.target} · 보상: ${fmt(st.rewardCash)} ${c} (+${st.rewardExp} EXP)</div>
                </div>
              `
              )
              .join('')}
          </div>
        </div>

        <div class="card">
          <div class="card-header"><div class="card-title">학생별 줄넘기 단계 현황 (6단계)</div></div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>번호</th><th>이름</th><th>현재 통과 단계</th><th>단계 직접 변경</th></tr></thead>
              <tbody>
                ${state.students
                  .map((s) => {
                    const cur = s.jumpRopeStage || 0;
                    return `
                      <tr>
                        <td>${s.number}</td>
                        <td><strong>${s.name}</strong></td>
                        <td><span class="badge ${cur === 6 ? 'badge-success' : 'badge-primary'}">${cur} / 6 단계</span></td>
                        <td>
                          <select data-action="set-jumprope-stage" data-student-id="${s.id}" style="max-width:200px;padding:6px;">
                            <option value="0" ${cur === 0 ? 'selected' : ''}>0단계 (시작 전)</option>
                            ${stages
                              .map((st) => `<option value="${st.stage}" ${cur === st.stage ? 'selected' : ''}>${st.name}</option>`)
                              .join('')}
                          </select>
                        </td>
                      </tr>
                    `;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    if (tab === 't_shop') {
      return `
        <div class="card mb-4">
          <div class="card-header"><div class="card-title">새 학급 특권 쿠폰 추가</div></div>
          <form id="add-coupon-form" class="grid grid-2">
            <div class="form-group">
              <label>쿠폰 이름</label>
              <input type="text" id="new-cp-name" placeholder="예: 선생님과 보드게임권" required />
            </div>
            <div class="form-group">
              <label>가격 (${c}) / 최소 레벨</label>
              <div class="flex-row">
                <input type="number" id="new-cp-price" placeholder="1000" min="100" required />
                <input type="number" id="new-cp-lv" value="1" min="1" max="5" style="max-width:90px;" />
              </div>
            </div>
            <div class="form-group" style="grid-column:1/-1;">
              <label>설명</label>
              <div class="flex-row">
                <input type="text" id="new-cp-desc" placeholder="쿠폰 사용 혜택을 입력하세요" />
                <button type="submit" class="btn btn-primary">쿠폰 등록</button>
              </div>
            </div>
          </form>
        </div>

        <div class="card">
          <div class="card-header"><div class="card-title">등록된 상점 상품 (${state.shopItems.length}개)</div></div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>구분</th><th>상품명</th><th>최소 레벨</th><th class="text-right">가격</th><th class="text-right">관리</th></tr></thead>
              <tbody>
                ${state.shopItems
                  .map(
                    (i) => `<tr>
                      <td><span class="badge badge-gray">${i.kind === 'avatar' ? '캐릭터 파츠' : i.kind === 'room' ? '미니룸 가구' : '특권 쿠폰'}</span></td>
                      <td><strong>${i.name}</strong></td>
                      <td>Lv.${i.requiredLevel}</td>
                      <td class="text-right">${fmt(i.price)} ${c}</td>
                      <td class="text-right">
                        <div class="flex-row" style="justify-content:flex-end;">
                          <button class="btn btn-outline btn-sm" data-action="edit-shop-item" data-item-id="${i.id}">수정</button>
                          ${i.kind === 'coupon' ? `<button class="btn btn-outline btn-sm text-danger" data-action="delete-shop-item" data-item-id="${i.id}">삭제</button>` : ''}
                        </div>
                      </td>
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

  window.EduTeacherUI = { renderTeacherView };
})();
