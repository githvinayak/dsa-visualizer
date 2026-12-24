import type { Metadata } from 'next';
import { SavedProblems } from '@/components/progress/saved-problems';

export const metadata: Metadata = { title: 'Saved problems' };
export default function ProfileSavedPage() { return <SavedProblems />; }
