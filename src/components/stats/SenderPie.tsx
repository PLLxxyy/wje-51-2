import { useMemo } from 'react';
import { useTheme } from '@/hooks/useTheme';
import { useChatStore } from '@/store/useChatStore';
import { Statistics, ChatData } from '@/types';

const COLORS = [
  '#F59E0B', '#EC4899', '#10B981', '#3B82F6', '#8B5CF6',
  '#F97316', '#EF4444', '#06B6D4', '#84CC16', '#6366F1'
];

interface SenderPieProps {
  statistics?: Statistics | null;
  chatData?: ChatData | null;
}

const SenderPie = ({ statistics: propStatistics, chatData: propChatData }: SenderPieProps) => {
  const { currentTheme } = useTheme();
  const storeStatistics = useChatStore(state => state.statistics);
  const storeChatData = useChatStore(state => state.chatData);
  const statistics = propStatistics !== undefined ? propStatistics : storeStatistics;
  const chatData = propChatData !== undefined ? propChatData : storeChatData;

  const senderData = useMemo(() => {
    if (!statistics || !chatData) return [];
    
    const total = statistics.totalMessages;
    
    return chatData.participants.map((sender, index) => {
      const stats = statistics.senderStats[sender] || { count: 0, words: 0 };
      const percentage = total > 0 ? (stats.count / total * 100).toFixed(1) : '0';
      
      return {
        sender,
        count: stats.count,
        words: stats.words,
        percentage,
        color: COLORS[index % COLORS.length],
        angle: (stats.count / total) * 360
      };
    }).sort((a, b) => b.count - a.count);
  }, [statistics, chatData]);

  const conicGradient = useMemo(() => {
    if (senderData.length === 0) return '';
    
    let currentAngle = 0;
    const parts: string[] = [];
    
    senderData.forEach(({ color, angle }) => {
      if (angle > 0) {
        parts.push(`${color} ${currentAngle}deg ${currentAngle + angle}deg`);
        currentAngle += angle;
      }
    });
    
    return `conic-gradient(${parts.join(', ')})`;
  }, [senderData]);

  if (!statistics || !chatData || senderData.length === 0) {
    return (
      <div 
        className="rounded-xl p-5"
        style={{ backgroundColor: currentTheme.colors.cardBg }}
      >
        <p style={{ color: currentTheme.colors.textSecondary }}>暂无数据</p>
      </div>
    );
  }

  return (
    <div 
      className="rounded-xl p-5"
      style={{ 
        backgroundColor: currentTheme.colors.cardBg,
        boxShadow: currentTheme.colors.shadow
      }}
    >
      <h3 
        className="text-base font-bold mb-4"
        style={{ color: currentTheme.colors.text }}
      >
        消息占比
      </h3>

      <div className="flex items-center justify-center mb-4">
        <div className="relative w-40 h-40">
          <div 
            className="w-full h-full rounded-full"
            style={{ background: conicGradient }}
          />
          <div 
            className="absolute inset-4 rounded-full flex items-center justify-center"
            style={{ backgroundColor: currentTheme.colors.cardBg }}
          >
            <div className="text-center">
              <div 
                className="text-2xl font-bold"
                style={{ color: currentTheme.colors.text }}
              >
                {chatData.participants.length}
              </div>
              <div 
                className="text-xs"
                style={{ color: currentTheme.colors.textSecondary }}
              >
                位参与者
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        {senderData.map(({ sender, count, words, percentage, color }) => (
          <div key={sender} className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div 
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: color }}
              />
              <span 
                className="text-sm font-medium"
                style={{ color: currentTheme.colors.text }}
              >
                {sender}
              </span>
            </div>
            <div className="text-right">
              <span 
                className="text-sm font-bold"
                style={{ color: currentTheme.colors.text }}
              >
                {count.toLocaleString()} 条
              </span>
              <span 
                className="text-xs ml-2"
                style={{ color: currentTheme.colors.textSecondary }}
              >
                {percentage}%
              </span>
            </div>
          </div>
        ))}
      </div>

      <div 
        className="mt-4 pt-4 border-t"
        style={{ borderColor: currentTheme.colors.border }}
      >
        <p 
          className="text-xs text-center"
          style={{ color: currentTheme.colors.textSecondary }}
        >
          共 {statistics.totalMessages.toLocaleString()} 条消息，
          {statistics.totalWords.toLocaleString()} 字
        </p>
      </div>
    </div>
  );
};

export default SenderPie;
