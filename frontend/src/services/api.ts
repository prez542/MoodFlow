import axios from 'axios';
import type {
  Mood,
  EmotionAnalysis,
  RecommendationResponse,
  FavoriteItem,
  AnalyticsData,
  DailyHeatmapData,
  HistoryItem,
} from '../types';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Emotion endpoints
export const emotionApi = {
  analyze: async (text?: string, mood?: string): Promise<EmotionAnalysis> => {
    const response = await api.post('/emotions/analyze', { text, mood });
    return response.data;
  },

  getMoods: async (): Promise<Mood[]> => {
    const response = await api.get('/emotions/moods');
    // Handle both array response and {moods: []} response
    const moods = Array.isArray(response.data) ? response.data : response.data.moods;
    // Map 'name' to 'label' if needed
    return moods.map((m: any) => ({
      id: m.id,
      label: m.label || m.name,
      emoji: m.emoji,
      color: m.color,
    }));
  },
};

// Recommendation endpoints
export const recommendationApi = {
  get: async (emotionLogId: number, refresh: boolean = true): Promise<RecommendationResponse> => {
    const response = await api.get(`/recommendations/${emotionLogId}?refresh=${refresh}`);
    return response.data;
  },

  quick: async (mood: string): Promise<{ videos: any[]; music: any[]; podcasts: any[] }> => {
    const response = await api.post(`/recommendations/quick?mood=${mood}`);
    return response.data;
  },
};

// Favorites endpoints
export const favoritesApi = {
  list: async (mediaType?: string): Promise<{ favorites: FavoriteItem[]; total: number }> => {
    const params = mediaType ? `?media_type=${mediaType}` : '';
    const response = await api.get(`/favorites${params}`);
    return response.data;
  },

  add: async (recommendationId: number): Promise<{ id: number; message: string }> => {
    const response = await api.post('/favorites', { recommendation_id: recommendationId });
    return response.data;
  },

  remove: async (favoriteId: number): Promise<void> => {
    await api.delete(`/favorites/${favoriteId}`);
  },

  check: async (recommendationId: number): Promise<{ is_favorite: boolean; favorite_id?: number }> => {
    const response = await api.get(`/favorites/check/${recommendationId}`);
    return response.data;
  },
};

// Analytics endpoints
export const analyticsApi = {
  monthly: async (months: number = 6): Promise<AnalyticsData> => {
    const response = await api.get(`/analytics/monthly?months=${months}`);
    return response.data;
  },

  heatmap: async (days: number = 90): Promise<DailyHeatmapData[]> => {
    const response = await api.get(`/analytics/heatmap?days=${days}`);
    return response.data;
  },

  history: async (limit: number = 20, offset: number = 0): Promise<{
    history: HistoryItem[];
    total: number;
    limit: number;
    offset: number;
  }> => {
    const response = await api.get(`/analytics/history?limit=${limit}&offset=${offset}`);
    return response.data;
  },
};

export default api;

