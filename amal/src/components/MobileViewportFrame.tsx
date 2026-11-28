import React from 'react';
import { Platform, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useTheme } from '../theme/useTheme';
import { FONT_FAMILIES } from '../theme/tokens';

export function MobileViewportFrame({ children }: { children: React.ReactNode }) {
  const theme = useTheme();
  const { width } = useWindowDimensions();

  // On native mobile OR narrow mobile browsers / 420px app popups, render full-screen without chrome bezel
  if (Platform.OS !== 'web' || width <= 520) {
    return (
      <View style={[styles.nativeRoot, { backgroundColor: theme.background }]}>
        {children}
      </View>
    );
  }

  return (
    <View
      style={[
        styles.webBackdrop,
        { backgroundColor: theme.mode === 'dark' ? '#070B09' : '#EAECE6' },
      ]}
    >
      <View style={styles.webTopNote}>
        <Text
          style={[
            styles.webTopNoteText,
            { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliMedium },
          ]}
        >
          Amal (আমল) — মোবাইল প্রিভিউ (৪১২px ভিউপোর্ট)
        </Text>
      </View>
      <View
        style={[
          styles.webPhoneShell,
          {
            backgroundColor: theme.background,
            borderColor: theme.border,
          },
        ]}
      >
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  nativeRoot: {
    flex: 1,
  },
  webBackdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  webTopNote: {
    marginBottom: 8,
  },
  webTopNoteText: {
    fontSize: 12,
    textAlign: 'center',
  },
  webPhoneShell: {
    flex: 1,
    width: '100%',
    maxWidth: 412,
    maxHeight: 860,
    borderRadius: 24,
    borderWidth: 1,
    overflow: 'hidden',
  },
});
