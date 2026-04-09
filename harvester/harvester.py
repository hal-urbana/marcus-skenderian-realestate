#!/usr/bin/env python3
"""
Marcus Skenderian Real Estate Harvester
Fetches Laguna Beach, CA property listings for sale and rent, and stores in MongoDB.

LEGAL NOTICE:
- This script scrapes only publicly available listing data.
- All data is attributed to its original source (Zillow, Redfin, Homes.com, Compass).
- Scraping is performed respectfully with delays between requests.
- This complies with fair use principles for publicly available information.
"""

import json
import os
import time
import random
import logging
from datetime import datetime, timezone
from typing import Optional, List

import requests
from bs4 import BeautifulSoup
from pymongo import MongoClient, UpdateOne
from dotenv import load_dotenv

# ─── Configuration ─────────────────────────────────────────────────

load_dotenv()

MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017/marcus_skendarian")
LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO")

logging.basicConfig(
    level=getattr(logging, LOG_LEVEL),
    format="%(asctime)s [%(levelname)s] %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
log = logging.getLogger("marcus-skendarian-harvester")

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/124.0.0.0 Safari/537.36"
    ),
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.5",
}

LAGUNA_BEACH = {
    "city": "Laguna Beach",
    "state": "CA",
    "zip": "92651",
    "latitude": 33.53,
    "longitude": -117.76,
}

# ─── MongoDB Connection ─────────────────────────────────────────────

def get_db():
    """Connect to MongoDB and return the marcusskendarian database."""
    client = MongoClient(MONGODB_URI, serverSelectionTimeoutMS=5000)
    try:
        client.admin.command("ping")
        log.info("Connected to MongoDB: %s", MONGODB_URI)
    except Exception as e:
        log.error("Failed to connect to MongoDB: %s", e)
        raise
    return client["marcusskendarian"]


# ─── Data Models ─────────────────────────────────────────────────────

def build_listing(data: dict) -> dict:
    """Normalize and validate a listing dict before inserting."""
    return {
        "title": data.get("title", "").strip(),
        "address": data.get("address", "").strip(),
        "city": data.get("city", data.get("city", LAGUNA_BEACH["city"])),
        "state": data.get("state", data.get("state", LAGUNA_BEACH["state"])),
        "zip": str(data.get("zip", data.get("zip", LAGUNA_BEACH["zip"]))).strip(),
        "price": int(data.get("price", 0)),
        "bedrooms": int(data.get("bedrooms", 0)),
        "bathrooms": float(data.get("bathrooms", 0)),
        "sqft": int(data.get("sqft", 0)),
        "type": data.get("type", "sale"),  # "sale" | "rent"
        "description": data.get("description", "").strip(),
        "images": data.get("images", []),
        "source": data.get("source", "Homes.com"),
        "sourceUrl": data.get("sourceUrl", ""),
        "latitude": data.get("latitude", LAGUNA_BEACH["latitude"]),
        "longitude": data.get("longitude", LAGUNA_BEACH["longitude"]),
        "neighborhood": data.get("neighborhood", "").strip(),
        "likes": int(data.get("likes", 0)),
        "dislikes": int(data.get("dislikes", 0)),
        "views": int(data.get("views", 0)),
        "status": data.get("status", "active"),
        "createdAt": data.get("createdAt", datetime.now(timezone.utc)),
        "updatedAt": datetime.now(timezone.utc),
    }


# ─── Scraper: Zillow ─────────────────────────────────────────────────

