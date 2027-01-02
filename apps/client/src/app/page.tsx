import Link from 'next/link';
import RecentPosts, { getRecentPosts } from '@/components/RecentPosts';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const recent = await getRecentPosts();
  return (
    <div className="page-shell">
      <section className="home-intro" aria-labelledby="home-title">
        <h1 id="home-title">
          만들며 배우고,
          <br />
          선택을 기록합니다.
        </h1>
        <p>
          프론트엔드 개발자 김효은입니다.
          <br />
          개발하며 마주친 문제와 고민, 직접 만들고 배우며 바뀐 생각을 나눕니다.
        </p>
        <Link href="/about" className="text-link">
          조금 더 알아보기
        </Link>
      </section>
      <section aria-labelledby="recent-title">
        <div className="section-heading">
          <h2 id="recent-title">최근 글</h2>
          <Link href="/posts" className="text-link">
            전체 글 보기
          </Link>
        </div>
        <RecentPosts result={recent} />
      </section>
    </div>
  );
}
