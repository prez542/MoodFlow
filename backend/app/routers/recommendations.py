"""Recommendations API endpoints."""
import uuid
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from ..database import get_db
from ..models import EmotionLog, Recommendation
from ..agent import get_emotion_agent
from ..services.youtube import search_youtube
from ..services.spotify import search_spotify

router = APIRouter(prefix="/recommendations", tags=["recommendations"])


# Mock data for demo mode (when API keys aren't configured)
MOCK_RECOMMENDATIONS = {
    "happy": {
        "video": [
            {"title": "Happy - Pharrell Williams (Official Video)", "artist": "Pharrell Williams", "thumbnail": "https://i.ytimg.com/vi/ZbZSe6N_BXs/hqdefault.jpg", "url": "https://www.youtube.com/watch?v=ZbZSe6N_BXs", "duration": "4:00"},
            {"title": "Best Feel Good Songs Playlist", "artist": "Top Music Mix", "thumbnail": "https://i.ytimg.com/vi/y6Sxv-sUYtM/hqdefault.jpg", "url": "https://www.youtube.com/watch?v=y6Sxv-sUYtM", "duration": "1:23:45"},
            {"title": "Morning Motivation - Start Your Day Right", "artist": "Motivation Madness", "thumbnail": "https://i.ytimg.com/vi/mgmVOuLgFB0/hqdefault.jpg", "url": "https://www.youtube.com/watch?v=mgmVOuLgFB0", "duration": "12:15"},
        ],
        "music": [
            {"title": "Happy", "artist": "Pharrell Williams", "thumbnail": "https://picsum.photos/seed/happym1/300/300", "url": "https://open.spotify.com/track/60nZcImufyMA1MKQY3dcCH", "duration": "3:53"},
            {"title": "Walking on Sunshine", "artist": "Katrina & The Waves", "thumbnail": "https://picsum.photos/seed/happym2/300/300", "url": "https://open.spotify.com/track/05wIrZSwuaVWhcv5FfqeH0", "duration": "3:58"},
            {"title": "Good as Hell", "artist": "Lizzo", "thumbnail": "https://picsum.photos/seed/happym3/300/300", "url": "https://open.spotify.com/track/6KgBpzTuTRPebChN0VTyzV", "duration": "2:39"},
        ],
        "podcast": [
            {"title": "The Happiness Lab", "artist": "Dr. Laurie Santos", "thumbnail": "https://picsum.photos/seed/happyp1/300/300", "url": "https://open.spotify.com/show/3i5TCKhc6GY42pOWkpWveG", "duration": "42:00"},
            {"title": "The Science of Happiness", "artist": "Greater Good Science Center", "thumbnail": "https://picsum.photos/seed/happyp2/300/300", "url": "https://open.spotify.com/show/0RNuJ5SwdUDdcxgV6ggwpP", "duration": "28:30"},
        ],
    },
    "sad": {
        "video": [
            {"title": "Relaxing Piano Music for Stress Relief", "artist": "Soothing Relaxation", "thumbnail": "https://i.ytimg.com/vi/77ZozI0rw7w/hqdefault.jpg", "url": "https://www.youtube.com/watch?v=77ZozI0rw7w", "duration": "3:00:00"},
            {"title": "Rain Sounds for Sleeping", "artist": "Relaxing White Noise", "thumbnail": "https://i.ytimg.com/vi/mPZkdNFkNps/hqdefault.jpg", "url": "https://www.youtube.com/watch?v=mPZkdNFkNps", "duration": "8:00:00"},
            {"title": "Guided Meditation for Emotional Healing", "artist": "Great Meditation", "thumbnail": "https://i.ytimg.com/vi/vqMVg8qYZzI/hqdefault.jpg", "url": "https://www.youtube.com/watch?v=vqMVg8qYZzI", "duration": "20:00"},
        ],
        "music": [
            {"title": "Someone Like You", "artist": "Adele", "thumbnail": "https://picsum.photos/seed/sadm1/300/300", "url": "https://open.spotify.com/track/1zwMYTA5nlNjZxYrvBB2pV", "duration": "4:45"},
            {"title": "Fix You", "artist": "Coldplay", "thumbnail": "https://picsum.photos/seed/sadm2/300/300", "url": "https://open.spotify.com/track/7LVHVU3tWfcxj5aiPFEW4Q", "duration": "4:55"},
            {"title": "Skinny Love", "artist": "Bon Iver", "thumbnail": "https://picsum.photos/seed/sadm3/300/300", "url": "https://open.spotify.com/track/6FGwuzfZL0MvMN6rVP1lEw", "duration": "3:58"},
        ],
        "podcast": [
            {"title": "Feeling Good Podcast", "artist": "Dr. David Burns", "thumbnail": "https://picsum.photos/seed/sadp1/300/300", "url": "https://open.spotify.com/show/0OXVh0YBxLY7AqFbdJxMcG", "duration": "55:00"},
            {"title": "Mental Health Matters", "artist": "Therapy Chat", "thumbnail": "https://picsum.photos/seed/sadp2/300/300", "url": "https://open.spotify.com/show/2MAi0BvDc6GTFvKFPXnkCL", "duration": "35:00"},
        ],
    },
    "relaxed": {
        "video": [
            {"title": "4K Ocean Waves - Relaxing Beach Sounds", "artist": "Nature Relaxation Films", "thumbnail": "https://i.ytimg.com/vi/WHPEKLQID4U/hqdefault.jpg", "url": "https://www.youtube.com/watch?v=WHPEKLQID4U", "duration": "3:00:00"},
            {"title": "Coffee Shop Ambience - Jazz Music", "artist": "Calmed By Nature", "thumbnail": "https://i.ytimg.com/vi/-5KAN9_CzSA/hqdefault.jpg", "url": "https://www.youtube.com/watch?v=-5KAN9_CzSA", "duration": "3:47:09"},
            {"title": "Yoga For Relaxation", "artist": "Yoga With Adriene", "thumbnail": "https://i.ytimg.com/vi/v7AYKMP6rOE/hqdefault.jpg", "url": "https://www.youtube.com/watch?v=v7AYKMP6rOE", "duration": "28:00"},
        ],
        "music": [
            {"title": "Weightless", "artist": "Marconi Union", "thumbnail": "https://picsum.photos/seed/relaxm1/300/300", "url": "https://open.spotify.com/track/6kkwzB6N0X8mkPwUvUzPJl", "duration": "8:09"},
            {"title": "Clair de Lune", "artist": "Debussy", "thumbnail": "https://picsum.photos/seed/relaxm2/300/300", "url": "https://open.spotify.com/track/0QTdmQNJOKy1PnVJupqE2o", "duration": "5:12"},
            {"title": "Sunset Lover", "artist": "Petit Biscuit", "thumbnail": "https://picsum.photos/seed/relaxm3/300/300", "url": "https://open.spotify.com/track/2d3MQzjPeKsXECrj8LSjPU", "duration": "3:31"},
        ],
        "podcast": [
            {"title": "Sleep With Me", "artist": "Drew Ackerman", "thumbnail": "https://picsum.photos/seed/relaxp1/300/300", "url": "https://open.spotify.com/show/7jVXr0MlzHx9kMv5K1PMYQ", "duration": "1:05:00"},
            {"title": "Nothing Much Happens", "artist": "Kathryn Nicolai", "thumbnail": "https://picsum.photos/seed/relaxp2/300/300", "url": "https://open.spotify.com/show/6RbqZkVnz0FJvJCH6bOt2p", "duration": "30:00"},
        ],
    },
    "anxious": {
        "video": [
            {"title": "5-Minute Meditation for Anxiety", "artist": "Goodful", "thumbnail": "https://i.ytimg.com/vi/MIr3RsUWrdo/hqdefault.jpg", "url": "https://www.youtube.com/watch?v=MIr3RsUWrdo", "duration": "5:56"},
            {"title": "Guided Meditation for Anxiety & Stress", "artist": "The Honest Guys", "thumbnail": "https://i.ytimg.com/vi/O-6f5wQXSu8/hqdefault.jpg", "url": "https://www.youtube.com/watch?v=O-6f5wQXSu8", "duration": "15:22"},
            {"title": "Peaceful Forest Sounds - Nature Ambience", "artist": "Johnnielawson", "thumbnail": "https://i.ytimg.com/vi/xNN7iTA57jM/hqdefault.jpg", "url": "https://www.youtube.com/watch?v=xNN7iTA57jM", "duration": "3:00:00"},
        ],
        "music": [
            {"title": "Breathe Me", "artist": "Sia", "thumbnail": "https://picsum.photos/seed/anxm1/300/300", "url": "https://open.spotify.com/track/3Ps4Cy5gmVy5g0Dqxo5GDk", "duration": "4:34"},
            {"title": "Holocene", "artist": "Bon Iver", "thumbnail": "https://picsum.photos/seed/anxm2/300/300", "url": "https://open.spotify.com/track/0uCsQmfFg4x1qvqS1vSjUw", "duration": "5:36"},
            {"title": "River Flows in You", "artist": "Yiruma", "thumbnail": "https://picsum.photos/seed/anxm3/300/300", "url": "https://open.spotify.com/track/3MjruAscpNKQqPFqv9lJRI", "duration": "3:24"},
        ],
        "podcast": [
            {"title": "The Anxiety Coaches Podcast", "artist": "Gina Ryan", "thumbnail": "https://picsum.photos/seed/anxp1/300/300", "url": "https://open.spotify.com/show/3FeB7L0FVy6bvNZFrZzLdD", "duration": "25:00"},
            {"title": "Panic Attack Recovery", "artist": "Barry McDonagh", "thumbnail": "https://picsum.photos/seed/anxp2/300/300", "url": "https://open.spotify.com/show/0f4V6UNwB8ghIjKAGPuBhj", "duration": "18:00"},
        ],
    },
    "excited": {
        "video": [
            {"title": "Epic Music Mix - Powerful Orchestral", "artist": "HDSounDI", "thumbnail": "https://i.ytimg.com/vi/ASj81daun5Q/hqdefault.jpg", "url": "https://www.youtube.com/watch?v=ASj81daun5Q", "duration": "1:00:49"},
            {"title": "Best Workout Music Mix - Gym Motivation", "artist": "Gym Workout Music", "thumbnail": "https://i.ytimg.com/vi/qtyFjWgjlNE/hqdefault.jpg", "url": "https://www.youtube.com/watch?v=qtyFjWgjlNE", "duration": "52:24"},
            {"title": "Can't Stop The Feeling - Justin Timberlake", "artist": "Justin Timberlake", "thumbnail": "https://i.ytimg.com/vi/ru0K8uYEZWw/hqdefault.jpg", "url": "https://www.youtube.com/watch?v=ru0K8uYEZWw", "duration": "4:55"},
        ],
        "music": [
            {"title": "Can't Stop the Feeling", "artist": "Justin Timberlake", "thumbnail": "https://picsum.photos/seed/excm1/300/300", "url": "https://open.spotify.com/track/6JV2JOEocMgcZxYSZsLtIC", "duration": "3:56"},
            {"title": "Uptown Funk", "artist": "Bruno Mars", "thumbnail": "https://picsum.photos/seed/excm2/300/300", "url": "https://open.spotify.com/track/32OlwWuMpZ6b0aN2RZOeMS", "duration": "4:30"},
            {"title": "Dynamite", "artist": "BTS", "thumbnail": "https://picsum.photos/seed/excm3/300/300", "url": "https://open.spotify.com/track/5QDLhrAOJJdNAmCTJ8xMyW", "duration": "3:19"},
        ],
        "podcast": [
            {"title": "The Tim Ferriss Show", "artist": "Tim Ferriss", "thumbnail": "https://picsum.photos/seed/excp1/300/300", "url": "https://open.spotify.com/show/5qSUyCrk9KR69lEiXbjwXM", "duration": "1:30:00"},
            {"title": "How I Built This", "artist": "NPR", "thumbnail": "https://picsum.photos/seed/excp2/300/300", "url": "https://open.spotify.com/show/6E709HRH7XaiZrMfgtNCun", "duration": "50:00"},
        ],
    },
    "angry": {
        "video": [
            {"title": "In The End - Linkin Park (Official Video)", "artist": "Linkin Park", "thumbnail": "https://i.ytimg.com/vi/eVTXPUF4Oz4/hqdefault.jpg", "url": "https://www.youtube.com/watch?v=eVTXPUF4Oz4", "duration": "3:36"},
            {"title": "Intense Workout Music - Rock & Metal Mix", "artist": "NCS Workout", "thumbnail": "https://i.ytimg.com/vi/n8X9_MgEdCg/hqdefault.jpg", "url": "https://www.youtube.com/watch?v=n8X9_MgEdCg", "duration": "1:08:45"},
            {"title": "Meditation for Releasing Anger", "artist": "Michael Sealey", "thumbnail": "https://i.ytimg.com/vi/1ZYbU82GVz4/hqdefault.jpg", "url": "https://www.youtube.com/watch?v=1ZYbU82GVz4", "duration": "35:09"},
        ],
        "music": [
            {"title": "In The End", "artist": "Linkin Park", "thumbnail": "https://picsum.photos/seed/angm1/300/300", "url": "https://open.spotify.com/track/60a0Rd6pjrkxjPbaKzXjfq", "duration": "3:36"},
            {"title": "Killing In The Name", "artist": "Rage Against the Machine", "thumbnail": "https://picsum.photos/seed/angm2/300/300", "url": "https://open.spotify.com/track/59WN2psjkt1tyaxjspN8fp", "duration": "5:14"},
            {"title": "Break Stuff", "artist": "Limp Bizkit", "thumbnail": "https://picsum.photos/seed/angm3/300/300", "url": "https://open.spotify.com/track/3ZOEytgrvLwQaqXreDs2Jx", "duration": "2:46"},
        ],
        "podcast": [
            {"title": "Anger Management Tips", "artist": "Psychology Today", "thumbnail": "https://picsum.photos/seed/angp1/300/300", "url": "https://open.spotify.com/show/4rOoJ6Egrf8K2IrywzwOMk", "duration": "35:00"},
            {"title": "The Mindful Way Through Emotions", "artist": "Tara Brach", "thumbnail": "https://picsum.photos/seed/angp2/300/300", "url": "https://open.spotify.com/show/4PMJsmrYzhLMVi7bXPIOuo", "duration": "45:00"},
        ],
    },
    "focused": {
        "video": [
            {"title": "Study With Me - 2 Hour Pomodoro", "artist": "TheStrive Studies", "thumbnail": "https://i.ytimg.com/vi/arj7oStGLkU/hqdefault.jpg", "url": "https://www.youtube.com/watch?v=arj7oStGLkU", "duration": "2:00:00"},
            {"title": "Lofi Hip Hop Radio - Beats to Study/Relax to", "artist": "Lofi Girl", "thumbnail": "https://i.ytimg.com/vi/jfKfPfyJRdk/hqdefault.jpg", "url": "https://www.youtube.com/watch?v=jfKfPfyJRdk", "duration": "LIVE"},
            {"title": "How to Focus - The Key to Productivity", "artist": "Ali Abdaal", "thumbnail": "https://i.ytimg.com/vi/Hu4Yvq-g7_Y/hqdefault.jpg", "url": "https://www.youtube.com/watch?v=Hu4Yvq-g7_Y", "duration": "12:34"},
        ],
        "music": [
            {"title": "Ambient Study Music", "artist": "Brain Food", "thumbnail": "https://picsum.photos/seed/focm1/300/300", "url": "https://open.spotify.com/track/1dNIEtp7AY3oDAKCGg2XkH", "duration": "45:00"},
            {"title": "Lo-Fi Beats", "artist": "Chillhop Music", "thumbnail": "https://picsum.photos/seed/focm2/300/300", "url": "https://open.spotify.com/track/3qQbCzHBycnDpGskqOWY0E", "duration": "3:12"},
            {"title": "Deep Focus", "artist": "Spotify", "thumbnail": "https://picsum.photos/seed/focm3/300/300", "url": "https://open.spotify.com/track/0trHOzAhNpGCsGBEu7dOJo", "duration": "4:05"},
        ],
        "podcast": [
            {"title": "Deep Work by Cal Newport", "artist": "Productivity Cast", "thumbnail": "https://picsum.photos/seed/focp1/300/300", "url": "https://open.spotify.com/show/7dJ2lFBbLb3HvWRwTkgGdJ", "duration": "40:00"},
            {"title": "The Focus Mode", "artist": "Focus @ Will", "thumbnail": "https://picsum.photos/seed/focp2/300/300", "url": "https://open.spotify.com/show/0tCjPhIUlQyHrJdPILELfO", "duration": "30:00"},
        ],
    },
    "motivated": {
        "video": [
            {"title": "DREAM - Motivational Video (ft. Les Brown)", "artist": "Motiversity", "thumbnail": "https://i.ytimg.com/vi/g-jwWYX7Jlo/hqdefault.jpg", "url": "https://www.youtube.com/watch?v=g-jwWYX7Jlo", "duration": "6:27"},
            {"title": "Eye of the Tiger - Survivor (Official Video)", "artist": "Survivor", "thumbnail": "https://i.ytimg.com/vi/btPJPFnesV4/hqdefault.jpg", "url": "https://www.youtube.com/watch?v=btPJPFnesV4", "duration": "3:50"},
            {"title": "David Goggins - The Most Motivational Talk", "artist": "Mulligan Brothers", "thumbnail": "https://i.ytimg.com/vi/TLKxdTmk-zc/hqdefault.jpg", "url": "https://www.youtube.com/watch?v=TLKxdTmk-zc", "duration": "12:09"},
        ],
        "music": [
            {"title": "Stronger", "artist": "Kanye West", "thumbnail": "https://picsum.photos/seed/motm1/300/300", "url": "https://open.spotify.com/track/4fzsfWzRhPawzqhX8Qt9F3", "duration": "5:11"},
            {"title": "Eye of the Tiger", "artist": "Survivor", "thumbnail": "https://picsum.photos/seed/motm2/300/300", "url": "https://open.spotify.com/track/2HHtWyy5CgaQbC7XSoOb0e", "duration": "4:04"},
            {"title": "Lose Yourself", "artist": "Eminem", "thumbnail": "https://picsum.photos/seed/motm3/300/300", "url": "https://open.spotify.com/track/5Z01UMMf7V1o0MzF86s6WJ", "duration": "5:26"},
        ],
        "podcast": [
            {"title": "The Tony Robbins Podcast", "artist": "Tony Robbins", "thumbnail": "https://picsum.photos/seed/motp1/300/300", "url": "https://open.spotify.com/show/6fUC3ME68wdvm5jOLGC3bS", "duration": "45:00"},
            {"title": "Impact Theory with Tom Bilyeu", "artist": "Tom Bilyeu", "thumbnail": "https://picsum.photos/seed/motp2/300/300", "url": "https://open.spotify.com/show/1nARKz3MEe6X4s1jsofR0F", "duration": "1:00:00"},
        ],
    },
}


