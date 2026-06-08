import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, FileText, Zap, Shield } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';
import { useChatParser } from '@/hooks/useChatParser';
import FileUpload from '@/components/upload/FileUpload';
import TextPaste from '@/components/upload/TextPaste';
import FormatHint from '@/components/upload/FormatHint';
import { cn } from '@/lib/utils';

type TabType = 'upload' | 'paste' | 'demo';

const Import = () => {
  const { currentTheme } = useTheme();
  const navigate = useNavigate();
  const { loadMockData, isLoading } = useChatParser();
  const [activeTab, setActiveTab] = useState<TabType>('upload');

  const handleSuccess = () => {
    navigate('/climate');
  };

  const handleLoadDemo = async () => {
    const success = await loadMockData();
    if (success) {
      navigate('/climate');
    }
  };

  const tabs = [
    { id: 'upload' as TabType, label: '上传文件', icon: Upload },
    { id: 'paste' as TabType, label: '粘贴文本', icon: FileText },
    { id: 'demo' as TabType, label: '示例数据', icon: Zap },
  ];

  return (
    <div 
      className="min-h-screen py-8 px-4 sm:px-6 lg:px-8"
      style={{ backgroundColor: currentTheme.colors.bg }}
    >
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <div 
            className="w-20 h-20 mx-auto mb-6 rounded-3xl flex items-center justify-center text-5xl"
            style={{ backgroundColor: currentTheme.colors.accent + '20' }}
          >
            {currentTheme.icon}
          </div>
          <h1 
            className="text-4xl font-bold mb-3"
            style={{ color: currentTheme.colors.text }}
          >
            对话气象站
          </h1>
          <p 
            className="text-lg max-w-md mx-auto"
            style={{ color: currentTheme.colors.textSecondary }}
          >
            上传或粘贴你的聊天记录，生成专属年度聊天气候报告
          </p>
        </div>

        <div 
          className="flex items-center justify-center space-x-4 mb-8 p-4 rounded-2xl text-sm"
          style={{ backgroundColor: currentTheme.colors.accent + '10' }}
        >
          <Shield size={20} style={{ color: currentTheme.colors.accent }} />
          <span style={{ color: currentTheme.colors.text }}>
            所有数据均在本地浏览器处理，<strong>不会上传到任何服务器</strong>
          </span>
        </div>

        <div 
          className="rounded-2xl overflow-hidden mb-6"
          style={{ 
            backgroundColor: currentTheme.colors.cardBg,
            boxShadow: currentTheme.colors.shadow
          }}
        >
          <div className="flex border-b" style={{ borderColor: currentTheme.colors.border }}>
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={cn(
                  "flex-1 flex items-center justify-center space-x-2 py-4 font-medium transition-all duration-200",
                  activeTab === id && "border-b-2 -mb-px"
                )}
                style={{
                  color: activeTab === id ? currentTheme.colors.accent : currentTheme.colors.textSecondary,
                  borderColor: currentTheme.colors.accent,
                }}
              >
                <Icon size={18} />
                <span>{label}</span>
              </button>
            ))}
          </div>

          <div className="p-6">
            {activeTab === 'upload' && <FileUpload onSuccess={handleSuccess} />}
            {activeTab === 'paste' && <TextPaste onSuccess={handleSuccess} />}
            {activeTab === 'demo' && (
              <div className="text-center py-8">
                <div 
                  className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: currentTheme.colors.accent + '15' }}
                >
                  <Zap size={32} style={{ color: currentTheme.colors.accent }} />
                </div>
                <h3 
                  className="text-lg font-bold mb-2"
                  style={{ color: currentTheme.colors.text }}
                >
                  加载示例数据
                </h3>
                <p 
                  className="text-sm mb-6 max-w-sm mx-auto"
                  style={{ color: currentTheme.colors.textSecondary }}
                >
                  不想上传自己的聊天记录？点击下方按钮加载示例数据，体验完整功能
                </p>
                <button
                  onClick={handleLoadDemo}
                  disabled={isLoading}
                  className={cn(
                    "px-8 py-3 rounded-xl font-medium transition-all duration-200 flex items-center justify-center space-x-2 mx-auto",
                    !isLoading && "hover:scale-105",
                    isLoading && "opacity-70 cursor-not-allowed"
                  )}
                  style={{
                    backgroundColor: currentTheme.colors.accent,
                    color: '#fff',
                  }}
                >
                  {isLoading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>加载中...</span>
                    </>
                  ) : (
                    <>
                      <Zap size={18} />
                      <span>加载示例数据</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>

        <FormatHint />
      </div>
    </div>
  );
};

export default Import;
