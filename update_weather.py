#!/usr/bin/env python3
"""Update data.json weather + banner + archive flags from Met Office DataHub.
No secret here: the helper uses the registered connection. Run by the daily job.
Banner variants: add a file banner-<name>.webp and a rule in pick_banner()."""
import json, math, subprocess, sys
from datetime import datetime, date, timedelta, timezone
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parent
HELPER = Path.home() / "workspace/custom-connectors/custom.metoffice-datahub/bin/metoffice_forecast.py"
LONDON = ZoneInfo("Europe/London")
LAT, LON = 53.513, -0.593
CODES = {-1:"Trace rain",0:"Clear",1:"Sunny",2:"Partly cloudy",3:"Partly cloudy",5:"Mist",6:"Fog",7:"Cloudy",8:"Overcast",9:"Light rain showers",10:"Light rain showers",11:"Drizzle",12:"Light rain",13:"Heavy rain showers",14:"Heavy rain showers",15:"Heavy rain",16:"Sleet showers",17:"Sleet showers",18:"Sleet",19:"Hail showers",20:"Hail showers",21:"Hail",22:"Light snow showers",23:"Light snow showers",24:"Light snow",25:"Heavy snow showers",26:"Heavy snow showers",27:"Heavy snow",28:"Thunder showers",29:"Thunder showers",30:"Thunder"}
SNOW_CODES = {16,17,18,22,23,24,25,26,27}
DIRS = ["north","north-east","east","south-east","south","south-west","west","north-west"]

def season_banner(month):
    if month in (3,4,5): return "banner-spring.webp", "spring"
    if month in (6,7,8): return "banner-summer.webp", "summer"
    if month in (9,10,11): return "banner-autumn.webp", "autumn"
    return "banner-winter.webp", "winter"

HEAVY_RAIN_CODES = {13, 14, 15}
FOG_CODES = {5, 6}
SUN_CODES = {0, 1}
CLOUD_CODES = {7, 8}

def easter_sunday(year):
    # Anonymous Gregorian computus.
    a, b, c = year % 19, year // 100, year % 100
    d, e = b // 4, b % 4
    f = (b + 8) // 25
    g = (b - f + 1) // 3
    h = (19*a + b - d - g + 15) % 30
    i, k = c // 4, c % 4
    l = (32 + 2*e + 2*i - h - k) % 7
    m = (a + 11*h + 22*l) // 451
    month = (h + l - 7*m + 114) // 31
    day = ((h + l - 7*m + 114) % 31) + 1
    return date(year, month, day)

def remembrance_sunday(year):
    d = date(year, 11, 1)
    first_sunday = d + timedelta(days=(6 - d.weekday()) % 7)
    return first_sunday + timedelta(days=7)

def event_banner(d):
    """Event banner filename for a date, or None. Easter uses spring for now
    (dedicated banner pending); pending events return their future filename
    and pick_banner falls back if the file does not exist yet."""
    md = (d.month, d.day)
    if md == (1, 1): return "banner-new-year-day.webp"
    easter = easter_sunday(d.year)
    if easter - timedelta(days=2) <= d <= easter + timedelta(days=1):
        return "banner-easter.webp"
    if md == (4, 23): return "banner-st-george.webp"
    if md == (10, 31): return "banner-halloween.webp"
    if md == (11, 5): return "banner-bonfire.webp"
    if d == remembrance_sunday(d.year) or md == (11, 11):
        return "banner-remembrance.webp"
    if md == (12, 24): return "banner-christmas-eve.webp"
    if md == (12, 25): return "banner-christmas-day.webp"
    if md == (12, 26): return "banner-boxing-day.webp"
    if md == (12, 31): return "banner-new-year-eve.webp"
    return None

def is_night(now):
    """Night before sunrise or at/after sunset (Manton sun times)."""
    sunrise, sunset = sun_times(now.date())
    return now < sunrise or now >= sunset

def night_variant(banner):
    if banner == "banner-winter-sun.webp":
        return "banner-winter-night.webp"
    night = banner.replace(".webp", "-night.webp")
    return night if (ROOT / night).exists() else banner

