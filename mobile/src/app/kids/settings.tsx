import { ProfilePanel } from '@/components/ProfilePanel';
import { Screen, TopBar } from '@/components/Screen';
import { useStrings } from '@/lib/store';

export default function KidsSettings() {
  const { s } = useStrings();
  return (
    <Screen top={<TopBar label={s.parent} />}>
      <ProfilePanel />
    </Screen>
  );
}
