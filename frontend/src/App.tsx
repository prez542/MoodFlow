import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ArrowLeft } from 'lucide-react';
import { Header } from './components/Layout/Header';
import { MoodPicker } from './components/EmotionInput/MoodPicker';
import { TextInput } from './components/EmotionInput/TextInput';
import { EmotionResult } from './components/EmotionInput/EmotionResult';
import { RecommendationGrid } from './components/Recommendations/RecommendationGrid';
import { FavoritesPanel } from './components/Favorites/FavoritesPanel';
import { AnalyticsDashboard } from './components/Analytics/AnalyticsDashboard';
import { HistoryPanel } from './components/History/HistoryPanel';
import { QuizPage } from './components/Quiz/QuizPage';
import { useEmotionAgent } from './hooks/useEmotionAgent';
import { emotionApi } from './services/api';
import type { AppView, Mood } from './types';

function App() {
  const [currentView, setCurrentView] = useState<AppView>('home');
  const [moods, setMoods] = useState<Mood[]>([]);
  const [selectedMood, setSelectedMood] = useState<string | null>(null);

  const {
    isAnalyzing,
    isLoadingRecommendations,
    emotionResult,
    recommendations,
    error,
    analyzeEmotion,
    clearResults,
  } = useEmotionAgent();

  // Fetch available moods on mount
  useEffect(() => {
    const fetchMoods = async () => {
      try {
        const moodList = await emotionApi.getMoods();
        setMoods(moodList);
      } catch (err) {
        console.error('Failed to fetch moods:', err);
        // Fallback moods - pastel colors
        setMoods([
          { id: 'happy', label: 'Happy', emoji: '😊', color: '#FFD59A' },
          { id: 'sad', label: 'Sad', emoji: '😢', color: '#B8C5E6' },
          { id: 'relaxed', label: 'Relaxed', emoji: '😌', color: '#B8E6C4' },
          { id: 'anxious', label: 'Anxious', emoji: '😰', color: '#D4B8E6' },
          { id: 'excited', label: 'Excited', emoji: '🤩', color: '#FFCBA8' },
          { id: 'focused', label: 'Focused', emoji: '🎯', color: '#B8D4E6' },
        ]);
      }
    };
    fetchMoods();
  }, []);

  const handleTextSubmit = (text: string) => {
    analyzeEmotion(text, selectedMood || undefined);
  };

  const handleMoodSelect = (moodId: string) => {
    // Immediately analyze and get recommendations on mood click
    setSelectedMood(moodId);
    analyzeEmotion(undefined, moodId);
  };

  const handleReset = () => {
    clearResults();
    setSelectedMood(null);
  };

  const handleRefresh = () => {
    // Re-analyze with the same mood to get fresh recommendations
    if (selectedMood) {
      analyzeEmotion(undefined, selectedMood);
    } else if (emotionResult?.primary_emotion) {
      analyzeEmotion(undefined, emotionResult.primary_emotion);
    }
  };

  const renderHomeView = () => (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="space-y-10"
    >
      {/* Hero Section */}
      {!emotionResult && (
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-center pt-8 pb-4"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', bounce: 0.5, delay: 0.2 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-pastel-lavender/50 border border-accent-lavender/20 mb-6"
          >
            <Sparkles className="w-4 h-4 text-accent-lavender" />
            <span className="text-sm text-elegant-slate">AI-Powered Recommendations</span>
          </motion.div>
          
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-semibold text-elegant-charcoal mb-4">
            How are you{' '}
            <span className="text-gradient">feeling</span>
            {' '}today?
          </h1>
          <p className="text-lg text-elegant-silver max-w-2xl mx-auto">
            Share your emotions and let our AI agent curate the perfect videos, 
            music, and podcasts to match your mood.
          </p>
        </motion.div>
      )}

      {/* Error message */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="glass-card border-accent-rose/30 rounded-xl p-4 text-accent-rose text-center"
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Emotion Input Section */}
      {!emotionResult && (
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="max-w-3xl mx-auto space-y-10"
        >
          {/* Text Input */}
          <TextInput
            onSubmit={handleTextSubmit}
            isLoading={isAnalyzing}
            disabled={isAnalyzing}
          />

          {/* Divider */}
          <div className="flex items-center gap-4">
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-accent-lavender/30 to-transparent" />
            <span className="text-elegant-silver text-sm font-medium">or</span>
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-accent-lavender/30 to-transparent" />
          </div>

          {/* Mood Picker - clicking a mood immediately gets recommendations */}
          <MoodPicker
            moods={moods}
            selectedMood={selectedMood}
            onMoodSelect={handleMoodSelect}
            disabled={isAnalyzing}
          />
        </motion.div>
      )}

      {/* Back Button & Emotion Result */}
      <AnimatePresence>
        {emotionResult && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            {/* Back Button */}
            <motion.button
              onClick={handleReset}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/60 border border-accent-lavender/20 text-elegant-slate hover:text-elegant-charcoal hover:bg-white/80 hover:shadow-soft transition-all group"
            >
              <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
              <span className="font-medium">Back to Home</span>
            </motion.button>

            <div className="max-w-xl mx-auto">
              <EmotionResult 
                result={emotionResult} 
                onReset={handleReset} 
                onRefresh={handleRefresh}
                isRefreshing={isLoadingRecommendations}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Recommendations */}
      <AnimatePresence>
        {(isLoadingRecommendations || recommendations.videos.length > 0 || recommendations.music.length > 0 || recommendations.podcasts.length > 0) && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ delay: 0.2 }}
          >
            <RecommendationGrid
              videos={recommendations.videos}
              music={recommendations.music}
              podcasts={recommendations.podcasts}
              isLoading={isLoadingRecommendations}
              emotion={emotionResult?.primary_emotion}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-cream-50">
      {/* Background effects - soft pastel blobs */}
      <div className="fixed inset-0 bg-gradient-mesh pointer-events-none" />
      <div className="fixed top-0 left-1/4 w-96 h-96 bg-pastel-lavender/40 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed bottom-0 right-1/4 w-96 h-96 bg-pastel-rose/40 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed top-1/2 right-0 w-80 h-80 bg-pastel-sage/30 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed bottom-1/4 left-0 w-72 h-72 bg-pastel-sky/30 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <Header currentView={currentView} onViewChange={setCurrentView} />

      {/* Main content */}
      <main className="relative pt-20 pb-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <AnimatePresence mode="wait">
          {currentView === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              {renderHomeView()}
            </motion.div>
          )}

          {currentView === 'quiz' && (
            <motion.div
              key="quiz"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <QuizPage onBackToHome={() => setCurrentView('home')} />
            </motion.div>
          )}

          {currentView === 'favorites' && (
            <motion.div
              key="favorites"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <FavoritesPanel />
            </motion.div>
          )}

          {currentView === 'analytics' && (
            <motion.div
              key="analytics"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <AnalyticsDashboard />
            </motion.div>
          )}

          {currentView === 'history' && (
            <motion.div
              key="history"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <HistoryPanel />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

export default App;

