import type { Post } from '@shared/shared/types/post';
import getSupabaseClient from '@/supabase';

export async function getPublishedPost(id: string) {
  if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) return null;

  const { data } = await getSupabaseClient()
    .from('posts')
    .select('title, content, tags')
    .eq('id', id)
    .eq('status', 'published')
    .maybeSingle<Pick<Post, 'title' | 'content' | 'tags'>>();

  return data;
}
