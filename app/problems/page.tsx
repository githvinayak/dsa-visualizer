import type { Metadata } from 'next';
import { ProblemExplorer } from '@/components/explorer/problem-explorer';

export const metadata: Metadata = {
  title: 'Plan',
  description: 'The 17 patterns from the 8-week pattern-wise DSA plan, in PDF order.',
};

export default async function ProblemsPage({
  searchParams,
}: {
  searchParams: Promise<{ pattern?: string }>;
}) {
  const params = await searchParams;
  return <ProblemExplorer initialPattern={params.pattern} />;
}
