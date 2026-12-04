import { ProfilePanel } from '@/components/ProfilePanel';
import { Screen, TopBar } from '@/components/Screen';

export default function KidsSettings() {
  return (
    <Screen top={<TopBar label="অভিভাবক" />}>
      <ProfilePanel />
    </Screen>
  );
}
