# Manton and Cleatham Parish Website

Static site for Manton parish, including Cleatham. Plain HTML plus data.json.
Hourly job updates weather and banner in data.json (Met Office, key never in repo).
Weekly job rechecks news, planning and transport items in data.json.

## Banners
Event banners take precedence over weather and season on their day, if the file exists:
banner-new-year-day (1 Jan), banner-easter (Good Friday to Easter Monday, spring used until
the file exists), banner-st-george (23 Apr), banner-halloween (31 Oct), banner-bonfire (5 Nov), banner-remembrance (Remembrance Sunday and 11 Nov),
banner-christmas-eve (24 Dec), banner-christmas-day (25 Dec),
banner-boxing-day (26 Dec), banner-new-year-eve (31 Dec).
Pending events fall back to weather/seasonal; dropping the named file in is enough.
Easter Sunday and Remembrance Sunday are computed in update_weather.py.
Seasonal: banner-spring (Mar-May), banner-summer (Jun-Aug), banner-autumn (Sep-Nov), banner-winter (Dec-Feb).
Weather overrides, most notable wins: snow/sleet -> banner-snow; fog or visibility under 1 km -> banner-fog;
heavy rain, or rain chance 70%+ with 2 mm+ to come -> banner-rain; dry frost, min 0C or below -> banner-frost;
gusts 15 m/s+ -> banner-wind; sunny -> banner-sun; overcast -> banner-cloud; otherwise seasonal.
Combinations: wind and rain gives rain unless gusts reach 20 m/s, then wind. Snow and wind gives snow.
Every banner has a night version, banner-<name>-night.webp. Between sunset and sunrise
(Manton sun times in update_weather.py) the night version shows; sunrise to sunset, the day
version. Missing night file falls back to the day banner. Hourly job applies the switch.
Logic lives in pick_banner() in update_weather.py; data.json "banner" field is what the page shows.

## Pages
Separate pages, shared style.css and site.js, all driven by data.json:
index.html (Today, landing), news.html (Current/Archive tabs), planning.html,
getting-about.html, parish-meeting.html, about.html, useful-numbers.html.
The daily banner sits at the top of every page. Daily/weekly jobs only update data.json.

## Rights of way
about.html lists Manton-coded routes from North Lincolnshire Council open data via rowmaps (OGL v3.0, data 30 Apr 2026). rights-of-way.geojson is the parish subset; parish-boundary.geojson is the ONS Dec 2024 parish boundary (OGL). about.html shows an interactive Leaflet map (OSM standard tiles, route popups, legend, scale, fullscreen) via rights-of-way-map.js, with rights-of-way-map.png (1468x2351, OSM base, cased numbered routes, boundary, north arrow, scale) as static fallback. Refresh if datasets change; the Definitive Map remains authoritative.

## Sub-tabs, walks, help and bins
About has sub-tabs Parish facts / Footpaths / Walks. Help (useful-numbers.html) has sub-tabs Numbers / Report a problem / Bin collections. Hash links work, e.g. about.html#footpaths, useful-numbers.html#bins.
Walks are in about.html#walks; walks.html redirects there. walks/*.gpx and walks/*.geojson are generated from council PRoW geometry plus OpenStreetMap road sections.
data.json "bins" holds next Manton village and parts-of-Cleatham collections for Today and Help. Rounds differ by address; weekly job refreshes bins from North Lincolnshire Council lookup, especially Christmas and bank holidays. Never publish addresses or UPRNs.

## News feed
feed.xml is RSS generated from data.json items by make_feed.py. After editing
items in data.json, run `python3 make_feed.py` and sync data.json and feed.xml
together. Weather/banner-only updates do not need a feed rebuild.
