import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '@/hooks/useTheme';
import { useChatStore } from '@/store/useChatStore';
import WordCloud from '@/components/wordcloud/WordCloud';
import WordList from '@/components/wordcloud/WordList';

const WordCloudPage = () => {
  const { currentTheme } = useTheme();
  const navigate = useNavigate();
  const chatData = useChatStore(state => state.chatData);
  const wordCloudData = useChatStore(state => state.wordCloudData);

  useEffect(() => {
    if (!chatData) {
      navigate('/');
    }
  }, [chatData, navigate]);

  if (!chatData) {
    return null;
  }

  return (
    <div 
      className="min-h-screen py-8 px-4 sm:px-6 lg:px-8"
      style={{ backgroundColor: currentTheme.colors.bg }}
    >
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 
            className="text-3xl font-bold mb-2"
            style={{ color: currentTheme.colors.text }}
          >
            词云分析
          </h1>
          <p style={{ color: currentTheme.colors.textSecondary }}>
            你们的聊天中出现了 {wordCloudData.length} 个不同的词
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <WordCloud />
          </div>
          <div>
            <WordList />
          </div>
        </div>
      </div>
    </div>
  );
};

export default WordCloudPage;
