import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';

export function MosqueHeroArtwork() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox="0 0 400 210" preserveAspectRatio="xMidYMid slice">
        <Defs>
          <LinearGradient id="skyGrad" x1="0" y1="0" x2="0.85" y2="1">
            <Stop offset="0" stopColor="#093B2A" />
            <Stop offset="0.52" stopColor="#12583F" />
            <Stop offset="0.85" stopColor="#8E793B" />
            <Stop offset="1" stopColor="#D1A64E" />
          </LinearGradient>
          <LinearGradient id="sunGlow" x1="0.5" y1="0" x2="0.5" y2="1">
            <Stop offset="0" stopColor="#FFE082" stopOpacity="0.65" />
            <Stop offset="1" stopColor="#D1A64E" stopOpacity="0" />
          </LinearGradient>
        </Defs>

        {/* Dusk / Golden Hour Sky */}
        <Rect x="0" y="0" width="400" height="210" fill="url(#skyGrad)" />

        {/* Subtle warm sun halo behind domes */}
        <Circle cx="288" cy="128" r="78" fill="url(#sunGlow)" />

        {/* Crescent Moon */}
        <Path
          d="M324 38 A14 14 0 1 0 338 56 A11 11 0 1 1 324 38 Z"
          fill="#F9E7A8"
          opacity="0.92"
        />
        {/* Tiny Stars */}
        <Circle cx="240" cy="46" r="1.4" fill="#F9E7A8" opacity="0.6" />
        <Circle cx="295" cy="28" r="1.1" fill="#F9E7A8" opacity="0.5" />
        <Circle cx="185" cy="36" r="1.2" fill="#F9E7A8" opacity="0.45" />

        {/* Distant Mosque Layer */}
        <Path
          d="M0 175 L0 154 L42 154 L42 142 Q55 124 68 142 L68 154 L132 154 L132 144 Q152 118 172 144 L172 156 L400 156 L400 210 L0 210 Z"
          fill="#0D4732"
          opacity="0.5"
        />

        {/* Main Mosque Silhouette + Minarets */}
        <Path
          d="
            M0 210 L0 178 L145 178 L145 156
            L158 156 Q165 138 172 156
            L185 156 L185 148
            L196 148 L196 125 L193 125 L200 100 L207 125 L204 125 L204 148
            L216 148
            Q240 94 264 148
            L276 148 L276 88 L272 88 L280 56 L288 88 L284 88 L284 148
            L298 148 Q314 122 330 148
            L340 148 L340 108 L337 108 L344 82 L351 108 L348 108 L348 156
            L366 156 Q378 138 390 156 L400 156 L400 210 Z
          "
          fill="#073122"
        />

        {/* Finials on Main Dome and Minarets */}
        <Rect x="239.2" y="102" width="1.6" height="12" fill="#073122" />
        <Rect x="279.2" y="47" width="1.6" height="10" fill="#073122" />
        <Rect x="343.2" y="74" width="1.6" height="9" fill="#073122" />
      </Svg>
    </View>
  );
}

export function LanternBannerArtwork() {
  return (
    <View style={styles.lanternWrap} pointerEvents="none">
      <Svg width="84" height="64" viewBox="0 0 84 64">
        <Defs>
          <LinearGradient id="lanternGlow" x1="0.5" y1="0" x2="0.5" y2="1">
            <Stop offset="0" stopColor="#FFE599" stopOpacity="0.95" />
            <Stop offset="1" stopColor="#D69E2E" stopOpacity="0.1" />
          </LinearGradient>
        </Defs>
        {/* Soft Warm Aura */}
        <Circle cx="34" cy="28" r="24" fill="url(#lanternGlow)" opacity="0.4" />
        {/* Open Quran / Book Base */}
        <Path
          d="M10 46 Q25 40 40 46 L40 56 Q25 50 10 56 Z"
          fill="#EBDDC3"
        />
        <Path
          d="M70 46 Q55 40 40 46 L40 56 Q55 50 70 56 Z"
          fill="#F5EAD6"
        />
        <Path d="M13 48 Q25 43 38 48" stroke="#A68A56" strokeWidth="1" fill="none" />
        <Path d="M67 48 Q55 43 42 48" stroke="#A68A56" strokeWidth="1" fill="none" />
        {/* Warm Lantern */}
        <Rect x="31" y="6" width="6" height="4" rx="1" fill="#D9A84E" />
        <Path d="M26 14 L42 14 L38 10 L30 10 Z" fill="#C48F35" />
        <Rect x="27" y="14" width="14" height="20" rx="2" fill="#FFD56B" />
        <Path d="M31 14 L31 34 M37 14 L37 34" stroke="#8F631C" strokeWidth="1.2" />
        <Ellipse cx="34" cy="24" rx="3.2" ry="5" fill="#FFF7D6" />
        <Rect x="25" y="34" width="18" height="4" rx="1.5" fill="#B6822A" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  lanternWrap: {
    width: 78,
    height: 58,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
