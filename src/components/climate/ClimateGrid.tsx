import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '@/hooks/useTheme';
import { useChatStore } from '@/store/useChatStore';
import { formatDateCN, getMonthName, getWeekdayName } from '@/utils/dateUtils';
import { DayStats, Statistics, ChatData } from '@/types';
import { cn } from '@/lib/utils';

interface HoverInfo {
  date: string;
  x: number;
  y: number;
  dayStats: DayStats | undefined;
  isMostActive: boolean;
  isMostSilent: boolean;
}

interface ClimateGridProps {
  chatData?: ChatData | null;
  statistics?: Statistics | null;
  dayStats?: Record<string, DayStats>;
}

const ClimateGrid = ({ chatData: propChatData, statistics: propStatistics, dayStats: propDayStats }: ClimateGridProps) => {
  const { currentTheme } = useTheme();
  const navigate = useNavigate();
  const storeChatData = useChatStore(state => state.chatData);
  const storeStatistics = useChatStore(state => state.statistics);
  const chatData = propChatData !== undefined ? propChatData : storeChatData;
  const statistics = propStatistics !== undefined ? propStatistics : storeStatistics;
  const dayStats = propDayStats !== undefined ? propDayStats : chatData?.dayStats;
  const selectMonth = useChatStore(state => state.selectMonth);
  const [hoverInfo, setHoverInfo] = useState<HoverInfo | null>(null);

  const year = useMemo(() => {
    if (!chatData) return new Date().getFullYear();
    return new Date(chatData.startDate).getFullYear();
  }, [chatData]);

  const { weeks, monthLabels } = useMemo(() => {
    if (!chatData || !dayStats) return { weeks: [], monthLabels: [] };

    const startDate = new Date(chatData.startDate);
    const endDate = new Date(chatData.endDate);
    
    const firstDay = new Date(year, 0, 1);
    const lastDay = new Date(year, 11, 31);
    
    const days: { date: Date; dayStats?: DayStats }[] = [];
    
    for (let d = new Date(firstDay); d <= lastDay; d.setDate(d.getDate() + 1)) {
      const dateKey = formatDateKey(d);
      days.push({
        date: new Date(d),
        dayStats: dayStats[dateKey]
      });
    }

    const firstDayOfWeek = firstDay.getDay();
    const prefixDays = firstDayOfWeek;
    
    const allCells: ({ date: Date; dayStats?: DayStats } | null)[] = [
      ...Array(prefixDays).fill(null),
      ...days
    ];

    const weeks: ({ date: Date; dayStats?: DayStats } | null)[][] = [];
    for (let i = 0; i < allCells.length; i += 7) {
      weeks.push(allCells.slice(i, i + 7) as ({ date: Date; dayStats?: DayStats } | null)[]);
    }

    const monthLabels: { month: number; weekIndex: number }[] = [];
    let currentMonth = -1;
    
    weeks.forEach((week, weekIndex) => {
      week.forEach(cell => {
        if (cell) {
          const month = cell.date.getMonth();
          if (month !== currentMonth) {
            currentMonth = month;
            monthLabels.push({ month, weekIndex });
          }
        }
      });
    });

    return { weeks, monthLabels };
  }, [chatData, dayStats, year]);

  const formatDateKey = (date: Date): string => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  const getLevel = (count: number): number => {
    if (!statistics) return 0;
    const maxCount = statistics.mostActiveDay.messageCount;
    if (count === 0) return 0;
    if (maxCount === 0) return 1;
    
    const ratio = count / maxCount;
    if (ratio < 0.2) return 1;
    if (ratio < 0.4) return 2;
    if (ratio < 0.6) return 3;
    if (ratio < 0.8) return 4;
    return 4;
  };

  const getWeatherIcon = (count: number): string => {
    if (!statistics) return '🌫️';
    const maxCount = statistics.mostActiveDay.messageCount;
    if (count === 0) return '🌫️';
    const ratio = count / maxCount;
    if (ratio >= 0.8) return '☀️';
    if (ratio >= 0.5) return '⛅';
    if (ratio >= 0.2) return '☁️';
    return '🌧️';
  };

  const handleCellClick = (cell: { date: Date; dayStats?: DayStats } | null) => {
    if (!cell) return;
    selectMonth(cell.date.getFullYear(), cell.date.getMonth());
    navigate('/summary');
  };

  const handleMouseEnter = (
    e: React.MouseEvent,
    cell: { date: Date; dayStats?: DayStats } | null
  ) => {
    if (!cell) return;
    
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const dateKey = formatDateKey(cell.date);
    
    setHoverInfo({
      date: formatDateCN(cell.date),
      x: rect.left + rect.width / 2,
      y: rect.top - 10,
      dayStats: cell.dayStats,
      isMostActive: statistics?.mostActiveDay.date === dateKey,
      isMostSilent: statistics?.mostSilentDay.date === dateKey,
    });
  };

  const weekdays = ['日', '一', '二', '三', '四', '五', '六'];

  if (!chatData || !statistics) {
    return (
      <div 
        className="rounded-2xl p-8 text-center"
        style={{ backgroundColor: currentTheme.colors.cardBg }}
      >
        <p style={{ color: currentTheme.colors.textSecondary }}>暂无数据</p>
      </div>
    );
  }

  return (
    <div className="relative">
      <div 
        className="rounded-2xl p-4 sm:p-6 overflow-x-auto"
        style={{ 
          backgroundColor: currentTheme.colors.cardBg,
          boxShadow: currentTheme.colors.shadow
        }}
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 
              className="text-xl font-bold"
              style={{ color: currentTheme.colors.text }}
            >
              {year} 年度聊天气候图
            </h2>
            <p 
              className="text-sm mt-1"
              style={{ color: currentTheme.colors.textSecondary }}
            >
              每一格代表一天，颜色越深代表聊天越热烈
            </p>
          </div>
          
          <div className="flex items-center space-x-3">
            <div 
              className="flex items-center space-x-2 text-sm"
              style={{ color: currentTheme.colors.textSecondary }}
            >
              <span>少</span>
              <div className="flex space-x-1">
                {[0, 1, 2, 3, 4].map(level => (
                  <div
                    key={level}
                    className="w-3 h-3 rounded-sm"
                    style={{ 
                      backgroundColor: level === 0 
                        ? currentTheme.colors.bgSecondary
                        : currentTheme.colors.levels[level - 1]
                    }}
                  />
                ))}
              </div>
              <span>多</span>
            </div>
          </div>
        </div>

        <div className="inline-block min-w-full">
          <div className="flex mb-2">
            <div className="w-8" />
            {monthLabels.map(({ month, weekIndex }) => (
              <div
                key={`${month}-${weekIndex}`}
                className="text-xs font-medium"
                style={{ 
                  color: currentTheme.colors.textSecondary,
                  width: `${(100 / weeks.length) * 1}%`,
                  minWidth: '18px'
                }}
              >
                {getMonthName(month).charAt(0)}
              </div>
            ))}
          </div>

          <div className="flex">
            <div className="flex flex-col space-y-1 mr-2">
              {weekdays.map((day, i) => (
                <div
                  key={i}
                  className="h-3 text-xs flex items-center justify-end pr-1"
                  style={{ color: currentTheme.colors.textSecondary }}
                >
                  {i % 2 === 1 ? day : ''}
                </div>
              ))}
            </div>

            <div className="flex space-y-1 flex-col">
              {weeks.map((week, weekIndex) => (
                <div key={weekIndex} className="flex space-x-1">
                  {week.map((cell, dayIndex) => {
                    if (!cell) {
                      return <div key={dayIndex} className="w-3 h-3" />;
                    }

                    const dateKey = formatDateKey(cell.date);
                    const count = cell.dayStats?.messageCount || 0;
                    const level = getLevel(count);
                    const isMostActive = statistics.mostActiveDay.date === dateKey;
                    const isMostSilent = statistics.mostSilentDay.date === dateKey;

                    return (
                      <div
                        key={dayIndex}
                        onClick={() => handleCellClick(cell)}
                        onMouseEnter={(e) => handleMouseEnter(e, cell)}
                        onMouseLeave={() => setHoverInfo(null)}
                        className={cn(
                          "w-3 h-3 rounded-sm cursor-pointer transition-all duration-200",
                          "hover:scale-150 hover:z-10",
                          (isMostActive || isMostSilent) && "ring-2 ring-offset-1"
                        )}
                        style={{
                          backgroundColor: level === 0 
                            ? currentTheme.colors.bgSecondary
                            : currentTheme.colors.levels[level - 1],
                          boxShadow: (isMostActive || isMostSilent) 
                            ? `0 0 0 2px ${currentTheme.colors.cardBg}, 0 0 0 4px ${isMostActive ? currentTheme.colors.accent : '#6B7280'}` 
                            : 'none'
                        }}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div 
          className="mt-6 flex flex-wrap gap-3 text-sm"
          style={{ color: currentTheme.colors.textSecondary }}
        >
          <div className="flex items-center space-x-2">
            <span 
              className="w-4 h-4 rounded-full flex items-center justify-center text-xs"
              style={{ backgroundColor: currentTheme.colors.accent + '20' }}
            >
              ☀️
            </span>
            <span>
              最热聊日：{formatDateCN(statistics.mostActiveDay.date)} 
              <span 
                className="font-bold ml-1"
                style={{ color: currentTheme.colors.accent }}
              >
                {statistics.mostActiveDay.messageCount} 条
              </span>
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <span 
              className="w-4 h-4 rounded-full flex items-center justify-center text-xs"
              style={{ backgroundColor: '#6B728020' }}
            >
              🌧️
            </span>
            <span>
              最沉默日：{formatDateCN(statistics.mostSilentDay.date)}
              <span className="font-bold ml-1">
                {statistics.mostSilentDay.messageCount} 条
              </span>
            </span>
          </div>
        </div>
      </div>

      {hoverInfo && (
        <div
          className="fixed z-50 pointer-events-none transform -translate-x-1/2 -translate-y-full"
          style={{ left: hoverInfo.x, top: hoverInfo.y }}
        >
          <div 
            className="px-3 py-2 rounded-lg shadow-lg text-sm whitespace-nowrap"
            style={{ 
              backgroundColor: currentTheme.colors.cardBg,
              border: `1px solid ${currentTheme.colors.border}`,
            }}
          >
            <div 
              className="font-medium mb-1"
              style={{ color: currentTheme.colors.text }}
            >
              {hoverInfo.date}
            </div>
            <div style={{ color: currentTheme.colors.textSecondary }}>
              {hoverInfo.dayStats ? (
                <>
                  <div className="flex items-center space-x-2">
                    <span>{getWeatherIcon(hoverInfo.dayStats.messageCount)}</span>
                    <span>
                      <span style={{ color: currentTheme.colors.accent }} className="font-bold">
                        {hoverInfo.dayStats.messageCount}
                      </span> 条消息
                    </span>
                  </div>
                  {hoverInfo.isMostActive && (
                    <div 
                      className="text-xs mt-1 font-medium"
                      style={{ color: currentTheme.colors.accent }}
                    >
                      🔥 年度最热聊日
                    </div>
                  )}
                  {hoverInfo.isMostSilent && (
                    <div 
                      className="text-xs mt-1 font-medium"
                      style={{ color: '#6B7280' }}
                    >
                      😶 年度最沉默日
                    </div>
                  )}
                </>
              ) : (
                <span>暂无聊天记录</span>
              )}
            </div>
            <div 
              className="absolute left-1/2 -bottom-1 w-2 h-2 rotate-45"
              style={{ 
                backgroundColor: currentTheme.colors.cardBg,
                borderRight: `1px solid ${currentTheme.colors.border}`,
                borderBottom: `1px solid ${currentTheme.colors.border}`,
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ClimateGrid;
