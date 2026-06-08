import { Message, ChatData, DayStats } from '@/types';
import { formatDate } from '@/utils/dateUtils';
import { isWeChatFormat, parseWeChat } from './wechat';
import { isQQFormat, parseQQ } from './qq';
import { isTelegramFormat, parseTelegram } from './telegram';

export type ParserType = 'wechat' | 'qq' | 'telegram' | 'auto';

export const detectFormat = (text: string): ParserType => {
  if (isTelegramFormat(text)) return 'telegram';
  if (isWeChatFormat(text)) return 'wechat';
  if (isQQFormat(text)) return 'qq';
  return 'auto';
};

export const parseMessages = (text: string, format: ParserType = 'auto'): Message[] => {
  const detectedFormat = format === 'auto' ? detectFormat(text) : format;
  
  switch (detectedFormat) {
    case 'wechat':
      return parseWeChat(text);
    case 'qq':
      return parseQQ(text);
    case 'telegram':
      return parseTelegram(text);
    default:
      return parseWeChat(text) || parseQQ(text) || [];
  }
};

export const buildChatData = (messages: Message[]): ChatData => {
  if (messages.length === 0) {
    return {
      messages: [],
      participants: [],
      startDate: '',
      endDate: '',
      dayStats: {}
    };
  }
  
  const sortedMessages = [...messages].sort((a, b) => a.timestamp - b.timestamp);
  
  const participants = Array.from(new Set(sortedMessages.map(m => m.sender)));
  
  const startDate = formatDate(new Date(sortedMessages[0].timestamp));
  const endDate = formatDate(new Date(sortedMessages[sortedMessages.length - 1].timestamp));
  
  const dayStats: Record<string, DayStats> = {};
  
  for (const msg of sortedMessages) {
    const date = formatDate(new Date(msg.timestamp));
    
    if (!dayStats[date]) {
      dayStats[date] = {
        date,
        messageCount: 0,
        wordCount: 0,
        senders: {}
      };
    }
    
    dayStats[date].messageCount++;
    
    if (msg.type === 'text') {
      const wordCount = countWords(msg.content);
      dayStats[date].wordCount += wordCount;
    }
    
    dayStats[date].senders[msg.sender] = (dayStats[date].senders[msg.sender] || 0) + 1;
  }
  
  return {
    messages: sortedMessages,
    participants,
    startDate,
    endDate,
    dayStats
  };
};

const countWords = (text: string): number => {
  const chineseChars = (text.match(/[\u4e00-\u9fa5]/g) || []).length;
  const englishWords = text.replace(/[\u4e00-\u9fa5]/g, ' ').trim().split(/\s+/).filter(w => w.length > 0).length;
  return chineseChars + englishWords;
};

export const getParserName = (format: ParserType): string => {
  const names: Record<ParserType, string> = {
    wechat: '微信',
    qq: 'QQ',
    telegram: 'Telegram',
    auto: '自动识别'
  };
  return names[format];
};
