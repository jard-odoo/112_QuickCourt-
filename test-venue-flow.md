# 🧪 Testing the New Venue Flow

This guide will help you test the complete venue posting and viewing flow.

## 🚀 Quick Start

### 1. Start Backend Server
```bash
cd Backend
npm run dev
```

**Expected Output:**
```
✅ MongoDB connected
✅ Server running at http://localhost:8000
```

### 2. Start Frontend
```bash
cd Frontend
npm run dev
```

**Expected Output:**
```
✅ Vite dev server running at http://localhost:5173
```

## 🔄 Complete Flow Testing

### Step 1: Login as Facility Owner
1. Go to `http://localhost:5173/login`
2. Login with a user that has "owner" or "Facility Owner" role
3. You should be redirected to `/home`

### Step 2: Post a New Venue
1. On the home page, click "Post New Venue" button
2. Fill out the form:
   - **Name**: "Test Sports Complex"
   - **Description**: "A modern sports facility with multiple courts"
   - **Location**: "Mumbai, Maharashtra"
   - **Sports Supported**: Select at least one sport (e.g., Basketball, Tennis)
   - **Price per Hour**: 500
   - **Amenities**: Select a few (e.g., Parking, WiFi)
   - **Photos**: Upload 1-2 images (optional)
3. Click "Post Venue"
4. You should see a success toast and be redirected to `/home`

### Step 3: View Venues on Home Page
1. On `/home`, you should see your newly posted venue
2. The venue should appear with:
   - Venue image
   - Name: "Test Sports Complex"
   - Location: "Mumbai, Maharashtra"
   - Sports: "Basketball, Tennis"
   - Price: "₹500/hr"
   - "View Details" button

### Step 4: View Venue Details
1. Click "View Details" on your venue
2. You should be taken to `/venue/{venueId}`
3. The page should show:
   - Large venue image with navigation arrows
   - Complete venue information
   - Sports supported
   - Amenities with icons
   - Owner information
   - "Book Now" button

### Step 5: Book the Venue
1. Click "Book Now" button
2. You should be taken to `/booking/{venueId}`
3. Fill out the booking form:
   - **Date**: Select today or tomorrow
   - **Start Time**: Select a time (e.g., 10:00)
   - **End Time**: Select a time (e.g., 11:00)
   - **Duration**: Select 1 hour
4. Click "Confirm Booking"
5. You should see a success message and be redirected to `/mybookings`

### Step 6: View Booking Confirmation
1. On `/mybookings`, you should see:
   - Success message with checkmark
   - Booking summary
   - Next steps
   - Action buttons

## 🔍 Debugging Tips

### If Venues Don't Appear
1. Check browser console for errors
2. Check backend console for API errors
3. Verify MongoDB connection
4. Check if venue status is "approved"

### If "View Details" Button Doesn't Work
1. Check browser console for routing errors
2. Verify the venue ID in the URL
3. Check if the venue exists in the database

### If Booking Page Doesn't Load
1. Check if you're logged in
2. Verify the venue ID parameter
3. Check backend API response

## 📱 Testing Different User Roles

### As Regular User
1. Login with a regular user account
2. You should see venues but no "Post New Venue" button
3. You can view details and book venues

### As Facility Owner
1. Login with an owner account
2. You should see "Post New Venue" button
3. You can post, view, and manage your venues

## 🎯 Expected Results

✅ **Venue Posting**: Owners can post venues with photos
✅ **Venue Display**: Venues appear immediately on home page
✅ **Detail View**: Clicking "View Details" shows comprehensive venue info
✅ **Booking Flow**: Users can book venues and see confirmation
✅ **Responsive Design**: Works on mobile and desktop
✅ **Dark/Light Theme**: Theme switching works throughout

## 🚨 Common Issues & Solutions

### Issue: "Only owners can create venues" error
**Solution**: Check user role in database, should be "owner" or "Facility Owner"

### Issue: Photos not uploading
**Solution**: Check Cloudinary configuration in backend `.env` file

### Issue: Venues not showing on home page
**Solution**: Check if venues have `status: "approved"` in database

### Issue: Routing errors
**Solution**: Verify all routes are properly configured in `App.jsx`

## 🎉 Success Criteria

The system is working correctly when:
1. ✅ Facility owners can post venues
2. ✅ Venues appear immediately on home page
3. ✅ Users can view detailed venue information
4. ✅ Users can book venues
5. ✅ Booking confirmation works
6. ✅ All pages are responsive and themed

---

**Happy Testing! 🚀**
