import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { useTheme } from '@/theme/useTheme';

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
  bell: <Path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 20.5a2 2 0 0 0 4 0" />,
  globe: (
    <>
      <Circle cx="12" cy="12" r="9" />
      <Path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
    </>
  ),
  star: <Path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z" />,
  share: <Path d="M12 3v12M7.5 7.5L12 3l4.5 4.5M5 13v7h14v-7" />,
  help: (
    <>
      <Circle cx="12" cy="12" r="9" />
      <Path d="M9.5 9.2a2.6 2.6 0 1 1 3.7 2.4c-.7.3-1.2 1-1.2 1.8v.6M12 17.2v.3" />
    </>
  ),
  shield: <Path d="M12 3l8 3v6c0 4.8-3.3 8-8 9.5C7.3 20 4 16.8 4 12V6z" />,
  file: <Path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6" />,
  download: <Path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 20h14" />,
  bookmark: <Path d="M7 3.5h10v17l-5-3.8-5 3.8z" />,
  chart: <Path d="M4 20h16M7 16.5v-4M12 16.5V7.5M17 16.5v-6" />,
  phone: (
    <>
      <Rect x="7" y="3" width="10" height="18" rx="2" />
      <Path d="M11 17.5h2" />
    </>
  ),
  trash: <Path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10 11v5M14 11v5" />,
  text: <Path d="M3.5 18L8 6l4.5 12M5.2 14h5.6M14.5 18l3-7.5 3 7.5M15.6 15.5h3.8" />,
  flag: <Path d="M5.5 21V4M5.5 4.5h12l-2.5 4 2.5 4h-12" />,
  clock: (
    <>
      <Circle cx="12" cy="12" r="9" />
      <Path d="M12 7v5l3.5 2" />
    </>
  ),
  mail: (
    <>
      <Rect x="3" y="5.5" width="18" height="13" rx="2" />
      <Path d="M3.5 7l8.5 6 8.5-6" />
    </>
  ),
} as const;

export type IconName = keyof typeof ICONS;

export function Icon({
  name,
  size = 22,
  color,
  strokeWidth = 2,
}: {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
}) {
  const { colors } = useTheme();
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color ?? colors.ink}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round">
      {ICONS[name]}
    </Svg>
  );
}

/** মেধা টাউনের চিহ্ন: খোলা বই, মাঝে অসীম */
export function Logo({
  width = 48,
  color: colorProp,
  accent: accentProp,
}: {
  width?: number;
  color?: string;
  accent?: string;
}) {
  const { colors } = useTheme();
  const color = colorProp ?? colors.deep;
  const accent = accentProp ?? colors.primary;
  return (
    <Svg width={width} height={width} viewBox="0 0 32 32" fill="none" strokeWidth={2} accessibilityLabel="Medha Town">
      <Path
        d="M3.5 8C3.5 6.9 4.4 6 5.5 6H13.5C14.9 6 16 7.1 16 8.5V25.5C16 24.4 15.1 23.5 14 23.5H5.5C4.4 23.5 3.5 22.6 3.5 21.5V8Z"
        stroke={color}
        strokeLinejoin="round"
      />
      <Path
        d="M28.5 8C28.5 6.9 27.6 6 26.5 6H18.5C17.1 6 16 7.1 16 8.5V25.5C16 24.4 16.9 23.5 18 23.5H26.5C27.6 23.5 28.5 22.6 28.5 21.5V8Z"
        stroke={color}
        strokeLinejoin="round"
      />
      <Path
        d="M11 14.8C11 13.3 12.1 12.2 13.5 12.2C14.8 12.2 15.5 13.5 16 14.8C16.5 16.1 17.2 17.4 18.5 17.4C19.9 17.4 21 16.3 21 14.8C21 13.3 19.9 12.2 18.5 12.2C17.2 12.2 16.5 13.5 16 14.8C15.5 16.1 14.8 17.4 13.5 17.4C12.1 17.4 11 16.3 11 14.8Z"
        stroke={accent}
        strokeLinecap="round"
      />
    </Svg>
  );
}
