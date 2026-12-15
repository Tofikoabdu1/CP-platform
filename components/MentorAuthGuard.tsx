'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useBootcamp } from '@/lib/bootcamp-store';

export function MentorAuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { isMentorAuthed, isHydrated } = useBootcamp();

  useEffect(() => {
    if (isHydrated && !isMentorAuthed) {
      router.replace('/mentor/login');
    }
  }, [isHydrated, isMentorAuthed, router]);

  if (!isHydrated || !isMentorAuthed) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface text-on-surface-variant font-code text-code-md">
        Verifying mentor session...
      </div>
    );
  }

  return <>{children}</>;
}
