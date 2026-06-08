import { forwardRef, useMemo } from 'react';
import { Download, Share2 } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';
import { MonthSummary } from '@/types';
import { formatDateCN, getMonthName } from '@/utils/dateUtils';
import { cn } from '@/lib/utils';

interface SummaryCardProps {
  summary: MonthSummary;
  participants: string[];
}

const weatherIcons: Record<string, string> = {
  sunny: '☀️',
  cloudy: '⛅',
  rainy: '🌧️',
  snowy: '❄️',
  aurora: '🌌'
};

const weatherNames: Record<string, string> = {
  sunny: '艳阳高照',
  cloudy: '多云转晴',
  rainy: '细雨绵绵',
  snowy: '雪落无声',
  aurora: '极光闪耀'
};

const SummaryCard = forwardRef<HTMLDivElement, SummaryCardProps>(
  ({ summary, participants }, ref) => {
    const { currentTheme } = useTheme();

    const weatherIcon = weatherIcons[summary.weatherType] || '⛅';
    const weatherName = weatherNames[summary.weatherType] || '天气不错';

    return (
      <div className="space-y-4">
        <div 
          ref={ref}
          className="rounded-3xl p-8 relative overflow-hidden"
          style={{ 
            background: `linear-gradient(135deg, ${currentTheme.colors.levels[0]} 0%, ${currentTheme.colors.levels[2]} 50%, ${currentTheme.colors.levels[4]} 100%)`,
          }}
        >
          <div 
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage: `radial-gradient(circle at 20% 80%, ${currentTheme.colors.accent} 0%, transparent 50%),
                               radial-gradient(circle at 80% 20%, ${currentTheme.colors.accent} 0%, transparent 50%)`
            }}
          />

          <div className="relative z-10">
            <div className="text-center mb-6">
              <div className="text-6xl mb-2">{weatherIcon}</div>
              <h2 
                className="text-3xl font-bold"
                style={{ color: currentTheme.colors.text }}
              >
                {summary.year}年{getMonthName(summary.month)}
              </h2>
              <p 
                className="text-lg mt-1"
                style={{ color: currentTheme.colors.textSecondary }}
              >
                {weatherName}
              </p>
            </div>

            <div 
              className="rounded-2xl p-6 mb-6"
              style={{ backgroundColor: `${currentTheme.colors.cardBg}dd` }}
            >
              <div className="grid grid-cols-2 gap-6 text-center">
                <div>
                  <div 
                    className="text-4xl font-bold"
                    style={{ color: currentTheme.colors.accent }}
                  >
                    {summary.totalMessages.toLocaleString()}
                  </div>
                  <div 
                    className="text-sm mt-1"
                    style={{ color: currentTheme.colors.textSecondary }}
                  >
                    条消息
                  </div>
                </div>
                <div>
                  <div 
                    className="text-4xl font-bold"
                    style={{ color: currentTheme.colors.accent }}
                  >
                    {summary.totalWords.toLocaleString()}
                  </div>
                  <div 
                    className="text-sm mt-1"
                    style={{ color: currentTheme.colors.textSecondary }}
                  >
                    个字
                  </div>
                </div>
                <div>
                  <div 
                    className="text-4xl font-bold"
                    style={{ color: currentTheme.colors.accent }}
                  >
                    {summary.daysWithMessages}
                  </div>
                  <div 
                    className="text-sm mt-1"
                    style={{ color: currentTheme.colors.textSecondary }}
                  >
                    天有对话
                  </div>
                </div>
                <div>
                  <div 
                    className="text-4xl font-bold"
                    style={{ color: currentTheme.colors.accent }}
                  >
                    {summary.averagePerDay.toFixed(0)}
                  </div>
                  <div 
                    className="text-sm mt-1"
                    style={{ color: currentTheme.colors.textSecondary }}
                  >
                    日均消息
                  </div>
                </div>
              </div>
            </div>

            {summary.topWords.length > 0 && (
              <div 
                className="rounded-2xl p-6 mb-6"
                style={{ backgroundColor: `${currentTheme.colors.cardBg}dd` }}
              >
                <h3 
                  className="text-lg font-bold mb-4"
                  style={{ color: currentTheme.colors.text }}
                >
                  本月热词
                </h3>
                <div className="flex flex-wrap gap-2">
                  {summary.topWords.slice(0, 10).map((item, index) => (
                    <span
                      key={item.word}
                      className="px-3 py-1 rounded-full text-sm font-medium"
                      style={{
                        backgroundColor: currentTheme.colors.levels[
                          index < 3 ? 4 : index < 6 ? 3 : 2
                        ],
                        color: currentTheme.colors.text
                      }}
                    >
                      {item.word}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {summary.goldenSentences.length > 0 && (
              <div 
                className="rounded-2xl p-6 mb-6"
                style={{ backgroundColor: `${currentTheme.colors.cardBg}dd` }}
              >
                <h3 
                  className="text-lg font-bold mb-4"
                  style={{ color: currentTheme.colors.text }}
                >
                  ✨ 金句摘录
                </h3>
                <div className="space-y-3">
                  {summary.goldenSentences.map((sentence, index) => (
                    <blockquote
                      key={index}
                      className="pl-4 border-l-4 italic"
                      style={{ 
                        borderColor: currentTheme.colors.accent,
                        color: currentTheme.colors.textSecondary
                      }}
                    >
                      "{sentence}"
                    </blockquote>
                  ))}
                </div>
              </div>
            )}

            <div 
              className="rounded-2xl p-6 mb-6"
              style={{ backgroundColor: `${currentTheme.colors.cardBg}dd` }}
            >
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p 
                    className="text-sm mb-1"
                    style={{ color: currentTheme.colors.textSecondary }}
                  >
                    🔥 最热闹的一天
                  </p>
                  <p 
                    className="font-medium"
                    style={{ color: currentTheme.colors.text }}
                  >
                    {formatDateCN(summary.busiestDay.date)}
                  </p>
                  <p 
                    className="text-sm"
                    style={{ color: currentTheme.colors.accent }}
                  >
                    {summary.busiestDay.messageCount} 条消息
                  </p>
                </div>
                <div>
                  <p 
                    className="text-sm mb-1"
                    style={{ color: currentTheme.colors.textSecondary }}
                  >
                    😶 最安静的一天
                  </p>
                  <p 
                    className="font-medium"
                    style={{ color: currentTheme.colors.text }}
                  >
                    {formatDateCN(summary.quietestDay.date)}
                  </p>
                  <p 
                    className="text-sm"
                    style={{ color: currentTheme.colors.textSecondary }}
                  >
                    {summary.quietestDay.messageCount} 条消息
                  </p>
                </div>
              </div>
            </div>

            <div 
              className="text-center pt-4 border-t"
              style={{ borderColor: currentTheme.colors.border }}
            >
              <p 
                className="text-sm"
                style={{ color: currentTheme.colors.textSecondary }}
              >
                {participants.join(' & ')} · 对话气象站
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }
);

SummaryCard.displayName = 'SummaryCard';

export default SummaryCard;
