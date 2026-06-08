import { NavLink, useNavigate } from 'react-router-dom';
import { Cloud, BarChart3, CloudLightning, FileText, RefreshCw } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';
import ThemeSwitcher from './ThemeSwitcher';
import { useChatStore } from '@/store/useChatStore';
import { cn } from '@/lib/utils';

const Header = () => {
  const { currentTheme } = useTheme();
  const navigate = useNavigate();
  const chatData = useChatStore(state => state.chatData);
  const clearData = useChatStore(state => state.clearData);

  const navItems = [
    { path: '/', label: '导入数据', icon: FileText, showAlways: true },
    { path: '/climate', label: '气候图', icon: Cloud, showAlways: false },
    { path: '/wordcloud', label: '词云分析', icon: CloudLightning, showAlways: false },
    { path: '/summary', label: '月度摘要', icon: BarChart3, showAlways: false },
  ];

  const handleReset = () => {
    if (confirm('确定要清除所有数据吗？')) {
      clearData();
      navigate('/');
    }
  };

  return (
    <header 
      className="sticky top-0 z-50 backdrop-blur-md border-b"
      style={{ 
        backgroundColor: `${currentTheme.colors.bg}dd`,
        borderColor: currentTheme.colors.border,
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-3">
            <div 
              className="w-10 h-10 rounded-xl flex items-center justify-center text-2xl"
              style={{ backgroundColor: currentTheme.colors.accent + '20' }}
            >
              {currentTheme.icon}
            </div>
            <div>
              <h1 
                className="text-lg font-bold tracking-tight"
                style={{ color: currentTheme.colors.text }}
              >
                对话气象站
              </h1>
              <p 
                className="text-xs"
                style={{ color: currentTheme.colors.textSecondary }}
              >
                年度聊天气候报告
              </p>
            </div>
          </div>

          <nav className="hidden md:flex items-center space-x-1">
            {navItems.map(({ path, label, icon: Icon, showAlways }) => {
              if (!showAlways && !chatData) return null;
              return (
                <NavLink
                  key={path}
                  to={path}
                  className={({ isActive }) => cn(
                    "flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                    isActive 
                      ? "scale-105"
                      : "hover:scale-102 opacity-70 hover:opacity-100"
                  )}
                  style={({ isActive }) => ({
                    backgroundColor: isActive ? currentTheme.colors.accent + '25' : 'transparent',
                    color: isActive ? currentTheme.colors.accent : currentTheme.colors.text,
                  })}
                >
                  <Icon size={16} />
                  <span>{label}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="flex items-center space-x-3">
            {chatData && (
              <button
                onClick={handleReset}
                className="p-2 rounded-lg transition-all duration-200 hover:scale-105 opacity-70 hover:opacity-100"
                style={{ color: currentTheme.colors.textSecondary }}
                title="清除数据"
              >
                <RefreshCw size={18} />
              </button>
            )}
            <ThemeSwitcher />
          </div>
        </div>

        <nav className="md:hidden flex items-center justify-around pb-2">
          {navItems.map(({ path, label, icon: Icon, showAlways }) => {
            if (!showAlways && !chatData) return null;
            return (
              <NavLink
                key={path}
                to={path}
                className={({ isActive }) => cn(
                  "flex flex-col items-center space-y-1 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200",
                  isActive && "scale-105"
                )}
                style={({ isActive }) => ({
                  color: isActive ? currentTheme.colors.accent : currentTheme.colors.textSecondary,
                })}
              >
                <Icon size={18} />
                <span>{label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>
    </header>
  );
};

export default Header;
