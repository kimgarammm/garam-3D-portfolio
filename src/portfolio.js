export const projects = [
  {
    label: "복지위기 알림",
    company: "사회보장원",
    title: "복지위기 알림 서비스 고도화",
    start: "2026.09",
    end: "진행 중",
    role: "풀스택 개발 · 설계부터 DB와 백엔드 서비스까지 단독 수행",
    stack: "Java, Spring Framework, JSP, jQuery, MyBatis, PostgreSQL, REST API, Android WebView",
    work: [
      "표준 접수용 REST API와 공통 데이터 인터페이스를 설계하고 개발했습니다.",
      "JSON과 여러 이미지를 받아 첨부파일 검증, ZIP 저장, 트랜잭션 보상 처리를 구현했습니다.",
      "개인정보 AES 암·복호화, 표준 오류와 중복 접수 처리 모듈을 만들었습니다.",
      "간편인증 회원가입 과정과 인증 결과 검증 기능을 개발했습니다."
    ]
  },
  {
    label: "돌봄 통합지원",
    company: "사회보장원",
    title: "돌봄 통합지원정보시스템 구축",
    start: "2026.04",
    end: "2026.09",
    role: "풀스택 개발 · 설계부터 DB와 백엔드 서비스까지 단독 수행",
    stack: "eSBuilder, Java, Spring, MyBatis, Oracle",
    work: [
      "내부 포털에서 제공기관을 등록하고 영업 상태와 기관 정보를 관리하는 기능을 개발했습니다.",
      "외부 포털에 서비스 기록 등록 기능을 구현했습니다.",
      "eSBuilder 화면부터 Oracle DB 설계·생성 및 쿼리 작성, Java·Spring·MyBatis 서비스 구현까지 맡았습니다."
    ]
  },
  {
    label: "통합장비관리",
    company: "해양경찰청",
    title: "차세대 통합장비관리시스템 구축",
    start: "2026.02",
    end: "2026.03",
    role: "프론트엔드 개발",
    stack: "React, TypeScript, AG Grid, Zod",
    work: [
      "기존 장비 관리 체계를 웹 기반 차세대 시스템으로 개편했습니다.",
      "React와 AG Grid로 대규모 장비 데이터의 렌더링과 처리 성능을 개선했습니다.",
      "Zod를 도입해 실행 중에도 데이터 형식과 값의 유효성을 검사했습니다."
    ]
  },
  {
    label: "철도 혼잡도",
    company: "한국철도공사",
    title: "철도 혼잡도 관리 시스템 구축",
    start: "2025.08",
    end: "2026.01",
    role: "프론트엔드 개발 · 관제 대시보드 100% · 관리자 페이지 30%",
    stack: "Next.js, OpenLayers, Module.scss, Docker, Nginx, NCLOUD, Zod",
    work: [
      "OpenLayers 지도에 노선과 역, 구간별 혼잡도를 표시하는 관제 대시보드를 단독 개발했습니다.",
      "방면별 실시간 열차 운행 정보와 차량별·역별 혼잡도 통계를 시각화했습니다.",
      "Zod로 데이터 유효성을 검증했습니다.",
      "Next.js 앱을 Docker로 묶고 Nginx 리버스 프록시와 로드 밸런서를 구성해 NCLOUD 배포 파이프라인을 구축했습니다."
    ]
  },
  {
    label: "차세대 올바로",
    company: "한국환경공단",
    title: "차세대 올바로 시스템 구축",
    start: "2024.07",
    end: "2025.07",
    role: "프론트엔드 개발 · 기여도 40%",
    stack: "React, TypeScript, Zustand, Vite, Module.scss, WebtoB",
    work: [
      "행정안전부 간편인증과 SignKorea 인증서 모듈을 연동해 대국민 서비스의 인증 절차를 구현했습니다.",
      "IBSheet를 커스터마이징해 대용량 데이터를 처리하는 반응형 테이블을 구현했습니다."
    ]
  },
  {
    label: "스마트패스",
    company: "인천공항",
    title: "스마트패스 여객흐름관리시스템 웹 전환",
    start: "2024.05",
    end: "2025.03",
    role: "프로그램 분석·설계 50% · 프론트엔드 개발 100%",
    stack: "React, TypeScript, Recoil, Vite, Tailwind CSS, Web Serial API",
    work: [
      "Web Serial API와 외부 SDK로 여권 리더기, 바코드 스캐너, 서명 패드를 브라우저에 직접 연결했습니다.",
      "mkcert로 로컬 개발 환경에 HTTPS를 적용해 하드웨어 연동에 필요한 통신 조건을 갖췄습니다.",
      "터치스크린용 가상 키보드를 개발하고 입력 로직을 커스텀 훅으로 모듈화했습니다."
    ]
  },
  {
    label: "무공해차 플랫폼",
    company: "환경공단",
    title: "무공해차 통합누리집 빅데이터 플랫폼 개발",
    start: "2024.03",
    end: "2024.10",
    role: "관리자 프론트엔드 개발 100%",
    stack: "React, TypeScript, Redux, Tailwind CSS, Vite, Docker, Nginx",
    work: [
      "Vite를 도입하고 개발·배포 환경을 분리해 번들링 속도와 빌드 과정을 개선했습니다.",
      "세션 스토리지에 테마 설정을 저장하는 다크 모드를 구현했습니다.",
      "Nginx 이미지를 기반으로 Docker 컨테이너 배포 환경을 구축했습니다."
    ]
  },
  {
    label: "수화물 추적",
    company: "인천공항본부세관",
    title: "우범수화물 추적 시스템 유지보수",
    start: "2024.01",
    end: "2024.02",
    role: "프론트엔드 개발 100%",
    stack: "React, TypeScript, Less, AntD, CentOS, SELinux",
    work: [
      "OpenLayers 지도 서비스에 실시간 화물 위치 시각화와 알림 기능을 추가했습니다.",
      "CentOS·SELinux 환경에서 Nginx 설정을 최적화해 안정적인 운영을 지원했습니다."
    ]
  },
  {
    label: "Remote.Viewer",
    company: "DTrix",
    title: "Remote.Viewer · 웹 기반 원격 제어 솔루션",
    start: "2023.11",
    end: "2023.12",
    role: "프론트엔드 개발 100%",
    stack: "Electron, Next.js, TypeScript, WebSocket, noVNC",
    work: [
      "Electron으로 웹 서비스를 설치형 데스크톱 앱으로 확장했습니다.",
      "WebSocket과 noVNC로 키보드·마우스 이벤트 전송, 클립보드 공유와 멀티 모니터 전환을 구현했습니다.",
      "외부 설정 파일로 앱을 다시 빌드하지 않고 서버 주소를 바꿀 수 있게 했습니다."
    ]
  },
  {
    label: "금융보안관제",
    company: "금융보안원",
    title: "금융보안관제센터 종합상황실 시스템 교체",
    start: "2023.09",
    end: "2023.11",
    role: "관리자 프론트엔드 개발 100%",
    stack: "React, TypeScript, Recoil, Styled-Components, Webpack",
    work: [
      "Fetch 기반 API 호출을 커스텀 훅으로 추상화해 여러 화면에서 재사용할 수 있게 했습니다.",
      "드래그 앤 드롭으로 위젯을 등록·삭제하거나 순서를 바꾸는 대시보드를 개발했습니다."
    ]
  },
  {
    label: "화성 e다모아",
    company: "화성 e다모아",
    title: "화성 e다모아 플랫폼 마이그레이션",
    start: "2023.04",
    end: "2024.04",
    role: "프론트엔드 개발 70%",
    stack: "React, TypeScript, React Query, Naver Map, ECharts",
    work: [
      "JSP 기반 서비스를 React로 전환하고 웹 서버와 WAS를 분리했습니다.",
      "React Query로 데이터 캐싱과 비동기 상태 관리를 개선했습니다.",
      "네이버 지도 마커·클러스터링과 ECharts 차트를 공통 컴포넌트로 개발했습니다."
    ]
  },
  {
    label: "Streamer",
    company: "DTrix",
    title: "Streamer 솔루션 유지보수",
    start: "2023.03",
    end: "2023.04",
    role: "프론트엔드 개발",
    stack: "React, TypeScript, WebRTC, AntD",
    work: [
      "JWT를 이용한 계정 관리 기능을 추가했습니다."
    ]
  },
  {
    label: "지역 자원 정보",
    company: "경기도 교육청",
    title: "지역 자원 정보 시스템 유지보수",
    start: "2023.02",
    end: "2024.04",
    role: "프론트엔드 개발",
    stack: "React, TypeScript, Chart.js, Jenkins, Docker",
    work: [
      "사내 Jenkins를 구축하고 CI/CD 파이프라인을 자동화해 유지보수했습니다.",
      "차트를 이용한 데이터 시각화를 개발하고 유지보수했습니다."
    ]
  }
]

