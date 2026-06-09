import { useEffect, useRef, useMemo } from 'react';
import WordCloud2 from 'wordcloud';
import { useTheme } from '@/hooks/useTheme';
import { useChatStore } from '@/store/useChatStore';
import { cn } from '@/lib/utils';
import { WordItem } from '@/types';

interface WordCloudProps {
  wordCloudData?: WordItem[];
}

const WordCloud = ({ wordCloudData: propWordCloudData }: WordCloudProps) => {
  const { currentTheme } = useTheme();
  const storeWordCloudData = useChatStore(state => state.wordCloudData);
  const wordCloudData = propWordCloudData !== undefined ? propWordCloudData : storeWordCloudData;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const colorPalette = useMemo(() => {
    return [
      currentTheme.colors.accent,
      currentTheme.colors.levels[4],
      currentTheme.colors.levels[3],
      currentTheme.colors.levels[2],
      currentTheme.colors.levels[1],
    ];
  }, [currentTheme]);

  useEffect(() => {
    if (!canvasRef.current || wordCloudData.length === 0) return;

    const list = wordCloudData
      .filter(item => item.word.length >= 2)
      .slice(0, 100)
      .map(item => [item.word, item.count * 10] as [string, number]);

    if (list.length === 0) return;

    const container = containerRef.current;
    const width = container?.clientWidth || 600;
    const height = 400;

    canvasRef.current.width = width;
    canvasRef.current.height = height;

    WordCloud2(canvasRef.current, {
      list,
      gridSize: Math.round(16 * (width / 1024)),
      weightFactor: (size: number) => {
        return Math.pow(size, 0.7) * (width / 600);
      },
      fontFamily: 'system-ui, -apple-system, sans-serif',
      color: () => {
        return colorPalette[Math.floor(Math.random() * colorPalette.length)];
      },
      rotateRatio: 0.3,
      rotationSteps: 2,
      backgroundColor: 'transparent',
      drawOutOfBound: false,
      shrinkToFit: true,
    });
  }, [wordCloudData, currentTheme, colorPalette]);

  if (wordCloudData.length === 0) {
    return (
      <div 
        className="rounded-2xl p-8 text-center"
        style={{ backgroundColor: currentTheme.colors.cardBg }}
      >
        <p style={{ color: currentTheme.colors.textSecondary }}>暂无词云数据</p>
      </div>
    );
  }

  return (
    <div 
      ref={containerRef}
      className="rounded-2xl p-6 overflow-hidden"
      style={{ 
        backgroundColor: currentTheme.colors.cardBg,
        boxShadow: currentTheme.colors.shadow
      }}
    >
      <div className="mb-4">
        <h2 
          className="text-xl font-bold"
          style={{ color: currentTheme.colors.text }}
        >
          高频词云
        </h2>
        <p 
          className="text-sm mt-1"
          style={{ color: currentTheme.colors.textSecondary }}
        >
          你们最常聊的话题都在这里
        </p>
      </div>
      
      <div className="flex justify-center items-center min-h-[400px]">
        <canvas 
          ref={canvasRef}
          className="max-w-full"
        />
      </div>
    </div>
  );
};

export default WordCloud;
