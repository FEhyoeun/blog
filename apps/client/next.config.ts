import type { NextConfig } from 'next';
import path from 'node:path';

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.resolve(__dirname, '../..'),
  env: {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  },
  // 카카오톡 등 공유 봇이 첫 HTML head에서 글 정보를 읽을 수 있게 한다.
  htmlLimitedBots: /.*/,
  trailingSlash: true,
};

export default nextConfig;
