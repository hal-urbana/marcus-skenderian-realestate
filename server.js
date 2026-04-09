const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3001;
const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/vroombrick";
const JWT_SECRET =
  process.env.JWT_SECRET ||
  "vroombrick-secret-key-2026-change-in-production";

// Middleware
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  })
);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// MongoDB Connection
mongoose
  .connect(MONGODB_URI, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
  })
  .then(() => console.log("✅ MongoDB connected to", MONGODB_URI))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// ─── Schemas ─────────────────────────────────────────────────────────────────

const ListingSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, default: "VA" },
    zip: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    bedrooms: { type: Number, required: true, min: 0 },
    bathrooms: { type: Number, required: true, min: 0 },
    sqft: { type: Number, required: true, min: 0 },
    type: { type: String, required: true, enum: ["sale", "rent"] },
    description: { type: String, required: true },
    images: [{ type: String }],
    source: {
      type: String,
      required: true,
      enum: ["Zillow", "Redfin", "Homes.com", "HAR"],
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
      enum: ["active", "pending", "sold"],
      default: "active",
    },
  },
  { timestamps: true }
);

const UserSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: { type: String, required: true, minlength: 6 },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    likedListings: [{ type: String }],
    dislikedListings: [{ type: String }],
    preferences: {
      minPrice: { type: Number, default: 0 },
      maxPrice: { type: Number, default: 10000000 },
      minBeds: { type: Number, default: 0 },
      propertyTypes: [{ type: String }],
    },
    lastActive: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

UserSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

const Listing =
  mongoose.models.Listing || mongoose.model("Listing", ListingSchema);
const User = mongoose.models.User || mongoose.model("User", UserSchema);

// ─── Auth Middleware ──────────────────────────────────────────────────────────

function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) return res.status(401).json({ error: "No token provided" });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    return res.status(403).json({ error: "Invalid or expired token" });
  }
}

function requireAdmin(req, res, next) {
  authenticateToken(req, res, () => {
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Admin access required" });
    }
    next();
  });
}

// ─── Routes: Auth ─────────────────────────────────────────────────────────────

app.post("/api/auth/register", async (req, res) => {
  try {
    const { email, password, role } = req.body;
    if (!email || !password)
      return res.status(400).json({ error: "Email and password required" });

    const existingUser = await User.findOne({ email });
    if (existingUser)
      return res.status(409).json({ error: "Email already registered" });

    const user = new User({
      email,
      password,
      role: role === "admin" ? "user" : role || "user", // only seed script can set admin
    });
    await user.save();

    const token = jwt.sign(
      { userId: user._id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(201).json({
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        preferences: user.preferences,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Registration failed" });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ error: "Email and password required" });

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) return res.status(401).json({ error: "Invalid credentials" });

    user.lastActive = new Date();
    await user.save();

    const token = jwt.sign(
      { userId: user._id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        likedListings: user.likedListings,
        dislikedListings: user.dislikedListings,
        preferences: user.preferences,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Login failed" });
  }
});

app.get("/api/auth/me", authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select("-password");
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch user" });
  }
});

// ─── Routes: Listings ─────────────────────────────────────────────────────────

app.get("/api/listings", async (req, res) => {
  try {
    const {
      type,
      city,
      minPrice,
      maxPrice,
      minBeds,
      page = 1,
      limit = 20,
      sort = "createdAt",
    } = req.query;

    const query = { status: "active" };
    if (type && ["sale", "rent"].includes(type)) query.type = type;
    if (city) query.city = { $regex: city, $options: "i" };
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }
    if (minBeds) query.bedrooms = { $gte: Number(minBeds) };

    const sortOptions = {};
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

    const skip = (Number(page) - 1) * Number(limit);
    const [listings, total] = await Promise.all([
      Listing.find(query).sort(sortOptions).skip(skip).limit(Number(limit)),
      Listing.countDocuments(query),
    ]);

    res.json({
      listings,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch listings" });
  }
});

app.get("/api/listings/:id", async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ error: "Listing not found" });

    // Increment view count
    await Listing.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } });

    res.json(listing);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch listing" });
  }
});

app.post("/api/listings/:id/like", authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    // Remove from disliked if present
    const wasDisliked = user.dislikedListings.includes(id);
    if (wasDisliked) {
      user.dislikedListings = user.dislikedListings.filter((l) => l !== id);
      await Listing.findByIdAndUpdate(id, { $inc: { dislikes: -1 } });
    }

    // Toggle like
    const wasLiked = user.likedListings.includes(id);
    let action;
    if (wasLiked) {
      user.likedListings = user.likedListings.filter((l) => l !== id);
      await Listing.findByIdAndUpdate(id, { $inc: { likes: -1 } });
      action = "unliked";
    } else {
      user.likedListings.push(id);
      await Listing.findByIdAndUpdate(id, { $inc: { likes: 1 } });
      action = "liked";
    }

    user.lastActive = new Date();
    await user.save();

    const listing = await Listing.findById(id);
    res.json({ action, listing });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to process like" });
  }
});

