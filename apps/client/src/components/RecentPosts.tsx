'use client';

import { useQuery } from '@tanstack/react-query';
import getSupabaseClient from '@/supabase';
import PostList from '@/components/PostList';

export default function RecentPosts() {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['recent-posts'],
    queryFn: async () => {
      const { data, error } = await getSupabaseClient()
        .from('posts')
        .select('id, title, created_at, tags')
        .eq('status', 'published')
        .order('created_at', { ascending: false })
        .order('id', { ascending: false })
        .limit(5);
      if (error) throw error;
      return data;
    },
  });

  if (isPending)
    return (
      <p className="content-state" role="status">
        최근 글을 불러오고 있습니다.
      </p>
    );
  if (isError)
    return (
      <div className="content-state" role="alert">
        <p>최근 글을 불러오지 못했습니다.</p>
        <button className="text-link mt-3" onClick={() => refetch()}>
          최근 글 다시 불러오기
        </button>
      </div>
    );
  if (!data?.length)
    return <p className="content-state">아직 발행된 글이 없습니다.</p>;
  return <PostList posts={data} />;
}