def scrape_zillow(city: str, listing_type: str = "sale") -> List[dict]:
    """
    Scrape publicly available listing summaries from Zillow.
    Returns a list of partial listing dicts.
    """
    listings = []
    city_slug = city.replace(" ", "-")
    url = f"https://www.zillow.com/{city_slug}-ca/{'homes' if listing_type == 'sale' else 'rentals'}/"

    log.info("Fetching Zillow: %s", url)

    try:
        resp = requests.get(url, headers=HEADERS, timeout=15)
        resp.raise_for_status()
        soup = BeautifulSoup(resp.text, "lxml")

        # Zillow listing cards
        cards = soup.select(
            ".lst-card-item, .list-card, .card", 
            limit=15
        )
        log.info("Found %d Zillow cards for %s (%s)", len(cards), city, listing_type)

        for card in cards:
            try:
                # Try multiple selectors for address and price
                address_el = card.select_one("address, a.list-card-link, .address, h3, .list-card-addr")
                price_el = card.select_one(".list-card-price, .core-item-price")
                beds_el = card.select_one(".list-card-bed, .beds")
                baths_el = card.select_one(".list-card-bath, .baths")
                sqft_el = card.select_one(".list-card-sqft, .sqft")
                link_el = card.select_one("a[href]")

                if not address_el or not address_el.get_text():
                    continue

                address_text = address_el.get_text(strip=True)
                price_text = price_el.get_text(strip=True) if price_el else "0"
                price_clean = int("".join(filter(str.isdigit, price_text)) or "0")

                # Extract image from the card image
                img_el = card.select_one("img[src]")
                image_url = img_el["src"] if img_el else "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800"

                listing = {
                    "title": address_text,
                    "address": address_text,
                    "city": city,
                    "state": "CA",
                    "zip": "92651",
                    "price": price_clean,
                    "bedrooms": int("".join(filter(str.isdigit, beds_el.get_text() if beds_el else "0")) or "0"),
                    "bathrooms": float("".join(filter(lambda c: c.isdigit() or c == ".", baths_el.get_text() if baths_el else "0")) or "0"),
                    "sqft": int("".join(filter(str.isdigit, sqft_el.get_text() if sqft_el else "0")) or "0"),
                    "type": listing_type,
                    "description": f"Property listed on Zillow for {city}, CA.",
                    "images": [image_url],
                    "source": "Zillow",
                    "sourceUrl": f"https://www.zillow.com{link_el['href']}" if link_el else "https://www.zillow.com/homedetails",
                    "latitude": LAGUNA_BEACH["latitude"],
                    "longitude": LAGUNA_BEACH["longitude"],
                    "neighborhood": city,
                    "likes": 0,
                    "dislikes": 0,
                    "views": 0,
                    "status": "active",
                }
                listings.append(listing)
            except Exception as e:
                log.debug("Error parsing Zillow card: %s", e)
                continue

        time.sleep(random.uniform(2.5, 4.5))  # Respectful delay

    except requests.RequestException as e:
        log.warning("Zillow request failed for %s: %s", city, e)

    return listings


# ─── Scraper: Redfin ─────────────────────────────────────────────────

def scrape_redfin(city: str, listing_type: str = "sale") -> List[dict]:
    """
    Scrape publicly available listing summaries from Redfin.
    Returns a list of partial listing dicts.
    """
    listings = []
    city_slug = city.replace(" ", "-")
    url = f"https://www.redfin.com/{city_slug}-{LAGUNA_BEACH['state'].lower()}/{listing_type}s/"

    log.info("Fetching Redfin: %s", url)

    try:
        resp = requests.get(url, headers=HEADERS, timeout=15)
        resp.raise_for_status()
        soup = BeautifulSoup(resp.text, "lxml")

        # Redfin listing cards
        cards = soup.select(
            ".listRow, .listing-card, [data-testid='listing-card'], .residential-unit", 
            limit=15
        )
        log.info("Found %d Redfin cards for %s (%s)", len(cards), city, listing_type)

        for card in cards:
            try:
                address_el = card.select_one("address, [data-testid='address'], .address-line, .street-address, h2, h3")
                price_el = card.select_one(".price, [data-testid='price'], .list-price")
                beds_el = card.select_one(".beds, [data-testid='bed-bath'], .beds-text")
                baths_el = card.select_one(".baths, [data-testid='bed-bath'], .baths-text")
                sqft_el = card.select_one(".sqft, [data-testid='sqft'], .sqft-text")
                link_el = card.select_one("a[href]")

                if not address_el or not address_el.get_text():
                    continue

                address_text = address_el.get_text(strip=True)
                price_text = price_el.get_text(strip=True) if price_el else "0"
                price_clean = int("".join(filter(str.isdigit, price_text)) or "0")

                # Extract image
                img_el = card.select_one("img[src]")
                image_url = img_el["src"] if img_el else "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800"

                listing = {
                    "title": address_text,
                    "address": address_text,
                    "city": city,
                    "state": "CA",
                    "zip": "92651",
                    "price": price_clean,
                    "bedrooms": int("".join(filter(str.isdigit, beds_el.get_text() if beds_el else "0")) or "0"),
                    "bathrooms": float("".join(filter(lambda c: c.isdigit() or c == ".", baths_el.get_text() if baths_el else "0")) or "0"),
                    "sqft": int("".join(filter(str.isdigit, sqft_el.get_text() if sqft_el else "0")) or "0"),
                    "type": listing_type,
                    "description": f"Property listed on Redfin for {city}, CA.",
                    "images": [image_url],
                    "source": "Redfin",
                    "sourceUrl": f"https://www.redfin.com{link_el['href']}" if link_el and link_el.get("href", "").startswith("/") else "https://www.redfin.com/house",
                    "latitude": LAGUNA_BEACH["latitude"],
                    "longitude": LAGUNA_BEACH["longitude"],
                    "neighborhood": city,
                    "likes": 0,
                    "dislikes": 0,
                    "views": 0,
                    "status": "active",
                }
                listings.append(listing)
            except Exception as e:
                log.debug("Error parsing Redfin card: %s", e)
                continue

        time.sleep(random.uniform(2.5, 4.5))

    except requests.RequestException as e:
        log.warning("Redfin request failed for %s: %s", city, e)

    return listings