app.post("/api/listings/:id/dislike", authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    // Remove from liked if present
    const wasLiked = user.likedListings.includes(id);
    if (wasLiked) {
      user.likedListings = user.likedListings.filter((l) => l !== id);
      await Listing.findByIdAndUpdate(id, { $inc: { likes: -1 } });
    }

    // Toggle dislike
    const wasDisliked = user.dislikedListings.includes(id);
    let action;
    if (wasDisliked) {
      user.dislikedListings = user.dislikedListings.filter((l) => l !== id);
      await Listing.findByIdAndUpdate(id, { $inc: { dislikes: -1 } });
      action = "undisliked";
    } else {
      user.dislikedListings.push(id);
      await Listing.findByIdAndUpdate(id, { $inc: { dislikes: 1 } });
      action = "disliked";
    }

    user.lastActive = new Date();
    await user.save();

    const listing = await Listing.findById(id);
    res.json({ action, listing });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to process dislike" });
  }
});

// ─── Routes: User Preferences ─────────────────────────────────────────────────

app.put("/api/user/preferences", authenticateToken, async (req, res) => {
  try {
    const { minPrice, maxPrice, minBeds, propertyTypes } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.userId,
      {
        "preferences.minPrice": minPrice,
        "preferences.maxPrice": maxPrice,
        "preferences.minBeds": minBeds,
        "preferences.propertyTypes": propertyTypes,
        lastActive: new Date(),
      },
      { new: true, select: "-password" }
    );
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: "Failed to update preferences" });
  }
});

// ─── Routes: Admin ────────────────────────────────────────────────────────────

app.get("/api/admin/analytics", requireAdmin, async (req, res) => {
  try {
    const [
      totalListings,
      activeListings,
      totalUsers,
      activeUsers,
      totalLikes,
      totalViews,
      listingsBySource,
      listingsByCity,
      listingsByType,
      topListings,
      recentUsers,
    ] = await Promise.all([
      Listing.countDocuments(),
      Listing.countDocuments({ status: "active" }),
      User.countDocuments(),
      User.countDocuments({
        lastActive: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      }),
      Listing.aggregate([
        { $group: { _id: null, total: { $sum: "$likes" } } },
      ]),
      Listing.aggregate([
        { $group: { _id: null, total: { $sum: "$views" } } },
      ]),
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
        .select("title address city price likes dislikes views source type"),
      User.find()
        .sort({ createdAt: -1 })
        .limit(10)
        .select("-password"),
    ]);

    res.json({
      stats: {
        totalListings,
        activeListings,
        totalUsers,
        activeUsers,
        totalLikes: totalLikes[0]?.total || 0,
        totalViews: totalViews[0]?.total || 0,
      },
      listingsBySource,
      listingsByCity,
      listingsByType,
      topListings,
      recentUsers,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch analytics" });
  }
});

app.get("/api/admin/users", requireAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const [users, total] = await Promise.all([
      User.find()
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit))
        .select("-password"),
      User.countDocuments(),
    ]);
    res.json({ users, pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / Number(limit)) } });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

app.put("/api/admin/users/:id/role", requireAdmin, async (req, res) => {
  try {
    const { role } = req.body;
    if (!["user", "admin"].includes(role))
      return res.status(400).json({ error: "Invalid role" });
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true, select: "-password" }
    );
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: "Failed to update user role" });
  }
});

app.delete("/api/admin/users/:id", requireAdmin, async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json({ message: "User deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete user" });
  }
});

app.post("/api/admin/listings", requireAdmin, async (req, res) => {
  try {
    const listing = new Listing(req.body);
    await listing.save();
    res.status(201).json(listing);
  } catch (err) {
    res.status(500).json({ error: "Failed to create listing" });
  }
});

app.put("/api/admin/listings/:id", requireAdmin, async (req, res) => {
  try {
    const listing = await Listing.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!listing) return res.status(404).json({ error: "Listing not found" });
    res.json(listing);
  } catch (err) {
    res.status(500).json({ error: "Failed to update listing" });
  }
});

app.delete("/api/admin/listings/:id", requireAdmin, async (req, res) => {
  try {
    const listing = await Listing.findByIdAndDelete(req.params.id);
    if (!listing) return res.status(404).json({ error: "Listing not found" });
    res.json({ message: "Listing deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete listing" });
  }
});

// ─── Seed Admin User ──────────────────────────────────────────────────────────

async function seedAdmin() {
  try {
    const existingAdmin = await User.findOne({
      email: "admin@vroombrick.com",
    });
    if (!existingAdmin) {
      const adminUser = new User({
        email: "admin@vroombrick.com",
        password: "VroomBrick2026!",
        role: "admin",
      });
      await adminUser.save();
      console.log(
        "✅ Admin user created: admin@vroombrick.com / VroomBrick2026!"
      );
    } else {
      console.log("✅ Admin user already exists");
    }
  } catch (err) {
    console.error("Failed to seed admin user:", err);
  }
}

mongoose.connection.once("open", () => {
  seedAdmin();
});

// ─── Health Check ─────────────────────────────────────────────────────────────

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    mongodb:
      mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});

// ─── Start Server ─────────────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`🚀 VroomBrick API running on http://localhost:${PORT}`);
});

module.exports = app;
