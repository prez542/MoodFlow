import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Trash2, ExternalLink, Play, Music, Podcast, Loader2 } from 'lucide-react';
import { favoritesApi } from '../../services/api';
import type { FavoriteItem } from '../../types';

const mediaIcons: Record<string, React.ReactNode> = {
  video: <Play className="w-4 h-4" />,
  music: <Music className="w-4 h-4" />,
  podcast: <Podcast className="w-4 h-4" />,
};

export function FavoritesPanel() {
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<string | null>(null);

  useEffect(() => {
    fetchFavorites();
  }, [filter]);

  const fetchFavorites = async () => {
    setIsLoading(true);
    try {
      const data = await favoritesApi.list(filter || undefined);
      setFavorites(data.favorites || []);
    } catch (err) {
      console.error('Failed to fetch favorites:', err);
      setFavorites([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemove = async (favoriteId: number) => {
    try {
      await favoritesApi.remove(favoriteId);
      setFavorites((prev) => prev.filter((f) => f.id !== favoriteId));
    } catch (err) {
      console.error('Failed to remove favorite:', err);
    }
  };

  const filters = [
    { id: null, label: 'All' },
    { id: 'video', label: 'Videos' },
    { id: 'music', label: 'Music' },
    { id: 'podcast', label: 'Podcasts' },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-accent-rose to-accent-mauve mb-4 shadow-elegant"
        >
          <Heart className="w-8 h-8 text-white" />
        </motion.div>
        <h1 className="text-3xl font-display font-semibold text-elegant-charcoal">Your Favorites</h1>
        <p className="text-elegant-silver mt-2">All your saved recommendations in one place</p>
      </div>

      {/* Filters */}
      <div className="flex justify-center gap-2">
        {filters.map((f) => (
          <motion.button
            key={f.id || 'all'}
            onClick={() => setFilter(f.id)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              filter === f.id
                ? 'bg-gradient-to-r from-accent-lavender to-accent-rose text-white shadow-soft'
                : 'bg-white/60 border border-accent-lavender/15 text-elegant-slate hover:bg-white/80'
            }`}
          >
            {f.label}
          </motion.button>
        ))}
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-accent-lavender" />
        </div>
      ) : favorites.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-20"
        >
          <Heart className="w-16 h-16 text-accent-lavender/40 mx-auto mb-4" />
          <h3 className="text-xl font-medium text-elegant-slate">No favorites yet</h3>
          <p className="text-elegant-silver mt-2">
            Start exploring and save recommendations you love!
          </p>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
        >
          <AnimatePresence>
            {favorites.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-white/80 backdrop-blur-xl border border-accent-lavender/15 rounded-xl overflow-hidden group shadow-soft hover:shadow-elegant transition-all"
              >
                {/* Thumbnail */}
                <div className="relative aspect-video bg-pastel-lavender/20">
                  {item.thumbnail ? (
                    <img
                      src={item.thumbnail}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-accent-lavender">
                      {mediaIcons[item.media_type]}
                    </div>
                  )}
                  
                  {/* Type badge */}
                  <span className="absolute top-2 left-2 px-2 py-1 rounded-md bg-white/80 backdrop-blur-sm text-xs text-elegant-charcoal flex items-center gap-1 capitalize border border-accent-lavender/10">
                    {mediaIcons[item.media_type]}
                    {item.media_type}
                  </span>
                </div>

                {/* Content */}
                <div className="p-4 space-y-2">
                  <h4 className="text-elegant-charcoal font-medium line-clamp-2 text-sm">
                    {item.title}
                  </h4>
                  {item.artist && (
                    <p className="text-elegant-silver text-xs line-clamp-1">
                      {item.artist}
                    </p>
                  )}

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-2">
                    <motion.button
                      onClick={() => handleRemove(item.id)}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      className="p-2 rounded-lg text-elegant-silver hover:text-accent-rose hover:bg-pastel-rose/30 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </motion.button>

                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-lg text-elegant-silver hover:text-accent-lavender hover:bg-pastel-lavender/30 transition-colors"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
