import type { Metadata } from 'next';
import { StudyGuide } from '@/components/guide/study-guide';

export const metadata: Metadata = {
  title: 'Study plan',
  description: 'Daily study structure, working rules, revision schedule and pattern mastery checklist from the 8-week plan.',
};

export default function GuidePage() {
  return <StudyGuide />;
}
