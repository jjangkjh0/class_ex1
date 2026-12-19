(function () {
  const STUDENT_TABS = [
    { id: 'home', label: '🏠 내 방 (홈)' },
    { id: 'morning', label: '☀️ 아침활동' },
    { id: 'jobs', label: '💼 1인 1역' },
    { id: 'volunteer', label: '🤝 봉사활동' },
    { id: 'reading', label: '📚 독서통장' },
    { id: 'exercise', label: '🏃 운동 · 줄넘기' },
    { id: 'bank', label: '🏦 은행 · 예적금' },
    { id: 'invest', label: '📈 모의 투자소' },
    { id: 'shop', label: '🛍️ 상점 · 방꾸미기' },
    { id: 'treasury', label: '🏛️ 학급 국세청' }
  ];

  const TEACHER_TABS = [
    { id: 't_home', label: '📊 운영 대시보드' },
    { id: 't_morning', label: '☀️ 아침활동 인증' },
    { id: 't_students', label: '👩‍🎓 학생 · 배정' },
    { id: 't_jobs', label: '💼 1인 1역 관리' },
    { id: 't_volunteer', label: '🤝 봉사활동 인증' },
    { id: 't_reading', label: '📚 독서통장 인증' },
    { id: 't_exercise', label: '🏃 줄넘기 인증' },
    { id: 't_economy', label: '🪙 경제 · 투자 운영' },
    { id: 't_shop', label: '🎁 상점 · 쿠폰' }
  ];

  const LANDMARK_BGS = {
    paris: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1920&q=80',
    seoul: 'https://images.unsplash.com/photo-1538485399081-7191377e8241?auto=format&fit=crop&w=1920&q=80',
    rome: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=1920&q=80',
    ny: 'https://images.unsplash.com/photo-1485738422979-f5c462d49f74?auto=format&fit=crop&w=1920&q=80',
    machu: 'https://images.unsplash.com/photo-1526392060635-9d6019884377?auto=format&fit=crop&w=1920&q=80',
    london: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1920&q=80',
    sydney: 'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?auto=format&fit=crop&w=1920&q=80'
  };

  function getTodayLandmarkKey() {
    const keys = Object.keys(LANDMARK_BGS);
    const now = new Date();
    const dayIndex = Math.floor(new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() / 86400000);
    return keys[dayIndex % keys.length];
  }

  function applyLandmarkBg(key) {
    const resolved = key === 'auto' || !LANDMARK_BGS[key] ? getTodayLandmarkKey() : key;
    const url = LANDMARK_BGS[resolved];
    document.body.style.backgroundImage = `linear-gradient(rgba(15, 23, 42, 0.25), rgba(15, 23, 42, 0.25)), url('${url}')`;
    localStorage.setItem('educonomy_landmark_bg', key);
  }

  let activeTab = 'home';

  const loginScreen = document.getElementById('login-screen');
  const mainLayout = document.getElementById('main-layout');
  const studentSelect = document.getElementById('login-student-select');
  const studentLoginForm = document.getElementById('student-login-form');
  const teacherLoginForm = document.getElementById('teacher-login-form');
  const sidebarNav = document.getElementById('sidebar-nav');
  const mainContent = document.getElementById('main-content');
  const pageTitle = document.getElementById('page-title');
  const topbarStats = document.getElementById('topbar-stats');
  const sidebarClassName = document.getElementById('sidebar-class-name');
  const sidebarRoleBadge = document.getElementById('sidebar-role-badge');
  const sidebarUserInfo = document.getElementById('sidebar-user-info');
  const modalBackdrop = document.getElementById('modal-backdrop');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');

  function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  }

  function openModal(title, html) {
    modalTitle.textContent = title;
    modalBody.innerHTML = html;
    modalBackdrop.classList.remove('hidden');
  }

  function closeModal() {
    modalBackdrop.classList.add('hidden');
    modalBody.innerHTML = '';
  }

  function populateStudentSelect() {
    const state = window.EduStore.getState();
    studentSelect.innerHTML = state.students
      .map((s) => `<option value="${s.id}">${s.number}번 ${s.name} (Lv.${s.level})</option>`)
      .join('');
  }

  function renderApp() {
    const store = window.EduStore;
    const session = store.getSession();
    const state = store.getState();

    if (!session.role) {
      loginScreen.classList.remove('hidden');
      mainLayout.classList.add('hidden');
      populateStudentSelect();
      return;
    }

    loginScreen.classList.add('hidden');
    mainLayout.classList.remove('hidden');
    sidebarClassName.textContent = `${state.classInfo.schoolName || '금향초등학교'} ${state.classInfo.name}`;

    const tabs = session.role === 'teacher' ? TEACHER_TABS : STUDENT_TABS;
    if (!tabs.some((t) => t.id === activeTab)) {
      activeTab = tabs[0].id;
    }

    sidebarNav.innerHTML = tabs
      .map(
        (t) =>
          `<button class="nav-item ${t.id === activeTab ? 'active' : ''}" data-tab="${t.id}">${t.label}</button>`
      )
      .join('');

    const currentTabObj = tabs.find((t) => t.id === activeTab);
    pageTitle.textContent = currentTabObj ? currentTabObj.label : '';

    if (session.role === 'student') {
      const st = store.getCurrentStudent();
      sidebarRoleBadge.textContent = '학생 모드';
      sidebarUserInfo.innerHTML = `<strong>${st.number}번 ${st.name}</strong> · Lv.${st.level}`;
      topbarStats.innerHTML = `
        <span class="stat-pill">💵 현금 ${st.cash.toLocaleString()} ${state.classInfo.currency}</span>
        <span class="stat-pill">⭐ Lv.${st.level} (${st.exp} EXP)</span>
      `;
      mainContent.innerHTML = window.EduStudentUI.renderStudentView(activeTab);
    } else {
      sidebarRoleBadge.textContent = '교사 관리자';
      sidebarUserInfo.innerHTML = `<strong>선생님 (관리자)</strong>`;
      topbarStats.innerHTML = `
        <span class="stat-pill">🏛️ 국고 ${state.classInfo.treasuryBalance.toLocaleString()} ${state.classInfo.currency}</span>
        <span class="stat-pill">세율 ${state.classInfo.incomeTaxRate}%</span>
      `;
      mainContent.innerHTML = window.EduTeacherUI.renderTeacherView(activeTab);
    }
  }

  // 로그인 탭 전환
  document.querySelectorAll('[data-login-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-login-tab]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const mode = btn.getAttribute('data-login-tab');
      if (mode === 'student') {
        studentLoginForm.classList.remove('hidden');
        teacherLoginForm.classList.add('hidden');
      } else {
        studentLoginForm.classList.add('hidden');
        teacherLoginForm.classList.remove('hidden');
      }
    });
  });

  studentLoginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const res = window.EduStore.loginStudent(
      studentSelect.value,
      document.getElementById('login-student-pin').value.trim()
    );
    if (!res.ok) return showToast(res.message, 'error');
    activeTab = 'home';
    document.getElementById('login-student-pin').value = '';
    renderApp();
  });

  teacherLoginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const res = window.EduStore.loginTeacher(
      document.getElementById('login-teacher-pin').value.trim()
    );
    if (!res.ok) return showToast(res.message, 'error');
    activeTab = 't_home';
    document.getElementById('login-teacher-pin').value = '';
    renderApp();
  });

  document.getElementById('logout-btn').addEventListener('click', () => {
    window.EduStore.logout();
    renderApp();
  });

  document.getElementById('mobile-menu-btn').addEventListener('click', () => {
    document.querySelector('.sidebar').classList.toggle('open');
  });

  document.getElementById('modal-close-btn').addEventListener('click', closeModal);
  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeModal();
  });

  sidebarNav.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-tab]');
    if (!btn) return;
    activeTab = btn.getAttribute('data-tab');
    document.querySelector('.sidebar').classList.remove('open');
    renderApp();
  });

  // 메인 콘텐츠 클릭 이벤트 위임
  mainContent.addEventListener('click', (e) => {
    const store = window.EduStore;
    const navBtn = e.target.closest('[data-nav]');
    if (navBtn) {
      activeTab = navBtn.getAttribute('data-nav');
      renderApp();
      return;
    }

    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.getAttribute('data-action');
    const student = store.getCurrentStudent();

    if (action === 'apply-job') {
      const jobId = btn.getAttribute('data-job-id');
      const jobTitle = btn.getAttribute('data-job-title');
      openModal(
        `1인 1역 지원: ${jobTitle}`,
        `<form id="modal-job-apply-form">
          <div class="form-group">
            <label>지원 동기 및 다짐</label>
            <textarea id="job-apply-reason" rows="3" placeholder="이 역할을 잘 해낼 수 있는 이유를 적어주세요!" required></textarea>
          </div>
          <button type="submit" class="btn btn-primary btn-block">지원서 제출하기</button>
        </form>`
      );
      document.getElementById('modal-job-apply-form').addEventListener('submit', (ev) => {
        ev.preventDefault();
        const reason = document.getElementById('job-apply-reason').value.trim();
        const res = store.applyForJob(student.id, jobId, reason);
        closeModal();
        showToast(res.message, res.ok ? 'success' : 'error');
        renderApp();
      });
    } else if (action === 'open-savings') {
      const productId = btn.getAttribute('data-product-id');
      const amtInput = document.getElementById(`sav-amt-${productId}`);
      const amount = Number(amtInput ? amtInput.value : 0);
      const res = store.openSavingsAccount(student.id, productId, amount);
      showToast(res.message, res.ok ? 'success' : 'error');
      renderApp();
    } else if (action === 'settle-savings') {
      const accId = btn.getAttribute('data-acc-id');
      const isEarly = btn.getAttribute('data-early') === 'true';
      const res = store.settleSavingsAccount(accId, isEarly);
      showToast(res.message, res.ok ? 'success' : 'error');
      renderApp();
    } else if (action === 'trade-stock') {
      const stockId = btn.getAttribute('data-stock-id');
      const mode = btn.getAttribute('data-mode');
      const state = store.getState();
      const stock = state.stocks.find((s) => s.id === stockId);
      const label = mode === 'buy' ? '매수' : '매도';
      openModal(
        `${stock.name} ${label} (현재가: ${stock.price.toLocaleString()} ${state.classInfo.currency})`,
        `<form id="modal-trade-form">
          <div class="form-group">
            <label>${label} 수량 (주)</label>
            <input type="number" id="trade-qty" min="1" value="1" required />
          </div>
          <div class="form-group">
            <label>투자 일지 메모 (왜 ${label}하나요?)</label>
            <input type="text" id="trade-memo" placeholder="예: 이번 주 우리 반 독서량이 늘 것 같아서" required />
          </div>
          <button type="submit" class="btn btn-primary btn-block">${label} 실행하기</button>
        </form>`
      );
      document.getElementById('modal-trade-form').addEventListener('submit', (ev) => {
        ev.preventDefault();
        const qty = Number(document.getElementById('trade-qty').value);
        const memo = document.getElementById('trade-memo').value.trim();
        const res = mode === 'buy'
          ? store.buyStock(student.id, stockId, qty, memo)
          : store.sellStock(student.id, stockId, qty, memo);
        closeModal();
        showToast(res.message, res.ok ? 'success' : 'error');
        renderApp();
      });
    } else if (action === 'preview-item') {
      const itemId = btn.getAttribute('data-item-id');
      const state = store.getState();
      const item = state.shopItems.find((i) => i.id === itemId);
      if (!item || !student) return;
      const isRoom = item.kind === 'room';
      const previewSvg = isRoom
        ? window.EduAvatar.renderMiniroom({ ...(student.roomEquipped || {}), [item.category]: item.id }, student.equipped)
        : window.EduAvatar.renderAvatar({ ...student.equipped, [item.category]: item.id });
      const owned = student.ownedItems.includes(item.id);
      const locked = student.level < item.requiredLevel;
      openModal(
        `아이템 미리보기: ${item.name}`,
        `<div class="avatar-stage mb-3">
          <div style="${isRoom ? 'width:100%;max-width:360px;' : ''}" class="${isRoom ? '' : 'avatar-svg-box'}">${previewSvg}</div>
          <div class="mt-2" style="font-weight:700;">${item.name}</div>
          <div class="kpi-sub">가격: ${item.price.toLocaleString()} ${state.classInfo.currency} · 필요 레벨: Lv.${item.requiredLevel}+</div>
        </div>
        ${
          owned
            ? '<button type="button" id="preview-close-only" class="btn btn-outline btn-block">이미 보유 중인 아이템입니다 (닫기)</button>'
            : `<button type="button" id="preview-buy-btn" class="btn btn-primary btn-block" ${locked ? 'disabled' : ''}>${locked ? `Lv.${item.requiredLevel} 이상 구매 가능` : '이 아이템 구매하기'}</button>`
        }`
      );
      const closeOnly = document.getElementById('preview-close-only');
      if (closeOnly) closeOnly.addEventListener('click', closeModal);
      const buyBtn = document.getElementById('preview-buy-btn');
      if (buyBtn) {
        buyBtn.addEventListener('click', () => {
          const res = store.buyShopItem(student.id, item.id);
          closeModal();
          showToast(res.message, res.ok ? 'success' : 'error');
          renderApp();
        });
      }
    } else if (action === 'cancel-item-purchase') {
      const res = store.cancelShopPurchase(student.id, btn.getAttribute('data-item-id'));
      showToast(res.message, res.ok ? 'success' : 'error');
      renderApp();
    } else if (action === 'cancel-coupon-purchase') {
      const res = store.cancelCouponPurchase(student.id, btn.getAttribute('data-coupon-id'));
      showToast(res.message, res.ok ? 'success' : 'error');
      renderApp();
    } else if (action === 'buy-item') {
      const res = store.buyShopItem(student.id, btn.getAttribute('data-item-id'));
      showToast(res.message, res.ok ? 'success' : 'error');
      renderApp();
    } else if (action === 'equip-item') {
      store.equipItem(student.id, btn.getAttribute('data-cat'), btn.getAttribute('data-item-id'));
      renderApp();
    } else if (action === 'equip-room-item') {
      store.equipRoomItem(student.id, btn.getAttribute('data-cat'), btn.getAttribute('data-item-id'));
      renderApp();
    } else if (action === 'cancel-reading') {
      const res = store.cancelReadingLog(btn.getAttribute('data-log-id'));
      showToast(res.message, res.ok ? 'success' : 'error');
      renderApp();
    } else if (action === 'approve-reading') {
      const res = store.approveReadingLog(btn.getAttribute('data-log-id'));
      showToast(res.message, res.ok ? 'success' : 'error');
      renderApp();
    } else if (action === 'approve-all-reading') {
      const res = store.approveAllReadingLogs();
      showToast(res.message, res.ok ? 'success' : 'error');
      renderApp();
    } else if (action === 'use-coupon') {
      const res = store.requestCouponUse(btn.getAttribute('data-coupon-id'));
      showToast(res.message, res.ok ? 'success' : 'error');
      renderApp();
    } else if (action === 'request-morning') {
      const res = store.requestMorningActivity(student.id, btn.getAttribute('data-act-id'));
      showToast(res.message, res.ok ? 'success' : 'error');
      renderApp();
    } else if (action === 'cancel-morning') {
      const res = store.cancelMorningRequest(btn.getAttribute('data-req-id'));
      showToast(res.message, res.ok ? 'success' : 'error');
      renderApp();
    } else if (action === 'approve-morning') {
      const res = store.approveMorningActivity(btn.getAttribute('data-req-id'));
      showToast(res.message, res.ok ? 'success' : 'error');
      renderApp();
    } else if (action === 'approve-all-morning') {
      const res = store.approveAllMorningActivities();
      showToast(res.message, res.ok ? 'success' : 'error');
      renderApp();
    } else if (action === 'request-volunteer') {
      const res = store.requestVolunteerActivity(student.id, btn.getAttribute('data-vol-id'));
      showToast(res.message, res.ok ? 'success' : 'error');
      renderApp();
    } else if (action === 'cancel-volunteer') {
      const res = store.cancelVolunteerRequest(btn.getAttribute('data-req-id'));
      showToast(res.message, res.ok ? 'success' : 'error');
      renderApp();
    } else if (action === 'approve-volunteer') {
      const res = store.approveVolunteerActivity(btn.getAttribute('data-req-id'));
      showToast(res.message, res.ok ? 'success' : 'error');
      renderApp();
    } else if (action === 'approve-all-volunteer') {
      const res = store.approveAllVolunteerActivities();
      showToast(res.message, res.ok ? 'success' : 'error');
      renderApp();
    } else if (action === 'add-volunteer-modal') {
      const modes = ['혼자·함께', '혼자', '함께'];
      openModal(
        '새 봉사활동 추가',
        `<form id="modal-add-vol-form">
          <div class="form-group">
            <label>참여 형태</label>
            <select id="av-mode">${modes.map((m) => `<option value="${m}">${m}</option>`).join('')}</select>
          </div>
          <div class="form-group"><label>봉사활동명</label><input type="text" id="av-name" placeholder="예: 분리수거장 정리 돕기" required /></div>
          <div class="form-group"><label>설명</label><input type="text" id="av-desc" placeholder="봉사활동 내용을 입력하세요" required /></div>
          <div class="grid grid-2">
            <div class="form-group"><label>보상 금액 (원)</label><input type="number" id="av-cash" value="10000" min="0" required /></div>
            <div class="form-group"><label>경험치 (EXP)</label><input type="number" id="av-exp" value="20" min="0" required /></div>
          </div>
          <button type="submit" class="btn btn-primary btn-block">봉사활동 추가</button>
        </form>`
      );
      document.getElementById('modal-add-vol-form').addEventListener('submit', (ev) => {
        ev.preventDefault();
        const res = store.addVolunteerActivity(
          document.getElementById('av-name').value,
          document.getElementById('av-mode').value,
          document.getElementById('av-desc').value,
          document.getElementById('av-cash').value,
          document.getElementById('av-exp').value
        );
        closeModal();
        showToast(res.message, res.ok ? 'success' : 'error');
        renderApp();
      });
    } else if (action === 'edit-volunteer') {
      const volId = btn.getAttribute('data-vol-id');
      const list = store.getState().volunteerActivities || window.EduDefaults.VOLUNTEER_ACTIVITIES;
      const v = list.find((x) => x.id === volId);
      if (!v) return;
      const modes = ['혼자·함께', '혼자', '함께'];
      openModal(
        `봉사활동 수정: ${v.name}`,
        `<form id="modal-edit-vol-form">
          <div class="form-group">
            <label>참여 형태</label>
            <select id="ev-mode">${modes.map((m) => `<option value="${m}" ${v.mode === m ? 'selected' : ''}>${m}</option>`).join('')}</select>
          </div>
          <div class="form-group"><label>봉사활동명</label><input type="text" id="ev-name" value="${v.name}" required /></div>
          <div class="form-group"><label>설명</label><input type="text" id="ev-desc" value="${v.description}" required /></div>
          <div class="grid grid-2">
            <div class="form-group"><label>보상 금액 (원)</label><input type="number" id="ev-cash" value="${v.rewardCash}" min="0" required /></div>
            <div class="form-group"><label>경험치 (EXP)</label><input type="number" id="ev-exp" value="${v.rewardExp}" min="0" required /></div>
          </div>
          <button type="submit" class="btn btn-primary btn-block">수정 저장</button>
        </form>`
      );
      document.getElementById('modal-edit-vol-form').addEventListener('submit', (ev) => {
        ev.preventDefault();
        const res = store.updateVolunteerActivity(
          volId,
          document.getElementById('ev-name').value,
          document.getElementById('ev-mode').value,
          document.getElementById('ev-desc').value,
          document.getElementById('ev-cash').value,
          document.getElementById('ev-exp').value
        );
        closeModal();
        showToast(res.message, res.ok ? 'success' : 'error');
        renderApp();
      });
    } else if (action === 'delete-volunteer') {
      const res = store.deleteVolunteerActivity(btn.getAttribute('data-vol-id'));
      showToast(res.message);
      renderApp();
    } else if (action === 'request-jumprope') {
      const stage = Number(btn.getAttribute('data-stage'));
      const res = store.requestJumpRopePass(student.id, stage);
      showToast(res.message, res.ok ? 'success' : 'error');
      renderApp();
    } else if (action === 'cancel-jumprope') {
      const res = store.cancelJumpRopeRequest(btn.getAttribute('data-req-id'));
      showToast(res.message, res.ok ? 'success' : 'error');
      renderApp();
    } else if (action === 'approve-jumprope') {
      const res = store.approveJumpRopePass(btn.getAttribute('data-req-id'));
      showToast(res.message, res.ok ? 'success' : 'error');
      renderApp();
    } else if (action === 'run-payroll') {
      const res = store.runBatchPayroll();
      showToast(res.message, res.ok ? 'success' : 'error');
      renderApp();
    } else if (action === 'approve-job') {
      const res = store.approveJobApplication(btn.getAttribute('data-app-id'));
      showToast(res.message, res.ok ? 'success' : 'error');
      renderApp();
    } else if (action === 'approve-coupon') {
      const res = store.approveCouponUse(btn.getAttribute('data-coupon-id'));
      showToast(res.message, res.ok ? 'success' : 'error');
      renderApp();
    } else if (action === 'reward-student') {
      const stId = btn.getAttribute('data-student-id');
      const stName = btn.getAttribute('data-student-name');
      openModal(
        `${stName} 보너스 / 과태료 처리`,
        `<form id="modal-reward-form">
          <div class="form-group">
            <label>금액 (보너스는 양수, 과태료는 음수 입력)</label>
            <input type="number" id="reward-amount" placeholder="예: 300 또는 -200" required />
          </div>
          <div class="form-group">
            <label>사유</label>
            <input type="text" id="reward-reason" placeholder="예: 성실한 청소 도우미 / 교실 규칙 위반" required />
          </div>
          <button type="submit" class="btn btn-primary btn-block">적용하기</button>
        </form>`
      );
      document.getElementById('modal-reward-form').addEventListener('submit', (ev) => {
        ev.preventDefault();
        const amt = Number(document.getElementById('reward-amount').value);
        const reason = document.getElementById('reward-reason').value.trim();
        const res = store.giveRewardOrPenalty(stId, amt, reason);
        closeModal();
        showToast(res.message, res.ok ? 'success' : 'error');
        renderApp();
      });
    } else if (action === 'update-stock') {
      const stId = btn.getAttribute('data-stock-id');
      const val = document.getElementById(`stock-price-${stId}`).value;
      const res = store.updateStockPrice(stId, val);
      showToast(res.message, res.ok ? 'success' : 'error');
      renderApp();
    } else if (action === 'toggle-market-open') {
      const res = store.toggleMarketAlwaysOpen();
      showToast(res.message);
      renderApp();
    } else if (action === 'randomize-market') {
      const res = store.randomizeMarket();
      showToast(res.message, res.ok ? 'success' : 'error');
      renderApp();
    } else if (action === 'change-my-pin') {
      openModal(
        '내 로그인 PIN 번호 변경',
        `<form id="modal-change-pin-form">
          <div class="form-group">
            <label>현재 PIN (4자리)</label>
            <input type="password" id="cp-current" maxlength="4" placeholder="현재 PIN 입력" required />
          </div>
          <div class="form-group">
            <label>새 PIN (숫자 4자리)</label>
            <input type="password" id="cp-new" maxlength="4" inputmode="numeric" placeholder="예: 5678" required />
          </div>
          <div class="form-group">
            <label>새 PIN 확인</label>
            <input type="password" id="cp-confirm" maxlength="4" inputmode="numeric" placeholder="새 PIN 다시 입력" required />
          </div>
          <button type="submit" class="btn btn-primary btn-block">PIN 변경하기</button>
        </form>`
      );
      document.getElementById('modal-change-pin-form').addEventListener('submit', (ev) => {
        ev.preventDefault();
        const cur = document.getElementById('cp-current').value.trim();
        const next = document.getElementById('cp-new').value.trim();
        const conf = document.getElementById('cp-confirm').value.trim();
        if (next !== conf) {
          return showToast('새 PIN 번호가 서로 일치하지 않습니다.', 'error');
        }
        const res = store.changeStudentPin(student.id, cur, next);
        if (!res.ok) return showToast(res.message, 'error');
        closeModal();
        showToast(res.message, 'success');
      });
    } else if (action === 'reset-student-pin') {
      const res = store.resetStudentPin(btn.getAttribute('data-student-id'));
      showToast(res.message, res.ok ? 'success' : 'error');
      renderApp();
    } else if (action === 'download-student-csv') {
      const bom = '\uFEFF';
      const csv = bom + '번호,이름,PIN\n1,김민준,1234\n2,이서연,1234\n3,박도윤,1234\n';
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = '한셀_학생등록_양식.csv';
      a.click();
      URL.revokeObjectURL(url);
      showToast('한셀용 샘플 CSV 양식을 다운로드했습니다.');
    } else if (action === 'edit-student') {
      const stId = btn.getAttribute('data-student-id');
      const st = store.getState().students.find((s) => s.id === stId);
      if (!st) return;
      openModal(
        `학생 정보 수정: ${st.name}`,
        `<form id="modal-edit-student-form">
          <div class="grid grid-2">
            <div class="form-group"><label>번호</label><input type="number" id="es-num" value="${st.number}" min="1" required /></div>
            <div class="form-group"><label>PIN</label><input type="text" id="es-pin" value="${st.pin}" maxlength="4" required /></div>
          </div>
          <div class="form-group"><label>이름</label><input type="text" id="es-name" value="${st.name}" required /></div>
          <div class="flex-row">
            <button type="submit" class="btn btn-primary" style="flex:1;">저장하기</button>
            <button type="button" id="es-delete-btn" class="btn btn-danger">삭제</button>
          </div>
        </form>`
      );
      document.getElementById('modal-edit-student-form').addEventListener('submit', (ev) => {
        ev.preventDefault();
        const res = store.updateStudent(
          stId,
          document.getElementById('es-num').value,
          document.getElementById('es-name').value,
          document.getElementById('es-pin').value
        );
        closeModal();
        showToast(res.message, res.ok ? 'success' : 'error');
        renderApp();
      });
      document.getElementById('es-delete-btn').addEventListener('click', () => {
        const res = store.deleteStudent(stId);
        closeModal();
        showToast(res.message);
        renderApp();
      });
    } else if (action === 'edit-job') {
      const jobId = btn.getAttribute('data-job-id');
      const job = store.getState().jobs.find((j) => j.id === jobId);
      if (!job) return;
      openModal(
        `1인 1역 수정: ${job.title}`,
        `<form id="modal-edit-job-form">
          <div class="form-group"><label>직업명</label><input type="text" id="ej-title" value="${job.title}" required /></div>
          <div class="form-group"><label>업무 설명</label><input type="text" id="ej-desc" value="${job.description}" required /></div>
          <div class="grid grid-3">
            <div class="form-group"><label>주간 급여</label><input type="number" id="ej-salary" value="${job.salary}" min="0" required /></div>
            <div class="form-group"><label>모집 인원</label><input type="number" id="ej-cap" value="${job.capacity}" min="1" required /></div>
            <div class="form-group"><label>최소 레벨</label><input type="number" id="ej-lv" value="${job.minLevel}" min="1" max="5" required /></div>
          </div>
          <button type="submit" class="btn btn-primary btn-block">수정 저장</button>
        </form>`
      );
      document.getElementById('modal-edit-job-form').addEventListener('submit', (ev) => {
        ev.preventDefault();
        const res = store.updateJob(
          jobId,
          document.getElementById('ej-title').value,
          document.getElementById('ej-desc').value,
          document.getElementById('ej-salary').value,
          document.getElementById('ej-cap').value,
          document.getElementById('ej-lv').value
        );
        closeModal();
        showToast(res.message, res.ok ? 'success' : 'error');
        renderApp();
      });
    } else if (action === 'delete-job') {
      const res = store.deleteJob(btn.getAttribute('data-job-id'));
      showToast(res.message);
      renderApp();
    } else if (action === 'edit-morning') {
      const actId = btn.getAttribute('data-act-id');
      const acts = store.getState().morningActivities || window.EduDefaults.MORNING_ACTIVITIES;
      const act = acts.find((a) => a.id === actId);
      if (!act) return;
      const days = ['월요일', '화요일', '수요일', '목요일', '금요일'];
      openModal(
        `아침활동 수정: ${act.name}`,
        `<form id="modal-edit-morning-form">
          <div class="form-group">
            <label>요일</label>
            <select id="em-day">${days.map((d) => `<option value="${d}" ${act.day === d ? 'selected' : ''}>${d}</option>`).join('')}</select>
          </div>
          <div class="form-group"><label>활동명</label><input type="text" id="em-name" value="${act.name}" required /></div>
          <div class="form-group"><label>설명</label><input type="text" id="em-desc" value="${act.description}" required /></div>
          <div class="grid grid-2">
            <div class="form-group"><label>급여 (원)</label><input type="number" id="em-cash" value="${act.rewardCash}" min="0" required /></div>
            <div class="form-group"><label>경험치 (EXP)</label><input type="number" id="em-exp" value="${act.rewardExp}" min="0" required /></div>
          </div>
          <button type="submit" class="btn btn-primary btn-block">수정 저장</button>
        </form>`
      );
      document.getElementById('modal-edit-morning-form').addEventListener('submit', (ev) => {
        ev.preventDefault();
        const res = store.updateMorningActivity(
          actId,
          document.getElementById('em-day').value,
          document.getElementById('em-name').value,
          document.getElementById('em-desc').value,
          document.getElementById('em-cash').value,
          document.getElementById('em-exp').value
        );
        closeModal();
        showToast(res.message, res.ok ? 'success' : 'error');
        renderApp();
      });
    } else if (action === 'add-morning-modal') {
      const days = ['월요일', '화요일', '수요일', '목요일', '금요일'];
      openModal(
        '새 아침활동 추가',
        `<form id="modal-add-morning-form">
          <div class="form-group">
            <label>요일</label>
            <select id="am-day">${days.map((d) => `<option value="${d}">${d}</option>`).join('')}</select>
          </div>
          <div class="form-group"><label>활동명</label><input type="text" id="am-name" placeholder="예: 오늘의 뉴스 요약하기" required /></div>
          <div class="form-group"><label>설명</label><input type="text" id="am-desc" placeholder="자리에서 조용히 수행할 내용을 입력하세요" required /></div>
          <div class="grid grid-2">
            <div class="form-group"><label>급여 (원)</label><input type="number" id="am-cash" value="150" min="0" required /></div>
            <div class="form-group"><label>경험치 (EXP)</label><input type="number" id="am-exp" value="10" min="0" required /></div>
          </div>
          <button type="submit" class="btn btn-primary btn-block">활동 추가</button>
        </form>`
      );
      document.getElementById('modal-add-morning-form').addEventListener('submit', (ev) => {
        ev.preventDefault();
        const res = store.addMorningActivity(
          document.getElementById('am-day').value,
          document.getElementById('am-name').value,
          document.getElementById('am-desc').value,
          document.getElementById('am-cash').value,
          document.getElementById('am-exp').value
        );
        closeModal();
        showToast(res.message, res.ok ? 'success' : 'error');
        renderApp();
      });
    } else if (action === 'edit-jumprope-stage') {
      const stageNum = Number(btn.getAttribute('data-stage'));
      const stages = store.getState().jumpRopeStages || window.EduDefaults.JUMP_ROPE_STAGES;
      const st = stages.find((x) => x.stage === stageNum);
      if (!st) return;
      openModal(
        `줄넘기 ${stageNum}단계 수정`,
        `<form id="modal-edit-jr-form">
          <div class="form-group"><label>단계명</label><input type="text" id="ejr-name" value="${st.name}" required /></div>
          <div class="form-group"><label>통과 목표</label><input type="text" id="ejr-target" value="${st.target}" required /></div>
          <div class="grid grid-2">
            <div class="form-group"><label>보상 급여</label><input type="number" id="ejr-cash" value="${st.rewardCash}" min="0" required /></div>
            <div class="form-group"><label>보상 EXP</label><input type="number" id="ejr-exp" value="${st.rewardExp}" min="0" required /></div>
          </div>
          <button type="submit" class="btn btn-primary btn-block">수정 저장</button>
        </form>`
      );
      document.getElementById('modal-edit-jr-form').addEventListener('submit', (ev) => {
        ev.preventDefault();
        const res = store.updateJumpRopeStage(
          stageNum,
          document.getElementById('ejr-name').value,
          document.getElementById('ejr-target').value,
          document.getElementById('ejr-cash').value,
          document.getElementById('ejr-exp').value
        );
        closeModal();
        showToast(res.message, res.ok ? 'success' : 'error');
        renderApp();
      });
    } else if (action === 'edit-stock') {
      const stockId = btn.getAttribute('data-stock-id');
      const st = store.getState().stocks.find((x) => x.id === stockId);
      if (!st) return;
      openModal(
        `종목 정보 수정: ${st.name}`,
        `<form id="modal-edit-stock-form">
          <div class="form-group"><label>종목명</label><input type="text" id="est-name" value="${st.name}" required /></div>
          <div class="form-group"><label>연동 지표</label><input type="text" id="est-theme" value="${st.theme}" required /></div>
          <button type="submit" class="btn btn-primary btn-block">수정 저장</button>
        </form>`
      );
      document.getElementById('modal-edit-stock-form').addEventListener('submit', (ev) => {
        ev.preventDefault();
        const res = store.updateStockInfo(
          stockId,
          document.getElementById('est-name').value,
          document.getElementById('est-theme').value
        );
        closeModal();
        showToast(res.message, res.ok ? 'success' : 'error');
        renderApp();
      });
    } else if (action === 'add-stock-modal') {
      openModal(
        '새 모의 투자 종목 추가',
        `<form id="modal-add-stock-form">
          <div class="form-group"><label>종목명</label><input type="text" id="ast-name" placeholder="예: 체육왕 스포츠" required /></div>
          <div class="form-group"><label>연동 지표</label><input type="text" id="ast-theme" placeholder="예: 학급 줄넘기 평균 단계" required /></div>
          <div class="form-group"><label>초기 시세</label><input type="number" id="ast-price" value="500" min="50" step="10" required /></div>
          <button type="submit" class="btn btn-primary btn-block">종목 추가</button>
        </form>`
      );
      document.getElementById('modal-add-stock-form').addEventListener('submit', (ev) => {
        ev.preventDefault();
        const res = store.addStock(
          document.getElementById('ast-name').value,
          document.getElementById('ast-theme').value,
          document.getElementById('ast-price').value
        );
        closeModal();
        showToast(res.message, res.ok ? 'success' : 'error');
        renderApp();
      });
    } else if (action === 'edit-savings-product') {
      const pId = btn.getAttribute('data-product-id');
      const p = store.getState().savingsProducts.find((x) => x.id === pId);
      if (!p) return;
      openModal(
        `예·적금 상품 수정: ${p.name}`,
        `<form id="modal-edit-sav-form">
          <div class="form-group"><label>상품명</label><input type="text" id="esav-name" value="${p.name}" required /></div>
          <div class="form-group"><label>만기 기간 안내</label><input type="text" id="esav-dur" value="${p.durationLabel}" required /></div>
          <div class="grid grid-2">
            <div class="form-group"><label>기본 이율 (%)</label><input type="number" id="esav-rate" value="${p.baseRate}" min="1" max="50" required /></div>
            <div class="form-group"><label>최소 가입액</label><input type="number" id="esav-min" value="${p.minAmount}" min="100" required /></div>
          </div>
          <button type="submit" class="btn btn-primary btn-block">수정 저장</button>
        </form>`
      );
      document.getElementById('modal-edit-sav-form').addEventListener('submit', (ev) => {
        ev.preventDefault();
        const res = store.updateSavingsProduct(
          pId,
          document.getElementById('esav-name').value,
          document.getElementById('esav-dur').value,
          document.getElementById('esav-rate').value,
          document.getElementById('esav-min').value
        );
        closeModal();
        showToast(res.message, res.ok ? 'success' : 'error');
        renderApp();
      });
    } else if (action === 'edit-shop-item') {
      const itemId = btn.getAttribute('data-item-id');
      const item = store.getState().shopItems.find((i) => i.id === itemId);
      if (!item) return;
      openModal(
        `상점 상품 수정: ${item.name}`,
        `<form id="modal-edit-shop-form">
          <div class="form-group"><label>상품명</label><input type="text" id="esi-name" value="${item.name}" required /></div>
          <div class="grid grid-2">
            <div class="form-group"><label>가격</label><input type="number" id="esi-price" value="${item.price}" min="0" required /></div>
            <div class="form-group"><label>최소 레벨</label><input type="number" id="esi-lv" value="${item.requiredLevel}" min="1" max="5" required /></div>
          </div>
          ${item.kind === 'coupon' ? `<div class="form-group"><label>설명</label><input type="text" id="esi-desc" value="${item.description || ''}" /></div>` : ''}
          <button type="submit" class="btn btn-primary btn-block">수정 저장</button>
        </form>`
      );
      document.getElementById('modal-edit-shop-form').addEventListener('submit', (ev) => {
        ev.preventDefault();
        const descEl = document.getElementById('esi-desc');
        const res = store.updateShopItem(
          itemId,
          document.getElementById('esi-name').value,
          document.getElementById('esi-price').value,
          document.getElementById('esi-lv').value,
          descEl ? descEl.value : undefined
        );
        closeModal();
        showToast(res.message, res.ok ? 'success' : 'error');
        renderApp();
      });
    } else if (action === 'delete-shop-item') {
      const res = store.deleteShopItem(btn.getAttribute('data-item-id'));
      showToast(res.message);
      renderApp();
    } else if (action === 'export-json') {
      const blob = new Blob([store.exportJson()], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `educonomy-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('백업 파일을 다운로드했습니다.');
    } else if (action === 'reset-demo') {
      const res = store.resetDemo();
      showToast(res.message);
      renderApp();
    }
  });

  // select 및 파일 input change 이벤트 위임
  mainContent.addEventListener('change', (e) => {
    const store = window.EduStore;
    if (e.target.matches('[data-action="assign-job-direct"]')) {
      const stId = e.target.getAttribute('data-student-id');
      const res = store.assignJobDirect(stId, e.target.value);
      showToast(res.message, res.ok ? 'success' : 'error');
      renderApp();
    } else if (e.target.matches('[data-action="set-jumprope-stage"]')) {
      const stId = e.target.getAttribute('data-student-id');
      const res = store.setStudentJumpRopeStage(stId, e.target.value);
      showToast(res.message, res.ok ? 'success' : 'error');
      renderApp();
    } else if (e.target.id === 'import-student-csv') {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const buf = new Uint8Array(reader.result);
        let text = new TextDecoder('utf-8').decode(buf);
        if (text.includes('\uFFFD')) {
          try {
            text = new TextDecoder('euc-kr').decode(buf);
          } catch (_) {
            // fallback 그대로 유지
          }
        }
        const replace = document.getElementById('bulk-replace-check')?.checked || false;
        const res = store.bulkImportStudents(text, replace);
        showToast(res.message, res.ok ? 'success' : 'error');
        renderApp();
      };
      reader.readAsArrayBuffer(file);
    } else if (e.target.id === 'import-json-input') {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const res = store.importJson(reader.result);
        showToast(res.message, res.ok ? 'success' : 'error');
        renderApp();
      };
      reader.readAsText(file);
    }
  });

  // 종목 실시간 검색 필터
  mainContent.addEventListener('input', (e) => {
    if (e.target.id === 'stock-search-input') {
      const q = e.target.value.trim().toLowerCase();
      document.querySelectorAll('.stock-card-item').forEach((card) => {
        const text = card.getAttribute('data-search') || '';
        card.classList.toggle('hidden', q !== '' && !text.includes(q));
      });
    }
  });

  // 교사 폼 submit 이벤트 위임
  mainContent.addEventListener('submit', (e) => {
    const store = window.EduStore;
    if (e.target.id === 'reading-log-form') {
      e.preventDefault();
      const student = store.getCurrentStudent();
      const res = store.submitReadingLog(
        student.id,
        document.getElementById('rl-title').value,
        document.getElementById('rl-author').value,
        document.getElementById('rl-summary').value
      );
      showToast(res.message, res.ok ? 'success' : 'error');
      renderApp();
    } else if (e.target.id === 'reading-reward-form') {
      e.preventDefault();
      const res = store.updateReadingReward(
        document.getElementById('rr-cash').value,
        document.getElementById('rr-exp').value
      );
      showToast(res.message, res.ok ? 'success' : 'error');
      renderApp();
    } else if (e.target.id === 'bulk-student-form') {
      e.preventDefault();
      const text = document.getElementById('bulk-student-text').value;
      const replace = document.getElementById('bulk-replace-check').checked;
      const res = store.bulkImportStudents(text, replace);
      showToast(res.message, res.ok ? 'success' : 'error');
      renderApp();
    } else if (e.target.id === 'add-student-form') {
      e.preventDefault();
      const res = store.addStudent(
        document.getElementById('new-st-num').value,
        document.getElementById('new-st-name').value,
        document.getElementById('new-st-pin').value
      );
      showToast(res.message, res.ok ? 'success' : 'error');
      renderApp();
    } else if (e.target.id === 'add-job-form') {
      e.preventDefault();
      const res = store.addJob(
        document.getElementById('new-job-title').value,
        document.getElementById('new-job-desc').value,
        document.getElementById('new-job-salary').value,
        document.getElementById('new-job-cap').value,
        document.getElementById('new-job-lv').value
      );
      showToast(res.message, res.ok ? 'success' : 'error');
      renderApp();
    } else if (e.target.id === 'class-settings-form') {
      e.preventDefault();
      const res = store.updateClassSettings(
        document.getElementById('set-class-name').value,
        document.getElementById('set-currency').value,
        document.getElementById('set-income-tax').value,
        document.getElementById('set-fin-tax').value
      );
      showToast(res.message, res.ok ? 'success' : 'error');
      renderApp();
    } else if (e.target.id === 'spend-treasury-form') {
      e.preventDefault();
      const res = store.spendTreasury(
        document.getElementById('spend-amount').value,
        document.getElementById('spend-detail').value
      );
      showToast(res.message, res.ok ? 'success' : 'error');
      renderApp();
    } else if (e.target.id === 'add-coupon-form') {
      e.preventDefault();
      const res = store.addShopCoupon(
        document.getElementById('new-cp-name').value,
        document.getElementById('new-cp-price').value,
        document.getElementById('new-cp-lv').value,
        document.getElementById('new-cp-desc').value
      );
      showToast(res.message, res.ok ? 'success' : 'error');
      renderApp();
    }
  });

  const landmarkSelect = document.getElementById('landmark-bg-select');
  const savedLandmark = localStorage.getItem('educonomy_landmark_bg') || 'auto';
  if (landmarkSelect) {
    landmarkSelect.value = savedLandmark;
    landmarkSelect.addEventListener('change', (e) => applyLandmarkBg(e.target.value));
  }
  applyLandmarkBg(savedLandmark);

  renderApp();
})();
