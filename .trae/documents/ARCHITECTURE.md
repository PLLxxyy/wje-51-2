## 1. 架构设计

纯前端单页应用，所有数据在浏览器本地处理，不依赖后端服务。

```mermaid
graph TD
    subgraph "前端应用
        A["用户界面层<br/>(React Components)
        B["状态管理层<br/>(Zustand)
        C["工具函数层<br/>(Utils)
        D["数据解析层<br/>(Parsers)
    end

    subgraph "浏览器本地存储
        E["LocalStorage<br/>(主题配置)
        F["File API<br/>(文件读取)
    end

    subgraph "外部依赖
        G["html2canvas<br/>(截图导出)
        H["echarts / wordcloud2.js<br/>(词云渲染)
    end

    A --> B
    B --> C
    C --> D
    D --> F
    B --> E
    A --> G
    A --> H
```

## 2. 技术描述

- **前端框架**：React@18 + TypeScript + Vite
- **状态管理**：Zustand
- **样式方案**：TailwindCSS@3 + CSS 变量（主题切换）
- **路由**：React Router DOM
- **图标**：Lucide React
- **可视化**：自定义 SVG 渲染气候图，wordcloud2.js 渲染词云
- **截图导出**：html2canvas
- **中文分词**：@node-rs/jieba（WASM 版本，浏览器端运行）

## 3. 目录结构

```
src/
├── components/
│   ├── layout/
│   │   ├── Header.tsx          # 顶部导航栏
│   │   └── ThemeSwitcher.tsx   # 主题切换器
│   ├── upload/
│   │   ├── FileUpload.tsx     # 文件上传组件
│   │   ├── TextPaste.tsx    # 文本粘贴组件
│   │   └── FormatHint.tsx      # 格式提示组件
│   ├── climate/
│   │   ├── ClimateGrid.tsx     # 年度气候图
│   │   ├── DayCell.tsx         # 单日格子
│   │   ├── DateTooltip.tsx     # 日期悬浮提示
│   │   └── SpecialMarker.tsx  # 特殊日期标记
│   ├── stats/
│   │   ├── StatsPanel.tsx      # 统计面板
│   │   ├── StatCard.tsx        # 数据卡片
│   │   ├── HourChart.tsx       # 时段分布图
│   │   └── SenderPie.tsx        # 消息占比环形图
│   ├── wordcloud/
│   │   ├── WordCloud.tsx       # 词云组件
│   │   └── WordList.tsx       # 词频列表
│   └── summary/
│       ├── MonthSelector.tsx   # 月份选择器
│       ├── SummaryCard.tsx      # 月度摘要卡片
│       └── ShareButton.tsx    # 分享下载按钮
├── hooks/
│   ├── useChatParser.ts        # 聊天记录解析 Hook
│   ├── useStatistics.ts        # 统计计算 Hook
│   └── useTheme.ts             # 主题切换 Hook
├── utils/
│   ├── parsers/
│   │   ├── index.ts           # 解析器入口
│   │   ├── wechat.ts          # 微信格式解析
│   │   ├── qq.ts              # QQ 格式解析
│   │   ├── telegram.ts        # Telegram 格式解析
│   │   └── generic.ts         # 通用格式解析
│   ├── statistics.ts           # 统计计算函数
│   ├── wordSegment.ts          # 中文分词
│   ├── dateUtils.ts            # 日期工具
│   └── mockData.ts             # 示例数据生成
├── store/
│   └── useChatStore.ts         # 全局状态管理
├── types/
│   └── index.ts                # TypeScript 类型定义
├── pages/
│   ├── Import.tsx             # 数据导入页
│   ├── Climate.tsx            # 气候图主页
│   ├── WordCloud.tsx          # 词云分析页
│   └── Summary.tsx           # 月度摘要页
├── App.tsx
├── main.tsx
└── index.css
```

## 4. 数据模型

### 4.1 核心数据结构

