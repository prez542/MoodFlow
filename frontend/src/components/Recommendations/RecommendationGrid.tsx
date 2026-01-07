import { motion } from 'framer-motion';
import { Play, Music, Podcast, Heart, ExternalLink, Loader2 } from 'lucide-react';
import type { MediaItem } from '../../types';
import { useState } from 'react';
import { favoritesApi } from '../../services/api';

interface RecommendationGridProps {
  videos: MediaItem[];
  music: MediaItem[];
  podcasts: MediaItem[];
  isLoading?: boolean;
  emotion?: string;
}

function MediaCard({ item, type }: { item: MediaItem; type: 'video' | 'music' | 'podcast' }) {
  const [isFavorite, setIsFavorite] = useState(item.is_favorite || false);
  const [isAddingFavorite, setIsAddingFavorite] = useState(false);
  const [favoriteId, setFavoriteId] = useState<number | null>(null);

  const handleFavorite = async () => {
    if (!item.id || isAddingFavorite) return;
    setIsAddingFavorite(true);
    try {
      if (isFavorite && favoriteId) {
        // Remove from favorites
        await favoritesApi.remove(favoriteId);
        setIsFavorite(false);
        setFavoriteId(null);
      } else if (!isFavorite) {
        // Add to favorites
        const result = await favoritesApi.add(item.id);
        setIsFavorite(true);
        setFavoriteId(result.id);
      }
    } catch (err: any) {
      // If already in favorites (400 error), just mark as favorite
      if (err?.response?.status === 400) {
        setIsFavorite(true);
      } else {
        console.error('Failed to update favorite:', err);
      }
    } finally {
      setIsAddingFavorite(false);
    }
  };

  const getIcon = () => {
    switch (type) {
      case 'video':
        return <Play className="w-5 h-5" />;
      case 'music':
        return <Music className="w-5 h-5" />;
      case 'podcast':
        return <Podcast className="w-5 h-5" />;
    }
  };

  const handleCardClick = () => {
    if (item.url) {
      window.open(item.url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      onClick={handleCardClick}
      className="bg-white/80 backdrop-blur-xl border border-accent-lavender/15 rounded-xl overflow-hidden group cursor-pointer shadow-soft hover:shadow-elegant transition-all"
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
            {getIcon()}
          </div>
        )}
        
        {/* Play overlay */}
        <div className="absolute inset-0 bg-elegant-charcoal/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <motion.div
            whileHover={{ scale: 1.1 }}
            className="w-14 h-14 rounded-full bg-white/30 backdrop-blur-sm flex items-center justify-center text-white"
          >
            {getIcon()}
          </motion.div>
        </div>

        {/* Duration badge */}
        {item.duration && (
          <span className="absolute bottom-2 right-2 px-2 py-1 rounded bg-elegant-charcoal/70 text-xs text-white">
            {item.duration}
          </span>
        )}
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
            onClick={(e) => { e.stopPropagation(); handleFavorite(); }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            className={`p-2 rounded-lg transition-colors ${
              isFavorite ? 'text-accent-rose bg-pastel-rose/50' : 'text-elegant-silver hover:text-accent-rose hover:bg-pastel-rose/30'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
          </motion.button>

          <button
            onClick={(e) => { e.stopPropagation(); window.open(item.url, '_blank', 'noopener,noreferrer'); }}
            className="p-2 rounded-lg text-elegant-silver hover:text-accent-lavender hover:bg-pastel-lavender/30 transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function LoadingCards() {
  return (
    <>
      {[1, 2, 3].map((i) => (
        <div key={i} className="bg-white/60 border border-accent-lavender/10 rounded-xl overflow-hidden animate-pulse">
          <div className="aspect-video bg-pastel-lavender/30" />
          <div className="p-4 space-y-2">
            <div className="h-4 bg-pastel-lavender/40 rounded w-3/4" />
            <div className="h-3 bg-pastel-lavender/30 rounded w-1/2" />
          </div>
        </div>
      ))}
    </>
  );
}

export function RecommendationGrid({ videos, music, podcasts, isLoading, emotion }: RecommendationGridProps) {
  const sections = [
    { title: 'Videos', icon: <Play className="w-5 h-5" />, items: videos, type: 'video' as const },
    { title: 'Music', icon: <Music className="w-5 h-5" />, items: music, type: 'music' as const },
    { title: 'Podcasts', icon: <Podcast className="w-5 h-5" />, items: podcasts, type: 'podcast' as const },
  ];

  return (
    <div className="space-y-10">
      <div className="text-center">
        <h2 className="text-2xl font-display font-semibold text-elegant-charcoal">
          {isLoading ? (
            <span className="flex items-center justify-center gap-2 text-elegant-slate">
              <Loader2 className="w-6 h-6 animate-spin text-accent-lavender" />
              Finding recommendations...
            </span>
          ) : (
            <>Curated for your <span className="text-gradient capitalize">{emotion}</span> mood</>
          )}
        </h2>
      </div>

      {sections.map((section) => (
        <div key={section.title} className="space-y-4">
          <div className="flex items-center gap-2 text-elegant-slate">
            <span className="text-accent-lavender">{section.icon}</span>
            <h3 className="text-lg font-medium">{section.title}</h3>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {isLoading ? (
              <LoadingCards />
            ) : section.items.length > 0 ? (
              section.items.map((item, index) => (
                <MediaCard key={item.external_id || index} item={item} type={section.type} />
              ))
            ) : (
              <p className="text-elegant-silver col-span-full text-center py-8">
                No {section.title.toLowerCase()} found for this mood.
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
