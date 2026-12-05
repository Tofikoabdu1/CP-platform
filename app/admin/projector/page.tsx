import { ProjectorView } from '@/components/ProjectorView';
import { AdminAuthGuard } from '@/components/AdminAuthGuard';

export const metadata = {
  title: 'Projector View — CSEC ASTU CP Bootcamp',
};

export default function ProjectorPage() {
  return (
    <AdminAuthGuard>
      <ProjectorView />
    </AdminAuthGuard>
  );
}
