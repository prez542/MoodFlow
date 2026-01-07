"""YouTube Data API integration."""
import os
from typing import List, Dict, Any
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError


def get_youtube_client():
    """Get YouTube API client."""
    api_key = os.getenv("YOUTUBE_API_KEY")
    if not api_key:
        raise ValueError("YOUTUBE_API_KEY environment variable is required")
    return build("youtube", "v3", developerKey=api_key)


async def search_youtube(
    query: str,
    max_results: int = 5,
    video_type: str = "video"
) -> List[Dict[str, Any]]:
    """
    Search YouTube for videos.
    
    Args:
        query: Search query string
        max_results: Maximum number of results to return
        video_type: Type of content (video, playlist, channel)
        
    Returns:
        List of video metadata dictionaries
    """
    try:
        youtube = get_youtube_client()
        
        # Perform search
        search_response = youtube.search().list(
            q=query,
            part="id,snippet",
            maxResults=max_results,
            type=video_type,
            videoEmbeddable="true",
            safeSearch="moderate"
        ).execute()
        
        videos = []
        video_ids = []
        
        for item in search_response.get("items", []):
            video_id = item["id"].get("videoId")
            if video_id:
                video_ids.append(video_id)
                videos.append({
                    "id": video_id,
                    "title": item["snippet"]["title"],
                    "channel": item["snippet"]["channelTitle"],
                    "thumbnail": item["snippet"]["thumbnails"]["high"]["url"],
                    "url": f"https://www.youtube.com/watch?v={video_id}",
                    "published_at": item["snippet"]["publishedAt"]
                })
        
        # Get video durations
        if video_ids:
            video_response = youtube.videos().list(
                part="contentDetails",
                id=",".join(video_ids)
            ).execute()
            
            duration_map = {}
            for item in video_response.get("items", []):
                duration_map[item["id"]] = _parse_duration(
                    item["contentDetails"]["duration"]
                )
            
            for video in videos:
                video["duration"] = duration_map.get(video["id"], "")
        
        return videos
        
    except HttpError as e:
        print(f"YouTube API error: {e}")
        raise  # Re-raise to let caller handle fallback
    except ValueError as e:
        print(f"YouTube configuration error: {e}")
        raise  # Re-raise to let caller handle fallback


def _parse_duration(iso_duration: str) -> str:
    """Parse ISO 8601 duration to human-readable format."""
    import re
    
    # Pattern for ISO 8601 duration
    pattern = r'PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?'
    match = re.match(pattern, iso_duration)
    
    if not match:
        return iso_duration
    
    hours = int(match.group(1) or 0)
    minutes = int(match.group(2) or 0)
    seconds = int(match.group(3) or 0)
    
    if hours:
        return f"{hours}:{minutes:02d}:{seconds:02d}"
    return f"{minutes}:{seconds:02d}"

