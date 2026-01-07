"""Spotify Web API integration."""
import os
from typing import List, Dict, Any
import spotipy
from spotipy.oauth2 import SpotifyClientCredentials


def get_spotify_client():
    """Get Spotify API client."""
    client_id = os.getenv("SPOTIFY_CLIENT_ID")
    client_secret = os.getenv("SPOTIFY_CLIENT_SECRET")
    
    if not client_id or not client_secret:
        raise ValueError(
            "SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET environment variables are required"
        )
    
    auth_manager = SpotifyClientCredentials(
        client_id=client_id,
        client_secret=client_secret
    )
    return spotipy.Spotify(auth_manager=auth_manager)


async def search_spotify(
    query: str,
    search_type: str = "track",
    limit: int = 5
) -> List[Dict[str, Any]]:
    """
    Search Spotify for tracks, albums, or podcasts.
    
    Args:
        query: Search query string
        search_type: Type of search (track, album, artist, episode, show)
        limit: Maximum number of results
        
    Returns:
        List of media metadata dictionaries
    """
    try:
        spotify = get_spotify_client()
        
        results = spotify.search(q=query, type=search_type, limit=limit)
        
        items = []
        
        if search_type == "track":
            for track in results.get("tracks", {}).get("items", []):
                items.append({
                    "id": track["id"],
                    "title": track["name"],
                    "artist": ", ".join(a["name"] for a in track["artists"]),
                    "thumbnail": track["album"]["images"][0]["url"] if track["album"]["images"] else None,
                    "url": track["external_urls"]["spotify"],
                    "duration": _format_duration(track["duration_ms"]),
                    "album": track["album"]["name"]
                })
                
        elif search_type == "album":
            for album in results.get("albums", {}).get("items", []):
                items.append({
                    "id": album["id"],
                    "title": album["name"],
                    "artist": ", ".join(a["name"] for a in album["artists"]),
                    "thumbnail": album["images"][0]["url"] if album["images"] else None,
                    "url": album["external_urls"]["spotify"],
                    "duration": None,
                    "total_tracks": album["total_tracks"]
                })
                
        elif search_type == "episode":
            for episode in results.get("episodes", {}).get("items", []):
                items.append({
                    "id": episode["id"],
                    "title": episode["name"],
                    "artist": episode.get("show", {}).get("name", "Unknown Show"),
                    "thumbnail": episode["images"][0]["url"] if episode["images"] else None,
                    "url": episode["external_urls"]["spotify"],
                    "duration": _format_duration(episode["duration_ms"]),
                    "description": episode.get("description", "")[:200]
                })
                
        elif search_type == "show":
            for show in results.get("shows", {}).get("items", []):
                items.append({
                    "id": show["id"],
                    "title": show["name"],
                    "artist": show.get("publisher", "Unknown"),
                    "thumbnail": show["images"][0]["url"] if show["images"] else None,
                    "url": show["external_urls"]["spotify"],
                    "duration": None,
                    "description": show.get("description", "")[:200]
                })
        
        return items
        
    except Exception as e:
        print(f"Spotify API error: {e}")
        raise  # Re-raise to let caller handle fallback


def _format_duration(duration_ms: int) -> str:
    """Format duration from milliseconds to human-readable format."""
    if not duration_ms:
        return ""
    
    total_seconds = duration_ms // 1000
    hours = total_seconds // 3600
    minutes = (total_seconds % 3600) // 60
    seconds = total_seconds % 60
    
    if hours:
        return f"{hours}:{minutes:02d}:{seconds:02d}"
    return f"{minutes}:{seconds:02d}"


async def get_recommendations_by_mood(
    mood: str,
    limit: int = 10
) -> List[Dict[str, Any]]:
    """
    Get Spotify recommendations based on mood.
    
    Uses Spotify's audio features to match mood:
    - Happy: high valence, high energy
    - Sad: low valence, low energy
    - Relaxed: medium valence, low energy
    - Excited: high valence, high energy, high tempo
    """
    mood_params = {
        "happy": {"target_valence": 0.8, "target_energy": 0.7},
        "sad": {"target_valence": 0.2, "target_energy": 0.3},
        "relaxed": {"target_valence": 0.5, "target_energy": 0.3},
        "anxious": {"target_valence": 0.3, "target_energy": 0.4},
        "excited": {"target_valence": 0.8, "target_energy": 0.9, "target_tempo": 130},
        "angry": {"target_valence": 0.3, "target_energy": 0.9},
        "peaceful": {"target_valence": 0.6, "target_energy": 0.2, "target_acousticness": 0.7},
        "motivated": {"target_valence": 0.7, "target_energy": 0.8, "target_tempo": 120},
        "melancholic": {"target_valence": 0.3, "target_energy": 0.4, "target_acousticness": 0.5},
        "nostalgic": {"target_valence": 0.5, "target_energy": 0.4},
        "focused": {"target_valence": 0.5, "target_energy": 0.5, "target_instrumentalness": 0.7},
        "stressed": {"target_valence": 0.4, "target_energy": 0.3, "target_acousticness": 0.6},
    }
    
    try:
        spotify = get_spotify_client()
        
        params = mood_params.get(mood.lower(), {"target_valence": 0.5, "target_energy": 0.5})
        
        # Get seed genres based on mood
        seed_genres = ["pop", "acoustic", "ambient"]  # Default genres
        
        results = spotify.recommendations(
            seed_genres=seed_genres[:5],
            limit=limit,
            **params
        )
        
        tracks = []
        for track in results.get("tracks", []):
            tracks.append({
                "id": track["id"],
                "title": track["name"],
                "artist": ", ".join(a["name"] for a in track["artists"]),
                "thumbnail": track["album"]["images"][0]["url"] if track["album"]["images"] else None,
                "url": track["external_urls"]["spotify"],
                "duration": _format_duration(track["duration_ms"])
            })
        
        return tracks
        
    except Exception as e:
        print(f"Spotify recommendations error: {e}")
        return []

