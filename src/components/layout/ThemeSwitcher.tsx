import { useState } from 'react';
import { Palette } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';
import { themes } from '@/utils/themes';
import { cn } from '@/lib/utils';

const ThemeSwitcher = () => {
  const { currentTheme, setTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 px-3 py-2 rounded-lg transition-all duration-200 hover:scale-105"
        style={{ 
          backgroundColor: currentTheme.colors.accent + '15',
          color: currentTheme.colors.accent 
        }}
      >
        <Palette size={18} />
        <span className="text-sm font-medium hidden sm:inline">{currentTheme.name}</span>
        <span className="text-lg">{currentTheme.icon}</span>
      </button>

      {isOpen && (
        <>
          <div 
            className="fixed inset-0 z-40" 
            onClick={() => setIsOpen(false)}
          />
          <div 
            className="absolute right-0 top-full mt-2 z-50 rounded-xl p-2 min-w-48 overflow-hidden"
            style={{ 
              backgroundColor: currentTheme.colors.cardBg,
              border: `1px solid ${currentTheme.colors.border}`,
              boxShadow: currentTheme.colors.shadow
            }}
          >
            {themes.map((theme) => (
              <button
                key={theme.id}
                onClick={() => {
                  setTheme(theme.id);
                  setIsOpen(false);
                }}
                className={cn(
                  "w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all duration-200",
                  currentTheme.id === theme.id 
                    ? "scale-102" 
                    : "hover:scale-102 opacity-80 hover:opacity-100"
                )}
                style={{
                  backgroundColor: currentTheme.id === theme.id ? theme.colors.accent + '15' : 'transparent',
                }}
              >
                <span className="text-2xl">{theme.icon}</span>
                <div className="text-left">
                  <div 
                    className="text-sm font-medium"
                    style={{ color: theme.colors.text }}
                  >
                    {theme.name}
                  </div>
                  <div className="flex space-x-1 mt-1">
                    {theme.colors.levels.slice(0, 5).map((color, i) => (
                      <div
                        key={i}
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default ThemeSwitcher;