def _pick_banner_day(now, codes, rain_mm=0, rain_chance=0, min_temp=99, gust_ms=0, visibility_m=None, night=None):
    """Event banner first (if its file exists), then season base with weather
    overrides, most notable wins:
    snow > fog > rain > frost > wind > sun > cloud > seasonal.
    Wind+rain: rain, unless gusts are extreme (>=20 m/s), then wind.
    Snow+wind: snow. Easter weekend falls back to spring until a dedicated
    banner-easter.webp exists."""
    banner, season = season_banner(now.month)
    event = event_banner(now.date() if isinstance(now, datetime) else now)
    if event:
        if (ROOT / event).exists():
            return event, season
        if event == "banner-easter.webp":
            return "banner-spring.webp", season
    if any(c in SNOW_CODES for c in codes):
        return "banner-snow.webp", season
    if any(c in FOG_CODES for c in codes) or (visibility_m is not None and visibility_m < 1000):
        return "banner-fog.webp", season
    raining = any(c in HEAVY_RAIN_CODES for c in codes) or (rain_chance >= 70 and rain_mm >= 2)
    if raining and gust_ms >= 20:
        return "banner-wind.webp", season
    if raining:
        return "banner-rain.webp", season
    if min_temp <= 0 and rain_mm < 1:
        return "banner-frost.webp", season
    if gust_ms >= 15:
        return "banner-wind.webp", season
    if any(c in SUN_CODES for c in codes):
        if season == "winter":
            return "banner-winter-sun.webp", season
        return "banner-sun.webp", season
    if any(c in CLOUD_CODES for c in codes):
        return "banner-cloud.webp", season
    return banner, season

def pick_banner(now, codes, rain_mm=0, rain_chance=0, min_temp=99, gust_ms=0, visibility_m=None, night=None):
    """Day banner from event/weather/season, swapped to its -night variant
    after sunset and before sunrise; falls back to day if no night file."""
    banner, season = _pick_banner_day(now, codes, rain_mm, rain_chance, min_temp, gust_ms, visibility_m)
    if night is None:
        night = is_night(now) if isinstance(now, datetime) else False
    return (night_variant(banner) if night else banner), season

def sun_times(d):
    # NOAA solar approximation, Manton.
    n = d.timetuple().tm_yday
    lng_hour = LON / 15
    out = []
    for rising in (True, False):
        t = n + ((6 - lng_hour) / 24 if rising else (18 - lng_hour) / 24)
        m = (0.9856 * t) - 3.289
        l = m + 1.916 * math.sin(math.radians(m)) + 0.020 * math.sin(math.radians(2*m)) + 282.634
        l %= 360
        ra = math.degrees(math.atan(0.91764 * math.tan(math.radians(l)))) % 360
        ra += (math.floor(l/90)*90 - math.floor(ra/90)*90)
        ra /= 15
        sin_dec = 0.39782 * math.sin(math.radians(l))
        cos_dec = math.cos(math.asin(sin_dec))
        cos_h = (math.cos(math.radians(90.833)) - sin_dec*math.sin(math.radians(LAT))) / (cos_dec*math.cos(math.radians(LAT)))
        h = (360 - math.degrees(math.acos(cos_h))) if rising else math.degrees(math.acos(cos_h))
        h /= 15
        local_mean = h + ra - 0.06571*t - 6.622
        utc = (local_mean - lng_hour) % 24
        dt = datetime(d.year, d.month, d.day, tzinfo=timezone.utc) + timedelta(hours=utc)
        out.append(dt.astimezone(LONDON))
    return out

