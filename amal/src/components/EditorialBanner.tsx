import React from 'react';
import {
  Image,
  type ImageSourcePropType,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { ArrowRight } from 'lucide-react-native';
import { PressableScale } from './motion';
import { FONT_FAMILIES, RADII, SPACING } from '../theme/tokens';

interface EditorialBannerProps {
  image: ImageSourcePropType;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onPress?: () => void;
}

/** Atmospheric editorial banner card with guaranteed white-on-emerald scrim contrast. */
export function EditorialBanner({
  image,
  eyebrow,
  title,
  subtitle,
  actionLabel,
  onPress,
}: EditorialBannerProps) {
  const card = (
    <View style={styles.banner}>
      <Image source={image} resizeMode="cover" style={styles.bgImage} />
      <View pointerEvents="none" style={styles.scrim} />
      <View style={styles.content}>
        {eyebrow ? (
          <Text style={[styles.eyebrow, { fontFamily: FONT_FAMILIES.bengaliMedium }]}>
            {eyebrow}
          </Text>
        ) : null}
        <Text style={[styles.title, { fontFamily: FONT_FAMILIES.bengaliBold }]}>
          {title}
        </Text>
        {subtitle ? (
          <Text
            numberOfLines={2}
            style={[styles.subtitle, { fontFamily: FONT_FAMILIES.bengaliRegular }]}
          >
            {subtitle}
          </Text>
        ) : null}
        {actionLabel ? (
          <View style={styles.ctaPill}>
            <Text numberOfLines={1} style={[styles.ctaText, { fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
              {actionLabel}
            </Text>
            <ArrowRight size={14} color="#FFFFFF" />
          </View>
        ) : null}
      </View>
    </View>
  );

  if (onPress) {
    return (
      <PressableScale onPress={onPress} scaleTo={0.985} accessibilityRole="button">
        {card}
      </PressableScale>
    );
  }

  return card;
}

const styles = StyleSheet.create({
  banner: {
    borderRadius: RADII.lg,
    overflow: 'hidden',
    backgroundColor: '#0D3B2B',
    minHeight: 152,
    justifyContent: 'center',
    position: 'relative',
  },
  bgImage: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  scrim: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(8, 28, 20, 0.24)',
  },
  content: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md + 4,
    maxWidth: '72%',
    gap: 3,
  },
  eyebrow: {
    fontSize: 11,
    lineHeight: 16,
    color: '#F2D391',
    textShadowColor: 'rgba(0, 0, 0, 0.45)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  title: {
    fontSize: 17,
    lineHeight: 24,
    color: '#FFFFFF',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  subtitle: {
    fontSize: 12.5,
    lineHeight: 18,
    color: 'rgba(255, 255, 255, 0.94)',
    textShadowColor: 'rgba(0, 0, 0, 0.45)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  ctaPill: {
    marginTop: 6,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADII.full,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(232, 201, 135, 0.4)',
  },
  ctaText: {
    fontSize: 12,
    lineHeight: 16,
    color: '#FFFFFF',
  },
});
