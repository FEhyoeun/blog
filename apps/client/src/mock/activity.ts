import { Activities } from '@shared/shared/types/activities';

export const activities: Activities[] = [
  {
    id: 1,
    category: 'Project',
    title: '개인 기술 블로그',
    period: '현재 개발 중',
    description:
      '개발 과정에서 얻은 지식과 선택의 이유를 기록하는 개인 기술 블로그입니다. 제품 범위와 문서를 정리하고, AI Agent의 역할·작업 경계·검증 흐름을 실험하며 개발하고 있습니다.',
    skills: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Supabase', 'Turborepo'],
    status: 'In Progress',
    teamSize: 1,
    role: 'All',
    highlights: [
      '기존 구현과 목표의 차이를 살펴보고 제품 범위와 요구사항을 정리하고 있습니다.',
      '기획·디자인·개발·QA의 역할과 작업 경계를 나누고, 문서를 기준으로 AI Agent와 작업하는 방식을 실험합니다.',
      '실제로 내린 설계 판단과 검증 과정을 기술 글로 남기려 합니다.',
    ],
    githubURL: 'https://github.com/FEhyoeun/blog/tree/main/apps/client',
  },
  {
    id: 2,
    category: 'Project',
    title: '블로그 CMS',
    period: '현재 개발 중',
    description:
      '개인 기술 블로그의 글을 작성하고 관리하는 관리자 애플리케이션입니다. Markdown 작성과 미리보기, 초안 저장과 발행 기능을 개발하고 있습니다.',
    skills: ['React.js', 'TypeScript', 'Tailwind CSS', 'Supabase', 'Turborepo'],
    status: 'In Progress',
    teamSize: 1,
    role: 'All',
    highlights: [
      '공개 블로그와 분리된 관리자 화면에서 글을 작성하고 관리합니다.',
      'Markdown 편집과 미리보기, 초안 저장과 발행 흐름을 다룹니다.',
      '작성자 인증과 콘텐츠 관리 기능을 Supabase에 연결합니다.',
    ],
    githubURL: 'https://github.com/FEhyoeun/blog/tree/main/apps/admin',
  },
  {
    id: 4,
    category: 'Community',
    title: '주니어 탤런트 쇼',
    description:
      '주니어들이 발언할 수 있는 팟캐스트를 제작하고 진행했습니다. 주니어-시니어 개발자가 소통하는 활동에도 참여했습니다.',
    skills: ['Podcast', 'Communication', 'Community', 'Leadership'],
    status: 'Completed',
    teamSize: 4,
    role: 'Host & Producer',
    highlights: [
      '주니어 개발자가 자신의 이야기를 나눌 수 있는 모임을 만들고, 팟캐스트를 제작·진행했습니다.',
      '주니어와 시니어 개발자가 만나 고민을 나누는 활동에 참여했습니다.',
    ],
    articleURL:
      'https://velog.io/@june_summer/%EC%A3%BC%EB%8B%88%EC%96%B4-%ED%83%A4%EB%9F%B0%ED%8A%B8-%EC%87%BC-1%EA%B8%B0%EB%A5%BC-%EB%A7%88%EC%B9%98%EA%B3%A0',
  },
  {
    id: 5,
    category: 'Presentation',
    title: '소주콘 발표',
    description:
      '소문난 주니어 콘퍼런스에 연사로 참여해 취준생과 주니어 개발자의 고민 해결 방안을 공유했습니다.',
    skills: ['Public Speaking', 'Career Development', 'Mentoring'],
    status: 'Completed',
    role: 'Speaker',
    highlights: [
      '소문난 주니어 콘퍼런스에 연사로 참여했습니다.',
      '취업 준비생과 주니어 개발자의 고민을 주제로 이야기를 나눴습니다.',
    ],
    imageURLs: ['/images/소주콘.png'],
  },

  {
    id: 6,
    category: 'Community',
    title: '글또 7기',
    description:
      '글쓰는 개발자 모임에 참여해 기술 블로그 작성을 습관화하고 문제 해결 과정을 기록했습니다.',
    skills: ['Technical Writing', 'Blogging', 'Self-Development'],
    status: 'Completed',
    role: 'Member',
    highlights: [
      '글 쓰는 개발자 모임에서 학습한 내용과 문제 해결 과정을 글로 정리했습니다.',
      '글또 7기 활동으로 CDN의 동작과 캐시 갱신을 다룬 글을 작성했습니다.',
    ],
    articleURL:
      'https://velog.io/@june_summer/CDN-%ED%9B%91%EC%96%B4%EB%B3%B4%EA%B8%B0',
  },
  {
    id: 7,
    category: 'Study',
    title: 'Flitto 사내 스터디',
    description:
      'Flitto 재직 중 사내 스터디를 주도하고 학습 내용을 실무에 적용했습니다.',
    skills: ['Leadership', 'Knowledge Sharing', 'Team Building'],
    status: 'Completed',
    teamSize: 5,
    role: 'Member',
    highlights: [
      'Flitto 재직 중 5명이 참여한 사내 스터디를 진행했습니다.',
      'Clean Code, TDD, 웹 성능 최적화, 코어 자바스크립트, 이펙티브 타입스크립트를 학습했습니다.',
      '클로저·커링·프로토타입·클래스 등 학습 주제를 기록으로 남겼습니다.',
    ],
    imageURLs: ['/images/사내스터디1.png', '/images/사내스터디2.png'],
  },
  {
    id: 8,
    category: 'Study',
    title: 'Design Pattern 스터디',
    description:
      'Everex 재직 중 4명이 함께 JavaScript와 React 디자인 패턴을 학습한 사내 스터디입니다.',
    skills: ['Design Patterns', 'React', 'JavaScript', 'Refactoring'],
    status: 'Completed',
    teamSize: 4,
    role: 'Member',
    highlights: [
      'JavaScript와 React 디자인 패턴을 다루는 서적을 함께 읽었습니다.',
      '코드 구조와 리팩터링에 관한 학습을 목적으로 참여했으며, 스터디를 완료했습니다.',
    ],
  },
];
