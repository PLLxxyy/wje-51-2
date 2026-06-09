import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Users } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';
import { useChatStore } from '@/store/useChatStore';
import { cn } from '@/lib/utils';

const ParticipantFilter = () => {
  const { currentTheme } = useTheme();
  const chatData = useChatStore(state => state.chatData);
  const selectedParticipant = useChatStore(state => state.selectedParticipant);
  const selectParticipant = useChatStore(state => state.selectParticipant);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!chatData || chatData.participants.length === 0) {
    return null;
  }

  const options = [
    { value: null, label: '全体成员' },
    ...chatData.participants.map(p => ({ value: p, label: p }))
  ];

  const selectedLabel = selectedParticipant || '全体成员';

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "flex items-center space-x-2 px-4 py-2 rounded-xl font-medium transition-all duration-200",
          "hover:scale-105 active:scale-95"
        )}
        style={{
          backgroundColor: currentTheme.colors.cardBg,
          color: currentTheme.colors.text,
          boxShadow: currentTheme.colors.shadow,
        }}
      >
        <Users size={18} style={{ color: currentTheme.colors.accent }} />
        <span className="max-w-[150px] truncate">{selectedLabel}</span>
        <ChevronDown
          size={16}
          className={cn("transition-transform duration-200", isOpen && "rotate-180")}
          style={{ color: currentTheme.colors.textSecondary }}
        />
      </button>

      {isOpen && (
        <div
          className="absolute z-50 mt-2 w-full min-w-[180px] rounded-xl overflow-hidden"
          style={{
            backgroundColor: currentTheme.colors.cardBg,
            boxShadow: currentTheme.colors.shadow,
            border: `1px solid ${currentTheme.colors.border}`,
          }}
        >
          {options.map((option) => {
            const isSelected = option.value === selectedParticipant;
            return (
              <button
                key={option.label}
                onClick={() => {
                  selectParticipant(option.value);
                  setIsOpen(false);
                }}
                className={cn(
                  "w-full text-left px-4 py-3 text-sm font-medium transition-all duration-150",
                  "hover:opacity-80",
                  isSelected && "font-bold"
                )}
                style={{
                  backgroundColor: isSelected ? currentTheme.colors.accent + '20' : 'transparent',
                  color: isSelected ? currentTheme.colors.accent : currentTheme.colors.text,
                }}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ParticipantFilter;