def main():
    raw = subprocess.run([sys.executable, str(HELPER), "--full"], capture_output=True, text=True, timeout=120)
    if raw.returncode != 0:
        print("Met Office fetch failed:", raw.stderr[-500:]); return 1
    payloads = json.loads(raw.stdout)
    series = {}
    model_run = None
    for p in payloads:
        if p.get("status") != 200:
            print("Met Office status", p.get("status")); return 1
        props = p["payload"]["features"][0]["properties"]
        model_run = props.get("modelRunDate", model_run)
        ts = props["timeSeries"]
        # First daily entry can be a night-only entry for yesterday (no day
        # fields), so check the whole series, not just ts[0].
        kind = "daily" if any("dayMaxScreenTemperature" in e or "nightMinScreenTemperature" in e for e in ts) else "hourly"
        series[kind] = ts
    now = datetime.now(LONDON)
    today = now.date()
    daily = [e for e in series["daily"] if e["time"][:10] >= today.isoformat()][:5]
    hourly = series["hourly"]
    current = min(hourly, key=lambda e: abs(datetime.fromisoformat(e["time"].replace("Z","+00:00")) - now))
    rain_today = round(sum(e.get("totalPrecipAmount") or 0 for e in hourly
        if e["time"][:10] == today.isoformat() and datetime.fromisoformat(e["time"].replace("Z","+00:00")) >= now - timedelta(hours=1)), 1)
    days = []
    for i, e in enumerate(daily):
        d = date.fromisoformat(e["time"][:10])
        code = e.get("daySignificantWeatherCode")
        days.append({
            "date": e["time"][:10],
            "label": d.strftime("%A %-d %B"),
            "maxTemp": round(e["dayMaxScreenTemperature"]),
            "minTemp": round(e["nightMinScreenTemperature"]),
            "summary": CODES.get(code, "Cloudy"),
            "symbol": str(code),
            "rainChance": e.get("dayProbabilityOfRain"),
            "rainMm": rain_today if i == 0 else (0 if (e.get("dayProbabilityOfRain") or 0) < 30 else None),
            "maxWindMph": round(max(e.get("midday10MWindSpeed") or 0, e.get("midnight10MWindSpeed") or 0) * 2.237),
        })
    codes_today = [current.get("significantWeatherCode")] + [daily[0].get("daySignificantWeatherCode"), daily[0].get("nightSignificantWeatherCode")]
    banner, season = pick_banner(now, [c for c in codes_today if c is not None],
        rain_mm=rain_today, rain_chance=daily[0].get("dayProbabilityOfRain") or 0,
        min_temp=daily[0]["nightMinScreenTemperature"],
        gust_ms=max(daily[0].get("midday10MWindGust") or 0, daily[0].get("midnight10MWindGust") or 0, current.get("windGustSpeed10m") or 0),
        visibility_m=current.get("visibility"))
    sunrise, sunset = sun_times(today)
    daylight = sunset - sunrise
    notes = []
    if any(c in SNOW_CODES for c in codes_today if c is not None):
        notes.append("Snow or sleet is forecast. Take care on untreated lanes.")
    elif rain_today >= 2:
        notes.append(f"About {rain_today} mm of rain still to come today. Ground will be soft underfoot.")
    elif rain_today > 0:
        notes.append("A little rain is still to come today.")
    if days and days[0]["minTemp"] <= 0:
        notes.append("Frost expected tonight. Watch for ice on the lanes in the morning.")
    if not notes:
        notes.append("No severe weather expected today.")
    data = json.loads((ROOT / "data.json").read_text())
    data["banner"] = banner
    data["season"] = season
    data["weather"] = {
        "source": "Met Office",
        "asOf": now.astimezone(timezone.utc).isoformat().replace("+00:00", "Z"),
        "sourceUpdatedAt": model_run,
        "currentTemp": round(current["screenTemperature"]),
        "currentSummary": CODES.get(current.get("significantWeatherCode"), "Cloudy"),
        "currentWindMph": round((current.get("windSpeed10m") or 0) * 2.237),
        "currentWindDirection": DIRS[round((current.get("windDirectionFrom10m") or 0) / 45) % 8],
        "sunrise": sunrise.strftime("%H:%M"), "sunset": sunset.strftime("%H:%M"),
        "daylight": f"{daylight.seconds//3600} hours {daylight.seconds%3600//60} minutes of daylight",
        "farmingNotes": notes, "days": days,
    }
    # Archive rule: deadline passed, or checked over a month ago with no deadline.
    for item in data.get("items", []):
        if item.get("category") != "news":
            continue
        deadline = item.get("deadline")
        if deadline:
            item["archived"] = date.fromisoformat(deadline) < today
        else:
            try:
                checked = datetime.strptime(item["checkedAt"], "%d %B %Y").date()
                item["archived"] = (today - checked).days > 30
            except Exception:
                item["archived"] = False
    (ROOT / "data.json").write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n")
    print(f"weather updated {now:%Y-%m-%d %H:%M} banner={banner} season={season}")
    return 0

if __name__ == "__main__":
    sys.exit(main())
