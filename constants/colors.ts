import { ReligionId } from '@/types';

export const Colors = {
  navy: '#0A192F',
  gold: '#D4AF37',
  terracotta: '#BC6C25',
  amber: '#FFB700',
  white: '#FFFFFF',
  lightGold: '#F5E6B8',
  darkNavy: '#050E1F',
  glassBg: 'rgba(255,255,255,0.08)',
  glassBorder: 'rgba(212,175,55,0.3)',
  textPrimary: '#F5E6B8',
  textSecondary: 'rgba(245,230,184,0.7)',
  textDim: 'rgba(245,230,184,0.4)',
  cardBg: 'rgba(10,25,47,0.7)',
  success: '#4CAF50',
} as const;

export const RELIGION_COLORS: Record<ReligionId, string> = {
  christianity: '#7B6FA0',
  islam: '#2E7D32',
  hinduism: '#E65100',
  buddhism: '#F57F17',
  judaism: '#1565C0',
  sikhism: '#FF8F00',
  taoism: '#00695C',
  shintoism: '#C62828',
  zoroastrianism: '#FF6F00',
  animism: '#558B2F',
};
