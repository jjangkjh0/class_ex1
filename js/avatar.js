(function () {
  function renderAvatar(equipped = {}) {
    const bgColors = {
      bg_sky: '#bae6fd',
      bg_forest: '#bbf7d0',
      bg_sunset: '#fed7aa',
      bg_mint: '#a7f3d0',
      bg_space: '#312e81',
      bg_gold: '#fef08a'
    };
    const bg = bgColors[equipped.bg] || '#bae6fd';
    const isSpace = equipped.bg === 'bg_space';
    const isGold = equipped.bg === 'bg_gold';
    const base = equipped.base || 'base_block';

    const outfitSvg = getOutfitSvg(equipped.outfit);
    const bodyHeadSvg = getBaseCharacterSvg(base);
    const hairSvg = base === 'base_slime' ? '' : getHairSvg(equipped.hair);
    const accSvg = getAccessorySvg(equipped.accessory);
    const petSvg = getPetSvg(equipped.pet);

    return `
      <svg viewBox="0 0 180 180" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <rect width="180" height="180" rx="22" fill="${bg}" />
        ${isSpace ? '<circle cx="30" cy="30" r="2" fill="#fff"/><circle cx="145" cy="40" r="2.5" fill="#fde047"/><circle cx="50" cy="65" r="1.5" fill="#fff"/><circle cx="130" cy="80" r="1.5" fill="#fff"/>' : ''}
        ${isGold ? '<polygon points="28,36 31,44 39,44 33,49 35,57 28,52 21,57 23,49 17,44 25,44" fill="#f59e0b" opacity="0.55"/><polygon points="148,30 151,38 159,38 153,43 155,51 148,46 141,51 143,43 137,38 145,38" fill="#f59e0b" opacity="0.55"/>' : ''}
        <!-- 바닥 그림자 -->
        <ellipse cx="90" cy="162" rx="46" ry="8" fill="rgba(0,0,0,0.08)" />
        <!-- 의상 -->
        ${outfitSvg}
        <!-- 게임 캐릭터 바디/얼굴 -->
        ${bodyHeadSvg}
        <!-- 헤어 -->
        ${hairSvg}
        <!-- 액세서리 -->
        ${accSvg}
        <!-- 펫 -->
        ${petSvg}
      </svg>
    `;
  }

  function getBaseCharacterSvg(base) {
    if (base === 'base_slime') {
      // 귀여운 말랑 슬라임 용사
      return `
        <path d="M 52 114 C 52 68 70 50 90 50 C 110 50 128 68 128 114 C 128 126 112 128 90 128 C 68 128 52 126 52 114 Z" fill="#38bdf8" stroke="#0284c7" stroke-width="2.5" />
        <ellipse cx="75" cy="70" rx="8" ry="4" fill="#e0f2fe" opacity="0.7" transform="rotate(-20 75 70)" />
        <circle cx="76" cy="90" r="4.5" fill="#0f172a" />
        <circle cx="104" cy="90" r="4.5" fill="#0f172a" />
        <circle cx="77.5" cy="88.5" r="1.5" fill="#fff" />
        <circle cx="105.5" cy="88.5" r="1.5" fill="#fff" />
        <circle cx="67" cy="98" r="4" fill="#fda4af" opacity="0.6" />
        <circle cx="113" cy="98" r="4" fill="#fda4af" opacity="0.6" />
        <path d="M 83 102 Q 90 109 97 102" stroke="#0f172a" stroke-width="2.5" fill="none" stroke-linecap="round" />
      `;
    }
    if (base === 'base_brawl') {
      // 스타 슈터 캐릭터 (액션 게임 스타일)
      return `
        <rect x="81" y="102" width="18" height="16" rx="4" fill="#fde2c8" />
        <rect x="56" y="46" width="68" height="62" rx="18" fill="#fde2c8" stroke="#1e293b" stroke-width="2.5" />
        <path d="M 60 66 L 120 66 L 116 56 L 64 56 Z" fill="#6366f1" />
        <polygon points="90,49 93,55 99,55 94,59 96,65 90,61 84,65 86,59 81,55 87,55" fill="#fde047" />
        <rect x="73" y="75" width="9" height="10" rx="3" fill="#1e293b" />
        <rect x="98" y="75" width="9" height="10" rx="3" fill="#1e293b" />
        <circle cx="76" cy="78" r="1.8" fill="#fff" />
        <circle cx="101" cy="78" r="1.8" fill="#fff" />
        <path d="M 81 94 Q 90 101 99 94" stroke="#1e293b" stroke-width="2.8" fill="none" stroke-linecap="round" />
      `;
    }
    if (base === 'base_pixel') {
      // 사이버 기사 (네온 바이저 블록 캐릭터)
      return `
        <rect x="81" y="102" width="18" height="16" rx="3" fill="#cbd5e1" />
        <rect x="57" y="46" width="66" height="62" rx="10" fill="#334155" stroke="#0ea5e9" stroke-width="2.5" />
        <rect x="65" y="68" width="50" height="18" rx="6" fill="#0f172a" stroke="#38bdf8" stroke-width="2" />
        <rect x="73" y="74" width="10" height="5" rx="2" fill="#38bdf8" />
        <rect x="97" y="74" width="10" height="5" rx="2" fill="#38bdf8" />
        <path d="M 82 95 L 98 95" stroke="#94a3b8" stroke-width="2.5" stroke-linecap="round" />
      `;
    }
    if (base === 'base_legend') {
      // 드래곤 마스터 (전설 황금 캐릭터)
      return `
        <polygon points="56,56 44,34 66,46" fill="#f59e0b" stroke="#b45309" stroke-width="2" />
        <polygon points="124,56 136,34 114,46" fill="#f59e0b" stroke="#b45309" stroke-width="2" />
        <rect x="81" y="102" width="18" height="16" rx="4" fill="#fef3c7" />
        <rect x="57" y="46" width="66" height="62" rx="14" fill="#fde68a" stroke="#d97706" stroke-width="2.5" />
        <circle cx="77" cy="77" r="4.2" fill="#b45309" />
        <circle cx="103" cy="77" r="4.2" fill="#b45309" />
        <circle cx="78" cy="75.5" r="1.4" fill="#fff" />
        <circle cx="104" cy="75.5" r="1.4" fill="#fff" />
        <path d="M 82 92 Q 90 98 98 92" stroke="#92400e" stroke-width="2.6" fill="none" stroke-linecap="round" />
      `;
    }
    // 기본: 블록 탐험가 (마인크래프트/로블록스 스타일의 귀여운 둥근 네모 블록 캐릭터)
    return `
      <rect x="81" y="102" width="18" height="16" rx="3" fill="#fde2c8" />
      <rect x="57" y="46" width="66" height="62" rx="11" fill="#fde2c8" stroke="#e2b89b" stroke-width="2" />
      <!-- 블록 볼터치 -->
      <rect x="65" y="84" width="8" height="5" rx="2" fill="#fda4af" opacity="0.65" />
      <rect x="107" y="84" width="8" height="5" rx="2" fill="#fda4af" opacity="0.65" />
      <!-- 블록 눈 & 미소 -->
      <rect x="73" y="72" width="8" height="9" rx="2.5" fill="#1e293b" />
      <rect x="99" y="72" width="8" height="9" rx="2.5" fill="#1e293b" />
      <rect x="75" y="73.5" width="2.5" height="2.5" fill="#fff" />
      <rect x="101" y="73.5" width="2.5" height="2.5" fill="#fff" />
      <path d="M 82 91 Q 90 97 98 91" stroke="#1e293b" stroke-width="2.6" fill="none" stroke-linecap="round" />
    `;
  }

  function getOutfitSvg(outfit) {
    if (outfit === 'outfit_hoodie') {
      return `
        <rect x="48" y="114" width="84" height="48" rx="14" fill="#4f46e5" />
        <path d="M 74 116 Q 90 128 106 116" stroke="#c7d2fe" stroke-width="3" fill="none" />
        <rect x="83" y="124" width="3" height="14" rx="1.5" fill="#e0e7ff" />
        <rect x="94" y="124" width="3" height="14" rx="1.5" fill="#e0e7ff" />
      `;
    }
    if (outfit === 'outfit_blazer') {
      return `
        <rect x="48" y="114" width="84" height="48" rx="14" fill="#334155" />
        <polygon points="78,114 90,140 102,114" fill="#ffffff" />
        <polygon points="87,120 93,120 91,142 89,142" fill="#ef4444" />
      `;
    }
    if (outfit === 'outfit_armor') {
      return `
        <rect x="46" y="114" width="88" height="48" rx="12" fill="#06b6d4" stroke="#0e7490" stroke-width="2.5" />
        <rect x="74" y="122" width="32" height="20" rx="4" fill="#67e8f9" />
        <circle cx="90" cy="132" r="5" fill="#0284c7" />
      `;
    }
    if (outfit === 'outfit_suit') {
      return `
        <rect x="46" y="114" width="88" height="48" rx="12" fill="#0f172a" />
        <polygon points="78,114 90,142 102,114" fill="#f8fafc" />
        <polygon points="86,118 94,118 92,144 88,144" fill="#f59e0b" />
        <circle cx="110" cy="134" r="3" fill="#fbbf24" />
      `;
    }
    if (outfit === 'outfit_cape') {
      return `
        <path d="M 38 118 L 142 118 L 150 162 L 30 162 Z" fill="#dc2626" />
        <rect x="48" y="114" width="84" height="48" rx="12" fill="#f59e0b" />
        <polygon points="90,122 94,132 104,132 96,138 99,148 90,142 81,148 84,138 76,132 86,132" fill="#fef08a" />
      `;
    }
    // 기본 블록 티셔츠
    return `
      <rect x="48" y="115" width="84" height="47" rx="12" fill="#16a34a" />
      <path d="M 76 115 Q 90 126 104 115" stroke="#bbf7d0" stroke-width="3" fill="none" />
    `;
  }

  function getHairSvg(hair) {
    if (hair === 'hair_long') {
      return `
        <path d="M 54 82 C 52 46 70 38 90 38 C 110 38 128 46 126 82 L 128 116 L 116 112 L 116 68 C 106 56 74 56 64 68 L 64 112 L 52 116 Z" fill="#451a03" />
      `;
    }
    if (hair === 'hair_bob') {
      return `
        <path d="M 54 86 C 54 46 70 38 90 38 C 110 38 126 46 126 86 L 120 96 L 114 66 C 102 56 78 56 66 66 L 60 96 Z" fill="#78350f" />
      `;
    }
    if (hair === 'hair_spiky') {
      return `
        <path d="M 56 66 L 60 42 L 75 50 L 86 30 L 96 48 L 112 34 L 118 52 L 126 48 L 124 66 C 108 54 72 54 56 66 Z" fill="#1e293b" />
      `;
    }
    // 기본 블록컷
    return `
      <rect x="56" y="40" width="68" height="22" rx="8" fill="#334155" />
      <rect x="56" y="48" width="12" height="18" rx="3" fill="#334155" />
      <rect x="112" y="48" width="12" height="18" rx="3" fill="#334155" />
    `;
  }

  function getAccessorySvg(acc) {
    if (acc === 'acc_glasses') {
      return `
        <rect x="66" y="68" width="20" height="16" rx="4" stroke="#1e293b" stroke-width="2.4" fill="rgba(255,255,255,0.25)" />
        <rect x="94" y="68" width="20" height="16" rx="4" stroke="#1e293b" stroke-width="2.4" fill="rgba(255,255,255,0.25)" />
        <line x1="86" y1="76" x2="94" y2="76" stroke="#1e293b" stroke-width="2.4" />
      `;
    }
    if (acc === 'acc_cap') {
      return `
        <path d="M 56 54 C 56 34 124 34 124 54 Z" fill="#ef4444" />
        <path d="M 54 54 L 136 56 L 124 50 L 56 50 Z" fill="#b91c1c" />
      `;
    }
    if (acc === 'acc_headset') {
      return `
        <path d="M 52 76 C 52 36 128 36 128 76" stroke="#0f172a" stroke-width="5" fill="none" />
        <rect x="47" y="68" width="10" height="22" rx="4" fill="#06b6d4" stroke="#0f172a" stroke-width="2" />
        <rect x="123" y="68" width="10" height="22" rx="4" fill="#06b6d4" stroke="#0f172a" stroke-width="2" />
      `;
    }
    if (acc === 'acc_crown') {
      return `
        <polygon points="70,42 75,22 85,34 90,18 95,34 105,22 110,42" fill="#fbbf24" stroke="#d97706" stroke-width="2" />
      `;
    }
    if (acc === 'acc_halo') {
      return `
        <ellipse cx="90" cy="24" rx="26" ry="7" fill="none" stroke="#facc15" stroke-width="4" />
      `;
    }
    return '';
  }

  function getPetSvg(pet) {
    if (pet === 'pet_cat') {
      return `
        <g transform="translate(124, 118)">
          <polygon points="6,12 10,2 16,10" fill="#fb923c" />
          <polygon points="24,10 30,2 34,12" fill="#fb923c" />
          <circle cx="20" cy="20" r="13" fill="#fdba74" />
          <circle cx="16" cy="18" r="2" fill="#1e293b" />
          <circle cx="24" cy="18" r="2" fill="#1e293b" />
          <path d="M 18 23 Q 20 25 22 23" stroke="#1e293b" stroke-width="1.5" fill="none" />
        </g>
      `;
    }
    if (pet === 'pet_chick') {
      return `
        <g transform="translate(124, 120)">
          <circle cx="20" cy="20" r="12" fill="#fde047" />
          <circle cx="16" cy="18" r="2" fill="#1e293b" />
          <circle cx="24" cy="18" r="2" fill="#1e293b" />
          <polygon points="18,21 22,21 20,25" fill="#f97316" />
        </g>
      `;
    }
    if (pet === 'pet_dragon') {
      return `
        <g transform="translate(122, 114)">
          <polygon points="4,18 0,8 12,14" fill="#ef4444" />
          <polygon points="36,18 40,8 28,14" fill="#ef4444" />
          <rect x="8" y="10" width="24" height="22" rx="7" fill="#f97316" stroke="#c2410c" stroke-width="1.5" />
          <circle cx="16" cy="19" r="2.2" fill="#fef08a" />
          <circle cx="24" cy="19" r="2.2" fill="#fef08a" />
        </g>
      `;
    }
    return '';
  }

  window.EduAvatar = { renderAvatar };
})();
