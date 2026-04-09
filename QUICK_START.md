# Marcus Skenderian Real Estate — Quick Start

## Getting Started in 3 Minutes

### 1. Install Dependencies

```bash
# Frontend and backend
npm install

# Harvester (already included as Python scripts)
# No npm install needed for harvester
```

### 2. Start MongoDB

```bash
# Ubuntu/Debian
sudo systemctl start mongodb

# macOS (via Homebrew)
brew services start mongod

# Or verify it's running
mongod --version
```

### 3. Seed Sample Listings

```bash
# Add sample listings to MongoDB
npm run harvest
```

### 4. Run the Application

```bash
# Development mode (frontend + backend API + harvest)
npm run dev:harvest
```

Your app will be available at: **http://localhost:3000**

---

## Common Commands

| Task | Command |
|------|---------|
| Start development server | `npm run dev` |
| Start backend API only | `npm run server` |
| Start everything (full stack) | `npm run dev:full` |
| Start with live harvesting | `npm run dev:harvest` |
| Seed from sample data | `npm run harvest` |
| Live scrape real estate sites | `npm run harvest:scrape` |
| Build for production | `npm run build` |
| Start production server | `npm start` |
| Run linter | `npm run lint` |

---

## What You'll See

### Main Page (`/`)
- TikTok-style feed of Laguna Beach, CA property listings
- Swipe between for sale and for rent listings
- Like/dislike any property with a tap
- Full-screen property cards with images

### Key Features
✅ Real estate listings from multiple sources (Zillow, Redfin, Homes.com)
✅ For sale and for rent options
✅ Dark mode interface
✅ Responsive design (mobile & desktop)
✅ Admin dashboard (`/admin`)
✅ User authentication
✅ Personalized feed based on interactions

### Brand Colors
- **Primary**: Deep Blue (`#004470`)
- **Accent**: Red (`#E63946`)
- **Background**: Nearly Black (`#0f0f0f`)
- **Text**: White with subtle transparency

---

## Troubleshooting

### MongoDB Connection Failed

```bash
# Check if MongoDB is running
sudo systemctl status mongodb

# If stopped, start it
sudo systemctl start mongodb
# or
mongod
```

### Port Already in Use (3000 or 3001)

```bash
# Kill existing process
lsof -ti:3000 | xargs kill -9
lsof -ti:3001 | xargs kill -9

# Or use a different port
PORT=4000 npm run dev
```

### Module Not Found Errors

```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

---

## Testing the Data

After seeding with `npm run harvest:scrape`, check MongoDB:

```bash
# Connect to MongoDB shell
mongosh

# Use the database
use marcusskendarian

# See all listings
db.listings.find().pretty()

# Count listings by type
db.listings.countDocuments({ type: "sale" })

# Count listings by source
db.listings.aggregate([
  { $group: { _id: "$source", count: { $sum: 1 } } }
])

# Exit
exit
```

---

## Project Files

```
marcus-skendarian-realestate/
├── src/
│   ├── app/
│   │   ├── page.tsx             # Main feed
│   │   ├── landing/page.tsx     # Landing page
│   │   └── globals.css          # Global styles (brand colors)
│   └── components/
│       └── Logo.tsx             # Logo component
├── harvester/
│   ├── harvester.py             # Python harvester script
│   ├── sample_listings.json     # Sample data for seeding
│   └── requirements.txt         # Python dependencies
├── package.json                 # NPM scripts & dependencies
├── .env                         # Environment variables
└── README.md                    # Full documentation
```

---

## Learn More

- **Branding**: See `UPDATES.md` for logo and visual changes
- **Data Harvesting**: See `HARVESTING.md` for scraping instructions
- **Architecture**: See `README.md` for system design
- **API**: http://localhost:3001/api/docs (if available)

---

## Optional: Add Your Own Listings

1. Create a JSON file with your listings
2. Run:

```bash
npm run harvest -- --json path/to/your_listings.json
```

---

**That's it! Enjoy browsing luxurious Laguna Beach real estate.** 🌊✨