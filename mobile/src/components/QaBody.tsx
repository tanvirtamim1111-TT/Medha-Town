import { useEffect, useState } from 'react';
import { Image, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { T } from '@/components/Text';
import type { QA } from '@/content';
import { useStrings } from '@/lib/store';
import { radius, space } from '@/theme';
import { themed, useTheme } from '@/theme/useTheme';

// প্রশ্নের ভেতরের অংশ, ধরন অনুযায়ী: সৃজনশীলের চার অংশ, বহুনির্বাচনির অপশন, সাধারণ উত্তর, আর ছবি।

/** ইন্টারনেটের ছবি, নিজের মাপের অনুপাতে পুরো চওড়ায় */
export function RemoteImage({ uri, label }: { uri: string; label: string }) {
  const { colors } = useTheme();
  const [ratio, setRatio] = useState(4 / 3);
  useEffect(() => {
    let live = true;
    // ওয়েবে getSize promise ফেরত দেয় না, তাই callback-এর রূপটাই (দুই জায়গাতেই চলে)
    Image.getSize(
      uri,
      (width, height) => {
        if (live && width > 0 && height > 0) setRatio(width / height);
      },
      () => {},
    );
    return () => {
      live = false;
    };
  }, [uri]);
  return (
    <Image
      source={{ uri }}
      accessibilityLabel={label}
      resizeMode="contain"
      style={{ width: '100%', aspectRatio: ratio, borderRadius: radius.md, backgroundColor: colors.white }}
    />
  );
}

/** বহুনির্বাচনির চার অপশন; showAnswer হলে সঠিকটা চিহ্নিত */
export function Options({ qa, showAnswer, onDeep }: { qa: QA; showAnswer: boolean; onDeep?: boolean }) {
  const { colors } = useTheme();
  const styles = useStyles();
  const { s } = useStrings();
  if (!qa.options) return null;
  return (
    <View style={{ gap: 6 }}>
      {qa.options.map((o, i) => {
        const right = showAnswer && qa.correct === i;
        return (
          <View
            key={i}
            style={[styles.option, onDeep && styles.optionDeep, right && styles.optionRight]}
            accessibilityLabel={right ? `${s.chapter.correct}: ${o}` : o}>
            <T variant="bodyMedium" color={right ? colors.deep : onDeep ? colors.onDeep : colors.ink}>
              {s.chapter.marks[i]})
            </T>
            <T variant="body" color={right ? colors.deep : onDeep ? colors.onDeep : colors.ink} style={{ flex: 1 }}>
              {o}
            </T>
            {right ? <Icon name="check" size={18} color={colors.deep} /> : null}
          </View>
        );
      })}
    </View>
  );
}

/** খোলা প্রশ্নের উত্তরের দিক */
export function QaAnswer({ qa }: { qa: QA }) {
  const { colors } = useTheme();
  const styles = useStyles();
  const { s } = useStrings();
  return (
    <View style={{ gap: space.md }}>
      {qa.qImage ? <RemoteImage uri={qa.qImage} label={s.chapter.pictureOf} /> : null}
      {qa.parts ? (
        qa.parts.map((p, i) => (
          <View key={i} style={{ gap: 6 }}>
            <View style={{ flexDirection: 'row', gap: 6 }}>
              <T variant="bodyMedium">{s.chapter.marks[i]}.</T>
              <T variant="bodyMedium" style={{ flex: 1 }}>
                {p.q}
              </T>
            </View>
            {p.a ? (
              <View style={styles.answer}>
                <T variant="body">{p.a}</T>
              </View>
            ) : null}
          </View>
        ))
      ) : qa.options ? (
        <>
          <Options qa={qa} showAnswer />
          {qa.explain ? (
            <View style={styles.answer}>
              <T variant="label" color={colors.ink2}>
                {s.chapter.explain}
              </T>
              <T variant="body">{qa.explain}</T>
            </View>
          ) : null}
        </>
      ) : qa.a ? (
        <View style={styles.answer}>
          <T variant="body">{qa.a}</T>
        </View>
      ) : null}
      {qa.aImage ? <RemoteImage uri={qa.aImage} label={s.chapter.answerPicture} /> : null}
    </View>
  );
}

const useStyles = themed(({ colors }) => ({
  answer: { backgroundColor: colors.mint, borderRadius: radius.lg, padding: 14, gap: 4 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: colors.hairline,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  optionDeep: { borderColor: 'rgba(255,255,255,0.25)' },
  optionRight: { backgroundColor: colors.mint, borderColor: colors.deep },
}));
