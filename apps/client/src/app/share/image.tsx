import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import type { Post } from '@shared/shared/types/post';

function shorten(text: string, limit: number) {
  const chars = Array.from(text);
  return chars.length > limit
    ? chars
        .slice(0, limit - 1)
        .join('')
        .trimEnd() + '…'
    : text;
}

export async function shareImage(post?: Pick<Post, 'title' | 'tags'> | null) {
  const font = await readFile(
    join(process.cwd(), 'src/app/share/NanumGothic-Bold.ttf')
  );
  const title = post
    ? shorten(post.title.replace(/\s+/g, ' ').trim(), 54)
    : '만들며 배우고,\n선택을 기록합니다.';
  const tags = post?.tags?.slice(0, 3).join(' · ');

  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          width: '100%',
          height: '100%',
          background: '#fff',
          color: '#242424',
          padding: '76px 96px',
          fontFamily: 'NanumGothic',
          fontWeight: 700,
        }}
      >
        <div style={{ fontSize: 40 }}>dev.hyoeun</div>
        <div
          style={{
            fontSize: title.length > 34 ? 52 : title.length > 22 ? 68 : 88,
            letterSpacing: '-0.04em',
            lineHeight: 1.26,
            display: 'flex',
            flexDirection: 'column',
            wordBreak: 'break-all',
          }}
        >
          {title.split('\n').map(line => (
            <div key={line}>{line}</div>
          ))}
        </div>
        {tags && (
          <div style={{ color: '#666666', fontSize: 32 }}>
            {shorten(tags, 24)}
          </div>
        )}
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [{ name: 'NanumGothic', data: font, weight: 700 }],
      headers: { 'Cache-Control': post ? 'no-store' : 'public, max-age=3600' },
    }
  );
}
