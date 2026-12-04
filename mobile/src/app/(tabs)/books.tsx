import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { BookCover, Card } from '@/components/bits';
import { Icon } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { T } from '@/components/Text';
import { chaptersFor, qasFor, subjectsFor } from '@/content';
import { bnDigits } from '@/lib/bn';
import { bookLevel, CLASS_LABELS } from '@/lib/classes';
import { useProfile } from '@/lib/store';
import { colors, space } from '@/theme';

export default function Books() {
  const profile = useProfile();
  const level = bookLevel(profile.classId);
  const subjects = subjectsFor(profile.classId, profile.group);

  return (
    <Screen>
      <View style={{ paddingTop: space.lg, gap: 2 }}>
        <T variant="title">আমার বই</T>
        <T variant="small" color={colors.inkMuted}>
          {CLASS_LABELS[profile.classId]}, NCTB পাঠ্যবই
        </T>
      </View>

      {subjects.map((s) => {
        const chapters = chaptersFor(s.id, level);
        const answers = chapters.reduce((n, c) => n + qasFor(c.id).length, 0);
        return (
          <Card key={s.id} onPress={() => router.push(`/subject/${s.id}`)} accessibilityLabel={s.name}>
            <View style={styles.row}>
              <BookCover cover={s.cover} tone={s.tone} size="sm" />
              <View style={{ flex: 1 }}>
                <T variant="label">{s.name}</T>
                <T variant="caption" color={colors.inkMuted}>
                  {chapters.length > 0
                    ? `${bnDigits(chapters.length)}টা অধ্যায়, ${bnDigits(answers)}টা রেডি উত্তর`
                    : 'উত্তর শিগগির যোগ হবে'}
                </T>
              </View>
              <Icon name="forward" color={colors.inkMuted} />
            </View>
          </Card>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
});
