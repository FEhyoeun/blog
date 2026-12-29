import Link from 'next/link';
import { Post } from '@shared/shared/types/post';
import { parseDatetimeToFormat } from '@shared/shared/utils/dateUtils';

type PostPreview = Pick<Post, 'id' | 'title' | 'created_at' | 'tags'>;

export default function PostList({ posts }: { posts: PostPreview[] }) {
  return (
    <ul className="post-list">
      {posts.map(post => (
        <li key={post.id}>
          <Link href={`/posts/${post.id}`} className="post-entry">
            <time dateTime={post.created_at} className="post-date">
              {parseDatetimeToFormat(post.created_at, 'yyyy.MM.dd')}
            </time>
            <div className="min-w-0">
              <h2 className="post-title">{post.title}</h2>
              {!!post.tags?.length && (
                <p className="post-topics">{post.tags.join(' · ')}</p>
              )}
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
