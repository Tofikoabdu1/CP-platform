import { Suspense } from 'react';
import { StudentCheckInView } from '@/components/StudentCheckInView';

export const metadata = {
  title: 'Student Check-In — CSEC ASTU CP Bootcamp',
};

export default function StudentCheckInPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-surface bg-dot-grid center-glow flex items-center justify-center">
          <span className="font-code text-code-md text-on-surface-variant">
            Loading check-in...
          </span>
        </div>
      }
    >
      <StudentCheckInView />
    </Suspense>
  );
}
