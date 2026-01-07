import type { QuizQuestion, QuizAnswers } from '../../types';

export const quizQuestions: QuizQuestion[] = [
  {
    id: 'timeOfDay',
    question: 'What time of day suits your mood right now?',
    options: [
      { id: 'morning', label: 'Morning energy', emoji: '🌅' },
      { id: 'afternoon', label: 'Afternoon focus', emoji: '☀️' },
      { id: 'evening', label: 'Evening wind-down', emoji: '🌆' },
      { id: 'night', label: 'Late night vibes', emoji: '🌙' },
    ],
  },
  {
    id: 'activity',
    question: 'What are you doing right now?',
    options: [
      { id: 'working', label: 'Working / Studying', emoji: '💼' },
      { id: 'relaxing', label: 'Relaxing at home', emoji: '🛋️' },
      { id: 'exercising', label: 'Exercising', emoji: '🏃' },
      { id: 'commuting', label: 'Commuting', emoji: '🚗' },
      { id: 'social', label: 'Social time', emoji: '👥' },
    ],
  },
  {
    id: 'desiredFeeling',
    question: 'What do you want to feel?',
    options: [
      { id: 'calm', label: 'Calm & Peaceful', emoji: '🧘' },
      { id: 'energized', label: 'Energized & Pumped', emoji: '⚡' },
      { id: 'focused', label: 'Focused & Productive', emoji: '🎯' },
      { id: 'happy', label: 'Happy & Uplifted', emoji: '😊' },
      { id: 'inspired', label: 'Inspired & Creative', emoji: '🎨' },
    ],
  },
  {
    id: 'contentPreference',
    question: 'What sounds good right now?',
    options: [
      { id: 'music', label: 'Music to vibe to', emoji: '🎵' },
      { id: 'videos', label: 'Videos to watch', emoji: '🎬' },
      { id: 'podcasts', label: 'Podcasts to listen to', emoji: '🎙️' },
      { id: 'surprise', label: 'Surprise me!', emoji: '✨' },
    ],
  },
];

// Direct emotion mapping based on quiz answers
// Key format: "desiredFeeling_activity_timeOfDay" or partial matches
// The desired feeling is the PRIMARY driver of emotion detection

type EmotionKey = string;
type EmotionResult = string;

