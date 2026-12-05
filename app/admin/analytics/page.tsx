import { AnalyticsView } from '@/components/AnalyticsView';
import { AdminAuthGuard } from '@/components/AdminAuthGuard';

export const metadata = {
  title: 'Analytics — CSEC ASTU CP Bootcamp',
};

export default function AnalyticsPage() {
  return (
    <AdminAuthGuard>
      <AnalyticsView />
    </AdminAuthGuard>
  );
}
