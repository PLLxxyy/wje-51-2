export interface Message {
  id: string;
  timestamp: number;
  sender: string;
  content: string;
  type: 'text' | 'image' | 'emoji' | 'system';
}

export interface DayStats {
  date: string;
  messageCount: number;
  wordCount: number;
  senders: Record<string, number>;
}

export interface ChatData {
  messages: Message[];
  participants: string[];
  startDate: string;
  endDate: string;
  dayStats: Record<string, DayStats>;
}

export interface Statistics {
  totalMessages: number;
  totalWords: number;
  activeHours: Record<number, number>;
  senderStats: Record<string, { count: number; words: number }>;
  mostActiveDay: DayStats;
  mostSilentDay: DayStats;
  averagePerDay: number;
  longestStreak: number;
  currentStreak: number;
}

export interface WordItem {
  word: string;
  count: number;
}

export interface MonthSummary {
  year: number;
  month: number;
  totalMessages: number;
  totalWords: number;
  topWords: WordItem[];
  goldenSentences: string[];
  busiestDay: DayStats;
  quietestDay: DayStats;
  weatherType: 'sunny' | 'cloudy' | 'rainy' | 'snowy' | 'aurora';
  daysWithMessages: number;
  averagePerDay: number;
}

export interface Theme {
  id: string;
  name: string;
  icon: string;
  colors: {
    bg: string;
    bgSecondary: string;
    text: string;
    textSecondary: string;
    accent: string;
    border: string;
    levels: string[];
    cardBg: string;
    shadow: string;
  };
}
