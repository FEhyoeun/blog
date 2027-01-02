import { cache } from 'react';
import type { Post } from '@shared/shared/types/post';
import getSupabaseClient from '@/supabase';

export const getPublishedPost = cache(async (id: string) => {
  if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) return null;

  const { data } = await getSupabaseClient()
    .from('posts')
    .select('title, content, tags, created_at, updated_at, views')
    .eq('id', id)
    .eq('status', 'published')
    .maybeSingle<
      Pick<
        Post,
        'title' | 'content' | 'tags' | 'created_at' | 'updated_at' | 'views'
      >
    >();

  return data;
});
