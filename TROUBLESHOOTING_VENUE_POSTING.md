# 🚨 Venue Posting Troubleshooting Guide

This guide helps resolve issues with venue posting in the QuickCourt system.

## 🔍 Quick Diagnosis

### 1. Check Backend Server Status
```bash
cd Backend
npm run dev
```
**Expected Output:**
```
✅ MongoDB connected
✅ Server running at http://localhost:8000
```

### 2. Test API Endpoints
```bash
cd Backend
npm run test-api
```
**Expected Output:**
```
🧪 Testing Venue API Endpoints...
✅ Test endpoint response: { message: "Venue API is working!", timestamp: "..." }
✅ Home endpoint response: { success: true, count: 0, data: [] }
✅ Venues endpoint response: { success: true, count: 0, data: [] }
🎉 All basic API tests passed!
```

## 🚨 Common Issues & Solutions

### Issue 1: "Only owners, facility owners, and admins can create venues"

**Symptoms:**
- User gets 403 error when trying to post venue
- Backend logs show "Access denied for role: [user_role]"

**Solutions:**
1. **Check User Role in Database:**
   ```javascript
   // In MongoDB, verify user document has correct role
   db.users.findOne({ email: "user@example.com" })
   // Should show: { role: "owner" } or { role: "Facility Owner" }
   ```

2. **Update User Role:**
   ```javascript
   // Update user to owner role
   db.users.updateOne(
     { email: "user@example.com" },
     { $set: { role: "owner" } }
   )
   ```

3. **Verify Role Check Logic:**
   - Backend accepts: `["owner", "Facility Owner", "admin"]`
   - Check if user role exactly matches one of these values

### Issue 2: "Failed to upload photos"

**Symptoms:**
- Photo upload fails with Cloudinary error
- Backend logs show upload failures

**Solutions:**
1. **Check Cloudinary Environment Variables:**
   ```bash
   # In Backend/.env file
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   ```

2. **Verify Cloudinary Account:**
   - Log into Cloudinary dashboard
   - Check if account is active
   - Verify API credentials

3. **Test Without Photos (Temporary):**
   - Photos are now optional for testing
   - System will use placeholder image if no photos provided

### Issue 3: "Venue not appearing on home page"

**Symptoms:**
- Venue created successfully but doesn't show on `/home`
- Backend logs show venue creation success

**Solutions:**
1. **Check Venue Status:**
   ```javascript
   // In MongoDB, verify venue document
   db.venues.findOne({ name: "Venue Name" })
   // Should show: { status: "approved" }
   ```

2. **Verify Home Endpoint:**
   ```bash
   # Test home endpoint directly
   curl http://localhost:8000/api/v1/venue/home
   ```

3. **Check Frontend Data Fetching:**
   - Open browser dev tools
   - Check Network tab for `/api/v1/venue/home` request
   - Verify response contains the new venue

### Issue 4: "Authentication required"

**Symptoms:**
- User gets 401 error when posting venue
- Backend logs show authentication failure

**Solutions:**
1. **Check JWT Token:**
   - Verify user is logged in
   - Check if token is expired
   - Ensure token is sent in Authorization header

2. **Verify Auth Middleware:**
   - Check if `verifyJWT` middleware is working
   - Verify token secret in environment variables

3. **Test Authentication Flow:**
   ```bash
   # Login first, then try venue creation
   curl -X POST http://localhost:8000/api/v1/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email":"user@example.com","password":"password"}'
   ```

## 🧪 Testing Steps

### Step 1: Basic Backend Test
```bash
cd Backend
npm run test-api
```

### Step 2: Manual API Test
```bash
# Test without authentication
curl http://localhost:8000/api/v1/venue/test

# Test home endpoint
curl http://localhost:8000/api/v1/venue/home
```

### Step 3: Database Check
```bash
# Connect to MongoDB
mongosh
use odoooDB

# Check users
db.users.find({}, {email: 1, role: 1})

# Check venues
db.venues.find({}, {name: 1, status: 1, owner: 1})
```

### Step 4: Frontend Test
1. Open browser to `http://localhost:5173`
2. Login with owner account
3. Navigate to `/post-venue`
4. Fill form and submit
5. Check browser console for errors
6. Verify venue appears on `/home`

## 🔧 Debug Mode

The system now includes extensive debug logging:

1. **Backend Console:**
   - User authentication details
   - Role verification steps
   - Venue creation process
   - Photo upload status

2. **Frontend Console:**
   - API request/response details
   - Form validation errors
   - Navigation state

## 📋 Checklist

- [ ] Backend server running on port 8000
- [ ] MongoDB connected and accessible
- [ ] Cloudinary credentials configured
- [ ] User has correct role (`owner`, `Facility Owner`, or `admin`)
- [ ] JWT token valid and not expired
- [ ] API endpoints responding correctly
- [ ] Frontend can access backend API
- [ ] Venue form submits successfully
- [ ] Venue appears on home page

## 🆘 Still Having Issues?

1. **Check Backend Logs:**
   - Look for error messages
   - Verify debug output
   - Check MongoDB connection

2. **Check Frontend Console:**
   - Look for JavaScript errors
   - Check network requests
   - Verify authentication state

3. **Database Verification:**
   - Confirm user exists with correct role
   - Verify venue documents are created
   - Check for any validation errors

4. **Environment Variables:**
   - All required variables set
   - No typos in values
   - Correct database connection string

---

**Remember:** The system now auto-approves all venues and accepts any owner-related role. Photos are optional for testing purposes.
