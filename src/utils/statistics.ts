import { ChatData, Statistics, DayStats, MonthSummary, WordItem } from '@/types';
import { formatDate, getDaysInMonth } from './dateUtils';
import { extractWords, countWordFrequency, getTopWords } from './wordSegment';

export const calculateStatistics = (chatData: ChatData): Statistics => {
  const { messages, dayStats } = chatData;
  
  let totalMessages = 0;
  let totalWords = 0;
  const activeHours: Record<number, number> = {};
  const senderStats: Record<string, { count: number; words: number }> = {};
  
  for (let i = 0; i < 24; i++) {
    activeHours[i] = 0;
  }
  
  for (const msg of messages) {
    totalMessages++;
    
    const hour = new Date(msg.timestamp).getHours();
    activeHours[hour]++;
    
    if (!senderStats[msg.sender]) {
      senderStats[msg.sender] = { count: 0, words: 0 };
    }
    senderStats[msg.sender].count++;
    
    if (msg.type === 'text') {
      const wordCount = msg.content.replace(/\s/g, '').length;
      totalWords += wordCount;
      senderStats[msg.sender].words += wordCount;
    }
  }
  
  const dayStatsArray = Object.values(dayStats);
  
  let mostActiveDay: DayStats = { date: '', messageCount: 0, wordCount: 0, senders: {} };
  let mostSilentDay: DayStats | null = null;
  
  for (const ds of dayStatsArray) {
    if (ds.messageCount > mostActiveDay.messageCount) {
      mostActiveDay = ds;
    }
    if (!mostSilentDay || ds.messageCount < mostSilentDay.messageCount) {
      mostSilentDay = ds;
    }
  }
  
  const daysWithMessages = dayStatsArray.length;
  const averagePerDay = daysWithMessages > 0 ? totalMessages / daysWithMessages : 0;
  
  const { longestStreak, currentStreak } = calculateStreaks(dayStats);
  
  return {
    totalMessages,
    totalWords,
    activeHours,
    senderStats,
    mostActiveDay,
    mostSilentDay: mostSilentDay || mostActiveDay,
    averagePerDay,
    longestStreak,
    currentStreak
  };
};

const calculateStreaks = (dayStats: Record<string, DayStats>): { longestStreak: number; currentStreak: number } => {
  const dates = Object.keys(dayStats).sort();
  if (dates.length === 0) return { longestStreak: 0, currentStreak: 0 };
  
  let longestStreak = 1;
  let currentStreak = 1;
  
  for (let i = 1; i < dates.length; i++) {
    const prevDate = new Date(dates[i - 1]);
    const currDate = new Date(dates[i]);
    const diffDays = Math.round((currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) {
      currentStreak++;
      longestStreak = Math.max(longestStreak, currentStreak);
    } else {
      currentStreak = 1;
    }
  }
  
  const today = formatDate(new Date());
  const lastDate = dates[dates.length - 1];
  const daysSinceLast = Math.round((new Date(today).getTime() - new Date(lastDate).getTime()) / (1000 * 60 * 60 * 24));
  
  const finalCurrentStreak = daysSinceLast <= 1 ? currentStreak : 0;
  
  return { longestStreak, currentStreak: finalCurrentStreak };
};

export const calculateWordCloud = (chatData: ChatData, limit: number = 100): WordItem[] => {
  const allText = chatData.messages
    .filter(m => m.type === 'text')
    .map(m => m.content)
    .join(' ');
  
  const words = extractWords(allText);
  const freqMap = countWordFrequency(words);
  
  return getTopWords(freqMap, limit);
};

export const calculateMonthSummary = (
  chatData: ChatData,
  year: number,
  month: number
): MonthSummary | null => {
  const monthStart = new Date(year, month, 1);
  const monthEnd = new Date(year, month + 1, 0);
  
  const monthMessages = chatData.messages.filter(msg => {
    const msgDate = new Date(msg.timestamp);
    return msgDate >= monthStart && msgDate <= monthEnd;
  });
  
  if (monthMessages.length === 0) return null;
  
  let totalMessages = 0;
  let totalWords = 0;
  const monthDayStats: Record<string, DayStats> = {};
  const monthText: string[] = [];
  const allSentences: string[] = [];
  
  for (const msg of monthMessages) {
    if (msg.type !== 'text') continue;
    
    totalMessages++;
    const wordCount = msg.content.replace(/\s/g, '').length;
    totalWords += wordCount;
    monthText.push(msg.content);
    
    const sentences = msg.content.split(/[。！？.!?\n]/).filter(s => s.trim().length > 3);
    allSentences.push(...sentences);
    
    const date = formatDate(new Date(msg.timestamp));
    if (!monthDayStats[date]) {
      monthDayStats[date] = {
        date,
        messageCount: 0,
        wordCount: 0,
        senders: {}
      };
    }
    monthDayStats[date].messageCount++;
    monthDayStats[date].wordCount += wordCount;
    monthDayStats[date].senders[msg.sender] = (monthDayStats[date].senders[msg.sender] || 0) + 1;
  }
  
  const words = extractWords(monthText.join(' '));
  const freqMap = countWordFrequency(words);
  const topWords = getTopWords(freqMap, 15);
  
  const goldenSentences = allSentences
    .filter(s => s.length >= 5 && s.length <= 50)
    .sort((a, b) => b.length - a.length)
    .slice(0, 3);
  
  const dayStatsArray = Object.values(monthDayStats);
  let busiestDay = dayStatsArray[0];
  let quietestDay = dayStatsArray[0];
  
  for (const ds of dayStatsArray) {
    if (ds.messageCount > busiestDay.messageCount) busiestDay = ds;
    if (ds.messageCount < quietestDay.messageCount) quietestDay = ds;
  }
  
  const daysInMonth = getDaysInMonth(year, month);
  const daysWithMessages = dayStatsArray.length;
  const averagePerDay = daysWithMessages > 0 ? totalMessages / daysWithMessages : 0;
  
  const messageFrequency = totalMessages / daysInMonth;
  let weatherType: MonthSummary['weatherType'];
  
  if (messageFrequency > 50) weatherType = 'aurora';
  else if (messageFrequency > 30) weatherType = 'sunny';
  else if (messageFrequency > 15) weatherType = 'cloudy';
  else if (messageFrequency > 5) weatherType = 'rainy';
  else weatherType = 'snowy';
  
  return {
    year,
    month,
    totalMessages,
    totalWords,
    topWords,
    goldenSentences,
    busiestDay,
    quietestDay,
    weatherType,
    daysWithMessages,
    averagePerDay
  };
};

export const getMostActiveHour = (activeHours: Record<number, number>): number => {
  let maxHour = 0;
  let maxCount = 0;
  
  for (let i = 0; i < 24; i++) {
    if (activeHours[i] > maxCount) {
      maxCount = activeHours[i];
      maxHour = i;
    }
  }
  
  return maxHour;
};
