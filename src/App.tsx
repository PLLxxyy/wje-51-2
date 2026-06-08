import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { useTheme } from '@/hooks/useTheme';
import { useChatStore } from '@/store/useChatStore';
import Header from '@/components/layout/Header';
import Import from '@/pages/Import';
import Climate from '@/pages/Climate';
import WordCloudPage from '@/pages/WordCloudPage';
import Summary from '@/pages/Summary';

function App() {
  const { currentTheme } = useTheme();
  const chatData = useChatStore(state => state.chatData);

  return (
    <div 
      className="min-h-screen transition-colors duration-300"
      style={{ backgroundColor: currentTheme.colors.bg }}
    >
      <Router>
        {chatData && <Header />}
        <Routes>
          <Route path="/" element={<Import />} />
          <Route path="/climate" element={<Climate />} />
          <Route path="/wordcloud" element={<WordCloudPage />} />
          <Route path="/summary" element={<Summary />} />
        </Routes>
      </Router>
    </div>
  );
}

export default App;
