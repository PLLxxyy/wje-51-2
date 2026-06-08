import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ChatData, Statistics, WordItem, Theme } from '@/types';
import { themes, getThemeById } from '@/utils/themes';

interface ChatState {
  chatData: ChatData | null;
  statistics: Statistics | null;
  wordCloudData: WordItem[];
  currentTheme: Theme;
  selectedMonth: { year: number; month: number } | null;
  isLoading: boolean;
  
  setChatData: (data: ChatData) => void;
  setStatistics: (stats: Statistics) => void;
  setWordCloudData: (data: WordItem[]) => void;
  setTheme: (themeId: string) => void;
  selectMonth: (year: number, month: number) => void;
  setLoading: (loading: boolean) => void;
  clearData: () => void;
}

export const useChatStore = create<ChatState>()(
  persist(
    (set) => ({
      chatData: null,
      statistics: null,
      wordCloudData: [],
      currentTheme: themes[0],
      selectedMonth: null,
      isLoading: false,
      
      setChatData: (data) => set({ chatData: data }),
      setStatistics: (stats) => set({ statistics: stats }),
      setWordCloudData: (data) => set({ wordCloudData: data }),
      setTheme: (themeId) => set({ currentTheme: getThemeById(themeId) }),
      selectMonth: (year, month) => set({ selectedMonth: { year, month } }),
      setLoading: (loading) => set({ isLoading: loading }),
      clearData: () => set({ 
        chatData: null, 
        statistics: null, 
        wordCloudData: [], 
        selectedMonth: null 
      }),
    }),
    {
      name: 'chat-visualizer-storage',
      partialize: (state) => ({ 
        currentTheme: state.currentTheme 
      }),
    }
  )
);
