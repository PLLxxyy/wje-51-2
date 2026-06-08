import { Message } from '@/types';

interface TelegramMessage {
  id: number;
  type: string;
  date: string;
  date_unixtime: string;
  from: string;
  from_id: string;
  text: string | TelegramTextEntity[];
}

interface TelegramTextEntity {
  type: string;
  text: string;
}

interface TelegramExport {
  name: string;
  type: string;
  id: number;
  messages: TelegramMessage[];
}

export const isTelegramFormat = (text: string): boolean => {
  try {
    const data = JSON.parse(text);
    return data && data.messages && Array.isArray(data.messages) && 
           data.messages.length > 0 && 
           data.messages[0].date_unixtime !== undefined;
  } catch {
    return false;
  }
};

export const parseTelegram = (text: string): Message[] => {
  try {
    const data: TelegramExport = JSON.parse(text);
    const messages: Message[] = [];
    let idCounter = 0;
    
    for (const msg of data.messages) {
      if (msg.type !== 'message') continue;
      
      let content = '';
      if (typeof msg.text === 'string') {
        content = msg.text;
      } else if (Array.isArray(msg.text)) {
        content = msg.text.map(t => typeof t === 'string' ? t : t.text).join('');
      }
      
      if (!content.trim()) continue;
      
      let type: Message['type'] = 'text';
      if ((msg as any).photo) {
        type = 'image';
        content = content || '[图片]';
      } else if (content.startsWith('[') && content.endsWith(']') && content.length <= 10) {
        type = 'emoji';
      }
      
      messages.push({
        id: `msg_${idCounter++}`,
        timestamp: parseInt(msg.date_unixtime) * 1000,
        sender: msg.from || '未知用户',
        content,
        type
      });
    }
    
    return messages;
  } catch (error) {
    console.error('Failed to parse Telegram JSON:', error);
    return [];
  }
};
