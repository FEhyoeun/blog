import PostsContent from './components/PostsContent';

interface Props {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function BlogPage({ searchParams }: Props) {
  const params = await searchParams;
  return (
    <PostsContent
      keyword={typeof params.q === 'string' ? params.q.trim() : ''}
      topic={typeof params.topic === 'string' ? params.topic.trim() : ''}
      requestedPage={Number(
        typeof params.page === 'string' ? params.page : '1'
      )}
    />
  );
}
