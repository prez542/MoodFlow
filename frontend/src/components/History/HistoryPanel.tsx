import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { History, Clock, Loader2, ChevronDown } from 'lucide-react';
import { analyticsApi } from '../../services/api';
import type { HistoryItem } from '../../types';
import { format } from 'date-fns';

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

export function HistoryPanel() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  const [offset, setOffset] = useState(0);
  const limit = 20;

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async (loadMore = false) => {
    const currentOffset = loadMore ? offset : 0;
    setIsLoading(true);
    
    try {
      const data = await analyticsApi.history(limit, currentOffset);
      const items = data.history || [];
      
      if (loadMore) {
        setHistory((prev) => [...prev, ...items]);
      } else {
        setHistory(items);
      }
      
      setHasMore(items.length === limit);
      setOffset(currentOffset + limit);
    } catch (err) {
      console.error('Failed to fetch history:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const loadMore = () => {
    fetchHistory(true);
  };

  if (isLoading && history.length === 0) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-accent-lavender" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-accent-sky to-accent-lavender mb-4 shadow-elegant"
        >
          <History className="w-8 h-8 text-white" />
        </motion.div>
        <h1 className="text-3xl font-display font-semibold text-elegant-charcoal">Emotion History</h1>
        <p className="text-elegant-silver mt-2">A timeline of your emotional journey</p>
      </div>

      {/* History List */}
      {history.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-20"
        >
          <History className="w-16 h-16 text-accent-lavender/40 mx-auto mb-4" />
          <h3 className="text-xl font-medium text-elegant-slate">No history yet</h3>
          <p className="text-elegant-silver mt-2">
            Your emotion entries will appear here.
          </p>
        </motion.div>
      ) : (
        <div className="space-y-4 max-w-2xl mx-auto">
          {history.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white/80 backdrop-blur-xl border border-accent-lavender/15 rounded-xl p-4 flex items-start gap-4 shadow-soft"
            >
              {/* Emoji */}
              <div className="text-3xl">
                {emotionEmojis[item.emotion] || '🎭'}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg font-medium text-elegant-charcoal capitalize">
                    {item.emotion}
                  </span>
                  
                  {/* Intensity indicator */}
                  <div className="flex-1 max-w-20">
                    <div className="h-1.5 bg-elegant-pearl rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-accent-lavender to-accent-rose rounded-full"
                        style={{ width: `${item.intensity * 100}%` }}
                      />
                    </div>
                  </div>
                </div>

                {item.text && (
                  <p className="text-sm text-elegant-silver line-clamp-2 mb-2">
                    "{item.text}"
                  </p>
                )}

                <div className="flex items-center gap-2 text-xs text-elegant-silver">
                  <Clock className="w-3 h-3" />
                  <span>
                    {format(new Date(item.created_at), 'MMM d, yyyy • h:mm a')}
                  </span>
                  {item.mood_selected && (
                    <>
                      <span>•</span>
                      <span className="capitalize">Mood: {item.mood_selected}</span>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          ))}

          {/* Load More */}
          {hasMore && (
            <motion.button
              onClick={loadMore}
              disabled={isLoading}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full py-3 rounded-xl bg-white/60 border border-accent-lavender/15 text-elegant-slate flex items-center justify-center gap-2 hover:bg-white/80 transition-all disabled:opacity-50"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <ChevronDown className="w-5 h-5" />
                  Load More
                </>
              )}
            </motion.button>
          )}
        </div>
      )}
    </div>
  );
}
