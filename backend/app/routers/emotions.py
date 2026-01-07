"""Emotion analysis API endpoints."""
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional, List
from sqlalchemy.ext.asyncio import AsyncSession

from ..database import get_db
from ..models import EmotionLog
from ..agent import get_emotion_agent, EmotionAgent

router = APIRouter(prefix="/emotions", tags=["emotions"])


class EmotionAnalyzeRequest(BaseModel):
    """Request model for emotion analysis."""
    text: Optional[str] = None
    mood: Optional[str] = None


class EmotionResponse(BaseModel):
    """Response model for emotion analysis."""
    emotion_log_id: int
    primary_emotion: str
    intensity: float
    secondary_emotions: List[str]
    context: str
    recommendation_params: dict
    toon_format: Optional[str] = None


class MoodOption(BaseModel):
    """Available mood option."""
    id: str
    name: str
    emoji: str
    color: str


MOOD_OPTIONS = [
    {"id": "happy", "name": "Happy", "emoji": "😊", "color": "#FFD93D"},
    {"id": "sad", "name": "Sad", "emoji": "😢", "color": "#6B7FD7"},
    {"id": "angry", "name": "Angry", "emoji": "😠", "color": "#FF6B6B"},
    {"id": "relaxed", "name": "Relaxed", "emoji": "😌", "color": "#95E1D3"},
    {"id": "anxious", "name": "Anxious", "emoji": "😰", "color": "#DDA0DD"},
    {"id": "excited", "name": "Excited", "emoji": "🤩", "color": "#FF9F43"},
    {"id": "melancholic", "name": "Melancholic", "emoji": "🥺", "color": "#A0AEC0"},
    {"id": "motivated", "name": "Motivated", "emoji": "💪", "color": "#48BB78"},
    {"id": "peaceful", "name": "Peaceful", "emoji": "🧘", "color": "#81E6D9"},
    {"id": "stressed", "name": "Stressed", "emoji": "😫", "color": "#FC8181"},
    {"id": "nostalgic", "name": "Nostalgic", "emoji": "🌅", "color": "#F6AD55"},
    {"id": "focused", "name": "Focused", "emoji": "🎯", "color": "#63B3ED"},
    {"id": "sleepy", "name": "Sleepy", "emoji": "😴", "color": "#9DB5E6"},
    {"id": "curious", "name": "Curious", "emoji": "🤔", "color": "#F0B27A"},
    {"id": "romantic", "name": "Romantic", "emoji": "😍", "color": "#F78FB3"},
    {"id": "celebratory", "name": "Celebratory", "emoji": "🎉", "color": "#FFD700"},
    {"id": "grateful", "name": "Grateful", "emoji": "🙏", "color": "#A8E6CF"},
    {"id": "creative", "name": "Creative", "emoji": "🎨", "color": "#C39BD3"},
    {"id": "lonely", "name": "Lonely", "emoji": "😔", "color": "#85929E"},
    {"id": "energetic", "name": "Energetic", "emoji": "⚡", "color": "#F9E79F"},
    {"id": "bored", "name": "Bored", "emoji": "😑", "color": "#BDC3C7"},
    {"id": "hopeful", "name": "Hopeful", "emoji": "🌈", "color": "#82E0AA"},
]


@router.post("/analyze", response_model=EmotionResponse)
async def analyze_emotion(
    request: EmotionAnalyzeRequest,
    db: AsyncSession = Depends(get_db)
):
    """Analyze emotion from text input and/or mood selection."""
    if not request.text and not request.mood:
        raise HTTPException(
            status_code=400,
            detail="Either text or mood must be provided"
        )
    
    try:
        agent = get_emotion_agent()
        result = await agent.analyze_emotion(request.text, request.mood)
        
        # Save to database
        emotion_log = EmotionLog(
            emotion_text=request.text,
            selected_mood=request.mood,
            detected_emotion=result["emotion"]["primary"],
            secondary_emotions=",".join(result["emotion"].get("secondary", [])),
            intensity=result["emotion"]["intensity"],
            context=result["emotion"].get("context", "")
        )
        db.add(emotion_log)
        await db.commit()
        await db.refresh(emotion_log)
        
        return EmotionResponse(
            emotion_log_id=emotion_log.id,
            primary_emotion=result["emotion"]["primary"],
            intensity=result["emotion"]["intensity"],
            secondary_emotions=result["emotion"].get("secondary", []),
            context=result["emotion"].get("context", ""),
            recommendation_params=result["recommendation_params"],
            toon_format=result.get("toon_format", "")
        )
        
    except ValueError as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/moods", response_model=List[MoodOption])
async def get_moods():
    """Get available mood options for the mood picker."""
    return MOOD_OPTIONS

