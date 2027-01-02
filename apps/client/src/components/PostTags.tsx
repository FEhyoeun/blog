import Link from 'next/link';

export default function PostTags({ tags }: { tags?: string[] }) {
  const topics = [...new Set(tags?.filter(tag => tag?.trim()))];
  if (!topics.length) return null;

  return (
    <ul className="post-tags" aria-label="게시글 태그">
      {topics.map(topic => (
        <li key={topic}>
          <Link
            href={{ pathname: '/posts', query: { topic } }}
            className="post-tag"
            aria-label={`${topic} 태그의 글 보기`}
          >
            {topic}
          </Link>
        </li>
      ))}
    </ul>
  );
}
