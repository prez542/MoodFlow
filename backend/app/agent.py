"""Gemini-powered emotion analysis agent."""
import os
import random
import google.generativeai as genai
from typing import Dict, Any, Optional
from .toon import toon_prompt, from_toon, to_toon


class EmotionAgent:
    """Agent that analyzes emotions and generates media recommendations using Gemini."""
    
    # Base emotions with their characteristics and varied keywords for dynamic searches
    EMOTION_MAP = {
        "happy": {
            "energy": "high", 
            "valence": "positive", 
            "genres": ["pop", "dance", "upbeat", "feel good", "joyful"],
            "keywords": ["happy vibes", "good mood", "cheerful", "uplifting", "positive energy", "feel good hits", "sunny day", "celebration"]
        },
        "sad": {
            "energy": "low", 
            "valence": "negative", 
            "genres": ["ballad", "acoustic", "ambient", "emotional", "soft"],
            "keywords": ["emotional healing", "comfort music", "rainy day", "melancholy", "soothing", "gentle", "introspective"]
        },
        "angry": {
            "energy": "high", 
            "valence": "negative", 
            "genres": ["rock", "metal", "intense", "powerful", "aggressive"],
            "keywords": ["release anger", "intense workout", "heavy beats", "powerful anthem", "rage", "cathartic"]
        },
        "relaxed": {
            "energy": "low", 
            "valence": "positive", 
            "genres": ["chill", "lofi", "jazz", "bossa nova", "soft"],
            "keywords": ["chill vibes", "peaceful", "calm", "unwind", "laid back", "cozy", "tranquil", "serene"]
        },
        "anxious": {
            "energy": "medium", 
            "valence": "negative", 
            "genres": ["meditation", "nature", "calm", "ambient", "healing"],
            "keywords": ["anxiety relief", "calming", "stress relief", "breathing exercise", "peaceful", "soothing sounds"]
        },
        "excited": {
            "energy": "high", 
            "valence": "positive", 
            "genres": ["edm", "party", "energetic", "dance", "electronic"],
            "keywords": ["party anthem", "hype", "celebration", "energetic", "pumped up", "festival", "electric vibes"]
        },
        "melancholic": {
            "energy": "low", 
            "valence": "neutral", 
            "genres": ["indie", "folk", "piano", "acoustic", "dreamy"],
            "keywords": ["bittersweet", "reflective", "wistful", "contemplative", "introspective", "emotional journey"]
        },
        "motivated": {
            "energy": "high", 
            "valence": "positive", 
            "genres": ["workout", "hip-hop", "pump-up", "motivational", "power"],
            "keywords": ["motivation", "workout energy", "power anthem", "beast mode", "never give up", "champion", "grind"]
        },
        "peaceful": {
            "energy": "low", 
            "valence": "positive", 
            "genres": ["classical", "ambient", "spa", "nature sounds", "zen"],
            "keywords": ["zen", "meditation", "spa music", "nature sounds", "peaceful morning", "tranquility", "serenity"]
        },
        "stressed": {
            "energy": "medium", 
            "valence": "negative", 
            "genres": ["relaxation", "breathing", "mindfulness", "calm", "therapeutic"],
            "keywords": ["stress relief", "deep breathing", "mindfulness", "tension release", "decompress", "mental health"]
        },
        "nostalgic": {
            "energy": "medium", 
            "valence": "neutral", 
            "genres": ["retro", "classics", "throwback", "80s", "90s"],
            "keywords": ["throwback", "memory lane", "golden oldies", "classic hits", "vintage vibes", "retro", "good old days"]
        },
        "focused": {
            "energy": "medium", 
            "valence": "neutral", 
            "genres": ["lofi", "study", "concentration", "instrumental", "ambient"],
            "keywords": ["deep focus", "study session", "concentration", "productivity", "brain power", "flow state", "coding music"]
        },
        "sleepy": {
            "energy": "low", 
            "valence": "neutral", 
            "genres": ["sleep", "lullaby", "ambient", "soft piano", "ASMR"],
            "keywords": ["sleep music", "bedtime", "relaxing night", "lullaby", "sleep sounds", "peaceful sleep", "dreamy"]
        },
        "curious": {
            "energy": "medium", 
            "valence": "positive", 
            "genres": ["documentary", "educational", "science", "mystery", "podcast"],
            "keywords": ["learn something new", "discovery", "interesting facts", "science", "mystery", "exploration", "how things work"]
        },
        "romantic": {
            "energy": "medium", 
            "valence": "positive", 
            "genres": ["love songs", "R&B", "romantic", "ballad", "soul"],
            "keywords": ["love songs", "romantic dinner", "date night", "slow dance", "soulmate", "heartfelt", "passionate"]
        },
        "celebratory": {
            "energy": "high", 
            "valence": "positive", 
            "genres": ["party", "dance", "celebration", "anthems", "pop"],
            "keywords": ["celebration", "party hits", "winning", "success", "achievement", "victorious", "toast"]
        },
        "grateful": {
            "energy": "medium", 
            "valence": "positive", 
            "genres": ["acoustic", "inspirational", "folk", "gospel", "uplifting"],
            "keywords": ["gratitude", "thankful", "blessings", "appreciation", "mindful", "positive affirmations", "count blessings"]
        },
        "creative": {
            "energy": "medium", 
            "valence": "positive", 
            "genres": ["instrumental", "experimental", "electronic", "world music", "artistic"],
            "keywords": ["creative flow", "inspiration", "artistic", "imaginative", "brainstorm", "art studio", "creative boost"]
        },
        "lonely": {
            "energy": "low", 
            "valence": "negative", 
            "genres": ["acoustic", "indie", "emotional", "soft", "companion"],
            "keywords": ["comfort", "companion", "you are not alone", "heartfelt", "understanding", "solace", "connection"]
        },
        "energetic": {
            "energy": "high", 
            "valence": "positive", 
            "genres": ["EDM", "dance", "workout", "bass", "electronic"],
            "keywords": ["high energy", "pump up", "cardio", "electric", "adrenaline", "power up", "unstoppable"]
        },
        "bored": {
            "energy": "low", 
            "valence": "neutral", 
            "genres": ["fun", "quirky", "comedy", "entertainment", "viral"],
            "keywords": ["entertainment", "fun videos", "interesting", "viral hits", "comedy", "time pass", "engaging"]
        },
        "hopeful": {
            "energy": "medium", 
            "valence": "positive", 
            "genres": ["inspirational", "uplifting", "motivational", "gospel", "anthems"],
            "keywords": ["hope", "new beginning", "brighter days", "believe", "dream", "optimistic", "tomorrow"]
        },
    }
    
    def __init__(self):
        """Initialize the Gemini model."""
        api_key = os.getenv("GEMINI_API_KEY")
        if not api_key:
            raise ValueError("GEMINI_API_KEY environment variable is required")
        
        genai.configure(api_key=api_key)
        self.model = genai.GenerativeModel('gemini-pro')
    
    async def analyze_emotion(
        self, 
        text_input: Optional[str] = None, 
        mood_selected: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Analyze user's emotional state from text and/or mood selection.
        
        Args:
            text_input: Free-form text describing how user feels
            mood_selected: Pre-selected mood from UI picker
            
        Returns:
            Dictionary with emotion analysis and recommendation parameters
        """
        # Build the prompt using TOON format
        prompt = toon_prompt(text_input or "", mood_selected)
        
        try:
            # Generate response from Gemini
            response = await self.model.generate_content_async(prompt)
            response_text = response.text
            
            # Parse TOON response
            parsed = from_toon(response_text)
            
            # Extract emotion data
            emotion_data = parsed.get("emotion", {})
            recommend_data = parsed.get("recommend", {})
            
            # Validate and normalize
            primary_emotion = emotion_data.get("primary", mood_selected or "neutral")
            intensity = float(emotion_data.get("intensity", 0.5))
            
            # Clamp intensity between 0 and 1
            intensity = max(0.0, min(1.0, intensity))
            
            return {
                "emotion": {
                    "primary": primary_emotion,
                    "intensity": intensity,
                    "secondary": emotion_data.get("secondary", []),
                    "context": emotion_data.get("context", "general")
                },
                "recommendation_params": {
                    "media_types": recommend_data.get("media_types", ["music", "video"]),
                    "keywords": recommend_data.get("mood_keywords", [primary_emotion]),
                    "energy_level": recommend_data.get("energy_level", "medium"),
                    "genres": recommend_data.get("genres", self._get_default_genres(primary_emotion))
                }
            }
            
        except Exception as e:
            # Fallback to rule-based analysis if Gemini fails
            return self._fallback_analysis(text_input, mood_selected, str(e))
    
    def _get_default_genres(self, emotion: str) -> list:
        """Get default genres for an emotion."""
        emotion_lower = emotion.lower()
        if emotion_lower in self.EMOTION_MAP:
            return self.EMOTION_MAP[emotion_lower]["genres"]
        return ["ambient", "chill"]
    
    def _fallback_analysis(
        self, 
        text_input: Optional[str], 
        mood_selected: Optional[str],
        error: str
    ) -> Dict[str, Any]:
        """Fallback analysis when Gemini is unavailable."""
        # Use mood_selected if available, otherwise try to detect from text
        primary = mood_selected or "relaxed"
        
        if text_input:
            text_lower = text_input.lower()
            for emotion in self.EMOTION_MAP:
                if emotion in text_lower:
                    primary = emotion
                    break
        
        emotion_info = self.EMOTION_MAP.get(primary, self.EMOTION_MAP["relaxed"])
        
        return {
            "emotion": {
                "primary": primary,
                "intensity": 0.5,
                "secondary": [],
                "context": "fallback"
            },
            "recommendation_params": {
                "media_types": ["music", "video", "podcast"],
                "keywords": [primary] + emotion_info["genres"][:2],
                "energy_level": emotion_info["energy"],
                "genres": emotion_info["genres"]
            },
            "_fallback": True,
            "_error": error
        }
    
    def get_search_queries(self, recommendation_params: Dict[str, Any]) -> Dict[str, list]:
        """Generate dynamic search queries for different media types with randomness."""
        keywords = recommendation_params.get("keywords", [])
        genres = recommendation_params.get("genres", [])
        energy = recommendation_params.get("energy_level", "medium")
        
        # Get emotion-specific keywords if available
        primary_emotion = keywords[0] if keywords else "relaxed"
        emotion_data = self.EMOTION_MAP.get(primary_emotion.lower(), {})
        emotion_keywords = emotion_data.get("keywords", ["relaxing", "chill", "mood"])
        emotion_genres = emotion_data.get("genres", genres)
        
        # Randomly select keywords and genres for variety
        random_keywords = random.sample(emotion_keywords, min(3, len(emotion_keywords)))
        random_genres = random.sample(emotion_genres, min(2, len(emotion_genres)))
        
        # Generate varied video search terms
        video_modifiers = ["music video", "playlist", "mix", "compilation", "vibes", "atmosphere", "aesthetic"]
        music_modifiers = ["playlist", "mix", "songs", "tracks", "hits", "music"]
        podcast_modifiers = ["podcast", "talk", "episode", "discussion", "guide"]
        
        queries = {
            "video": [
                f"{random_keywords[0]} {random.choice(video_modifiers)}",
                f"{random_genres[0]} {random.choice(['music', 'video', 'mix'])} {random.randint(2020, 2026)}",
                f"{primary_emotion} {random.choice(video_modifiers)}"
            ],
            "music": [
                f"{random_keywords[0] if random_keywords else 'mood'} {random.choice(music_modifiers)}",
                f"{' '.join(random_genres)} music",
                f"best {primary_emotion} songs"
            ],
            "podcast": [
                f"{random_keywords[0] if random_keywords else 'wellness'} {random.choice(podcast_modifiers)}",
                f"{primary_emotion} mental health tips",
                f"self improvement {random.choice(['podcast', 'motivation', 'guide'])}"
            ]
        }
        
        return queries


# Singleton instance
_agent_instance: Optional[EmotionAgent] = None


def get_emotion_agent() -> EmotionAgent:
    """Get or create the emotion agent singleton."""
    global _agent_instance
    if _agent_instance is None:
        _agent_instance = EmotionAgent()
    return _agent_instance

