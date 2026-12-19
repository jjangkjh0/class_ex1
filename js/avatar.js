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

  function renderMiniroom(roomEquipped = {}, charEquipped = {}) {
    const wall = roomEquipped.wall || 'wall_pastel';
    const floor = roomEquipped.floor || 'floor_wood';
    const rug = roomEquipped.rug || 'rug_none';
    const desk = roomEquipped.desk || 'desk_none';
    const bed = roomEquipped.bed || 'bed_none';
    const prop = roomEquipped.prop || 'prop_none';

    const wallColors = {
      wall_pastel: { left: '#fef3c7', right: '#fde68a' },
      wall_sky: { left: '#dbeafe', right: '#bfdbfe' },
      wall_forest: { left: '#dcfce7', right: '#bbf7d0' },
      wall_space: { left: '#1e1b4b', right: '#312e81' }
    };
    const wCol = wallColors[wall] || wallColors.wall_pastel;

    const floorColors = {
      floor_wood: '#d97706',
      floor_check: '#e2e8f0',
      floor_grass: '#4ade80'
    };
    const fCol = floorColors[floor] || floorColors.floor_wood;

    // 미니 캐릭터(아바타) SVG 추출
    const base = charEquipped.base || 'base_block';
    const charBody = `
      <g transform="translate(155, 118) scale(0.55)">
        ${getOutfitSvg(charEquipped.outfit)}
        ${getBaseCharacterSvg(base)}
        ${base === 'base_slime' ? '' : getHairSvg(charEquipped.hair)}
        ${getAccessorySvg(charEquipped.accessory)}
        ${getPetSvg(charEquipped.pet)}
      </g>
    `;

    return `
      <svg viewBox="0 0 420 260" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" style="border-radius:16px;">
        <!-- 전체 배경 -->
        <rect width="420" height="260" fill="#f1f5f9" />
        <!-- 왼쪽 벽 & 오른쪽 벽 (싸이월드 미니룸 2.5D 아이소메트릭) -->
        <polygon points="30,30 210,10 210,155 30,185" fill="${wCol.left}" stroke="#cbd5e1" stroke-width="1.5" />
        <polygon points="210,10 390,30 390,185 210,155" fill="${wCol.right}" stroke="#cbd5e1" stroke-width="1.5" />
        ${wall === 'wall_space' ? '<circle cx="90" cy="60" r="2" fill="#fde047"/><circle cx="150" cy="45" r="1.5" fill="#fff"/><circle cx="300" cy="55" r="2" fill="#fde047"/><circle cx="340" cy="90" r="1.5" fill="#fff"/>' : ''}
        ${wall === 'wall_sky' ? '<ellipse cx="110" cy="65" rx="26" ry="12" fill="#fff" opacity="0.8"/><ellipse cx="310" cy="70" rx="30" ry="13" fill="#fff" opacity="0.8"/>' : ''}

        <!-- 창문 (기본 창문) -->
        <g transform="translate(115, 48)">
          <polygon points="0,8 48,2 48,46 0,52" fill="#bae6fd" stroke="#ffffff" stroke-width="4" />
          <line x1="24" y1="5" x2="24" y2="49" stroke="#ffffff" stroke-width="3" />
          <line x1="0" y1="30" x2="48" y2="24" stroke="#ffffff" stroke-width="3" />
        </g>

        <!-- 바닥 -->
        <polygon points="30,185 210,155 390,185 210,248" fill="${fCol}" stroke="#94a3b8" stroke-width="1.5" />
        ${floor === 'floor_wood' ? '<line x1="90" y1="175" x2="270" y2="227" stroke="#b45309" stroke-width="1" opacity="0.35"/><line x1="150" y1="165" x2="330" y2="206" stroke="#b45309" stroke-width="1" opacity="0.35"/>' : ''}
        ${floor === 'floor_check' ? '<polygon points="150,180 210,170 270,180 210,194" fill="#cbd5e1"/><polygon points="150,205 210,194 270,205 210,220" fill="#cbd5e1"/>' : ''}

        <!-- 러그 -->
        ${rug === 'rug_circle' ? '<ellipse cx="210" cy="200" rx="68" ry="22" fill="#fbcfe8" stroke="#f472b6" stroke-width="2" />' : ''}
        ${rug === 'rug_star' ? '<ellipse cx="210" cy="200" rx="74" ry="24" fill="#4f46e5" stroke="#fde047" stroke-width="2.5" /><polygon points="210,186 215,196 226,196 217,202 220,212 210,206 200,212 203,202 194,196 205,196" fill="#fde047" />' : ''}

        <!-- 침대 (왼쪽 구역) -->
        ${bed === 'bed_cozy' ? `
          <g transform="translate(56, 128)">
            <polygon points="0,30 64,12 104,26 40,46" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5" />
            <polygon points="0,30 40,46 40,62 0,46" fill="#93c5fd" />
            <polygon points="40,46 104,26 104,42 40,62" fill="#60a5fa" />
            <ellipse cx="68" cy="24" rx="14" ry="6" fill="#e0f2fe" />
          </g>
        ` : ''}
        ${bed === 'bed_bunk' ? `
          <g transform="translate(50, 96)">
            <rect x="6" y="10" width="6" height="72" fill="#78350f" />
            <rect x="86" y="4" width="6" height="72" fill="#78350f" />
            <polygon points="8,24 88,8 112,18 32,34" fill="#fde047" stroke="#ca8a04" stroke-width="1.5" />
            <polygon points="8,54 88,38 112,48 32,64" fill="#fb923c" stroke="#c2410c" stroke-width="1.5" />
          </g>
        ` : ''}

        <!-- 책상 (오른쪽 구역) -->
        ${desk === 'desk_study' ? `
          <g transform="translate(262, 134)">
            <polygon points="0,16 54,4 94,18 40,30" fill="#f59e0b" stroke="#b45309" stroke-width="1.5" />
            <rect x="6" y="20" width="6" height="28" fill="#92400e" />
            <rect x="38" y="28" width="6" height="28" fill="#92400e" />
            <rect x="82" y="18" width="6" height="28" fill="#92400e" />
            <rect x="34" y="0" width="24" height="16" rx="2" fill="#334155" />
            <rect x="37" y="3" width="18" height="10" fill="#38bdf8" />
          </g>
        ` : ''}
        ${desk === 'desk_gaming' ? `
          <g transform="translate(256, 130)">
            <polygon points="0,18 60,4 102,20 42,34" fill="#1e293b" stroke="#06b6d4" stroke-width="2" />
            <rect x="8" y="22" width="6" height="28" fill="#0f172a" />
            <rect x="40" y="32" width="6" height="28" fill="#0f172a" />
            <rect x="88" y="20" width="6" height="28" fill="#0f172a" />
            <rect x="26" y="-2" width="24" height="16" rx="2" fill="#0f172a" stroke="#22d3ee" stroke-width="1.5" />
            <rect x="54" y="2" width="24" height="16" rx="2" fill="#0f172a" stroke="#a855f7" stroke-width="1.5" />
          </g>
        ` : ''}

        <!-- 소품 (중앙 뒤/벽면) -->
        ${prop === 'prop_plant' ? `
          <g transform="translate(194, 114)">
            <polygon points="6,26 24,26 20,42 10,42" fill="#ea580c" />
            <circle cx="15" cy="18" r="10" fill="#22c55e" />
            <circle cx="9" cy="22" r="7" fill="#16a34a" />
            <circle cx="21" cy="22" r="7" fill="#16a34a" />
          </g>
        ` : ''}
        ${prop === 'prop_bookshelf' ? `
          <g transform="translate(218, 72)">
            <polygon points="0,0 44,8 44,68 0,60" fill="#92400e" stroke="#78350f" stroke-width="1.5" />
            <line x1="2" y1="20" x2="42" y2="27" stroke="#fef3c7" stroke-width="2" />
            <line x1="2" y1="40" x2="42" y2="47" stroke="#fef3c7" stroke-width="2" />
            <rect x="6" y="8" width="6" height="12" fill="#ef4444" />
            <rect x="14" y="10" width="6" height="12" fill="#3b82f6" />
            <rect x="22" y="11" width="6" height="12" fill="#10b981" />
          </g>
        ` : ''}
        ${prop === 'prop_tv' ? `
          <g transform="translate(230, 56)">
            <polygon points="0,0 64,10 64,46 0,36" fill="#0f172a" stroke="#475569" stroke-width="2" />
            <polygon points="4,4 60,13 60,42 4,33" fill="#38bdf8" />
          </g>
        ` : ''}
        ${prop === 'prop_trophy' ? `
          <g transform="translate(194, 114)">
            <rect x="8" y="34" width="16" height="8" rx="2" fill="#78350f" />
            <path d="M 6 12 L 26 12 L 22 28 L 10 28 Z" fill="#fbbf24" stroke="#d97706" stroke-width="1.5" />
            <circle cx="16" cy="20" r="3" fill="#fef08a" />
          </g>
        ` : ''}

        <!-- 내 캐릭터 -->
        ${charBody}
      </svg>
    `;
  }

  window.EduAvatar = { renderAvatar, renderMiniroom };
})();