def get_mock_recommendations(emotion: str, media_type: str) -> list:
    """Get mock recommendations for demo mode."""
    # Default to relaxed if emotion not found
    emotion_data = MOCK_RECOMMENDATIONS.get(emotion.lower(), MOCK_RECOMMENDATIONS.get("relaxed", {}))
    items = emotion_data.get(media_type, [])
    
    result = []
    for item in items:
        result.append({
            "media_type": media_type,
            "external_id": f"mock_{uuid.uuid4().hex[:8]}",
            "title": item["title"],
            "artist": item.get("artist"),
            "thumbnail": item.get("thumbnail"),
            "url": item["url"],
            "duration": item.get("duration")
        })
    return result


class MediaItem(BaseModel):
    """Media recommendation item."""
    id: int
    media_type: str
    external_id: str
    title: str
    artist: Optional[str] = None
    thumbnail: Optional[str] = None
    url: str
    duration: Optional[str] = None


class RecommendationsResponse(BaseModel):
    """Response model for recommendations."""
    emotion_log_id: int
    emotion: Optional[str] = None
    videos: List[MediaItem] = []
    music: List[MediaItem] = []
    podcasts: List[MediaItem] = []


class QuickRecommendRequest(BaseModel):
    """Request for quick recommendations by mood."""
    mood: str
    media_types: Optional[List[str]] = ["video", "music", "podcast"]