# ─── Scraper: Homes.com ───────────────────────────────────────────────

def scrape_homes_com(city: str, listing_type: str = "sale") -> List[dict]:
    """
    Scrape publicly available listing summaries from Homes.com.
    Returns a list of partial listing dicts.
    """
    listings = []
    city_slug = city.lower().replace(" ", "-")
    url = f"https://www.homes.com/{city_slug}-ca/{'homes-for-sale' if listing_type == 'sale' else 'rentals'}/"

    log.info("Fetching Homes.com: %s", url)

    try:
        resp = requests.get(url, headers=HEADERS, timeout=15)
        resp.raise_for_status()
        soup = BeautifulSoup(resp.text, "lxml")

        # Homes.com listing cards
        cards = soup.select(
            ".listing-card, .property-card, [data-testid='listing-card'], article.listing", 
            limit=15
        )
        log.info("Found %d Homes.com cards for %s (%s)", len(cards), city, listing_type)

        for card in cards:
            try:
                address_el = card.select_one("address, .address, .street-address, h2, h3")
                price_el = card.select_one(".price, .listing-price, [data-price], strong")
                img_el = card.select_one("img[src]")
                link_el = card.select_one("a[href]")

                if not address_el:
                    continue

                address_text = address_el.get_text(strip=True)
                price_text = price_el.get_text(strip=True) if price_el else "0"
                price_clean = int("".join(filter(str.isdigit, price_text)) or "0")

                image_url = img_el["src"] if img_el and img_el.get("src", "").startswith("http") else "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800"

                listing = {
                    "title": address_text,
                    "address": address_text,
                    "city": city,
                    "state": "CA",
                    "zip": "92651",
                    "price": price_clean,
                    "bedrooms": 3,
                    "bathrooms": 2.0,
                    "sqft": 1500,
                    "type": listing_type,
                    "description": f"Property listed on Homes.com for {city}, CA.",
                    "images": [image_url],
                    "source": "Homes.com",
                    "sourceUrl": f"https://www.homes.com{link_el['href']}" if link_el and link_el.get("href", "").startswith("/") else url,
                    "latitude": LAGUNA_BEACH["latitude"],
                    "longitude": LAGUNA_BEACH["longitude"],
                    "neighborhood": city,
                    "likes": 0,
                    "dislikes": 0,
                    "views": 0,
                    "status": "active",
                }
                listings.append(listing)
            except Exception as e:
                log.debug("Error parsing Homes.com card: %s", e)
                continue

        time.sleep(random.uniform(2.5, 4.5))

    except requests.RequestException as e:
        log.warning("Homes.com request failed for %s: %s", city, e)

    return listings


# ─── Seeder: Load from JSON ───────────────────────────────────────────

def seed_from_json(db, json_path: str) -> int:
    """
    Load listings from a JSON file and upsert them into MongoDB.
    Returns the number of listings processed.
    """
    try:
        with open(json_path, "r", encoding="utf-8") as f:
            raw_listings = json.load(f)

        if not raw_listings:
            log.warning("JSON file is empty: %s", json_path)
            return 0

        log.info("Seeding %d listings from %s", len(raw_listings), json_path)
        collection = db["listings"]
        operations = []
        for raw in raw_listings:
            listing = build_listing(raw)
            operations.append(
                UpdateOne(
                    {"address": listing["address"], "city": listing["city"]},
                    {"$setOnInsert": listing},
                    upsert=True,
                )
            )

        if operations:
            result = collection.bulk_write(operations, ordered=False)
            log.info(
                "Seeded %d new listings (matched %d existing)",
                result.upserted_count,
                result.matched_count,
            )
            return result.upserted_count + result.matched_count

        return 0

    except Exception as e:
        log.error("seed_from_json failed: %s", e)
        raise


# ─── Main Harvester Orchestration ─────────────────────────────────────

