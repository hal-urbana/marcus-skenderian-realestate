import mongoose, { Document, Schema } from "mongoose";

export interface IListing extends Document {
  title: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  price: number;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  type: "sale" | "rent";
  description: string;
  images: string[];
  source: "Zillow" | "Redfin" | "Homes.com" | "Airbnb" | "VRBO" | "Compass" | "Keller Williams";
  sourceUrl: string;
  latitude: number;
  longitude: number;
  neighborhood: string;
  likes: number;
  dislikes: number;
  views: number;
  status: "active" | "pending" | "sold";
  createdAt: Date;
  updatedAt: Date;
}

const ListingSchema = new Schema<IListing>(
  {
    title: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    city: {
      type: String,
      required: true,
      trim: true,
      enum: ["Laguna Beach", "Downtown Laguna", "North Laguna", "Emerald Hills", "Linda Beach", "Coastal Hillside", "ARTS District", "Crystal Lagoon", "Main Beach", "Park Avenue"],
    },
    state: { type: String, default: "CA" },
    zip: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    bedrooms: { type: Number, required: true, min: 0, max: 20 },
    bathrooms: { type: Number, required: true, min: 0, max: 20 },
    sqft: { type: Number, required: true, min: 0 },
    type: { type: String, required: true, enum: ["sale", "rent"] },
    description: { type: String, required: true },
    images: [{ type: String }],
    source: {
      type: String,
      required: true,
      enum: ["Zillow", "Redfin", "Homes.com", "Airbnb", "VRBO", "Compass", "Keller Williams"],
    },
    sourceUrl: { type: String, required: true },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    neighborhood: { type: String, required: true },
    likes: { type: Number, default: 0 },
    dislikes: { type: Number, default: 0 },
    views: { type: Number, default: 0 },
    status: {
      type: String,
      required: true,
      enum: ["active", "pending", "sold"],
      default: "active",
    },
  },
  {
    timestamps: true,
  }
);

ListingSchema.index({ city: 1, type: 1, status: 1 });
ListingSchema.index({ price: 1 });
ListingSchema.index({ likes: -1 });
ListingSchema.index({ views: -1 });

export default mongoose.models.Listing ||
  mongoose.model<IListing>("Listing", ListingSchema);
