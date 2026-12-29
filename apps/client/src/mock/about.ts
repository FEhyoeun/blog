export const personalInfo = {
  introduction: [
    'React와 TypeScript를 중심으로 제품을 개발해온 프론트엔드 개발자 김효은입니다.',
    '복잡한 요구사항과 레거시의 맥락을 살피고, 다음 변경에 대응할 수 있는 구조를 만드는 데 관심이 있습니다.',
    '요구사항이 모호할 때는 관련 직군과 기준을 맞추고, 결정된 내용을 함께 확인할 수 있도록 기록합니다.',
    '이곳에는 개발하며 마주친 문제와 선택의 이유, 직접 만들고 배우며 바뀐 생각을 남깁니다.',
  ],
  skills: [
    { label: '주로 사용하는 기술', items: 'React · TypeScript · Next.js' },
    {
      label: '함께 사용해온 도구',
      items: 'TanStack Query · React Hook Form · XState · Tailwind CSS',
    },
    {
      label: '그 밖의 개발 경험',
      items: 'Vue · Nuxt · Redux Toolkit · Jest · Storybook',
    },
  ],
};

export const experiences = [
  {
    role: 'Frontend Developer',
    companyName: 'Everex',
    startDate: '2023.12',
    endDate: '2025.11',
    description: [
      'AI 기반 재활 SaaS의 프론트엔드를 개발했습니다. 데이터 구조와 복잡한 화면 흐름을 정리하고, 레거시를 점진적으로 개선했습니다.',
    ],
  },
  {
    role: 'Frontend Developer',
    companyName: 'Flitto',
    startDate: '2022.06',
    endDate: '2023.08',
    description: [
      '언어 데이터·번역 서비스의 웹을 개발했습니다. 기존 서비스와 신규 웹이 공존하는 환경에서 화면과 인증 흐름을 이전하고, 다국어 URL과 SEO 구조를 정비했습니다.',
    ],
  },
  {
    role: 'Frontend Developer',
    companyName: 'Coinvest',
    startDate: '2021.08',
    endDate: '2022.05',
    description: [
      '거래·결제 서비스의 프론트엔드를 개발했습니다. 서비스 운영을 위한 관리자 화면과 메시지 기능을 구현했습니다.',
    ],
  },
];

export const education = [
  {
    degree: '컴퓨터과학과',
    school: '한국방송통신대학교',
    period: '2025.03 - 2027.02 (예정)',
    status: '졸업 예정',
  },
  {
    degree: 'SW 응용소프트웨어 과정',
    school: '교육과정',
    period: '2020.03 - 2020.09',
    status: '과정 이수',
  },
  {
    degree: '심리학과',
    school: '영남대학교',
    period: '2011.03 - 2015.08',
    status: '학사 졸업',
  },
];

export const certifications = [
  {
    name: '정보처리기사',
    issuer: '한국산업인력공단(HRD Korea)',
    issuedAt: '2026-12',
    issuedLabel: '2026년 12월',
  },
];

export const contact = {
  description:
    '프로젝트 제안이나 협업에 관심이 있으시다면 언제든 연락해주세요!',
  links: [
    {
      label: 'LinkedIn',
      url: 'https://www.linkedin.com/in/fehyoeun/',
      external: true,
    },
    {
      label: 'Email',
      url: 'mailto:khyoeun92@gmail.com',
      external: false,
    },
  ],
};
