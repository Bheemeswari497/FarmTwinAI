"""
Production Weather Service using Open-Meteo REST API & Geocoding API.
No API key required — works out of the box with zero secret key leakage.
"""
import httpx
from datetime import datetime

OPEN_METEO_FORECAST_URL = "https://api.open-meteo.com/v1/forecast"
OPEN_METEO_GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search"


class WeatherUnavailableError(Exception):
    pass


WMO_WEATHER_CODES = {
    0: ("Sunny / Clear", "Sunny"),
    1: ("Mainly Clear", "Clear"),
    2: ("Partly Cloudy", "Partly Cloudy"),
    3: ("Overcast", "Overcast"),
    45: ("Fog", "Fog"),
    48: ("Depositing Rime Fog", "Fog"),
    51: ("Light Drizzle", "Drizzle"),
    53: ("Moderate Drizzle", "Drizzle"),
    55: ("Dense Drizzle", "Drizzle"),
    61: ("Slight Rain", "Rain"),
    63: ("Moderate Rain", "Rain"),
    65: ("Heavy Rain", "Rain"),
    71: ("Slight Snow", "Snow"),
    73: ("Moderate Snow", "Snow"),
    75: ("Heavy Snow", "Snow"),
    80: ("Rain Showers", "Rain"),
    81: ("Moderate Rain Showers", "Rain"),
    82: ("Violent Rain Showers", "Rain"),
    95: ("Thunderstorm", "Thunderstorm"),
    96: ("Thunderstorm with Hail", "Thunderstorm"),
    99: ("Heavy Thunderstorm", "Thunderstorm"),
}


