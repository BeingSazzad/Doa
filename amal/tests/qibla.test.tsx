import React from 'react';
import { render } from '@testing-library/react-native';
import { QiblaCompass } from '../src/components/QiblaCompass';
import {
  computeDistanceToKaabaKm,
  computeTiltCompensatedHeading,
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

  test('computeTiltCompensatedHeading computes North/East and compensates 45 deg pitch tilt', () => {
    // Flat face-up Android phone facing North (Mag points +Y, slight downward dip -Z)
    const north = computeTiltCompensatedHeading(
      { x: 0, y: 0, z: 1 },
      { x: 0, y: 40, z: -30 }
    );
    expect(Math.round(north!)).toBe(0);

    // Rotated 90 deg clockwise (East): Mag North now points toward device -X
    const east = computeTiltCompensatedHeading(
      { x: 0, y: 0, z: 1 },
      { x: -40, y: 0, z: -30 }
    );
    expect(Math.round(east!)).toBe(90);

    // Tilted 45 deg upward toward chest while still facing North
    const rad45 = Math.PI / 4;
    const tiltedNorth = computeTiltCompensatedHeading(
      { x: 0, y: Math.sin(rad45), z: Math.cos(rad45) },
      {
        x: 0,
        y: 40 * Math.cos(rad45) - 30 * Math.sin(rad45),
        z: -40 * Math.sin(rad45) - 30 * Math.cos(rad45),
      }
    );
    expect(Math.round(tiltedNorth! % 360)).toBe(0);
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
