"""
Weather API router.
Provides current weather, hourly/daily forecasts, location geocoding, and farm-specific weather endpoints.
"""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.core.deps import get_current_user
from app.models.user import User
from app.crud.farm import get_farm
from app.services.weather_client import (
    get_weather,
    search_locations,
    WeatherUnavailableError,
)

router = APIRouter(prefix="/api/weather", tags=["Weather"])


@router.get("/current")
def get_current_weather(
    lat: float = Query(..., description="Latitude"),
    lon: float = Query(..., description="Longitude"),
    name: str | None = Query(None, description="Display name for location"),
    current_user: User = Depends(get_current_user),
):
    try:
        return get_weather(latitude=lat, longitude=lon, location_name=name)
    except WeatherUnavailableError as exc:
        raise HTTPException(status_code=503, detail=str(exc))


@router.get("/location")
def search_weather_location(
    q: str = Query(..., min_length=2, description="City, district, or village name"),
    current_user: User = Depends(get_current_user),
):
    try:
        results = search_locations(q)
        return {"query": q, "results": results}
    except WeatherUnavailableError as exc:
        raise HTTPException(status_code=503, detail=str(exc))


@router.get("/farm/{farm_id}")
def get_farm_weather_data(
    farm_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    farm = get_farm(db, farm_id, current_user.id)
    if not farm:
        raise HTTPException(status_code=404, detail="Farm not found")

    lat, lon = farm.latitude, farm.longitude

    # Fallback to geocoding farm.location text if lat/lon is missing
    if lat is None or lon is None:
        if farm.location and farm.location.strip():
            locations = search_locations(farm.location.strip())
            if locations:
                lat = locations[0]["latitude"]
                lon = locations[0]["longitude"]

    if lat is None or lon is None:
        raise HTTPException(
            status_code=422,
            detail=f"No coordinates found for farm '{farm.name}'. Please edit the farm and set location or coordinates.",
        )

    try:
        return get_weather(latitude=lat, longitude=lon, location_name=f"{farm.name} ({farm.location})")
    except WeatherUnavailableError as exc:
        raise HTTPException(status_code=503, detail=str(exc))


# Backwards-compatible route alias for /api/farms/{farm_id}/weather
farm_alias_router = APIRouter(prefix="/api/farms", tags=["Weather"])

@farm_alias_router.get("/{farm_id}/weather")
def farm_weather_legacy_alias(
    farm_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_farm_weather_data(farm_id=farm_id, db=db, current_user=current_user)
