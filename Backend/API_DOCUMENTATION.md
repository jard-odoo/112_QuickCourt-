# QuickCourt Venue API Documentation

## Base URL
```
http://localhost:8000/api/v1/venues
```

## Authentication
Most endpoints require a valid JWT token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

## Endpoints

### 1. Get All Venues (Public)
**GET** `/api/v1/venues`

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `search` (optional): Search in name and description
- `sportType` (optional): Filter by sport type
- `city` (optional): Filter by city
- `state` (optional): Filter by state
- `minPrice` (optional): Minimum price per hour
- `maxPrice` (optional): Maximum price per hour
- `isApproved` (optional): Filter by approval status (default: true)

**Example:**
```bash
GET /api/v1/venues?page=1&limit=5&sportType=basketball&city=New York&minPrice=20&maxPrice=100
```

**Response:**
```json
{
  "success": true,
  "data": {
    "venues": [
      {
        "_id": "venue_id",
        "name": "Downtown Basketball Court",
        "sportType": "basketball",
        "description": "Professional basketball court in downtown area",
        "address": "123 Main St",
        "city": "New York",
        "state": "NY",
        "lat": 40.7128,
        "lng": -74.0060,
        "pricePerHour": 50,
        "imageUrl": "https://example.com/image.jpg",
        "isApproved": true,
        "owner": {
          "_id": "owner_id",
          "fullName": "John Doe",
          "email": "john@example.com"
        },
        "createdAt": "2024-01-01T00:00:00.000Z",
        "updatedAt": "2024-01-01T00:00:00.000Z"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 5,
      "total": 50,
      "hasNext": true,
      "hasPrev": false
    }
  },
  "message": "Venues fetched successfully"
}
```

### 2. Get Venue by ID (Public)
**GET** `/api/v1/venues/:venueId`

**Example:**
```bash
GET /api/v1/venues/64f1a2b3c4d5e6f7g8h9i0j1
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "venue_id",
    "name": "Downtown Basketball Court",
    "sportType": "basketball",
    "description": "Professional basketball court in downtown area",
    "address": "123 Main St",
    "city": "New York",
    "state": "NY",
    "lat": 40.7128,
    "lng": -74.0060,
    "pricePerHour": 50,
    "imageUrl": "https://example.com/image.jpg",
    "isApproved": true,
    "owner": {
      "_id": "owner_id",
      "fullName": "John Doe",
      "email": "john@example.com"
    },
    "courts": [
      {
        "_id": "court_id",
        "name": "Court 1",
        "pricePerHour": 50
      }
    ],
    "reviews": [
      {
        "_id": "review_id",
        "rating": 5,
        "comment": "Great court!",
        "user": {
          "_id": "user_id",
          "fullName": "Jane Smith"
        },
        "createdAt": "2024-01-01T00:00:00.000Z"
      }
    ],
    "images": [
      {
        "_id": "image_id",
        "imageUrl": "https://example.com/image1.jpg",
        "uploadedAt": "2024-01-01T00:00:00.000Z"
      }
    ],
    "avgRating": 4.5,
    "reviewCount": 10,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  },
  "message": "Venue details fetched successfully"
}
```

### 3. Create Venue (Owner/Admin Only)
**POST** `/api/v1/venues`

**Headers:**
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

**Body:**
```json
{
  "name": "Downtown Basketball Court",
  "sportType": "basketball",
  "description": "Professional basketball court in downtown area",
  "address": "123 Main St",
  "city": "New York",
  "state": "NY",
  "lat": 40.7128,
  "lng": -74.0060,
  "pricePerHour": 50,
  "imageUrl": "https://example.com/image.jpg"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "venue_id",
    "name": "Downtown Basketball Court",
    "sportType": "basketball",
    "description": "Professional basketball court in downtown area",
    "address": "123 Main St",
    "city": "New York",
    "state": "NY",
    "lat": 40.7128,
    "lng": -74.0060,
    "pricePerHour": 50,
    "imageUrl": "https://example.com/image.jpg",
    "isApproved": false,
    "owner": {
      "_id": "owner_id",
      "fullName": "John Doe",
      "email": "john@example.com"
    },
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  },
  "message": "Venue created successfully"
}
```

