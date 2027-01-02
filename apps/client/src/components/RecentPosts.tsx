import RetryPosts from './RetryPosts';
import getSupabaseClient from '@/supabase';
import PostList from '@/components/PostList';

export async function getRecentPosts() {
  return getSupabaseClient()
    .from('posts')
    .select('id, title, created_at, tags')
    .eq('status', 'published')
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .limit(5);
}

export default function RecentPosts({
  result,
}: {
  result: Awaited<ReturnType<typeof getRecentPosts>>;
}) {
  const { data, error } = result;
  if (error)
    return (
      <div className="content-state" role="alert">
        <p>최근 글을 불러오지 못했습니다.</p>
        <RetryPosts label="최근 글 다시 불러오기" />
      </div>
    );
  if (!data?.length)
    return <p className="content-state">아직 발행된 글이 없습니다.</p>;
  return <PostList posts={data} />;
}