export const skills = [
  [
    "언어",
    "TypeScript, JavaScript (ES6+), HTML5, CSS3"
  ],
  [
    "프레임워크·라이브러리",
    "React, Next.js, Electron, Redux, Zustand, Recoil, React Query, AG Grid, Zod"
  ],
  [
    "시각화·실시간 통신",
    "OpenLayers, Naver Map, ECharts, Chart.js, WebSocket, WebRTC, Web Serial API, noVNC"
  ],
  [
    "스타일링",
    "Tailwind CSS, Styled-Components, Module.scss, Less, AntD"
  ],
  [
    "백엔드",
    "Java, Spring, eGovFrame(전자정부 표준프레임워크), MyBatis, Oracle, eSBuilder"
  ],
  [
    "빌드·배포",
    "Vite, Webpack, Docker, Nginx, Jenkins, NCLOUD, WebtoB"
  ]
]

export const strengths = [
  [
    "실시간 관제 시각화",
    "OpenLayers 지도에 노선과 역, 열차 혼잡도를 실시간으로 표시하는 관제 대시보드를 단독 개발했습니다."
  ],
  [
    "하드웨어·디바이스 연동",
    "Web Serial API와 SDK로 여권 리더기·스캐너·서명 패드를 연결하고 WebSocket과 noVNC로 원격 제어를 구현했습니다."
  ],
  [
    "React·TypeScript",
    "여러 도메인의 프로젝트에서 React와 TypeScript를 사용해 SPA부터 Next.js의 서버 렌더링까지 구현했습니다."
  ],
  [
    "상태 관리 설계",
    "프로젝트에 맞춰 Redux, Zustand, Recoil, React Query를 선택하고 공통 로직을 커스텀 훅으로 분리했습니다."
  ],
  [
    "웹 성능 최적화·배포",
    "Vite와 Webpack으로 번들을 최적화하고 Docker, Nginx, Jenkins를 활용한 CI/CD 환경을 구축했습니다."
  ],
  [
    "백엔드 개발",
    "전자정부 표준프레임워크 기반 Java·MyBatis·Oracle 환경에서 서비스 로직과 데이터 처리를 개발했습니다."
  ],
  [
    "외부 시스템 연계",
    "REST API, 행정안전부 간편인증, SignKorea 전자서명 모듈과 외부 SDK를 서비스에 통합했습니다."
  ]
]

export const sections = [
  { key: 'career', name: '경력사항' },
  { key: 'skills', name: '기술 스택' },
  { key: 'strengths', name: '핵심 역량 요약' },
]
