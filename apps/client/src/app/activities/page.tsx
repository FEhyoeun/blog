import { shareMetadata } from '../metadata';
import Image from 'next/image';
import { activities } from '@/mock/activity';
import { ActivitiesCategory } from '@shared/shared/types/activities';

export const metadata = shareMetadata({
  title: '프로젝트와 활동 | dev.hyoeun',
  description: '직접 만든 프로젝트와 스터디, 발표, 커뮤니티 활동을 소개합니다.',
  path: '/activities/',
});

const groups: {
  category: ActivitiesCategory;
  title: string;
  description: string;
  id: string;
}[] = [
  {
    category: 'Project',
    title: '프로젝트',
    description: '직접 만들고 운영하며 고민하는 것들입니다.',
    id: 'projects',
  },
  {
    category: 'Study',
    title: '스터디',
    description: '동료들과 책을 읽고 개발 지식을 함께 학습했습니다.',
    id: 'studies',
  },
  {
    category: 'Presentation',
    title: '발표',
    description: '개발자로서 겪은 고민과 경험을 나눴습니다.',
    id: 'talks',
  },
  {
    category: 'Community',
    title: '커뮤니티',
    description: '개발자들과 만나 이야기하고, 배운 것을 글로 남겼습니다.',
    id: 'community',
  },
];

const statusLabels = {
  'In Progress': '진행 중',
  Completed: '완료',
  Planned: '예정',
  'On Hold': '보류',
};
const roleLabels: Record<string, string> = {
  All: '기획·개발',
  'Host & Producer': '기획·진행',
  Speaker: '연사',
  Member: '참여',
};

export default function ActivitiesPage() {
  return (
    <div className="page-shell">
      <header className="page-heading">
        <h1>활동</h1>
        <p>직접 만든 프로젝트와 함께 배우고 나눈 경험을 모았습니다.</p>
      </header>
      <nav className="activity-navigation" aria-label="활동 유형">
        {groups.map(group => (
          <a key={group.id} href={`#${group.id}`}>
            {group.title}
          </a>
        ))}
      </nav>
      <div className="activity-groups">
        {groups.map(group => {
          const entries = activities.filter(
            activity => activity.category === group.category
          );
          if (!entries.length) return null;
          return (
            <section
              key={group.id}
              id={group.id}
              className="activity-group"
              aria-labelledby={`${group.id}-title`}
            >
              <header className="activity-group-heading">
                <h2 id={`${group.id}-title`}>{group.title}</h2>
                <p>{group.description}</p>
              </header>
              <div className="activity-grid">
                {entries.map(activity => (
                  <article key={activity.id} className="activity-card">
                    <header>
                      <div className="activity-card-meta">
                        {activity.category === 'Project' && activity.period ? (
                          <span>{activity.period}</span>
                        ) : (
                          <span>{statusLabels[activity.status]}</span>
                        )}
                      </div>
                      <h3>{activity.title}</h3>
                    </header>
                    <p className="activity-description">
                      {activity.description}
                    </p>
                    <dl className="activity-role">
                      <div>
                        <dt>역할</dt>
                        <dd>{roleLabels[activity.role] || activity.role}</dd>
                      </div>
                      {activity.teamSize && (
                        <div>
                          <dt>참여 인원</dt>
                          <dd>{activity.teamSize}명</dd>
                        </div>
                      )}
                    </dl>
                    {!!activity.highlights?.length && (
                      <div className="activity-contribution">
                        <h4>주요 내용</h4>
                        <ul>
                          {activity.highlights.map(item => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    <p className="activity-skills">
                      {activity.skills.join(' · ')}
                    </p>
                    {!!activity.imageURLs?.length && (
                      <details className="activity-details">
                        <summary>
                          활동 자료 보기
                          <span className="sr-only">: {activity.title}</span>
                        </summary>
                        <div className="activity-media">
                          {activity.imageURLs.map((url, index) => (
                            <Image
                              key={url}
                              src={url}
                              alt={`${activity.title} 활동 자료 ${index + 1}`}
                              width={800}
                              height={600}
                              sizes="(max-width: 720px) calc(100vw - 80px), 360px"
                              className="w-full h-auto"
                            />
                          ))}
                        </div>
                      </details>
                    )}
                    {(activity.githubURL ||
                      activity.liveURL ||
                      activity.articleURL) && (
                      <div className="activity-links">
                        {activity.githubURL && (
                          <a
                            className="text-link"
                            href={activity.githubURL}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            소스 코드
                            <span className="sr-only">
                              : {activity.title} (새 탭)
                            </span>
                          </a>
                        )}
                        {activity.liveURL && (
                          <a
                            className="text-link"
                            href={activity.liveURL}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            서비스 보기
                            <span className="sr-only">
                              : {activity.title} (새 탭)
                            </span>
                          </a>
                        )}
                        {activity.articleURL && (
                          <a
                            className="text-link"
                            href={activity.articleURL}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            관련 글
                            <span className="sr-only">
                              : {activity.title} (새 탭)
                            </span>
                          </a>
                        )}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