```typescript
// 单条消息
interface Message {
  id: string;
  timestamp: number;
  sender: string;
  content: string;
  type: 'text' | 'image' | 'emoji' | 'system';
}

// 日期统计
interface DayStats {
  date: string;
  messageCount: number;
  wordCount: number;
  senders: Record<string, number>;
}

// 聊天记录解析结果
interface ChatData {
  messages: Message[];
  participants: string[];
  startDate: string;
  endDate: string;
  dayStats: Record<string, DayStats>;
}

// 全局统计
interface Statistics {
  totalMessages: number;
  totalWords: number;
  activeHours: Record<number, number>;
  senderStats: Record<string, { count: number; words: number }>;
  mostActiveDay: DayStats;
  mostSilentDay: DayStats;
}

// 词云数据
interface WordItem {
  word: string;
  count: number;
}

// 月度摘要
interface MonthSummary {
  year: number;
  month: number;
  totalMessages: number;
  totalWords: number;
  topWords: WordItem[];
  goldenSentences: string[];
  busiestDay: DayStats;
  weatherType: 'sunny' | 'cloudy' | 'rainy' | 'snowy';
}

// 主题配置
interface Theme {
  id: string;
  name: string;
  icon: string;
  colors: {
    bg: string;
    bgSecondary: string;
    text: string;
    textSecondary: string;
    accent: string;
    border: string;
    levels: string[]; // 5 个等级的气候图颜色
  };
}
```

### 4.2 主题配置

```typescript
const themes: Theme[] = [
  {
    id: 'sunny',
    name: '晴日',
    icon: '☀️',
    colors: {
      bg: '#FFFBEB',
      bgSecondary: '#FEF3C7',
      text: '#92400E',
      textSecondary: '#B45309',
      accent: '#F59E0B',
      border: '#FCD34D',
      levels: ['#FEF3C7', '#FDE68A', '#FCD34D', '#FBBF24', '#F59E0B']
    }
  },
  // ... 其他主题
];
```

## 5. 路由定义

| 路由 | 页面 | 说明 |
|-------|------|------|
| `/` | Import | 数据导入页，默认首页 |
| `/climate` | Climate | 年度气候图主页 |
| `/wordcloud` | WordCloud | 词云分析页 |
| `/summary` | Summary | 月度摘要页 |

## 6. 状态管理（Zustand）

```typescript
interface ChatState {
  chatData: ChatData | null;
  statistics: Statistics | null;
  wordCloudData: WordItem[];
  currentTheme: Theme;
  selectedMonth: { year: number; month: number } | null;
  
  // Actions
  setChatData: (data: ChatData) => void;
  setTheme: (themeId: string) => void;
  selectMonth: (year: number, month: number) => void;
  clearData: () => void;
}
```

## 7. 解析器设计

### 7.1 微信格式（导出的 txt 文件）
```
2024-01-15 14:30:25 张三
你好，最近怎么样？

2024-01-15 14:31:00 李四
挺好的，你呢？
```

### 7.2 QQ 格式
```
[2024-01-15 14:30:25] 张三(123456):
你好，最近怎么样？

[2024-01-15 14:31:00] 李四(654321):
挺好的，你呢？
```

### 7.3 Telegram JSON 格式
直接解析 Telegram 导出的 JSON 结构。

### 7.4 自动识别策略
1. 尝试匹配各解析器，返回解析成功的结果
2. 支持自定义格式解析（通过正则匹配日期和发送者

## 8. 关键技术点

1. **Web Worker**：大文件解析在 Web Worker 中进行，避免阻塞主线程
2. **WASM 分词**：使用 jieba WASM 版本在浏览器端进行中文分词
3. **Canvas 渲染**：词云和气候图使用 Canvas/SVG 渲染，性能优异
4. **LocalStorage**：存储主题偏好和最近使用记录（不存储聊天内容）
5. **html2canvas**：将摘要卡片导出为图片供用户下载
