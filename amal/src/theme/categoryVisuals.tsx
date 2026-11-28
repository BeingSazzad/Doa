import React from 'react';
import {
  BookOpen,
  Briefcase,
  Clock,
  HeartHandshake,
  HeartPulse,
  Home,
  RefreshCcw,
  ShieldCheck,
  Star,
  Users,
} from 'lucide-react-native';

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
      return <Clock size={size} color={color} />;
    case 'HeartPulse':
      return <HeartPulse size={size} color={color} />;
    case 'HeartHandshake':
      return <HeartHandshake size={size} color={color} />;
    case 'Briefcase':
      return <Briefcase size={size} color={color} />;
    case 'BookOpen':
      return <BookOpen size={size} color={color} />;
    case 'Users':
      return <Users size={size} color={color} />;
    case 'ShieldCheck':
      return <ShieldCheck size={size} color={color} />;
    case 'Sparkles':
      return <RefreshCcw size={size} color={color} />;
    case 'Star':
      return <Star size={size} color={color} />;
    default:
      return <BookOpen size={size} color={color} />;
  }
}
