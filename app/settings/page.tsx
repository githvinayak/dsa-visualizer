import type { Metadata } from 'next';
import { SettingsPanel } from '@/components/settings/settings-panel';

export const metadata: Metadata = {
  title: 'Settings',
  description: 'Editor, data and execution settings for DSA Lab.',
};

export default function SettingsPage() {
  return <SettingsPanel />;
}
