import { NextRequest, NextResponse } from "next/server";
import connectDB from "../../../../../lib/db";
import Listing from "../../../../../models/Listing";
import User from "../../../../../models/User";
import { authenticateRequest } from "../../../../../lib/auth";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userPayload = authenticateRequest(req);
    if (!userPayload) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    await connectDB();

    const { id } = params;
    const user = await User.findById(userPayload.userId);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const listing = await Listing.findById(id);
    if (!listing) {
      return NextResponse.json({ error: "Listing not found" }, { status: 404 });
    }

    // Remove from disliked if present
    const wasDisliked = user.dislikedListings.includes(id);
    if (wasDisliked) {
      user.dislikedListings = user.dislikedListings.filter(
        (l: string) => l !== id
      );
      await Listing.findByIdAndUpdate(id, { $inc: { dislikes: -1 } });
    }

    // Toggle like
    const wasLiked = user.likedListings.includes(id);
    let action: string;
    if (wasLiked) {
      user.likedListings = user.likedListings.filter((l: string) => l !== id);
      await Listing.findByIdAndUpdate(id, { $inc: { likes: -1 } });
      action = "unliked";
    } else {
      user.likedListings.push(id);
      await Listing.findByIdAndUpdate(id, { $inc: { likes: 1 } });
      action = "liked";
    }

    user.lastActive = new Date();
    await user.save();

    const updatedListing = await Listing.findById(id);
    return NextResponse.json({ action, listing: updatedListing });
  } catch (error) {
    console.error("Like API error:", error);
    return NextResponse.json(
      { error: "Failed to process like" },
      { status: 500 }
    );
  }
}
