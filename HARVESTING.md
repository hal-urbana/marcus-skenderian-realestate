# Marcus Skendarian Real Estate — Harvesting Guide

This document provides comprehensive instructions for harvesting property listings from multiple real estate sources.

## Overview

The harvester supports:
- **Multiple sources**: Zillow, Redfin, Homes.com
- **Both listing types**: For Sale and For Rent
- **Laguna Beach, CA**: Pre-configured for the city
- **MongoDB storage**: All listings are stored in the `marcusskendarian` database
- **Fair use compliance**: Respects scraping rate limits and avoids automation abuse

## Environment Setup

### Requirements

```bash
# Install Python dependencies
pip install requests beautifulsoup4 pymongo python-dotenv

# Install Node.js development dependencies (for the React app)
npm install concurrently

# Ensure MongoDB is running locally
mongod
```

### Configuration

The harvester uses the following environment variables (defined in `.env`):

- `MONGODB_URI` - MongoDB connection string (default: `mongodb://localhost:27017/marcus_skendarian`)
- `LOG_LEVEL` - Logging level (default: `INFO`)
- `NEXT_PUBLIC_API_URL` - API base URL (default: `http://localhost:3001`)

## Usage

### 1. Seed from Sample Data (No Scraping)

Seed the database with sample listings (good for development/testing):

```bash
npm run harvest
```

This will load the `harvester/sample_listings.json` file into MongoDB.

### 2. Live Web Scraping

Perform live scraping from real estate websites:

```bash
# Scrape both for sale and for rent listings
npm run harvest:scrape

# From source: Zillow, Redfin, Homes.com
# Listing types: sale (for sale), rent (for rent)
# Target market: Laguna Beach, CA
```

### 3. Run in Development Mode

Start the harvester while running the development server:

```bash
npm run dev:harvest
```

## Command Reference

| Command | Description |
|---------|-------------|
| `npm run harvest` | Seed from sample JSON only |
| `npm run harvest:scrape` | Perform live web scraping (caution: may take 1-2 minutes) |
| `npm run dev:harvest` | Start development server + run harvester with scraping |
| `python3 harvester/harvester.py --scrape` | Alternative via Python |
| `python3 harvester/harvester.py --help` | Show full help |

## Scraping Sources

### Zillow

- **Scraped addresses**: Listing summaries including address, price, beds/baths, sqft
- **Image**: Property photos from listing cards
- **Rate limit delay**: Between 2.5-4.5 seconds between requests
- **Example URL**: `https://www.zillow.com/laguna-beach-ca/homes/`
- **Data captured**: `source: "Zillow"`, `sourceUrl`, `latitude`, `longitude`

### Redfin

- **Scraped data**: Similar to Zillow but for Redfin listings
- **Example URL**: `https://www.redfin.com/laguna-beach-CA/homes/`
- **Data captured**: `source: "Redfin"`, `sourceUrl`

### Homes.com

- **Scraped data**: Additional listings from Homes.com
- **Example URL**: `https://www.homes.com/laguna-beach-ca/homes-for-sale/`
- **Data captured**: `source: "Homes.com"`, `sourceUrl`

## Data Model

Each listing in MongoDB has the following structure:

```typescript
{
  "_id": ObjectId,
  "title": string,          // Address or property name
  "address": string,        // Full address
  "city": string,           // City name
  "state": string,          // State code
  "zip": string,            // ZIP code
  "price": number,          // Listing price in dollars
  "bedrooms": number,       // Number of bedrooms
  "bathrooms": number,      // Number of bathrooms
  "sqft": number,           // Square footage
  "type": "sale" | "rent",  // Listing type
  "description": string,    // Property description
  "images": string[],       // Array of image URLs
  "source": string,         // "Zillow" | "Redfin" | "Homes.com" | "Compass"
  "sourceUrl": string,      // Original listing URL
  "neighborhood": string,   // Neighborhood name
  "likes": number,          // User likes
  "dislikes": number,       // User dislikes
  "views": number,          // View count
  "status": "active" | "sold" | "pending",  // Listing status
  "createdAt": Date,        // First discovered
  "updatedAt": Date,        // Last updated
}
```

## Scraping Workflow

1. **Connect to MongoDB**: Verify MongoDB is running and accessible
2. **Seed from JSON**: Load sample data (always runs first)
3. **Live Scraping** (if enabled):
   - Scrape Zillow for `sale` → pause → scrape `rent`
   - Scrape Redfin for `sale` → pause → scrape `rent`
   - Scrape Homes.com for `sale` → pause → scrape `rent`
4. **Deduplicate**: Update existing listings by address, prevent duplicates
5. **Save to JSON**: Write scraped data to `scraped_TIMESTAMP.json` for audit trail

## Legal Compliance

### Scraping Policy

- **Fair use**: Only publicly available listing summaries
- **No personal data**: No scraping of private user information
- **Ethical limits**:
  - Respects rate limits (2.5-4.5 second delays)
  - Uses polite User-Agent headers
  - Avoids aggressive automated abuse
- **Attribution**: All data must attribute to original source (Zillow, Redfin, Homes.com)
- **Purpose**: Educational and development only

### Data Usage

- Listings are stored locally for demo/development purposes
- No resale or redistribution of scraped data
- Listings are for personal use only
- Original source remains the trusted authority for details

## Troubleshooting

### MongoDB Connection Failed

```bash
# Check if MongoDB is running
sudo systemctl status mongodb
# or
ps aux | grep mongod

# If not running, start it:
sudo systemctl start mongodb
```

### Python Dependencies Not Found

```bash
pip3 install requests beautifulsoup4 pymongo python-dotenv
```

### Scraping Rate Limits / Timeouts

- If Zillow/Redfin return errors, the script will skip that source
- Errors are logged but don't stop the entire harvest
- Consider running scraping during off-peak hours if issues persist

### Duplicate Listings

- The harvester uses `upsert` operations on MongoDB
- Listings are deduplicated by address and city
- Updated listings get `updatedAt` timestamp refreshed

## Project Scripts

```bash
# Dev server + API server
npm run dev:full

# Just the backend API
npm run server

# Just the frontend
npm run dev

# Build for production
npm run build
npm start
```

## Notes

- The harvester always seeds sample data first, then optionally adds live scraped data
- Live scraping may return fewer listings than expected due to dynamic content and rate limits
- Ensure `next.config.js` has the API base URL configured if MongoDB isn't on localhost