#!/usr/bin/env python3
"""Crawl https://bot.zapps.me/docs and save all pages as markdown."""

import os
import time
from urllib.parse import urljoin, urlparse
from collections import deque

import requests
from bs4 import BeautifulSoup
import html2text

BASE_URL = "https://bot.zapps.me"
START_URL = "https://bot.zapps.me/docs"
OUT_DIR = "docs"

def url_to_path(url):
    path = urlparse(url).path.rstrip("/") or "/docs"
    # Strip the leading /docs prefix so /docs -> "", /docs/create-bot -> "create-bot"
    rel = path[len("/docs"):].lstrip("/")
    return os.path.join(OUT_DIR, rel, "index.md") if rel else os.path.join(OUT_DIR, "index.md")

def extract_content(soup):
    # Try common content containers (Docusaurus / custom)
    for sel in ["article", "main .markdown", ".markdown", "main", ".container"]:
        el = soup.select_one(sel)
        if el:
            return el
    return soup.body

def crawl():
    h = html2text.HTML2Text()
    h.ignore_links = False
    h.body_width = 0

    visited = set()
    queue = deque([START_URL])
    session = requests.Session()
    session.headers["User-Agent"] = "Mozilla/5.0 (docs-crawler)"

    while queue:
        url = queue.popleft()
        if url in visited:
            continue
        visited.add(url)

        print(f"Fetching: {url}")
        try:
            resp = session.get(url, timeout=15)
            resp.raise_for_status()
        except Exception as e:
            print(f"  ERROR: {e}")
            continue

        soup = BeautifulSoup(resp.text, "html.parser")
        content = extract_content(soup)

        # Convert to markdown
        md = h.handle(str(content))

        # Save file
        out_path = url_to_path(url)
        os.makedirs(os.path.dirname(out_path), exist_ok=True)
        with open(out_path, "w", encoding="utf-8") as f:
            title = soup.title.string if soup.title else url
            f.write(f"# {title}\n\n")
            f.write(md)
        print(f"  Saved: {out_path}")

        # Discover new /docs/ links
        for a in soup.find_all("a", href=True):
            href = a["href"]
            full = urljoin(BASE_URL, href)
            parsed = urlparse(full)
            if parsed.netloc == "bot.zapps.me" and parsed.path.startswith("/docs"):
                clean = parsed._replace(fragment="", query="").geturl()
                if clean not in visited:
                    queue.append(clean)

        time.sleep(0.3)  # polite delay

if __name__ == "__main__":
    crawl()
    print("Done.")