@router.get("/{emotion_log_id}", response_model=RecommendationsResponse)
async def get_recommendations(
    emotion_log_id: int,
    refresh: bool = False,
    db: AsyncSession = Depends(get_db)
):
    """Get or generate recommendations for an emotion log."""
    # Check if emotion log exists
    result = await db.execute(
        select(EmotionLog).where(EmotionLog.id == emotion_log_id)
    )
    emotion_log = result.scalar_one_or_none()
    
    if not emotion_log:
        raise HTTPException(status_code=404, detail="Emotion log not found")
    
    # Check for existing recommendations (skip if refresh requested)
    if not refresh:
        result = await db.execute(
            select(Recommendation).where(Recommendation.emotion_log_id == emotion_log_id)
        )
        existing = result.scalars().all()
        
        if existing:
            videos = []
            music = []
            podcasts = []
            for r in existing:
                item = MediaItem(
                    id=r.id,
                    media_type=r.media_type,
                    external_id=r.external_id,
                    title=r.title,
                    artist=r.artist,
                    thumbnail=r.thumbnail,
                    url=r.url,
                    duration=r.duration
                )
                if r.media_type == "video":
                    videos.append(item)
                elif r.media_type == "music":
                    music.append(item)
                elif r.media_type == "podcast":
                    podcasts.append(item)
            return RecommendationsResponse(
                emotion_log_id=emotion_log_id,
                emotion=emotion_log.detected_emotion,
                videos=videos,
                music=music,
                podcasts=podcasts
            )
    else:
        # Delete existing recommendations if refreshing
        await db.execute(
            Recommendation.__table__.delete().where(
                Recommendation.emotion_log_id == emotion_log_id
            )
        )
        await db.commit()
    
    # Generate new recommendations
    agent = get_emotion_agent()
    params = {
        "keywords": [emotion_log.detected_emotion],
        "genres": [],
        "energy_level": "medium"
    }
    queries = agent.get_search_queries(params)
    
    recommendations = []
    emotion = emotion_log.detected_emotion
    
    # Search YouTube for videos
    try:
        videos = await search_youtube(queries["video"][0], max_results=3)
        for video in videos:
            rec = Recommendation(
                emotion_log_id=emotion_log_id,
                media_type="video",
                external_id=video["id"],
                title=video["title"],
                artist=video.get("channel"),
                thumbnail=video.get("thumbnail"),
                url=video["url"],
                duration=video.get("duration")
            )
            db.add(rec)
            recommendations.append(rec)
    except Exception as e:
        print(f"YouTube API error: {e}")
        # Add mock video recommendations when API fails
        mock_videos = get_mock_recommendations(emotion, "video")
        print(f"Adding {len(mock_videos)} mock videos for emotion: {emotion}")
        for mv in mock_videos:
            rec = Recommendation(emotion_log_id=emotion_log_id, **mv)
            db.add(rec)
            recommendations.append(rec)
    
    # Search Spotify for music
    try:
        tracks = await search_spotify(queries["music"][0], search_type="track", limit=3)
        for track in tracks:
            rec = Recommendation(
                emotion_log_id=emotion_log_id,
                media_type="music",
                external_id=track["id"],
                title=track["title"],
                artist=track.get("artist"),
                thumbnail=track.get("thumbnail"),
                url=track["url"],
                duration=track.get("duration")
            )
            db.add(rec)
            recommendations.append(rec)
    except Exception as e:
        print(f"Spotify API error: {e}")
        # Add mock music recommendations when API fails
        mock_music = get_mock_recommendations(emotion, "music")
        for mm in mock_music:
            rec = Recommendation(emotion_log_id=emotion_log_id, **mm)
            db.add(rec)
            recommendations.append(rec)
    
    # Search Spotify for podcasts
    try:
        podcasts = await search_spotify(queries["podcast"][0], search_type="episode", limit=2)
        for podcast in podcasts:
            rec = Recommendation(
                emotion_log_id=emotion_log_id,
                media_type="podcast",
                external_id=podcast["id"],
                title=podcast["title"],
                artist=podcast.get("artist"),
                thumbnail=podcast.get("thumbnail"),
                url=podcast["url"],
                duration=podcast.get("duration")
            )
            db.add(rec)
            recommendations.append(rec)
    except Exception as e:
        print(f"Spotify podcast API error: {e}")
        # Add mock podcast recommendations when API fails
        mock_podcasts = get_mock_recommendations(emotion, "podcast")
        for mp in mock_podcasts:
            rec = Recommendation(emotion_log_id=emotion_log_id, **mp)
            db.add(rec)
            recommendations.append(rec)
    
    await db.commit()
    
    # Refresh to get IDs
    for rec in recommendations:
        await db.refresh(rec)
    
    # Group recommendations by type
    videos = []
    music = []
    podcasts = []
    for r in recommendations:
        item = MediaItem(
            id=r.id,
            media_type=r.media_type,
            external_id=r.external_id,
            title=r.title,
            artist=r.artist,
            thumbnail=r.thumbnail,
            url=r.url,
            duration=r.duration
        )
        if r.media_type == "video":
            videos.append(item)
        elif r.media_type == "music":
            music.append(item)
        elif r.media_type == "podcast":
            podcasts.append(item)
    
    return RecommendationsResponse(
        emotion_log_id=emotion_log_id,
        emotion=emotion_log.detected_emotion,
        videos=videos,
        music=music,
        podcasts=podcasts
    )


