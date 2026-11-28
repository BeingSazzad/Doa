import React from 'react';
import { render } from '@testing-library/react-native';
import { ArabicVerseBlock } from '../src/components/ArabicVerseBlock';
import { EvidencePanel } from '../src/components/EvidencePanel';
import { EmptyState } from '../src/components/EmptyState';
import { EVIDENCES } from '../src/content';

describe('Core UI Component Rendering & Integrity', () => {
  test('ArabicVerseBlock renders RTL Arabic text without throwing', async () => {
    const { getByText } = await render(
      <ArabicVerseBlock arabicText="رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً" />
    );
    expect(getByText('رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً')).toBeTruthy();
  });

  test('EvidencePanel renders authentic reference and pending scholar review notice honestly', async () => {
    const ev = EVIDENCES.find((e) => e.id === 'ev-bukhari-6306')!;
    const { getByText } = await render(<EvidencePanel evidences={[ev]} />);
    expect(getByText(/সহীহ আল-বুখারী/)).toBeTruthy();
    expect(getByText(/আলেম পর্যালোচনা মুলতবি/)).toBeTruthy();
    expect(getByText('https://sunnah.com/bukhari:6306')).toBeTruthy();
  });

  test('EmptyState renders Bengali title and description', async () => {
    const { getByText } = await render(
      <EmptyState
        title="কোনো ফলাফল নেই"
        description="অন্য শব্দ দিয়ে খুঁজুন।"
      />
    );
    expect(getByText('কোনো ফলাফল নেই')).toBeTruthy();
    expect(getByText('অন্য শব্দ দিয়ে খুঁজুন।')).toBeTruthy();
  });
});
