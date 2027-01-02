import type { Metadata } from 'next';

const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const metadataBase = new URL(
  process.env.SITE_URL ||
    (productionHost ? `https://${productionHost}` : 'http://localhost:3000')
);
if (
  !['http:', 'https:'].includes(metadataBase.protocol) ||
  metadataBase.username ||
  metadataBase.password
) {
  throw new Error('SITE_URL must be an HTTP(S) origin without credentials.');
}

export function shareMetadata({
  title = 'dev.hyoeun',
  description = '개발하며 마주친 문제를 어떻게 풀었는지, 왜 그 기술을 선택했는지 기록합니다.',
  path = '/',
  postId = '',
} = {}): Metadata {
  const image = new URL(postId ? `/share/${postId}/` : '/share/', metadataBase);

  return {
    metadataBase,
    title,
    description,
    openGraph: {
      type: postId ? 'article' : 'website',
      siteName: 'dev.hyoeun',
      locale: 'ko_KR',
      url: new URL(path, metadataBase),
      title,
      description,
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
  };
}
