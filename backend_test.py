#!/usr/bin/env python3

import requests
import sys
import json
from datetime import datetime, timedelta
from typing import Dict, Any, Optional

class OffbeatPackersAPITester:
    def __init__(self, base_url="https://skydock-portal.preview.emergentagent.com"):
        self.base_url = base_url
        self.token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []
        self.user_id = None

    def log_test(self, name: str, success: bool, details: str = "", response_data: Any = None):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
        
        result = {
            "test_name": name,
            "success": success,
            "details": details,
            "response_data": response_data,
            "timestamp": datetime.now().isoformat()
        }
        self.test_results.append(result)
        
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} - {name}")
        if details:
            print(f"    {details}")
        if not success and response_data:
            print(f"    Response: {response_data}")

    def make_request(self, method: str, endpoint: str, data: Optional[Dict] = None, 
                    expected_status: int = 200, auth_required: bool = False) -> tuple:
        """Make HTTP request and return success status and response"""
        url = f"{self.base_url}/api/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        if auth_required and self.token:
            headers['Authorization'] = f'Bearer {self.token}'

        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=30)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=30)
            else:
                return False, {"error": f"Unsupported method: {method}"}

            success = response.status_code == expected_status
            try:
                response_data = response.json()
            except:
                response_data = {"status_code": response.status_code, "text": response.text[:200]}

            return success, response_data

        except requests.exceptions.RequestException as e:
            return False, {"error": str(e)}

    def test_health_endpoints(self):
        """Test basic health endpoints"""
        print("\n🔍 Testing Health Endpoints...")
        
        # Test root endpoint
        success, data = self.make_request('GET', '')
        self.log_test("Root endpoint", success, 
                     f"Status: {data.get('status', 'unknown')}" if success else f"Error: {data}")
        
        # Test health endpoint
        success, data = self.make_request('GET', 'health')
        self.log_test("Health check", success,
                     f"Status: {data.get('status', 'unknown')}" if success else f"Error: {data}")

    def test_seed_database(self):
        """Test database seeding"""
        print("\n🌱 Testing Database Seeding...")
        
        success, data = self.make_request('POST', 'seed')
        self.log_test("Database seeding", success,
                     f"Seeded: {data.get('data', {})}" if success else f"Error: {data}")
        return success

    def test_destinations(self):
        """Test destination endpoints"""
        print("\n🗺️ Testing Destination Endpoints...")
        
        # Get all destinations
        success, data = self.make_request('GET', 'destinations')
        destinations = data if success else []
        self.log_test("Get all destinations", success,
                     f"Found {len(destinations)} destinations" if success else f"Error: {data}")
        
        if not success or len(destinations) == 0:
            return None
            
        # Test with filters
        success, data = self.make_request('GET', 'destinations?country=India')
        self.log_test("Filter destinations by country", success,
                     f"Found {len(data)} destinations in India" if success else f"Error: {data}")
        
        success, data = self.make_request('GET', 'destinations?vibe=adventure')
        self.log_test("Filter destinations by vibe", success,
                     f"Found {len(data)} adventure destinations" if success else f"Error: {data}")
        
        # Test single destination
        dest_id = destinations[0]['id']
        success, data = self.make_request('GET', f'destinations/{dest_id}')
        self.log_test("Get single destination", success,
                     f"Retrieved: {data.get('name', 'unknown')}" if success else f"Error: {data}")
        
        return destinations[0] if destinations else None

    def test_hostels(self, destination_id: str = None):
        """Test hostel endpoints"""
        print("\n🏠 Testing Hostel Endpoints...")
        
        # Get all hostels
        success, data = self.make_request('GET', 'hostels')
        hostels = data if success else []
        self.log_test("Get all hostels", success,
                     f"Found {len(hostels)} hostels" if success else f"Error: {data}")
        
        if destination_id:
            # Filter by destination
            success, data = self.make_request('GET', f'hostels?destination_id={destination_id}')
            self.log_test("Filter hostels by destination", success,
                         f"Found {len(data)} hostels" if success else f"Error: {data}")
        
        # Test featured hostels
        success, data = self.make_request('GET', 'hostels/featured/list')
        self.log_test("Get featured hostels", success,
                     f"Found {len(data)} featured hostels" if success else f"Error: {data}")
        
        if hostels:
            # Test single hostel
            hostel_id = hostels[0]['id']
            success, data = self.make_request('GET', f'hostels/{hostel_id}')
            self.log_test("Get single hostel", success,
                         f"Retrieved: {data.get('name', 'unknown')}" if success else f"Error: {data}")
            return hostels[0]
        
        return None

    def test_experiences(self, destination_id: str = None):
        """Test experience endpoints"""
        print("\n🎯 Testing Experience Endpoints...")
        
        # Get all experiences
        success, data = self.make_request('GET', 'experiences')
        experiences = data if success else []
        self.log_test("Get all experiences", success,
                     f"Found {len(experiences)} experiences" if success else f"Error: {data}")
        
        if destination_id:
            # Filter by destination
            success, data = self.make_request('GET', f'experiences?destination_id={destination_id}')
            self.log_test("Filter experiences by destination", success,
                         f"Found {len(data)} experiences" if success else f"Error: {data}")
        
        # Filter by category
        success, data = self.make_request('GET', 'experiences?category=adventure')
        self.log_test("Filter experiences by category", success,
                     f"Found {len(data)} adventure experiences" if success else f"Error: {data}")
        
        if experiences:
            # Test single experience
            exp_id = experiences[0]['id']
            success, data = self.make_request('GET', f'experiences/{exp_id}')
            self.log_test("Get single experience", success,
                         f"Retrieved: {data.get('title', 'unknown')}" if success else f"Error: {data}")
        
        return experiences

    def test_stories(self):
        """Test story endpoints"""
        print("\n📖 Testing Story Endpoints...")
        
        # Get all stories
        success, data = self.make_request('GET', 'stories')
        stories = data if success else []
        self.log_test("Get all stories", success,
                     f"Found {len(stories)} stories" if success else f"Error: {data}")
        
        # Filter by destination
        success, data = self.make_request('GET', 'stories?destination=Manali')
        self.log_test("Filter stories by destination", success,
                     f"Found {len(data)} stories" if success else f"Error: {data}")
        
        if stories:
            # Test single story
            story_id = stories[0]['id']
            success, data = self.make_request('GET', f'stories/{story_id}')
            self.log_test("Get single story", success,
                         f"Retrieved: {data.get('title', 'unknown')}" if success else f"Error: {data}")
        
        return stories

    def test_testimonials(self):
        """Test testimonial endpoints"""
        print("\n💬 Testing Testimonial Endpoints...")
        
        success, data = self.make_request('GET', 'testimonials')
        testimonials = data if success else []
        self.log_test("Get testimonials", success,
                     f"Found {len(testimonials)} testimonials" if success else f"Error: {data}")
        
        return testimonials

    def test_auth_flow(self):
        """Test authentication flow"""
        print("\n🔐 Testing Authentication Flow...")
        
        # Test user registration
        test_email = f"test_{datetime.now().strftime('%H%M%S')}@example.com"
        register_data = {
            "email": test_email,
            "password": "TestPass123!",
            "name": "Test User"
        }
        
        success, data = self.make_request('POST', 'auth/register', register_data)
        if success:
            self.token = data.get('token')
            self.user_id = data.get('user', {}).get('id')
        
        self.log_test("User registration", success,
                     f"User ID: {self.user_id}" if success else f"Error: {data}")
        
        if not success:
            return False
        
        # Test login
        login_data = {
            "email": test_email,
            "password": "TestPass123!"
        }
        
        success, data = self.make_request('POST', 'auth/login', login_data)
        if success:
            self.token = data.get('token')
        
        self.log_test("User login", success,
                     f"Token received: {bool(self.token)}" if success else f"Error: {data}")
        
        # Test get current user
        success, data = self.make_request('GET', 'auth/me', auth_required=True)
        self.log_test("Get current user", success,
                     f"User: {data.get('name', 'unknown')}" if success else f"Error: {data}")
        
        return success

    def test_booking_flow(self, hostel):
        """Test booking flow"""
        print("\n📅 Testing Booking Flow...")
        
        if not hostel or not hostel.get('rooms'):
            self.log_test("Booking flow", False, "No hostel or rooms available for testing")
            return None
        
        # Create booking
        room = hostel['rooms'][0]
        check_in = (datetime.now() + timedelta(days=1)).isoformat()
        check_out = (datetime.now() + timedelta(days=3)).isoformat()
        
        booking_data = {
            "hostel_id": hostel['id'],
            "room_id": room['id'],
            "check_in": check_in,
            "check_out": check_out,
            "guests": 2,
            "guest_name": "Test Guest",
            "guest_email": "test@example.com",
            "guest_phone": "+1234567890",
            "special_requests": "Test booking"
        }
        
        success, data = self.make_request('POST', 'bookings', booking_data)
        booking_id = data.get('id') if success else None
        self.log_test("Create booking", success,
                     f"Booking ID: {booking_id}" if success else f"Error: {data}")
        
        if booking_id:
            # Get booking details
            success, data = self.make_request('GET', f'bookings/{booking_id}')
            self.log_test("Get booking details", success,
                         f"Confirmation: {data.get('confirmation_code', 'unknown')}" if success else f"Error: {data}")
            
            # Get user bookings (requires auth)
            if self.token:
                success, data = self.make_request('GET', 'bookings/my', auth_required=True)
                self.log_test("Get user bookings", success,
                             f"Found {len(data)} bookings" if success else f"Error: {data}")
        
        return booking_id

    def test_reviews(self, hostel):
        """Test review system"""
        print("\n⭐ Testing Review System...")
        
        if not hostel or not self.token:
            self.log_test("Review system", False, "No hostel or authentication required")
            return
        
        # Create review
        review_data = {
            "hostel_id": hostel['id'],
            "rating": 5,
            "comment": "Amazing hostel! Great community and clean facilities."
        }
        
        success, data = self.make_request('POST', 'reviews', review_data, auth_required=True)
        self.log_test("Create review", success,
                     f"Review ID: {data.get('id', 'unknown')}" if success else f"Error: {data}")
        
        # Get hostel reviews
        success, data = self.make_request('GET', f'reviews/{hostel["id"]}')
        self.log_test("Get hostel reviews", success,
                     f"Found {len(data)} reviews" if success else f"Error: {data}")

    def run_all_tests(self):
        """Run comprehensive API tests"""
        print("🚀 Starting Offbeat Packers API Tests")
        print("=" * 50)
        
        # Test health endpoints
        self.test_health_endpoints()
        
        # Seed database if needed
        self.test_seed_database()
        
        # Test core endpoints
        destination = self.test_destinations()
        hostel = self.test_hostels(destination['id'] if destination else None)
        self.test_experiences(destination['id'] if destination else None)
        self.test_stories()
        self.test_testimonials()
        
        # Test authentication
        auth_success = self.test_auth_flow()
        
        # Test booking flow
        booking_id = None
        if hostel:
            booking_id = self.test_booking_flow(hostel)
        
        # Test reviews (requires auth)
        if auth_success and hostel:
            self.test_reviews(hostel)
        
        # Print summary
        print("\n" + "=" * 50)
        print(f"📊 Test Summary: {self.tests_passed}/{self.tests_run} tests passed")
        success_rate = (self.tests_passed / self.tests_run * 100) if self.tests_run > 0 else 0
        print(f"📈 Success Rate: {success_rate:.1f}%")
        
        if success_rate < 80:
            print("⚠️  Warning: Low success rate detected")
            
        return self.tests_passed == self.tests_run

def main():
    """Main test execution"""
    tester = OffbeatPackersAPITester()
    
    try:
        success = tester.run_all_tests()
        
        # Save detailed results
        with open('/app/test_reports/backend_test_results.json', 'w') as f:
            json.dump({
                'summary': {
                    'total_tests': tester.tests_run,
                    'passed_tests': tester.tests_passed,
                    'success_rate': (tester.tests_passed / tester.tests_run * 100) if tester.tests_run > 0 else 0,
                    'timestamp': datetime.now().isoformat()
                },
                'detailed_results': tester.test_results
            }, f, indent=2)
        
        return 0 if success else 1
        
    except Exception as e:
        print(f"❌ Test execution failed: {str(e)}")
        return 1

if __name__ == "__main__":
    sys.exit(main())