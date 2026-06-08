import { useState, useRef, useCallback } from 'react';
import { Upload, FileText, X, CheckCircle } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';
import { useChatParser } from '@/hooks/useChatParser';
import { ParserType } from '@/utils/parsers';
import { cn } from '@/lib/utils';

interface FileUploadProps {
  onSuccess?: () => void;
}

const FileUpload = ({ onSuccess }: FileUploadProps) => {
  const { currentTheme } = useTheme();
  const { isLoading, error, detectedFormat, parseFile, setError } = useChatParser();
  const [dragging, setDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [format, setFormat] = useState<ParserType>('auto');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      setSelectedFile(files[0]);
      setError(null);
    }
  }, [setError]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      setSelectedFile(files[0]);
      setError(null);
    }
  }, [setError]);

  const handleClearFile = useCallback(() => {
    setSelectedFile(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [setError]);

  const handleUpload = useCallback(async () => {
    if (!selectedFile) return;
    
    const success = await parseFile(selectedFile, format);
    if (success && onSuccess) {
      onSuccess();
    }
  }, [selectedFile, format, parseFile, onSuccess]);

  const formatOptions: { value: ParserType; label: string }[] = [
    { value: 'auto', label: '自动识别' },
    { value: 'wechat', label: '微信格式' },
    { value: 'qq', label: 'QQ 格式' },
    { value: 'telegram', label: 'Telegram JSON' },
  ];

  return (
    <div className="space-y-4">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={cn(
          "relative border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-300",
          dragging && "scale-102",
          selectedFile && "border-solid"
        )}
        style={{
          borderColor: selectedFile ? currentTheme.colors.accent : currentTheme.colors.border,
          backgroundColor: dragging ? currentTheme.colors.accent + '10' : currentTheme.colors.bgSecondary,
        }}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".txt,.csv,.json"
          onChange={handleFileSelect}
          className="hidden"
        />
        
        {selectedFile ? (
          <div className="flex items-center justify-center space-x-4">
            <div 
              className="w-12 h-12 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: currentTheme.colors.accent + '20' }}
            >
              <FileText size={24} style={{ color: currentTheme.colors.accent }} />
            </div>
            <div className="text-left">
              <p 
                className="font-medium"
                style={{ color: currentTheme.colors.text }}
              >
                {selectedFile.name}
              </p>
              <p 
                className="text-sm"
                style={{ color: currentTheme.colors.textSecondary }}
              >
                {(selectedFile.size / 1024).toFixed(1)} KB
              </p>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleClearFile();
              }}
              className="p-2 rounded-full hover:bg-black/5 transition-colors"
              style={{ color: currentTheme.colors.textSecondary }}
            >
              <X size={20} />
            </button>
          </div>
        ) : (
          <>
            <div 
              className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center"
              style={{ backgroundColor: currentTheme.colors.accent + '15' }}
            >
              <Upload size={32} style={{ color: currentTheme.colors.accent }} />
            </div>
            <p 
              className="text-lg font-medium mb-1"
              style={{ color: currentTheme.colors.text }}
            >
              拖拽文件到这里
            </p>
            <p 
              className="text-sm"
              style={{ color: currentTheme.colors.textSecondary }}
            >
              或点击选择文件，支持 .txt .csv .json 格式
            </p>
          </>
        )}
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
            onClick={handleUpload}
            disabled={!selectedFile || isLoading}
            className={cn(
              "w-full sm:w-auto px-6 py-2.5 rounded-lg font-medium transition-all duration-200 flex items-center justify-center space-x-2",
              selectedFile && !isLoading && "hover:scale-105",
              (!selectedFile || isLoading) && "opacity-50 cursor-not-allowed"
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

      {detectedFormat !== 'auto' && !error && (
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

export default FileUpload;
