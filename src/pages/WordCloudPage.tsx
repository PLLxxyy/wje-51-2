import { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '@/hooks/useTheme';
import { useChatStore } from '@/store/useChatStore';
import WordCloud from '@/components/wordcloud/WordCloud';
import WordList from '@/components/wordcloud/WordList';
import ParticipantFilter from '@/components/ParticipantFilter';
import { calculateWordCloud } from '@/utils/statistics';

const WordCloudPage = () => {
  const { currentTheme } = useTheme();
  const navigate = useNavigate();
  const chatData = useChatStore(state => state.chatData);
  const selectedParticipant = useChatStore(state => state.selectedParticipant);

  useEffect(() => {
    if (!chatData) {
      navigate('/');
    }
  }, [chatData, navigate]);

  const filteredWordCloudData = useMemo(() => {
    if (!chatData) return [];
    return calculateWordCloud(chatData, 100, selectedParticipant);
  }, [chatData, selectedParticipant]);

  if (!chatData) {
    return null;
  }

  return (
    <div 
      className="min-h-screen py-8 px-4 sm:px-6 lg:px-8"
      style={{ backgroundColor: currentTheme.colors.bg }}
    >
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <h1 
              className="text-3xl font-bold mb-2"
              style={{ color: currentTheme.colors.text }}
            >
              词云分析
            </h1>
            <p style={{ color: currentTheme.colors.textSecondary }}>
              {selectedParticipant ? `${selectedParticipant} 的聊天中` : '你们的聊天中'}
              出现了 {filteredWordCloudData.length} 个不同的词
            </p>
          </div>
          <ParticipantFilter />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <WordCloud wordCloudData={filteredWordCloudData} />
          </div>
          <div>
            <WordList wordCloudData={filteredWordCloudData} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default WordCloudPage;
