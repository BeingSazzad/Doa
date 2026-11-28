import React, { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Download, Trash2 } from 'lucide-react-native';
import { NoticeBanner } from '../../src/components/NoticeBanner';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { useAppStore } from '../../src/stores/useAppStore';
import { FONT_FAMILIES, MIN_TOUCH_TARGET, RADII, SPACING } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';
import { toBengaliDigits } from '../../src/utils/bengali';

export default function OfflineDownloadsScreen() {
  const theme = useTheme();
  const snapshot = useAppStore((s) => s.snapshot);
  const downloadAudioAsset = useAppStore((s) => s.downloadAudioAsset);
  const deleteAudioDownload = useAppStore((s) => s.deleteAudioDownload);

  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!snapshot) return null;
  const duaMap = new Map(snapshot.duas.map((d) => [d.id, d]));

  const handleDownload = async (assetId: string) => {
    const asset = snapshot.audioAssets.find((a) => a.id === assetId);
    if (!asset) return;
    setErrorMsg(null);
    setBusyId(assetId);
    try {
      await downloadAudioAsset(asset);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'ডাউনলোড ব্যর্থ হয়েছে।');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScreenHeader
        title="অফলাইন অডিও"
        subtitle={`${toBengaliDigits(snapshot.audioDownloads.length)}টি সংরক্ষিত`}
      />
      <ScrollView contentContainerStyle={styles.scroll}>
        <NoticeBanner
          variant="info"
          message="সকল দোয়ার আরবি টেক্সট, বাংলা উচ্চারণ, অর্থ, দলীল ও রোজার নিয়ম আগে থেকেই অফলাইনে সংরক্ষিত থাকে। এখান থেকে যাচাইকৃত কুরআনিক ও মাসনুন দোয়ার অডিও অফলাইনের জন্য সংরক্ষণ করতে পারবেন।"
        />
        {Platform.OS === 'web' ? (
          <NoticeBanner
            variant="warning"
            message="ওয়েব প্রিভিউতে ফাইল সিস্টেম ডাউনলোড সীমিত; নেটিভ অ্যান্ড্রয়েড অ্যাপে এটি সম্পূর্ণভাবে কাজ করে।"
          />
        ) : null}
        {errorMsg ? <NoticeBanner variant="error" message={errorMsg} /> : null}

        <View style={[styles.listPanel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          {snapshot.audioAssets.map((asset, idx) => {
            const dua = duaMap.get(asset.duaId);
            const dl = snapshot.audioDownloads.find((d) => d.audioId === asset.id);
            const busy = busyId === asset.id;

            return (
              <View
                key={asset.id}
                style={[
                  styles.row,
                  {
                    borderBottomColor: theme.border,
                    borderBottomWidth: idx < snapshot.audioAssets.length - 1 ? 1 : 0,
                  },
                ]}
              >
                <View style={styles.textCol}>
                  <Text style={[styles.title, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                    {dua?.titleBn ?? asset.id}
                  </Text>
                  <Text style={[styles.sub, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                    {asset.reciterNameBn} • {dl ? 'অফলাইনে সংরক্ষিত' : 'অনলাইনে উপলব্ধ'}
                  </Text>
                </View>

                {dl ? (
                  <Pressable
                    onPress={() => void deleteAudioDownload(asset.id)}
                    style={styles.actionBtn}
                    accessibilityLabel="ডাউনলোড মুছুন"
                  >
                    <Trash2 size={18} color={theme.error} />
                  </Pressable>
                ) : (
                  <Pressable
                    disabled={busy}
                    onPress={() => void handleDownload(asset.id)}
                    style={[styles.actionBtn, { opacity: busy ? 0.5 : 1 }]}
                    accessibilityLabel="ডাউনলোড করুন"
                  >
                    <Download size={18} color={theme.primary} />
                  </Pressable>
                )}
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: SPACING.lg, gap: SPACING.md },
  listPanel: { borderWidth: 1, borderRadius: RADII.md, overflow: 'hidden' },
  row: {
    padding: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  textCol: { flex: 1, minWidth: 0, gap: 2 },
  title: { fontSize: 14, lineHeight: 22 },
  sub: { fontSize: 12, lineHeight: 19 },
  actionBtn: { width: MIN_TOUCH_TARGET, height: MIN_TOUCH_TARGET, alignItems: 'center', justifyContent: 'center' },
});