@router.post("/quick", response_model=RecommendationsResponse)
async def quick_recommendations(
    request: QuickRecommendRequest,
    db: AsyncSession = Depends(get_db)
):
    """Get quick recommendations based on mood without full analysis."""
    agent = get_emotion_agent()
    
    # Create a temporary emotion log
    emotion_log = EmotionLog(
        selected_mood=request.mood,
        detected_emotion=request.mood,
        intensity=0.7,
        context="quick"
    )
    db.add(emotion_log)
    await db.commit()
    await db.refresh(emotion_log)
    
    # Generate search queries
    params = {
        "keywords": [request.mood],
        "genres": agent.EMOTION_MAP.get(request.mood, {}).get("genres", ["chill"]),
        "energy_level": agent.EMOTION_MAP.get(request.mood, {}).get("energy", "medium")
    }
    queries = agent.get_search_queries(params)
    
    recommendations = []
    
    if "video" in request.media_types:
        try:
            videos = await search_youtube(queries["video"][0], max_results=3)
            for video in videos:
                rec = Recommendation(
                    emotion_log_id=emotion_log.id,
                    media_type="video",
                    external_id=video["id"],
                    title=video["title"],
                    artist=video.get("channel"),
                    thumbnail=video.get("thumbnail"),
                    url=video["url"],
                    duration=video.get("duration")
                )
                db.add(rec)
                recommendations.append(rec)
        except Exception as e:
            print(f"YouTube error: {e}")
    
    if "music" in request.media_types:
        try:
            tracks = await search_spotify(queries["music"][0], search_type="track", limit=3)
            for track in tracks:
                rec = Recommendation(
                    emotion_log_id=emotion_log.id,
                    media_type="music",
                    external_id=track["id"],
                    title=track["title"],
                    artist=track.get("artist"),
                    thumbnail=track.get("thumbnail"),
                    url=track["url"],
                    duration=track.get("duration")
                )
                db.add(rec)
                recommendations.append(rec)
        except Exception as e:
            print(f"Spotify error: {e}")
    
    if "podcast" in request.media_types:
        try:
            podcasts = await search_spotify(queries["podcast"][0], search_type="episode", limit=2)
            for podcast in podcasts:
                rec = Recommendation(
                    emotion_log_id=emotion_log.id,
                    media_type="podcast",
                    external_id=podcast["id"],
                    title=podcast["title"],
                    artist=podcast.get("artist"),
                    thumbnail=podcast.get("thumbnail"),
                    url=podcast["url"],
                    duration=podcast.get("duration")
                )
                db.add(rec)
                recommendations.append(rec)
        except Exception as e:
            print(f"Podcast error: {e}")
    
    await db.commit()
    
    for rec in recommendations:
        await db.refresh(rec)
    
    # Group recommendations by type
    videos_list = []
    music_list = []
    podcasts_list = []
    for r in recommendations:
        item = MediaItem(
            id=r.id,
            media_type=r.media_type,
            external_id=r.external_id,
            title=r.title,
            artist=r.artist,
            thumbnail=r.thumbnail,
            url=r.url,
            duration=r.duration
        )
        if r.media_type == "video":
            videos_list.append(item)
        elif r.media_type == "music":
            music_list.append(item)
        elif r.media_type == "podcast":
            podcasts_list.append(item)
    
    return RecommendationsResponse(
        emotion_log_id=emotion_log.id,
        emotion=request.mood,
        videos=videos_list,
        music=music_list,
        podcasts=podcasts_list
    )

