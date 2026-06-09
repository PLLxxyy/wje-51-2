import { useMemo } from 'react';
import { useTheme } from '@/hooks/useTheme';
import { useChatStore } from '@/store/useChatStore';
import { getHoursLabel } from '@/utils/dateUtils';
import { Statistics } from '@/types';

interface HourChartProps {
  statistics?: Statistics | null;
}

const HourChart = ({ statistics: propStatistics }: HourChartProps) => {
  const { currentTheme } = useTheme();
  const storeStatistics = useChatStore(state => state.statistics);
  const statistics = propStatistics !== undefined ? propStatistics : storeStatistics;

  const chartData = useMemo(() => {
    if (!statistics) return [];
    
    const maxValue = Math.max(...Object.values(statistics.activeHours), 1);
    
    return Array.from({ length: 24 }, (_, i) => ({
      hour: i,
      value: statistics.activeHours[i] || 0,
      height: `${(statistics.activeHours[i] || 0) / maxValue * 100}%`,
      label: getHoursLabel(i)
    }));
  }, [statistics]);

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
      <div className="mb-4">
        <h3 
          className="text-base font-bold"
          style={{ color: currentTheme.colors.text }}
        >
          活跃时段分布
        </h3>
        <p 
          className="text-sm mt-1"
          style={{ color: currentTheme.colors.textSecondary }}
        >
          最活跃时段：
          <span 
            className="font-bold ml-1"
            style={{ color: currentTheme.colors.accent }}
          >
            {mostActiveHour}:00 ~ {mostActiveHour + 1}:00
          </span>
          <span className="ml-1">({getHoursLabel(mostActiveHour)})</span>
        </p>
      </div>

      <div className="relative h-40 flex items-end space-x-1">
        {chartData.map(({ hour, value, height, label }) => {
          const isPeak = hour === mostActiveHour;
          return (
            <div 
              key={hour} 
              className="flex-1 flex flex-col items-center group"
            >
              <div className="relative w-full flex justify-center">
                <div 
                  className="w-full max-w-[20px] rounded-t transition-all duration-300 group-hover:opacity-80"
                  style={{ 
                    height,
                    backgroundColor: isPeak 
                      ? currentTheme.colors.accent 
                      : currentTheme.colors.accent + '50',
                    minHeight: value > 0 ? '4px' : '2px'
                  }}
                />
                <div 
                  className="absolute -top-8 opacity-0 group-hover:opacity-100 transition-opacity px-2 py-1 rounded text-xs whitespace-nowrap z-10"
                  style={{ 
                    backgroundColor: currentTheme.colors.text,
                    color: currentTheme.colors.cardBg
                  }}
                >
                  {String(hour).padStart(2, '0')}:00 - {value} 条
                </div>
              </div>
              <div 
                className="text-xs mt-2"
                style={{ 
                  color: hour % 6 === 0 ? currentTheme.colors.text : 'transparent'
                }}
              >
                {hour}
              </div>
            </div>
          );
        })}
      </div>

      <div 
        className="mt-4 flex items-center justify-center space-x-4 text-xs"
        style={{ color: currentTheme.colors.textSecondary }}
      >
        {[0, 6, 12, 18].map(hour => (
          <div key={hour} className="text-center">
            <div>{String(hour).padStart(2, '0')}:00</div>
            <div className="text-[10px]">{getHoursLabel(hour)}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HourChart;
