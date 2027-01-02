import { fromMarkdown } from 'mdast-util-from-markdown';
import { toString } from 'mdast-util-to-string';
import { shareMetadata } from '../../metadata';
import { getPublishedPost } from '../../share/post';

function excerpt(content: string) {
  const paragraphs = fromMarkdown(content).children
    .filter(node => node.type === 'paragraph')
    .map(node => toString(node, { includeHtml: false, includeImageAlt: false }));
  const text = paragraphs.join(' ').replace(/\s+/g, ' ').trim();
  const characters = Array.from(text);
  return characters.length > 120
    ? characters.slice(0, 119).join('').trimEnd() + '…'
    : text;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const post = await getPublishedPost(id);
  if (!post) return { ...shareMetadata(), robots: { index: false } };

  return shareMetadata({
    title: `${post.title} | dev.hyoeun`,
    description: excerpt(post.content) || undefined,
    path: `/posts/${id}/`,
    postId: id,
  });
}

export default function PostLayout({ children }: { children: React.ReactNode }) {
  return children;
}
