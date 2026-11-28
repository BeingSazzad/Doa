import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { formatHhmm12Bn } from '../services/PrayerTimeService';
import { FONT_FAMILIES, RADII, SPACING, WEB_NO_OUTLINE } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';
import { toBengaliDigits } from '../utils/bengali';

interface Time12hInputProps {
  value: string;
  onChange: (hhmm24: string) => void;
  label?: string;
}

const BN_TO_EN: Record<string, string> = {
  '০': '0',
  '১': '1',
  '২': '2',
  '৩': '3',
  '৪': '4',
  '৫': '5',
  '৬': '6',
  '৭': '7',
  '৮': '8',
  '৯': '9',
};

function toAsciiDigits(raw: string): string {
  return raw.replace(/[০-৯]/g, (d) => BN_TO_EN[d] ?? d).replace(/[^0-9]/g, '');
}

function parseHhmm24(value: string): { hour12: number; minute: number; period: 'am' | 'pm'; valid: boolean } {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!match) {
    return { hour12: 6, minute: 30, period: 'am', valid: false };
  }
  const h24 = Number(match[1]);
  const m = Number(match[2]);
  if (h24 < 0 || h24 > 23 || m < 0 || m > 59) {
    return { hour12: 6, minute: 30, period: 'am', valid: false };
  }
  const period: 'am' | 'pm' = h24 >= 12 ? 'pm' : 'am';
  const hour12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return { hour12, minute: m, period, valid: true };
}

function toHhmm24(hour12: number, minute: number, period: 'am' | 'pm'): string {
  const clampedH = Math.min(12, Math.max(1, hour12));
  const clampedM = Math.min(59, Math.max(0, minute));
  let h24 = clampedH % 12;
  if (period === 'pm') {
    h24 += 12;
  }
  return `${String(h24).padStart(2, '0')}:${String(clampedM).padStart(2, '0')}`;
}

export function Time12hInput({ value, onChange, label = 'সময় নির্ধারণ' }: Time12hInputProps) {
  const theme = useTheme();
  const parsed = parseHhmm24(value);

  const [draft, setDraft] = useState<{
    baseValue: string;
    h: string;
    m: string;
    p: 'am' | 'pm';
  }>(() => ({
    baseValue: value,
    h: String(parsed.hour12),
    m: String(parsed.minute).padStart(2, '0'),
    p: parsed.period,
  }));

  const isExternalSync = draft.baseValue !== value && parsed.valid;
  const hourText = isExternalSync ? String(parsed.hour12) : draft.h;
  const minuteText = isExternalSync ? String(parsed.minute).padStart(2, '0') : draft.m;
  const period = isExternalSync ? parsed.period : draft.p;

  const commit = (nextH: string, nextM: string, nextPeriod: 'am' | 'pm') => {
    const cleanH = toAsciiDigits(nextH).slice(0, 2);
    const cleanM = toAsciiDigits(nextM).slice(0, 2);

    const hNum = Number(cleanH);
    const mNum = Number(cleanM);
    const nextHhmm =
      cleanH.length > 0 && cleanM.length > 0 && hNum >= 1 && hNum <= 12 && mNum >= 0 && mNum <= 59
        ? toHhmm24(hNum, mNum, nextPeriod)
        : '';

    setDraft({ baseValue: nextHhmm, h: cleanH, m: cleanM, p: nextPeriod });
    onChange(nextHhmm);
  };

  return (
    <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <Text style={[styles.sectionTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
        {label}
      </Text>

      <View style={styles.inputsRow}>
        <View style={styles.numFieldWrap}>
          <Text style={[styles.fieldHint, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
            ঘণ্টা
          </Text>
          <TextInput
            value={hourText}
            onChangeText={(txt) => commit(txt, minuteText, period)}
            keyboardType="number-pad"
            maxLength={2}
            placeholder="6"
            placeholderTextColor={theme.textMuted}
            accessibilityLabel="ঘণ্টা (১ থেকে ১২)"
            style={[
              styles.numInput,
              WEB_NO_OUTLINE,
              {
                backgroundColor: theme.surfaceSubtle,
                borderColor: theme.border,
                color: theme.textPrimary,
                fontFamily: FONT_FAMILIES.latinMedium,
              },
            ]}
          />
        </View>

        <Text style={[styles.colon, { color: theme.textSecondary }]}>:</Text>

        <View style={styles.numFieldWrap}>
          <Text style={[styles.fieldHint, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
            মিনিট
          </Text>
          <TextInput
            value={minuteText}
            onChangeText={(txt) => commit(hourText, txt, period)}
            keyboardType="number-pad"
            maxLength={2}
            placeholder="30"
            placeholderTextColor={theme.textMuted}
            accessibilityLabel="মিনিট (০০ থেকে ৫৯)"
            style={[
              styles.numInput,
              WEB_NO_OUTLINE,
              {
                backgroundColor: theme.surfaceSubtle,
                borderColor: theme.border,
                color: theme.textPrimary,
                fontFamily: FONT_FAMILIES.latinMedium,
              },
            ]}
          />
        </View>
      </View>

      <View style={styles.periodRow}>
        {[
          { id: 'am' as const, label: 'AM (সকাল)' },
          { id: 'pm' as const, label: 'PM (দুপুর–রাত)' },
        ].map((item) => {
          const active = period === item.id;
          return (
            <Pressable
              key={item.id}
              onPress={() => commit(hourText, minuteText, item.id)}
              accessibilityRole="button"
              style={[
                styles.periodBtn,
                {
                  backgroundColor: active ? theme.primary : theme.surfaceSubtle,
                  borderColor: active ? theme.primary : theme.border,
                },
              ]}
            >
              <Text
                numberOfLines={1}
                style={[
                  styles.periodBtnText,
                  {
                    color: active ? theme.primaryForeground : theme.textPrimary,
                    fontFamily: active ? FONT_FAMILIES.bengaliBold : FONT_FAMILIES.bengaliMedium,
                  },
                ]}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={[styles.previewText, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
        {parsed.valid
          ? `নির্বাচিত সময়: ${formatHhmm12Bn(value)}`
          : `ঘণ্টা (${toBengaliDigits(1)}–${toBengaliDigits(12)}) ও মিনিট (০০–৫৯) দিন`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: RADII.md,
    padding: SPACING.md + 2,
    gap: SPACING.sm + 2,
  },
  sectionTitle: {
    fontSize: 14,
    lineHeight: 21,
  },
  inputsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: SPACING.sm,
  },
  numFieldWrap: {
    flex: 1,
    gap: 4,
  },
  fieldHint: {
    fontSize: 12,
    lineHeight: 18,
  },
  numInput: {
    borderWidth: 1,
    borderRadius: RADII.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    fontSize: 17,
    textAlign: 'center',
  },
  colon: {
    fontSize: 20,
    fontWeight: '700',
    paddingBottom: 9,
  },
  periodRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  periodBtn: {
    flex: 1,
    minHeight: 42,
    borderWidth: 1,
    borderRadius: RADII.sm,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.sm,
  },
  periodBtnText: {
    fontSize: 13,
    lineHeight: 19,
  },
  previewText: {
    fontSize: 13,
    lineHeight: 19,
  },
});
