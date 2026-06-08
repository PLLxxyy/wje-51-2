import { useState } from 'react';
import { ChevronDown, ChevronUp, MessageSquare, Terminal } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/lib/utils';

const FormatHint = () => {
  const { currentTheme } = useTheme();
  const [isExpanded, setIsExpanded] = useState(false);

  const formats = [
    {
      name: '微信',
      icon: MessageSquare,
      example: `2024-01-15 14:30:25 张三
你好，最近怎么样？

2024-01-15 14:31:00 李四
挺好的，你呢？`
    },
    {
      name: 'QQ',
      icon: Terminal,
      example: `[2024-01-15 14:30:25] 张三(123456):
你好，最近怎么样？

[2024-01-15 14:31:00] 李四(654321):
挺好的，你呢？`
    },
    {
      name: 'Telegram',
      icon: Terminal,
      example: `{
  "name": "聊天名称",
  "messages": [
    {
      "id": 1,
      "type": "message",
      "date": "2024-01-15T14:30:25",
      "date_unixtime": "1705300225",
      "from": "张三",
      "text": "你好，最近怎么样？"
    }
  ]
}`
    }
  ];

  return (
    <div 
      className="rounded-xl border overflow-hidden"
      style={{ 
        borderColor: currentTheme.colors.border,
        backgroundColor: currentTheme.colors.cardBg,
      }}
    >
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-4 transition-colors hover:opacity-90"
        style={{ color: currentTheme.colors.text }}
      >
        <span className="font-medium">支持的聊天格式</span>
        {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
      </button>

      <div className={cn(
        "overflow-hidden transition-all duration-300",
        isExpanded ? "max-h-[800px]" : "max-h-0"
      )}>
        <div className="px-4 pb-4 space-y-4">
          <p 
            className="text-sm"
            style={{ color: currentTheme.colors.textSecondary }}
          >
            本工具在本地解析您的聊天记录，不会上传任何数据到服务器，请放心使用。
          </p>

          {formats.map((format, index) => (
            <div key={format.name} className="space-y-2">
              <div 
                className="flex items-center space-x-2 text-sm font-medium"
                style={{ color: currentTheme.colors.text }}
              >
                <format.icon size={16} style={{ color: currentTheme.colors.accent }} />
                <span>{format.name} 格式</span>
              </div>
              <pre 
                className="p-3 rounded-lg text-xs overflow-x-auto"
                style={{ 
                  backgroundColor: currentTheme.colors.bgSecondary,
                  color: currentTheme.colors.textSecondary,
                  fontFamily: 'monospace'
                }}
              >
                {format.example}
              </pre>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FormatHint;
