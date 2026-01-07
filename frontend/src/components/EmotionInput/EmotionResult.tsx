import { motion } from 'framer-motion';
import { RefreshCw, Loader2 } from 'lucide-react';
import type { EmotionAnalysis } from '../../types';

interface EmotionResultProps {
  result: EmotionAnalysis;
  onReset: () => void;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

const emotionEmojis: Record<string, string> = {
  happy: '😊',
  sad: '😢',
  angry: '😠',
  relaxed: '😌',
  anxious: '😰',
  excited: '🤩',
  melancholic: '🥺',
  motivated: '💪',
  peaceful: '🧘',
  stressed: '😫',
  nostalgic: '🌅',
  focused: '🎯',
  sleepy: '😴',
  curious: '🤔',
  romantic: '😍',
  celebratory: '🎉',
  grateful: '🙏',
  creative: '🎨',
  lonely: '😔',
  energetic: '⚡',
  bored: '😑',
  hopeful: '🌈',
};

const emotionColors: Record<string, string> = {
  happy: '#FFD59A',
  sad: '#B8C5E6',
  angry: '#FFB5B5',
  relaxed: '#B8E6C4',
  anxious: '#D4B8E6',
  excited: '#FFCBA8',
  melancholic: '#C4C4D8',
  motivated: '#A8E6CF',
  peaceful: '#C5E8F0',
  stressed: '#FFB8B8',
  nostalgic: '#FFE4B5',
  focused: '#B8D4E6',
  sleepy: '#9DB5E6',
  curious: '#F0B27A',
  romantic: '#F78FB3',
  celebratory: '#FFD700',
  grateful: '#A8E6CF',
  creative: '#C39BD3',
  lonely: '#85929E',
  energetic: '#F9E79F',
  bored: '#BDC3C7',
  hopeful: '#82E0AA',
};

export function EmotionResult({ result, onReset, onRefresh, isRefreshing }: EmotionResultProps) {
  const emoji = emotionEmojis[result.primary_emotion] || '🎭';
  const color = emotionColors[result.primary_emotion] || '#D4B8E6';

  const handleTryAgain = () => {
    if (onRefresh) {
      onRefresh();
    } else {
      onReset();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white/80 backdrop-blur-xl border border-accent-lavender/15 rounded-2xl p-6 text-center space-y-4 shadow-elegant"
    >
      {/* Emotion emoji */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', bounce: 0.5, delay: 0.1 }}
        className="text-6xl"
      >
        {emoji}
      </motion.div>

      {/* Primary emotion */}
      <div>
        <h3 className="text-2xl font-display font-semibold text-elegant-charcoal capitalize">
          {result.primary_emotion}
        </h3>
        
        {/* Intensity bar */}
        <div className="mt-3 max-w-xs mx-auto">
          <div className="flex justify-between text-xs text-elegant-silver mb-1">
            <span>Intensity</span>
            <span>{Math.round(result.intensity * 100)}%</span>
          </div>
          <div className="h-2 bg-elegant-pearl rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${result.intensity * 100}%` }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="h-full rounded-full"
              style={{ backgroundColor: color }}
            />
          </div>
        </div>
      </div>

      {/* Secondary emotions */}
      {result.secondary_emotions && result.secondary_emotions.length > 0 && (
        <div className="flex flex-wrap justify-center gap-2 pt-2">
          {result.secondary_emotions.map((emotion) => (
            <span
              key={emotion}
              className="px-3 py-1 rounded-full bg-pastel-lavender/40 text-sm text-elegant-slate capitalize border border-accent-lavender/10"
            >
              {emotion}
            </span>
          ))}
        </div>
      )}

      {/* Refresh button - fetches new recommendations */}
      <motion.button
        onClick={handleTryAgain}
        disabled={isRefreshing}
        whileHover={{ scale: isRefreshing ? 1 : 1.05 }}
        whileTap={{ scale: isRefreshing ? 1 : 0.95 }}
        className="mt-3 px-3 py-1.5 rounded-lg text-white text-xs font-medium flex items-center gap-1.5 mx-auto transition-all disabled:opacity-70"
        style={{
          background: 'linear-gradient(135deg, #8B7BB8 0%, #D4839A 100%)',
          boxShadow: '0 2px 10px rgba(139, 123, 184, 0.2)',
        }}
      >
        {isRefreshing ? (
          <>
            <Loader2 className="w-3 h-3 animate-spin" />
            Refreshing...
          </>
        ) : (
          <>
            <RefreshCw className="w-3 h-3" />
            Refresh
          </>
        )}
      </motion.button>
    </motion.div>
  );
}
