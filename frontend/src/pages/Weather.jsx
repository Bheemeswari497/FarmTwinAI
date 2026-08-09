import { useState, useEffect } from 'react';
import {
  LuCloudSun, LuSearch, LuLocate, LuWind, LuDroplets, LuSun, LuCloud,
  LuCloudRain, LuCloudDrizzle, LuCloudLightning, LuEye, LuGauge, LuThermometer,
  LuCompass, LuSunrise, LuSunset, LuShieldAlert, LuSprout, LuRefreshCw,
  LuTriangleAlert, LuCircleCheck, LuInfo
} from 'react-icons/lu';
import AppLayout from '../components/AppLayout';
import GlassCard from '../components/GlassCard';
import { getCurrentWeather, searchLocations, getFarmWeather } from '../api/weatherService';
import { listFarms } from '../api/farmService';
import { useToast } from '../context/ToastContext';

export default function Weather() {
  const { toast } = useToast();

  // Search & Selector states
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);

  // Farms list & selected farm
  const [farms, setFarms] = useState([]);
  const [selectedFarmId, setSelectedFarmId] = useState('');

  // Weather data & loading states
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Load farms on mount
  useEffect(() => {
    listFarms()
      .then((data) => {
        setFarms(data);
        // Automatically fetch weather for first farm if available
        if (data && data.length > 0) {
          setSelectedFarmId(data[0].id.toString());
          fetchFarmWeather(data[0].id);
        } else {
          // Default initial location if no farms (Visakhapatnam)
          fetchWeatherByCoords(17.6868, 83.2185, 'Visakhapatnam, Andhra Pradesh');
        }
      })
      .catch(() => {
        // Fallback default city if farms request fails
        fetchWeatherByCoords(17.6868, 83.2185, 'Visakhapatnam, Andhra Pradesh');
      });
  }, []);

  // Fetch weather by latitude & longitude
  const fetchWeatherByCoords = (lat, lon, name = '') => {
    setLoading(true);
    setError('');
    getCurrentWeather(lat, lon, name)
      .then((res) => {
        setWeatherData(res);
      })
      .catch((err) => {
        const msg = err.response?.data?.detail || 'Unable to fetch weather data. Please try again.';
        setError(msg);
      })
      .finally(() => setLoading(false));
  };

  // Fetch weather for selected farm
  const fetchFarmWeather = (farmId) => {
    setLoading(true);
    setError('');
    getFarmWeather(farmId)
      .then((res) => {
        setWeatherData(res);
      })
      .catch((err) => {
        const msg = err.response?.data?.detail || 'Could not fetch weather for selected farm.';
        setError(msg);
      })
      .finally(() => setLoading(false));
  };

  // Handle Search Input submit
  const handleSearchSubmit = (e) => {
    e?.preventDefault();
    if (!searchQuery.trim() || searchQuery.trim().length < 2) return;

    setSearching(true);
    setSearchResults([]);
    searchLocations(searchQuery.trim())
      .then((res) => {
        const list = res.results || [];
        setSearchResults(list);
        if (list.length === 0) {
          toast('No locations found matching search query.', 'info');
        } else if (list.length === 1) {
          selectLocation(list[0]);
        }
      })
      .catch(() => {
        toast('Failed to search location. Please try again.', 'error');
      })
      .finally(() => setSearching(false));
  };

  // Select location from search results
  const selectLocation = (loc) => {
    setSelectedFarmId('');
    setSearchResults([]);
    setSearchQuery(loc.display_name || loc.name);
    fetchWeatherByCoords(loc.latitude, loc.longitude, loc.display_name || loc.name);
  };

  // Handle Browser Geolocation
  const handleGeolocation = () => {
    if (!navigator.geolocation) {
      toast('Geolocation is not supported by your browser.', 'error');
      return;
    }

    setLoading(true);
    setError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setSelectedFarmId('');
        fetchWeatherByCoords(latitude, longitude, 'Current Location');
        toast('Updated weather for your current location.', 'success');
      },
      (err) => {
        setLoading(false);
        let msg = 'Geolocation permission denied.';
        if (err.code === err.PERMISSION_DENIED) {
          msg = 'Location permission denied. Please search your city or select a farm.';
        }
        toast(msg, 'info');
      }
    );
  };

  // Handle Farm selection change
  const handleFarmSelectChange = (e) => {
    const val = e.target.value;
    setSelectedFarmId(val);
    if (val) {
      fetchFarmWeather(val);
    }
  };

  // Weather Condition Icon Renderer
  const getWeatherIcon = (category, className = 'w-6 h-6') => {
    switch (category) {
      case 'Sunny':
      case 'Clear':
        return <LuSun className={`${className} text-amber-500`} />;
      case 'Partly Cloudy':
        return <LuCloudSun className={`${className} text-amber-400`} />;
      case 'Cloudy':
      case 'Overcast':
        return <LuCloud className={`${className} text-slate-400`} />;
      case 'Rain':
        return <LuCloudRain className={`${className} text-blue-400`} />;
      case 'Drizzle':
        return <LuCloudDrizzle className={`${className} text-sky-400`} />;
      case 'Thunderstorm':
        return <LuCloudLightning className={`${className} text-purple-400`} />;
      default:
        return <LuCloudSun className={`${className} text-sensor-500`} />;
    }
  };

  const formatTime = (isoString) => {
    if (!isoString) return '--:--';
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return '--:--';
    }
  };

  return (
    <AppLayout
      title="Weather Intelligence"
      subtitle="Hyper-local agricultural weather forecasts and crop recommendations."
    >
      {/* Top Search & Controls Bar */}
      <GlassCard className="mb-6">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          {/* Location Search Input */}
          <form onSubmit={handleSearchSubmit} className="relative flex-1 flex gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Enter city / village / district (e.g. Kakinada, Rajahmundry)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 text-sm focus:outline-none focus:ring-2 focus:ring-sensor-500/50"
              />
              <LuSearch className="absolute left-3.5 top-3 text-loam-700/50 dark:text-parchment-200/40" size={16} />
            </div>
            <button
              type="submit"
              disabled={searching}
              className="btn-primary !px-4 shrink-0"
            >
              {searching ? <LuRefreshCw className="animate-spin" size={16} /> : 'Search'}
            </button>
          </form>

          {/* Browser Geolocation Button & Farm Dropdown */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleGeolocation}
              className="btn-secondary flex items-center gap-2 !py-2.5 text-xs shrink-0"
              title="Use current GPS location"
            >
              <LuLocate size={16} className="text-sensor-500" />
              <span>Current Location</span>
            </button>

            {/* Select Farm Dropdown */}
            {farms.length > 0 && (
              <div className="relative shrink-0">
                <select
                  value={selectedFarmId}
                  onChange={handleFarmSelectChange}
                  className="pl-9 pr-8 py-2.5 rounded-xl border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-sensor-500/50 appearance-none cursor-pointer"
                >
                  <option value="">Select Farm ▼</option>
                  {farms.map((f) => (
                    <option key={f.id} value={f.id}>
                      🌱 {f.name} ({f.location})
                    </option>
                  ))}
                </select>
                <LuSprout className="absolute left-3 top-3 text-chloro-500" size={14} />
              </div>
            )}
          </div>
        </div>

        {/* Search Results Dropdown List */}
        {searchResults.length > 0 && (
          <div className="mt-3 pt-3 border-t border-black/5 dark:border-white/10 space-y-1">
            <p className="text-xs font-medium text-loam-700/60 dark:text-parchment-200/50 mb-1">
              Search Results:
            </p>
            {searchResults.map((loc, idx) => (
              <button
                key={idx}
                onClick={() => selectLocation(loc)}
                className="w-full text-left px-3 py-2 text-xs rounded-lg hover:bg-black/5 dark:hover:bg-white/5 flex items-center justify-between transition-colors"
              >
                <span className="font-medium">{loc.display_name || loc.name}</span>
                <span className="text-[10px] text-loam-700/50 dark:text-parchment-200/40 font-mono">
                  {loc.latitude?.toFixed(2)}°, {loc.longitude?.toFixed(2)}°
                </span>
              </button>
            ))}
          </div>
        )}
      </GlassCard>

      {/* Loading State */}
      {loading && (
        <GlassCard className="py-12 text-center">
          <LuRefreshCw className="animate-spin text-sensor-500 mx-auto mb-3" size={28} />
          <p className="text-sm font-medium">Loading weather data...</p>
        </GlassCard>
      )}

      {/* Error State */}
      {!loading && error && (
        <GlassCard className="py-8 text-center border border-alert-500/20 bg-alert-500/5">
          <LuShieldAlert className="text-alert-500 mx-auto mb-2" size={32} />
          <p className="text-sm font-medium text-alert-500">{error}</p>
          <button
            onClick={() => handleGeolocation()}
            className="btn-secondary !py-1.5 !px-3 text-xs mt-3 mx-auto"
          >
            Retry Location
          </button>
        </GlassCard>
      )}

      {/* Weather Content View */}
      {!loading && !error && weatherData && (
        <div className="space-y-6">
          {/* Current Weather Card */}
          <GlassCard className="twin-scan-surface relative overflow-hidden">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-xs font-mono text-sensor-500 uppercase tracking-wider">
                    Current Conditions
                  </p>
                  <span className="h-1.5 w-1.5 rounded-full bg-sensor-500 animate-ping" />
                </div>
                <h2 className="text-2xl font-bold font-display">
                  {weatherData.current.location_name}
                </h2>
                <p className="text-xs text-loam-700/60 dark:text-parchment-200/50 mt-0.5">
                  Observed at {weatherData.current.observed_at ? new Date(weatherData.current.observed_at).toLocaleTimeString() : 'Live'}
                </p>
              </div>

              <div className="flex items-center gap-4">
                {getWeatherIcon(weatherData.current.condition_category, 'w-14 h-14')}
                <div>
                  <p className="text-5xl font-extrabold tracking-tight font-display">
                    {Math.round(weatherData.current.temperature_c)}°C
                  </p>
                  <p className="text-sm font-medium text-loam-700/80 dark:text-parchment-200/80">
                    {weatherData.current.condition}
                  </p>
                </div>
              </div>
            </div>

            {/* 13 Weather Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 mt-6 pt-6 border-t border-black/5 dark:border-white/10">
              <div className="bg-black/5 dark:bg-white/5 rounded-xl p-3">
                <div className="flex items-center gap-1.5 text-xs text-loam-700/60 dark:text-parchment-200/50 mb-1">
                  <LuThermometer className="text-amber-500" size={14} />
                  <span>Feels Like</span>
                </div>
                <p className="text-sm font-semibold">{Math.round(weatherData.current.feels_like_c)}°C</p>
              </div>

              <div className="bg-black/5 dark:bg-white/5 rounded-xl p-3">
                <div className="flex items-center gap-1.5 text-xs text-loam-700/60 dark:text-parchment-200/50 mb-1">
                  <LuDroplets className="text-sky-500" size={14} />
                  <span>Humidity</span>
                </div>
                <p className="text-sm font-semibold">{weatherData.current.humidity_pct}%</p>
              </div>

              <div className="bg-black/5 dark:bg-white/5 rounded-xl p-3">
                <div className="flex items-center gap-1.5 text-xs text-loam-700/60 dark:text-parchment-200/50 mb-1">
                  <LuWind className="text-teal-500" size={14} />
                  <span>Wind Speed</span>
                </div>
                <p className="text-sm font-semibold">{weatherData.current.wind_speed_kmh} km/h</p>
              </div>

              <div className="bg-black/5 dark:bg-white/5 rounded-xl p-3">
                <div className="flex items-center gap-1.5 text-xs text-loam-700/60 dark:text-parchment-200/50 mb-1">
                  <LuCompass className="text-indigo-500" size={14} />
                  <span>Wind Dir</span>
                </div>
                <p className="text-sm font-semibold">{weatherData.current.wind_direction} ({weatherData.current.wind_direction_deg}°)</p>
              </div>

              <div className="bg-black/5 dark:bg-white/5 rounded-xl p-3">
                <div className="flex items-center gap-1.5 text-xs text-loam-700/60 dark:text-parchment-200/50 mb-1">
                  <LuGauge className="text-purple-500" size={14} />
                  <span>Pressure</span>
                </div>
                <p className="text-sm font-semibold">{weatherData.current.pressure_hpa} hPa</p>
              </div>

              <div className="bg-black/5 dark:bg-white/5 rounded-xl p-3">
                <div className="flex items-center gap-1.5 text-xs text-loam-700/60 dark:text-parchment-200/50 mb-1">
                  <LuEye className="text-blue-500" size={14} />
                  <span>Visibility</span>
                </div>
                <p className="text-sm font-semibold">{weatherData.current.visibility_km} km</p>
              </div>

              <div className="bg-black/5 dark:bg-white/5 rounded-xl p-3">
                <div className="flex items-center gap-1.5 text-xs text-loam-700/60 dark:text-parchment-200/50 mb-1">
                  <LuSun className="text-orange-500" size={14} />
                  <span>UV Index</span>
                </div>
                <p className="text-sm font-semibold">{weatherData.current.uv_index}</p>
              </div>

              <div className="bg-black/5 dark:bg-white/5 rounded-xl p-3">
                <div className="flex items-center gap-1.5 text-xs text-loam-700/60 dark:text-parchment-200/50 mb-1">
                  <LuCloudRain className="text-cyan-500" size={14} />
                  <span>Precipitation</span>
                </div>
                <p className="text-sm font-semibold">{weatherData.current.precipitation_mm} mm</p>
              </div>

              <div className="bg-black/5 dark:bg-white/5 rounded-xl p-3">
                <div className="flex items-center gap-1.5 text-xs text-loam-700/60 dark:text-parchment-200/50 mb-1">
                  <LuCloud className="text-slate-500" size={14} />
                  <span>Cloud Cover</span>
                </div>
                <p className="text-sm font-semibold">{weatherData.current.cloud_cover_pct}%</p>
              </div>

              <div className="bg-black/5 dark:bg-white/5 rounded-xl p-3">
                <div className="flex items-center gap-1.5 text-xs text-loam-700/60 dark:text-parchment-200/50 mb-1">
                  <LuSunrise className="text-amber-500" size={14} />
                  <span>Sunrise</span>
                </div>
                <p className="text-sm font-semibold">{formatTime(weatherData.current.sunrise)}</p>
              </div>

              <div className="bg-black/5 dark:bg-white/5 rounded-xl p-3">
                <div className="flex items-center gap-1.5 text-xs text-loam-700/60 dark:text-parchment-200/50 mb-1">
                  <LuSunset className="text-orange-500" size={14} />
                  <span>Sunset</span>
                </div>
                <p className="text-sm font-semibold">{formatTime(weatherData.current.sunset)}</p>
              </div>
            </div>
          </GlassCard>

          {/* Hourly Forecast (24 Hours) */}
          <GlassCard>
            <h3 className="section-title mb-4 flex items-center gap-2">
              <LuCloudSun className="text-sensor-500" size={18} />
              <span>Today's Hourly Forecast (24 Hours)</span>
            </h3>

            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin">
              {weatherData.hourly_forecast.map((h, i) => (
                <div
                  key={i}
                  className="shrink-0 w-24 text-center rounded-xl bg-black/5 dark:bg-white/5 p-3 hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
                >
                  <p className="text-xs font-mono text-loam-700/60 dark:text-parchment-200/50">
                    {new Date(h.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                  <div className="my-2 flex justify-center">
                    {getWeatherIcon(h.condition, 'w-6 h-6')}
                  </div>
                  <p className="text-sm font-bold font-mono">{Math.round(h.temp_c)}°C</p>
                  <p className="text-[10px] text-loam-700/50 dark:text-parchment-200/40 truncate mt-0.5">
                    {h.condition}
                  </p>
                  <p className="text-[10px] text-sensor-500 font-medium flex items-center justify-center gap-0.5 mt-1">
                    <LuDroplets size={10} /> {h.rain_prob}%
                  </p>
                </div>
              ))}
            </div>
          </GlassCard>

          {/* 7-Day Forecast & Farm Agricultural Insights Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 7-Day Daily Forecast */}
            <GlassCard>
              <h3 className="section-title mb-4 flex items-center gap-2">
                <LuSun className="text-amber-500" size={18} />
                <span>7-Day Daily Forecast</span>
              </h3>

              <div className="space-y-2.5">
                {weatherData.daily_forecast.map((day, i) => (
                  <div
                    key={day.date}
                    className="flex items-center justify-between p-3 rounded-xl bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
                  >
                    <div className="flex items-center gap-3 w-36">
                      {getWeatherIcon(day.condition_category, 'w-6 h-6')}
                      <div>
                        <p className="text-xs font-medium">
                          {i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : new Date(day.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                        </p>
                        <p className="text-[11px] text-loam-700/50 dark:text-parchment-200/40">
                          {day.condition}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-xs font-medium text-sensor-500">
                      <LuDroplets size={12} />
                      <span>{day.rain_prob}% ({day.precip_mm}mm)</span>
                    </div>

                    <div className="text-right font-mono text-xs">
                      <span className="font-bold">{Math.round(day.temp_max)}°</span>
                      <span className="text-loam-700/40 dark:text-parchment-200/30 ml-1.5">{Math.round(day.temp_min)}°</span>
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>

            {/* Farm Weather Insights (Agricultural Recommendations) */}
            <GlassCard>
              <h3 className="section-title mb-4 flex items-center gap-2">
                <LuSprout className="text-chloro-500" size={18} />
                <span>Farm Weather Insights & Recommendations</span>
              </h3>

              <div className="space-y-3">
                {weatherData.insights.map((item, idx) => {
                  let alertStyle = 'bg-black/5 dark:bg-white/5 border-black/10 dark:border-white/10';
                  let Icon = LuInfo;
                  let iconColor = 'text-sensor-500';

                  if (item.severity === 'high' || item.severity === 'warning') {
                    alertStyle = 'bg-alert-500/10 border-alert-500/20 text-alert-500';
                    Icon = LuTriangleAlert;
                    iconColor = 'text-alert-500';
                  } else if (item.severity === 'action') {
                    alertStyle = 'bg-clay-500/10 border-clay-500/20 text-clay-600 dark:text-clay-400';
                    Icon = LuShieldAlert;
                    iconColor = 'text-clay-500';
                  } else if (item.severity === 'success' || item.severity === 'normal') {
                    alertStyle = 'bg-chloro-500/10 border-chloro-500/20 text-chloro-600 dark:text-chloro-400';
                    Icon = LuCircleCheck;
                    iconColor = 'text-chloro-500';
                  }

                  return (
                    <div
                      key={idx}
                      className={`p-3.5 rounded-xl border flex items-start gap-3 transition-all ${alertStyle}`}
                    >
                      <Icon className={`${iconColor} shrink-0 mt-0.5`} size={18} />
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider mb-0.5">
                          {item.title}
                        </p>
                        <p className="text-xs leading-relaxed opacity-90">
                          {item.message}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </GlassCard>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
