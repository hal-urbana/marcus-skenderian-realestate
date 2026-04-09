# Marcus Skenderian Real Estate - Rebranding Documentation

## Overview

This document describes the rebranding of the property browsing application from "VroomBrick" to "Marcus Skenderian Real Estate" for Laguna Beach, California market.

## Branding Changes

### Company Information
- **Previous Name**: VroomBrick
- **New Company Name**: Marcus Skenderian Real Estate
- **Market**: Laguna Beach, California
- **Website**: [Compass Profile](https://www.compass.com/realestate/agent/marcus-skendarian/laguna-beach/ca/)

### Brand Colors
- **Primary**: `#004470` (Deep Blue) - Main branding color, used in buttons, badges, and logo
- **Secondary**: `#E63946` (Red/Rose) - Accent color for pricing, likes, and highlights
- **Tertiary**: `#457B9D` (Sky Blue) - Neutral blue for secondary elements
- **Background**: `#0f0f0f` (Almost Black) - Dark background for the app

### Visual Identity
- **Logo**: A diamond/star symbol (✦) in the primary blue color
- **Typography**:
  - Headings: Bold, black/white for high contrast
  - Body: White text with varying opacity for hierarchy
  - Emphasis: Red for pricing, likes, and key actions
- **Style**: Clean, modern, TikTok-style vertical scroll interface with bold typography

## File Changes

### Core Application Files
1. **src/app/page.tsx** (Main browsing experience)
   - Updated title from "VroomBrick" to "Marcus Skenderian"
   - Changed loading text to "Loading Laguna Beach properties"
   - Updated brand colors to match Marcus Skenderian brand
   - Added logo with brand identity
   - Updated source badges to include "Compass" with matching blue color
   - Maintained TikTok-style vertical scroll UI

2. **src/app/layout.tsx** (Root layout)
   - Updated metadata with Marcus Skenderian branding
   - Changed title and description to reflect Laguna Beach real estate
   - Added specific metadata for search engines

3. **src/app/globals.css** (Global styles)
   - Updated color variables to match brand palette
   - Added CSS classes for new buttons and components
   - Maintained TikTok-style card animations

### New Information Pages
4. **src/app/info/page.tsx** (Local Information)
   - Created separate information page showcasing Laguna Beach lifestyle
   - Sections:
     - **Home**: Introduction to Laguna Beach
     - **Events**: Local events and festivals
     - **Culture**: Arts, recreation, and community information
   - Includes links to Marcus's Compass profile

5. **src/app/landing/page.tsx** (Landing/Redirect)
   - Simple redirect page to main app
   - Displays company name with loading animation

### Supporting Files
6. **src/components/Logo.tsx** (Brand component)
   - Reusable logo component with configurable size
   - Supports both with and without link
   - Uses brand colors and typography

7. **app.ico** (Favicon)
   - Simple diamond logo as SVG data URI
   - Consistent with brand identity

## Features

### Core Functionality (Unchanged)
- TikTok-style vertical property scrolling
- Image carousel per property card
- Like/Dislike functionality and user authentication
- Property filters (price, bedroom count)
- Local storage-based session persistence
- Responsive design with dark mode
- Touch-friendly swipe navigation
- Animated interactions (heart pulse, like/dislike)

### Rebranded Features
- **User Interface**: All brand elements updated to Marcus Skenderian identity
- **Loading States**: Explicitly mentions "Laguna Beach" in loading text
- **Filter Bar**: Displays full company name "Marcus Skenderian"
- **Status Pill**: Shows current user's email prefix
- **Exit Points**: Links to /info page with local information
- **End of Feed**: Displays brand and user stats

## Navigation Structure

```
/
├── src/app/
│   ├── page.tsx            → Main property browsing app
│   ├── layout.tsx          → Root layout with metadata
│   ├── globals.css         → Global styles and animations
│   ├── info/
│   │   └── page.tsx        → Laguna Beach lifestyle information
│   ├── landing/
│   │   └── page.tsx        → Redirect to main app
│   └── components/
│       └── Logo.tsx        → Brand logo component
```

## API Integration

### Endpoints
- `/api/listings` - Fetch property listings with filters
- `/api/listings/:id/like` - Like/unlike property
- `/api/listings/:id/dislike` - Dislike property
- `/api/auth/login` - User login
- `/api/auth/register` - User registration

### Source Integration
- Support for 4 listing sources: Zillow, Redfin, Homes.com, Compass
- Each source has a corresponding badge color in the app
- Compass appears as a distinct badge in primary blue (`#004470`)

## Local Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Run production build
npm run build
npm start
```

## Deployment Notes

1. **Environment Variables**
   - Required: `NEXT_PUBLIC_API_URL` (defaults to `http://localhost:3001`)
   - Can be updated for production API endpoint

2. **SEO**
   - Meta tags updated with company name and market
   - OpenGraph tags configured for social sharing
   - Twitter card tags added

3. **Analytics**
   - Current implementation uses local client-storage for user actions
   - May need integration with Google Analytics or similar for production

4. **Assets**
   - All branding is CSS/React-based
   - Logos and icons use no external image dependencies
   - Simple text-based icons for lightweight loading

## Testing Recommendations

- Verify all page loads correctly without 404s
- Test TikTok-style scrolling behavior
- Check like/dislike functionality across all cards
- Verify local storage persistence after refresh
- Confirm filtering works with valid combinations
- Test mobile responsiveness on various screen sizes
- Verify Compass link works in new tab

## Future Enhancements

Potential additions to enhance the Marcus Skenderian brand:

1. **User Profile Page**
   - View saved favorites
   - Set property search preferences
   - View liked/disliked history

2. **Agent Contact**
   - Direct messaging interface
   - Quote requests
   - Schedule property viewings

3. **Local Content**
   - Neighborhood guides
   - Market trends and statistics
   - Local business directory

4. **Performance**
   - Image optimization for property photos
   - Better loading states
   - Offline support with Service Workers

## Contact

- **Compass Profile**: https://www.compass.com/realestate/agent/marcus-skendarian/laguna-beach/ca/
- **Email**: hal@usmlabs.com

## Copyright

© 2026 Marcus Skenderian. All rights reserved.

---

**Last Updated**: 2026-03-05
**Version**: 1.0.0 (Rebranded)