import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, Sparkles, Loader2, RefreshCw } from 'lucide-react';
import { QuizProgress } from './QuizProgress';
import { QuizQuestion } from './QuizQuestion';
import { quizQuestions, analyzeQuizAnswers, emotionEmojis, emotionColors } from './quizData';
import { RecommendationGrid } from '../Recommendations/RecommendationGrid';
import { useEmotionAgent } from '../../hooks/useEmotionAgent';
import type { QuizAnswers } from '../../types';

interface QuizPageProps {
  onBackToHome: () => void;
}

export function QuizPage({ onBackToHome }: QuizPageProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [answers, setAnswers] = useState<Partial<QuizAnswers>>({});
  const [showResult, setShowResult] = useState(false);
  const [detectedEmotion, setDetectedEmotion] = useState<string | null>(null);

  const {
    isAnalyzing,
    isLoadingRecommendations,
    recommendations,
    error,
    analyzeEmotion,
    refreshRecommendations,
  } = useEmotionAgent();

  const currentQuestion = quizQuestions[currentStep];
  const isLastQuestion = currentStep === quizQuestions.length - 1;
  const canGoNext = answers[currentQuestion.id as keyof QuizAnswers] !== undefined;
  const canGoBack = currentStep > 0;

  const handleSelect = useCallback((optionId: string) => {
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: optionId,
    }));
  }, [currentQuestion.id]);

  const handleNext = useCallback(async () => {
    if (isLastQuestion && canGoNext) {
      // Analyze quiz answers and get recommendations
      const fullAnswers = {
        ...answers,
        [currentQuestion.id]: answers[currentQuestion.id as keyof QuizAnswers],
      } as QuizAnswers;
      
      const emotion = analyzeQuizAnswers(fullAnswers);
      setDetectedEmotion(emotion);
      setShowResult(true);
      
      // Trigger emotion analysis with the detected mood
      await analyzeEmotion(undefined, emotion);
    } else {
      setDirection(1);
      setCurrentStep((prev) => prev + 1);
    }
  }, [isLastQuestion, canGoNext, answers, currentQuestion.id, analyzeEmotion]);

  const handleBack = useCallback(() => {
    if (showResult) {
      setShowResult(false);
      setDetectedEmotion(null);
    } else if (canGoBack) {
      setDirection(-1);
      setCurrentStep((prev) => prev - 1);
    }
  }, [showResult, canGoBack]);

  const handleRestart = useCallback(() => {
    setCurrentStep(0);
    setAnswers({});
    setShowResult(false);
    setDetectedEmotion(null);
    setDirection(1);
  }, []);

  // Result reveal view
  if (showResult && detectedEmotion) {
    const emoji = emotionEmojis[detectedEmotion] || '🎭';
    const color = emotionColors[detectedEmotion] || '#D4B8E6';

    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="space-y-8"
      >
        {/* Header with navigation */}
        <div className="flex items-center justify-between">
          <motion.button
            onClick={handleRestart}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/70 border border-accent-lavender/20 text-elegant-slate hover:text-elegant-charcoal hover:bg-white/90 hover:shadow-soft transition-all group"
          >
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            <span className="font-medium">Retake Quiz</span>
          </motion.button>

          <motion.button
            onClick={onBackToHome}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/70 border border-accent-lavender/20 text-elegant-slate hover:text-elegant-charcoal hover:bg-white/90 hover:shadow-soft transition-all"
          >
            <span className="font-medium">Back to Home</span>
          </motion.button>
        </div>

        {/* Emotion Result Card */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ type: 'spring', bounce: 0.4, delay: 0.1 }}
          className="max-w-md mx-auto"
        >
          <div 
            className="relative bg-white/80 backdrop-blur-xl rounded-3xl p-8 text-center shadow-elegant border overflow-hidden"
            style={{ borderColor: `${color}40` }}
          >
            {/* Decorative background gradient */}
            <div 
              className="absolute inset-0 opacity-10"
              style={{ 
                background: `radial-gradient(circle at 50% 0%, ${color} 0%, transparent 70%)` 
              }}
            />

            {/* Content */}
            <div className="relative">
              {/* Emoji with animation */}
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', bounce: 0.6, delay: 0.3 }}
                className="text-7xl sm:text-8xl mb-6"
              >
                {emoji}
              </motion.div>

              {/* Result text */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <p className="text-elegant-silver font-body text-sm uppercase tracking-wider mb-2">
                  Your Current Mood
                </p>
                <h2 
                  className="text-3xl sm:text-4xl font-display font-bold capitalize mb-4"
                  style={{ color }}
                >
                  {detectedEmotion}
                </h2>
              </motion.div>

              {/* Intensity bar */}
              <motion.div
                initial={{ opacity: 0, scaleX: 0 }}
                animate={{ opacity: 1, scaleX: 1 }}
                transition={{ delay: 0.6, duration: 0.5 }}
                className="max-w-xs mx-auto"
              >
                <div className="h-2 bg-elegant-pearl/50 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: '100%' }}
                    transition={{ delay: 0.7, duration: 0.8, ease: 'easeOut' }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: color }}
                  />
                </div>
              </motion.div>

              {/* Subtitle */}
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
                className="text-elegant-silver font-body mt-4"
              >
                We've curated perfect content for you ✨
              </motion.p>
            </div>
          </div>
        </motion.div>

        {/* Error message */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="max-w-md mx-auto bg-red-50 border border-red-200 rounded-xl p-4 text-red-600 text-center"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Recommendations */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
        >
          <RecommendationGrid
            videos={recommendations.videos}
            music={recommendations.music}
            podcasts={recommendations.podcasts}
            isLoading={isAnalyzing || isLoadingRecommendations}
            emotion={detectedEmotion}
          />
        </motion.div>

        {/* Refresh Recommendations Button */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="flex justify-center pt-6"
        >
          <motion.button
            onClick={refreshRecommendations}
            disabled={isLoadingRecommendations}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/80 border border-accent-lavender/30 text-elegant-charcoal hover:bg-white hover:shadow-soft transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoadingRecommendations ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Refreshing...
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4" />
                Get New Suggestions
              </>
            )}
          </motion.button>
        </motion.div>

        {/* Bottom action buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1 }}
          className="flex flex-col sm:flex-row justify-center gap-3 pt-4 pb-8"
        >
          <motion.button
            onClick={handleRestart}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            className="px-6 py-3 rounded-xl bg-white/80 border border-accent-lavender/30 text-elegant-charcoal hover:bg-white hover:shadow-soft transition-all font-medium"
          >
            🔄 Take Quiz Again
          </motion.button>
          <motion.button
            onClick={onBackToHome}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            style={{
              background: 'linear-gradient(135deg, #7B68B8 0%, #C46B8A 100%)',
              boxShadow: '0 4px 15px rgba(123, 104, 184, 0.3)',
            }}
            className="px-6 py-3 rounded-xl text-white font-medium hover:shadow-xl transition-all"
          >
            🏠 Back to Home
          </motion.button>
        </motion.div>
      </motion.div>
    );
  }

  // Quiz questions view
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-[80vh] flex flex-col items-center py-8"
    >
      {/* Header with back button */}
      <div className="w-full max-w-lg flex items-center justify-between mb-8">
        <motion.button
          onClick={canGoBack ? handleBack : onBackToHome}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/60 border border-accent-lavender/20 text-elegant-slate hover:text-elegant-charcoal hover:bg-white/80 hover:shadow-soft transition-all group"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span className="font-medium">{canGoBack ? 'Back' : 'Home'}</span>
        </motion.button>

        {/* Title */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex items-center gap-2"
        >
          <Sparkles className="w-5 h-5 text-accent-lavender" />
          <span className="font-display font-semibold text-elegant-charcoal">Mood Quiz</span>
        </motion.div>

        {/* Spacer for alignment */}
        <div className="w-24" />
      </div>

      {/* Progress indicator */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mb-12"
      >
        <QuizProgress currentStep={currentStep} totalSteps={quizQuestions.length} />
      </motion.div>

      {/* Question card */}
      <div className="w-full flex-1 flex items-center justify-center px-4">
        <AnimatePresence mode="wait" custom={direction}>
          <QuizQuestion
            key={currentQuestion.id}
            question={currentQuestion}
            selectedOption={answers[currentQuestion.id as keyof QuizAnswers] || null}
            onSelect={handleSelect}
            direction={direction}
          />
        </AnimatePresence>
      </div>

      {/* Next button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mt-8"
      >
        <motion.button
          onClick={handleNext}
          disabled={!canGoNext || isAnalyzing}
          whileHover={canGoNext ? { scale: 1.05 } : {}}
          whileTap={canGoNext ? { scale: 0.98 } : {}}
          style={{
            background: canGoNext 
              ? 'linear-gradient(135deg, #7B68B8 0%, #C46B8A 100%)' 
              : 'linear-gradient(135deg, #D4C5E6 0%, #E6C5D4 100%)',
            boxShadow: canGoNext 
              ? '0 4px 20px rgba(123, 104, 184, 0.4)' 
              : '0 2px 8px rgba(0, 0, 0, 0.05)',
          }}
          className={`
            flex items-center gap-2 px-8 py-4 rounded-xl font-medium text-lg
            transition-all duration-300 border
            ${canGoNext
              ? 'text-white border-transparent hover:shadow-xl'
              : 'text-elegant-silver border-accent-lavender/20 cursor-not-allowed'
            }
          `}
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Analyzing...
            </>
          ) : isLastQuestion ? (
            <>
              <Sparkles className="w-5 h-5" />
              See My Results
            </>
          ) : (
            <>
              Next
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </motion.button>
      </motion.div>
    </motion.div>
  );
}

