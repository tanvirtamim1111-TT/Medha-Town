import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { colors } from '@/theme';

// নিজের আঁকা সরল রেখার আইকন (ডিজাইন ক্যানভাসের আইকনগুলোই)। নতুন আইকন লাগলে এখানে যোগ করুন।
const ICONS = {
  desk: <Path d="M3 12h18M6 12v8M18 12v8M8 12V7h8v5" />,
  book: (
    <>
      <Path d="M3 5c3.5 0 6.5.6 9 2.2C14.5 5.6 17.5 5 21 5v13c-3.5 0-6.5.6-9 2.2C9.5 18.6 6.5 18 3 18z" />
      <Path d="M12 7.2v13" />
    </>
  ),
  chat: <Path d="M4 5h16v11H9l-5 4z" />,
  user: (
    <>
      <Circle cx="12" cy="8" r="4" />
      <Path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
    </>
  ),
  people: (
    <>
      <Circle cx="9" cy="8" r="3.5" />
      <Path d="M3 20c.8-3.5 3-5.5 6-5.5s5.2 2 6 5.5" />
      <Circle cx="17.5" cy="10" r="2.5" />
      <Path d="M16.5 15c2.4 0 4 1.5 4.7 4.5" />
    </>
  ),
  settings: (
    <>
      <Path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
      <Circle cx="15" cy="7" r="2" />
      <Circle cx="9" cy="17" r="2" />
    </>
  ),
  camera: (
    <>
      <Path d="M4 8h3l2-3h6l2 3h3v11H4z" />
      <Circle cx="12" cy="13" r="3.5" />
    </>
  ),
  bulb: <Path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z" />,
  plus: <Path d="M12 5v14M5 12h14" />,
  back: <Path d="M15 5l-7 7 7 7" />,
  forward: <Path d="M9 5l7 7-7 7" />,
  down: <Path d="M6 9l6 6 6-6" />,
  up: <Path d="M18 15l-6-6-6 6" />,
  send: <Path d="M5 12h14M13 6l6 6-6 6" />,
  check: <Path d="M5 12l5 5 9-10" />,
  close: <Path d="M6 6l12 12M18 6L6 18" />,
  lock: (
    <>
      <Rect x="5" y="11" width="14" height="10" rx="2" />
      <Path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </>
  ),
  speaker: (
    <>
      <Path d="M4 9v6h4l5 4V5L8 9z" />
      <Path d="M16.5 9a4 4 0 0 1 0 6" />
    </>
  ),
  sound: (
    <>
      <Path d="M4 9v6h4l5 4V5L8 9z" />
      <Path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11" />
    </>
  ),
  info: (
    <>
      <Circle cx="12" cy="12" r="9" />
      <Path d="M12 11v6M12 7.5v.5" />
    </>
  ),
} as const;

export type IconName = keyof typeof ICONS;

export function Icon({
  name,
  size = 22,
  color = colors.ink,
  strokeWidth = 2,
}: {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
}) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round">
      {ICONS[name]}
    </Svg>
  );
}

/** মেধা টাউনের চিহ্ন: খোলা বই, মাঝে অসীম */
export function Logo({ width = 58, color = colors.onDeepSoft }: { width?: number; color?: string }) {
  return (
    <Svg
      width={width}
      height={(width * 40) / 48}
      viewBox="0 0 48 40"
      fill="none"
      stroke={color}
      strokeWidth={2.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      accessibilityLabel="মেধা টাউন">
      <Path d="M6 6v24c7 0 13 2 18 7" />
      <Path d="M42 6v24c-7 0-13 2-18 7" />
      <Path d="M6 6c4 0 7 .8 9.5 2.4M42 6c-4 0-7 .8-9.5 2.4" strokeWidth={2} />
      <Path d="M24 19c-3-4.6-10-4.6-10 0s7 4.6 10 0 10-4.6 10 0-7 4.6-10 0Z" />
    </Svg>
  );
}