// Comprehensive mapping table
// Priority: desiredFeeling > activity > timeOfDay
const emotionMatrix: Record<EmotionKey, EmotionResult> = {
  // === CALM combinations ===
  'calm_relaxing_night': 'sleepy',
  'calm_relaxing_evening': 'peaceful',
  'calm_relaxing_afternoon': 'relaxed',
  'calm_relaxing_morning': 'peaceful',
  'calm_working_morning': 'focused',
  'calm_working_afternoon': 'focused',
  'calm_working_evening': 'relaxed',
  'calm_working_night': 'peaceful',
  'calm_exercising_morning': 'peaceful',
  'calm_exercising_afternoon': 'relaxed',
  'calm_exercising_evening': 'relaxed',
  'calm_exercising_night': 'peaceful',
  'calm_commuting_morning': 'peaceful',
  'calm_commuting_afternoon': 'relaxed',
  'calm_commuting_evening': 'relaxed',
  'calm_commuting_night': 'sleepy',
  'calm_social_morning': 'peaceful',
  'calm_social_afternoon': 'relaxed',
  'calm_social_evening': 'relaxed',
  'calm_social_night': 'peaceful',

  // === ENERGIZED combinations ===
  'energized_relaxing_morning': 'motivated',
  'energized_relaxing_afternoon': 'energetic',
  'energized_relaxing_evening': 'excited',
  'energized_relaxing_night': 'energetic',
  'energized_working_morning': 'motivated',
  'energized_working_afternoon': 'motivated',
  'energized_working_evening': 'motivated',
  'energized_working_night': 'motivated',
  'energized_exercising_morning': 'energetic',
  'energized_exercising_afternoon': 'energetic',
  'energized_exercising_evening': 'energetic',
  'energized_exercising_night': 'energetic',
  'energized_commuting_morning': 'motivated',
  'energized_commuting_afternoon': 'energetic',
  'energized_commuting_evening': 'energetic',
  'energized_commuting_night': 'energetic',
  'energized_social_morning': 'excited',
  'energized_social_afternoon': 'excited',
  'energized_social_evening': 'excited',
  'energized_social_night': 'excited',

  // === FOCUSED combinations ===
  'focused_relaxing_morning': 'focused',
  'focused_relaxing_afternoon': 'focused',
  'focused_relaxing_evening': 'relaxed',
  'focused_relaxing_night': 'focused',
  'focused_working_morning': 'focused',
  'focused_working_afternoon': 'focused',
  'focused_working_evening': 'focused',
  'focused_working_night': 'focused',
  'focused_exercising_morning': 'motivated',
  'focused_exercising_afternoon': 'focused',
  'focused_exercising_evening': 'focused',
  'focused_exercising_night': 'focused',
  'focused_commuting_morning': 'curious',
  'focused_commuting_afternoon': 'focused',
  'focused_commuting_evening': 'focused',
  'focused_commuting_night': 'focused',
  'focused_social_morning': 'curious',
  'focused_social_afternoon': 'focused',
  'focused_social_evening': 'curious',
  'focused_social_night': 'focused',

  // === HAPPY combinations ===
  'happy_relaxing_morning': 'hopeful',
  'happy_relaxing_afternoon': 'happy',
  'happy_relaxing_evening': 'happy',
  'happy_relaxing_night': 'nostalgic',
  'happy_working_morning': 'hopeful',
  'happy_working_afternoon': 'happy',
  'happy_working_evening': 'happy',
  'happy_working_night': 'motivated',
  'happy_exercising_morning': 'energetic',
  'happy_exercising_afternoon': 'happy',
  'happy_exercising_evening': 'happy',
  'happy_exercising_night': 'energetic',
  'happy_commuting_morning': 'hopeful',
  'happy_commuting_afternoon': 'happy',
  'happy_commuting_evening': 'happy',
  'happy_commuting_night': 'nostalgic',
  'happy_social_morning': 'excited',
  'happy_social_afternoon': 'happy',
  'happy_social_evening': 'excited',
  'happy_social_night': 'celebratory',

  // === INSPIRED combinations ===
  'inspired_relaxing_morning': 'hopeful',
  'inspired_relaxing_afternoon': 'creative',
  'inspired_relaxing_evening': 'creative',
  'inspired_relaxing_night': 'creative',
  'inspired_working_morning': 'motivated',
  'inspired_working_afternoon': 'creative',
  'inspired_working_evening': 'creative',
  'inspired_working_night': 'creative',
  'inspired_exercising_morning': 'motivated',
  'inspired_exercising_afternoon': 'energetic',
  'inspired_exercising_evening': 'creative',
  'inspired_exercising_night': 'creative',
  'inspired_commuting_morning': 'curious',
  'inspired_commuting_afternoon': 'curious',
  'inspired_commuting_evening': 'creative',
  'inspired_commuting_night': 'creative',
  'inspired_social_morning': 'hopeful',
  'inspired_social_afternoon': 'creative',
  'inspired_social_evening': 'excited',
  'inspired_social_night': 'creative',
};

// Fallback emotions based on desired feeling (if no exact match)
const desiredFeelingFallback: Record<string, string> = {
  calm: 'relaxed',
  energized: 'energetic',
  focused: 'focused',
  happy: 'happy',
  inspired: 'creative',
};

export function analyzeQuizAnswers(answers: QuizAnswers): string {
  // Build the lookup key
  const key = `${answers.desiredFeeling}_${answers.activity}_${answers.timeOfDay}`;
  
  // Try exact match first
  if (emotionMatrix[key]) {
    return emotionMatrix[key];
  }

  // Try partial match: desiredFeeling + activity
  const partialKey1 = `${answers.desiredFeeling}_${answers.activity}`;
  for (const [k, v] of Object.entries(emotionMatrix)) {
    if (k.startsWith(partialKey1)) {
      return v;
    }
  }

  // Fallback based on desired feeling
  return desiredFeelingFallback[answers.desiredFeeling] || 'relaxed';
}

// Get emoji for an emotion
export const emotionEmojis: Record<string, string> = {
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

// Get color for an emotion
export const emotionColors: Record<string, string> = {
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

