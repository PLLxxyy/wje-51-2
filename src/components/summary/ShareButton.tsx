import { useState } from 'react';
import { Download, Share2, CheckCircle } from 'lucide-react';
import html2canvas from 'html2canvas';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/lib/utils';

interface ShareButtonProps {
  targetRef: React.RefObject<HTMLDivElement>;
  filename?: string;
}

const ShareButton = ({ targetRef, filename = '月度摘要' }: ShareButtonProps) => {
  const { currentTheme } = useTheme();
  const [isGenerating, setIsGenerating] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleDownload = async () => {
    if (!targetRef.current) return;
    
    setIsGenerating(true);
    setSuccess(false);

    try {
      const canvas = await html2canvas(targetRef.current, {
        backgroundColor: null,
        scale: 2,
        useCORS: true,
        logging: false,
      });

      const link = document.createElement('a');
      link.download = `${filename}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      
      setSuccess(true);
      setTimeout(() => setSuccess(false), 2000);
    } catch (error) {
      console.error('Failed to generate image:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = async () => {
    if (!targetRef.current) return;
    
    setIsGenerating(true);
    setSuccess(false);

    try {
      const canvas = await html2canvas(targetRef.current, {
        backgroundColor: null,
        scale: 2,
        useCORS: true,
        logging: false,
      });

      canvas.toBlob(async (blob) => {
        if (blob) {
          try {
            await navigator.clipboard.write([
              new ClipboardItem({ 'image/png': blob })
            ]);
            setSuccess(true);
            setTimeout(() => setSuccess(false), 2000);
          } catch (error) {
            console.error('Failed to copy to clipboard:', error);
          }
        }
      }, 'image/png');
    } catch (error) {
      console.error('Failed to generate image:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex gap-3">
      <button
        onClick={handleDownload}
        disabled={isGenerating}
        className={cn(
          "flex-1 px-6 py-3 rounded-xl font-medium transition-all duration-200 flex items-center justify-center space-x-2",
          !isGenerating && !success && "hover:scale-105",
          (isGenerating || success) && "opacity-80"
        )}
        style={{
          backgroundColor: currentTheme.colors.accent,
          color: '#fff',
        }}
      >
        {isGenerating ? (
          <>
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            <span>生成中...</span>
          </>
        ) : success ? (
          <>
            <CheckCircle size={20} />
            <span>已保存</span>
          </>
        ) : (
          <>
            <Download size={20} />
            <span>保存图片</span>
          </>
        )}
      </button>

      <button
        onClick={handleCopy}
        disabled={isGenerating}
        className={cn(
          "px-6 py-3 rounded-xl font-medium transition-all duration-200 flex items-center justify-center space-x-2 border-2",
          !isGenerating && !success && "hover:scale-105",
          (isGenerating || success) && "opacity-80"
        )}
        style={{
          borderColor: currentTheme.colors.accent,
          color: currentTheme.colors.accent,
          backgroundColor: 'transparent'
        }}
      >
        <Share2 size={20} />
        <span className="hidden sm:inline">复制</span>
      </button>
    </div>
  );
};

export default ShareButton;
