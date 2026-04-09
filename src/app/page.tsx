"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import Logo from "../components/Logo";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Listing {
  _id: string;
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
  source: "Zillow" | "Redfin" | "Homes.com" | "Compass";
  sourceUrl: string;
  neighborhood: string;
  likes: number;
  dislikes: number;
  views: number;
  status: string;
}

interface User {
  id: string;
  email: string;
  role: string;
  likedListings: string[];
  dislikedListings: string[];
  preferences: {
    minPrice: number;
    maxPrice: number;
    minBeds: number;
    propertyTypes: string[];
  };
}

interface AuthState {
  token: string | null;
  user: User | null;
}

// ─── Constants ─────────────────────────────────────────────────────────────────

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

const SOURCE_COLORS: Record<string, string> = {
  Zillow: "#006AFF",
  Redfin: "#CC3333",
  "Homes.com": "#FF6A00",
  Compass: "#004470",
};

// ─── Utility Functions ───────────────────────────────────────────────────────

function formatPrice(price: number, type: "sale" | "rent"): string {
  if (type === "rent") {
    return `$${price.toLocaleString()}/mo`;
  }
  if (price >= 1000000) {
    return `$${(price / 1000000).toFixed(2)}M`;
  }
  return `$${price.toLocaleString()}`;
}

// ─── Auth Modal Component ──────────────────────────────────────────────────────

function AuthModal({
  onSuccess,
  onClose,
}: {
  onSuccess: (auth: AuthState) => void;
  onClose: () => void;
}) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const endpoint =
        mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Authentication failed");

      localStorage.setItem("ms_token", data.token);
      localStorage.setItem("ms_user", JSON.stringify(data.user));
      onSuccess({ token: data.token, user: data.user });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-[#0f0f0f] rounded-2xl p-8 w-full max-w-md mx-4 shadow-2xl border border-white/10">
        {/* Header */}
        <div className="text-center mb-6">
          <Logo size="md" showSubtitle={false} />
          <p className="text-white/60 text-sm mt-4">
            {mode === "login"
              ? "Sign in to save your favorites"
              : "Create your account in Laguna Beach, CA"}
          </p>
        </div>

        {error && (
          <div className="bg-red-500/20 border border-red-500/40 rounded-lg p-3 mb-4 text-red-300 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-white/70 text-sm mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field"
              placeholder="you@example.com"
              required
            />
          </div>
          <div>
            <label className="block text-white/70 text-sm mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-field"
              placeholder={
                mode === "register" ? "At least 6 characters" : "••••••••"
              }
              required
            />
          </div>
          <button
            type="submit"
            className="btn-primary w-full"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : mode === "login"
              ? "Sign In"
              : "Create Account"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => {
              setMode(mode === "login" ? "register" : "login");
              setError("");
            }}
            className="text-[#457B9D] hover:text-[#A8DADC] text-sm transition-colors"
          >
            {mode === "login"
              ? "Don't have an account? Sign up"
              : "Already have an account? Sign in"}
          </button>
        </div>

        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-white/40 hover:text-white/80 text-2xl leading-none"
          style={{ position: "absolute" }}
        >
          ×
        </button>
      </div>
    </div>
  );
}

// ─── Toast Component ────────────────────────────────────────────────────────

function Toast({
  message,
  type,
}: {
  message: string;
  type: "success" | "error" | "info";
}) {
  const bgColor =
    type === "success"
      ? "bg-green-500"
      : type === "error"
      ? "bg-red-500"
      : "bg-blue-500";
  return (
    <div
      className={`toast fixed bottom-24 left-1/2 -translate-x-1/2 z-50 ${bgColor} text-white px-5 py-3 rounded-full text-sm font-medium shadow-xl`}
    >
      {message}
    </div>
  );
}

// ─── Property Card Component ─────────────────────────────────────────────────

