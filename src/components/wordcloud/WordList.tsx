import { useMemo } from 'react';
import { useTheme } from '@/hooks/useTheme';
import { useChatStore } from '@/store/useChatStore';
import { cn } from '@/lib/utils';
import { WordItem } from '@/types';

interface WordListProps {
  wordCloudData?: WordItem[];
}

const WordList = ({ wordCloudData: propWordCloudData }: WordListProps) => {
  const { currentTheme } = useTheme();
  const storeWordCloudData = useChatStore(state => state.wordCloudData);
  const wordCloudData = propWordCloudData !== undefined ? propWordCloudData : storeWordCloudData;

  const topWords = useMemo(() => {
    return wordCloudData
      .filter(item => item.word.length >= 2)
      .slice(0, 30);
  }, [wordCloudData]);

  const maxCount = useMemo(() => {
    return Math.max(...topWords.map(w => w.count), 1);
  }, [topWords]);

  if (topWords.length === 0) {
    return (
      <div 
        className="rounded-2xl p-6"
        style={{ backgroundColor: currentTheme.colors.cardBg }}
      >
        <p style={{ color: currentTheme.colors.textSecondary }}>暂无数据</p>
      </div>
    );
  }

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
        高频词排行 TOP 30
      </h3>
      
      <div className="space-y-2 max-h-[500px] overflow-y-auto pr-2">
        {topWords.map((item, index) => (
          <div 
            key={item.word}
            className="flex items-center space-x-3 group"
          >
            <div 
              className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
              style={{ 
                backgroundColor: index < 3 
                  ? currentTheme.colors.accent 
                  : currentTheme.colors.bgSecondary,
                color: index < 3 ? '#fff' : currentTheme.colors.textSecondary
              }}
            >
              {index + 1}
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <span 
                  className="font-medium truncate"
                  style={{ color: currentTheme.colors.text }}
                >
                  {item.word}
                </span>
                <span 
                  className="text-sm font-bold ml-2 flex-shrink-0"
                  style={{ color: currentTheme.colors.accent }}
                >
                  {item.count.toLocaleString()} 次
                </span>
              </div>
              
              <div 
                className="h-2 rounded-full overflow-hidden"
                style={{ backgroundColor: currentTheme.colors.bgSecondary }}
              >
                <div 
                  className="h-full rounded-full transition-all duration-500 ease-out"
                  style={{ 
                    width: `${(item.count / maxCount) * 100}%`,
                    backgroundColor: currentTheme.colors.levels[
                      index < 5 ? 4 : index < 15 ? 3 : index < 25 ? 2 : 1
                    ]
                  }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default WordList;