### 4. Update Venue (Owner/Admin Only)
**PUT** `/api/v1/venues/:venueId`

**Headers:**
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

**Body:**
```json
{
  "name": "Updated Court Name",
  "pricePerHour": 60
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "venue_id",
    "name": "Updated Court Name",
    "sportType": "basketball",
    "description": "Professional basketball court in downtown area",
    "address": "123 Main St",
    "city": "New York",
    "state": "NY",
    "lat": 40.7128,
    "lng": -74.0060,
    "pricePerHour": 60,
    "imageUrl": "https://example.com/image.jpg",
    "isApproved": false,
    "owner": {
      "_id": "owner_id",
      "fullName": "John Doe",
      "email": "john@example.com"
    },
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  },
  "message": "Venue updated successfully"
}
```

### 5. Upload Venue Images (Owner/Admin Only)
**POST** `/api/v1/venues/:venueId/images`

**Headers:**
```
Authorization: Bearer <jwt_token>
Content-Type: multipart/form-data
```

**Body:**
```
images: [file1, file2, file3] (max 10 images, 10MB each)
```

**Response:**
```json
{
  "success": true,
  "data": {
    "images": [
      {
        "_id": "image_id",
        "venue": "venue_id",
        "imageUrl": "https://res.cloudinary.com/example/image1.jpg",
        "uploadedAt": "2024-01-01T00:00:00.000Z"
      }
    ]
  },
  "message": "3 images uploaded successfully"
}
```

### 6. Approve Venue (Admin Only)
**PATCH** `/api/v1/venues/:venueId/approve`

**Headers:**
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

**Body:**
```json
{
  "note": "Venue meets all requirements"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "venue_id",
    "name": "Downtown Basketball Court",
    "isApproved": true
  },
  "message": "Venue approved successfully"
}
```

### 7. Reject Venue (Admin Only)
**PATCH** `/api/v1/venues/:venueId/reject`

**Headers:**
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

**Body:**
```json
{
  "note": "Venue does not meet safety standards"
}
```

**Response:**
```json
{
  "success": true,
  "data": {},
  "message": "Venue rejected successfully"
}
```

### 8. Get Pending Venues (Admin Only)
**GET** `/api/v1/venues/admin/pending`

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)

**Response:**
```json
{
  "success": true,
  "data": {
    "venues": [
      {
        "_id": "venue_id",
        "name": "Downtown Basketball Court",
        "sportType": "basketball",
        "description": "Professional basketball court in downtown area",
        "address": "123 Main St",
        "city": "New York",
        "state": "NY",
        "lat": 40.7128,
        "lng": -74.0060,
        "pricePerHour": 50,
        "imageUrl": "https://example.com/image.jpg",
        "isApproved": false,
        "owner": {
          "_id": "owner_id",
          "fullName": "John Doe",
          "email": "john@example.com"
        },
        "createdAt": "2024-01-01T00:00:00.000Z",
        "updatedAt": "2024-01-01T00:00:00.000Z"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 2,
      "total": 15,
      "hasNext": true,
      "hasPrev": false
    }
  },
  "message": "Pending venues fetched successfully"
}
```

## Error Responses

All endpoints return consistent error responses:

```json
{
  "success": false,
  "message": "Error message",
  "errors": [
    {
      "field": "fieldName",
      "message": "Field-specific error message"
    }
  ]
}
```

## Common HTTP Status Codes

- `200`: Success
- `201`: Created
- `400`: Bad Request
- `401`: Unauthorized
- `403`: Forbidden
- `404`: Not Found
- `500`: Internal Server Error

## Sport Types

Available sport types for venues:
- basketball
- tennis
- badminton
- volleyball
- soccer
- cricket
- baseball
- football
- rugby
- hockey
- other

## File Upload Limits

- Maximum file size: 10MB per image
- Maximum images per upload: 10
- Supported formats: JPG, PNG, GIF, WebP
- Images are automatically uploaded to Cloudinary and local files are cleaned up 