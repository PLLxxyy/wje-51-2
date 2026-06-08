import { useState, useCallback } from 'react';
import { Clipboard, CheckCircle } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';
import { useChatParser } from '@/hooks/useChatParser';
import { ParserType } from '@/utils/parsers';
import { cn } from '@/lib/utils';

interface TextPasteProps {
  onSuccess?: () => void;
}

const TextPaste = ({ onSuccess }: TextPasteProps) => {
  const { currentTheme } = useTheme();
  const { isLoading, error, detectedFormat, parseText, setError } = useChatParser();
  const [text, setText] = useState('');
  const [format, setFormat] = useState<ParserType>('auto');

  const handlePaste = useCallback(async () => {
    try {
      const clipboardText = await navigator.clipboard.readText();
      setText(clipboardText);
      setError(null);
    } catch {
      console.log('Clipboard access denied');
    }
  }, [setError]);

  const handleParse = useCallback(async () => {
    if (!text.trim()) return;
    
    const success = await parseText(text, format);
    if (success && onSuccess) {
      onSuccess();
    }
  }, [text, format, parseText, onSuccess]);

  const formatOptions: { value: ParserType; label: string }[] = [
    { value: 'auto', label: '自动识别' },
    { value: 'wechat', label: '微信格式' },
    { value: 'qq', label: 'QQ 格式' },
    { value: 'telegram', label: 'Telegram JSON' },
  ];

  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label 
            className="block text-sm font-medium"
            style={{ color: currentTheme.colors.textSecondary }}
          >
            粘贴聊天记录
          </label>
          <button
            onClick={handlePaste}
            className="text-sm flex items-center space-x-1 transition-colors hover:opacity-80"
            style={{ color: currentTheme.colors.accent }}
          >
            <Clipboard size={14} />
            <span>从剪贴板粘贴</span>
          </button>
        </div>
        <textarea
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setError(null);
          }}
          placeholder={`2024-01-15 14:30:25 张三\n你好，最近怎么样？\n\n2024-01-15 14:31:00 李四\n挺好的，你呢？`}
          className="w-full h-48 px-4 py-3 rounded-xl border font-mono text-sm resize-none transition-colors focus:outline-none focus:ring-2 focus:ring-offset-0"
          style={{
            backgroundColor: currentTheme.colors.cardBg,
            borderColor: currentTheme.colors.border,
            color: currentTheme.colors.text,
          }}
        />
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <label 
            className="block text-sm font-medium mb-1.5"
            style={{ color: currentTheme.colors.textSecondary }}
          >
            聊天格式
          </label>
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value as ParserType)}
            className="w-full px-4 py-2.5 rounded-lg border transition-colors focus:outline-none focus:ring-2 focus:ring-offset-0"
            style={{
              backgroundColor: currentTheme.colors.cardBg,
              borderColor: currentTheme.colors.border,
              color: currentTheme.colors.text,
            }}
          >
            {formatOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end">
          <button
            onClick={handleParse}
            disabled={!text.trim() || isLoading}
            className={cn(
              "w-full sm:w-auto px-6 py-2.5 rounded-lg font-medium transition-all duration-200 flex items-center justify-center space-x-2",
              text.trim() && !isLoading && "hover:scale-105",
              (!text.trim() || isLoading) && "opacity-50 cursor-not-allowed"
            )}
            style={{
              backgroundColor: currentTheme.colors.accent,
              color: '#fff',
            }}
          >
            {isLoading ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>解析中...</span>
              </>
            ) : (
              <>
                <CheckCircle size={18} />
                <span>开始解析</span>
              </>
            )}
          </button>
        </div>
      </div>

      {error && (
        <div 
          className="p-4 rounded-lg text-sm"
          style={{ 
            backgroundColor: '#FEF2F2',
            color: '#DC2626',
            border: '1px solid #FECACA'
          }}
        >
          {error}
        </div>
      )}

      {detectedFormat !== 'auto' && !error && text && (
        <div 
          className="p-4 rounded-lg text-sm flex items-center space-x-2"
          style={{ 
            backgroundColor: currentTheme.colors.accent + '15',
            color: currentTheme.colors.accent,
          }}
        >
          <CheckCircle size={16} />
          <span>已识别为 {detectedFormat === 'wechat' ? '微信' : detectedFormat === 'qq' ? 'QQ' : 'Telegram'} 格式</span>
        </div>
      )}
    </div>
  );
};

export default TextPaste;
