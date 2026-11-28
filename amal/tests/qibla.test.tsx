import React from 'react';
import { render } from '@testing-library/react-native';
import { QiblaCompass } from '../src/components/QiblaCompass';
import {
  computeDistanceToKaabaKm,
  formatTurnInstructionBn,
  getCompassDirectionBn,
  shortestAngleDelta,
  smoothHeadingDegrees,
} from '../src/utils/qiblaGeometry';

describe('Qibla Geometry & Compass Dial', () => {
  test('computeDistanceToKaabaKm computes Dhaka-to-Makkah distance accurately', () => {
    const dist = computeDistanceToKaabaKm(23.8103, 90.4125);
    expect(dist).toBeGreaterThan(5100);
    expect(dist).toBeLessThan(5250);
  });

  test('shortestAngleDelta wraps across 0/360 cleanly', () => {
    expect(shortestAngleDelta(350, 10)).toBe(20);
    expect(shortestAngleDelta(10, 350)).toBe(-20);
  });

  test('smoothHeadingDegrees avoids jump across North', () => {
    const smoothed = smoothHeadingDegrees(358, 2, 0.5);
    expect(smoothed).toBe(0);
  });

  test('getCompassDirectionBn and turn instructions localize to Bengali', () => {
    expect(getCompassDirectionBn(277.4)).toBe('পশ্চিম');
    expect(getCompassDirectionBn(285)).toBe('পশ্চিম-উত্তর-পশ্চিম');
    expect(formatTurnInstructionBn(2)).toBe('কিবলামুখী সঠিক আছে');
    expect(formatTurnInstructionBn(25)).toContain('ডানে ঘুরুন');
    expect(formatTurnInstructionBn(-18)).toContain('বামে ঘুরুন');
  });

  test('QiblaCompass renders Bengali cardinal labels without crashing', async () => {
    const { getByText } = await render(
      <QiblaCompass qiblaDeg={277.4} headingDeg={null} isAligned={false} />
    );
    expect(getByText('উ')).toBeTruthy();
    expect(getByText('পূ')).toBeTruthy();
    expect(getByText('দ')).toBeTruthy();
    expect(getByText('প')).toBeTruthy();
  });
});
