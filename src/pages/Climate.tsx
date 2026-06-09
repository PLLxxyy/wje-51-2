import { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '@/hooks/useTheme';
import { useChatStore } from '@/store/useChatStore';
import ClimateGrid from '@/components/climate/ClimateGrid';
import StatsPanel from '@/components/stats/StatsPanel';
import HourChart from '@/components/stats/HourChart';
import SenderPie from '@/components/stats/SenderPie';
import ParticipantFilter from '@/components/ParticipantFilter';
import { calculateStatistics } from '@/utils/statistics';
import { formatDate } from '@/utils/dateUtils';
import { DayStats, Message } from '@/types';

const buildFilteredDayStats = (messages: Message[]): Record<string, DayStats> => {
  const dayStats: Record<string, DayStats> = {};
  
  for (const msg of messages) {
    const date = formatDate(new Date(msg.timestamp));
    if (!dayStats[date]) {
      dayStats[date] = {
        date,
        messageCount: 0,
        wordCount: 0,
        senders: {}
      };
    }
    dayStats[date].messageCount++;
    dayStats[date].senders[msg.sender] = (dayStats[date].senders[msg.sender] || 0) + 1;
    
    if (msg.type === 'text') {
      dayStats[date].wordCount += msg.content.replace(/\s/g, '').length;
    }
  }
  
  return dayStats;
};

const Climate = () => {
  const { currentTheme } = useTheme();
  const navigate = useNavigate();
  const chatData = useChatStore(state => state.chatData);
  const selectedParticipant = useChatStore(state => state.selectedParticipant);

  useEffect(() => {
    if (!chatData) {
      navigate('/');
    }
  }, [chatData, navigate]);

  const filteredData = useMemo(() => {
    if (!chatData) return null;
    
    const filteredMessages = selectedParticipant
      ? chatData.messages.filter(m => m.sender === selectedParticipant)
      : chatData.messages;
    
    const filteredDayStats = selectedParticipant
      ? buildFilteredDayStats(filteredMessages)
      : chatData.dayStats;
    
    const filteredChatData = {
      ...chatData,
      messages: filteredMessages,
      dayStats: filteredDayStats,
      participants: selectedParticipant ? [selectedParticipant] : chatData.participants
    };
    
    const filteredStatistics = calculateStatistics(chatData, selectedParticipant);
    
    return {
      chatData: filteredChatData,
      statistics: filteredStatistics,
      dayStats: filteredDayStats
    };
  }, [chatData, selectedParticipant]);

  if (!chatData || !filteredData) {
    return null;
  }

  const displayParticipants = selectedParticipant 
    ? [selectedParticipant] 
    : chatData.participants;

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
              聊天气候图
            </h1>
            <p style={{ color: currentTheme.colors.textSecondary }}>
              从 {chatData.startDate} 到 {chatData.endDate}
              ，共 {displayParticipants.join('、')} {displayParticipants.length} 人
            </p>
          </div>
          <ParticipantFilter />
        </div>

        <StatsPanel statistics={filteredData.statistics} />
        
        <ClimateGrid 
          chatData={filteredData.chatData}
          statistics={filteredData.statistics}
          dayStats={filteredData.dayStats}
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <HourChart statistics={filteredData.statistics} />
          <SenderPie 
            statistics={filteredData.statistics}
            chatData={filteredData.chatData}
          />
        </div>
      </div>
    </div>
  );
};

export default Climate;
