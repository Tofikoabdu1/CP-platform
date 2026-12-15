import { MentorAuthGuard } from '@/components/MentorAuthGuard';
import { MentorDashboardView } from '@/components/MentorDashboardView';

export const metadata = {
  title: 'Mentor Console — CSEC ASTU CP Bootcamp',
};

export default function MentorPage() {
  return (
    <MentorAuthGuard>
      <MentorDashboardView />
    </MentorAuthGuard>
  );
}
