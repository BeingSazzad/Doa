import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Polygon, Rect } from 'react-native-svg';
import { useReducedMotion } from './motion';
import { DURATION, EASE, USE_NATIVE_DRIVER } from '../theme/motion';
import { FONT_FAMILIES } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';
import { shortestAngleDelta } from '../utils/qiblaGeometry';

interface QiblaCompassProps {
  qiblaDeg: number;
  headingDeg: number | null;
  isAligned: boolean;
  size?: number;
}

const DIAL_SIZE = 280;
const CX = DIAL_SIZE / 2;
const CY = DIAL_SIZE / 2;
const OUTER_R = 130;
const TICK_OUTER_R = 120;

const TICKS = Array.from({ length: 72 }, (_, i) => i * 5);

const CARDINALS: { angle: number; label: string; isNorth?: boolean }[] = [
  { angle: 0, label: 'উ', isNorth: true },
  { angle: 90, label: 'পূ' },
  { angle: 180, label: 'দ' },
  { angle: 270, label: 'প' },
];

export function QiblaCompass({
  qiblaDeg,
  headingDeg,
  isAligned,
  size = DIAL_SIZE,
}: QiblaCompassProps) {
  const theme = useTheme();
  const reducedMotion = useReducedMotion();

  const targetRoseDeg = headingDeg !== null ? -headingDeg : 0;
  const targetNeedleDeg = headingDeg !== null ? qiblaDeg - headingDeg : qiblaDeg;

  const roseAccumRef = useRef(targetRoseDeg);
  const needleAccumRef = useRef(targetNeedleDeg);
  const [roseAnim] = useState(() => new Animated.Value(targetRoseDeg));
  const [needleAnim] = useState(() => new Animated.Value(targetNeedleDeg));

  useEffect(() => {
    const nextRose = roseAccumRef.current + shortestAngleDelta(roseAccumRef.current, targetRoseDeg);
    const nextNeedle =
      needleAccumRef.current + shortestAngleDelta(needleAccumRef.current, targetNeedleDeg);
    roseAccumRef.current = nextRose;
    needleAccumRef.current = nextNeedle;

    if (reducedMotion) {
      roseAnim.setValue(nextRose);
      needleAnim.setValue(nextNeedle);
      return;
    }

    Animated.parallel([
      Animated.timing(roseAnim, {
        toValue: nextRose,
        duration: DURATION.quick,
        easing: EASE.standard,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(needleAnim, {
        toValue: nextNeedle,
        duration: DURATION.quick,
        easing: EASE.standard,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start();
  }, [needleAnim, reducedMotion, roseAnim, targetNeedleDeg, targetRoseDeg]);

  const roseRotate = roseAnim.interpolate({
    inputRange: [-36000, 36000],
    outputRange: ['-36000deg', '36000deg'],
  });
  const needleRotate = needleAnim.interpolate({
    inputRange: [-36000, 36000],
    outputRange: ['-36000deg', '36000deg'],
  });

  const rimColor = isAligned ? theme.success : theme.accent;
  const needleColor = isAligned ? theme.success : theme.primary;

  return (
    <View style={[styles.wrap, { width: size, height: size + 18 }]}>
      {/* Fixed top reference pointer (lubber mark) */}
      <View style={styles.lubberWrap}>
        <Svg width={18} height={14} viewBox="0 0 18 14">
          <Polygon points="9,12 2,2 16,2" fill={needleColor} />
        </Svg>
      </View>

      <View style={[styles.dialFrame, { width: size, height: size }]}>
        {/* Layer 1: Rotating compass rose */}
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            { transform: [{ rotate: roseRotate }] },
          ]}
        >
          <Svg width={size} height={size} viewBox={`0 0 ${DIAL_SIZE} ${DIAL_SIZE}`}>
            {/* Outer decorative bezel rings */}
            <Circle
              cx={CX}
              cy={CY}
              r={OUTER_R}
              fill={theme.surface}
              stroke={rimColor}
              strokeWidth={isAligned ? 3 : 2}
            />
            <Circle
              cx={CX}
              cy={CY}
              r={OUTER_R - 6}
              fill="none"
              stroke={theme.border}
              strokeWidth={1}
            />

            {/* Subtle 8-point Islamic geometric compass rose */}
            <G opacity={0.14}>
              <Rect
                x={CX - 54}
                y={CY - 54}
                width={108}
                height={108}
                fill="none"
                stroke={theme.accent}
                strokeWidth={1.5}
              />
              <Rect
                x={CX - 54}
                y={CY - 54}
                width={108}
                height={108}
                fill="none"
                stroke={theme.accent}
                strokeWidth={1.5}
                transform={`rotate(45 ${CX} ${CY})`}
              />
            </G>

            {/* Inner dial circle */}
            <Circle
              cx={CX}
              cy={CY}
              r={82}
              fill={theme.background}
              stroke={theme.border}
              strokeWidth={1}
            />

            {/* 72 degree tick marks */}
            {TICKS.map((deg) => {
              const rad = ((deg - 90) * Math.PI) / 180;
              const isCardinal = deg % 90 === 0;
              const isMajor = deg % 30 === 0;
              const len = isCardinal ? 11 : isMajor ? 8 : 4;
              const r1 = TICK_OUTER_R - len;
              const x1 = CX + r1 * Math.cos(rad);
              const y1 = CY + r1 * Math.sin(rad);
              const x2 = CX + TICK_OUTER_R * Math.cos(rad);
              const y2 = CY + TICK_OUTER_R * Math.sin(rad);
              return (
                <Line
                  key={deg}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={
                    deg === 0
                      ? theme.error
                      : isCardinal
                        ? theme.primary
                        : isMajor
                          ? theme.textSecondary
                          : theme.border
                  }
                  strokeWidth={isCardinal ? 2.2 : isMajor ? 1.5 : 1}
                  strokeLinecap="round"
                />
              );
            })}

            {/* Cardinal labels rendered as native Text for sharp Bengali font shaping */}
          </Svg>

          {CARDINALS.map((c) => {
            const rad = ((c.angle - 90) * Math.PI) / 180;
            const scale = size / DIAL_SIZE;
            const rLabel = 97 * scale;
            const cxScaled = size / 2;
            const cyScaled = size / 2;
            const left = cxScaled + rLabel * Math.cos(rad) - 12;
            const top = cyScaled + rLabel * Math.sin(rad) - 11;
            return (
              <Text
                key={c.label}
                style={[
                  styles.cardinalLabel,
                  {
                    left,
                    top,
                    color: c.isNorth ? theme.error : theme.textPrimary,
                    fontFamily: FONT_FAMILIES.bengaliBold,
                  },
                ]}
              >
                {c.label}
              </Text>
            );
          })}
        </Animated.View>

        {/* Layer 2: Rotating Qibla vector + Kaaba emblem */}
        <Animated.View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            { transform: [{ rotate: needleRotate }] },
          ]}
        >
          <Svg width={size} height={size} viewBox={`0 0 ${DIAL_SIZE} ${DIAL_SIZE}`}>
            {/* Opposite counterweight tail */}
            <Line
              x1={CX}
              y1={CY + 24}
              x2={CX}
              y2={CY + 72}
              stroke={theme.textMuted}
              strokeWidth={2}
              strokeLinecap="round"
              strokeDasharray="3 4"
            />
            <Circle cx={CX} cy={CY + 74} r={3} fill={theme.textMuted} />

            {/* Forward Qibla beam */}
            <Line
              x1={CX}
              y1={CY - 22}
              x2={CX}
              y2={24}
              stroke={needleColor}
              strokeWidth={3}
              strokeLinecap="round"
            />
            {/* Arrowhead at dial edge */}
            <Polygon points={`${CX},12 ${CX - 8},30 ${CX + 8},30`} fill={needleColor} />

            {/* Stylized Kaaba Emblem perched on the Qibla axis */}
            <G transform={`translate(${CX - 16}, ${CY - 66})`}>
              <Circle
                cx={16}
                cy={16}
                r={17}
                fill={theme.surface}
                stroke={needleColor}
                strokeWidth={1.8}
              />
              {/* Kaaba sanctuary cube */}
              <Path
                d="M9 11 L23 11 L23 23 L9 23 Z"
                fill={theme.primary}
                stroke={theme.textPrimary}
                strokeWidth={0.8}
              />
              {/* Golden Kiswah band */}
              <Rect x={9} y={13.5} width={14} height={2.4} fill={theme.accent} />
              {/* Multazam door highlight */}
              <Rect x={14.5} y={18.5} width={3} height={4.5} fill={theme.accent} />
            </G>

            {/* Central compass pivot hub */}
            <Circle
              cx={CX}
              cy={CY}
              r={12}
              fill={theme.surface}
              stroke={needleColor}
              strokeWidth={2.5}
            />
            <Circle cx={CX} cy={CY} r={4.5} fill={theme.accent} />
          </Svg>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  lubberWrap: {
    height: 16,
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginBottom: 2,
  },
  dialFrame: {
    position: 'relative',
  },
  cardinalLabel: {
    position: 'absolute',
    width: 24,
    height: 22,
    textAlign: 'center',
    fontSize: 14,
    lineHeight: 21,
  },
});
