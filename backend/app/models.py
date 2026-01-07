"""SQLAlchemy models for the emotion agent."""
from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from .database import Base


class EmotionLog(Base):
    """Stores emotion analysis history."""
    __tablename__ = "emotion_logs"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String(100), default="default_user", index=True)
    emotion_text = Column(Text, nullable=True)
    selected_mood = Column(String(50), nullable=True)
    detected_emotion = Column(String(50), nullable=False)
    secondary_emotions = Column(String(200), nullable=True)
    intensity = Column(Float, default=0.5)
    context = Column(String(100), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    
    # Relationships
    recommendations = relationship("Recommendation", back_populates="emotion_log", cascade="all, delete-orphan")


class Recommendation(Base):
    """Stores media recommendations."""
    __tablename__ = "recommendations"
    
    id = Column(Integer, primary_key=True, index=True)
    emotion_log_id = Column(Integer, ForeignKey("emotion_logs.id"), nullable=False)
    media_type = Column(String(20), nullable=False)  # video, music, podcast
    external_id = Column(String(100), nullable=False)
    title = Column(String(500), nullable=False)
    artist = Column(String(200), nullable=True)
    thumbnail = Column(String(500), nullable=True)
    url = Column(String(500), nullable=False)
    duration = Column(String(20), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    emotion_log = relationship("EmotionLog", back_populates="recommendations")
    favorites = relationship("Favorite", back_populates="recommendation", cascade="all, delete-orphan")


class Favorite(Base):
    """Stores user favorites."""
    __tablename__ = "favorites"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String(100), default="default_user", index=True)
    recommendation_id = Column(Integer, ForeignKey("recommendations.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    recommendation = relationship("Recommendation", back_populates="favorites")

