import html
import json
import os
import re
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlparse

import feedparser
from groq import Groq

ROOT = Path(__file__).resolve().parents[1]
CONFIG = json.loads((ROOT / "feeds.json").read_text(encoding="utf-8"))
OUTPUT = ROOT / "generated-news.js"

API_KEY = os.environ["GROQ_API_KEY"]
MODEL = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
client = Groq(api_key=API_KEY)


def clean(value: str) -> str:
    value = html.unescape(value or "")
    value = re.sub(r"<[^>]+>", " ", value)
    value = re.sub(r"\s+", " ", value).strip()
    return value


def safe_source(url: str) -> str:
    try:
        host = urlparse(url).netloc.replace("www.", "")
        return host or "Källa"
    except Exception:
        return "Källa"


def published_text(entry) -> str:
    raw = entry.get("published") or entry.get("updated") or ""
    return clean(raw) or datetime.now(timezone.utc).strftime("%Y-%m-%d")


def call_ai(title: str, description: str, source: str, category: str) -> dict:
    system = (
        "Du är redaktör för en lokal svensk nyhetssajt. "
        "Skriv neutralt, tydligt och sakligt. Hitta aldrig på fakta, namn, "
        "siffror eller citat. Skriv inte som om vår redaktion själv bevittnat händelsen."
    )

    user = f"""
Sammanfatta informationen nedan på svenska.

Returnera endast giltig JSON med exakt dessa fält:
{{
  "title": "rubrik, högst 75 tecken",
  "lead": "en mening, högst 160 tecken",
  "paragraphs": ["kort stycke 1", "kort stycke 2"],
  "category": "{category}"
}}

Källa: {source}
Kategori: {category}
Originalrubrik: {title}
Beskrivning: {description}
"""

    response = client.chat.completions.create(
        model=MODEL,
        temperature=0.2,
        response_format={"type": "json_object"},
        messages=[
            {"role": "system", "content": system},
            {"role": "user", "content": user},
        ],
    )

    data = json.loads(response.choices[0].message.content)
    paragraphs = data.get("paragraphs") or []
    if len(paragraphs) < 2:
        paragraphs = [
            data.get("lead", description[:180]),
            f"Denna sammanfattning bygger på information från {source}.",
        ]

    return {
        "title": clean(data.get("title", title))[:90],
        "lead": clean(data.get("lead", description))[:220],
        "body": [clean(p) for p in paragraphs[:2]],
        "category": category,
    }


def main():
    candidates = []
    seen = set()

    for feed in CONFIG["feeds"]:
        parsed = feedparser.parse(feed["url"])
        for entry in parsed.entries[: CONFIG.get("max_items_per_feed", 4)]:
            link = entry.get("link", "").strip()
            title = clean(entry.get("title", ""))
            description = clean(
                entry.get("summary", "") or entry.get("description", "")
            )

            if not link or not title or link in seen:
                continue

            seen.add(link)
            candidates.append({
                "title": title,
                "description": description[:1500],
                "link": link,
                "category": feed.get("category", "Lokalt"),
                "published": published_text(entry),
                "source": safe_source(link),
            })

    candidates = candidates[: CONFIG.get("max_total_items", 10)]
    articles = []

    for index, item in enumerate(candidates, start=1):
        try:
            summary = call_ai(
                item["title"],
                item["description"],
                item["source"],
                item["category"],
            )
        except Exception as exc:
            print(f"AI failed for {item['title']}: {exc}")
            summary = {
                "title": item["title"][:90],
                "lead": item["description"][:220] or "Läs mer hos originalkällan.",
                "body": [
                    item["description"][:500]
                    or "Ingen sammanfattning var tillgänglig.",
                    f"Denna notis bygger på information från {item['source']}.",
                ],
                "category": item["category"],
            }

        articles.append({
            "id": 10000 + index,
            "category": summary["category"],
            "title": summary["title"],
            "lead": summary["lead"],
            "author": f"AI-sammanfattning • källa: {item['source']}",
            "date": item["published"],
            "image": "assets/icon.svg",
            "body": summary["body"],
            "sourceUrl": item["link"],
            "aiSummary": True,
        })

    OUTPUT.write_text(
        "window.AI_NEWS = "
        + json.dumps(articles, ensure_ascii=False, indent=2)
        + ";\n",
        encoding="utf-8",
    )
    print(f"Wrote {len(articles)} articles to {OUTPUT}")


if __name__ == "__main__":
    main()
