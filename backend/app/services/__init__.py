"""External services package."""
from .youtube import search_youtube
from .spotify import search_spotify

__all__ = ["search_youtube", "search_spotify"]

