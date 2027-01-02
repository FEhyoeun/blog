'use client';

import { useEffect, useRef } from 'react';
import { useMutation } from '@tanstack/react-query';
import getSupabaseClient from '@/supabase';

export default function PostViews({
  id,
  initialViews,
}: {
  id: string;
  initialViews: number;
}) {
  const incremented = useRef(false);
  const { mutate, data: views } = useMutation({
    mutationFn: async () => {
      const client = getSupabaseClient();
      const { error } = await client.rpc('increment_post_views', {
        p_post_id: Number(id),
      });
      if (error) throw error;

      const { data } = await client
        .from('posts')
        .select('views')
        .eq('id', id)
        .eq('status', 'published')
        .maybeSingle();
      return data?.views;
    },
  });

  useEffect(() => {
    if (incremented.current) return;
    incremented.current = true;
    mutate();
  }, [mutate]);

  return <span>조회수 {(views ?? initialViews).toLocaleString('ko-KR')}</span>;
}
