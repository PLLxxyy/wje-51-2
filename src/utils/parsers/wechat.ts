import { Message } from '@/types';
import { formatDate } from '@/utils/dateUtils';

const WECHAT_PATTERN = /^(\d{4}-\d{2}-\d{2}\s\d{2}:\d{2}:\d{2})\s(.+?)$/;

export const isWeChatFormat = (text: string): boolean => {
  const lines = text.split('\n').filter(l => l.trim());
  let matchCount = 0;
  for (const line of lines.slice(0, 20)) {
    if (WECHAT_PATTERN.test(line.trim())) {
      matchCount++;
    }
  }
  return matchCount >= 2;
};

export const parseWeChat = (text: string): Message[] => {
  const messages: Message[] = [];
  const lines = text.split('\n');
  
  let currentMessage: Partial<Message> | null = null;
  let idCounter = 0;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    
    const match = line.match(WECHAT_PATTERN);
    
    if (match) {
      if (currentMessage && currentMessage.content) {
        messages.push(currentMessage as Message);
      }
      
      const [, timestampStr, sender] = match;
      const timestamp = new Date(timestampStr).getTime();
      
      currentMessage = {
        id: `msg_${idCounter++}`,
        timestamp,
        sender: sender.trim(),
        content: '',
        type: 'text'
      };
    } else if (currentMessage) {
      if (line === '[图片]' || line === '[图片消息]') {
        currentMessage.type = 'image';
        currentMessage.content = line;
      } else if (line.startsWith('[') && line.endsWith(']') && line.length <= 10) {
        currentMessage.type = 'emoji';
        currentMessage.content = line;
      } else {
        currentMessage.content = currentMessage.content 
          ? currentMessage.content + '\n' + line 
          : line;
      }
    }
  }
  
  if (currentMessage && currentMessage.content) {
    messages.push(currentMessage as Message);
  }
  
  return messages;
};
