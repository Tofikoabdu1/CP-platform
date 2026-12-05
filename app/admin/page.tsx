import { AdminDashboardView } from '@/components/AdminDashboardView';
import { AdminAuthGuard } from '@/components/AdminAuthGuard';

export const metadata = {
  title: 'Admin Dashboard — CSEC ASTU CP Bootcamp',
};

export default function AdminDashboardPage() {
  return (
    <AdminAuthGuard>
      <AdminDashboardView />
    </AdminAuthGuard>
  );
}
