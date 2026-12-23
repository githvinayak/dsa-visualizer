import type { Metadata } from 'next';
import { ProgressDashboard } from '@/components/progress/progress-dashboard';

export const metadata: Metadata = {
  title: 'Progress',
  description: 'Your solved problems, topic coverage and study activity.',
};

export default function ProgressPage() {
  return <ProgressDashboard />;
}
