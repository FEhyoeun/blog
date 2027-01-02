import { shareMetadata } from '../metadata';
import PostsContent, { getPosts } from './components/PostsContent';

export const metadata = shareMetadata({
  title: '글 | dev.hyoeun',
  description: '개발하며 마주친 문제와 해결 과정, 기술을 선택한 이유를 기록합니다.',
  path: '/posts/',
});

interface Props {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function BlogPage({ searchParams }: Props) {
  const params = await searchParams;
  const result = await getPosts({
    keyword: typeof params.q === 'string' ? params.q.trim() : '',
    topic: typeof params.topic === 'string' ? params.topic.trim() : '',
    requestedPage: Number(typeof params.page === 'string' ? params.page : '1'),
  });
  return <PostsContent {...result} />;
}
