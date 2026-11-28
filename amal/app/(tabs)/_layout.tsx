import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Tabs } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { MoreHorizontal } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AudioMiniPlayer } from '../../src/components/AudioMiniPlayer';
import {
  CrescentMoonStarIcon,
  MosqueIcon,
  QuranRehalIcon,
  TasbihBeadsIcon,
} from '../../src/components/IslamicIcons';
import { FONT_FAMILIES, MIN_TOUCH_TARGET } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';

const TAB_ITEMS: {
  name: string;
  label: string;
  renderIcon: (color: string) => React.ReactNode;
}[] = [
  { name: 'index', label: 'হোম', renderIcon: (c) => <MosqueIcon size={20} color={c} /> },
  { name: 'duas', label: 'দোয়া', renderIcon: (c) => <QuranRehalIcon size={20} color={c} /> },
  { name: 'fasting', label: 'রোজা', renderIcon: (c) => <CrescentMoonStarIcon size={20} color={c} /> },
  { name: 'amal', label: 'আমার আমল', renderIcon: (c) => <TasbihBeadsIcon size={20} color={c} /> },
  { name: 'more', label: 'আরও', renderIcon: (c) => <MoreHorizontal size={20} color={c} /> },
];

export default function TabsLayout() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.tabsContainer, { backgroundColor: theme.background }]}>
      <Tabs
        screenOptions={{
          headerShown: false,
          sceneStyle: { flex: 1, overflow: 'hidden', backgroundColor: theme.background },
        }}
        tabBar={({ state, emitter, navigateToTab }) => (
        <View
          style={[
            styles.tabWrapper,
            {
              backgroundColor: theme.surface,
              borderTopColor: theme.border,
              paddingBottom: insets.bottom > 0 ? insets.bottom + 8 : 10,
            },
          ]}
        >
          <AudioMiniPlayer />
          <View style={styles.tabRow}>
            {state.routes.map((route, index) => {
              const meta = TAB_ITEMS.find((t) => t.name === route.name);
              if (!meta) return null;
              const focused = state.index === index;
              const color = focused ? theme.primary : theme.textSecondary;

              return (
                <Pressable
                  key={route.key}
                  onPress={() => {
                    if (!focused && Platform.OS !== 'web') {
                      void Haptics.selectionAsync();
                    }
                    const event = emitter.emit({
                      type: 'tabPress',
                      target: route.key,
                      canPreventDefault: true,
                    });
                    if (!focused && !event.defaultPrevented) {
                      navigateToTab(route.key);
                    }
                  }}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: focused }}
                  style={styles.tabItem}
                >
                  <View
                    style={[
                      styles.activePill,
                      { backgroundColor: focused ? theme.primary : 'transparent' },
                    ]}
                  />
                  {meta.renderIcon(color)}
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.tabLabel,
                      {
                        color,
                        fontFamily: focused
                          ? FONT_FAMILIES.bengaliBold
                          : FONT_FAMILIES.bengaliMedium,
                      },
                    ]}
                  >
                    {meta.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      )}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="duas" />
      <Tabs.Screen name="fasting" />
      <Tabs.Screen name="amal" />
      <Tabs.Screen name="more" />
    </Tabs>
    </View>
  );
}

const styles = StyleSheet.create({
  tabsContainer: {
    flex: 1,
    overflow: 'hidden',
  },
  tabWrapper: {
    borderTopWidth: 1,
    position: 'relative',
    zIndex: 20,
  },
  tabRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingTop: 6,
  },
  tabItem: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingTop: 2,
  },
  activePill: {
    width: 24,
    height: 3,
    borderRadius: 2,
    marginBottom: 2,
  },
  tabLabel: {
    fontSize: 11,
    lineHeight: 17,
  },
});
