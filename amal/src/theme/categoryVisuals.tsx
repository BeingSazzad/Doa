import React from 'react';
import {
  Briefcase,
  HeartHandshake,
  HeartPulse,
  Home,
  ShieldCheck,
  Users,
} from 'lucide-react-native';
import {
  DuaHandsIcon,
  MosqueIcon,
  QuranRehalIcon,
  RubElHizbIcon,
} from '../components/IslamicIcons';

export interface CategoryBadgeStyle {
  bgLight: string;
  bgDark: string;
  tint: string;
}

// Consistent editorial palette: soft sage green background with deep forest green icon (zero random rainbow slop)
const EDITORIAL_BADGE_LIGHT = { bgLight: '#E8F0E8', bgDark: '#1E2E27', tint: '#174C3C' };
const EDITORIAL_BADGE_DARK_TINT = '#5AAE8E';

export function getCategoryBadgeStyle(_index: number, isDark = false): CategoryBadgeStyle {
  return {
    bgLight: EDITORIAL_BADGE_LIGHT.bgLight,
    bgDark: EDITORIAL_BADGE_LIGHT.bgDark,
    tint: isDark ? EDITORIAL_BADGE_DARK_TINT : EDITORIAL_BADGE_LIGHT.tint,
  };
}

export function renderCategoryIcon(iconName: string, color: string, size = 19): React.ReactNode {
  switch (iconName) {
    case 'Home':
      return <Home size={size} color={color} />;
    case 'Clock':
      return <MosqueIcon size={size} color={color} />;
    case 'HeartPulse':
      return <HeartPulse size={size} color={color} />;
    case 'HeartHandshake':
      return <HeartHandshake size={size} color={color} />;
    case 'Briefcase':
      return <Briefcase size={size} color={color} />;
    case 'BookOpen':
      return <QuranRehalIcon size={size} color={color} />;
    case 'Users':
      return <Users size={size} color={color} />;
    case 'ShieldCheck':
      return <ShieldCheck size={size} color={color} />;
    case 'Sparkles':
      return <DuaHandsIcon size={size} color={color} />;
    case 'Star':
      return <RubElHizbIcon size={size} color={color} />;
    default:
      return <QuranRehalIcon size={size} color={color} />;
  }
}
