require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Mock data
const mockListings = [
  {
    _id: "1",
    title: "Pebble Beach Estate",
    address: "123 Coastal Way",
    city: "Laguna Beach",
    state: "CA",
    zip: 92651,
    price: 4850000,
    bedrooms: 4,
    bathrooms: 3.5,
    sqft: 3250,
    type: "sale",
    description: "Stunning oceanfront estate with private pebble beach access and panoramic Pacific Ocean views. Features a gourmet kitchen, wine cellar, infinity-edge pool, and outdoor living spaces designed for al fresco dining.",
    images: [
      "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&q=80",
      "https://images.unsplash.com/photo-1600596542815-22b05a7d7e53?w=800&q=80",
      "https://images.unsplash.com/photo-1600573472591-ee69810781f7?w=800&q=80",
      "https://images.unsplash.com/photo-1600607686527-6fb886090705?w=800&q=80",
    ],
    source: "MLS",
    sourceUrl: "https://example.com/listing/1",
    neighborhood: "Pebble Beach",
    likes: 1247,
    dislikes: 23,
    views: 9834,
    status: "active"
  },
  {
    _id: "2",
    title: "South Coast Drive Estate",
    address: "456 Ocean Views Blvd",
    city: "Laguna Beach",
    state: "CA",
    zip: 92651,
    price: 3280000,
    bedrooms: 4,
    bathrooms: 3,
    sqft: 2850,
    type: "sale",
    description: "Elegant hillside estate with spectacular city and ocean views. Open concept living with floor-to-ceiling windows, chef's kitchen, multiple outdoor patios, and direct beach access.",
    images: [
      "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800&q=80",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80",
      "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=800&q=80",
      "https://images.unsplash.com/photo-1600607686567-8bf50808f877?w=800&q=80",
    ],
    source: "Zillow",
    sourceUrl: "https://example.com/listing/2",
    neighborhood: "South Coast",
    likes: 892,
    dislikes: 12,
    views: 7543,
    status: "active"
  },
  {
    _id: "3",
    title: "Emerald Coast Villa",
    address: "789 Pebble Beach Rd",
    city: "Laguna Beach",
    state: "CA",
    zip: 92651,
    price: 24500,
    type: "rent",
    bedrooms: 4,
    bathrooms: 2.5,
    sqft: 2100,
    description: "Luxury coastal villa available for long-term rent. Features modern amenities including hot tub, rooftop deck with ocean views, updated kitchen, and two-car garage. Perfect for beach lovers.",
    images: [
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80",
      "https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=800&q=80",
      "https://images.unsplash.com/photo-1600566752831-5425662e0c8e?w=800&q=80",
    ],
    source: "Airbnb",
    sourceUrl: "https://example.com/listing/3",
    neighborhood: "Emerald Coast",
    likes: 657,
    dislikes: 8,
    views: 5123,
    status: "active"
  },
  {
    _id: "4",
    title: "Dana Point Coastal Home",
    address: "321 Blue Pacific Way",
    city: "Laguna Beach",
    state: "CA",
    zip: 92651,
    price: 1890000,
    bedrooms: 3,
    bathrooms: 2.5,
    sqft: 1850,
    type: "sale",
    description: "Charming coastal home designed for relaxed living. Updated kitchen and bathrooms, private backyard oasis with fountain, hardwood floors, and breathtaking sunset views.",
    images: [
      "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=800&q=80",
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80",
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80",
      "https://images.unsplash.com/photo-1560185007-cde436f6a4d0?w=800&q=80",
    ],
    source: "Realtor.com",
    sourceUrl: "https://example.com/listing/4",
    neighborhood: "Dana Point",
    likes: 423,
    dislikes: 15,
    views: 3892,
    status: "active"
  },
];

const mockUsers = [
  {
    id: "1",
    email: "marcus@example.com",
    role: "agent",
    likedListings: ["1", "2"],
    dislikedListings: [],
    preferences: {
      minPrice: 800000,
      maxPrice: 6000000,
      minBeds: 2,
      propertyTypes: ["sale", "rent"]
    }
  }
];

// Routes
app.get('/api/listings', (req, res) => {
  const { page = '1', limit = '15', type, minPrice, maxPrice, minBeds } = req.query;

  let filtered = [...mockListings];

  // Apply filters
  if (type) {
    filtered = filtered.filter(l => l.type === type);
  }
  if (minPrice) {
    filtered = filtered.filter(l => l.price >= Number(minPrice));
  }
  if (maxPrice) {
    filtered = filtered.filter(l => l.price <= Number(maxPrice));
  }
  if (minBeds) {
    filtered = filtered.filter(l => l.bedrooms >= Number(minBeds));
  }

  const pageNum = Number(page);
  const itemsPerPage = Number(limit);
  const startIndex = (pageNum - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;

  const paginatedListings = filtered.slice(startIndex, endIndex);

  const totalPages = Math.ceil(filtered.length / itemsPerPage);

  res.json({
    listings: paginatedListings,
    pagination: {
      page: pageNum,
      pages: totalPages,
      total: filtered.length
    }
  });
});

app.get('/api/listings/:id', (req, res) => {
  const listing = mockListings.find(l => l._id === req.params.id);
  if (listing) {
    res.json(listing);
  } else {
    res.status(404).json({ error: 'Listing not found' });
  }
});

app.post('/api/listings/:id/like', (req, res) => {
  const listingId = req.params.id;
  const action = req.body.action; // 'liked' or 'disliked'

  const listing = mockListings.find(l => l._id === listingId);
  if (!listing) {
    return res.status(404).json({ error: 'Listing not found' });
  }

  let updatedListing = { ...listing };
  let newAction = action;

  // Update the listing stats
  if (action === 'liked') {
    updatedListing.likes = listing.likes + 1;
    updatedListing.dislikes = Math.max(0, listing.dislikes - 1);
  } else {
    updatedListing.likes = Math.max(0, listing.likes - 1);
    updatedListing.dislikes = listing.dislikes + 1;
    newAction = 'disliked';
  }

  res.json({ listing: updatedListing, action: newAction });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;

  // Simple mock authentication
  if (email && password) {
    const user = mockUsers.find(u => u.email === email);
    if (user) {
      res.json({
        token: 'mock-jwt-token-' + Date.now(),
        user: user
      });
    } else {
      // Create new user for demo
      const newUser = {
        id: String(mockUsers.length + 1),
        email: email,
        role: 'user',
        likedListings: [],
        dislikedListings: [],
        preferences: {
          minPrice: 500000,
          maxPrice: 10000000,
          minBeds: 1,
          propertyTypes: ["sale"]
        }
      };
      mockUsers.push(newUser);
      res.json({
        token: 'mock-jwt-token-' + Date.now(),
        user: newUser
      });
    }
  } else {
    res.status(400).json({ error: 'Invalid credentials' });
  }
});

app.post('/api/auth/register', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }

  // Check if user exists
  const exists = mockUsers.find(u => u.email === email);
  if (exists) {
    return res.status(400).json({ error: 'User already exists' });
  }

  // Create new user
  const newUser = {
    id: String(mockUsers.length + 1),
    email: email,
    role: 'user',
    likedListings: [],
    dislikedListings: [],
    preferences: {
      minPrice: 500000,
      maxPrice: 10000000,
      minBeds: 1,
      propertyTypes: ["sale"]
    }
  };

  mockUsers.push(newUser);

  res.json({
    token: 'mock-jwt-token-' + Date.now(),
    user: newUser
  });
});

app.listen(PORT, () => {
  console.log(`API Server running on port ${PORT}`);
});