import { ChatMessage, ChatRoom, Listing, NotificationItem, TradeReview, UserProfile } from '../types/market';

function svgToDataUri(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const PRODUCT_ARTWORKS = {
  aerodynamicsBook: svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 360">
      <defs>
        <linearGradient id="desk" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#E7D8C5"/>
          <stop offset="100%" stop-color="#CDB79D"/>
        </linearGradient>
        <linearGradient id="cover" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#1E3A5F"/>
          <stop offset="100%" stop-color="#2D5A8E"/>
        </linearGradient>
      </defs>
      <rect width="480" height="360" fill="url(#desk)"/>
      <ellipse cx="385" cy="95" rx="34" ry="34" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="3"/>
      <ellipse cx="385" cy="95" rx="22" ry="22" fill="#78350F"/>
      <rect x="330" y="0" width="120" height="54" rx="10" fill="#D1D5DB" transform="rotate(-12 390 27)"/>
      <g transform="translate(95 55) rotate(-14 140 120)">
        <rect x="8" y="12" width="210" height="246" rx="8" fill="#0F172A" opacity="0.18"/>
        <rect x="0" y="0" width="210" height="246" rx="8" fill="url(#cover)"/>
        <rect x="0" y="0" width="16" height="246" rx="4" fill="#142842"/>
        <rect x="28" y="28" width="162" height="58" rx="4" fill="#FFFFFF" opacity="0.12"/>
        <text x="109" y="53" font-family="sans-serif" font-size="14" font-weight="700" fill="#F8FAFC" text-anchor="middle">AEROSPACE</text>
        <text x="109" y="73" font-family="sans-serif" font-size="13" font-weight="600" fill="#93C5FD" text-anchor="middle">AERODYNAMICS</text>
        <path d="M45 145 Q105 110 175 132 L148 148 L165 162 L130 156 L92 182 L86 156 Z" fill="#FFFFFF" opacity="0.88"/>
        <text x="109" y="218" font-family="sans-serif" font-size="11" fill="#CBD5E1" text-anchor="middle">3RD EDITION · INHA TC</text>
      </g>
      <rect x="255" y="272" width="115" height="9" rx="4.5" fill="#1E293B" transform="rotate(-18 310 276)"/>
    </svg>
  `),
  calculator: svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 360">
      <rect width="480" height="360" fill="#EEF1F6"/>
      <ellipse cx="240" cy="310" rx="140" ry="18" fill="#CBD5E1" opacity="0.6"/>
      <rect x="100" y="78" width="135" height="205" rx="16" fill="#475569" transform="rotate(-18 165 180)"/>
      <rect x="165" y="42" width="164" height="268" rx="20" fill="#334155" stroke="#1E293B" stroke-width="4"/>
      <rect x="185" y="64" width="124" height="52" rx="6" fill="#B7C9B0" stroke="#475569" stroke-width="2"/>
      <text x="298" y="88" font-family="monospace" font-size="13" fill="#1E293B" text-anchor="end">sin(30)+√2</text>
      <text x="298" y="108" font-family="monospace" font-size="16" font-weight="700" fill="#0F172A" text-anchor="end">1.91421</text>
      <text x="210" y="57" font-family="sans-serif" font-size="10" font-weight="700" fill="#E2E8F0">CASIO fx-570ES</text>
      <circle cx="247" cy="144" r="15" fill="#64748B"/>
      <g fill="#E2E8F0">
        <rect x="184" y="172" width="24" height="16" rx="4"/><rect x="216" y="172" width="24" height="16" rx="4"/><rect x="248" y="172" width="24" height="16" rx="4"/><rect x="280" y="172" width="24" height="16" rx="4"/>
        <rect x="184" y="196" width="24" height="16" rx="4"/><rect x="216" y="196" width="24" height="16" rx="4"/><rect x="248" y="196" width="24" height="16" rx="4"/><rect x="280" y="196" width="24" height="16" rx="4"/>
        <rect x="184" y="220" width="24" height="16" rx="4"/><rect x="216" y="220" width="24" height="16" rx="4"/><rect x="248" y="220" width="24" height="16" rx="4"/><rect x="280" y="220" width="24" height="16" rx="4"/>
        <rect x="184" y="244" width="24" height="16" rx="4"/><rect x="216" y="244" width="24" height="16" rx="4"/><rect x="248" y="244" width="24" height="16" rx="4"/>
        <rect x="280" y="244" width="24" height="16" rx="4" fill="#EA580C"/>
      </g>
    </svg>
  `),
  varsityJacket: svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 360">
      <rect width="480" height="360" fill="#F3F4F6"/>
      <path d="M210 38 Q240 20 270 38" stroke="#9CA3AF" stroke-width="5" fill="none"/>
      <path d="M160 66 L240 42 L320 66" stroke="#9CA3AF" stroke-width="6" stroke-linecap="round" fill="none"/>
      <path d="M155 75 L102 150 L96 270 L134 275 L148 175 L155 305 L325 305 L332 175 L346 275 L384 270 L378 150 L325 75 L278 60 Q240 85 202 60 Z" fill="#1E2B4D"/>
      <path d="M155 75 L102 150 L96 270 L134 275 L148 175 Z" fill="#EDE6D6"/>
      <path d="M325 75 L378 150 L384 270 L346 275 L332 175 Z" fill="#EDE6D6"/>
      <rect x="155" y="290" width="170" height="16" rx="3" fill="#17203A"/>
      <line x1="155" y1="298" x2="325" y2="298" stroke="#EDE6D6" stroke-width="2.5"/>
      <line x1="240" y1="74" x2="240" y2="290" stroke="#3B4D7A" stroke-width="2"/>
      <circle cx="240" cy="110" r="3" fill="#EDE6D6"/><circle cx="240" cy="148" r="3" fill="#EDE6D6"/><circle cx="240" cy="186" r="3" fill="#EDE6D6"/><circle cx="240" cy="224" r="3" fill="#EDE6D6"/>
      <circle cx="195" cy="135" r="22" fill="none" stroke="#EDE6D6" stroke-width="2"/>
      <text x="195" y="139" font-family="sans-serif" font-size="10" font-weight="700" fill="#EDE6D6" text-anchor="middle">INHA</text>
      <text x="285" y="136" font-family="sans-serif" font-size="14" font-weight="800" fill="#EDE6D6" text-anchor="middle">INHA TC</text>
      <text x="285" y="152" font-family="sans-serif" font-size="9" font-weight="600" fill="#93C5FD" text-anchor="middle">FASHION</text>
    </svg>
  `),
  portableMonitor: svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 360">
      <defs>
        <linearGradient id="screen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#3B82F6"/>
          <stop offset="55%" stop-color="#60A5FA"/>
          <stop offset="100%" stop-color="#1D4ED8"/>
        </linearGradient>
      </defs>
      <rect width="480" height="360" fill="#E5E9F0"/>
      <rect x="0" y="275" width="480" height="85" fill="#F8FAFC"/>
      <polygon points="150,70 390,45 412,248 164,262" fill="#1E293B"/>
      <polygon points="160,80 382,58 400,232 172,245" fill="url(#screen)"/>
      <path d="M172 205 Q250 165 320 190 T400 178 L400 232 L172 245 Z" fill="#1E3A8A" opacity="0.45"/>
      <polygon points="48,215 135,205 150,248 64,258" fill="#CBD5E1"/>
      <rect x="195" y="255" width="120" height="22" rx="4" fill="#E2E8F0" stroke="#CBD5E1"/>
      <ellipse cx="355" cy="272" rx="22" ry="11" fill="#334155"/>
    </svg>
  `),
  wrenchSet: svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 360">
      <rect width="480" height="360" fill="#ECEFF4"/>
      <rect x="55" y="45" width="370" height="270" rx="18" fill="#1E293B"/>
      <rect x="72" y="62" width="336" height="236" rx="12" fill="#334155"/>
      <g fill="#E2E8F0" stroke="#94A3B8" stroke-width="2">
        <rect x="96" y="92" width="180" height="18" rx="9"/>
        <circle cx="98" cy="101" r="16"/>
        <circle cx="98" cy="101" r="7" fill="#334155"/>
        <rect x="96" y="138" width="150" height="16" rx="8"/>
        <circle cx="246" cy="146" r="14"/>
        <rect x="96" y="182" width="125" height="14" rx="7"/>
        <circle cx="220" cy="189" r="12"/>
      </g>
      <g fill="#CBD5E1" stroke="#64748B" stroke-width="2">
        <rect x="305" y="92" width="24" height="32" rx="4"/><rect x="336" y="92" width="24" height="32" rx="4"/><rect x="367" y="92" width="24" height="32" rx="4"/>
        <rect x="305" y="136" width="24" height="32" rx="4"/><rect x="336" y="136" width="24" height="32" rx="4"/><rect x="367" y="136" width="24" height="32" rx="4"/>
        <rect x="305" y="180" width="24" height="32" rx="4"/><rect x="336" y="180" width="24" height="32" rx="4"/><rect x="367" y="180" width="24" height="32" rx="4"/>
      </g>
      <rect x="96" y="232" width="295" height="40" rx="8" fill="#0F172A"/>
      <text x="243" y="257" font-family="sans-serif" font-size="14" font-weight="700" fill="#F8FAFC" text-anchor="middle">AVIATION MAINTENANCE 46PCS</text>
    </svg>
  `),
  ipadPencil: svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 360">
      <rect width="480" height="360" fill="#EEF2FF"/>
      <rect x="115" y="38" width="220" height="284" rx="18" fill="#1E293B"/>
      <rect x="127" y="54" width="196" height="252" rx="8" fill="#FFFFFF"/>
      <rect x="145" y="78" width="160" height="20" rx="4" fill="#E0E7FF"/>
      <line x1="145" y1="120" x2="290" y2="120" stroke="#E2E8F0" stroke-width="2"/>
      <line x1="145" y1="148" x2="275" y2="148" stroke="#E2E8F0" stroke-width="2"/>
      <line x1="145" y1="176" x2="285" y2="176" stroke="#E2E8F0" stroke-width="2"/>
      <path d="M150 250 Q195 205 235 235 T300 210" stroke="#4A3AFF" stroke-width="4" fill="none" stroke-linecap="round"/>
      <g transform="translate(362 72) rotate(10)">
        <rect x="0" y="0" width="14" height="215" rx="7" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2"/>
        <polygon points="0,210 14,210 7,232" fill="#94A3B8"/>
      </g>
    </svg>
  `),
  solidworksBook: svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 360">
      <rect width="480" height="360" fill="#F1F5F9"/>
      <rect x="135" y="36" width="210" height="288" rx="10" fill="#DC2626"/>
      <rect x="135" y="36" width="18" height="288" rx="4" fill="#991B1B"/>
      <rect x="172" y="68" width="146" height="62" rx="6" fill="#FFFFFF"/>
      <text x="245" y="96" font-family="sans-serif" font-size="16" font-weight="800" fill="#DC2626" text-anchor="middle">SOLIDWORKS</text>
      <text x="245" y="116" font-family="sans-serif" font-size="11" font-weight="700" fill="#334155" text-anchor="middle">3D CAD 2023</text>
      <polygon points="245,165 295,195 295,248 245,278 195,248 195,195" fill="none" stroke="#FEE2E2" stroke-width="3"/>
      <line x1="245" y1="165" x2="245" y2="278" stroke="#FEE2E2" stroke-width="2"/>
      <line x1="195" y1="195" x2="295" y2="248" stroke="#FEE2E2" stroke-width="2"/>
    </svg>
  `),
};

export const DEPARTMENTS = [
  '전체 학과',
  '항공기계과',
  '컴퓨터정보과',
  '패션디자인과',
  '실내건축과',
  '항공운항과',
  '항공서비스과',
  '기계공학과',
  '전자공학과',
];

export const CATEGORIES = [
  '전체',
  '전공서적/교재',
  '실습기자재/노트북',
  '자취/원룸',
  '의류/잡화',
];

export const ENROLL_CATEGORIES = [
  '전공서적',
  '실습기자재',
  '자취/원룸',
  '의류/잡화',
];

export const CAMPUS_ZONES = [
  '도서관 앞',
  '7호관 로비',
  '학생회관 CU',
  '인하대 후문',
  '정석항공고 버스정류장',
];

export const DETAIL_SAFE_ZONES = [
  '학생회관 1층 로비 (CCTV 설치 구역 / Best)',
  '도서관 앞',
  '7호관 종합관 1층 로비',
  '정석항공고 버스정류장',
];

export const CATEGORY_AVG_PRICES: Record<string, string> = {
  전공서적: '₩15,000 ~ ₩22,000',
  실습기자재: '₩40,000 ~ ₩65,000',
  '자취/원룸': '₩20,000 ~ ₩45,000',
  '의류/잡화': '₩15,000 ~ ₩18,000',
};

export const INITIAL_LISTINGS: Listing[] = [
  {
    id: 'listing-1',
    title: '항공역학 및 실습 3판 (필기없음)',
    price_krw: 18000,
    is_free: false,
    allow_price_offer: true,
    category: '전공서적/교재',
    department: '항공기계과',
    description:
      '항공기계과 2학년 전공 필수 교재입니다. 1학기만 깨끗하게 사용해서 밑줄이나 필기 전혀 없습니다. 7호관 앞 공강 시간에 직거래 원합니다.',
    seller_name: '박*현',
    seller_dept: '항공기계과 22학번',
    seller_manner_score: 4.42,
    seller_verified: true,
    campus_zone: '7호관 앞 직거래',
    preferred_zones: ['7호관 로비', '도서관 앞'],
    urgency_badge: '학우 4명이 찜함',
    status: '판매중',
    chat_count: 2,
    likes_count: 8,
    image_url: PRODUCT_ARTWORKS.aerodynamicsBook,
    image_urls: [PRODUCT_ARTWORKS.aerodynamicsBook, PRODUCT_ARTWORKS.solidworksBook],
    created_at: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
  },
  {
    id: 'listing-2',
    title: '카시오 공학용 계산기 fx-570ES',
    price_krw: 12000,
    is_free: false,
    allow_price_offer: false,
    category: '실습기자재/노트북',
    department: '컴퓨터정보과',
    description:
      '시험 기간에만 몇 번 사용했고 케이스 포함 정상 작동합니다. 건전지 잔량도 넉넉해요. 학생회관 로비에서 바로 넘겨드릴 수 있습니다.',
    seller_name: '컴정_코딩장인',
    seller_dept: '컴퓨터정보과 21학번',
    seller_manner_score: 4.3,
    seller_verified: true,
    campus_zone: '학생회관 로비',
    preferred_zones: ['학생회관 CU', '도서관 앞'],
    urgency_badge: '채팅 3건',
    status: '판매중',
    chat_count: 3,
    likes_count: 5,
    image_url: PRODUCT_ARTWORKS.calculator,
    image_urls: [PRODUCT_ARTWORKS.calculator],
    created_at: new Date(Date.now() - 35 * 60 * 1000).toISOString(),
  },
  {
    id: 'listing-3',
    title: '인하공전 과잠 L사이즈 (상태A+)',
    price_krw: 25000,
    is_free: false,
    allow_price_offer: true,
    category: '의류/잡화',
    department: '패션디자인과',
    description:
      '작년 가을에 2번 입고 드라이클리닝 후 보관만 했습니다. 보풀이나 오염 전혀 없고 L사이즈 넉넉하게 잘 맞습니다.',
    seller_name: '이*연',
    seller_dept: '패션디자인과 23학번',
    seller_manner_score: 4.46,
    seller_verified: true,
    campus_zone: '본관 분수대 앞',
    preferred_zones: ['도서관 앞', '인하대 후문'],
    urgency_badge: null,
    status: '판매중',
    chat_count: 1,
    likes_count: 12,
    image_url: PRODUCT_ARTWORKS.varsityJacket,
    image_urls: [PRODUCT_ARTWORKS.varsityJacket],
    created_at: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'listing-4',
    title: '제우스랩 15.6인치 포터블 모니터',
    price_krw: 65000,
    is_free: false,
    allow_price_offer: true,
    category: '실습기자재/노트북',
    department: '실내건축과',
    description:
      'CAD 작업할 때 서브 모니터로 1학기 동안 잘 썼습니다. C타입 케이블, 마그네틱 커버 모두 드립니다. 불량화소 없습니다.',
    seller_name: '최*준',
    seller_dept: '실내건축과 22학번',
    seller_manner_score: 4.38,
    seller_verified: true,
    campus_zone: '인하대 후문',
    preferred_zones: ['인하대 후문', '정석항공고 버스정류장'],
    urgency_badge: null,
    status: '판매중',
    chat_count: 2,
    likes_count: 7,
    image_url: PRODUCT_ARTWORKS.portableMonitor,
    image_urls: [PRODUCT_ARTWORKS.portableMonitor],
    created_at: new Date(Date.now() - 120 * 60 * 1000).toISOString(),
  },
  {
    id: 'listing-5',
    title: '항공정비 실습용 렌치&소켓 공구세트 풀박스 (실사용 1학기)',
    price_krw: 45000,
    is_free: false,
    allow_price_offer: true,
    category: '실습기자재/노트북',
    department: '항공기계과',
    description:
      '1학년 2학기 항공기계 실습 때 필수 품목입니다. 교수님 지정 규격 맞고요, 누락 피스 없이 깨끗합니다. 7호관이나 학생회관에서 공강 때 직거래 희망해요.',
    seller_name: '정*우',
    seller_dept: '항공기계과 22학번',
    seller_manner_score: 4.45,
    seller_verified: true,
    campus_zone: '학생회관 1층 로비',
    preferred_zones: [
      '학생회관 1층 로비 (CCTV 설치 구역 / Best)',
      '도서관 앞',
      '7호관 종합관 1층 로비',
    ],
    urgency_badge: '현재 6명의 학우가 채팅 중! 이번 주 실습 전 마지막 수량입니다.',
    status: '판매중',
    chat_count: 6,
    likes_count: 14,
    image_url: PRODUCT_ARTWORKS.wrenchSet,
    image_urls: [
      PRODUCT_ARTWORKS.wrenchSet,
      PRODUCT_ARTWORKS.calculator,
      PRODUCT_ARTWORKS.aerodynamicsBook,
      PRODUCT_ARTWORKS.portableMonitor,
    ],
    created_at: new Date(Date.now() - 18 * 60 * 1000).toISOString(),
  },
  {
    id: 'listing-6',
    title: '아이패드 9세대 스그 + 애플펜슬 1세대',
    price_krw: 260000,
    is_free: false,
    allow_price_offer: false,
    category: '실습기자재/노트북',
    department: '컴퓨터정보과',
    description:
      '필기용으로만 사용해서 배터리 효율 좋고 액정 기스 없습니다. 종이질감 필름 부착되어 있고 애플펜슬 1세대 정품 풀구성 포함입니다.',
    seller_name: '컴정_코딩장인',
    seller_dept: '컴퓨터정보과 21학번',
    seller_manner_score: 4.3,
    seller_verified: true,
    campus_zone: '7호관 종합관 1층 로비',
    preferred_zones: ['7호관 로비', '학생회관 CU'],
    urgency_badge: '예약중',
    status: '예약중',
    chat_count: 5,
    likes_count: 19,
    image_url: PRODUCT_ARTWORKS.ipadPencil,
    image_urls: [PRODUCT_ARTWORKS.ipadPencil],
    created_at: new Date(Date.now() - 180 * 60 * 1000).toISOString(),
  },
  {
    id: 'listing-7',
    title: '솔리드웍스 3D CAD 교재 2023판',
    price_krw: 15000,
    is_free: false,
    allow_price_offer: false,
    category: '전공서적/교재',
    department: '항공기계과',
    description:
      '설계 실습 수업 때 사용한 2023년판 솔리드웍스 교재입니다. 예제 파일 CD 포함이며 깔끔합니다.',
    seller_name: '김인하',
    seller_dept: '항공기계과 23학번',
    seller_manner_score: 4.48,
    seller_verified: true,
    campus_zone: '도서관 앞',
    preferred_zones: ['도서관 앞', '7호관 로비'],
    urgency_badge: null,
    status: '거래완료',
    chat_count: 2,
    likes_count: 6,
    image_url: PRODUCT_ARTWORKS.solidworksBook,
    image_urls: [PRODUCT_ARTWORKS.solidworksBook],
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'listing-8',
    title: '카티아(CATIA) V5 입문 및 어셈블리 실습서',
    price_krw: 19000,
    is_free: false,
    allow_price_offer: true,
    category: '전공서적/교재',
    department: '항공기계과',
    description: '김인하 학우가 현재 판매 중인 교재입니다. 상태 A급이고 연습문제 풀이 메모 조금 있습니다.',
    seller_name: '김인하',
    seller_dept: '항공기계과 23학번',
    seller_manner_score: 4.48,
    seller_verified: true,
    campus_zone: '7호관 로비',
    preferred_zones: ['7호관 로비', '학생회관 CU'],
    urgency_badge: null,
    status: '판매중',
    chat_count: 1,
    likes_count: 4,
    image_url: PRODUCT_ARTWORKS.aerodynamicsBook,
    image_urls: [PRODUCT_ARTWORKS.aerodynamicsBook],
    created_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
  },
];

export const INITIAL_USER_PROFILE: UserProfile = {
  id: 'user-202245018',
  student_id: '202245018',
  name: '김인하',
  department: '항공기계과',
  grade_year: '23학번',
  location_text: '재학 중 (인천 미추홀구 용현동)',
  avatar_url: null,
  manner_score: 4.48,
  manner_grade: 'A+',
  manner_percent: 99,
  verified_webmail: true,
  verified_student_id: true,
  praise_tags: [
    { id: 'p1', icon: 'thumbs', label: '공강 시간에 칼같이 나와요', count: 48 },
    { id: 'p2', icon: 'box', label: '실습 장비 설명과 똑같아요', count: 35 },
    { id: 'p3', icon: 'chat', label: '답변이 강의 중에도 빨라요', count: 29 },
    { id: 'p4', icon: 'handshake', label: '쿨거래 장인이에요', count: 21 },
  ],
  sales_count: 18,
  purchase_count: 7,
  liked_listing_ids: ['listing-1', 'listing-5'],
  created_at: new Date().toISOString(),
};

export const INITIAL_CHAT_ROOMS: ChatRoom[] = [
  {
    room_id: 'room-ipad-1',
    listing_id: 'listing-6',
    listing_title: '아이패드 9세대 스그 + 애플펜슬 1세대',
    listing_price: 260000,
    listing_status: '예약중',
    listing_image: PRODUCT_ARTWORKS.ipadPencil,
    partner_name: '컴정_코딩장인',
    partner_dept: '컴퓨터정보과 21학번',
    partner_manner_score: 4.3,
    partner_grade: 'A+ (4.3)',
    matched_slot: '오늘 13:00~14:30',
    unread_count: 0,
    last_message: '[캠퍼스 안심 직거래 약속 확정] 오늘 13:30 · 7호관 종합관 1층 로비',
    last_time: '오전 11:45',
  },
  {
    room_id: 'room-wrench-2',
    listing_id: 'listing-5',
    listing_title: '항공정비 실습용 렌치&소켓 공구세트 풀박스',
    listing_price: 45000,
    listing_status: '판매중',
    listing_image: PRODUCT_ARTWORKS.wrenchSet,
    partner_name: '항공기계과 22학번 정*우',
    partner_dept: '항공기계과 22학번',
    partner_manner_score: 4.45,
    partner_grade: 'A+ (4.45)',
    matched_slot: '오늘 15:00~16:20',
    unread_count: 1,
    last_message: '안녕하세요! 공강 시간 맞으면 학생회관 1층 로비에서 봬요.',
    last_time: '오전 10:20',
  },
];

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-1',
    listing_id: 'listing-6',
    room_id: 'room-ipad-1',
    sender_name: '컴정_코딩장인',
    sender_dept: '컴퓨터정보과 21학번',
    is_me: false,
    message_type: 'text',
    content: '학우님 안녕하세요! 오늘 실습 끝나고 7호관 앞에서 직거래 가능할까요?',
    meta: { date_label: '2026년 11월 24일 (화)' },
    is_read: true,
    created_at: new Date(Date.now() - 40 * 60 * 1000).toISOString(),
  },
  {
    id: 'msg-2',
    listing_id: 'listing-6',
    room_id: 'room-ipad-1',
    sender_name: '김인하',
    sender_dept: '항공기계과 23학번',
    is_me: true,
    message_type: 'text',
    content: '네 학우님! 저 3교시 끝나고 13시 30분에 7호관 1층 로비 자판기 앞에서 봬요!',
    meta: null,
    is_read: true,
    created_at: new Date(Date.now() - 37 * 60 * 1000).toISOString(),
  },
  {
    id: 'msg-3',
    listing_id: 'listing-6',
    room_id: 'room-ipad-1',
    sender_name: '시스템',
    sender_dept: '인하공전 마켓',
    is_me: false,
    message_type: 'appointment',
    content: '오늘 13:30 · 7호관 종합관 1층 로비 · 에스크로 보증금 ₩10,000 설정 완료 (노쇼 방지)',
    meta: {
      time_slot: '오늘 13:30',
      campus_zone: '7호관 종합관 1층 로비',
      deposit_krw: 10000,
    },
    is_read: true,
    created_at: new Date(Date.now() - 35 * 60 * 1000).toISOString(),
  },
  {
    id: 'msg-4',
    listing_id: 'listing-5',
    room_id: 'room-wrench-2',
    sender_name: '항공기계과 22학번 정*우',
    sender_dept: '항공기계과 22학번',
    is_me: false,
    message_type: 'text',
    content: '안녕하세요! 공강 시간 맞으면 학생회관 1층 로비에서 봬요.',
    meta: { date_label: '오늘' },
    is_read: false,
    created_at: new Date(Date.now() - 95 * 60 * 1000).toISOString(),
  },
];

export const INITIAL_REVIEWS: TradeReview[] = [
  {
    id: 'rev-1',
    reviewer_name: '항기_모범생',
    reviewer_dept: '항공기계과 24학번',
    rating: 4.5,
    comment: '교재 상태가 새 책 수준이고 공강 시간 5분 전에 미리 나와주셔서 너무 감사했습니다!',
    item_title: '솔리드웍스 3D CAD 교재 2023판',
    created_at: '3일 전',
  },
  {
    id: 'rev-2',
    reviewer_name: '실내건축_러버',
    reviewer_dept: '실내건축과 23학번',
    rating: 4.5,
    comment: '답변 엄청 빠르고 친절하셔서 기분 좋게 쿨거래했어요.',
    item_title: '제도용 삼각스케일 세트',
    created_at: '2주 전',
  },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'noti-1',
    title: '공강 시간표 매칭 알림',
    body: '컴정_코딩장인님과 오늘 13:00~14:30 공강 시간이 일치합니다.',
    time_label: '방금 전',
    unread: true,
    target_screen: 'chat',
  },
  {
    id: 'noti-2',
    title: '찜한 물품 가격 안내',
    body: '항공정비 실습용 렌치&소켓 공구세트에 6명의 학우가 채팅 중이에요.',
    time_label: '18분 전',
    unread: true,
    target_screen: 'detail',
    listing_id: 'listing-5',
  },
  {
    id: 'noti-3',
    title: '학우 인증 완료',
    body: '인하공전 웹메일(@itc.ac.kr) & 학생증 2중 인증이 유지되고 있습니다.',
    time_label: '1일 전',
    unread: false,
    target_screen: 'profile',
  },
];
