import { ReactNode, useEffect, useState } from 'react';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/lib/utils';

interface StatCardProps {
  title: string;
  value: number;
  suffix?: string;
  icon: ReactNode;
  description?: string;
  formatter?: (value: number) => string;
}

const StatCard = ({ title, value, suffix, icon, description, formatter }: StatCardProps) => {
  const { currentTheme } = useTheme();
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const duration = 1000;
    const steps = 30;
    const increment = value / steps;
    let current = 0;
    
    const timer = setInterval(() => {
      current += increment;
      if (current >= value) {
        setDisplayValue(value);
        clearInterval(timer);
      } else {
        setDisplayValue(Math.floor(current));
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [value]);

  const formatNumber = (num: number): string => {
    if (formatter) return formatter(num);
    if (num >= 10000) {
      return (num / 10000).toFixed(1) + '万';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'k';
    }
    return num.toLocaleString();
  };

  return (
    <div 
      className="rounded-xl p-5 transition-all duration-300 hover:scale-[1.02]"
      style={{ 
        backgroundColor: currentTheme.colors.cardBg,
        boxShadow: currentTheme.colors.shadow
      }}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p 
            className="text-sm font-medium mb-1"
            style={{ color: currentTheme.colors.textSecondary }}
          >
            {title}
          </p>
          <p 
            className="text-3xl font-bold tracking-tight"
            style={{ color: currentTheme.colors.text }}
          >
            {formatNumber(displayValue)}
            {suffix && (
              <span 
                className="text-lg font-normal ml-1"
                style={{ color: currentTheme.colors.textSecondary }}
              >
                {suffix}
              </span>
            )}
          </p>
          {description && (
            <p 
              className="text-xs mt-2"
              style={{ color: currentTheme.colors.textSecondary }}
            >
              {description}
            </p>
          )}
        </div>
        <div 
          className="w-12 h-12 rounded-xl flex items-center justify-center"
          style={{ backgroundColor: currentTheme.colors.accent + '15' }}
        >
          <span 
            className="text-2xl"
            style={{ color: currentTheme.colors.accent }}
          >
            {icon}
          </span>
        </div>
      </div>
    </div>
  );
};

export default StatCard;
