import { useEffect } from 'react';
import { useChatStore } from '@/store/useChatStore';
import { applyTheme } from '@/utils/themes';

export const useTheme = () => {
  const currentTheme = useChatStore(state => state.currentTheme);
  const setTheme = useChatStore(state => state.setTheme);

  useEffect(() => {
    applyTheme(currentTheme);
  }, [currentTheme]);

  return {
    currentTheme,
    setTheme
  };
};
