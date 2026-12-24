import { ProfileNavigation } from '@/components/profile/profile-navigation';

export default function ProfileLayout({ children }: { children: React.ReactNode }) {
  return <><ProfileNavigation />{children}</>;
}
