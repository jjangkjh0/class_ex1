(function () {
  const LEVEL_TABLE = [
    { level: 1, minExp: 0, title: '새내기 시민', rateBonus: 0, maxAvatarItems: 6 },
    { level: 2, minExp: 100, title: '성실한 일꾼', rateBonus: 1, maxAvatarItems: 10 },
    { level: 3, minExp: 250, title: '알뜰한 저축왕', rateBonus: 2, maxAvatarItems: 15 },
    { level: 4, minExp: 450, title: '현명한 투자자', rateBonus: 3, maxAvatarItems: 22 },
    { level: 5, minExp: 700, title: '학급 경제 마스터', rateBonus: 5, maxAvatarItems: 999 }
  ];

  const JUMP_ROPE_STAGES = [
    { stage: 1, name: '1단계: 양발 모아서 뛰기', target: '30회 연속 성공', rewardCash: 200, rewardExp: 15 },
    { stage: 2, name: '2단계: 번갈아 뛰기 (구보)', target: '50회 연속 성공', rewardCash: 300, rewardExp: 20 },
    { stage: 3, name: '3단계: 뒤로 돌며 뛰기', target: '30회 연속 성공', rewardCash: 400, rewardExp: 25 },
    { stage: 4, name: '4단계: 엇걸었다 풀어 뛰기 (X자)', target: '15회 성공', rewardCash: 600, rewardExp: 35 },
    { stage: 5, name: '5단계: 2단 뛰기 (쌩쌩이)', target: '10회 연속 성공', rewardCash: 800, rewardExp: 45 },
    { stage: 6, name: '6단계: 줄넘기 마스터', target: '2단 뛰기 20회 + X자 10회', rewardCash: 1200, rewardExp: 60 }
  ];

  const MORNING_ACTIVITIES = [
    { id: 'm1', day: '월요일', name: '아침 독서 (15분)', description: '자리에 앉아 조용히 내가 고른 책을 읽습니다.', rewardCash: 150, rewardExp: 10 },
    { id: 'm2', day: '화요일', name: '오늘의 다짐·감사 일기', description: '공책에 오늘의 목표와 감사한 일을 한 줄 이상 적습니다.', rewardCash: 150, rewardExp: 10 },
    { id: 'm3', day: '수요일', name: '기초 연산·어휘 학습', description: '아침 학습지나 문제집 1쪽을 스스로 풀어봅니다.', rewardCash: 200, rewardExp: 15 },
    { id: 'm4', day: '목요일', name: '바른 글씨 필사하기', description: '좋은 글귀나 동시를 정성껏 또박또박 따라 씁니다.', rewardCash: 150, rewardExp: 10 },
    { id: 'm5', day: '금요일', name: '영어 단어·표현 복습', description: '자리에서 조용히 오늘의 영어 단어를 암기합니다.', rewardCash: 150, rewardExp: 10 }
  ];

  const VOLUNTEER_ACTIVITIES = [
    { id: 'v1', name: '친구 학습 도우미', mode: '함께', description: '어려워하는 친구의 과제나 문제 풀이를 친절하게 도와줍니다.', rewardCash: 10000, rewardExp: 20 },
    { id: 'v2', name: '교실 책상·의자 줄 맞추기', mode: '혼자·함께', description: '쉬는 시간이나 하교 전에 교실 책상과 의자를 반듯하게 정돈합니다.', rewardCash: 10000, rewardExp: 20 },
    { id: 'v3', name: '복도·계단 쓰레기 줍기', mode: '혼자·함께', description: '우리 반 앞 복도와 계단에 떨어진 쓰레기를 주워 분리배출합니다.', rewardCash: 10000, rewardExp: 20 },
    { id: 'v4', name: '학급문고·도서 정리', mode: '혼자·함께', description: '흐트러진 학급문고 책을 번호와 종류별로 깔끔하게 정리합니다.', rewardCash: 10000, rewardExp: 20 },
    { id: 'v5', name: '급식 후 주변 정리 돕기', mode: '함께', description: '급식 시간에 흘린 국물이나 음식물을 친구와 함께 깨끗이 닦습니다.', rewardCash: 10000, rewardExp: 20 },
    { id: 'v6', name: '짐 많은 친구·다친 친구 돕기', mode: '함께', description: '무거운 준비물을 옮기거나 몸이 불편한 친구를 도와줍니다.', rewardCash: 10000, rewardExp: 20 },
    { id: 'v7', name: '창틀·사물함 먼지 닦기', mode: '혼자', description: '물티슈나 걸레로 교실 창틀과 사물함 위 먼지를 닦아냅니다.', rewardCash: 10000, rewardExp: 20 },
    { id: 'v8', name: '모둠 준비물 배부 및 수거', mode: '함께', description: '수업 전후로 모둠별 학습 도구와 준비물을 나누고 정리합니다.', rewardCash: 10000, rewardExp: 20 },
    { id: 'v9', name: '아침 등교 맞이 인사 도우미', mode: '혼자·함께', description: '교실 문 앞에서 등교하는 친구들에게 밝게 인사를 건넵니다.', rewardCash: 10000, rewardExp: 20 },
    { id: 'v10', name: '학교 화단·화분 돌보기', mode: '혼자·함께', description: '교실 화분과 학교 화단에 물을 주고 떨어진 낙엽·잡초를 정리합니다.', rewardCash: 10000, rewardExp: 20 }
  ];

  function createDefaultState() {
    return {
      classInfo: {
        schoolName: '금향초등학교',
        name: '5학년 1반',
        currency: '원',
        incomeTaxRate: 10,
        financeTaxRate: 5,
        treasuryBalance: 50000000,
        teacherPin: '0000',
        marketAlwaysOpen: false,
        readingRewardCash: 5000,
        readingRewardExp: 25
      },
      students: [
        {
          id: 's1',
          number: 1,
          name: '김민준',
          pin: '1234',
          cash: 1000000,
          exp: 140,
          level: 2,
          jumpRopeStage: 2,
          jobId: 'j1',
          equipped: {
            base: 'base_block',
            bg: 'bg_sky',
            hair: 'hair_short',
            outfit: 'outfit_hoodie',
            accessory: 'acc_none',
            pet: 'pet_none'
          },
          roomEquipped: {
            wall: 'wall_pastel',
            floor: 'floor_wood',
            rug: 'rug_circle',
            desk: 'desk_study',
            bed: 'bed_none',
            prop: 'prop_plant'
          },
          ownedItems: ['base_block', 'bg_sky', 'hair_short', 'outfit_hoodie', 'wall_pastel', 'floor_wood', 'rug_circle', 'desk_study', 'prop_plant']
        },
        {
          id: 's2',
          number: 2,
          name: '이서연',
          pin: '1234',
          cash: 1000000,
          exp: 290,
          level: 3,
          jumpRopeStage: 3,
          jobId: 'j2',
          equipped: {
            base: 'base_slime',
            bg: 'bg_sunset',
            hair: 'hair_long',
            outfit: 'outfit_blazer',
            accessory: 'acc_glasses',
            pet: 'pet_none'
          },
          ownedItems: ['base_block', 'base_slime', 'bg_sky', 'bg_sunset', 'hair_short', 'hair_long', 'outfit_hoodie', 'outfit_blazer', 'acc_glasses']
        },
        {
          id: 's3',
          number: 3,
          name: '박도윤',
          pin: '1234',
          cash: 1000000,
          exp: 60,
          level: 1,
          jumpRopeStage: 1,
          jobId: 'j3',
          equipped: {
            base: 'base_block',
            bg: 'bg_sky',
            hair: 'hair_spiky',
            outfit: 'outfit_tshirt',
            accessory: 'acc_none',
            pet: 'pet_none'
          },
          ownedItems: ['base_block', 'bg_sky', 'hair_spiky', 'outfit_tshirt']
        },
        {
          id: 's4',
          number: 4,
          name: '최지우',
          pin: '1234',
          cash: 1000000,
          exp: 480,
          level: 4,
          jumpRopeStage: 4,
          jobId: 'j4',
          equipped: {
            base: 'base_brawl',
            bg: 'bg_mint',
            hair: 'hair_bob',
            outfit: 'outfit_suit',
            accessory: 'acc_crown',
            pet: 'pet_cat'
          },
          ownedItems: ['base_block', 'base_brawl', 'bg_sky', 'bg_mint', 'hair_bob', 'outfit_hoodie', 'outfit_suit', 'acc_crown', 'pet_cat']
        },
        {
          id: 's5',
          number: 5,
          name: '정우성',
          pin: '1234',
          cash: 1000000,
          exp: 20,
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
        }
      ],
      jobs: [
        { id: 'j1', title: '학급 은행원', description: '친구들의 예적금 가입을 돕고 통장 정리를 지원합니다.', salary: 1500, capacity: 1, minLevel: 1 },
        { id: 'j2', title: '국세청 도우미', description: '세금 납부 현황을 확인하고 국고 사용 내역을 기록합니다.', salary: 1400, capacity: 1, minLevel: 1 },
        { id: 'j3', title: '도서 지킴이', description: '학급 문고 책 정리 및 대여·반납을 관리합니다.', salary: 1200, capacity: 1, minLevel: 1 },
        { id: 'j4', title: '분리수거 지킴이', description: '종이·플라스틱·일반쓰레기 분리배출을 점검합니다.', salary: 1300, capacity: 1, minLevel: 1 },
        { id: 'j5', title: '에너지 절약 지킴이', description: '이동 수업 시 빈 교실의 전등과 에어컨을 끕니다.', salary: 1200, capacity: 1, minLevel: 1 },
        { id: 'j6', title: '칠판 지킴이', description: '수업 시작 전 칠판을 깨끗이 지우고 분필·보드를 정돈합니다.', salary: 1300, capacity: 1, minLevel: 1 },
        { id: 'j7', title: '환기 지킴이', description: '쉬는 시간마다 교실 창문을 열어 쾌적한 공기를 유지합니다.', salary: 1100, capacity: 1, minLevel: 1 },
        { id: 'j8', title: '우유 급식 도우미', description: '아침 우유를 배부하고 빈 우유팩을 수거해 정리합니다.', salary: 1300, capacity: 1, minLevel: 1 },
        { id: 'j9', title: '점심 급식 도우미', description: '급식실 이동 질서를 안내하고 잔반 줄이기를 돕습니다.', salary: 1400, capacity: 1, minLevel: 1 },
        { id: 'j10', title: '줄서기·복도 지킴이', description: '이동 수업 시 조용히 한 줄로 이동하도록 안내합니다.', salary: 1200, capacity: 1, minLevel: 1 },
        { id: 'j11', title: '아침 출결 도우미', description: '등교 후 결석·지각 여부를 확인해 선생님께 알립니다.', salary: 1200, capacity: 1, minLevel: 1 },
        { id: 'j12', title: '가정통신문 도우미', description: '배부할 안내장과 학습지를 모둠별로 나누어 줍니다.', salary: 1200, capacity: 1, minLevel: 1 },
        { id: 'j13', title: '과제 수합 도우미', description: '친구들이 제출한 과제와 알림장을 번호순으로 모읍니다.', salary: 1300, capacity: 1, minLevel: 1 },
        { id: 'j14', title: '디지털·태블릿 관리', description: '학급 태블릿 충전 상태 확인 및 기기 정리를 맡습니다.', salary: 1400, capacity: 1, minLevel: 1 },
        { id: 'j15', title: '청소 도구함 지킴이', description: '빗자루, 쓰레받기, 걸레 등 청소 도구를 깔끔히 정돈합니다.', salary: 1200, capacity: 1, minLevel: 1 },
        { id: 'j16', title: '화분·식물 돌보미', description: '교실 화분에 물을 주고 시든 잎을 정리합니다.', salary: 1100, capacity: 1, minLevel: 1 },
        { id: 'j17', title: '사물함·신발장 지킴이', description: '사물함 문 닫기와 신발장 줄 맞추기를 점검합니다.', salary: 1200, capacity: 1, minLevel: 1 },
        { id: 'j18', title: '안전·보건 도우미', description: '교실 내 위험 물건 점검 및 다친 친구 보건실 동행을 돕습니다.', salary: 1300, capacity: 1, minLevel: 1 },
        { id: 'j19', title: '체육·줄넘기 도우미', description: '체육 시간 준비물 챙기기 및 줄넘기 연습을 돕습니다.', salary: 1300, capacity: 1, minLevel: 1 },
        { id: 'j20', title: '학급 게시판 지킴이', description: '학급 게시판의 게시물과 시간표를 깔끔하게 관리합니다.', salary: 1200, capacity: 1, minLevel: 1 },
        { id: 'j21', title: '분실물 관리 도우미', description: '교실에 주인이 없는 물건을 모아 분실물함에 정리합니다.', salary: 1100, capacity: 1, minLevel: 1 },
        { id: 'j22', title: '칭찬·미소 배달부', description: '친구들의 좋은 행동을 찾아 칭찬 쪽지를 전달합니다.', salary: 1200, capacity: 1, minLevel: 1 },
        { id: 'j23', title: '학급 기자단', description: '우리 반 경제 뉴스와 투자 종목 소식을 전합니다.', salary: 1500, capacity: 1, minLevel: 2 },
        { id: 'j24', title: '생일·행사 플래너', description: '이달의 생일 친구 축하와 학급 작은 행사를 준비합니다.', salary: 1300, capacity: 1, minLevel: 1 }
      ],
      jobApplications: [],
      jumpRopeStages: JUMP_ROPE_STAGES.map((s) => ({ ...s })),
      jumpRopeRequests: [],
      morningActivities: MORNING_ACTIVITIES.map((a) => ({ ...a })),
      morningRequests: [],
      volunteerActivities: VOLUNTEER_ACTIVITIES.map((v) => ({ ...v })),
      volunteerRequests: [],
      savingsProducts: [
        { id: 'sp1', name: '튼튼 정기예금', type: 'deposit', durationLabel: '2주 만기', baseRate: 8, minAmount: 500 },
        { id: 'sp2', name: '차곡차곡 정기적금', type: 'installment', durationLabel: '2주 만기', baseRate: 10, minAmount: 300 }
      ],
      savingsAccounts: [
        {
          id: 'sa1',
          studentId: 's2',
          productId: 'sp1',
          productName: '튼튼 정기예금',
          type: 'deposit',
          principal: 2000,
          rate: 7,
          status: 'active',
          createdAt: '2026-12-10'
        }
      ],
      stocks: [
        { id: 'st1', code: '005930', name: '삼성전자', theme: '반도체·전자', price: 56000, history: [54000, 54500, 55200, 55800, 56000] },
        { id: 'st2', code: '000660', name: 'SK하이닉스', theme: '반도체', price: 182000, history: [175000, 178000, 176000, 180000, 182000] },
        { id: 'st3', code: '373220', name: 'LG에너지솔루션', theme: '2차전지', price: 375000, history: [380000, 378000, 372000, 374000, 375000] },
        { id: 'st4', code: '207940', name: '삼성바이오로직스', theme: '바이오', price: 960000, history: [940000, 950000, 955000, 952000, 960000] },
        { id: 'st5', code: '005380', name: '현대차', theme: '자동차', price: 215000, history: [210000, 212000, 214000, 213000, 215000] },
        { id: 'st6', code: '000270', name: '기아', theme: '자동차', price: 98000, history: [95000, 96000, 97500, 97000, 98000] },
        { id: 'st7', code: '068270', name: '셀트리온', theme: '바이오', price: 185000, history: [182000, 184000, 183000, 186000, 185000] },
        { id: 'st8', code: '105560', name: 'KB금융', theme: '금융', price: 88000, history: [85000, 86500, 87000, 87500, 88000] },
        { id: 'st9', code: '055550', name: '신한지주', theme: '금융', price: 52000, history: [51000, 51500, 52200, 51800, 52000] },
        { id: 'st10', code: '005490', name: 'POSCO홀딩스', theme: '철강·소재', price: 285000, history: [290000, 288000, 286000, 284000, 285000] },
        { id: 'st11', code: '035420', name: 'NAVER', theme: '인터넷·AI', price: 198000, history: [192000, 195000, 194000, 197000, 198000] },
        { id: 'st12', code: '035720', name: '카카오', theme: '인터넷·플랫폼', price: 42500, history: [41000, 41500, 42000, 42200, 42500] },
        { id: 'st13', code: '006400', name: '삼성SDI', theme: '2차전지', price: 265000, history: [270000, 268000, 266000, 264000, 265000] },
        { id: 'st14', code: '051910', name: 'LG화학', theme: '화학·소재', price: 278000, history: [282000, 280000, 279000, 277000, 278000] },
        { id: 'st15', code: '028260', name: '삼성물산', theme: '건설·상사', price: 124000, history: [122000, 123000, 123500, 124500, 124000] },
        { id: 'st16', code: '012330', name: '현대모비스', theme: '자동차부품', price: 242000, history: [238000, 240000, 241000, 240500, 242000] },
        { id: 'st17', code: '086790', name: '하나금융지주', theme: '금융', price: 61500, history: [60000, 60500, 61000, 61200, 61500] },
        { id: 'st18', code: '138040', name: '메리츠금융지주', theme: '금융', price: 102000, history: [99000, 100000, 101000, 101500, 102000] },
        { id: 'st19', code: '032830', name: '삼성생명', theme: '보험·금융', price: 96500, history: [94000, 95000, 95500, 96000, 96500] },
        { id: 'st20', code: '000810', name: '삼성화재', theme: '보험·금융', price: 358000, history: [350000, 353000, 355000, 356000, 358000] },
        { id: 'st21', code: '010130', name: '고려아연', theme: '비철금속', price: 920000, history: [900000, 910000, 915000, 918000, 920000] },
        { id: 'st22', code: '259960', name: '크래프톤', theme: '게임', price: 318000, history: [310000, 312000, 315000, 316000, 318000] },
        { id: 'st23', code: '034020', name: '두산에너빌리티', theme: '에너지·원전', price: 21500, history: [20500, 21000, 21200, 21300, 21500] },
        { id: 'st24', code: '012450', name: '한화에어로스페이스', theme: '방산·우주', price: 342000, history: [330000, 335000, 338000, 340000, 342000] },
        { id: 'st25', code: '329180', name: 'HD현대중공업', theme: '조선', price: 268000, history: [258000, 262000, 264000, 266000, 268000] },
        { id: 'st26', code: '042660', name: '한화오션', theme: '조선', price: 38500, history: [36500, 37000, 37800, 38200, 38500] },
        { id: 'st27', code: '011200', name: 'HMM', theme: '해운', price: 18500, history: [18000, 18200, 18100, 18400, 18500] },
        { id: 'st28', code: '015760', name: '한국전력', theme: '전력·유틸리티', price: 22400, history: [21800, 22000, 22100, 22300, 22400] },
        { id: 'st29', code: '017670', name: 'SK텔레콤', theme: '통신', price: 57200, history: [56500, 56800, 57000, 57100, 57200] },
        { id: 'st30', code: '030200', name: 'KT', theme: '통신', price: 44800, history: [43500, 44000, 44200, 44500, 44800] },
        { id: 'st31', code: '066570', name: 'LG전자', theme: '가전·전장', price: 89500, history: [91000, 90500, 90000, 89800, 89500] },
        { id: 'st32', code: '009150', name: '삼성전기', theme: '전자부품', price: 126000, history: [124000, 125000, 125500, 125800, 126000] },
        { id: 'st33', code: '090430', name: '아모레퍼시픽', theme: '화장품', price: 118000, history: [115000, 116000, 117000, 117500, 118000] },
        { id: 'st34', code: '051900', name: 'LG생활건강', theme: '생활용품·화장품', price: 325000, history: [330000, 328000, 327000, 326000, 325000] },
        { id: 'st35', code: '033780', name: 'KT&G', theme: '필수소비재', price: 112000, history: [110000, 110500, 111000, 111500, 112000] },
        { id: 'st36', code: '010950', name: 'S-Oil', theme: '정유·에너지', price: 58500, history: [59500, 59000, 58800, 58600, 58500] },
        { id: 'st37', code: '096770', name: 'SK이노베이션', theme: '에너지·배터리', price: 114000, history: [112000, 113000, 113500, 113800, 114000] },
        { id: 'st38', code: '316140', name: '우리금융지주', theme: '금융', price: 16400, history: [16000, 16100, 16200, 16300, 16400] },
        { id: 'st39', code: '024110', name: '기업은행', theme: '금융', price: 15200, history: [14800, 14900, 15000, 15100, 15200] },
        { id: 'st40', code: '323410', name: '카카오뱅크', theme: '인터넷은행', price: 22800, history: [22200, 22400, 22500, 22600, 22800] },
        { id: 'st41', code: '352820', name: '하이브', theme: '엔터테인먼트', price: 196000, history: [190000, 192000, 194000, 195000, 196000] },
        { id: 'st42', code: '003490', name: '대한항공', theme: '항공·운수', price: 24200, history: [23500, 23800, 24000, 24100, 24200] },
        { id: 'st43', code: '003670', name: '포스코퓨처엠', theme: '2차전지소재', price: 168000, history: [172000, 170000, 169000, 168500, 168000] },
        { id: 'st44', code: '010140', name: '삼성중공업', theme: '조선', price: 11800, history: [11200, 11400, 11500, 11700, 11800] },
        { id: 'st45', code: '009540', name: 'HD한국조선해양', theme: '조선', price: 212000, history: [204000, 206000, 208000, 210000, 212000] },
        { id: 'st46', code: '064350', name: '현대로템', theme: '방산·철도', price: 54500, history: [52000, 53000, 53500, 54000, 54500] },
        { id: 'st47', code: '079550', name: 'LIG넥스원', theme: '방산', price: 238000, history: [228000, 232000, 234000, 236000, 238000] },
        { id: 'st48', code: '000100', name: '유한양행', theme: '제약·바이오', price: 124000, history: [120000, 121000, 122000, 123000, 124000] },
        { id: 'st49', code: '042700', name: '한미반도체', theme: '반도체장비', price: 94000, history: [91000, 92000, 93000, 93500, 94000] },
        { id: 'st50', code: '018260', name: '삼성에스디에스', theme: 'IT서비스·클라우드', price: 142000, history: [139000, 140000, 141000, 141500, 142000] }
      ],
      holdings: [
        { studentId: 's1', stockId: 'st1', quantity: 1, avgPrice: 54000 }
      ],
      investmentLogs: [
        { id: 'il1', studentId: 's1', stockName: '삼성전자', action: '매수', quantity: 1, price: 54000, memo: '우리나라 대표 반도체 기업이라 꾸준히 성장할 것 같음!', date: '2026-12-15' }
      ],
      shopItems: [
        // 게임 캐릭터 아바타 (Lv별 해금)
        { id: 'base_block', name: '블록 탐험가 (기본)', category: 'base', price: 0, requiredLevel: 1, kind: 'avatar' },
        { id: 'base_slime', name: '슬라임 용사 아바타', category: 'base', price: 40000, requiredLevel: 2, kind: 'avatar' },
        { id: 'base_brawl', name: '스타 슈터 아바타', category: 'base', price: 120000, requiredLevel: 3, kind: 'avatar' },
        { id: 'base_pixel', name: '사이버 기사 아바타', category: 'base', price: 250000, requiredLevel: 4, kind: 'avatar' },
        { id: 'base_legend', name: '드래곤 마스터 아바타', category: 'base', price: 500000, requiredLevel: 5, kind: 'avatar' },

        // 배경
        { id: 'bg_sky', name: '맑은 하늘 배경', category: 'bg', price: 0, requiredLevel: 1, kind: 'avatar', color: '#bae6fd' },
        { id: 'bg_forest', name: '픽셀 숲속 배경', category: 'bg', price: 15000, requiredLevel: 1, kind: 'avatar', color: '#bbf7d0' },
        { id: 'bg_sunset', name: '노을빛 경기장', category: 'bg', price: 30000, requiredLevel: 2, kind: 'avatar', color: '#fed7aa' },
        { id: 'bg_mint', name: '민트 스튜디오', category: 'bg', price: 60000, requiredLevel: 3, kind: 'avatar', color: '#a7f3d0' },
        { id: 'bg_space', name: '은하수 우주 배경', category: 'bg', price: 150000, requiredLevel: 4, kind: 'avatar', color: '#c7d2fe' },
        { id: 'bg_gold', name: '황금 챔피언 전당', category: 'bg', price: 300000, requiredLevel: 5, kind: 'avatar', color: '#fef08a' },

        // 헤어
        { id: 'hair_short', name: '단정한 블록컷', category: 'hair', price: 0, requiredLevel: 1, kind: 'avatar' },
        { id: 'hair_spiky', name: '번개 뾰족머리', category: 'hair', price: 15000, requiredLevel: 1, kind: 'avatar' },
        { id: 'hair_long', name: '긴 생머리', category: 'hair', price: 25000, requiredLevel: 2, kind: 'avatar' },
        { id: 'hair_bob', name: '귀여운 단발', category: 'hair', price: 25000, requiredLevel: 2, kind: 'avatar' },

        // 의상
        { id: 'outfit_tshirt', name: '기본 티셔츠', category: 'outfit', price: 0, requiredLevel: 1, kind: 'avatar' },
        { id: 'outfit_hoodie', name: '인디고 게이머 후드', category: 'outfit', price: 20000, requiredLevel: 1, kind: 'avatar' },
        { id: 'outfit_blazer', name: '단정한 교복 자켓', category: 'outfit', price: 45000, requiredLevel: 2, kind: 'avatar' },
        { id: 'outfit_armor', name: '다이아몬드 갑옷', category: 'outfit', price: 95000, requiredLevel: 3, kind: 'avatar' },
        { id: 'outfit_suit', name: '금융 CEO 정장', category: 'outfit', price: 180000, requiredLevel: 4, kind: 'avatar' },
        { id: 'outfit_cape', name: '전설의 영웅 망토', category: 'outfit', price: 350000, requiredLevel: 5, kind: 'avatar' },

        // 액세서리
        { id: 'acc_cap', name: '야구 모자', category: 'accessory', price: 20000, requiredLevel: 1, kind: 'avatar' },
        { id: 'acc_glasses', name: '스마트 안경', category: 'accessory', price: 35000, requiredLevel: 2, kind: 'avatar' },
        { id: 'acc_headset', name: '프로게이머 헤드셋', category: 'accessory', price: 75000, requiredLevel: 3, kind: 'avatar' },
        { id: 'acc_crown', name: '황금 왕관', category: 'accessory', price: 200000, requiredLevel: 4, kind: 'avatar' },
        { id: 'acc_halo', name: '전설의 아우라 링', category: 'accessory', price: 400000, requiredLevel: 5, kind: 'avatar' },

        // 펫
        { id: 'pet_chick', name: '행운의 병아리', category: 'pet', price: 40000, requiredLevel: 2, kind: 'avatar' },
        { id: 'pet_cat', name: '치즈 고양이', category: 'pet', price: 90000, requiredLevel: 3, kind: 'avatar' },
        { id: 'pet_dragon', name: '아기 미니 드래곤', category: 'pet', price: 280000, requiredLevel: 5, kind: 'avatar' },

        // 싸이월드 미니룸 방꾸미기 아이템
        { id: 'wall_pastel', name: '포근 파스텔 벽지', category: 'wall', price: 0, requiredLevel: 1, kind: 'room' },
        { id: 'wall_sky', name: '하늘 구름 벽지', category: 'wall', price: 20000, requiredLevel: 1, kind: 'room' },
        { id: 'wall_forest', name: '숲속 오두막 벽지', category: 'wall', price: 45000, requiredLevel: 2, kind: 'room' },
        { id: 'wall_space', name: '우주 별빛 벽지', category: 'wall', price: 120000, requiredLevel: 3, kind: 'room' },

        { id: 'floor_wood', name: '기본 원목 마루', category: 'floor', price: 0, requiredLevel: 1, kind: 'room' },
        { id: 'floor_check', name: '체크무늬 타일 바닥', category: 'floor', price: 20000, requiredLevel: 1, kind: 'room' },
        { id: 'floor_grass', name: '초록 잔디 카펫', category: 'floor', price: 50000, requiredLevel: 2, kind: 'room' },

        { id: 'rug_circle', name: '폭신 둥근 러그', category: 'rug', price: 15000, requiredLevel: 1, kind: 'room' },
        { id: 'rug_star', name: '별빛 매직 러그', category: 'rug', price: 55000, requiredLevel: 2, kind: 'room' },

        { id: 'desk_study', name: '원목 공부 책상', category: 'desk', price: 30000, requiredLevel: 1, kind: 'room' },
        { id: 'desk_gaming', name: '듀얼모니터 게이밍 책상', category: 'desk', price: 110000, requiredLevel: 3, kind: 'room' },

        { id: 'bed_cozy', name: '아늑한 구름 침대', category: 'bed', price: 40000, requiredLevel: 1, kind: 'room' },
        { id: 'bed_bunk', name: '비밀기지 2층 침대', category: 'bed', price: 130000, requiredLevel: 3, kind: 'room' },

        { id: 'prop_plant', name: '싱그러운 화분', category: 'prop', price: 15000, requiredLevel: 1, kind: 'room' },
        { id: 'prop_bookshelf', name: '미니 도서관 책장', category: 'prop', price: 45000, requiredLevel: 2, kind: 'room' },
        { id: 'prop_tv', name: '대형 벽걸이 TV', category: 'prop', price: 95000, requiredLevel: 3, kind: 'room' },
        { id: 'prop_trophy', name: '황금 경제왕 트로피', category: 'prop', price: 220000, requiredLevel: 4, kind: 'room' },

        // 학급 특권 쿠폰
        { id: 'cp_lunch', name: '급식 1등 줄서기권', category: 'coupon', price: 15000, requiredLevel: 1, kind: 'coupon', description: '하루 동안 급식 줄을 가장 먼저 섭니다.' },
        { id: 'cp_seat', name: '자리 바꾸기 우선권', category: 'coupon', price: 30000, requiredLevel: 2, kind: 'coupon', description: '다음 자리 배치 시 원하는 자리를 1순위로 선택합니다.' },
        { id: 'cp_homework', name: '숙제 1회 면제권', category: 'coupon', price: 50000, requiredLevel: 3, kind: 'coupon', description: '단원 평가 외 일반 과제 1회를 면제받습니다.' }
      ],
      coupons: [
        { id: 'c1', studentId: 's4', itemId: 'cp_seat', name: '자리 바꾸기 우선권', status: 'unused', boughtAt: '2026-12-16' }
      ],
      transactions: [
        { id: 't1', studentId: 's1', type: '급여', amount: 1500, detail: '학급 은행원 주급 (세전)', date: '2026-12-12' },
        { id: 't2', studentId: 's1', type: '세금', amount: -150, detail: '근로소득세 10% 원천징수', date: '2026-12-12' },
        { id: 't3', studentId: 's2', type: '급여', amount: 1400, detail: '국세청 도우미 주급 (세전)', date: '2026-12-12' },
        { id: 't4', studentId: 's2', type: '세금', amount: -140, detail: '근로소득세 10% 원천징수', date: '2026-12-12' }
      ],
      treasuryLogs: [
        { id: 'tl1', type: '세입', amount: 290, detail: '주간 근로소득세 징수 합계', date: '2026-12-12' },
        { id: 'tl2', type: '세출', amount: -3000, detail: '학급 독서왕 시상식 간식 지원', date: '2026-12-14' }
      ],
      readingLogs: [
        {
          id: 'rl1',
          studentId: 's1',
          title: '열두 살에 부자가 된 키라',
          author: '보도 섀퍼',
          summary: '저축과 투자, 그리고 돈을 현명하게 쓰는 방법을 배워서 정말 재미있었다.',
          status: 'approved',
          rewardCash: 5000,
          date: '2026-12-16'
        }
      ]
    };
  }

  window.EduDefaults = {
    LEVEL_TABLE,
    JUMP_ROPE_STAGES,
    MORNING_ACTIVITIES,
    VOLUNTEER_ACTIVITIES,
    createDefaultState
  };
})();
