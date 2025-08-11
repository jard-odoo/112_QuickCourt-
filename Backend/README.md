# QuickCourt Backend

A comprehensive backend API for the QuickCourt local sports booking platform.

## 🚀 Features

### User Management
- **User Registration** with email OTP verification
- **Role-based Authentication** (User, Owner, Admin, Guest)
- **JWT-based Authentication** with refresh tokens
- **Profile Management** with avatar uploads

### Venue Management
- **Venue CRUD Operations** with approval workflow
- **Multi-image Support** via Cloudinary
- **Search & Filtering** by location, sport type, price
- **Amenities & Operating Hours** management

### Court Management
- **Court CRUD Operations** for facility owners
- **Sport Type Support** (badminton, tennis, basketball, etc.)
- **Individual Pricing** per court
- **Operating Hours** per court

### Booking System
- **Real-time Availability** checking
- **Conflict Prevention** (no double bookings)
- **Time Slot Management** with blocking capabilities
- **Payment Status** tracking

### Review System
- **Rating & Comments** for venues
- **One Review Per User** per venue
- **Average Rating** calculations

### Admin Dashboard
- **Global Statistics** and KPIs
- **User Management** with ban/unban capabilities
- **Venue Approval** workflow
- **Platform Analytics**

### Owner Dashboard
- **Facility KPIs** and earnings
- **Booking Trends** and peak hours
- **Court Management** tools
- **Revenue Analytics**

## 🛠️ Tech Stack

- **Runtime**: Node.js with ES6 modules
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT with bcrypt
- **File Upload**: Multer + Cloudinary
- **Email**: Nodemailer for OTP verification
- **Validation**: Built-in validation with custom error handling
- **Pagination**: Custom pagination implementation

## 📋 Prerequisites

- Node.js (v16 or higher)
- MongoDB (v5 or higher)
- npm or yarn package manager

## 🔧 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   Create a `.env` file in the root directory with the following variables:
   ```env
   # Server Configuration
   PORT=8000
   NODE_ENV=development
   
   # MongoDB Configuration
   MONGO_URI=mongodb://localhost:27017
   DB_NAME=quickcourt
   
   # JWT Configuration
   ACCESS_TOKEN_SECRET=your_access_token_secret_here
   REFRESH_TOKEN_SECRET=your_refresh_token_secret_here
   
   # CORS Configuration
   CORS_ORIGIN=http://localhost:5173
   FRONTEND_URL=http://localhost:5173
   
   # Cloudinary Configuration
   CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
   CLOUDINARY_API_KEY=your_cloudinary_api_key
   CLOUDINARY_API_SECRET=your_cloudinary_api_secret
   
   # Email Configuration
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_email_app_password
   ```

4. **Start the server**
   ```bash
   # Development mode with nodemon
   npm run dev
   
   # Production mode
   npm start
   ```

## 🗄️ Database Schema

### User Model
- Basic info (name, email, password)
- Role-based access control
- Email verification status
- Profile picture support
- Notification system

### Venue Model
- Owner reference
- Location details (address, coordinates)
- Sport type and pricing
- Amenities and operating hours
- Approval status
- Image gallery

### Court Model
- Venue reference
- Individual pricing
- Sport type specification
- Operating hours
- Active status

### Booking Model
- User and court references
- Date and time slots
- Price calculation
- Payment and booking status
- Conflict prevention

### Review Model
- User and venue references
- Rating (1-5 stars)
- Comment system
- One review per user per venue

### OTP Model
- Email verification
- 6-digit codes
- 5-minute expiration
- Single-use validation

## 🔐 API Endpoints

### Authentication
- `POST /api/v1/auth/register` - User registration
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/verify-email` - Complete registration with OTP
- `POST /api/v1/auth/logout` - User logout
- `GET /api/v1/auth/me` - Get current user

### OTP Verification
- `POST /api/v1/otp/send` - Send verification OTP
- `POST /api/v1/otp/verify` - Verify OTP
- `POST /api/v1/otp/resend` - Resend OTP

### Venues
- `GET /api/v1/venues` - List venues (public)
- `GET /api/v1/venues/:id` - Get venue details
- `POST /api/v1/venues` - Create venue (owner/admin)
- `PUT /api/v1/venues/:id` - Update venue
- `POST /api/v1/venues/:id/images` - Upload images

### Courts
- `GET /api/v1/courts/venue/:venueId` - List venue courts
- `POST /api/v1/courts` - Create court (owner/admin)
- `PUT /api/v1/courts/:id` - Update court
- `DELETE /api/v1/courts/:id` - Delete court

### Bookings
- `POST /api/v1/bookings` - Create booking (user)
- `GET /api/v1/bookings/my-bookings` - User bookings
- `PATCH /api/v1/bookings/:id/cancel` - Cancel booking
- `GET /api/v1/bookings/venues/:venueId` - Venue bookings (owner)

### Reviews
- `GET /api/v1/reviews/venue/:venueId` - Venue reviews
- `POST /api/v1/reviews` - Create review (user)
- `PUT /api/v1/reviews/:id` - Update review
- `DELETE /api/v1/reviews/:id` - Delete review

### Owner Dashboard
- `GET /api/v1/owner/dashboard` - Owner KPIs and stats
- `GET /api/v1/owner/venues` - Owner venues
- `GET /api/v1/owner/venues/:id/courts` - Venue courts
- `POST /api/v1/owner/courts` - Create court
- `POST /api/v1/owner/courts/:id/availability` - Manage availability

### Admin Dashboard
- `GET /api/v1/admin/dashboard` - Platform statistics
- `GET /api/v1/admin/users` - User management
- `PATCH /api/v1/admin/users/:id/ban` - Ban/unban users
- `GET /api/v1/admin/users/:id/bookings` - User booking history

## 🔒 Security Features

- **JWT Authentication** with secure token handling
- **Password Hashing** using bcrypt
- **Role-based Access Control** (RBAC)
- **Input Validation** and sanitization
- **CORS Protection** with configurable origins
- **Rate Limiting** (can be added)
- **SQL Injection Prevention** (MongoDB + Mongoose)

## 📊 Performance Features

- **Database Indexing** for optimal queries
- **Pagination** for large datasets
- **Efficient Aggregations** for analytics
- **Image Optimization** via Cloudinary
- **Caching Ready** (Redis can be integrated)

## 🧪 Testing

```bash
# Run tests (when implemented)
npm test

# Run tests with coverage
npm run test:coverage
```

## 📝 API Documentation

Complete API documentation is available in `API_DOCUMENTATION.md`

## 🚀 Deployment

### Production Checklist
- [ ] Set `NODE_ENV=production`
- [ ] Use strong JWT secrets
- [ ] Configure production MongoDB
- [ ] Set up proper CORS origins
- [ ] Configure Cloudinary production settings
- [ ] Set up email service credentials
- [ ] Enable HTTPS
- [ ] Set up monitoring and logging

### Docker Deployment
```bash
# Build image
docker build -t quickcourt-backend .

# Run container
docker run -p 8000:8000 --env-file .env quickcourt-backend
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the ISC License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the API documentation

## 🔄 Changelog

### v1.0.0
- Initial release
- Complete user management system
- Venue and court management
- Booking system with conflict prevention
- Review and rating system
- Admin and owner dashboards
- OTP email verification
- Role-based access control 