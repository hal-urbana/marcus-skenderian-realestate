import { NextRequest, NextResponse } from "next/server";
import connectDB from "../../../lib/db";
import Listing from "../../../models/Listing";
import path from "path";
import fs from "fs";

// Static fallback listings loaded from the harvester sample JSON.
// Used when MongoDB is unavailable (e.g. dev / play VM without DB).
function loadStaticListings() {
  try {
    const jsonPath = path.join(process.cwd(), "harvester", "sample_listings.json");
    const raw = fs.readFileSync(jsonPath, "utf-8");
    const items = JSON.parse(raw) as Record<string, unknown>[];
    // Inject synthetic _id and defaults
    return items.map((item, idx) => ({
      _id: `static-${idx}`,
      likes: 0,
      dislikes: 0,
      views: 0,
      ...item,
    })) as Array<Record<string, unknown> & { _id: string; type: string; price: unknown; bedrooms: unknown; likes: number; dislikes: number; views: number }>;
  } catch {
    return [];
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type");
  const minPrice = searchParams.get("minPrice");
  const maxPrice = searchParams.get("maxPrice");
  const minBeds = searchParams.get("minBeds");
  const page = Number(searchParams.get("page") || "1");
  const limit = Number(searchParams.get("limit") || "20");
  const sort = searchParams.get("sort") || "createdAt";

  // ── Try MongoDB first ──────────────────────────────────────────────────────
  try {
    await connectDB();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const query: Record<string, any> = { status: "active" };

    if (type && ["sale", "rent"].includes(type)) {
      query.type = type;
    }
    // Always scope to Laguna Beach
    query.city = { $regex: "Laguna Beach", $options: "i" };

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }
    if (minBeds) {
      query.bedrooms = { $gte: Number(minBeds) };
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const sortOptions: Record<string, any> = {};
    switch (sort) {
      case "price_asc":
        sortOptions.price = 1;
        break;
      case "price_desc":
        sortOptions.price = -1;
        break;
      case "popular":
        sortOptions.likes = -1;
        break;
      case "views":
        sortOptions.views = -1;
        break;
      default:
        sortOptions.createdAt = -1;
    }

    const skip = (page - 1) * limit;
    const [listings, total] = await Promise.all([
      Listing.find(query).sort(sortOptions).skip(skip).limit(limit).lean(),
      Listing.countDocuments(query),
    ]);

    // If DB has listings, return them
    if (listings.length > 0 || total > 0) {
      return NextResponse.json({
        listings,
        pagination: {
          total,
          page,
          limit,
          pages: Math.ceil(total / limit),
        },
        source: "mongodb",
      });
    }

    // DB connected but empty — fall through to static data
    console.log("MongoDB connected but no listings found; serving static sample data");
  } catch (error) {
    console.warn("MongoDB unavailable, serving static sample data:", (error as Error).message);
  }

  // ── Static JSON fallback ───────────────────────────────────────────────────
  let staticListings = loadStaticListings();

  // Apply filters to static data
  if (type && ["sale", "rent"].includes(type)) {
    staticListings = staticListings.filter((l) => l.type === type);
  }
  if (minPrice) {
    staticListings = staticListings.filter((l) => Number(l.price) >= Number(minPrice));
  }
  if (maxPrice) {
    staticListings = staticListings.filter((l) => Number(l.price) <= Number(maxPrice));
  }
  if (minBeds && Number(minBeds) > 0) {
    staticListings = staticListings.filter((l) => Number(l.bedrooms) >= Number(minBeds));
  }

  // Sort static data
  if (sort === "price_asc") {
    staticListings.sort((a, b) => Number(a.price) - Number(b.price));
  } else if (sort === "price_desc") {
    staticListings.sort((a, b) => Number(b.price) - Number(a.price));
  }

  const total = staticListings.length;
  const skip = (page - 1) * limit;
  const pagedListings = staticListings.slice(skip, skip + limit);

  return NextResponse.json({
    listings: pagedListings,
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    },
    source: "static",
  });
}
