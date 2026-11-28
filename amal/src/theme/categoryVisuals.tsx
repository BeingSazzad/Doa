import React from 'react';
import {
  Baby,
  BookMarked,
  BookOpen,
  Briefcase,
  Calendar,
  Coins,
  Compass,
  HeartHandshake,
  HeartPulse,
  Home,
  Moon,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Star,
  Sun,
  Sunrise,
  Users,
  Utensils,
} from 'lucide-react-native';

export interface CategoryBadgeStyle {
  bgLight: string;
  bgDark: string;
  tint: string;
}

const BADGE_PALETTES: CategoryBadgeStyle[] = [
  { bgLight: '#E7F5ED', bgDark: '#1C3B2D', tint: '#16794B' }, // Mint
  { bgLight: '#EFE9FB', bgDark: '#2E2344', tint: '#6D48B5' }, // Lavender
  { bgLight: '#FDF2D6', bgDark: '#3D3118', tint: '#B67B13' }, // Amber
  { bgLight: '#E6F2FB', bgDark: '#1A3142', tint: '#1C71B8' }, // Sky
  { bgLight: '#FCECE3', bgDark: '#3F271B', tint: '#C25A28' }, // Peach
  { bgLight: '#E5F4F4', bgDark: '#183738', tint: '#157B80' }, // Teal
  { bgLight: '#FCEAF1', bgDark: '#3F202F', tint: '#B83D71' }, // Rose
  { bgLight: '#EBF4E4', bgDark: '#24381A', tint: '#467D25' }, // Olive
];

export function getCategoryBadgeStyle(index: number): CategoryBadgeStyle {
  return BADGE_PALETTES[Math.abs(index) % BADGE_PALETTES.length];
}

export function renderCategoryIcon(iconName: string, color: string, size = 20): React.ReactNode {
  switch (iconName) {
    case 'Coins':
      return <Coins size={size} color={color} />;
    case 'HeartHandshake':
      return <HeartHandshake size={size} color={color} />;
    case 'ShieldAlert':
      return <ShieldAlert size={size} color={color} />;
    case 'Users':
      return <Users size={size} color={color} />;
    case 'Briefcase':
      return <Briefcase size={size} color={color} />;
    case 'Scale':
      return <Scale size={size} color={color} />;
    case 'HeartPulse':
      return <HeartPulse size={size} color={color} />;
    case 'ShieldCheck':
      return <ShieldCheck size={size} color={color} />;
    case 'BookOpen':
      return <BookOpen size={size} color={color} />;
    case 'Sunrise':
      return <Sunrise size={size} color={color} />;
    case 'Moon':
      return <Moon size={size} color={color} />;
    case 'Sun':
      return <Sun size={size} color={color} />;
    case 'Compass':
      return <Compass size={size} color={color} />;
    case 'Utensils':
      return <Utensils size={size} color={color} />;
    case 'Home':
      return <Home size={size} color={color} />;
    case 'Sparkles':
      return <Sparkles size={size} color={color} />;
    case 'Calendar':
      return <Calendar size={size} color={color} />;
    case 'BookMarked':
      return <BookMarked size={size} color={color} />;
    case 'Baby':
      return <Baby size={size} color={color} />;
    case 'Star':
      return <Star size={size} color={color} />;
    default:
      return <BookOpen size={size} color={color} />;
  }
}
