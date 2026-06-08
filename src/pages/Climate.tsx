import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '@/hooks/useTheme';
import { useChatStore } from '@/store/useChatStore';
import ClimateGrid from '@/components/climate/ClimateGrid';
import StatsPanel from '@/components/stats/StatsPanel';
import HourChart from '@/components/stats/HourChart';
import SenderPie from '@/components/stats/SenderPie';

const Climate = () => {
  const { currentTheme } = useTheme();
  const navigate = useNavigate();
  const chatData = useChatStore(state => state.chatData);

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
            聊天气候图
          </h1>
          <p style={{ color: currentTheme.colors.textSecondary }}>
            从 {chatData.startDate} 到 {chatData.endDate}
            ，共 {chatData.participants.join('、')} {chatData.participants.length} 人
          </p>
        </div>

        <StatsPanel />
        
        <ClimateGrid />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <HourChart />
          <SenderPie />
        </div>
      </div>
    </div>
  );
};

export default Climate;
