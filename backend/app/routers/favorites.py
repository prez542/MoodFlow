"""Favorites API endpoints."""
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, delete

from ..database import get_db
from ..models import Favorite, Recommendation

router = APIRouter(prefix="/favorites", tags=["favorites"])


class FavoriteItem(BaseModel):
    """Favorite item response model."""
    id: int
    recommendation_id: int
    media_type: str
    title: str
    artist: Optional[str] = None
    thumbnail: Optional[str] = None
    url: str
    created_at: str


class AddFavoriteRequest(BaseModel):
    """Request to add a favorite."""
    recommendation_id: int


class FavoriteResponse(BaseModel):
    """Response for add favorite."""
    id: int
    message: str


@router.get("", response_model=List[FavoriteItem])
async def get_favorites(
    user_id: str = "default_user",
    db: AsyncSession = Depends(get_db)
):
    """Get all favorites for a user."""
    result = await db.execute(
        select(Favorite, Recommendation)
        .join(Recommendation)
        .where(Favorite.user_id == user_id)
        .order_by(Favorite.created_at.desc())
    )
    rows = result.all()
    
    return [
        FavoriteItem(
            id=fav.id,
            recommendation_id=fav.recommendation_id,
            media_type=rec.media_type,
            title=rec.title,
            artist=rec.artist,
            thumbnail=rec.thumbnail,
            url=rec.url,
            created_at=fav.created_at.isoformat()
        )
        for fav, rec in rows
    ]


@router.post("", response_model=FavoriteResponse)
async def add_favorite(
    request: AddFavoriteRequest,
    user_id: str = "default_user",
    db: AsyncSession = Depends(get_db)
):
    """Add a recommendation to favorites."""
    # Check if recommendation exists
    result = await db.execute(
        select(Recommendation).where(Recommendation.id == request.recommendation_id)
    )
    recommendation = result.scalar_one_or_none()
    
    if not recommendation:
        raise HTTPException(status_code=404, detail="Recommendation not found")
    
    # Check if already favorited
    result = await db.execute(
        select(Favorite).where(
            Favorite.user_id == user_id,
            Favorite.recommendation_id == request.recommendation_id
        )
    )
    existing = result.scalar_one_or_none()
    
    if existing:
        raise HTTPException(status_code=400, detail="Already in favorites")
    
    # Add to favorites
    favorite = Favorite(
        user_id=user_id,
        recommendation_id=request.recommendation_id
    )
    db.add(favorite)
    await db.commit()
    await db.refresh(favorite)
    
    return FavoriteResponse(id=favorite.id, message="Added to favorites")


@router.delete("/{favorite_id}")
async def remove_favorite(
    favorite_id: int,
    user_id: str = "default_user",
    db: AsyncSession = Depends(get_db)
):
    """Remove a favorite."""
    result = await db.execute(
        select(Favorite).where(
            Favorite.id == favorite_id,
            Favorite.user_id == user_id
        )
    )
    favorite = result.scalar_one_or_none()
    
    if not favorite:
        raise HTTPException(status_code=404, detail="Favorite not found")
    
    await db.delete(favorite)
    await db.commit()
    
    return {"message": "Removed from favorites"}

