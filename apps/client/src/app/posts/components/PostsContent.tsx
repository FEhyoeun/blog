import Link from 'next/link';
import RetryPosts from '@/components/RetryPosts';
import getSupabaseClient from '@/supabase';
import PostList from '@/components/PostList';

const PAGE_SIZE = 10;

// Quote a single PostgreSQL array element, including punctuation in tag names.
function tagFilter(tag: string) {
  return `{"${tag.replace(/[\\"]/g, character => `\\${character}`)}"}`;
}

export async function getPosts({
  keyword,
  topic,
  requestedPage,
}: {
  keyword: string;
  topic: string;
  requestedPage: number;
}) {
  const page =
    Number.isSafeInteger(requestedPage) &&
    requestedPage > 0 &&
    requestedPage <= 1000000
      ? requestedPage
      : 1;

  function publishedPosts(head = false) {
    let query = getSupabaseClient()
      .from('posts')
      .select('id, title, created_at, tags', { count: 'exact', head })
      .eq('status', 'published');
    if (keyword) {
      // Quote filter values so punctuation cannot alter the OR expression.
      const escaped = keyword.replace(/[\\%_]/g, character => `\\${character}`);
      const pattern = JSON.stringify(`%${escaped}%`);
      query = query.or(
        `title.ilike.${pattern},content.ilike.${pattern},tags.cs.${JSON.stringify(tagFilter(keyword))}`
      );
    }
    if (topic) query = query.contains('tags', tagFilter(topic));
    return query;
  }

  const { data, count, error, status } = await publishedPosts()
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  // PostgREST returns 416 without a count for offsets beyond the last row.
  if (page > 1 && status === 416) {
    const totals = await publishedPosts(true);
    return {
      keyword,
      topic,
      page,
      data: [],
      count: totals.count,
      error: totals.error,
    };
  }
  return { keyword, topic, page, data, count, error };
}

export default function PostsContent({
  keyword,
  topic,
  page,
  data,
  count,
  error,
}: Awaited<ReturnType<typeof getPosts>>) {
  const pageHref = (nextPage: number) => {
    const next = new URLSearchParams();
    if (keyword) next.set('q', keyword);
    if (topic) next.set('topic', topic);
    if (nextPage > 1) next.set('page', String(nextPage));
    return `/posts${next.size ? `?${next}` : ''}`;
  };
  const totalPages = Math.ceil((count || 0) / PAGE_SIZE);
  const start = Math.max(1, Math.min(page - 2, totalPages - 4));
  const pages = Array.from(
    { length: Math.max(0, Math.min(5, totalPages - start + 1)) },
    (_, index) => start + index
  );

  return (
    <div className="page-shell">
      <header className="page-heading">
        <h1>글</h1>
        <p>개발 중 마주친 문제와 배운 것들을 기록합니다.</p>
      </header>
      <form action="/posts" className="post-search" key={`${keyword}:${topic}`}>
        {topic && <input type="hidden" name="topic" value={topic} />}
        <div>
          <label htmlFor="post-keyword">글 검색</label>
          <input
            id="post-keyword"
            type="search"
            name="q"
            defaultValue={keyword}
            placeholder="제목·내용·주제명으로 검색"
          />
        </div>
        <button type="submit" className="ts-button">
          글 찾기
        </button>
      </form>
      {(keyword || topic) && (
        <Link href="/posts" className="text-link inline-block mb-6">
          검색 조건 지우기
        </Link>
      )}
      {error || !data ? (
        <div className="content-state" role="alert">
          <p>글을 불러오지 못했습니다.</p>
          <RetryPosts label="글 다시 불러오기" />
        </div>
      ) : (
        <>
          <p className="text-sm text-gray-500 mb-3" role="status">
            {count}개의 글{topic && ` · 주제: ${topic}`}
          </p>
          {data.length ? (
            <PostList posts={data} />
          ) : (
            <div className="content-state">
              <p>
                {keyword || topic
                  ? '조건에 맞는 글이 없습니다.'
                  : page > 1
                    ? '이 페이지에는 글이 없습니다.'
                    : '아직 발행된 글이 없습니다.'}
              </p>
              {page > 1 && (
                <Link
                  href={pageHref(1)}
                  className="text-link inline-block mt-3"
                >
                  첫 페이지로
                </Link>
              )}
            </div>
          )}
          {totalPages > 1 && (
            <nav className="pagination" aria-label="글 목록 페이지">
              {page > 1 ? (
                <Link href={pageHref(page - 1)} rel="prev">
                  이전
                </Link>
              ) : (
                <span aria-disabled="true">이전</span>
              )}
              <div className="flex gap-1">
                {pages.map(number => (
                  <Link
                    key={number}
                    href={pageHref(number)}
                    aria-label={`${number}페이지`}
                    aria-current={page === number ? 'page' : undefined}
                  >
                    {number}
                  </Link>
                ))}
              </div>
              {page < totalPages ? (
                <Link href={pageHref(page + 1)} rel="next">
                  다음
                </Link>
              ) : (
                <span aria-disabled="true">다음</span>
              )}
            </nav>
          )}
        </>
      )}
    </div>
  );
}
