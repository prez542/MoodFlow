// Emotion types
export interface Mood {
  id: string;
  label: string;
  emoji: string;
  color: string;
}

export interface EmotionAnalysis {
  emotion_log_id: number;
  primary_emotion: string;
  intensity: number;
  secondary_emotions: string[];
  context: string;
  recommendation_params: RecommendationParams;
  toon_format: string;
}

export interface RecommendationParams {
  media_types: string[];
  keywords: string[];
  energy_level: string;
  genres: string[];
}

// Media types
export interface MediaItem {
  id?: number;
  external_id: string;
  title: string;
  artist?: string;
  thumbnail?: string;
  url: string;
  duration?: string;
  media_type: 'video' | 'music' | 'podcast';
  is_favorite?: boolean;
}

export interface RecommendationResponse {
  emotion_log_id: number;
  emotion: string;
  videos: MediaItem[];
  music: MediaItem[];
  podcasts: MediaItem[];
}

// Favorites
export interface FavoriteItem {
  id: number;
  recommendation_id: number;
  media_type: string;
  title: string;
  artist?: string;
  thumbnail?: string;
  url: string;
  duration?: string;
  created_at: string;
}

// Analytics types
export interface MonthlyEmotionData {
  month: string;
  month_name: string;
  emotions: Record<string, number>;
  total: number;
  dominant_emotion: string;
}

export interface EmotionTrend {
  emotion: string;
  counts: number[];
  trend: 'increasing' | 'decreasing' | 'stable';
}

export interface AnalyticsData {
  monthly_data: MonthlyEmotionData[];
  emotion_totals: Record<string, number>;
  trends: EmotionTrend[];
  most_common_emotion: string;
  total_entries: number;
}

export interface DailyHeatmapData {
  date: string;
  emotion: string;
  intensity: number;
  count: number;
}

// History
export interface HistoryItem {
  id: number;
  emotion: string;
  intensity: number;
  text?: string;
  mood_selected?: string;
  context: string;
  created_at: string;
}

// App state
export type AppView = 'home' | 'quiz' | 'favorites' | 'analytics' | 'history';

// Quiz types
export interface QuizQuestion {
  id: string;
  question: string;
  options: QuizOption[];
}

export interface QuizOption {
  id: string;
  label: string;
  emoji: string;
}

export interface QuizAnswers {
  timeOfDay: string;
  activity: string;
  desiredFeeling: string;
  contentPreference: string;
}

