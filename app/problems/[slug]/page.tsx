import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProblem, problems } from '@/lib/problems/registry';
import { Playground } from '@/components/playground/playground';

export function generateStaticParams() {
  return problems.map((problem) => ({ slug: problem.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const problem = getProblem(slug);
  if (!problem) return { title: 'Problem not found' };
  return {
    title: `${problem.title} · playground`,
    description: problem.summary,
  };
}

export default async function ProblemPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const problem = getProblem(slug);
  if (!problem) notFound();
  return <Playground slug={slug} />;
}
