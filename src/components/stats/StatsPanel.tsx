import { useMemo } from 'react';
import { useTheme } from '@/hooks/useTheme';
import { useChatStore } from '@/store/useChatStore';
import StatCard from './StatCard';
import { getHoursLabel } from '@/utils/dateUtils';
import { Statistics } from '@/types';

interface StatsPanelProps {
  statistics?: Statistics | null;
}

const StatsPanel = ({ statistics: propStatistics }: StatsPanelProps) => {
  const { currentTheme } = useTheme();
  const storeStatistics = useChatStore(state => state.statistics);
  const statistics = propStatistics !== undefined ? propStatistics : storeStatistics;

  const mostActiveHour = useMemo(() => {
    if (!statistics) return 0;
    let maxHour = 0;
    let maxCount = 0;
    for (let i = 0; i < 24; i++) {
      if ((statistics.activeHours[i] || 0) > maxCount) {
        maxCount = statistics.activeHours[i];
        maxHour = i;
      }
    }
    return maxHour;
  }, [statistics]);

  if (!statistics) {
    return (
      <div 
        className="rounded-2xl p-8 text-center"
        style={{ backgroundColor: currentTheme.colors.cardBg }}
      >
        <p style={{ color: currentTheme.colors.textSecondary }}>暂无数据</p>
      </div>
    );
  }

  const stats = [
    {
      title: '总消息数',
      value: statistics.totalMessages,
      suffix: '条',
      icon: '💬',
      description: `平均每日 ${statistics.averagePerDay.toFixed(1)} 条`
    },
    {
      title: '总字数',
      value: statistics.totalWords,
      suffix: '字',
      icon: '📝',
      description: `平均每条 ${statistics.totalWords > 0 ? (statistics.totalWords / statistics.totalMessages).toFixed(1) : 0} 字`
    },
    {
      title: '最长连续',
      value: statistics.longestStreak,
      suffix: '天',
      icon: '🔥',
      description: `当前连续 ${statistics.currentStreak} 天`
    },
    {
      title: '最活跃时段',
      value: mostActiveHour,
      suffix: '时',
      icon: '⏰',
      formatter: (v: number) => `${v}:00`,
      description: `${getHoursLabel(mostActiveHour)} 最活跃`
    }
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, index) => (
        <StatCard key={index} {...stat} />
      ))}
    </div>
  );
};

export default StatsPanel;
