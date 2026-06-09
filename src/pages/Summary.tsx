import { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '@/hooks/useTheme';
import { useChatStore } from '@/store/useChatStore';
import { calculateMonthSummary } from '@/utils/statistics';
import MonthSelector from '@/components/summary/MonthSelector';
import SummaryCard from '@/components/summary/SummaryCard';
import ShareButton from '@/components/summary/ShareButton';
import ParticipantFilter from '@/components/ParticipantFilter';
import { getMonthName } from '@/utils/dateUtils';

const Summary = () => {
  const { currentTheme } = useTheme();
  const navigate = useNavigate();
  const chatData = useChatStore(state => state.chatData);
  const selectedMonth = useChatStore(state => state.selectedMonth);
  const selectedParticipant = useChatStore(state => state.selectedParticipant);
  const selectMonth = useChatStore(state => state.selectMonth);
  const cardRef = useRef<HTMLDivElement>(null);

  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(0);

  useEffect(() => {
    if (!chatData) {
      navigate('/');
    }
  }, [chatData, navigate]);

  useEffect(() => {
    if (chatData) {
      if (selectedMonth) {
        setYear(selectedMonth.year);
        setMonth(selectedMonth.month);
      } else {
        const firstDate = new Date(chatData.startDate);
        setYear(firstDate.getFullYear());
        setMonth(firstDate.getMonth());
      }
    }
  }, [chatData, selectedMonth]);

  const summary = useMemo(() => {
    if (!chatData) return null;
    return calculateMonthSummary(chatData, year, month, selectedParticipant);
  }, [chatData, year, month, selectedParticipant]);

  const handleSelect = (y: number, m: number) => {
    setYear(y);
    setMonth(m);
    selectMonth(y, m);
  };

  if (!chatData) {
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
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <h1 
              className="text-3xl font-bold mb-2"
              style={{ color: currentTheme.colors.text }}
            >
              月度摘要
            </h1>
            <p style={{ color: currentTheme.colors.textSecondary }}>
              选择月份，生成专属的聊天摘要卡片
            </p>
          </div>
          <ParticipantFilter />
        </div>

        <MonthSelector 
          selectedYear={year}
          selectedMonth={month}
          onSelect={handleSelect}
        />

        {summary ? (
          <>
            <SummaryCard
              ref={cardRef}
              summary={summary}
              participants={displayParticipants}
            />
            <ShareButton 
              targetRef={cardRef}
              filename={`${year}年${getMonthName(month)}${selectedParticipant ? `-${selectedParticipant}` : ''}聊天摘要`}
            />
          </>
        ) : (
          <div 
            className="rounded-2xl p-12 text-center"
            style={{ backgroundColor: currentTheme.colors.cardBg }}
          >
            <p style={{ color: currentTheme.colors.textSecondary }}>
              {selectedParticipant ? `${selectedParticipant} 这个月还没有聊天记录哦` : '这个月还没有聊天记录哦'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Summary;
