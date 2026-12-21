# Manton and Cleatham Parish Website

Static site for Manton parish, including Cleatham. Plain HTML plus data.json.
Daily job updates weather and banner in data.json (Met Office, key never in repo).
Weekly job rechecks news, planning and transport items in data.json.

## Banners (11)
Seasonal: banner-spring (Mar-May), banner-summer (Jun-Aug), banner-autumn (Sep-Nov), banner-winter (Dec-Feb).
Weather overrides, most notable wins: snow/sleet -> banner-snow; fog or visibility under 1 km -> banner-fog;
heavy rain, or rain chance 70%+ with 2 mm+ to come -> banner-rain; dry frost, min 0C or below -> banner-frost;
gusts 15 m/s+ -> banner-wind; sunny -> banner-sun; overcast -> banner-cloud; otherwise seasonal.
Combinations: wind and rain gives rain unless gusts reach 20 m/s, then wind. Snow and wind gives snow.
Logic lives in pick_banner() in update_weather.py; data.json "banner" field is what the page shows.
