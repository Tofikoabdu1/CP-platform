'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useBootcamp } from '@/lib/bootcamp-store';

export function AdminAuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { isAdminAuthed, isHydrated } = useBootcamp();

  useEffect(() => {
    if (isHydrated && !isAdminAuthed) {
      router.replace('/admin/login');
    }
  }, [isHydrated, isAdminAuthed, router]);

  if (!isHydrated || !isAdminAuthed) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface text-on-surface-variant font-code text-code-md">
        Verifying organizer session...
      </div>
    );
  }

  return <>{children}</>;
}
