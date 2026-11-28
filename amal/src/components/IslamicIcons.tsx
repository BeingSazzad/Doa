import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

interface IconProps {
  size?: number;
  color?: string;
}

/** Calm mosque dome silhouette with crescent finial and arched doorway. */
export function MosqueIcon({ size = 20, color = 'currentColor' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 2.2v2.1" stroke={color} strokeWidth={1.75} strokeLinecap="round" />
      <Path
        d="M5 20.5V12c0-3.3 3-5.6 7-7.7 4 2.1 7 4.4 7 7.7v8.5"
        stroke={color}
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path d="M3 20.5h18" stroke={color} strokeWidth={1.75} strokeLinecap="round" />
      <Path
        d="M9.5 20.5v-4.2a2.5 2.5 0 0 1 5 0v4.2"
        stroke={color}
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/** Open Mushaf / Quran resting on a classic wooden Rehal stand. */
export function QuranRehalIcon({ size = 20, color = 'currentColor' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3.5 6.5c2.7-.8 5.6-.3 8.5 1.8 2.9-2.1 5.8-2.6 8.5-1.8v8.3c-2.7-.7-5.6-.2-8.5 1.7-2.9-1.9-5.8-2.4-8.5-1.7V6.5Z"
        stroke={color}
        strokeWidth={1.75}
        strokeLinejoin="round"
      />
      <Path d="M12 8.3v8.2" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
      <Path d="M7 20.5l10-4M17 20.5l-10-4" stroke={color} strokeWidth={1.75} strokeLinecap="round" />
    </Svg>
  );
}

/** Crescent moon cradling a star (Fasting, Hijri calendar & sacred times). */
export function CrescentMoonStarIcon({ size = 20, color = 'currentColor' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M19.5 14.5A7.8 7.8 0 0 1 9.5 4.5a8 8 0 1 0 10 10Z"
        stroke={color}
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M16.5 4.5v4M14.5 6.5h4"
        stroke={color}
        strokeWidth={1.6}
        strokeLinecap="round"
      />
    </Svg>
  );
}

/** Curated prayer beads loop (Tasbih / Dhikr / Daily Amal). */
export function TasbihBeadsIcon({ size = 20, color = 'currentColor' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="4.2" r="1.45" stroke={color} strokeWidth={1.6} />
      <Circle cx="16.8" cy="6.2" r="1.45" stroke={color} strokeWidth={1.6} />
      <Circle cx="18.8" cy="11" r="1.45" stroke={color} strokeWidth={1.6} />
      <Circle cx="16.8" cy="15.8" r="1.45" stroke={color} strokeWidth={1.6} />
      <Circle cx="7.2" cy="15.8" r="1.45" stroke={color} strokeWidth={1.6} />
      <Circle cx="5.2" cy="11" r="1.45" stroke={color} strokeWidth={1.6} />
      <Circle cx="7.2" cy="6.2" r="1.45" stroke={color} strokeWidth={1.6} />
      <Circle cx="12" cy="17.8" r="1.5" stroke={color} strokeWidth={1.6} />
      <Path d="M12 19.3v2.5" stroke={color} strokeWidth={1.75} strokeLinecap="round" />
    </Svg>
  );
}

/** Classic 8-point Islamic geometric star (Rub el Hizb — ۞) for Asmaul Husna & Tawhid. */
export function RubElHizbIcon({ size = 20, color = 'currentColor' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect
        x="5.5"
        y="5.5"
        width="13"
        height="13"
        rx="1"
        stroke={color}
        strokeWidth={1.6}
      />
      <Rect
        x="5.5"
        y="5.5"
        width="13"
        height="13"
        rx="1"
        transform="rotate(45 12 12)"
        stroke={color}
        strokeWidth={1.6}
      />
      <Circle cx="12" cy="12" r="2" fill={color} />
    </Svg>
  );
}

/** Stylized Kaaba sanctuary cube with Kiswah belt band (Qibla direction). */
export function KaabaIcon({ size = 20, color = 'currentColor' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 3.2 20 7.4v9.2L12 20.8 4 16.6V7.4L12 3.2Z"
        stroke={color}
        strokeWidth={1.75}
        strokeLinejoin="round"
      />
      <Path d="M12 11.6V20.8M4 7.4l8 4.2 8-4.2" stroke={color} strokeWidth={1.6} strokeLinejoin="round" />
      <Path d="M4 10.6l8 4.1 8-4.1" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
    </Svg>
  );
}

/** Traditional Islamic Fanoos lantern (Special Virtuous Deeds). */
export function LanternFanoosIcon({ size = 20, color = 'currentColor' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="3.5" r="1.3" stroke={color} strokeWidth={1.6} />
      <Path
        d="M8 7.5 12 4.8l4 2.7H8Z"
        stroke={color}
        strokeWidth={1.7}
        strokeLinejoin="round"
      />
      <Path
        d="M8 7.5 6.8 14.8 9.2 18h5.6l2.4-3.2L16 7.5"
        stroke={color}
        strokeWidth={1.75}
        strokeLinejoin="round"
      />
      <Path d="M12 10.2v4.3" stroke={color} strokeWidth={1.7} strokeLinecap="round" />
      <Path d="M7.8 20.5h8.4" stroke={color} strokeWidth={1.75} strokeLinecap="round" />
    </Svg>
  );
}

/** Cupped raised hands in supplication (Dua & Etiquette). */
export function DuaHandsIcon({ size = 20, color = 'currentColor' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M11 19v-7.5c0-1.1-.8-2-1.8-2.2L5.5 8.5c-.9-.2-1.5.5-1.5 1.4v4.5c0 2 1.4 3.8 3.4 4.3L11 19Z"
        stroke={color}
        strokeWidth={1.7}
        strokeLinejoin="round"
      />
      <Path
        d="M13 19v-7.5c0-1.1.8-2 1.8-2.2l3.7-.8c.9-.2 1.5.5 1.5 1.4v4.5c0 2-1.4 3.8-3.4 4.3L13 19Z"
        stroke={color}
        strokeWidth={1.7}
        strokeLinejoin="round"
      />
      <Path d="M12 4v2.2M8.8 5l.9 1.6M15.2 5l-.9 1.6" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
    </Svg>
  );
}
