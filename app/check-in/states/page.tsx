import { Suspense } from 'react';
import { CheckInStatesView } from '@/components/CheckInStatesView';

export const metadata = {
  title: 'Check-In Result States — CSEC ASTU CP Bootcamp',
};

export default function CheckInStatesPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-surface bg-dot-grid flex items-center justify-center">
          <span className="font-code text-code-md text-on-surface-variant">
            Running tests...
          </span>
        </div>
      }
    >
      <CheckInStatesView />
    </Suspense>
  );
}
