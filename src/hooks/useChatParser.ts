import { useState, useCallback } from 'react';
import { useChatStore } from '@/store/useChatStore';
import { parseMessages, buildChatData, ParserType, detectFormat } from '@/utils/parsers';
import { calculateStatistics, calculateWordCloud } from '@/utils/statistics';
import { generateMockChatData } from '@/utils/mockData';

export const useChatParser = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [detectedFormat, setDetectedFormat] = useState<ParserType>('auto');
  
  const setChatData = useChatStore(state => state.setChatData);
  const setStatistics = useChatStore(state => state.setStatistics);
  const setWordCloudData = useChatStore(state => state.setWordCloudData);
  const setLoading = useChatStore(state => state.setLoading);

  const parseText = useCallback(async (text: string, format: ParserType = 'auto'): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    setLoading(true);

    try {
      await new Promise(resolve => setTimeout(resolve, 100));
      
      const detected = detectFormat(text);
      setDetectedFormat(detected);
      
      const messages = parseMessages(text, format);
      
      if (messages.length === 0) {
        throw new Error('未能解析到任何消息，请检查格式是否正确');
      }
      
      const chatData = buildChatData(messages);
      const statistics = calculateStatistics(chatData);
      const wordCloudData = calculateWordCloud(chatData);
      
      setChatData(chatData);
      setStatistics(statistics);
      setWordCloudData(wordCloudData);
      
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : '解析失败');
      return false;
    } finally {
      setIsLoading(false);
      setLoading(false);
    }
  }, [setChatData, setStatistics, setWordCloudData, setLoading]);

  const loadMockData = useCallback(async (): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    setLoading(true);

    try {
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const chatData = generateMockChatData(2024);
      const statistics = calculateStatistics(chatData);
      const wordCloudData = calculateWordCloud(chatData);
      
      setChatData(chatData);
      setStatistics(statistics);
      setWordCloudData(wordCloudData);
      setDetectedFormat('wechat');
      
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载示例数据失败');
      return false;
    } finally {
      setIsLoading(false);
      setLoading(false);
    }
  }, [setChatData, setStatistics, setWordCloudData, setLoading]);

  const parseFile = useCallback(async (file: File, format: ParserType = 'auto'): Promise<boolean> => {
    try {
      const text = await file.text();
      return await parseText(text, format);
    } catch (err) {
      setError('文件读取失败');
      return false;
    }
  }, [parseText]);

  return {
    isLoading,
    error,
    detectedFormat,
    parseText,
    parseFile,
    loadMockData,
    setError
  };
};
