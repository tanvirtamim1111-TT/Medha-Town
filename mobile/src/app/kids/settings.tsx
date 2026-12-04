import { ProfilePanel } from '@/components/ProfilePanel';
import { Screen, TopBar } from '@/components/Screen';
import { colors } from '@/theme';

export default function KidsSettings() {
  return (
    <Screen background={colors.bgGrouped} top={<TopBar title="অভিভাবক" />}>
      <ProfilePanel />
    </Screen>
  );
}
