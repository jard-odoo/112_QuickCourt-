# QuickCourt - Venue Posting & Display System Setup

This document provides setup instructions for the refactored venue posting and display system with Cloudinary integration.

## 🚀 Features Implemented

### Backend
- ✅ Venue model with new schema (name, description, location, sports_supported[], price_per_hour, amenities[], photos[])
- ✅ Cloudinary image upload integration with validation (JPG, PNG, WebP)
- ✅ Role-based access control (only "Facility Owner" can post venues)
- ✅ New `/home` endpoint for fetching approved venues
- ✅ Proper error handling and rollback on failed uploads
- ✅ Consistent JSON response structure

### Frontend
- ✅ Venue posting form with photo uploads and previews
- ✅ Home page displaying venues in clean card format
- ✅ Role-based access (only Facility Owners see posting form)
- ✅ Immediate venue display after posting
- ✅ Responsive design with dark/light theme support

## 🛠️ Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- MongoDB
- Cloudinary account

### 1. Backend Setup

#### Install Dependencies
```bash
cd Backend
npm install
```

#### Environment Configuration
Create a `.env` file in the `Backend` directory with:

```env
# Server Configuration
PORT=8000
NODE_ENV=development

# Database
MONGO_URI=mongodb://localhost:27017

# JWT Secrets
ACCESS_TOKEN_SECRET=your_access_token_secret_here
REFRESH_TOKEN_SECRET=your_refresh_token_secret_here

# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

# CORS Configuration
CORS_ORIGIN=http://localhost:5173
FRONTEND_URL=http://localhost:5173
```

#### Start Backend Server
```bash
npm run dev
```

The server will start at `http://localhost:8000`

### 2. Frontend Setup

#### Install Dependencies
```bash
cd Frontend
npm install
```

#### Start Frontend Development Server
```bash
npm run dev
```

The frontend will start at `http://localhost:5173`

## 🔐 User Roles & Access

### Role: "Facility Owner"
- Can post new venues
- Can upload multiple photos (max 10)
- Can edit their own venues
- Sees "Post New Venue" button on home page

### Role: "user" (default)
- Can view all approved venues
- Can book venues
- Cannot post venues

### Role: "admin"
- Can post venues
- Can approve/reject venues
- Full access to all features

## 📡 API Endpoints

### Public Endpoints
- `GET /api/v1/venue/home` - Get approved venues for home page
- `GET /api/v1/venue` - Get all venues with filters
- `GET /api/v1/venue/:id` - Get specific venue details

### Protected Endpoints (Authentication Required)
- `POST /api/v1/venue` - Create new venue (Facility Owner/Admin only)
- `PUT /api/v1/venue/:id` - Update venue (Owner/Admin only)
- `POST /api/v1/venue/:id/images` - Upload additional images

### Admin Only Endpoints
- `PATCH /api/v1/venue/:id/approve` - Approve venue
- `PATCH /api/v1/venue/:id/reject` - Reject venue
- `GET /api/v1/venue/admin/pending` - Get pending venues

## 🖼️ Photo Upload Requirements

- **Formats**: JPG, PNG, WebP
- **Max Size**: 10MB per image
- **Max Count**: 10 images per venue
- **Storage**: Cloudinary (secure URLs stored in database)

## 🎯 Usage Flow

### For Facility Owners:
1. Login with "Facility Owner" role
2. Navigate to home page
3. Click "Post New Venue" button
4. Fill out venue form with photos
5. Submit form
6. Venue appears immediately on home page

### For Users:
1. Login with any role
2. View venues on home page
3. Click "View Details" to see full venue information
4. Use filters to find specific venues

## 🔧 Troubleshooting

### Common Issues:

1. **Photos not uploading**
   - Check Cloudinary credentials in `.env`
   - Verify file format and size
   - Check backend console for errors

2. **Venues not displaying**
   - Verify MongoDB connection
   - Check if venues have `status: "approved"`
   - Verify API endpoint responses

3. **Role access issues**
   - Ensure user has correct role in database
   - Check JWT token validity
   - Verify middleware configuration

### Debug Steps:
1. Check browser console for frontend errors
2. Check backend console for server errors
3. Verify API responses using browser dev tools
4. Check MongoDB for data consistency

## 📁 File Structure

```
Backend/
├── src/
│   ├── controllers/
│   │   └── venue.controller.js    # Venue CRUD operations
│   ├── models/
│   │   └── venue.model.js         # Updated venue schema
│   ├── routes/
│   │   └── venue.routes.js        # Venue API routes
│   ├── utils/
│   │   └── cloudinary.js          # Cloudinary integration
│   └── app.js                     # Main app configuration

Frontend/
├── src/
│   ├── Components/
│   │   ├── VenuePostingForm.jsx   # Venue creation form
│   │   └── HomeVenues.jsx         # Venue display component
│   ├── pages/
│   │   └── UserHomePage/
│   │       ├── UserHome.jsx       # Regular user home
│   │       └── OwnerHome.jsx      # Facility owner home
│   └── App.jsx                    # Main app with routing
```

## 🚀 Deployment Notes

- Ensure Cloudinary credentials are properly set in production
- Set appropriate CORS origins for production domains
- Use strong JWT secrets in production
- Consider implementing image optimization and CDN
- Monitor Cloudinary usage and costs

## 📝 Testing

### Test Venue Creation:
1. Create a user with "Facility Owner" role
2. Login and navigate to `/post-venue`
3. Fill out form with test data and images
4. Submit and verify venue appears on home page

### Test Venue Display:
1. Login with any user account
2. Navigate to `/home`
3. Verify venues are displayed correctly
4. Test filters and search functionality

## 🤝 Contributing

When making changes:
1. Update the venue model if schema changes
2. Ensure API responses maintain consistent structure
3. Test both frontend and backend integration
4. Update this documentation accordingly

---

For additional support, check the main README.md or contact the development team.
