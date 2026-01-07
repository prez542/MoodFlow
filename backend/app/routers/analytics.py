"""Analytics API endpoints."""
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from typing import List, Dict, Optional
from datetime import datetime, timedelta
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, extract
from collections import defaultdict

from ..database import get_db
from ..models import EmotionLog

router = APIRouter(prefix="/analytics", tags=["analytics"])


class MonthlyEmotionData(BaseModel):
    """Monthly emotion summary."""
    month: str
    emotions: Dict[str, int]
    total: int


class HeatmapData(BaseModel):
    """Daily emotion intensity data."""
    date: str
    emotion: str
    intensity: float
    count: int


class HistoryItem(BaseModel):
    """Emotion history item."""
    id: int
    emotion: str
    intensity: float
    text: Optional[str] = None
    mood: Optional[str] = None
    created_at: str


@router.get("/monthly", response_model=List[MonthlyEmotionData])
async def get_monthly_analytics(
    user_id: str = "default_user",
    months: int = 6,
    db: AsyncSession = Depends(get_db)
):
    """Get monthly emotion breakdown for the past N months."""
    # Calculate date range
    end_date = datetime.utcnow()
    start_date = end_date - timedelta(days=months * 30)
    
    result = await db.execute(
        select(EmotionLog)
        .where(
            EmotionLog.user_id == user_id,
            EmotionLog.created_at >= start_date
        )
        .order_by(EmotionLog.created_at)
    )
    logs = result.scalars().all()
    
    # Group by month
    monthly_data = defaultdict(lambda: defaultdict(int))
    
    for log in logs:
        month_key = log.created_at.strftime("%Y-%m")
        monthly_data[month_key][log.detected_emotion] += 1
    
    # Format response
    response = []
    for month_key in sorted(monthly_data.keys()):
        emotions = dict(monthly_data[month_key])
        response.append(MonthlyEmotionData(
            month=month_key,
            emotions=emotions,
            total=sum(emotions.values())
        ))
    
    return response


@router.get("/heatmap", response_model=List[HeatmapData])
async def get_heatmap_data(
    user_id: str = "default_user",
    days: int = 30,
    db: AsyncSession = Depends(get_db)
):
    """Get daily emotion data for heatmap visualization."""
    end_date = datetime.utcnow()
    start_date = end_date - timedelta(days=days)
    
    result = await db.execute(
        select(EmotionLog)
        .where(
            EmotionLog.user_id == user_id,
            EmotionLog.created_at >= start_date
        )
        .order_by(EmotionLog.created_at)
    )
    logs = result.scalars().all()
    
    # Group by date
    daily_data = defaultdict(list)
    
    for log in logs:
        date_key = log.created_at.strftime("%Y-%m-%d")
        daily_data[date_key].append({
            "emotion": log.detected_emotion,
            "intensity": log.intensity
        })
    
    # Format response - aggregate by date and emotion
    response = []
    for date_key, entries in daily_data.items():
        emotion_summary = defaultdict(lambda: {"total_intensity": 0, "count": 0})
        
        for entry in entries:
            emotion_summary[entry["emotion"]]["total_intensity"] += entry["intensity"]
            emotion_summary[entry["emotion"]]["count"] += 1
        
        for emotion, data in emotion_summary.items():
            response.append(HeatmapData(
                date=date_key,
                emotion=emotion,
                intensity=data["total_intensity"] / data["count"],
                count=data["count"]
            ))
    
    return response


@router.get("/history", response_model=List[HistoryItem])
async def get_emotion_history(
    user_id: str = "default_user",
    limit: int = 50,
    offset: int = 0,
    db: AsyncSession = Depends(get_db)
):
    """Get emotion entry history."""
    result = await db.execute(
        select(EmotionLog)
        .where(EmotionLog.user_id == user_id)
        .order_by(EmotionLog.created_at.desc())
        .limit(limit)
        .offset(offset)
    )
    logs = result.scalars().all()
    
    return [
        HistoryItem(
            id=log.id,
            emotion=log.detected_emotion,
            intensity=log.intensity,
            text=log.emotion_text,
            mood=log.selected_mood,
            created_at=log.created_at.isoformat()
        )
        for log in logs
    ]


@router.get("/summary")
async def get_summary(
    user_id: str = "default_user",
    db: AsyncSession = Depends(get_db)
):
    """Get overall analytics summary."""
    # Total entries
    total_result = await db.execute(
        select(func.count(EmotionLog.id))
        .where(EmotionLog.user_id == user_id)
    )
    total_entries = total_result.scalar() or 0
    
    # Most common emotion
    emotion_result = await db.execute(
        select(
            EmotionLog.detected_emotion,
            func.count(EmotionLog.id).label("count")
        )
        .where(EmotionLog.user_id == user_id)
        .group_by(EmotionLog.detected_emotion)
        .order_by(func.count(EmotionLog.id).desc())
        .limit(1)
    )
    top_emotion = emotion_result.first()
    
    # Average intensity
    intensity_result = await db.execute(
        select(func.avg(EmotionLog.intensity))
        .where(EmotionLog.user_id == user_id)
    )
    avg_intensity = intensity_result.scalar() or 0.5
    
    # Entries this week
    week_ago = datetime.utcnow() - timedelta(days=7)
    week_result = await db.execute(
        select(func.count(EmotionLog.id))
        .where(
            EmotionLog.user_id == user_id,
            EmotionLog.created_at >= week_ago
        )
    )
    entries_this_week = week_result.scalar() or 0
    
    return {
        "total_entries": total_entries,
        "top_emotion": top_emotion[0] if top_emotion else None,
        "top_emotion_count": top_emotion[1] if top_emotion else 0,
        "average_intensity": round(float(avg_intensity), 2),
        "entries_this_week": entries_this_week
    }

