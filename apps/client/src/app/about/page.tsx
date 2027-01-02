import { shareMetadata } from '../metadata';
import Link from 'next/link';
import ExperienceCard from '@/app/about/components/ExperienceCard';
import {
  personalInfo,
  experiences,
  education,
  certifications,
  contact,
} from '@/mock/about';

export const metadata = shareMetadata({
  title: 'dev.hyoeun',
  description: '어떤 문제를 고민하고 어떻게 일하는지 소개합니다.',
  path: '/about/',
});

export default function AboutPage() {
  return (
    <div className="page-shell">
      <header className="page-heading">
        <h1>소개</h1>
        <p>어떤 문제를 고민하고 어떻게 일하는지 소개합니다.</p>
      </header>
      <div className="profile-sections">
        <section aria-labelledby="intro-title">
          <h2 id="intro-title" className="section-title">
            개발자 김효은
          </h2>
          <div className="space-y-4 text-gray-600 leading-8">
            {personalInfo.introduction.map(line => (
              <p key={line}>{line}</p>
            ))}
          </div>
          <dl className="skill-notes">
            {personalInfo.skills.map(skill => (
              <div key={skill.label}>
                <dt>{skill.label}</dt>
                <dd>{skill.items}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section aria-labelledby="career-title">
          <h2 id="career-title" className="section-title">
            경력
          </h2>
          {experiences.map(exp => (
            <ExperienceCard key={exp.companyName} {...exp}>
              {exp.description.map(item => (
                <p key={item} className="text-gray-600 leading-8">
                  {item}
                </p>
              ))}
            </ExperienceCard>
          ))}
        </section>
        <section aria-labelledby="education-title">
          <h2 id="education-title" className="section-title">
            학력
          </h2>
          {education.map(edu => (
            <div key={edu.school} className="record-row">
              <p className="record-date">{edu.period}</p>
              <div>
                <h3 className="record-title">{edu.school}</h3>
                <p className="text-gray-600">
                  {edu.degree} · {edu.status}
                </p>
              </div>
            </div>
          ))}
        </section>
        <section aria-labelledby="certification-title">
          <h2 id="certification-title" className="section-title">
            자격증
          </h2>
          {certifications.map(certification => (
            <div key={certification.name} className="record-row">
              <p className="record-date">
                발행일:{' '}
                <time dateTime={certification.issuedAt}>
                  {certification.issuedLabel}
                </time>
              </p>
              <div>
                <h3 className="record-title">{certification.name}</h3>
                <p className="text-gray-600">{certification.issuer}</p>
              </div>
            </div>
          ))}
        </section>
        <section aria-labelledby="contact-title">
          <h2 id="contact-title" className="section-title">
            연락처
          </h2>
          <p className="text-gray-600 mb-4">{contact.description}</p>
          <div className="flex flex-wrap gap-6">
            {contact.links.map(link => (
              <Link
                key={link.label}
                href={link.url}
                target={link.external ? '_blank' : undefined}
                rel={link.external ? 'noopener noreferrer' : undefined}
                className="text-link"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
