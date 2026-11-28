import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Check, LocateFixed, MapPin, Search, X } from 'lucide-react-native';
import {
  BANGLADESH_DIVISIONS,
  SUPPORTED_LOCATIONS,
  type BangladeshDivisionId,
  type CityLocation,
} from '../content/locations';
import type { LocationDetectResult } from '../services/LocationService';
import { useTheme } from '../theme/useTheme';
import {
  FONT_FAMILIES,
  MIN_TOUCH_TARGET,
  RADII,
  SPACING,
  WEB_NO_OUTLINE,
} from '../theme/tokens';
import { toBengaliDigits } from '../utils/bengali';

interface BangladeshDistrictPickerProps {
  selectedCity: string;
  onSelectDistrict: (district: CityLocation) => void | Promise<void>;
  onDetectLocation?: () => Promise<LocationDetectResult>;
  showDetectButton?: boolean;
}

/** Division-grouped, searchable 64-district selector for Bangladesh with GPS auto-detect. */
export function BangladeshDistrictPicker({
  selectedCity,
  onSelectDistrict,
  onDetectLocation,
  showDetectButton = true,
}: BangladeshDistrictPickerProps) {
  const theme = useTheme();
  const [divisionFilter, setDivisionFilter] = useState<'all' | BangladeshDivisionId>('all');
  const [query, setQuery] = useState('');
  const [detecting, setDetecting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const selectedDistrict = useMemo(
    () =>
      SUPPORTED_LOCATIONS.find(
        (loc) => loc.city.toLowerCase() === selectedCity.toLowerCase()
      ) ?? SUPPORTED_LOCATIONS[0],
    [selectedCity]
  );

  const filteredDistricts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SUPPORTED_LOCATIONS.filter((loc) => {
      if (divisionFilter !== 'all' && loc.divisionId !== divisionFilter) {
        return false;
      }
      if (!q) return true;
      return (
        loc.cityBn.includes(query.trim()) ||
        loc.divisionBn.includes(query.trim()) ||
        loc.city.toLowerCase().includes(q)
      );
    });
  }, [divisionFilter, query]);

  const handleDetect = async () => {
    if (!onDetectLocation || detecting) return;
    setDetecting(true);
    setStatusMessage(null);
    try {
      const res = await onDetectLocation();
      if (res.ok && res.district) {
        setDivisionFilter(res.district.divisionId);
        setQuery('');
        setStatusMessage(
          `অবস্থান নির্ণয় করা হয়েছে: ${res.district.cityBn} (${res.district.divisionBn})`
        );
      } else if (res.reason === 'denied') {
        setStatusMessage('অবস্থানের অনুমতি পাওয়া যায়নি। নিচ থেকে আপনার জেলা বেছে নিন।');
      } else {
        setStatusMessage('স্বয়ংক্রিয়ভাবে অবস্থান পাওয়া যায়নি। নিচ থেকে জেলা নির্বাচন করুন।');
      }
    } finally {
      setDetecting(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Current District Summary */}
      <View
        style={[
          styles.currentBox,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <View style={[styles.pinBadge, { backgroundColor: theme.surfaceSubtle }]}>
          <MapPin size={18} color={theme.primary} />
        </View>
        <View style={styles.currentInfo}>
          <Text
            style={[
              styles.currentLabel,
              { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular },
            ]}
          >
            বর্তমান নির্বাচিত জেলা
          </Text>
          <Text
            style={[
              styles.currentTitle,
              { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold },
            ]}
          >
            {selectedDistrict.cityBn} · {selectedDistrict.divisionBn}
          </Text>
        </View>
      </View>

      {/* Auto-detect GPS button */}
      {showDetectButton && onDetectLocation ? (
        <View style={styles.detectWrap}>
          <Pressable
            onPress={() => void handleDetect()}
            disabled={detecting}
            style={({ pressed }) => [
              styles.detectBtn,
              {
                backgroundColor: theme.surfaceSubtle,
                borderColor: theme.primary,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
            accessibilityRole="button"
            accessibilityLabel="বর্তমান অবস্থান থেকে জেলা নির্ণয় করুন"
          >
            {detecting ? (
              <ActivityIndicator size="small" color={theme.primary} />
            ) : (
              <LocateFixed size={18} color={theme.primary} />
            )}
            <Text
              numberOfLines={1}
              style={[
                styles.detectBtnText,
                { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold },
              ]}
            >
              {detecting ? 'অবস্থান খোঁজা হচ্ছে…' : 'বর্তমান জেলা নির্ণয়'}
            </Text>
          </Pressable>
          {statusMessage ? (
            <Text
              style={[
                styles.statusText,
                { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular },
              ]}
            >
              {statusMessage}
            </Text>
          ) : null}
        </View>
      ) : null}

      {/* Search Box */}
      <View
        style={[
          styles.searchBox,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <Search size={18} color={theme.textMuted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="জেলার নাম লিখুন (যেমন: ঢাকা, সিলেট, Cumilla)"
          placeholderTextColor={theme.textMuted}
          style={[
            styles.searchInput,
            WEB_NO_OUTLINE as never,
            { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliRegular },
          ]}
          accessibilityLabel="জেলা খুঁজুন"
        />
        {query.length > 0 ? (
          <Pressable
            onPress={() => setQuery('')}
            style={styles.clearBtn}
            accessibilityRole="button"
            accessibilityLabel="খোঁজা মুছুন"
          >
            <X size={16} color={theme.textSecondary} />
          </Pressable>
        ) : null}
      </View>

      {/* 8 Divisions Filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.divisionRow}
      >
        <Pressable
          onPress={() => setDivisionFilter('all')}
          style={[
            styles.divisionChip,
            {
              backgroundColor: divisionFilter === 'all' ? theme.primary : theme.surface,
              borderColor: divisionFilter === 'all' ? theme.primary : theme.border,
            },
          ]}
          accessibilityRole="button"
          accessibilityState={{ selected: divisionFilter === 'all' }}
        >
          <Text
            style={[
              styles.divisionChipText,
              {
                color: divisionFilter === 'all' ? theme.primaryForeground : theme.textPrimary,
                fontFamily: FONT_FAMILIES.bengaliMedium,
              },
            ]}
          >
            সকল ({toBengaliDigits(SUPPORTED_LOCATIONS.length)})
          </Text>
        </Pressable>

        {BANGLADESH_DIVISIONS.map((div) => {
          const active = divisionFilter === div.id;
          return (
            <Pressable
              key={div.id}
              onPress={() => setDivisionFilter(div.id)}
              style={[
                styles.divisionChip,
                {
                  backgroundColor: active ? theme.primary : theme.surface,
                  borderColor: active ? theme.primary : theme.border,
                },
              ]}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
            >
              <Text
                style={[
                  styles.divisionChipText,
                  {
                    color: active ? theme.primaryForeground : theme.textPrimary,
                    fontFamily: FONT_FAMILIES.bengaliMedium,
                  },
                ]}
              >
                {div.nameBn.replace(' বিভাগ', '')}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* District List */}
      <View
        style={[
          styles.listCard,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        {filteredDistricts.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text
              style={[
                styles.emptyText,
                { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular },
              ]}
            >
              কোনো জেলা পাওয়া যায়নি। অন্য নাম দিয়ে চেষ্টা করুন।
            </Text>
          </View>
        ) : (
          filteredDistricts.map((loc, idx) => {
            const active = selectedDistrict.id === loc.id;
            return (
              <Pressable
                key={loc.id}
                onPress={() => void onSelectDistrict(loc)}
                style={[
                  styles.districtRow,
                  {
                    borderTopWidth: idx === 0 ? 0 : 1,
                    borderTopColor: theme.border,
                    backgroundColor: active ? theme.surfaceSubtle : theme.surface,
                  },
                ]}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
              >
                <View style={styles.districtTextWrap}>
                  <Text
                    style={[
                      styles.districtName,
                      {
                        color: active ? theme.primary : theme.textPrimary,
                        fontFamily: active
                          ? FONT_FAMILIES.bengaliBold
                          : FONT_FAMILIES.bengaliSemiBold,
                      },
                    ]}
                  >
                    {loc.cityBn}
                  </Text>
                  <Text
                    style={[
                      styles.districtDivision,
                      { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular },
                    ]}
                  >
                    {loc.divisionBn}
                  </Text>
                </View>
                {active ? <Check size={20} color={theme.primary} /> : null}
              </Pressable>
            );
          })
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SPACING.md,
  },
  currentBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    borderWidth: 1,
    borderRadius: RADII.lg,
    padding: SPACING.md,
  },
  pinBadge: {
    width: 40,
    height: 40,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  currentInfo: {
    flex: 1,
  },
  currentLabel: {
    fontSize: 13,
    lineHeight: 18,
  },
  currentTitle: {
    fontSize: 16,
    lineHeight: 24,
  },
  detectWrap: {
    gap: SPACING.xs,
  },
  detectBtn: {
    minHeight: MIN_TOUCH_TARGET,
    borderWidth: 1,
    borderRadius: RADII.lg,
    paddingHorizontal: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  detectBtnText: {
    fontSize: 15,
    lineHeight: 22,
  },
  statusText: {
    fontSize: 13,
    lineHeight: 19,
    paddingHorizontal: SPACING.xs,
  },
  searchBox: {
    minHeight: MIN_TOUCH_TARGET,
    borderWidth: 1,
    borderRadius: RADII.lg,
    paddingHorizontal: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: SPACING.sm,
  },
  clearBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  divisionRow: {
    gap: SPACING.sm,
    paddingVertical: 2,
  },
  divisionChip: {
    minHeight: 40,
    paddingHorizontal: SPACING.md,
    borderRadius: RADII.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  divisionChipText: {
    fontSize: 14,
    lineHeight: 20,
  },
  listCard: {
    borderWidth: 1,
    borderRadius: RADII.lg,
    overflow: 'hidden',
  },
  emptyBox: {
    padding: SPACING.lg,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
  districtRow: {
    minHeight: 56,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  districtTextWrap: {
    flex: 1,
    gap: 2,
  },
  districtName: {
    fontSize: 16,
    lineHeight: 24,
  },
  districtDivision: {
    fontSize: 13,
    lineHeight: 19,
  },
});
