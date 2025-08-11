// Simple test script to verify venue API endpoints
import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:8000/api/v1/venue';

async function testVenueAPI() {
  console.log('🧪 Testing Venue API Endpoints...\n');

  try {
    // Test 1: Check if API is accessible
    console.log('1️⃣ Testing API accessibility...');
    const testResponse = await fetch(`${BASE_URL}/test`);
    const testData = await testResponse.json();
    console.log('✅ Test endpoint response:', testData);
    console.log('');

    // Test 2: Test home endpoint
    console.log('2️⃣ Testing home endpoint...');
    const homeResponse = await fetch(`${BASE_URL}/home`);
    const homeData = await homeResponse.json();
    console.log('✅ Home endpoint response:', homeData);
    console.log('');

    // Test 3: Test main venues endpoint
    console.log('3️⃣ Testing main venues endpoint...');
    const venuesResponse = await fetch(`${BASE_URL}`);
    const venuesData = await venuesResponse.json();
    console.log('✅ Venues endpoint response:', venuesData);
    console.log('');

    console.log('🎉 All basic API tests passed!');
    console.log('');
    console.log('📝 Next steps:');
    console.log('   - Test venue creation with authentication');
    console.log('   - Verify Cloudinary integration');
    console.log('   - Check database connectivity');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.log('');
    console.log('🔧 Troubleshooting:');
    console.log('   - Make sure backend server is running on port 8000');
    console.log('   - Check if MongoDB is connected');
    console.log('   - Verify all environment variables are set');
  }
}

// Run the test
testVenueAPI();
