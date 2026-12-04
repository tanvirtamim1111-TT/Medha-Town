import { LargeTitle } from '@/components/bits';
import { ProfilePanel } from '@/components/ProfilePanel';
import { Screen } from '@/components/Screen';
import { colors } from '@/theme';

export default function Me() {
  return (
    <Screen background={colors.bgGrouped}>
      <LargeTitle title="আমি" />
      <ProfilePanel />
    </Screen>
  );
}
