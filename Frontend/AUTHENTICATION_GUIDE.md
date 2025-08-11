# Authentication System Guide

## Overview
This guide explains the authentication system improvements that prevent automatic logouts and ensure users stay logged in for extended periods.

## Key Improvements Made

### 1. Automatic Token Refresh
- **Access Token Expiration**: Increased from 15 minutes to 1 hour
- **Refresh Token Expiration**: 7 days (unchanged)
- **Proactive Refresh**: Tokens are refreshed every 50 minutes automatically
- **Reactive Refresh**: Tokens are refreshed when API calls return 401 errors

### 2. Token Storage
- **Access Token**: Stored in localStorage
- **Refresh Token**: Stored in localStorage
- **Automatic Cleanup**: Both tokens are cleared on logout or refresh failure

### 3. Axios Interceptors
- **Request Interceptor**: Automatically adds access token to all requests
- **Response Interceptor**: Handles 401 errors by attempting token refresh

## How It Works

### Login Flow
1. User logs in with email/password
2. Backend returns access token (1 hour) and refresh token (7 days)
3. Both tokens are stored in localStorage
4. User is authenticated and can access protected routes

### Automatic Refresh Flow
1. **Proactive**: Every 50 minutes, system automatically refreshes tokens
2. **Reactive**: When any API call returns 401, system attempts token refresh
3. If refresh succeeds, original request is retried automatically
4. If refresh fails, user is redirected to login

### Token Refresh Process
1. System detects expired access token (401 error)
2. Retrieves refresh token from localStorage
3. Calls `/api/v1/auth/refresh-token` endpoint
4. Backend validates refresh token and issues new tokens
5. New tokens are stored in localStorage
6. Original failed request is retried with new access token

## Testing the System

### Manual Testing
1. Navigate to `/test` page
2. View current token information
3. Use "Manual Token Refresh" button to test refresh functionality
4. Monitor token expiration times

### Automatic Testing
1. Login to the application
2. Wait for access token to expire (1 hour)
3. Continue using the application normally
4. System should refresh tokens automatically without interruption

## Security Features

### Token Security
- Access tokens expire after 1 hour
- Refresh tokens expire after 7 days
- Tokens are stored in localStorage (consider httpOnly cookies for production)
- Failed refresh attempts clear all tokens

### Error Handling
- Graceful handling of expired tokens
- Automatic logout on refresh failure
- Clear error messages for debugging

## Configuration

### Backend Environment Variables
```env
ACCESS_TOKEN_SECRET=your_access_token_secret
REFRESH_TOKEN_SECRET=your_refresh_token_secret
```

### Frontend Environment Variables
```env
VITE_API_BASE_URL=http://localhost:8000
```

## Troubleshooting

### Common Issues

1. **User still getting logged out**
   - Check if refresh token is being stored properly
   - Verify backend refresh token endpoint is working
   - Check browser console for error messages

2. **Infinite refresh loops**
   - Ensure refresh token endpoint is not protected by auth middleware
   - Check that refresh token is valid and not expired

3. **Tokens not being stored**
   - Verify localStorage is available in browser
   - Check if login/signup responses include both tokens

### Debug Information
- Check browser console for `[Auth]` and `[Axios]` log messages
- Use the `/test` page to monitor token status
- Verify token expiration times in browser dev tools

## Future Improvements

1. **HttpOnly Cookies**: Consider using httpOnly cookies for better security
2. **Token Rotation**: Implement refresh token rotation for enhanced security
3. **Remember Me**: Add option to extend session duration
4. **Multi-device Sessions**: Handle multiple device logins

## Files Modified

### Frontend
- `src/axios.js` - Added response interceptor for automatic token refresh
- `src/context/AuthContex.jsx` - Added proactive token refresh and refresh token storage
- `src/pages/Test.jsx` - Added token monitoring and testing interface

### Backend
- `src/models/user.model.js` - Increased access token expiration to 1 hour

## API Endpoints

### Authentication Endpoints
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/register` - User registration
- `POST /api/v1/auth/logout` - User logout
- `POST /api/v1/auth/refresh-token` - Refresh access token
- `GET /api/v1/auth/me` - Get current user

### Response Format
```json
{
  "success": true,
  "user": { /* user object */ },
  "accessToken": "jwt_token",
  "refreshToken": "jwt_token",
  "message": "Success message"
}
``` 