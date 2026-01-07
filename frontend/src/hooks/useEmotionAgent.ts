import { useState, useCallback } from 'react';
import { emotionApi, recommendationApi } from '../services/api';
import type { EmotionAnalysis, RecommendationResponse, MediaItem } from '../types';

interface UseEmotionAgentReturn {
  isAnalyzing: boolean;
  isLoadingRecommendations: boolean;
  emotionResult: EmotionAnalysis | null;
  recommendations: {
    videos: MediaItem[];
    music: MediaItem[];
    podcasts: MediaItem[];
  };
  error: string | null;
  analyzeEmotion: (text?: string, mood?: string) => Promise<void>;
  refreshRecommendations: () => Promise<void>;
  clearResults: () => void;
}

export function useEmotionAgent(): UseEmotionAgentReturn {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isLoadingRecommendations, setIsLoadingRecommendations] = useState(false);
  const [emotionResult, setEmotionResult] = useState<EmotionAnalysis | null>(null);
  const [recommendations, setRecommendations] = useState<{
    videos: MediaItem[];
    music: MediaItem[];
    podcasts: MediaItem[];
  }>({ videos: [], music: [], podcasts: [] });
  const [error, setError] = useState<string | null>(null);

  const analyzeEmotion = useCallback(async (text?: string, mood?: string) => {
    if (!text && !mood) {
      setError('Please enter how you feel or select a mood');
      return;
    }

    setError(null);
    setIsAnalyzing(true);
    setRecommendations({ videos: [], music: [], podcasts: [] });

    try {
      // Step 1: Analyze emotion
      const analysis = await emotionApi.analyze(text, mood);
      setEmotionResult(analysis);
      setIsAnalyzing(false);

      // Step 2: Get recommendations
      setIsLoadingRecommendations(true);
      const recs = await recommendationApi.get(analysis.emotion_log_id);
      setRecommendations({
        videos: recs.videos,
        music: recs.music,
        podcasts: recs.podcasts,
      });
    } catch (err: any) {
      console.error('Emotion analysis error:', err);
      // Handle FastAPI validation errors (detail can be an array of objects)
      const detail = err.response?.data?.detail;
      let errorMessage = 'Failed to analyze emotion. Please try again.';
      if (typeof detail === 'string') {
        errorMessage = detail;
      } else if (Array.isArray(detail) && detail.length > 0) {
        errorMessage = detail.map((d: any) => d.msg || String(d)).join(', ');
      } else if (detail?.msg) {
        errorMessage = detail.msg;
      }
      setError(errorMessage);
    } finally {
      setIsAnalyzing(false);
      setIsLoadingRecommendations(false);
    }
  }, []);

  const refreshRecommendations = useCallback(async () => {
    if (!emotionResult?.emotion_log_id) {
      setError('No emotion analysis to refresh');
      return;
    }

    setError(null);
    setIsLoadingRecommendations(true);

    try {
      // Get fresh recommendations with refresh=true
      const recs = await recommendationApi.get(emotionResult.emotion_log_id, true);
      setRecommendations({
        videos: recs.videos,
        music: recs.music,
        podcasts: recs.podcasts,
      });
    } catch (err: any) {
      console.error('Refresh recommendations error:', err);
      const detail = err.response?.data?.detail;
      let errorMessage = 'Failed to refresh recommendations. Please try again.';
      if (typeof detail === 'string') {
        errorMessage = detail;
      }
      setError(errorMessage);
    } finally {
      setIsLoadingRecommendations(false);
    }
  }, [emotionResult]);

  const clearResults = useCallback(() => {
    setEmotionResult(null);
    setRecommendations({ videos: [], music: [], podcasts: [] });
    setError(null);
  }, []);

  return {
    isAnalyzing,
    isLoadingRecommendations,
    emotionResult,
    recommendations,
    error,
    analyzeEmotion,
    refreshRecommendations,
    clearResults,
  };
}

