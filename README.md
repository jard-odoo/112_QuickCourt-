# QuickCourt – Sports Venue Booking Platform

## Table of Contents
1. [Introduction](#1-introduction)  
2. [Data Model Architecture](#2-data-model-architecture)  
3. [Product Overview](#3-product-overview)  
   - [Features](#31-features)  
   - [User Interface Samples](#32-user-interface-samples)  
4. [API Documentation](#4-api-documentation)  
5. [Installation & Setup](#5-installation--setup)  
6. [Screenshot Index](#6-screenshot-index)  
7. [License](#7-license)  
8. [Contact](#8-contact)

---

## 1. Introduction

**QuickCourt** is an intuitive sports venue booking platform that connects sports enthusiasts with local venues and facility owners.  
Whether you are a **player** searching for available courts or a **venue owner** managing bookings, QuickCourt delivers a seamless, modern, and responsive experience.

Our mission:  
> To make booking sports venues as easy and fast as ordering a coffee — with powerful tools for venue owners and admins.

---

## 2. Data Model Architecture

Our data model is designed to support high scalability, secure transactions, and flexible integrations.

**Key Highlights:**  
- **User Model** – Manages authentication, profiles, and roles (`player`, `owner`, `admin`).  
- **Venue Model** – Stores venue details, facilities, location, and pricing.  
- **Court Model** – Represents individual courts with availability schedules.  
- **Booking Model** – Handles user bookings, payments, and status tracking.  
- **Court Availability Model** – Optimizes slot management.  
- **Subscription Model** – Supports venue plans and premium features.  
- **Review Model** – Stores feedback and ratings.  
- **Like Model** – Tracks user likes for venues and posts.  
- **Notification Model** – Stores system-generated alerts and messages.

### Data Model Diagram  
![QuickCourt Data Model Diagram](Docs/assets/QuickCourt_Data_Model.png)  
*Visual representation of the database schema showcasing relationships and key entities.*

### Data Model PDF (Download)  
[📄 Download QuickCourt Data Model (PDF)](Docs/assets/QuickCourt_Data_Model.pdf)

---

## 3. Product Overview

QuickCourt bridges the gap between **sports lovers** and **venue managers** by offering an all-in-one platform for browsing, booking, and managing sports facilities.

### 3.1 Features

####  For Players
- Search and filter sports venues by location, sport type, and availability.  
- View detailed venue information with photos, amenities, and pricing.  
- Book courts in real-time with instant confirmation.  
- Receive booking reminders and updates.

####  For Venue Owners
- Manage multiple venues and courts from a unified dashboard.  
- Set custom availability and pricing per court.  
- Track and manage bookings seamlessly.  
- Upload venue photos and highlight amenities.

####  For Admins
- Monitor platform-wide activity and metrics.  
- Manage user roles and permissions with ease.  
- Oversee dispute resolutions and enforce quality checks.

---

### 3.2 User Interface Samples

#### **Landing Page**  
![Landing Page](Docs/assets/landing-page.jpg)  
The landing page welcomes visitors with a clean, modern interface.  
- Location-based search detects your city automatically.  
- Featured sports categories allow instant navigation.  
- A hero section promotes trending venues.

#### **Home Page**  
![Home Page](Docs/assets/home-page.jpg)  
A personalized dashboard tailored for logged-in users.  
- Displays upcoming bookings and quick access actions.  
- Recommends venues based on previous searches.  
- Provides booking history at a glance.

#### **Venue Details Page**  
![Venue Details](Docs/assets/venue-details.jpg)  
An informative venue profile showcasing:  
- High-quality venue images.  
- Amenities and pricing.  
- Court availability schedules.  
- Integrated Google Maps location.

#### **Owner Dashboard**  
![Owner Dashboard](Docs/assets/owner-dashboard.png)  
Designed for venue owners to:  
- Manage courts and bookings.  
- Adjust schedules in real time.  
- Track earnings and booking analytics.

#### **Admin Dashboard**  
![Admin Dashboard](Docs/assets/admin-dashboard.png)  
Provides admins with:  
- Platform-wide monitoring.  
- User management tools.  
- Booking and venue statistics.

---

## 4. API Documentation

### Authentication
- `POST /api/v1/auth/register` – Create a new account.  
- `POST /api/v1/auth/login` – Authenticate user and return JWT.  
- `GET /api/v1/auth/profile` – Fetch logged-in user profile.

### Venues
- `GET /api/v1/venues` – List all venues.  
- `GET /api/v1/venues/:id` – Get detailed venue info.  
- `POST /api/v1/venues` – Add a new venue _(owner/admin)_.  
- `PATCH /api/v1/venues/:id` – Update venue details.

### Bookings
- `POST /api/v1/bookings` – Create a booking.  
- `GET /api/v1/bookings/user` – List all bookings for logged-in user.  
- `PATCH /api/v1/bookings/:id/cancel` – Cancel a booking.

### Admin
- `GET /api/v1/admin/reports` – Get platform reports.  
- `PATCH /api/v1/admin/user/:id` – Manage user roles.

---

## 5. Installation & Setup

### 1️⃣ Clone the Repository
git clone https://github.com/Tushardesaiii/QuickCourt.git
cd QuickCourt

text

### 2️⃣ Install Dependencies
npm install

text

### 3️⃣ Configure Environment Variables

Create a `.env` file in the root directory and add:

MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
CLOUDINARY_URL=your_cloudinary_url

text

### 4️⃣ Run the Development Server
npm run dev

text

---

## 6. Screenshot Index

| Screenshot         | Description                                | Image                                     |
|--------------------|--------------------------------------------|-------------------------------------------|
| **Landing Page**    | Overview of QuickCourt with location-based venue search | ![Landing Page](Docs/assets/landing-page.jpg)          |
| **Home Page**       | Personalized user dashboard                 | ![Home Page](Docs/assets/home-page.jpg)                |
| **Venue Details**   | Venue images, amenities, and booking options | ![Venue Details](Docs/assets/venue-details.jpg)        |
| **Admin Dashboard** | Full platform control for admins            | ![Admin Dashboard](Docs/assets/admin-dashboard.png)    |
| **Owner Dashboard** | Venue and booking management for owners      | ![Owner Dashboard](Docs/assets/owner-dashboard.png)    |

---

## 7. License

This project is licensed under the **MIT License** – you are free to use, modify, and distribute it, provided you include attribution to the original author.

---

## 8. Contact

For inquiries, collaboration, or support, please reach out:

- **Email:** imtushardesai@.com  
  
Thank You Odoo Team
