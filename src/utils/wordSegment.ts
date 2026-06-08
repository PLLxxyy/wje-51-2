const STOPWORDS = new Set([
  '的', '了', '是', '我', '你', '他', '她', '它', '我们', '你们', '他们', '她们',
  '这', '那', '个', '就', '都', '也', '还', '很', '有', '在', '和', '与', '或',
  '啊', '哦', '嗯', '哎', '哈', '哈哈', '喔', '呀', '吧', '呢', '吗', '啦',
  '一', '不', '人', '大', '中', '上', '下', '而', '之', '以', '于', '等', '及',
  'the', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should',
  'may', 'might', 'must', 'shall', 'can', 'need', 'dare', 'ought', 'used',
  'to', 'of', 'in', 'for', 'on', 'with', 'at', 'by', 'from', 'as', 'into',
  'through', 'during', 'before', 'after', 'above', 'below', 'between',
  'i', 'you', 'he', 'she', 'it', 'we', 'they', 'me', 'him', 'her', 'us', 'them',
  'my', 'your', 'his', 'its', 'our', 'their', 'this', 'that', 'these', 'those',
  'am', 'so', 'not', 'no', 'yes', 'but', 'and', 'or', 'if', 'then', 'else',
  'what', 'when', 'where', 'who', 'which', 'why', 'how', 'all', 'any', 'each',
  'few', 'more', 'most', 'other', 'some', 'such', 'no', 'nor', 'too', 'very',
  'just', 'also', 'now', 'here', 'there', 'then', 'once', 'only'
]);

const removePunctuation = (text: string): string => {
  return text.replace(/[\p{P}\p{S}\s\d]/gu, ' ').trim();
};

const segmentChinese = (text: string): string[] => {
  const words: string[] = [];
  const cleaned = removePunctuation(text);
  
  const regex = /[\u4e00-\u9fa5]+|[a-zA-Z]+/g;
  let match;
  
  while ((match = regex.exec(cleaned)) !== null) {
    const token = match[0];
    
    if (/^[a-zA-Z]+$/.test(token)) {
      if (token.length > 1 && !STOPWORDS.has(token.toLowerCase())) {
        words.push(token.toLowerCase());
      }
    } else {
      const chineseWords = segmentChineseText(token);
      chineseWords.forEach(w => {
        if (w.length >= 2 && !STOPWORDS.has(w)) {
          words.push(w);
        }
      });
    }
  }
  
  return words;
};

const segmentChineseText = (text: string): string[] => {
  const words: string[] = [];
  let i = 0;
  
  while (i < text.length) {
    let matched = false;
    
    for (let len = Math.min(4, text.length - i); len >= 2; len--) {
      const candidate = text.substring(i, i + len);
      if (isCommonWord(candidate)) {
        words.push(candidate);
        i += len;
        matched = true;
        break;
      }
    }
    
    if (!matched) {
      words.push(text[i]);
      i++;
    }
  }
  
  return words;
};

const COMMON_WORDS = new Set([
  '今天', '明天', '昨天', '现在', '时间', '一起', '知道', '什么', '怎么', '为什么',
  '可以', '可能', '应该', '需要', '感觉', '看看', '谢谢', '不好意思', '麻烦',
  '没问题', '好的', '好吧', '好呀', '好滴', '嗯嗯', '哈哈', '嘻嘻', '嘿嘿',
  '开心', '快乐', '喜欢', '爱你', '想你', '晚安', '早安', '拜拜', '再见',
  '吃饭', '睡觉', '上班', '下班', '周末', '放假', '旅游', '玩', '看电影',
  '学习', '工作', '生活', '朋友', '家人', '老公', '老婆', '宝贝', '亲爱的',
  '真的', '假的', '是的', '对的', '没错', '肯定', '当然', '必须',
  '消息', '聊天', '记录', '天气', '下雨', '晴天', '阴天', '雪天',
  '妈妈', '爸爸', '哥哥', '姐姐', '弟弟', '妹妹',
  '北京', '上海', '广州', '深圳', '杭州', '成都', '重庆', '武汉', '西安',
  '中国', '美国', '日本', '韩国', '英国', '法国', '德国',
  '手机', '电脑', '微信', 'QQ', '支付宝', '淘宝', '京东', '抖音', 'B站'
]);

const isCommonWord = (word: string): boolean => {
  return COMMON_WORDS.has(word);
};

export const extractWords = (text: string): string[] => {
  return segmentChinese(text);
};

export const countWordFrequency = (words: string[]): Map<string, number> => {
  const freqMap = new Map<string, number>();
  
  words.forEach(word => {
    freqMap.set(word, (freqMap.get(word) || 0) + 1);
  });
  
  return freqMap;
};

export const getTopWords = (freqMap: Map<string, number>, topN: number = 100) => {
  return Array.from(freqMap.entries())
    .map(([word, count]) => ({ word, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, topN);
};
