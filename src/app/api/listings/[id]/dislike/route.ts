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

    // Remove from liked if present
    const wasLiked = user.likedListings.includes(id);
    if (wasLiked) {
      user.likedListings = user.likedListings.filter((l: string) => l !== id);
      await Listing.findByIdAndUpdate(id, { $inc: { likes: -1 } });
    }

    // Toggle dislike
    const wasDisliked = user.dislikedListings.includes(id);
    let action: string;
    if (wasDisliked) {
      user.dislikedListings = user.dislikedListings.filter(
        (l: string) => l !== id
      );
      await Listing.findByIdAndUpdate(id, { $inc: { dislikes: -1 } });
      action = "undisliked";
    } else {
      user.dislikedListings.push(id);
      await Listing.findByIdAndUpdate(id, { $inc: { dislikes: 1 } });
      action = "disliked";
    }

    user.lastActive = new Date();
    await user.save();

    const updatedListing = await Listing.findById(id);
    return NextResponse.json({ action, listing: updatedListing });
  } catch (error) {
    console.error("Dislike API error:", error);
    return NextResponse.json(
      { error: "Failed to process dislike" },
      { status: 500 }
    );
  }
}
