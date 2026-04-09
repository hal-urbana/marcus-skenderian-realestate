import { NextRequest, NextResponse } from "next/server";
import connectDB from "../../../../lib/db";
import Listing from "../../../../models/Listing";
import User from "../../../../models/User";
import { requireAdmin } from "../../../../lib/auth";

export async function GET(req: NextRequest) {
  try {
    const adminUser = requireAdmin(req);
    if (!adminUser) {
      return NextResponse.json(
        { error: "Admin access required" },
        { status: 403 }
      );
    }

    await connectDB();

    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [
      totalListings,
      activeListings,
      totalUsers,
      activeUsers,
      likesAgg,
      viewsAgg,
      listingsBySource,
      listingsByCity,
      listingsByType,
      topListings,
      recentUsers,
    ] = await Promise.all([
      Listing.countDocuments(),
      Listing.countDocuments({ status: "active" }),
      User.countDocuments(),
      User.countDocuments({ lastActive: { $gte: sevenDaysAgo } }),
      Listing.aggregate([{ $group: { _id: null, total: { $sum: "$likes" } } }]),
      Listing.aggregate([{ $group: { _id: null, total: { $sum: "$views" } } }]),
      Listing.aggregate([
        { $group: { _id: "$source", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Listing.aggregate([
        { $group: { _id: "$city", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Listing.aggregate([
        { $group: { _id: "$type", count: { $sum: 1 } } },
      ]),
      Listing.find({ status: "active" })
        .sort({ likes: -1 })
        .limit(10)
        .select("title address city price likes dislikes views source type")
        .lean(),
      User.find()
        .sort({ createdAt: -1 })
        .limit(20)
        .select("-password")
        .lean(),
    ]);

    return NextResponse.json({
      stats: {
        totalListings,
        activeListings,
        totalUsers,
        activeUsers,
        totalLikes: likesAgg[0]?.total || 0,
        totalViews: viewsAgg[0]?.total || 0,
      },
      listingsBySource,
      listingsByCity,
      listingsByType,
      topListings,
      recentUsers,
    });
  } catch (error) {
    console.error("Analytics API error:", error);
    return NextResponse.json(
      { error: "Failed to fetch analytics" },
      { status: 500 }
    );
  }
}