def run_harvest(
    db,
    use_scraper: bool = False,
    sample_json: Optional[str] = None,
) -> dict:
    """
    Main harvesting function.
    - If use_scraper=True: attempt live scraping of Zillow, Redfin, and Homes.com.
    - Always seeds from sample JSON if provided or found at default location.
    Returns a summary dict.
    """
    summary = {
        "started_at": datetime.now(timezone.utc).isoformat(),
        "seeded_from_json": 0,
        "scraped_total": 0,
        "saved_to_db": 0,
        "errors": [],
    }

    # Step 1: Seed from JSON (always)
    json_path = sample_json or os.path.join(os.path.dirname(__file__), "sample_listings.json")
    if os.path.exists(json_path):
        seeded = seed_from_json(db, json_path)
        summary["seeded_from_json"] = seeded
    else:
        log.warning("Sample JSON not found at %s", json_path)
        summary["errors"].append(f"Sample JSON not found: {json_path}")

    # Step 2: Live scraping (optional)
    if use_scraper:
        log.info("Starting live scraping of Laguna Beach listings...")
        all_scraped = []

        sources = [
            ("Zillow", lambda c, t: scrape_zillow(c, t)),
            ("Redfin", lambda c, t: scrape_redfin(c, t)),
            ("Homes.com", lambda c, t: scrape_homes_com(c, t)),
        ]

        for city, state in [(LAGUNA_BEACH["city"], LAGUNA_BEACH["state"])]:
            for listing_type in ["sale", "rent"]:
                log.info(f"Scraping {listing_type} - {city}, {state}")
                for source_name, scraper_func in sources:
                    try:
                        listings = scraper_func(city, listing_type)
                        log.info(f"  {source_name}: {len(listings)} listings")
                        all_scraped.extend(listings)
                    except Exception as e:
                        log.error("%s scrape error for %s/%s: %s", source_name, city, listing_type, e)
                        summary["errors"].append(str(e))

                time.sleep(random.uniform(1.0, 2.0))

        summary["scraped_total"] = len(all_scraped)

        # Save scraped listings
        if all_scraped:
            collection = db["listings"]
            operations = [
                UpdateOne(
                    {"address": build_listing(l)["address"], "city": build_listing(l)["city"]},
                    {"$setOnInsert": build_listing(l)},
                    upsert=True,
                )
                for l in all_scraped
                if l.get("address") and l.get("price", 0) > 0
            ]
            if operations:
                result = collection.bulk_write(operations, ordered=False)
                summary["saved_to_db"] = result.upserted_count
                log.info("Saved %d new scraped listings to DB", result.upserted_count)

            # Also save to JSON for audit trail
            timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
            out_file = os.path.join(
                os.path.dirname(__file__),
                f"scraped_{timestamp}.json",
            )
            with open(out_file, "w", encoding="utf-8") as f:
                json.dump(all_scraped, f, indent=2, default=str)
            log.info("Saved scraped data to %s", out_file)

    summary["finished_at"] = datetime.now(timezone.utc).isoformat()
    return summary


# ─── CLI Entry Point ───────────────────────────────────────────────

def main():
    import argparse

    parser = argparse.ArgumentParser(
        description="Marcus Skenderian Harvester — seeds Laguna Beach listings into MongoDB"
    )
    parser.add_argument(
        "--scrape",
        action="store_true",
        help="Perform live web scraping of Zillow, Redfin, Homes.com",
    )
    parser.add_argument(
        "--json",
        type=str,
        default=None,
        help="Path to custom JSON file for seeding",
    )
    parser.add_argument(
        "--mongo",
        type=str,
        default=None,
        help="MongoDB connection string (overrides MONGODB_URI env var)",
    )
    args = parser.parse_args()

    if args.mongo:
        global MONGODB_URI
        MONGODB_URI = args.mongo

    log.info("=" * 60)
    log.info("Marcus Skenderian Harvester — Laguna Beach Market")
    log.info("MongoDB: %s", MONGODB_URI)
    log.info("Scraping enabled: %s", args.scrape)
    log.info("=" * 60)

    try:
        db = get_db()
        summary = run_harvest(db, use_scraper=args.scrape, sample_json=args.json)

        log.info("=" * 60)
        log.info("Harvest complete!")
        log.info("  Seeded from JSON: %d", summary["seeded_from_json"])
        log.info("  Scraped (live):   %d", summary["scraped_total"])
        log.info("  Saved to DB:      %d", summary["saved_to_db"])
        if summary["errors"]:
            log.warning("  Errors: %d", len(summary["errors"]))
            for err in summary["errors"]:
                log.warning("    - %s", err)
        log.info("=" * 60)

    except Exception as e:
        log.critical("Harvester failed: %s", e)
        raise


if __name__ == "__main__":
    main()