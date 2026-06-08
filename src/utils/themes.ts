import { Theme } from '@/types';

export const themes: Theme[] = [
  {
    id: 'sunny',
    name: '晴日',
    icon: '☀️',
    colors: {
      bg: '#FFFBEB',
      bgSecondary: '#FEF3C7',
      text: '#78350F',
      textSecondary: '#B45309',
      accent: '#F59E0B',
      border: '#FCD34D',
      cardBg: '#FFFFFF',
      shadow: '0 4px 20px rgba(245, 158, 11, 0.15)',
      levels: ['#FEF3C7', '#FDE68A', '#FCD34D', '#FBBF24', '#F59E0B']
    }
  },
  {
    id: 'rainy',
    name: '雨夜',
    icon: '🌧️',
    colors: {
      bg: '#0F172A',
      bgSecondary: '#1E293B',
      text: '#E2E8F0',
      textSecondary: '#94A3B8',
      accent: '#3B82F6',
      border: '#60A5FA',
      cardBg: '#1E293B',
      shadow: '0 4px 20px rgba(59, 130, 246, 0.2)',
      levels: ['#1E3A5F', '#2563EB', '#3B82F6', '#60A5FA', '#93C5FD']
    }
  },
  {
    id: 'sunset',
    name: '晚霞',
    icon: '🌅',
    colors: {
      bg: '#FDF2F8',
      bgSecondary: '#FCE7F3',
      text: '#831843',
      textSecondary: '#BE185D',
      accent: '#EC4899',
      border: '#F9A8D4',
      cardBg: '#FFFFFF',
      shadow: '0 4px 20px rgba(236, 72, 153, 0.15)',
      levels: ['#FCE7F3', '#FBCFE8', '#F9A8D4', '#F472B6', '#EC4899']
    }
  },
  {
    id: 'aurora',
    name: '极光',
    icon: '🌌',
    colors: {
      bg: '#0B1120',
      bgSecondary: '#1E293B',
      text: '#E0F2FE',
      textSecondary: '#7DD3FC',
      accent: '#10B981',
      border: '#34D399',
      cardBg: '#111827',
      shadow: '0 4px 20px rgba(16, 185, 129, 0.2)',
      levels: ['#064E3B', '#047857', '#10B981', '#34D399', '#6EE7B7']
    }
  },
  {
    id: 'snowy',
    name: '雪夜',
    icon: '❄️',
    colors: {
      bg: '#F0F9FF',
      bgSecondary: '#E0F2FE',
      text: '#0C4A6E',
      textSecondary: '#0369A1',
      accent: '#0EA5E9',
      border: '#7DD3FC',
      cardBg: '#FFFFFF',
      shadow: '0 4px 20px rgba(14, 165, 233, 0.12)',
      levels: ['#E0F2FE', '#BAE6FD', '#7DD3FC', '#38BDF8', '#0EA5E9']
    }
  }
];

export const getThemeById = (id: string): Theme => {
  return themes.find(t => t.id === id) || themes[0];
};

export const applyTheme = (theme: Theme): void => {
  const root = document.documentElement;
  Object.entries(theme.colors).forEach(([key, value]) => {
    if (typeof value === 'string') {
      root.style.setProperty(`--color-${key}`, value);
    } else if (Array.isArray(value)) {
      value.forEach((color, index) => {
        root.style.setProperty(`--color-${key}-${index}`, color);
      });
    }
  });
};