function PropertyCard({
  listing,
  isActive,
  onLike,
  onDislike,
  auth,
  onAuthRequired,
  userLiked,
  userDisliked,
}: {
  listing: Listing;
  isActive: boolean;
  onLike: (id: string) => void;
  onDislike: (id: string) => void;
  auth: AuthState;
  onAuthRequired: () => void;
  userLiked: boolean;
  userDisliked: boolean;
}) {
  const [currentImageIdx, setCurrentImageIdx] = useState(0);
  const [likeAnimating, setLikeAnimating] = useState(false);
  const [dislikeAnimating, setDislikeAnimating] = useState(false);
  const [showFullDesc, setShowFullDesc] = useState(false);

  const images =
    listing.images.length > 0
      ? listing.images
      : ["https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800"];

  const handleLike = () => {
    if (!auth.token) {
      onAuthRequired();
      return;
    }
    setLikeAnimating(true);
    setTimeout(() => setLikeAnimating(false), 300);
    onLike(listing._id);
  };

  const handleDislike = () => {
    if (!auth.token) {
      onAuthRequired();
      return;
    }
    setDislikeAnimating(true);
    setTimeout(() => setDislikeAnimating(false), 300);
    onDislike(listing._id);
  };

  const nextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIdx((prev) => (prev + 1) % images.length);
  };

  const prevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIdx((prev) => (prev - 1 + images.length) % images.length);
  };

  return (
    <div className="property-card bg-black select-none">
      {/* Background Image */}
      <div className="absolute inset-0">
        <Image
          src={images[currentImageIdx]}
          alt={listing.title}
          fill
          className="object-cover"
          priority={isActive}
          sizes="100vw"
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800";
          }}
        />
        {/* Image navigation dots */}
        {images.length > 1 && (
          <>
            <button
              onClick={prevImage}
              className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 bg-black/40 rounded-full flex items-center justify-center text-white/80 hover:bg-black/60 transition-colors"
            >
              ‹
            </button>
            <button
              onClick={nextImage}
              className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 bg-black/40 rounded-full flex items-center justify-center text-white/80 hover:bg-black/60 transition-colors"
            >
              ›
            </button>
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 flex gap-1">
              {images.map((_, i) => (
                <button
                  key={i}
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentImageIdx(i);
                  }}
                  className={`w-1.5 h-1.5 rounded-full transition-all ${
                    i === currentImageIdx ? "bg-white w-3" : "bg-white/50"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Top gradient + header info */}
      <div className="card-gradient-top absolute top-0 left-0 right-0 h-32 z-10" />

      {/* Type badge */}
      <div className="absolute top-4 left-4 z-20">
        <span
          className={`text-xs font-bold px-2.5 py-1 rounded-full ${
            listing.type === "sale"
              ? "bg-[#004470] text-white"
              : "bg-[#E63946] text-white"
          }`}
        >
          {listing.type === "sale" ? "FOR SALE" : "FOR RENT"}
        </span>
      </div>

      {/* Source badge */}
      <div className="absolute top-4 right-4 z-20">
        <a
          href={listing.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="text-xs font-bold px-2.5 py-1 rounded-full text-white"
          style={{ backgroundColor: SOURCE_COLORS[listing.source] || "#555" }}
        >
          {listing.source}
        </a>
      </div>

      {/* Bottom gradient + info overlay */}
      <div className="card-gradient-bottom absolute bottom-0 left-0 right-0 h-4/5 z-10 pointer-events-none" />

      {/* Content overlay */}
      <div className="absolute bottom-0 left-0 right-0 z-20 px-4 pb-8">
        {/* Price */}
        <div className="text-4xl font-black text-white mb-1 drop-shadow-lg">
          {formatPrice(listing.price, listing.type)}
        </div>

        {/* Stats row */}
        <div className="flex items-center gap-4 mb-2">
          <span className="text-white/90 text-sm font-medium">
            🛏 {listing.bedrooms} bd
          </span>
          <span className="text-white/90 text-sm font-medium">
            🚿 {listing.bathrooms} ba
          </span>
          <span className="text-white/90 text-sm font-medium">
            📐 {listing.sqft.toLocaleString()} sqft
          </span>
        </div>

        {/* Address */}
        <div className="text-white font-semibold text-base mb-0.5 drop-shadow">
          {listing.address}
        </div>
        <div className="text-white/70 text-sm mb-2">
          {listing.neighborhood} · {listing.city}, {listing.state}{" "}
          {listing.zip}
        </div>

        {/* Description */}
        <button
          className="text-white/60 text-xs text-left mb-3"
          onClick={() => setShowFullDesc(!showFullDesc)}
        >
          {showFullDesc
            ? listing.description
            : listing.description.slice(0, 80) +
              (listing.description.length > 80 ? "... more" : "")}
        </button>

        {/* Action buttons row */}
        <div className="flex items-center justify-between">
          {/* Engagement stats */}
          <div className="flex items-center gap-3">
            <span className="text-white/50 text-xs">
              👁 {listing.views.toLocaleString()}
            </span>
            <span className="text-white/50 text-xs">
              ❤ {listing.likes}
            </span>
          </div>

          {/* Like / Dislike buttons */}
          <div className="flex items-center gap-3">
            {/* Dislike */}
            <button
              onClick={handleDislike}
              className={`w-14 h-14 rounded-full border-2 flex items-center justify-center text-2xl transition-all shadow-lg ${
                userDisliked
                  ? "bg-gray-600 border-gray-500 text-white"
                  : "bg-black/40 border-white/30 text-white hover:bg-black/60"
              } ${dislikeAnimating ? "animate-dislike" : ""}`}
            >
              ✕
            </button>

            {/* Like */}
            <button
              onClick={handleLike}
              className={`w-16 h-16 rounded-full border-2 flex items-center justify-center text-3xl transition-all shadow-lg ${
                userLiked
                  ? "bg-[#004470] border-[#004470] text-white"
                  : "bg-black/40 border-white/30 text-white hover:bg-[#004470]/30"
              } ${likeAnimating ? "heart-beat" : ""}`}
            >
              ❤️
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Filter Bar ───────────────────────────────────────────────────────────────

function FilterBar({
  activeType,
  onTypeChange,
  onFilterChange,
}: {
  activeType: "all" | "sale" | "rent";
  onTypeChange: (type: "all" | "sale" | "rent") => void;
  onFilterChange: (filters: Record<string, string>) => void;
}) {
  const [showFilters, setShowFilters] = useState(false);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [minBeds, setMinBeds] = useState("0");

  const applyFilters = () => {
    onFilterChange({ minPrice, maxPrice, minBeds });
    setShowFilters(false);
  };

  return (
    <div className="fixed top-0 left-0 right-0 z-30">
      {/* Main filter bar */}
      <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-b from-black/80 to-transparent backdrop-blur-sm">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <Logo size="sm" link={true} showSubtitle={true} />
        </div>

        {/* Type toggle */}
        <div className="flex items-center gap-1 bg-black/50 rounded-full p-1 border border-white/10">
          {(["all", "sale", "rent"] as const).map((type) => (
            <button
              key={type}
              onClick={() => onTypeChange(type)}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                activeType === type
                  ? "bg-[#004470] text-white"
                  : "text-white/60 hover:text-white"
              }`}
            >
              {type === "all" ? "All" : type === "sale" ? "For Sale" : "Rent"}
            </button>
          ))}
        </div>

        {/* Filter icon */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="w-8 h-8 rounded-full bg-black/40 border border-white/20 flex items-center justify-center text-white/70 hover:text-white transition-colors"
          >
            ⚙
          </button>
          <a
            href="/info"
            className="text-white/40 hover:text-white/70 transition-colors text-xs"
          >
            Info
          </a>
        </div>
      </div>

      {/* Expanded filters */}
      {showFilters && (
        <div className="mx-4 mt-0 bg-[#0f0f0f]/95 backdrop-blur-md rounded-xl p-4 border border-white/10 shadow-2xl">
          <div className="text-white/70 text-xs font-semibold mb-3 uppercase tracking-wider">
            Filter Properties
          </div>
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div>
              <label className="text-white/50 text-xs mb-1 block">
                Min Price
              </label>
              <input
                type="number"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder="No min"
                className="input-field text-sm py-2"
              />
            </div>
            <div>
              <label className="text-white/50 text-xs mb-1 block">
                Max Price
              </label>
              <input
                type="number"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="No max"
                className="input-field text-sm py-2"
              />
            </div>
          </div>
          <div className="mb-4">
            <label className="text-white/50 text-xs mb-1 block">
              Min Bedrooms
            </label>
            <div className="flex gap-2">
              {["0", "1", "2", "3", "4"].map((n) => (
                <button
                  key={n}
                  onClick={() => setMinBeds(n)}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    minBeds === n
                      ? "bg-[#004470] text-white"
                      : "bg-white/10 text-white/60 hover:bg-white/20"
                  }`}
                >
                  {n === "0" ? "Any" : `${n}+`}
                </button>
              ))}
            </div>
          </div>
          <button onClick={applyFilters} className="btn-primary w-full py-2 text-sm">
            Apply Filters
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────

export default function Home() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [activeType, setActiveType] = useState<"all" | "sale" | "rent">("all");
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [auth, setAuth] = useState<AuthState>({ token: null, user: null });
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);

  const feedRef = useRef<HTMLDivElement>(null);
  const touchStartY = useRef<number>(0);

  // Load auth from localStorage
  useEffect(() => {
    const token = localStorage.getItem("ms_token");
    const userStr = localStorage.getItem("ms_user");
    if (token && userStr) {
      try {
        const user = JSON.parse(userStr);
        setAuth({ token, user });
      } catch {
        localStorage.removeItem("ms_token");
        localStorage.removeItem("ms_user");
      }
    }
  }, []);

  const showToast = (message: string, type: "success" | "error" | "info" = "info") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2500);
  };

  const fetchListings = useCallback(
    async (pageNum: number, reset = false) => {
      if (pageNum === 1) setLoading(true);
      else setLoadingMore(true);

      try {
        const params = new URLSearchParams({
          page: pageNum.toString(),
          limit: "15",
          ...(activeType !== "all" && { type: activeType }),
          ...filters,
        });

        const res = await fetch(`/api/listings?${params}`);
        const data = await res.json();

        if (!res.ok) throw new Error(data.error || "Failed to load listings");

        const newListings: Listing[] = data.listings || [];

        if (reset || pageNum === 1) {
          setListings(newListings);
        } else {
          setListings((prev) => [...prev, ...newListings]);
        }

        setHasMore(pageNum < (data.pagination?.pages || 1));
      } catch (err) {
        console.error("Fetch listings error:", err);
        showToast("Failed to load Laguna Beach listings", "error");
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [activeType, filters]
  );

  useEffect(() => {
    setPage(1);
    setCurrentIdx(0);
    fetchListings(1, true);
    if (feedRef.current) {
      feedRef.current.scrollTop = 0;
    }
  }, [activeType, filters, fetchListings]);

  // Scroll tracking to know current card and load more
  useEffect(() => {
    const feed = feedRef.current;
    if (!feed) return;

    const handleScroll = () => {
      const scrollTop = feed.scrollTop;
      const cardHeight = window.innerHeight;
      const newIdx = Math.round(scrollTop / cardHeight);
      setCurrentIdx(newIdx);

      // Load more when near the end
      if (newIdx >= listings.length - 3 && hasMore && !loadingMore) {
        const nextPage = page + 1;
        setPage(nextPage);
        fetchListings(nextPage);
      }
    };

    feed.addEventListener("scroll", handleScroll, { passive: true });
    return () => feed.removeEventListener("scroll", handleScroll);
  }, [listings.length, hasMore, loadingMore, page, fetchListings]);

  // Touch swipe support
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const deltaY = touchStartY.current - e.changedTouches[0].clientY;
    if (Math.abs(deltaY) > 50 && feedRef.current) {
      const direction = deltaY > 0 ? 1 : -1;
      const newIdx = Math.max(
        0,
        Math.min(listings.length - 1, currentIdx + direction)
      );
      feedRef.current.scrollTo({
        top: newIdx * window.innerHeight,
        behavior: "smooth",
      });
    }
  };

  const handleLike = async (listingId: string) => {
    if (!auth.token || !auth.user) return;

    try {
      const res = await fetch(`/api/listings/${listingId}/like`, {
        method: "POST",
        headers: { Authorization: `Bearer ${auth.token}` },
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      const newLikedListings = [...(auth.user.likedListings || [])];
      const newDislikedListings = [...(auth.user.dislikedListings || [])];

      if (data.action === "liked") {
        if (!newLikedListings.includes(listingId)) {
          newLikedListings.push(listingId);
        }
        const dIdx = newDislikedListings.indexOf(listingId);
        if (dIdx > -1) newDislikedListings.splice(dIdx, 1);
        showToast("Added to favorites! ❤️", "success");
      } else {
        const lIdx = newLikedListings.indexOf(listingId);
        if (lIdx > -1) newLikedListings.splice(lIdx, 1);
        showToast("Removed from favorites", "info");
      }

      const updatedUser = {
        ...auth.user,
        likedListings: newLikedListings,
        dislikedListings: newDislikedListings,
      };
      setAuth({ ...auth, user: updatedUser });
      localStorage.setItem("ms_user", JSON.stringify(updatedUser));

      // Update listing in state
      setListings((prev) =>
        prev.map((l) => (l._id === listingId ? { ...l, ...data.listing } : l))
      );

      // Auto-advance to next card after like
      if (data.action === "liked" && feedRef.current) {
        setTimeout(() => {
          const nextIdx = currentIdx + 1;
          if (nextIdx < listings.length && feedRef.current) {
            feedRef.current.scrollTo({
              top: nextIdx * window.innerHeight,
              behavior: "smooth",
            });
          }
        }, 500);
      }
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to like listing",
        "error"
      );
    }
  };

  const handleDislike = async (listingId: string) => {
    if (!auth.token || !auth.user) return;

    try {
      const res = await fetch(`/api/listings/${listingId}/dislike`, {
        method: "POST",
        headers: { Authorization: `Bearer ${auth.token}` },
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      const newLikedListings = [...(auth.user.likedListings || [])];
      const newDislikedListings = [...(auth.user.dislikedListings || [])];

      if (data.action === "disliked") {
        if (!newDislikedListings.includes(listingId)) {
          newDislikedListings.push(listingId);
        }
        const lIdx = newLikedListings.indexOf(listingId);
        if (lIdx > -1) newLikedListings.splice(lIdx, 1);
      } else {
        const dIdx = newDislikedListings.indexOf(listingId);
        if (dIdx > -1) newDislikedListings.splice(dIdx, 1);
      }

      const updatedUser = {
        ...auth.user,
        likedListings: newLikedListings,
        dislikedListings: newDislikedListings,
      };
      setAuth({ ...auth, user: updatedUser });
      localStorage.setItem("ms_user", JSON.stringify(updatedUser));

      setListings((prev) =>
        prev.map((l) => (l._id === listingId ? { ...l, ...data.listing } : l))
      );

      // Auto-advance after dislike
      if (feedRef.current) {
        setTimeout(() => {
          const nextIdx = currentIdx + 1;
          if (nextIdx < listings.length && feedRef.current) {
            feedRef.current.scrollTo({
              top: nextIdx * window.innerHeight,
              behavior: "smooth",
            });
          }
        }, 300);
      }
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to dislike listing",
        "error"
      );
    }
  };

  const handleAuthSuccess = (newAuth: AuthState) => {
    setAuth(newAuth);
    setShowAuthModal(false);
    showToast(`Welcome, ${newAuth.user?.email?.split("@")[0]}! 🌴`, "success");
  };

  const handleLogout = () => {
    localStorage.removeItem("ms_token");
    localStorage.removeItem("ms_user");
    setAuth({ token: null, user: null });
    showToast("Signed out", "info");
  };

  return (
    <main className="relative" style={{ height: "100dvh" }}>
      {/* Filter Bar */}
      <FilterBar
        activeType={activeType}
        onTypeChange={setActiveType}
        onFilterChange={setFilters}
      />

      {/* User status pill */}
      <div className="fixed top-14 right-4 z-30">
        {auth.user ? (
          <div className="flex items-center gap-1">
            <div className="bg-black/50 backdrop-blur-sm border border-white/10 rounded-full px-3 py-1 text-xs text-white/70">
              {auth.user.email.split("@")[0]}
            </div>
            <button
              onClick={handleLogout}
              className="bg-black/50 backdrop-blur-sm border border-white/10 rounded-full w-7 h-7 flex items-center justify-center text-white/50 hover:text-white transition-colors text-xs"
            >
              ⏏
            </button>
          </div>
        ) : (
          <button
            onClick={() => setShowAuthModal(true)}
            className="bg-[#004470]/80 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1 rounded-full border border-[#004470] hover:bg-[#004470] transition-colors"
          >
            Sign In
          </button>
        )}
      </div>

      {/* Loading state */}
      {loading ? (
        <div className="flex flex-col items-center justify-center h-screen bg-[#0f0f0f]">
          <div className="w-12 h-12 border-4 border-[#004470]/30 border-t-[#004470] rounded-full animate-spin mb-4" />
          <p className="text-white/60 text-sm">Loading Laguna Beach properties...</p>
        </div>
      ) : listings.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-screen bg-[#0f0f0f] px-8 text-center">
          <div className="text-6xl mb-4">🏖️</div>
          <h2 className="text-white text-xl font-bold mb-2">No listings found</h2>
          <p className="text-white/50 text-sm mb-6">
            Try adjusting your filters or check back later.
          </p>
          <button
            onClick={() => {
              setActiveType("all");
              setFilters({});
            }}
            className="btn-primary"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        /* Feed */
        <div
          ref={feedRef}
          className="feed-container"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {listings.map((listing, idx) => (
            <PropertyCard
              key={listing._id}
              listing={listing}
              isActive={idx === currentIdx}
              onLike={handleLike}
              onDislike={handleDislike}
              auth={auth}
              onAuthRequired={() => setShowAuthModal(true)}
              userLiked={auth.user?.likedListings?.includes(listing._id) || false}
              userDisliked={
                auth.user?.dislikedListings?.includes(listing._id) || false
              }
            />
          ))}

          {/* Load more indicator */}
          {loadingMore && (
            <div className="h-screen flex items-center justify-center bg-[#0f0f0f]">
              <div className="w-10 h-10 border-4 border-[#004470]/30 border-t-[#004470] rounded-full animate-spin" />
            </div>
          )}

          {/* End of feed */}
          {!hasMore && !loadingMore && listings.length > 0 && (
            <div className="h-screen flex flex-col items-center justify-center bg-[#0f0f0f] px-8 text-center">
              <div className="text-5xl mb-4">🏁</div>
              <h2 className="text-white text-lg font-bold mb-2">
                You've seen it all!
              </h2>
              <p className="text-white/50 text-sm mb-6">
                {auth.user
                  ? `You liked ${auth.user.likedListings?.length || 0} homes.`
                  : "Sign in to save your favorites."}
              </p>
              <button
                onClick={() => {
                  setPage(1);
                  fetchListings(1, true);
                  feedRef.current?.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="btn-primary"
              >
                Start Over
              </button>
            </div>
          )}
        </div>
      )}

      {/* Card counter */}
      {!loading && listings.length > 0 && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 bg-black/40 backdrop-blur-sm text-white/50 text-xs px-3 py-1 rounded-full border border-white/10">
          {currentIdx + 1} / {listings.length}
          {hasMore ? "+" : ""}
        </div>
      )}

      {/* Auth Modal */}
      {showAuthModal && (
        <AuthModal
          onSuccess={handleAuthSuccess}
          onClose={() => setShowAuthModal(false)}
        />
      )}

      {/* Toast */}
      {toast && <Toast message={toast.message} type={toast.type} />}
    </main>
  );
}