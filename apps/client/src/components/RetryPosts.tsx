'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';

export default function RetryPosts({ label }: { label: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <button
      className="text-link mt-3"
      disabled={pending}
      onClick={() => startTransition(() => router.refresh())}
    >
      {pending ? '글을 불러오고 있습니다.' : label}
    </button>
  );
}
