/**
 * Game Guide Hub — Central Game Catalog
 * ---------------------------------------------------------------------------
 * 새로운 게임 가이드를 추가할 때는 아래 GAMES_CATALOG 배열에 객체 1개만
 * 추가하면 메인 허브 카드, 통계, 카테고리 필터, 검색, 빠른 이동 디렉토리가
 * 자동으로 갱신됩니다.
 *
 * [새 게임 추가 템플릿]
 * {
 *   id: 'new-game-slug',
 *   title: '새 게임 이름',
 *   subtitle: 'New Game Title',
 *   genre: '장르 상세 (예: 로그라이크 덱빌딩)',
 *   category: '필터 카테고리 (예: 카드 전략 | 방치형 RPG | 턴제 RPG | 액션)',
 *   status: 'live', // 'live' | 'new' | 'updating' | 'coming-soon'
 *   accent: '#38bdf8',
 *   accentSoft: 'rgba(56, 189, 248, 0.16)',
 *   cover: 'assets/thumbs/new-game-slug.jpg',
 *   coverPosition: 'center', // 선택: 이미지 크롭 기준 (예: 'center 24%')
 *   badgeIcon: '',           // 선택: 정사각형 아이콘 경로 (없으면 badgeText 사용)
 *   badgeText: 'NG',         // badgeIcon이 없을 때 표시할 2글자 이니셜
 *   url: 'new-game-slug/index.html',
 *   storeUrl: 'https://m.onestore.co.kr/v2/ko-kr/app/...', // 선택: 원스토어 다운로드 링크
 *   tagline: '게임의 핵심 매력을 한 줄로 요약',
 *   description: '게임 특징과 가이드에서 확인할 수 있는 내용을 2~3줄로 설명합니다.',
 *   highlights: ['핵심 특징 1', '핵심 특징 2', '핵심 특징 3'],
 *   stats: [
 *     { value: '100종', label: '항목 1' },
 *     { value: '50종', label: '항목 2' },
 *     { value: '10개', label: '항목 3' }
 *   ],
 *   catalogEntries: 100, // 히어로 '총 도감 데이터' 집계에 합산되는 수치
 *   links: [
 *     { label: '게임 소개', href: 'new-game-slug/index.html' },
 *     { label: '도감', href: 'new-game-slug/codex.html', badge: '100' }
 *   ]
 * }
 */

window.HUB_CONFIG = {
  siteName: 'GAME GUIDE HUB',
  siteSub: '공식 게임 가이드 · 도감 포털',
  heroEyebrow: 'OFFICIAL GAME ARCHIVE & STRATEGY PORTAL',
  heroTitle: '모든 게임의 공략과 도감을 한곳에서',
  heroLead:
    '현재 서비스 중인 게임들의 공식 가이드, 전체 도감, 스킬 백과, 던전 공략을 한눈에 탐색하세요. 새로운 타이틀이 출시될 때마다 이곳 중앙 허브에 계속 추가됩니다.',
  heroBg: 'assets/hub-hero.png',
  emblem: 'assets/hub-emblem.png'
};

