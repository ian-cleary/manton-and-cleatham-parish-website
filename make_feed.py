#!/usr/bin/env python3
"""Generate feed.xml (RSS 2.0) from data.json news/planning/transport items.

Run after editing data.json items, before deploying:
    python3 make_feed.py
Then sync data.json and feed.xml to the repo.

Dates: items carry "checkedAt" as e.g. "1 January 2027". That is used as the
publication date. Items are sorted newest first. Archived items are left out.
"""
import json
import pathlib
from datetime import datetime, timezone
from email.utils import format_datetime
from xml.sax.saxutils import escape

ROOT = pathlib.Path(__file__).resolve().parent
SITE = "https://mantonandcleatham.org.uk"
CATEGORY_PAGES = {
    "news": "news.html",
    "planning": "planning.html",
    "transport": "getting-about.html",
}


def parse_date(text):
    return datetime.strptime(text.strip(), "%d %B %Y").replace(
        hour=9, tzinfo=timezone.utc
    )


def main():
    data = json.loads((ROOT / "data.json").read_text(encoding="utf-8"))
    items = [i for i in data.get("items", []) if not i.get("archived")]
    dated = []
    for item in items:
        try:
            when = parse_date(item["checkedAt"])
        except (KeyError, ValueError):
            continue
        dated.append((when, item))
    dated.sort(key=lambda pair: (pair[0], pair[1].get("id", 0)), reverse=True)

    now = datetime.now(timezone.utc)
    lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
        "<channel>",
        "<title>Manton and Cleatham parish news</title>",
        f"<link>{SITE}/news.html</link>",
        "<description>News, deadlines, planning and transport items for "
        "Manton parish, including Cleatham, North Lincolnshire.</description>",
        "<language>en-gb</language>",
        f"<lastBuildDate>{format_datetime(now)}</lastBuildDate>",
        f'<atom:link href="{SITE}/feed.xml" rel="self" '
        'type="application/rss+xml"/>',
    ]
    for when, item in dated:
        page = CATEGORY_PAGES.get(item.get("category"), "news.html")
        link = f"{SITE}/{page}#item-{item.get('id')}"
        body_parts = [item.get("summary", ""), item.get("detail", "")]
        if item.get("sourceName"):
            body_parts.append(f"Source: {item['sourceName']}, checked {item['checkedAt']}.")
        body = "\n\n".join(p for p in body_parts if p)
        lines += [
            "<item>",
            f"<title>{escape(item['title'])}</title>",
            f"<link>{escape(link)}</link>",
            f'<guid isPermaLink="false">manton-cleatham-item-{item.get("id")}</guid>',
            f"<pubDate>{format_datetime(when)}</pubDate>",
            f"<category>{escape(item.get('category', 'news'))}</category>",
            f"<description>{escape(body)}</description>",
            "</item>",
        ]
    lines += ["</channel>", "</rss>", ""]
    (ROOT / "feed.xml").write_text("\n".join(lines), encoding="utf-8")
    print(f"feed.xml: {len(dated)} items")


if __name__ == "__main__":
    main()