def get_wind_direction_label(deg: float | None) -> str:
    if deg is None:
        return "N/A"
    directions = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"]
    idx = int((deg + 22.5) // 45) % 8
    return directions[idx]


def search_locations(query: str) -> list:
    """
    Geocodes city / district / location name using Open-Meteo Geocoding API.
    Returns list of matching locations with lat/lon and metadata.
    """
    if not query or len(query.strip()) < 2:
        return []
    params = {
        "name": query.strip(),
        "count": 5,
        "language": "en",
        "format": "json"
    }
    try:
        resp = httpx.get(OPEN_METEO_GEOCODING_URL, params=params, timeout=8.0)
        resp.raise_for_status()
        data = resp.json()
        results = data.get("results", [])
        return [
            {
                "name": r.get("name"),
                "display_name": f"{r.get('name')}, {r.get('admin1', '')} {r.get('country', '')}".strip(" ,"),
                "latitude": r.get("latitude"),
                "longitude": r.get("longitude"),
                "country": r.get("country"),
                "admin1": r.get("admin1"),
            }
            for r in results
        ]
    except Exception as exc:
        raise WeatherUnavailableError(f"Location search failed: {str(exc)}") from exc


def get_weather(latitude: float, longitude: float, location_name: str | None = None) -> dict:
    """
    Fetches current weather, 24-hour hourly forecast, 7-day daily forecast,
    and generates rule-based agricultural insights.
    """
    params = {
        "latitude": latitude,
        "longitude": longitude,
        "current": (
            "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,"
            "rain,weather_code,surface_pressure,cloud_cover,wind_speed_10m,wind_direction_10m"
        ),
        "hourly": (
            "temperature_2m,relative_humidity_2m,precipitation_probability,precipitation,"
            "weather_code,surface_pressure,cloud_cover,wind_speed_10m,visibility,uv_index"
        ),
        "daily": (
            "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,"
            "uv_index_max,precipitation_sum,precipitation_probability_max,wind_speed_10m_max"
        ),
        "timezone": "auto",
    }

    try:
        resp = httpx.get(OPEN_METEO_FORECAST_URL, params=params, timeout=10.0)
        resp.raise_for_status()
        data = resp.json()
    except (httpx.HTTPError, ValueError) as exc:
        raise WeatherUnavailableError(f"Unable to fetch weather data: {str(exc)}") from exc

    current_data = data.get("current", {})
    hourly_data = data.get("hourly", {})
    daily_data = data.get("daily", {})

    code = current_data.get("weather_code", 0)
    cond_name, cond_category = WMO_WEATHER_CODES.get(code, ("Clear", "Clear"))

    # Process Current Weather (All 13 requested fields)
    current = {
        "temperature_c": current_data.get("temperature_2m"),
        "condition": cond_name,
        "condition_category": cond_category,
        "feels_like_c": current_data.get("apparent_temperature"),
        "humidity_pct": current_data.get("relative_humidity_2m"),
        "wind_speed_kmh": current_data.get("wind_speed_10m"),
        "wind_direction_deg": current_data.get("wind_direction_10m"),
        "wind_direction": get_wind_direction_label(current_data.get("wind_direction_10m")),
        "pressure_hpa": current_data.get("surface_pressure"),
        "visibility_km": round((hourly_data.get("visibility", [10000])[0] or 10000) / 1000, 1),
        "uv_index": (daily_data.get("uv_index_max", [0])[0] if daily_data.get("uv_index_max") else 0) or 0,
        "precipitation_mm": current_data.get("precipitation", 0),
        "cloud_cover_pct": current_data.get("cloud_cover", 0),
        "sunrise": daily_data.get("sunrise", [""])[0],
        "sunset": daily_data.get("sunset", [""])[0],
        "observed_at": current_data.get("time"),
        "location_name": location_name or f"Lat: {latitude:.2f}, Lon: {longitude:.2f}",
        "latitude": latitude,
        "longitude": longitude,
    }

    # Process Hourly Forecast (next 24 hours)
    hourly_times = hourly_data.get("time", [])[:24]
    hourly_temps = hourly_data.get("temperature_2m", [])[:24]
    hourly_codes = hourly_data.get("weather_code", [])[:24]
    hourly_rain_probs = hourly_data.get("precipitation_probability", [])[:24]
    hourly_humidity = hourly_data.get("relative_humidity_2m", [])[:24]
    hourly_winds = hourly_data.get("wind_speed_10m", [])[:24]

    hourly_forecast = []
    for i, t in enumerate(hourly_times):
        h_code = hourly_codes[i] if i < len(hourly_codes) else 0
        h_cond, _ = WMO_WEATHER_CODES.get(h_code, ("Clear", "Clear"))
        hourly_forecast.append({
            "time": t,
            "temp_c": hourly_temps[i] if i < len(hourly_temps) else None,
            "condition": h_cond,
            "rain_prob": hourly_rain_probs[i] if i < len(hourly_rain_probs) else 0,
            "humidity_pct": hourly_humidity[i] if i < len(hourly_humidity) else 0,
            "wind_speed_kmh": hourly_winds[i] if i < len(hourly_winds) else 0,
        })

    # Process Daily Forecast (7 days)
    daily_dates = daily_data.get("time", [])[:7]
    daily_codes = daily_data.get("weather_code", [])[:7]
    daily_max_temps = daily_data.get("temperature_2m_max", [])[:7]
    daily_min_temps = daily_data.get("temperature_2m_min", [])[:7]
    daily_rain_probs = daily_data.get("precipitation_probability_max", [])[:7]
    daily_precip = daily_data.get("precipitation_sum", [])[:7]

    daily_forecast = []
    for i, date in enumerate(daily_dates):
        d_code = daily_codes[i] if i < len(daily_codes) else 0
        d_cond, d_cat = WMO_WEATHER_CODES.get(d_code, ("Clear", "Clear"))
        daily_forecast.append({
            "date": date,
            "condition": d_cond,
            "condition_category": d_cat,
            "temp_max": daily_max_temps[i] if i < len(daily_max_temps) else None,
            "temp_min": daily_min_temps[i] if i < len(daily_min_temps) else None,
            "rain_prob": daily_rain_probs[i] if i < len(daily_rain_probs) else 0,
            "precip_mm": daily_precip[i] if i < len(daily_precip) else 0,
        })

    # Generate Agricultural Insights
    insights = _generate_agricultural_insights(current, daily_forecast)

    return {
        "current": current,
        "hourly_forecast": hourly_forecast,
        "daily_forecast": daily_forecast,
        "insights": insights,
    }


def _generate_agricultural_insights(current: dict, daily_forecast: list) -> list:
    insights = []

    temp = current.get("temperature_c") or 25
    humidity = current.get("humidity_pct") or 50
    wind_speed = current.get("wind_speed_kmh") or 10
    uv = current.get("uv_index") or 4
    precip = current.get("precipitation_mm") or 0

    next_24h_rain_prob = max([d.get("rain_prob", 0) for d in daily_forecast[:2]], default=0)

    # 1. Temperature Recommendation
    if temp >= 35:
        insights.append({
            "category": "temperature",
            "severity": "high",
            "title": "High Temperature Warning",
            "message": f"High temperature ({temp}°C) detected. Maintain crop soil moisture and consider shade protection."
        })
    elif temp <= 12:
        insights.append({
            "category": "temperature",
            "severity": "medium",
            "title": "Low Temperature Alert",
            "message": f"Low temperature ({temp}°C) detected. Monitor frost-sensitive crops."
        })
    else:
        insights.append({
            "category": "temperature",
            "severity": "normal",
            "title": "Optimal Crop Growth Temp",
            "message": f"Temperature ({temp}°C) is within ideal range for active crop growth."
        })

    # 2. Irrigation Recommendation
    if next_24h_rain_prob >= 40 or precip > 2:
        insights.append({
            "category": "irrigation",
            "severity": "action",
            "title": "Postpone Irrigation",
            "message": f"Rain expected ({next_24h_rain_prob}% probability). Consider postponing scheduled irrigation."
        })
    else:
        insights.append({
            "category": "irrigation",
            "severity": "normal",
            "title": "Regular Irrigation Recommended",
            "message": "Low rain probability over next 24 hours. Proceed with normal irrigation cycle."
        })

    # 3. Fungal / Disease Risk
    if humidity >= 75:
        insights.append({
            "category": "disease",
            "severity": "warning",
            "title": "Fungal Disease Risk",
            "message": f"High humidity ({humidity}%) increases fungal disease risk. Inspect lower leaf canopy for spots."
        })
    else:
        insights.append({
            "category": "disease",
            "severity": "normal",
            "title": "Low Disease Humidity Risk",
            "message": f"Relative humidity ({humidity}%) is clear of critical disease thresholds."
        })

    # 4. Spraying Recommendation
    if wind_speed >= 25:
        insights.append({
            "category": "spraying",
            "severity": "warning",
            "title": "Avoid Spraying",
            "message": f"Strong winds ({wind_speed} km/h) detected. Avoid spraying pesticides/fertilizers during high wind."
        })
    else:
        insights.append({
            "category": "spraying",
            "severity": "success",
            "title": "Favorable Spraying Window",
            "message": f"Wind speed is mild ({wind_speed} km/h). Suitable conditions for spraying crops."
        })

    # 5. UV Alert
    if uv >= 7:
        insights.append({
            "category": "uv",
            "severity": "medium",
            "title": "High UV Index",
            "message": f"High UV index ({uv}). Take appropriate crop protection and field worker sun safety measures."
        })

    return insights
