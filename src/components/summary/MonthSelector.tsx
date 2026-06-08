import { useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';
import { useChatStore } from '@/store/useChatStore';
import { getMonthName } from '@/utils/dateUtils';
import { cn } from '@/lib/utils';

interface MonthSelectorProps {
  selectedYear: number;
  selectedMonth: number;
  onSelect: (year: number, month: number) => void;
}

const MonthSelector = ({ selectedYear, selectedMonth, onSelect }: MonthSelectorProps) => {
  const { currentTheme } = useTheme();
  const chatData = useChatStore(state => state.chatData);

  const availableMonths = useMemo(() => {
    if (!chatData) return [];
    
    const months = new Set<string>();
    Object.keys(chatData.dayStats).forEach(date => {
      const [year, month] = date.split('-');
      months.add(`${year}-${parseInt(month) - 1}`);
    });
    
    return Array.from(months).map(m => {
      const [year, month] = m.split('-').map(Number);
      return { year, month };
    }).sort((a, b) => {
      if (a.year !== b.year) return a.year - b.year;
      return a.month - b.month;
    });
  }, [chatData]);

  const currentIndex = useMemo(() => {
    return availableMonths.findIndex(
      m => m.year === selectedYear && m.month === selectedMonth
    );
  }, [availableMonths, selectedYear, selectedMonth]);

  const handlePrev = () => {
    if (currentIndex > 0) {
      const prev = availableMonths[currentIndex - 1];
      onSelect(prev.year, prev.month);
    }
  };

  const handleNext = () => {
    if (currentIndex < availableMonths.length - 1) {
      const next = availableMonths[currentIndex + 1];
      onSelect(next.year, next.month);
    }
  };

  return (
    <div 
      className="rounded-2xl p-6"
      style={{ 
        backgroundColor: currentTheme.colors.cardBg,
        boxShadow: currentTheme.colors.shadow
      }}
    >
      <h3 
        className="text-lg font-bold mb-4"
        style={{ color: currentTheme.colors.text }}
      >
        选择月份
      </h3>

      <div className="flex items-center justify-between mb-4">
        <button
          onClick={handlePrev}
          disabled={currentIndex <= 0}
          className={cn(
            "p-2 rounded-lg transition-all",
            currentIndex > 0 ? "hover:scale-105" : "opacity-30 cursor-not-allowed"
          )}
          style={{ color: currentTheme.colors.textSecondary }}
        >
          <ChevronLeft size={20} />
        </button>
        
        <div className="text-center">
          <div 
            className="text-2xl font-bold"
            style={{ color: currentTheme.colors.text }}
          >
            {selectedYear}年 {getMonthName(selectedMonth)}
          </div>
        </div>
        
        <button
          onClick={handleNext}
          disabled={currentIndex >= availableMonths.length - 1}
          className={cn(
            "p-2 rounded-lg transition-all",
            currentIndex < availableMonths.length - 1 ? "hover:scale-105" : "opacity-30 cursor-not-allowed"
          )}
          style={{ color: currentTheme.colors.textSecondary }}
        >
          <ChevronRight size={20} />
        </button>
      </div>

      <div className="grid grid-cols-6 gap-2">
        {availableMonths.map(({ year, month }) => {
          const isSelected = year === selectedYear && month === selectedMonth;
          return (
            <button
              key={`${year}-${month}`}
              onClick={() => onSelect(year, month)}
              className={cn(
                "py-2 px-1 rounded-lg text-sm font-medium transition-all duration-200",
                isSelected ? "scale-105" : "hover:scale-105 opacity-70 hover:opacity-100"
              )}
              style={{
                backgroundColor: isSelected ? currentTheme.colors.accent : currentTheme.colors.bgSecondary,
                color: isSelected ? '#fff' : currentTheme.colors.text,
              }}
            >
              {month + 1}月
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default MonthSelector;
