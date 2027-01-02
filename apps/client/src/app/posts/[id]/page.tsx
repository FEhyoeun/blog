import { getPublishedPost } from '../../share/post';
import PostViews from './PostViews';
import { parseDatetimeToFormat } from '@shared/shared/utils/dateUtils';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import { remarkPostFormatting } from '@shared/shared/utils/postMarkdown';
import remarkGfm from 'remark-gfm';

interface Props {
  params: Promise<{ id: string }>;
}

export const dynamic = 'force-dynamic';

export default async function BlogDetailPage({ params }: Props) {
  const { id } = await params;
  const post = await getPublishedPost(id);

  if (!post) {
    return (
      <div className="page-shell reading-page">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            포스트를 불러올 수 없습니다
          </h1>
          <Link
            href="/posts"
            className="text-blue-600 hover:text-blue-800 underline"
          >
            포스트 목록으로 돌아가기
          </Link>
        </div>
      </div>
    );
  }

  return (
    <article className="page-shell reading-page">
      {/* 뒤로가기 버튼 */}
      <div className="mb-8">
        <Link
          href="/posts"
          className="inline-flex items-center text-gray-600 hover:text-gray-900 transition-colors"
        >
          <svg
            className="w-4 h-4 mr-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          포스트 목록으로
        </Link>
      </div>

      {/* 포스트 헤더 */}
      <header className="mb-8">
        <h1 className="article-title">{post.title}</h1>

        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center text-gray-600 text-sm">
            <time>
              {parseDatetimeToFormat(post.updated_at || post.created_at)}
            </time>
            <span className="mx-2">•</span>
            <PostViews key={id} id={id} initialViews={post.views} />
          </div>

          {post.tags && post.tags.length > 0 && (
            <div className="flex flex-wrap gap-x-3 gap-y-1">
              {post.tags.map(tag => (
                <span key={tag} className="text-sm text-gray-500 break-words">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* 포스트 내용 */}
      <div className="prose prose-lg max-w-none markdown-content">
        <ReactMarkdown remarkPlugins={[remarkGfm, remarkPostFormatting]}>
          {post.content}
        </ReactMarkdown>
      </div>

      {/* 푸터 */}
      <footer className="mt-12 pt-8 border-t border-gray-200">
        <div className="text-center">
          <Link href="/posts" className="text-link">
            포스트 목록으로
          </Link>
        </div>
      </footer>
    </article>
  );
}
