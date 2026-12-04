import { View } from 'react-native';

import { ProfilePanel } from '@/components/ProfilePanel';
import { Screen } from '@/components/Screen';

export default function Me() {
  return (
    <Screen>
      <View style={{ paddingTop: 22 }}>
        <ProfilePanel />
      </View>
    </Screen>
  );
}
