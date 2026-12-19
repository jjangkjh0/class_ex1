(function () {
  const STORAGE_KEY = 'educonomy_class_v13';

  let state = null;
  let session = {
    role: null, // 'student' | 'teacher'
    studentId: null
  };
  state = loadState();

  function todayStr() {
    return new Date().toISOString().slice(0, 10);
  }

  function uid(prefix) {
    return prefix + '_' + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return JSON.parse(raw);
      }
    } catch (e) {
      console.warn('Failed to parse saved state:', e);
    }
    const fresh = window.EduDefaults.createDefaultState();
    saveState(fresh);
    return fresh;
  }

  function saveState(next = state) {
    state = next;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function getState() {
    return state;
  }

  function getSession() {
    return session;
  }

  function getLevelInfo(exp) {
    const table = window.EduDefaults.LEVEL_TABLE;
    let current = table[0];
    let next = null;
    for (let i = 0; i < table.length; i++) {
      if (exp >= table[i].minExp) {
        current = table[i];
        next = table[i + 1] || null;
      }
    }
    const progressPct = next
      ? Math.min(100, Math.round(((exp - current.minExp) / (next.minExp - current.minExp)) * 100))
      : 100;
    return { current, next, progressPct };
  }

  function awardExp(student, amount) {
    const prevLv = student.level;
    student.exp += amount;
    const info = getLevelInfo(student.exp);
    student.level = info.current.level;
    return student.level > prevLv ? student.level : null;
  }

  function addTx(studentId, type, amount, detail) {
    state.transactions.unshift({
      id: uid('tx'),
      studentId,
      type,
      amount,
      detail,
      date: todayStr()
    });
  }

  function addTreasuryLog(type, amount, detail) {
    state.classInfo.treasuryBalance += amount;
    state.treasuryLogs.unshift({
      id: uid('tl'),
      type,
      amount,
      detail,
      date: todayStr()
    });
  }

  function loginStudent(studentId, pin) {
    const student = state.students.find((s) => s.id === studentId);
    if (!student) return { ok: false, message: '학생을 찾을 수 없습니다.' };
    if (student.pin !== pin) return { ok: false, message: '비밀번호(PIN)가 일치하지 않습니다.' };
    session = { role: 'student', studentId: student.id };
    return { ok: true, student };
  }

  function loginTeacher(pin) {
    if (pin !== state.classInfo.teacherPin) {
      return { ok: false, message: '교사 PIN이 일치하지 않습니다.' };
    }
    session = { role: 'teacher', studentId: null };
    return { ok: true };
  }

  function logout() {
    session = { role: null, studentId: null };
  }

  function getCurrentStudent() {
    if (session.role !== 'student') return null;
    return state.students.find((s) => s.id === session.studentId) || null;
  }

  function getStudentNetWorth(studentId) {
    const student = state.students.find((s) => s.id === studentId);
    if (!student) return { cash: 0, savings: 0, stocks: 0, total: 0 };

    const savings = state.savingsAccounts
      .filter((a) => a.studentId === studentId && a.status === 'active')
      .reduce((sum, a) => sum + a.principal, 0);

    const stocks = state.holdings
      .filter((h) => h.studentId === studentId && h.quantity > 0)
      .reduce((sum, h) => {
        const st = state.stocks.find((x) => x.id === h.stockId);
        return sum + (st ? st.price * h.quantity : 0);
      }, 0);

    return {
      cash: student.cash,
      savings,
      stocks,
      total: student.cash + savings + stocks
    };
  }

  // 1인 1역 지원
  function applyForJob(studentId, jobId, reason) {
    const student = state.students.find((s) => s.id === studentId);
    const job = state.jobs.find((j) => j.id === jobId);
    if (!student || !job) return { ok: false, message: '잘못된 요청입니다.' };
    if (student.level < job.minLevel) {
      return { ok: false, message: `Lv.${job.minLevel} 이상만 지원할 수 있습니다.` };
    }
    const existing = state.jobApplications.find(
      (a) => a.studentId === studentId && a.jobId === jobId && a.status === 'pending'
    );
    if (existing) return { ok: false, message: '이미 지원 대기 중인 직업입니다.' };

    state.jobApplications.unshift({
      id: uid('app'),
      studentId,
      jobId,
      reason: reason || '성실히 수행하겠습니다!',
      status: 'pending',
      date: todayStr()
    });
    saveState();
    return { ok: true, message: `'${job.title}'에 지원했습니다.` };
  }

  // 교사: 지원 승인
  function approveJobApplication(appId) {
    const app = state.jobApplications.find((a) => a.id === appId);
    if (!app) return { ok: false, message: '지원 내역이 없습니다.' };
    const student = state.students.find((s) => s.id === app.studentId);
    const job = state.jobs.find((j) => j.id === app.jobId);
    if (!student || !job) return { ok: false, message: '정보를 찾을 수 없습니다.' };

    student.jobId = job.id;
    app.status = 'approved';
    saveState();
    return { ok: true, message: `${student.name} 학생을 '${job.title}'에 배정했습니다.` };
  }

  function assignJobDirect(studentId, jobId) {
    const student = state.students.find((s) => s.id === studentId);
    if (!student) return { ok: false, message: '학생을 찾을 수 없습니다.' };
    student.jobId = jobId || null;
    saveState();
    return { ok: true, message: '직업 배정이 변경되었습니다.' };
  }

  // 교사: 주간 급여 일괄 지급 + 세금 원천징수
  function runBatchPayroll() {
    const taxRate = state.classInfo.incomeTaxRate;
    let paidCount = 0;
    let totalTax = 0;

    state.students.forEach((student) => {
      if (!student.jobId) return;
      const job = state.jobs.find((j) => j.id === student.jobId);
      if (!job) return;

      const gross = job.salary;
      const tax = Math.round((gross * taxRate) / 100);
      const net = gross - tax;

      student.cash += net;
      addTx(student.id, '급여', gross, `${job.title} 급여 (세전)`);
      addTx(student.id, '세금', -tax, `근로소득세 ${taxRate}% 원천징수`);
      awardExp(student, 35);

      totalTax += tax;
      paidCount += 1;
    });

    if (paidCount === 0) {
      return { ok: false, message: '직업이 배정된 학생이 없습니다.' };
    }

    addTreasuryLog('세입', totalTax, `${paidCount}명 급여 근로소득세 징수`);
    saveState();
    return {
      ok: true,
      message: `${paidCount}명에게 급여를 지급하고 세금 ${totalTax}${state.classInfo.currency}를 국고에 징수했습니다.`
    };
  }

  // 교사: 개별 보너스 또는 감봉
  function giveRewardOrPenalty(studentId, amount, reason) {
    const student = state.students.find((s) => s.id === studentId);
    if (!student) return { ok: false, message: '학생을 찾을 수 없습니다.' };
    if (!amount || isNaN(amount)) return { ok: false, message: '금액을 입력하세요.' };

    student.cash = Math.max(0, student.cash + amount);
    const type = amount >= 0 ? '보너스' : '과태료';
    addTx(student.id, type, amount, reason || (amount >= 0 ? '성실 활동 보너스' : '학급 규칙 위반'));
    if (amount > 0) {
      awardExp(student, 15);
    } else {
      addTreasuryLog('세입', Math.abs(amount), `${student.name} ${reason || '과태료'}`);
    }
    saveState();
    return { ok: true, message: `${student.name} 학생에게 ${type} 처리 완료!` };
  }

  // 은행: 예적금 가입
  function openSavingsAccount(studentId, productId, amount) {
    const student = state.students.find((s) => s.id === studentId);
    const product = state.savingsProducts.find((p) => p.id === productId);
    if (!student || !product) return { ok: false, message: '상품을 찾을 수 없습니다.' };
    if (amount < product.minAmount) {
      return { ok: false, message: `최소 가입 금액은 ${product.minAmount}${state.classInfo.currency}입니다.` };
    }
    if (student.cash < amount) {
      return { ok: false, message: '보유 현금이 부족합니다.' };
    }

    const lvInfo = getLevelInfo(student.exp);
    const finalRate = product.baseRate + lvInfo.current.rateBonus;

    student.cash -= amount;
    state.savingsAccounts.unshift({
      id: uid('sa'),
      studentId,
      productId: product.id,
      productName: product.name,
      type: product.type,
      principal: amount,
      rate: finalRate,
      status: 'active',
      createdAt: todayStr()
    });
    addTx(studentId, '예적금', -amount, `${product.name} 가입 (연/만기 이율 ${finalRate}%)`);
    const leveledUp = awardExp(student, 20);
    saveState();

    let msg = `${product.name}에 가입했습니다! (적용 이율 ${finalRate}%)`;
    if (leveledUp) msg += ` 🎉 Lv.${leveledUp} 달성!`;
    return { ok: true, message: msg };
  }

  // 은행: 만기 정산 또는 중도 해지
  function settleSavingsAccount(accountId, isEarly) {
    const acc = state.savingsAccounts.find((a) => a.id === accountId && a.status === 'active');
    if (!acc) return { ok: false, message: '활성 계좌가 아닙니다.' };
    const student = state.students.find((s) => s.id === acc.studentId);
    if (!student) return { ok: false, message: '학생을 찾을 수 없습니다.' };

    const effectiveRate = isEarly ? Math.max(1, Math.floor(acc.rate / 3)) : acc.rate;
    const grossInterest = Math.round((acc.principal * effectiveRate) / 100);
    const finTax = Math.round((grossInterest * state.classInfo.financeTaxRate) / 100);
    const netInterest = grossInterest - finTax;
    const payout = acc.principal + netInterest;

    student.cash += payout;
    acc.status = isEarly ? 'canceled' : 'matured';

    addTx(
      student.id,
      '예적금',
      payout,
      `${acc.productName} ${isEarly ? '중도해지' : '만기정산'} (원금 ${acc.principal} + 세후이자 ${netInterest})`
    );
    if (finTax > 0) {
      addTreasuryLog('세입', finTax, `${student.name} 금융소득세 징수`);
    }
    if (!isEarly) {
      awardExp(student, 30);
    }
    saveState();
    return {
      ok: true,
      message: `${isEarly ? '중도 해지' : '만기 정산'} 완료! ${payout}${state.classInfo.currency}가 입금되었습니다.`
    };
  }

  function isMarketOpen() {
    const dayNames = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
    const day = new Date().getDay();
    const dayName = dayNames[day];
    if (state.classInfo.marketAlwaysOpen) {
      return { open: true, dayName, reason: '교사 상시 개장 모드 (종일 투자 가능)' };
    }
    const open = day === 2 || day === 4; // 화요일(2), 목요일(4)
    return {
      open,
      dayName,
      reason: open
        ? `오늘은 ${dayName}! 모의 투자소 종일 개장일입니다.`
        : `오늘은 ${dayName} 휴장일입니다. (매주 화요일·목요일 종일 개장)`
    };
  }

  function toggleMarketAlwaysOpen() {
    state.classInfo.marketAlwaysOpen = !state.classInfo.marketAlwaysOpen;
    saveState();
    return {
      ok: true,
      message: state.classInfo.marketAlwaysOpen
        ? '휴장일에도 투자 가능한 상시 개장 모드를 켰습니다.'
        : '정규 개장(매주 화요일·목요일 종일) 모드로 전환했습니다.'
    };
  }

  // 투자: 매수
  function buyStock(studentId, stockId, quantity, memo) {
    const mkt = isMarketOpen();
    if (!mkt.open) return { ok: false, message: mkt.reason };
    const student = state.students.find((s) => s.id === studentId);
    const stock = state.stocks.find((st) => st.id === stockId);
    if (!student || !stock) return { ok: false, message: '종목을 찾을 수 없습니다.' };
    if (quantity <= 0) return { ok: false, message: '1주 이상 입력하세요.' };

    const cost = stock.price * quantity;
    if (student.cash < cost) return { ok: false, message: '현금이 부족합니다.' };

    student.cash -= cost;
    let holding = state.holdings.find((h) => h.studentId === studentId && h.stockId === stockId);
    if (!holding) {
      holding = { studentId, stockId, quantity: 0, avgPrice: 0 };
      state.holdings.push(holding);
    }
    const prevCost = holding.quantity * holding.avgPrice;
    holding.quantity += quantity;
    holding.avgPrice = Math.round((prevCost + cost) / holding.quantity);

    addTx(studentId, '투자', -cost, `${stock.name} ${quantity}주 매수`);
    state.investmentLogs.unshift({
      id: uid('il'),
      studentId,
      stockName: stock.name,
      action: '매수',
      quantity,
      price: stock.price,
      memo: memo || '투자 연습',
      date: todayStr()
    });
    const leveledUp = awardExp(student, 15);
    saveState();
    let msg = `${stock.name} ${quantity}주 매수 완료!`;
    if (leveledUp) msg += ` 🎉 Lv.${leveledUp} 달성!`;
    return { ok: true, message: msg };
  }

  // 투자: 매도
  function sellStock(studentId, stockId, quantity, memo) {
    const mkt = isMarketOpen();
    if (!mkt.open) return { ok: false, message: mkt.reason };
    const student = state.students.find((s) => s.id === studentId);
    const stock = state.stocks.find((st) => st.id === stockId);
    const holding = state.holdings.find((h) => h.studentId === studentId && h.stockId === stockId);
    if (!student || !stock || !holding || holding.quantity < quantity || quantity <= 0) {
      return { ok: false, message: '보유 수량이 부족합니다.' };
    }

    const proceeds = stock.price * quantity;
    const profit = (stock.price - holding.avgPrice) * quantity;
    const finTax = profit > 0 ? Math.round((profit * state.classInfo.financeTaxRate) / 100) : 0;
    const netProceeds = proceeds - finTax;

    holding.quantity -= quantity;
    student.cash += netProceeds;

    addTx(studentId, '투자', netProceeds, `${stock.name} ${quantity}주 매도 (세금 ${finTax})`);
    if (finTax > 0) {
      addTreasuryLog('세입', finTax, `${student.name} 투자 수익 금융소득세`);
    }
    state.investmentLogs.unshift({
      id: uid('il'),
      studentId,
      stockName: stock.name,
      action: '매도',
      quantity,
      price: stock.price,
      memo: memo || '수익 실현/정리',
      date: todayStr()
    });
    awardExp(student, 15);
    saveState();
    return { ok: true, message: `${stock.name} ${quantity}주 매도 완료! (${netProceeds}${state.classInfo.currency} 입금)` };
  }

  // 상점: 아이템 또는 쿠폰 구매
  function buyShopItem(studentId, itemId) {
    const student = state.students.find((s) => s.id === studentId);
    const item = state.shopItems.find((i) => i.id === itemId);
    if (!student || !item) return { ok: false, message: '상품을 찾을 수 없습니다.' };
    if (student.level < item.requiredLevel) {
      return { ok: false, message: `Lv.${item.requiredLevel} 이상부터 구매할 수 있습니다.` };
    }
    if ((item.kind === 'avatar' || item.kind === 'room') && student.ownedItems.includes(item.id)) {
      return { ok: false, message: '이미 보유한 아이템입니다.' };
    }
    if (item.kind === 'avatar') {
      const lvInfo = getLevelInfo(student.exp);
      const maxSlots = lvInfo.current.maxAvatarItems || 6;
      if (student.ownedItems.length >= maxSlots) {
        return {
          ok: false,
          message: `현재 Lv.${student.level}에서는 아바타·꾸미기 아이템을 최대 ${maxSlots}개까지 구매/보유할 수 있습니다! 경험치를 모아 레벨업해 보세요.`
        };
      }
    }
    if (student.cash < item.price) {
      return { ok: false, message: '보유 현금이 부족합니다.' };
    }

    student.cash -= item.price;
    addTx(studentId, '상점', -item.price, `'${item.name}' 구매`);

    if (item.kind === 'avatar' || item.kind === 'room') {
      student.ownedItems.push(item.id);
      if (item.kind === 'room') {
        if (!student.roomEquipped) student.roomEquipped = {};
        student.roomEquipped[item.category] = item.id;
      } else {
        student.equipped[item.category] = item.id;
      }
      if (!state.itemPurchases) state.itemPurchases = [];
      state.itemPurchases.unshift({
        id: uid('ip'),
        studentId,
        itemId: item.id,
        itemName: item.name,
        price: item.price,
        date: todayStr()
      });
    } else {
      state.coupons.unshift({
        id: uid('cp'),
        studentId,
        itemId: item.id,
        name: item.name,
        price: item.price,
        status: 'unused',
        boughtAt: todayStr()
      });
    }
    awardExp(student, 10);
    saveState();
    return { ok: true, message: `'${item.name}' 구매 완료!` };
  }

  function equipItem(studentId, category, itemId) {
    const student = state.students.find((s) => s.id === studentId);
    if (!student) return;
    if (itemId.endsWith('_none') || student.ownedItems.includes(itemId)) {
      student.equipped[category] = itemId;
      saveState();
    }
  }

  function equipRoomItem(studentId, category, itemId) {
    const student = state.students.find((s) => s.id === studentId);
    if (!student) return;
    if (!student.roomEquipped) student.roomEquipped = {};
    if (itemId.endsWith('_none') || student.ownedItems.includes(itemId)) {
      student.roomEquipped[category] = itemId;
      saveState();
    }
  }

  function cancelShopPurchase(studentId, itemId) {
    const student = state.students.find((s) => s.id === studentId);
    if (!student) return { ok: false, message: '학생을 찾을 수 없습니다.' };
    const today = todayStr();
    const list = state.itemPurchases || [];
    const idx = list.findIndex((p) => p.studentId === studentId && p.itemId === itemId && p.date === today);
    if (idx === -1) {
      return { ok: false, message: '당일 구매한 내역만 취소할 수 있습니다.' };
    }
    const record = list[idx];
    const item = state.shopItems.find((i) => i.id === itemId);
    list.splice(idx, 1);
    student.ownedItems = student.ownedItems.filter((id) => id !== itemId);

    if (item && item.kind === 'room' && student.roomEquipped && student.roomEquipped[item.category] === itemId) {
      const roomDefaults = {
        wall: 'wall_pastel',
        floor: 'floor_wood',
        rug: 'rug_none',
        desk: 'desk_none',
        bed: 'bed_none',
        prop: 'prop_none'
      };
      student.roomEquipped[item.category] = roomDefaults[item.category] || '';
    } else if (item && student.equipped[item.category] === itemId) {
      const defaultsByCat = {
        base: 'base_block',
        bg: 'bg_sky',
        hair: 'hair_short',
        outfit: 'outfit_tshirt',
        accessory: 'acc_none',
        pet: 'pet_none'
      };
      student.equipped[item.category] = defaultsByCat[item.category] || '';
    }

    student.cash += record.price;
    addTx(studentId, '환불', record.price, `'${record.itemName}' 당일 구매 취소`);
    saveState();
    return { ok: true, message: `'${record.itemName}' 구매가 취소되어 ${record.price.toLocaleString()}${state.classInfo.currency} 환불되었습니다.` };
  }

  function cancelCouponPurchase(studentId, couponId) {
    const student = state.students.find((s) => s.id === studentId);
    if (!student) return { ok: false, message: '학생을 찾을 수 없습니다.' };
    const today = todayStr();
    const cpIdx = state.coupons.findIndex(
      (c) => c.id === couponId && c.studentId === studentId && c.boughtAt === today && c.status === 'unused'
    );
    if (cpIdx === -1) {
      return { ok: false, message: '당일 구매한 미사용 쿠폰만 취소할 수 있습니다.' };
    }
    const cp = state.coupons[cpIdx];
    const item = state.shopItems.find((i) => i.id === cp.itemId);
    const refund = cp.price !== undefined ? cp.price : (item ? item.price : 0);
    state.coupons.splice(cpIdx, 1);
    student.cash += refund;
    addTx(studentId, '환불', refund, `'${cp.name}' 쿠폰 당일 구매 취소`);
    saveState();
    return { ok: true, message: `'${cp.name}' 쿠폰 구매가 취소되어 ${refund.toLocaleString()}${state.classInfo.currency} 환불되었습니다.` };
  }

  function requestCouponUse(couponId) {
    const cp = state.coupons.find((c) => c.id === couponId);
    if (!cp || cp.status !== 'unused') return { ok: false, message: '사용할 수 없는 쿠폰입니다.' };
    cp.status = 'pending';
    saveState();
    return { ok: true, message: '선생님께 쿠폰 사용을 요청했습니다!' };
  }

  function approveCouponUse(couponId) {
    const cp = state.coupons.find((c) => c.id === couponId);
    if (!cp) return { ok: false, message: '쿠폰이 없습니다.' };
    cp.status = 'used';
    saveState();
    return { ok: true, message: '쿠폰 사용을 승인했습니다.' };
  }

  // 교사 관리 기능
  function updateClassSettings(name, currency, incomeTaxRate, financeTaxRate) {
    state.classInfo.name = name;
    state.classInfo.currency = currency;
    state.classInfo.incomeTaxRate = Number(incomeTaxRate);
    state.classInfo.financeTaxRate = Number(financeTaxRate);
    saveState();
    return { ok: true, message: '학급 경제 설정이 저장되었습니다.' };
  }

  function changeStudentPin(studentId, currentPin, newPin) {
    const st = state.students.find((s) => s.id === studentId);
    if (!st) return { ok: false, message: '학생을 찾을 수 없습니다.' };
    if (st.pin !== currentPin) return { ok: false, message: '현재 PIN 번호가 일치하지 않습니다.' };
    if (!/^\d{4}$/.test(newPin)) {
      return { ok: false, message: '새 PIN 번호는 숫자 4자리로 입력해 주세요.' };
    }
    st.pin = newPin;
    saveState();
    return { ok: true, message: 'PIN 번호가 변경되었습니다! 다음 로그인부터 새 PIN을 사용하세요.' };
  }

  function resetStudentPin(studentId) {
    const st = state.students.find((s) => s.id === studentId);
    if (!st) return { ok: false, message: '학생을 찾을 수 없습니다.' };
    st.pin = '1234';
    saveState();
    return { ok: true, message: `${st.name} 학생의 PIN 번호를 기본값(1234)으로 초기화했습니다.` };
  }

  function addStudent(number, name, pin) {
    const num = Number(number);
    if (!name || !num) return { ok: false, message: '번호와 이름을 입력하세요.' };
    if (state.students.some((s) => s.number === num)) {
      return { ok: false, message: '이미 존재하는 번호입니다.' };
    }
    state.students.push({
      id: uid('s'),
      number: num,
      name: name.trim(),
      pin: pin || '1234',
      cash: 1000000,
      exp: 0,
      level: 1,
      jumpRopeStage: 0,
      jobId: null,
      equipped: {
        base: 'base_block',
        bg: 'bg_sky',
        hair: 'hair_short',
        outfit: 'outfit_tshirt',
        accessory: 'acc_none',
        pet: 'pet_none'
      },
      ownedItems: ['base_block', 'bg_sky', 'hair_short', 'outfit_tshirt']
    });
    state.students.sort((a, b) => a.number - b.number);
    saveState();
    return { ok: true, message: `${name} 학생을 추가했습니다.` };
  }

  function addJob(title, description, salary, capacity, minLevel) {
    if (!title || !salary) return { ok: false, message: '직업명과 급여를 입력하세요.' };
    state.jobs.push({
      id: uid('j'),
      title: title.trim(),
      description: description || '학급을 위해 성실히 활동합니다.',
      salary: Number(salary),
      capacity: Number(capacity) || 2,
      minLevel: Number(minLevel) || 1
    });
    saveState();
    return { ok: true, message: `'${title}' 직업이 등록되었습니다.` };
  }

  function updateStockPrice(stockId, newPrice) {
    const stock = state.stocks.find((s) => s.id === stockId);
    const p = Math.max(50, Math.round(Number(newPrice)));
    if (!stock || isNaN(p)) return { ok: false, message: '유효한 가격을 입력하세요.' };
    stock.price = p;
    stock.history.push(p);
    if (stock.history.length > 10) stock.history.shift();
    saveState();
    return { ok: true, message: `${stock.name} 시세가 ${p}${state.classInfo.currency}로 업데이트되었습니다.` };
  }

  function randomizeMarket() {
    state.stocks.forEach((stock) => {
      const pct = (Math.random() * 0.24 - 0.11); // -11% ~ +13%
      const next = Math.max(100, Math.round((stock.price * (1 + pct)) / 10) * 10);
      stock.price = next;
      stock.history.push(next);
      if (stock.history.length > 10) stock.history.shift();
    });
    saveState();
    return { ok: true, message: '시장 시세가 새로운 주차로 변동되었습니다!' };
  }

  function spendTreasury(amount, detail) {
    const val = Number(amount);
    if (!val || val <= 0) return { ok: false, message: '유효한 지출 금액을 입력하세요.' };
    if (val > state.classInfo.treasuryBalance) {
      return { ok: false, message: '국고 잔액이 부족합니다.' };
    }
    addTreasuryLog('세출', -val, detail || '학급 공동 행사 지원');
    saveState();
    return { ok: true, message: `국고에서 ${val}${state.classInfo.currency} 지출을 기록했습니다.` };
  }

  function addShopCoupon(name, price, requiredLevel, description) {
    if (!name || !price) return { ok: false, message: '쿠폰명과 가격을 입력하세요.' };
    state.shopItems.push({
      id: uid('cp_item'),
      name: name.trim(),
      category: 'coupon',
      price: Number(price),
      requiredLevel: Number(requiredLevel) || 1,
      kind: 'coupon',
      description: description || '학급 특권 쿠폰'
    });
    saveState();
    return { ok: true, message: `'${name}' 쿠폰이 상점에 추가되었습니다.` };
  }

  // 운동 프로그램: 줄넘기 단계 인증 요청
  function requestJumpRopePass(studentId, stage) {
    const student = state.students.find((s) => s.id === studentId);
    const stages = state.jumpRopeStages || window.EduDefaults.JUMP_ROPE_STAGES;
    const stageInfo = stages.find((x) => x.stage === stage);
    if (!student || !stageInfo) return { ok: false, message: '잘못된 단계입니다.' };

    const current = student.jumpRopeStage || 0;
    if (stage !== current + 1) {
      return { ok: false, message: `${current + 1}단계부터 순서대로 도전해 주세요.` };
    }
    if (!state.jumpRopeRequests) state.jumpRopeRequests = [];
    const existing = state.jumpRopeRequests.find(
      (r) => r.studentId === studentId && r.stage === stage && r.status === 'pending'
    );
    if (existing) return { ok: false, message: '이미 선생님 인증 대기 중입니다.' };

    state.jumpRopeRequests.unshift({
      id: uid('jr'),
      studentId,
      stage,
      stageName: stageInfo.name,
      status: 'pending',
      date: todayStr()
    });
    saveState();
    return { ok: true, message: `${stageInfo.name} 인증을 선생님께 요청했습니다!` };
  }

  // 교사: 줄넘기 단계 인증 승인
  function approveJumpRopePass(requestId) {
    const req = (state.jumpRopeRequests || []).find((r) => r.id === requestId && r.status === 'pending');
    if (!req) return { ok: false, message: '대기 중인 요청이 없습니다.' };
    const student = state.students.find((s) => s.id === req.studentId);
    const stages = state.jumpRopeStages || window.EduDefaults.JUMP_ROPE_STAGES;
    const stageInfo = stages.find((x) => x.stage === req.stage);
    if (!student || !stageInfo) return { ok: false, message: '정보를 찾을 수 없습니다.' };

    req.status = 'approved';
    student.jumpRopeStage = Math.max(student.jumpRopeStage || 0, req.stage);
    student.cash += stageInfo.rewardCash;
    addTx(student.id, '운동보상', stageInfo.rewardCash, `줄넘기 ${stageInfo.stage}단계 통과 보상`);
    const leveledUp = awardExp(student, stageInfo.rewardExp);
    saveState();

    let msg = `${student.name} 학생 줄넘기 ${req.stage}단계 통과! (${stageInfo.rewardCash}${state.classInfo.currency}, +${stageInfo.rewardExp} EXP)`;
    if (leveledUp) msg += ` 🎉 Lv.${leveledUp} 달성!`;
    return { ok: true, message: msg };
  }

  function cancelJumpRopeRequest(requestId) {
    const before = (state.jumpRopeRequests || []).length;
    state.jumpRopeRequests = (state.jumpRopeRequests || []).filter(
      (r) => !(r.id === requestId && r.status === 'pending')
    );
    if (state.jumpRopeRequests.length === before) {
      return { ok: false, message: '취소할 수 있는 대기 요청이 없습니다.' };
    }
    saveState();
    return { ok: true, message: '줄넘기 인증 요청을 취소했습니다.' };
  }

  function setStudentJumpRopeStage(studentId, stage) {
    const student = state.students.find((s) => s.id === studentId);
    if (!student) return { ok: false, message: '학생을 찾을 수 없습니다.' };
    student.jumpRopeStage = Number(stage);
    saveState();
    return { ok: true, message: `${student.name} 학생의 줄넘기 단계를 ${stage}단계로 변경했습니다.` };
  }

  // 아침활동: 완료 인증 요청
  function requestMorningActivity(studentId, activityId) {
    const student = state.students.find((s) => s.id === studentId);
    const acts = state.morningActivities || window.EduDefaults.MORNING_ACTIVITIES;
    const act = acts.find((a) => a.id === activityId);
    if (!student || !act) return { ok: false, message: '활동을 찾을 수 없습니다.' };

    if (!state.morningRequests) state.morningRequests = [];
    const today = todayStr();
    const existing = state.morningRequests.find(
      (r) => r.studentId === studentId && r.activityId === activityId && r.date === today
    );
    if (existing) {
      return {
        ok: false,
        message: existing.status === 'approved' ? '오늘 이미 완료하여 급여를 받은 활동입니다.' : '이미 선생님 인증 대기 중입니다.'
      };
    }

    state.morningRequests.unshift({
      id: uid('ma'),
      studentId,
      activityId,
      activityName: `${act.day ? `[${act.day}] ` : ''}${act.name}`,
      status: 'pending',
      date: today
    });
    saveState();
    return { ok: true, message: `'${act.name}' 완료 인증을 선생님께 요청했습니다!` };
  }

  function cancelMorningRequest(requestId) {
    const before = (state.morningRequests || []).length;
    state.morningRequests = (state.morningRequests || []).filter(
      (r) => !(r.id === requestId && r.status === 'pending')
    );
    if (state.morningRequests.length === before) {
      return { ok: false, message: '취소할 수 있는 대기 요청이 없습니다.' };
    }
    saveState();
    return { ok: true, message: '아침활동 인증 요청을 취소했습니다.' };
  }

  // 교사: 아침활동 인증 및 급여 지급
  function approveMorningActivity(requestId) {
    const req = (state.morningRequests || []).find((r) => r.id === requestId && r.status === 'pending');
    if (!req) return { ok: false, message: '대기 중인 요청이 없습니다.' };
    const student = state.students.find((s) => s.id === req.studentId);
    const acts = state.morningActivities || window.EduDefaults.MORNING_ACTIVITIES;
    const act = acts.find((a) => a.id === req.activityId);
    if (!student || !act) return { ok: false, message: '정보를 찾을 수 없습니다.' };

    req.status = 'approved';
    student.cash += act.rewardCash;
    addTx(student.id, '아침활동', act.rewardCash, `${act.name} 완료 급여`);
    const leveledUp = awardExp(student, act.rewardExp);
    saveState();

    let msg = `${student.name} 학생 '${act.name}' 완료! ${act.rewardCash}${state.classInfo.currency} 지급 (+${act.rewardExp} EXP)`;
    if (leveledUp) msg += ` 🎉 Lv.${leveledUp} 달성!`;
    return { ok: true, message: msg };
  }

  function approveAllMorningActivities() {
    const pending = (state.morningRequests || []).filter((r) => r.status === 'pending');
    if (pending.length === 0) return { ok: false, message: '승인 대기 중인 아침활동이 없습니다.' };
    let count = 0;
    pending.forEach((req) => {
      const res = approveMorningActivity(req.id);
      if (res.ok) count += 1;
    });
    return { ok: true, message: `총 ${count}건의 아침활동 급여를 일괄 지급했습니다!` };
  }

  // 봉사활동: 인증 요청
  function requestVolunteerActivity(studentId, activityId) {
    const student = state.students.find((s) => s.id === studentId);
    const list = state.volunteerActivities || window.EduDefaults.VOLUNTEER_ACTIVITIES;
    const act = list.find((v) => v.id === activityId);
    if (!student || !act) return { ok: false, message: '봉사활동을 찾을 수 없습니다.' };

    if (!state.volunteerRequests) state.volunteerRequests = [];
    const today = todayStr();
    const existing = state.volunteerRequests.find(
      (r) => r.studentId === studentId && r.activityId === activityId && r.date === today
    );
    if (existing) {
      return {
        ok: false,
        message: existing.status === 'approved' ? '오늘 이미 인증 완료된 봉사활동입니다.' : '이미 선생님 인증 대기 중입니다.'
      };
    }

    state.volunteerRequests.unshift({
      id: uid('vr'),
      studentId,
      activityId,
      activityName: act.name,
      status: 'pending',
      date: today
    });
    saveState();
    return { ok: true, message: `'${act.name}' 봉사활동 인증을 선생님께 요청했습니다!` };
  }

  function cancelVolunteerRequest(requestId) {
    const before = (state.volunteerRequests || []).length;
    state.volunteerRequests = (state.volunteerRequests || []).filter(
      (r) => !(r.id === requestId && r.status === 'pending')
    );
    if (state.volunteerRequests.length === before) {
      return { ok: false, message: '취소할 수 있는 대기 요청이 없습니다.' };
    }
    saveState();
    return { ok: true, message: '봉사활동 인증 요청을 취소했습니다.' };
  }

  function approveVolunteerActivity(requestId) {
    const req = (state.volunteerRequests || []).find((r) => r.id === requestId && r.status === 'pending');
    if (!req) return { ok: false, message: '대기 중인 요청이 없습니다.' };
    const student = state.students.find((s) => s.id === req.studentId);
    const list = state.volunteerActivities || window.EduDefaults.VOLUNTEER_ACTIVITIES;
    const act = list.find((v) => v.id === req.activityId);
    if (!student || !act) return { ok: false, message: '정보를 찾을 수 없습니다.' };

    req.status = 'approved';
    student.cash += act.rewardCash;
    addTx(student.id, '봉사활동', act.rewardCash, `${act.name} 봉사 인증 보상`);
    const leveledUp = awardExp(student, act.rewardExp);
    saveState();

    let msg = `${student.name} 학생 '${act.name}' 봉사 인증 완료! ${act.rewardCash.toLocaleString()}${state.classInfo.currency} 지급 (+${act.rewardExp} EXP)`;
    if (leveledUp) msg += ` 🎉 Lv.${leveledUp} 달성!`;
    return { ok: true, message: msg };
  }

  function approveAllVolunteerActivities() {
    const pending = (state.volunteerRequests || []).filter((r) => r.status === 'pending');
    if (pending.length === 0) return { ok: false, message: '승인 대기 중인 봉사활동이 없습니다.' };
    let count = 0;
    pending.forEach((req) => {
      const res = approveVolunteerActivity(req.id);
      if (res.ok) count += 1;
    });
    return { ok: true, message: `총 ${count}건의 봉사활동 보상을 일괄 지급했습니다!` };
  }

  function addVolunteerActivity(name, mode, description, rewardCash, rewardExp) {
    if (!state.volunteerActivities) {
      state.volunteerActivities = window.EduDefaults.VOLUNTEER_ACTIVITIES.map((v) => ({ ...v }));
    }
    if (!name) return { ok: false, message: '봉사활동 이름을 입력하세요.' };
    state.volunteerActivities.push({
      id: uid('v'),
      name: name.trim(),
      mode: mode || '혼자·함께',
      description: description || '학급과 친구들을 위해 기쁘게 봉사합니다.',
      rewardCash: Number(rewardCash) || 10000,
      rewardExp: Number(rewardExp) || 20
    });
    saveState();
    return { ok: true, message: `'${name}' 봉사활동이 추가되었습니다.` };
  }

  function updateVolunteerActivity(actId, name, mode, description, rewardCash, rewardExp) {
    if (!state.volunteerActivities) {
      state.volunteerActivities = window.EduDefaults.VOLUNTEER_ACTIVITIES.map((v) => ({ ...v }));
    }
    const act = state.volunteerActivities.find((v) => v.id === actId);
    if (!act) return { ok: false, message: '봉사활동을 찾을 수 없습니다.' };
    act.name = name.trim();
    act.mode = mode || '혼자·함께';
    act.description = description.trim();
    act.rewardCash = Number(rewardCash);
    act.rewardExp = Number(rewardExp);
    saveState();
    return { ok: true, message: `'${act.name}' 봉사활동이 수정되었습니다.` };
  }

  function deleteVolunteerActivity(actId) {
    if (!state.volunteerActivities) {
      state.volunteerActivities = window.EduDefaults.VOLUNTEER_ACTIVITIES.map((v) => ({ ...v }));
    }
    state.volunteerActivities = state.volunteerActivities.filter((v) => v.id !== actId);
    saveState();
    return { ok: true, message: '봉사활동 항목을 삭제했습니다.' };
  }

  // 한셀(CSV / 복사-붙여넣기) 일괄 학생 등록
  function bulkImportStudents(rawText, replaceExisting = false) {
    const lines = String(rawText || '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) {
      return { ok: false, message: '등록할 학생 데이터가 없습니다.' };
    }

    const parsed = [];
    lines.forEach((line, idx) => {
      const cols = line.split(/[\t,]+/).map((c) => c.trim().replace(/^["']|["']$/g, ''));
      if (cols.length < 2) return;
      const num = parseInt(cols[0], 10);
      const name = cols[1];
      const pin = (cols[2] && cols[2].slice(0, 4)) || '1234';
      // 헤더 행("번호", "이름") 건너뛰기
      if (idx === 0 && (isNaN(num) || name === '이름' || name === '성명')) return;
      if (!isNaN(num) && name) {
        parsed.push({ number: num, name, pin });
      }
    });

    if (parsed.length === 0) {
      return { ok: false, message: '인식된 학생이 없습니다. "번호, 이름" 형식을 확인해 주세요.' };
    }

    if (replaceExisting) {
      state.students = [];
    }

    let added = 0;
    let updated = 0;
    parsed.forEach((row) => {
      const existing = state.students.find((s) => s.number === row.number);
      if (existing) {
        existing.name = row.name;
        if (row.pin) existing.pin = row.pin;
        updated += 1;
      } else {
        state.students.push({
          id: uid('s'),
          number: row.number,
          name: row.name,
          pin: row.pin,
          cash: 1000000,
          exp: 0,
          level: 1,
          jumpRopeStage: 0,
          jobId: null,
          equipped: {
            base: 'base_block',
            bg: 'bg_sky',
            hair: 'hair_short',
            outfit: 'outfit_tshirt',
            accessory: 'acc_none',
            pet: 'pet_none'
          },
          ownedItems: ['base_block', 'bg_sky', 'hair_short', 'outfit_tshirt']
        });
        added += 1;
      }
    });

    state.students.sort((a, b) => a.number - b.number);
    saveState();
    return { ok: true, message: `한셀 일괄 등록 완료! (신규 ${added}명, 정보 갱신 ${updated}명)` };
  }

  function updateStudent(studentId, number, name, pin) {
    const st = state.students.find((s) => s.id === studentId);
    if (!st) return { ok: false, message: '학생을 찾을 수 없습니다.' };
    const num = Number(number);
    if (!num || !name) return { ok: false, message: '번호와 이름을 입력하세요.' };
    if (state.students.some((s) => s.id !== studentId && s.number === num)) {
      return { ok: false, message: '이미 사용 중인 번호입니다.' };
    }
    st.number = num;
    st.name = name.trim();
    if (pin) st.pin = pin.trim();
    state.students.sort((a, b) => a.number - b.number);
    saveState();
    return { ok: true, message: '학생 정보를 수정했습니다.' };
  }

  function deleteStudent(studentId) {
    state.students = state.students.filter((s) => s.id !== studentId);
    saveState();
    return { ok: true, message: '학생을 삭제했습니다.' };
  }

  function updateJob(jobId, title, description, salary, capacity, minLevel) {
    const job = state.jobs.find((j) => j.id === jobId);
    if (!job) return { ok: false, message: '직업을 찾을 수 없습니다.' };
    job.title = title.trim();
    job.description = description.trim();
    job.salary = Number(salary);
    job.capacity = Number(capacity) || 1;
    job.minLevel = Number(minLevel) || 1;
    saveState();
    return { ok: true, message: `'${job.title}' 정보가 수정되었습니다.` };
  }

  function deleteJob(jobId) {
    state.jobs = state.jobs.filter((j) => j.id !== jobId);
    state.students.forEach((s) => {
      if (s.jobId === jobId) s.jobId = null;
    });
    saveState();
    return { ok: true, message: '1인 1역 직업을 삭제했습니다.' };
  }

  function updateMorningActivity(actId, day, name, description, rewardCash, rewardExp) {
    if (!state.morningActivities) {
      state.morningActivities = window.EduDefaults.MORNING_ACTIVITIES.map((a) => ({ ...a }));
    }
    const act = state.morningActivities.find((a) => a.id === actId);
    if (!act) return { ok: false, message: '활동을 찾을 수 없습니다.' };
    act.day = day || '월요일';
    act.name = name.trim();
    act.description = description.trim();
    act.rewardCash = Number(rewardCash);
    act.rewardExp = Number(rewardExp);
    saveState();
    return { ok: true, message: `[${act.day}] '${act.name}'이(가) 수정되었습니다.` };
  }

  function addMorningActivity(day, name, description, rewardCash, rewardExp) {
    if (!state.morningActivities) {
      state.morningActivities = window.EduDefaults.MORNING_ACTIVITIES.map((a) => ({ ...a }));
    }
    if (!name) return { ok: false, message: '활동명을 입력하세요.' };
    state.morningActivities.push({
      id: uid('m'),
      day: day || '월요일',
      name: name.trim(),
      description: description || '자리에서 조용히 수행하는 아침활동',
      rewardCash: Number(rewardCash) || 150,
      rewardExp: Number(rewardExp) || 10
    });
    saveState();
    return { ok: true, message: `[${day || '월요일'}] '${name}' 아침활동이 추가되었습니다.` };
  }

  function updateJumpRopeStage(stageNum, name, target, rewardCash, rewardExp) {
    if (!state.jumpRopeStages) {
      state.jumpRopeStages = window.EduDefaults.JUMP_ROPE_STAGES.map((s) => ({ ...s }));
    }
    const st = state.jumpRopeStages.find((x) => x.stage === Number(stageNum));
    if (!st) return { ok: false, message: '단계를 찾을 수 없습니다.' };
    st.name = name.trim();
    st.target = target.trim();
    st.rewardCash = Number(rewardCash);
    st.rewardExp = Number(rewardExp);
    saveState();
    return { ok: true, message: `줄넘기 ${stageNum}단계가 수정되었습니다.` };
  }

  function updateStockInfo(stockId, name, theme) {
    const stock = state.stocks.find((s) => s.id === stockId);
    if (!stock) return { ok: false, message: '종목을 찾을 수 없습니다.' };
    stock.name = name.trim();
    stock.theme = theme.trim();
    saveState();
    return { ok: true, message: `'${stock.name}' 종목 정보가 수정되었습니다.` };
  }

  function addStock(name, theme, price) {
    if (!name || !price) return { ok: false, message: '종목명과 초기 가격을 입력하세요.' };
    const p = Math.max(50, Number(price));
    state.stocks.push({
      id: uid('st'),
      name: name.trim(),
      theme: theme || '학급 연동 지수',
      price: p,
      history: [p, p]
    });
    saveState();
    return { ok: true, message: `'${name}' 종목이 추가되었습니다.` };
  }

  function updateSavingsProduct(productId, name, durationLabel, baseRate, minAmount) {
    const p = state.savingsProducts.find((x) => x.id === productId);
    if (!p) return { ok: false, message: '상품을 찾을 수 없습니다.' };
    p.name = name.trim();
    p.durationLabel = durationLabel.trim();
    p.baseRate = Number(baseRate);
    p.minAmount = Number(minAmount);
    saveState();
    return { ok: true, message: `'${p.name}' 상품이 수정되었습니다.` };
  }

  function updateShopItem(itemId, name, price, requiredLevel, description) {
    const item = state.shopItems.find((i) => i.id === itemId);
    if (!item) return { ok: false, message: '상품을 찾을 수 없습니다.' };
    item.name = name.trim();
    item.price = Number(price);
    item.requiredLevel = Number(requiredLevel) || 1;
    if (description !== undefined) item.description = description;
    saveState();
    return { ok: true, message: `'${item.name}' 상품이 수정되었습니다.` };
  }

  function deleteShopItem(itemId) {
    state.shopItems = state.shopItems.filter((i) => i.id !== itemId);
    saveState();
    return { ok: true, message: '상점 상품을 삭제했습니다.' };
  }

  // 독서통장: 독서록 작성 및 인증 요청
  function submitReadingLog(studentId, title, author, summary) {
    const student = state.students.find((s) => s.id === studentId);
    if (!student) return { ok: false, message: '학생을 찾을 수 없습니다.' };
    if (!title || !summary) return { ok: false, message: '책 제목과 독서록 내용을 입력하세요.' };
    if (!state.readingLogs) state.readingLogs = [];

    state.readingLogs.unshift({
      id: uid('rl'),
      studentId,
      title: title.trim(),
      author: (author || '미상').trim(),
      summary: summary.trim(),
      status: 'pending',
      rewardCash: state.classInfo.readingRewardCash || 5000,
      date: todayStr()
    });
    saveState();
    return { ok: true, message: `'${title.trim()}' 독서록을 제출했습니다! 선생님 인증을 기다려 주세요.` };
  }

  function cancelReadingLog(logId) {
    const before = (state.readingLogs || []).length;
    state.readingLogs = (state.readingLogs || []).filter((r) => !(r.id === logId && r.status === 'pending'));
    if (state.readingLogs.length === before) {
      return { ok: false, message: '취소할 수 있는 대기 중인 독서록이 없습니다.' };
    }
    saveState();
    return { ok: true, message: '독서록 인증 요청을 취소했습니다.' };
  }

  function approveReadingLog(logId) {
    const log = (state.readingLogs || []).find((r) => r.id === logId && r.status === 'pending');
    if (!log) return { ok: false, message: '대기 중인 독서록이 없습니다.' };
    const student = state.students.find((s) => s.id === log.studentId);
    if (!student) return { ok: false, message: '학생을 찾을 수 없습니다.' };

    const rewardCash = Number(state.classInfo.readingRewardCash || 5000);
    const rewardExp = Number(state.classInfo.readingRewardExp || 25);
    log.status = 'approved';
    log.rewardCash = rewardCash;
    student.cash += rewardCash;
    addTx(student.id, '독서통장', rewardCash, `독서록 인증: '${log.title}'`);
    const leveledUp = awardExp(student, rewardExp);
    saveState();

    let msg = `${student.name} 학생 '${log.title}' 독서 인증 완료! ${rewardCash.toLocaleString()}${state.classInfo.currency} 지급 (+${rewardExp} EXP)`;
    if (leveledUp) msg += ` 🎉 Lv.${leveledUp} 달성!`;
    return { ok: true, message: msg };
  }

  function approveAllReadingLogs() {
    const pending = (state.readingLogs || []).filter((r) => r.status === 'pending');
    if (pending.length === 0) return { ok: false, message: '승인 대기 중인 독서록이 없습니다.' };
    let count = 0;
    pending.forEach((l) => {
      const res = approveReadingLog(l.id);
      if (res.ok) count += 1;
    });
    return { ok: true, message: `총 ${count}건의 독서록 추가금을 일괄 지급했습니다!` };
  }

  function updateReadingReward(cash, exp) {
    state.classInfo.readingRewardCash = Math.max(0, Number(cash));
    state.classInfo.readingRewardExp = Math.max(0, Number(exp));
    saveState();
    return { ok: true, message: '독서통장 인증 보상 기준이 저장되었습니다.' };
  }

  function exportJson() {
    return JSON.stringify(state, null, 2);
  }

  function importJson(jsonText) {
    try {
      const parsed = JSON.parse(jsonText);
      if (!parsed.classInfo || !Array.isArray(parsed.students)) {
        return { ok: false, message: '올바른 백업 파일 형식이 아닙니다.' };
      }
      saveState(parsed);
      return { ok: true, message: '데이터를 성공적으로 복원했습니다!' };
    } catch (e) {
      return { ok: false, message: 'JSON 파싱 오류: ' + e.message };
    }
  }

  function resetDemo() {
    const fresh = window.EduDefaults.createDefaultState();
    saveState(fresh);
    return { ok: true, message: '초기 데모 데이터로 리셋되었습니다.' };
  }

  window.EduStore = {
    getState,
    getSession,
    getLevelInfo,
    loginStudent,
    loginTeacher,
    logout,
    getCurrentStudent,
    getStudentNetWorth,
    isMarketOpen,
    toggleMarketAlwaysOpen,
    applyForJob,
    approveJobApplication,
    assignJobDirect,
    runBatchPayroll,
    giveRewardOrPenalty,
    openSavingsAccount,
    settleSavingsAccount,
    buyStock,
    sellStock,
    buyShopItem,
    equipItem,
    equipRoomItem,
    cancelShopPurchase,
    cancelCouponPurchase,
    requestCouponUse,
    approveCouponUse,
    updateClassSettings,
    changeStudentPin,
    resetStudentPin,
    addStudent,
    addJob,
    updateStockPrice,
    randomizeMarket,
    spendTreasury,
    addShopCoupon,
    requestJumpRopePass,
    approveJumpRopePass,
    cancelJumpRopeRequest,
    setStudentJumpRopeStage,
    requestMorningActivity,
    cancelMorningRequest,
    approveMorningActivity,
    approveAllMorningActivities,
    requestVolunteerActivity,
    cancelVolunteerRequest,
    approveVolunteerActivity,
    approveAllVolunteerActivities,
    addVolunteerActivity,
    updateVolunteerActivity,
    deleteVolunteerActivity,
    submitReadingLog,
    cancelReadingLog,
    approveReadingLog,
    approveAllReadingLogs,
    updateReadingReward,
    bulkImportStudents,
    updateStudent,
    deleteStudent,
    updateJob,
    deleteJob,
    updateMorningActivity,
    addMorningActivity,
    updateJumpRopeStage,
    updateStockInfo,
    addStock,
    updateSavingsProduct,
    updateShopItem,
    deleteShopItem,
    exportJson,
    importJson,
    resetDemo
  };
})();
