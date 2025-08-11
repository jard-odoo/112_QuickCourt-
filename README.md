# **QuickCourt**  
### Local Sports Booking & Community Platform  

QuickCourt is a full-stack platform enabling **sports enthusiasts** to discover and book sports facilities, and allowing **facility owners** to manage venues, courts, and bookings. The application also supports **match creation and joining**, enabling community engagement beyond simple bookings.  

---

## **Table of Contents**
- [Overview](#overview)  
- [Key Features](#key-features)  
- [System Architecture](#system-architecture)  
- [Tech Stack](#tech-stack)  
- [Installation & Setup](#installation--setup)  
- [API Endpoints](#api-endpoints)  
- [Future Enhancements](#future-enhancements)  
- [License](#license)  

---

## **Overview**  

QuickCourt solves the problem of **fragmented local sports booking** by providing a single, user-friendly interface for:  
- Browsing sports venues and courts  
- Real-time booking with availability validation  
- Community match creation and joining  
- Role-based dashboards for **Users**, **Facility Owners**, and **Admins**  

---

## **Key Features**  

### **For Users**
- Role-based authentication (JWT + OTP verification)
- Browse and search venues with **filters** (sport type, price, location, rating)  
- View detailed venue information including amenities, reviews, and operating hours  
- Real-time booking with **double-booking prevention**  
- Manage bookings: view, cancel, and review completed sessions  
- Join or create matches to play with others in the community  

### **For Facility Owners**
- Venue and court management with image uploads (Cloudinary)  
- Flexible pricing, amenities, and operating hours configuration  
- Booking calendar and dashboard KPIs (total bookings, earnings, active courts)  
- Availability management (including blocking for maintenance)  
- Booking trend analytics and peak-hour heatmaps  

### **For Admins**
- Venue approval workflow (approve/reject with comments)  
- Platform-wide analytics (user trends, most active sports, booking volume)  
- User management (search, filter, ban/unban)  
- Moderation of reported venues or reviews  

---

## **System Architecture**
- **Frontend**: React (Vite) + TailwindCSS + DaisyUI  
- **Backend**: Node.js + Express  
- **Database**: MongoDB + Mongoose  
- **Authentication**: JWT (Access + Refresh tokens), OTP verification  
- **Storage**: Cloudinary for image hosting  
- **Optional**: WebSockets/SSE for real-time booking updates  

**Architecture Diagram:**
```
[React Frontend]  <-->  [Express API]  <-->  [MongoDB]
                              |
                         [Cloudinary]
```

---

## **Tech Stack**
| Layer          | Technology |
|----------------|------------|
| Frontend       | React (Vite), TailwindCSS, DaisyUI, Framer Motion |
| Backend        | Node.js, Express.js |
| Database       | MongoDB, Mongoose |
| Auth & Security| JWT, bcrypt, OTP |
| File Storage   | Cloudinary |
| Deployment     | Vercel (Frontend), Render/Heroku (Backend) |

---

## **Installation & Setup**

### **Prerequisites**
- Node.js ≥ 18
- MongoDB Atlas or local MongoDB instance
- Cloudinary account

### **1. Clone the Repository**
```bash
git clone https://github.com/your-username/quickcourt.git
cd quickcourt
```

### **2. Install Dependencies**
```bash
npm install
```

### **3. Configure Environment Variables**
Create a `.env` file in the **backend** folder:
```env
PORT=8000
MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/quickcourt
JWT_SECRET=your_secret_key
REFRESH_TOKEN_SECRET=your_refresh_secret
CLOUDINARY_CLOUD_NAME=xxx
CLOUDINARY_API_KEY=xxx
CLOUDINARY_API_SECRET=xxx
```

### **4. Start Development Servers**
Backend:
```bash
cd backend
npm run dev
```
Frontend:
```bash
cd frontend
npm run dev
```

---

## **API Endpoints**

### **Authentication**
- `POST /auth/register` — Register a new user  
- `POST /auth/login` — Login with email/password  
- `POST /auth/guest-login` — Anonymous guest login  
- `GET /auth/me` — Get current user profile  

### **Venues & Courts**
- `GET /venues` — List & search venues with filters + pagination  
- `POST /venues` — Create venue (Owner/Admin)  
- `GET /courts/venue/:venueId` — Courts in a venue  

### **Bookings**
- `POST /bookings` — Create booking (User)  
- `GET /bookings/my-bookings` — User booking history  
- `PATCH /bookings/:id/cancel` — Cancel a booking  

### **Matches**
- `POST /matches` — Create a match  
- `POST /matches/:id/join` — Join match  
- `POST /matches/:id/leave` — Leave match  

---

## **Future Enhancements**
- Real-time booking updates with WebSockets  
- AI-based venue recommendations based on user activity  
- Payment gateway integration for online payments  
- Push notifications for booking reminders  

---

## **License**
MIT License – You are free to use and modify this project with attribution.
