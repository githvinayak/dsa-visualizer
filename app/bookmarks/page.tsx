import type { Metadata } from 'next';
import { SavedProblems } from '@/components/progress/saved-problems';

export const metadata: Metadata = {
  title: 'Saved problems',
  description: 'Problems you bookmarked in DSA Lab.',
};

export default function BookmarksPage() {
  return <SavedProblems />;
}
