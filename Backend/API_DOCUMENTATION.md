# QuickCourt API Documentation

## Overview
QuickCourt is a local sports booking platform that enables sports enthusiasts to book local sports facilities and create or join matches with others in their area.

## Base URL
```
http://localhost:8000/api/v1
```

## Authentication
Most endpoints require JWT authentication. Include the access token in the Authorization header:
```
Authorization: Bearer <access_token>
```

## User Roles
- **user**: Regular sports enthusiast
- **owner**: Facility owner
- **admin**: Platform administrator
- **guest**: Guest user (limited access)

---

## 🔐 Authentication Routes

### 1. User Registration
```http
POST /auth/register
```
**Body:**
```json
{
  "fullName": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "profilePic": "https://example.com/avatar.jpg",
  "role": "user"
}
```
**Response:** User created, email verification required

### 2. Send OTP
```http
POST /otp/send
```
**Body:**
```json
{
  "email": "john@example.com"
}
```
**Response:** OTP sent to email

### 3. Verify OTP & Complete Registration
```http
POST /auth/verify-email
```
**Body:**
```json
{
  "email": "john@example.com",
  "otp": "123456"
}
```
**Response:** Email verified, user logged in with tokens

### 4. User Login
```http
POST /auth/login
```
**Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```
**Response:** Access and refresh tokens

### 5. Guest Login
```http
POST /auth/guest-login
```
**Response:** Guest user created and logged in

### 6. Refresh Token
```http
POST /auth/refresh-token
```
**Response:** New access token

### 7. Logout
```http
POST /auth/logout
```
**Headers:** Authorization required
**Response:** User logged out

### 8. Get Current User
```http
GET /auth/me
```
**Headers:** Authorization required
**Response:** Current user details

---

## 🏟️ Venue Routes

### 1. Get All Venues (Public)
```http
GET /venues?page=1&limit=10&search=badminton&sportType=badminton&city=Mumbai&minPrice=100&maxPrice=500
```
**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)
- `search`: Search in name/description
- `sportType`: Filter by sport type
- `city`: Filter by city
- `minPrice`: Minimum price per hour
- `maxPrice`: Maximum price per hour

### 2. Get Venue by ID (Public)
```http
GET /venues/:venueId
```
**Response:** Venue details with courts and reviews

### 3. Create Venue (Owner/Admin)
```http
POST /venues
```
**Headers:** Authorization required
**Body:**
```json
{
  "name": "Sports Complex",
  "sportType": "badminton",
  "description": "Professional badminton courts",
  "address": "123 Sports Street",
  "city": "Mumbai",
  "state": "Maharashtra",
  "lat": 19.0760,
  "lng": 72.8777,
  "pricePerHour": 200,
  "amenities": ["parking", "shower", "changing_room"],
  "operatingHours": {
    "monday": {"open": "06:00", "close": "22:00"},
    "tuesday": {"open": "06:00", "close": "22:00"}
  }
}
```

### 4. Update Venue (Owner/Admin)
```http
PUT /venues/:venueId
```
**Headers:** Authorization required
**Body:** Same as create venue

### 5. Upload Venue Images (Owner/Admin)
```http
POST /venues/:venueId/images
```
**Headers:** Authorization required
**Body:** FormData with images array

### 6. Approve Venue (Admin Only)
```http
PATCH /venues/:venueId/approve
```
**Headers:** Authorization required (Admin)

### 7. Reject Venue (Admin Only)
```http
PATCH /venues/:venueId/reject
```
**Headers:** Authorization required (Admin)

### 8. Get Pending Venues (Admin Only)
```http
GET /venues/admin/pending
```
**Headers:** Authorization required (Admin)

---

## 🏸 Court Routes

### 1. Get Courts by Venue
```http
GET /courts/venue/:venueId
```
**Response:** List of courts for a specific venue

### 2. Create Court (Owner/Admin)
```http
POST /courts
```
**Headers:** Authorization required
**Body:**
```json
{
  "venueId": "venue_id_here",
  "name": "Court 1",
  "sportType": "badminton",
  "pricePerHour": 200,
  "operatingHours": {
    "monday": {"open": "06:00", "close": "22:00"}
  }
}
```

### 3. Update Court (Owner/Admin)
```http
PUT /courts/:courtId
```
**Headers:** Authorization required

### 4. Delete Court (Owner/Admin)
```http
DELETE /courts/:courtId
```
**Headers:** Authorization required

---

## 📅 Availability Routes

### 1. Get Court Availability
```http
GET /availability/court/:courtId?date=2024-01-15
```
**Query Parameters:**
- `date`: Date to check availability

### 2. Set Court Availability (Owner/Admin)
```http
POST /availability/court/:courtId
```
**Headers:** Authorization required
**Body:**
```json
{
  "date": "2024-01-15",
  "startTime": "10:00",
  "endTime": "12:00",
  "isBlocked": false,
  "note": "Available for booking"
}
```

---

## 🎯 Booking Routes

### 1. Create Booking (User)
```http
POST /bookings
```
**Headers:** Authorization required
**Body:**
```json
{
  "courtId": "court_id_here",
  "date": "2024-01-15",
  "startTime": "10:00",
  "endTime": "12:00"
}
```

### 2. Get User Bookings
```http
GET /bookings/my-bookings
```
**Headers:** Authorization required
**Response:** User's booking history

### 3. Cancel Booking
```http
PATCH /bookings/:bookingId/cancel
```
**Headers:** Authorization required

### 4. Get Venue Bookings (Owner/Admin)
```http
GET /bookings/venues/:venueId
```
**Headers:** Authorization required (Owner/Admin)

### 5. Get All Bookings (Admin Only)
```http
GET /bookings/admin/all
```
**Headers:** Authorization required (Admin)

---

## ⭐ Review Routes

### 1. Get Venue Reviews
```http
GET /reviews/venue/:venueId
```
**Response:** All reviews for a specific venue

### 2. Create Review (User)
```http
POST /reviews
```
**Headers:** Authorization required
**Body:**
```json
{
  "venueId": "venue_id_here",
  "rating": 5,
  "comment": "Great facility!"
}
```

### 3. Update Review (User)
```http
PUT /reviews/:reviewId
```
**Headers:** Authorization required

### 4. Delete Review (User/Admin)
```http
DELETE /reviews/:reviewId
```
**Headers:** Authorization required

---

## 🏢 Owner Routes (Facility Owners)

### 1. Get Owner Dashboard Stats
```http
GET /owner/dashboard
```
**Headers:** Authorization required (Owner)
**Response:** KPIs, earnings, trends, peak hours

### 2. Get Owner Venues
```http
GET /owner/venues
```
**Headers:** Authorization required (Owner)

### 3. Get Owner Courts
```http
GET /owner/venues/:venueId/courts
```
**Headers:** Authorization required (Owner)

### 4. Create Court
```http
POST /owner/courts
```
**Headers:** Authorization required (Owner)

### 5. Update Court
```http
PUT /owner/courts/:courtId
```
**Headers:** Authorization required (Owner)

### 6. Delete Court
```http
DELETE /owner/courts/:courtId
```
**Headers:** Authorization required (Owner)

### 7. Manage Court Availability
```http
POST /owner/courts/:courtId/availability
```
**Headers:** Authorization required (Owner)

### 8. Get Owner Bookings
```http
GET /owner/venues/:venueId/bookings?status=booked&date=2024-01-15&page=1&limit=10
```
**Headers:** Authorization required (Owner)

---

## 👑 Admin Routes

### 1. Get Admin Dashboard Stats
```http
GET /admin/dashboard
```
**Headers:** Authorization required (Admin)
**Response:** Global platform statistics

### 2. Get User List
```http
GET /admin/users?role=user&page=1&limit=10
```
**Headers:** Authorization required (Admin)

### 3. Ban/Unban User
```http
PATCH /admin/users/:userId/ban
```
**Headers:** Authorization required (Admin)

### 4. Get User Booking History
```http
GET /admin/users/:userId/bookings
```
**Headers:** Authorization required (Admin)

---

## 📊 Data Models

### User
```json
{
  "_id": "user_id",
  "fullName": "John Doe",
  "email": "john@example.com",
  "profilePic": "avatar_url",
  "role": "user|owner|admin|guest",
  "isVerified": true,
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

### Venue
```json
{
  "_id": "venue_id",
  "owner": "user_id",
  "name": "Sports Complex",
  "sportType": "badminton",
  "description": "Professional courts",
  "address": "123 Sports Street",
  "city": "Mumbai",
  "state": "Maharashtra",
  "lat": 19.0760,
  "lng": 72.8777,
  "pricePerHour": 200,
  "amenities": ["parking", "shower"],
  "operatingHours": {
    "monday": {"open": "06:00", "close": "22:00"}
  },
  "isApproved": true,
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

### Court
```json
{
  "_id": "court_id",
  "venue": "venue_id",
  "name": "Court 1",
  "sportType": "badminton",
  "pricePerHour": 200,
  "operatingHours": {
    "monday": {"open": "06:00", "close": "22:00"}
  },
  "isActive": true,
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

### Booking
```json
{
  "_id": "booking_id",
  "user": "user_id",
  "court": "court_id",
  "date": "2024-01-15",
  "startTime": "10:00",
  "endTime": "12:00",
  "priceTotal": 400,
  "paymentStatus": "paid",
  "status": "booked",
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

### Review
```json
{
  "_id": "review_id",
  "user": "user_id",
  "venue": "venue_id",
  "rating": 5,
  "comment": "Great facility!",
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

---

## 🔧 Error Handling

All endpoints return consistent error responses:

```json
{
  "success": false,
  "message": "Error description",
  "statusCode": 400
}
```

## 📝 Notes

1. **OTP Verification**: Users must verify their email with OTP before they can log in
2. **Role-Based Access**: Different endpoints require different user roles
3. **File Uploads**: Image uploads use Cloudinary for storage
4. **Pagination**: List endpoints support pagination with `page` and `limit` parameters
5. **Search & Filters**: Venue search supports multiple filter options
6. **Real-time Validation**: Booking system prevents double-booking and validates time slots

## 🚀 Getting Started

1. Set up environment variables (MongoDB, JWT secrets, Cloudinary, Email)
2. Install dependencies: `npm install`
3. Start development server: `npm run dev`
4. Access API at: `http://localhost:8000/api/v1` 