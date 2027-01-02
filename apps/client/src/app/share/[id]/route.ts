import { redirect } from 'next/navigation';
import { shareImage } from '../image';
import { getPublishedPost } from '../post';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const post = await getPublishedPost(id);
  if (!post) redirect('/share/');
  return shareImage(post);
}