window.GAMES_CATALOG = [
  {
    id: 'card-of-fantasy2',
    title: '카드오브판타지 2',
    subtitle: 'Card of Fantasy 2',
    genre: '턴제 전략 카드 배틀',
    category: '카드 전략',
    status: 'live',
    accent: '#eab958',
    accentSoft: 'rgba(234, 185, 88, 0.16)',
    cover: 'assets/thumbs/card-of-fantasy2.jpg',
    coverPosition: 'center 24%',
    badgeIcon: 'assets/thumbs/card-of-fantasy2-icon.png',
    badgeText: 'CF',
    url: 'card-of-fantasy2/index.html',
    storeUrl: 'https://m.onestore.co.kr/v2/ko-kr/app/0001006637',
    tagline: '25장의 카드로 완성하는 정통 턴제 전략 배틀',
    description:
      '전투 중 실시간으로 진화하는 유닛과 5대 마스터의 고유 오라를 조합하세요. 695종 카드 도감, 153종 스킬 백과, 150 모험 스테이지와 17개 클래스 카드리그·보스 레이드 공략을 제공합니다.',
    highlights: [
      '25장 덱 전략 빌딩',
      '최대 4단계 실시간 진화',
      '5대 마스터 영웅 오라',
      '11종 보스 레이드 · 투기장'
    ],
    stats: [
      { value: '695종', label: '전체 카드' },
      { value: '153종', label: '전투·마스터 스킬' },
      { value: '150', label: '모험 스테이지' }
    ],
    catalogEntries: 848, // 카드 695 + 스킬 153
    links: [
      { label: '홈 · 소개', href: 'card-of-fantasy2/index.html' },
      { label: '게임 가이드', href: 'card-of-fantasy2/guide.html' },
      { label: '마스터 & 컨텐츠', href: 'card-of-fantasy2/modes.html' },
      { label: '카드 도감', href: 'card-of-fantasy2/cards.html', badge: '695' },
      { label: '스킬 백과', href: 'card-of-fantasy2/skills.html', badge: '153' }
    ]
  },
  {
    id: 'monster-rush',
    title: '몬스터 러시',
    subtitle: 'Monster Rush',
    genre: '전략 수집 · 방치형 RPG',
    category: '방치형 RPG',
    status: 'live',
    accent: '#c084fc',
    accentSoft: 'rgba(192, 132, 252, 0.16)',
    cover: 'assets/thumbs/monster-rush.jpg',
    coverPosition: 'center 35%',
    badgeIcon: 'assets/thumbs/monster-rush-icon.png',
    badgeText: 'MR',
    url: 'monster-rush/index.html',
    storeUrl: 'https://m.onestore.co.kr/v2/ko-kr/app/0001007883',
    tagline: '포지션 보너스 · 30종 태그 시너지 · 2배속 피버 방치형 RPG',
    description:
      '149종의 몬스터를 수집·진화시켜 3인 파티를 완성하세요. 리더·딜러·탱커 포지션 보너스, 3마리 동일 태그 시너지, 피버 고속 전투와 타임스톤 회귀로 무한의 탑과 챔피언 리그를 정복할 수 있습니다.',
    highlights: [
      '리더·딜러·탱커 포지션 보너스',
      '30종 파티 태그 시너지',
      '궁극의 EX 진화 13종',
      '피버 2배속 & 타임스톤 회귀'
    ],
    stats: [
      { value: '149종', label: '수집 몬스터' },
      { value: '30종', label: '태그 시너지' },
      { value: '10+9', label: '월드·열쇠 던전' }
    ],
    catalogEntries: 149,
    links: [
      { label: '게임 소개', href: 'monster-rush/index.html' },
      { label: '몬스터 도감', href: 'monster-rush/monsters.html', badge: '149' },
      { label: '던전 가이드', href: 'monster-rush/dungeons.html', badge: '19' },
      { label: '유물 · 시너지', href: 'monster-rush/systems.html' }
    ]
  },
  {
    id: 'monsters',
    title: '몬스터즈',
    subtitle: 'Monsters',
    genre: '전략 수집 · 턴제 RPG',
    category: '턴제 RPG',
    status: 'live',
    accent: '#fb923c',
    accentSoft: 'rgba(251, 146, 60, 0.16)',
    cover: 'assets/thumbs/monsters.jpg',
    coverPosition: 'center 35%',
    badgeIcon: 'assets/thumbs/monsters-icon.png',
    badgeText: 'MO',
    url: 'monsters/index.html',
    storeUrl: 'https://m.onestore.co.kr/v2/ko-kr/app/0001005965',
    tagline: '야생 포획 · 리더 스킬 · 6대 속성 상성 정통 턴제 RPG',
    description:
      '전투 중 적의 체력을 낮춰 직접 포획하고 1레벨부터 최강으로 육성하는 정통 수집형 턴제 RPG. 6대 속성 상성, 1번 슬롯 리더 스킬 조합, 역할군별 파티 전략 및 11종 영구 유물 정보를 확인하세요.',
    highlights: [
      '체력 비례 야생 몬스터 포획',
      '1번 슬롯 리더 스킬 전략',
      '궁극의 EX 진화 13종',
      '11종 영구 강화 유물'
    ],
    stats: [
      { value: '149종', label: '수집 몬스터' },
      { value: '31종', label: '태그 분류' },
      { value: '10+9', label: '월드·열쇠 던전' }
    ],
    catalogEntries: 149,
    links: [
      { label: '게임 소개', href: 'monsters/index.html' },
      { label: '몬스터 도감', href: 'monsters/monsters.html', badge: '149' },
      { label: '던전 가이드', href: 'monsters/dungeons.html', badge: '19' },
      { label: '성장 · 시스템', href: 'monsters/systems.html' }
    ]
  },
  {
    id: 'murim-manager',
    title: '무림 매니저',
    subtitle: 'Murim Manager',
    genre: '무협 문파 경영 · 전술 시뮬레이션',
    category: '경영 시뮬레이션',
    status: 'live',
    accent: '#4fd1b5',
    accentSoft: 'rgba(79, 209, 181, 0.16)',
    cover: 'assets/thumbs/murim-manager.jpg',
    coverPosition: 'center 28%',
    badgeIcon: 'assets/thumbs/murim-manager-icon.png',
    badgeText: 'MM',
    url: 'murim-manager/index.html',
    storeUrl: 'https://m.onestore.co.kr/v2/ko-kr/app/0000740087',
    tagline: '천하제일 문파의 장문인이 되어 강호의 패권을 쟁취하는 정통 무협 매니저',
    description:
      '구파일방·오대세가·마교가 격돌하는 강호에서 무림인을 영입·육성하고 120종 무공과 2단계 듀얼 전술로 실시간 비무를 지휘하세요. 128개 문파 백과, 이적료 공식, 탐험 모드와 패왕전 공략을 제공합니다.',
    highlights: [
      '문파 경영 · 이적 시장',
      '2단계 듀얼 전술 & 1.5배 상성',
      '9대 계열 120종 무공 비급',
      '탐험 PVE · 천하 패왕전'
    ],
    stats: [
      { value: '120종', label: '무공 비급' },
      { value: '128개', label: '강호 문파' },
      { value: '19주차', label: '정규·승강 시즌' }
    ],
    catalogEntries: 248, // 무공 120 + 문파 128
    links: [
      { label: '게임 소개', href: 'murim-manager/index.html' },
      { label: '입문 가이드', href: 'murim-manager/guide.html' },
      { label: '문파 · 육성', href: 'murim-manager/systems.html' },
      { label: '전투 · 전술', href: 'murim-manager/battle.html' },
      { label: '무공 도감', href: 'murim-manager/skills.html', badge: '120' },
      { label: '문파 백과', href: 'murim-manager/guilds.html', badge: '128' },
      { label: '탐험 모드', href: 'murim-manager/adventure.html', badge: '19' }
    ]
  },
  {
    id: 'graze-storm',
    title: 'GRAZE STORM',
    subtitle: '그레이즈 스톰',
    genre: '탄막 로그라이트 슈팅',
    category: '슈팅',
    status: 'live',
    accent: '#38bdf8',
    accentSoft: 'rgba(56, 189, 248, 0.16)',
    cover: 'assets/thumbs/graze-storm.jpg',
    coverPosition: 'center',
    badgeIcon: 'assets/thumbs/graze-storm-icon.png',
    badgeText: 'GS',
    url: 'graze-storm/index.html',
    storeUrl: 'https://m.onestore.co.kr/v2/ko-kr/app/0001015451',
    tagline: '스칠수록 강해지는 세로형 탄막 로그라이트 슈팅',
    description:
      '적의 탄막을 종이 한 장 차이로 스쳐 지나가 반격 유도탄과 아드레날린 폭주를 이끌어내세요. 13종 플레이어 기체, 17종 레벨업 스킬 시너지, 50개 스테이지와 무한 영역·32종 보스 공략을 제공합니다.',
    highlights: [
      '그레이즈 반격 유도탄',
      '레벨업 3택 로그라이트 빌드',
      '13종 기체 & 격납고 영구 강화',
      '50 스테이지 + 무한 시공'
    ],
    stats: [
      { value: '13종', label: '플레이어 기체' },
      { value: '17종', label: '레벨업 스킬' },
      { value: '32종', label: '네임드 보스' }
    ],
    catalogEntries: 62, // 기체 13 + 스킬 17 + 보스 32
    links: [
      { label: '게임 소개', href: 'graze-storm/index.html' },
      { label: '기체 도감', href: 'graze-storm/ships.html', badge: '13' },
      { label: '스킬 & 강화', href: 'graze-storm/skills.html', badge: '17' },
      { label: '스테이지 & 보스', href: 'graze-storm/stages.html', badge: '100+∞' }
    ]
  },
  {
    id: 'prism-chain',
    title: 'Prism Chain',
    subtitle: '프리즘 체인',
    genre: '로그라이크 체인 퍼즐',
    category: '퍼즐',
    status: 'live',
    accent: '#f472b6',
    accentSoft: 'rgba(244, 114, 182, 0.16)',
    cover: 'assets/thumbs/prism-chain.jpg',
    coverPosition: 'center 42%',
    badgeIcon: 'assets/thumbs/prism-chain-icon.png',
    badgeText: 'PC',
    url: 'prism-chain/index.html',
    storeUrl: 'https://m.onestore.co.kr/v2/ko-kr/app/0001015454',
    tagline: '한붓으로 엮고 고리로 터뜨리는 7×7 8방향 체인 퍼즐',
    description:
      '같은 색 젬을 상하좌우·대각선 8방향으로 연결해 터뜨리고, 4개 이상 닫힌 고리(루프)로 만능 프리즘을 생성하세요. 30초 턴 타이머, 8종 로그라이크 유물, 3종 보스전과 5종 테마팩 가이드를 제공합니다.',
    highlights: [
      '7×7 8방향 한붓그리기',
      '닫힌 고리(루프) & 만능 프리즘',
      '8종 로그라이크 유물 누적',
      '30초 타이머 · 3종 보스전'
    ],
    stats: [
      { value: '7×7', label: '8방향 보드' },
      { value: '8종', label: '로그라이크 유물' },
      { value: '5종', label: '커스텀 테마' }
    ],
    catalogEntries: 16, // 유물 8 + 보스 3 + 테마 5
    links: [
      { label: '게임 소개', href: 'prism-chain/index.html#overview' },
      { label: '기본 규칙', href: 'prism-chain/index.html#rules' },
      { label: '유물 도감', href: 'prism-chain/index.html#relics', badge: '8' },
      { label: '보스전', href: 'prism-chain/index.html#bosses', badge: '3' },
      { label: '테마팩', href: 'prism-chain/index.html#themes', badge: '5' },
      { label: '공략 & FAQ', href: 'prism-chain/index.html#tips' }
    ]
  },
  {
    id: 'dungeon-rush',
    title: 'Dungeon Rush',
    subtitle: '던전 러시',
    genre: '로그라이크 덱빌딩 RPG',
    category: '카드 전략',
    status: 'live',
    accent: '#f87171',
    accentSoft: 'rgba(248, 113, 113, 0.16)',
    cover: 'assets/thumbs/dungeon-rush.jpg',
    coverPosition: 'center 42%',
    badgeIcon: 'assets/thumbs/dungeon-rush-icon.png',
    badgeText: 'DR',
    url: 'dungeon-rush/index.html',
    tagline: '어둠 속 9개 막의 던전을 돌파하는 오프라인 로그라이크 덱빌딩 RPG',
    description:
      '9명의 개성 넘치는 영웅과 전용 카드 풀, 1,098종의 카드와 334종의 유물·포션을 조합해 9개 막의 던전 보스를 격파하세요. 몬스터·상태이상 백과와 10단계 도전 난이도·시련 가이드를 제공합니다.',
    highlights: [
      '9명 영웅 · 전용 덱 아키타입',
      '분기형 9막 던전 탐험',
      '1,098종 카드 & 강화(+) 시너지',
      '334종 유물·포션 · 10단계 시련'
    ],
    stats: [
      { value: '1,098종', label: '수집 카드' },
      { value: '9명 · 9막', label: '영웅 · 던전' },
      { value: '334종', label: '유물 · 포션' }
    ],
    catalogEntries: 1969, // 카드 1,098 + 몬스터 267 + 상태 270 + 유물·포션 334
    links: [
      { label: '게임 소개', href: 'dungeon-rush/index.html' },
      { label: '던전 소개', href: 'dungeon-rush/dungeons.html', badge: '9' },
      { label: '캐릭터 소개', href: 'dungeon-rush/characters.html', badge: '9' },
      { label: '몬스터 소개', href: 'dungeon-rush/monsters.html', badge: '267' },
      { label: '카드 소개', href: 'dungeon-rush/cards.html', badge: '1,098' },
      { label: '상태 소개', href: 'dungeon-rush/statuses.html', badge: '270' },
      { label: '유물 · 포션', href: 'dungeon-rush/relics.html', badge: '334' }
    ]
  }
];
