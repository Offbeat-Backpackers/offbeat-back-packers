from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Configuration
JWT_SECRET = os.environ.get('JWT_SECRET', 'offbeat-packers-secret-key-2024')
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = 24

# Security
security = HTTPBearer(auto_error=False)

# Create the main app
app = FastAPI(title="Offbeat Packers API")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# ==================== MODELS ====================

# User Models
class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    email: str
    name: str
    avatar: Optional[str] = None
    bio: Optional[str] = None
    created_at: str

class TokenResponse(BaseModel):
    token: str
    user: UserResponse

# Destination Models
class Destination(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    country: str
    city: str
    description: str
    image_url: str
    best_time: str
    vibe: List[str] = []
    highlights: List[str] = []
    avg_budget: str
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

# Hostel Models
class Room(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    type: str  # dorm, private, female-only
    beds: int
    price_per_night: float
    available_beds: int
    amenities: List[str] = []

class Hostel(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    destination_id: str
    description: str
    address: str
    images: List[str] = []
    amenities: List[str] = []
    rooms: List[Room] = []
    rating: float = 4.5
    review_count: int = 0
    host_name: str
    host_bio: str
    host_image: Optional[str] = None
    safety_features: List[str] = []
    vibe_tags: List[str] = []
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

# Booking Models
class BookingCreate(BaseModel):
    hostel_id: str
    room_id: str
    check_in: str
    check_out: str
    guests: int
    guest_name: str
    guest_email: EmailStr
    guest_phone: Optional[str] = None
    special_requests: Optional[str] = None

class Booking(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    hostel_id: str
    hostel_name: str
    room_id: str
    room_name: str
    user_id: Optional[str] = None
    check_in: str
    check_out: str
    guests: int
    guest_name: str
    guest_email: str
    guest_phone: Optional[str] = None
    special_requests: Optional[str] = None
    total_price: float
    status: str = "confirmed"
    confirmation_code: str = Field(default_factory=lambda: f"OBP-{uuid.uuid4().hex[:8].upper()}")
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

# Experience Models
class Experience(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    destination_id: str
    description: str
    image_url: str
    duration: str
    price: str
    category: str  # adventure, cultural, food, nature
    difficulty: str = "easy"
    highlights: List[str] = []
    included: List[str] = []
    safety_notes: Optional[str] = None
    host_name: str
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

# Story Models
class Story(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    content: str
    author_name: str
    author_avatar: Optional[str] = None
    destination: str
    image_url: str
    likes: int = 0
    read_time: str = "5 min"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

# Review Models
class ReviewCreate(BaseModel):
    hostel_id: str
    rating: int
    comment: str

class Review(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    hostel_id: str
    user_id: str
    user_name: str
    user_avatar: Optional[str] = None
    rating: int
    comment: str
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

# Testimonial Models
class Testimonial(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    avatar: str
    location: str
    quote: str
    rating: int = 5

# ==================== AUTH HELPERS ====================

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(user_id: str, email: str) -> str:
    payload = {
        "user_id": user_id,
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> Optional[dict]:
    if not credentials:
        return None
    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user = await db.users.find_one({"id": payload["user_id"]}, {"_id": 0, "password": 0})
        return user
    except:
        return None

async def require_auth(credentials: HTTPAuthorizationCredentials = Depends(security)) -> dict:
    if not credentials:
        raise HTTPException(status_code=401, detail="Authentication required")
    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user = await db.users.find_one({"id": payload["user_id"]}, {"_id": 0, "password": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except:
        raise HTTPException(status_code=401, detail="Invalid token")

# ==================== AUTH ROUTES ====================

@api_router.post("/auth/register", response_model=TokenResponse)
async def register(user_data: UserCreate):
    existing = await db.users.find_one({"email": user_data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_id = str(uuid.uuid4())
    user = {
        "id": user_id,
        "email": user_data.email,
        "name": user_data.name,
        "password": hash_password(user_data.password),
        "avatar": None,
        "bio": None,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.users.insert_one(user)
    
    token = create_token(user_id, user_data.email)
    user_response = UserResponse(
        id=user["id"],
        email=user["email"],
        name=user["name"],
        avatar=user["avatar"],
        bio=user["bio"],
        created_at=user["created_at"]
    )
    return TokenResponse(token=token, user=user_response)

@api_router.post("/auth/login", response_model=TokenResponse)
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email})
    if not user or not verify_password(credentials.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_token(user["id"], user["email"])
    user_response = UserResponse(
        id=user["id"],
        email=user["email"],
        name=user["name"],
        avatar=user.get("avatar"),
        bio=user.get("bio"),
        created_at=user["created_at"]
    )
    return TokenResponse(token=token, user=user_response)

@api_router.get("/auth/me", response_model=UserResponse)
async def get_me(user: dict = Depends(require_auth)):
    return UserResponse(**user)

# ==================== DESTINATION ROUTES ====================

@api_router.get("/destinations", response_model=List[Destination])
async def get_destinations(
    country: Optional[str] = None,
    vibe: Optional[str] = None
):
    query = {}
    if country:
        query["country"] = country
    if vibe:
        query["vibe"] = {"$in": [vibe]}
    
    destinations = await db.destinations.find(query, {"_id": 0}).to_list(100)
    return destinations

@api_router.get("/destinations/{destination_id}", response_model=Destination)
async def get_destination(destination_id: str):
    destination = await db.destinations.find_one({"id": destination_id}, {"_id": 0})
    if not destination:
        raise HTTPException(status_code=404, detail="Destination not found")
    return destination

# ==================== HOSTEL ROUTES ====================

@api_router.get("/hostels", response_model=List[Hostel])
async def get_hostels(
    destination_id: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None
):
    query = {}
    if destination_id:
        query["destination_id"] = destination_id
    
    hostels = await db.hostels.find(query, {"_id": 0}).to_list(100)
    return hostels

@api_router.get("/hostels/{hostel_id}", response_model=Hostel)
async def get_hostel(hostel_id: str):
    hostel = await db.hostels.find_one({"id": hostel_id}, {"_id": 0})
    if not hostel:
        raise HTTPException(status_code=404, detail="Hostel not found")
    return hostel

@api_router.get("/hostels/featured/list", response_model=List[Hostel])
async def get_featured_hostels():
    hostels = await db.hostels.find({"rating": {"$gte": 4.5}}, {"_id": 0}).to_list(6)
    return hostels

# ==================== BOOKING ROUTES ====================

@api_router.post("/bookings", response_model=Booking)
async def create_booking(booking_data: BookingCreate, user: Optional[dict] = Depends(get_current_user)):
    hostel = await db.hostels.find_one({"id": booking_data.hostel_id}, {"_id": 0})
    if not hostel:
        raise HTTPException(status_code=404, detail="Hostel not found")
    
    room = next((r for r in hostel.get("rooms", []) if r["id"] == booking_data.room_id), None)
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")
    
    # Calculate nights and total price
    check_in = datetime.fromisoformat(booking_data.check_in)
    check_out = datetime.fromisoformat(booking_data.check_out)
    nights = (check_out - check_in).days
    total_price = room["price_per_night"] * nights * booking_data.guests
    
    booking = Booking(
        hostel_id=booking_data.hostel_id,
        hostel_name=hostel["name"],
        room_id=booking_data.room_id,
        room_name=room["name"],
        user_id=user["id"] if user else None,
        check_in=booking_data.check_in,
        check_out=booking_data.check_out,
        guests=booking_data.guests,
        guest_name=booking_data.guest_name,
        guest_email=booking_data.guest_email,
        guest_phone=booking_data.guest_phone,
        special_requests=booking_data.special_requests,
        total_price=total_price
    )
    
    await db.bookings.insert_one(booking.model_dump())
    return booking

@api_router.get("/bookings/my", response_model=List[Booking])
async def get_my_bookings(user: dict = Depends(require_auth)):
    bookings = await db.bookings.find({"user_id": user["id"]}, {"_id": 0}).to_list(100)
    return bookings

@api_router.get("/bookings/{booking_id}", response_model=Booking)
async def get_booking(booking_id: str):
    booking = await db.bookings.find_one({"id": booking_id}, {"_id": 0})
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    return booking

# ==================== EXPERIENCE ROUTES ====================

@api_router.get("/experiences", response_model=List[Experience])
async def get_experiences(
    destination_id: Optional[str] = None,
    category: Optional[str] = None
):
    query = {}
    if destination_id:
        query["destination_id"] = destination_id
    if category:
        query["category"] = category
    
    experiences = await db.experiences.find(query, {"_id": 0}).to_list(100)
    return experiences

@api_router.get("/experiences/{experience_id}", response_model=Experience)
async def get_experience(experience_id: str):
    experience = await db.experiences.find_one({"id": experience_id}, {"_id": 0})
    if not experience:
        raise HTTPException(status_code=404, detail="Experience not found")
    return experience

# ==================== STORY ROUTES ====================

@api_router.get("/stories", response_model=List[Story])
async def get_stories(destination: Optional[str] = None):
    query = {}
    if destination:
        query["destination"] = destination
    
    stories = await db.stories.find(query, {"_id": 0}).to_list(100)
    return stories

@api_router.get("/stories/{story_id}", response_model=Story)
async def get_story(story_id: str):
    story = await db.stories.find_one({"id": story_id}, {"_id": 0})
    if not story:
        raise HTTPException(status_code=404, detail="Story not found")
    return story

# ==================== REVIEW ROUTES ====================

@api_router.post("/reviews", response_model=Review)
async def create_review(review_data: ReviewCreate, user: dict = Depends(require_auth)):
    review = Review(
        hostel_id=review_data.hostel_id,
        user_id=user["id"],
        user_name=user["name"],
        user_avatar=user.get("avatar"),
        rating=review_data.rating,
        comment=review_data.comment
    )
    await db.reviews.insert_one(review.model_dump())
    
    # Update hostel rating
    reviews = await db.reviews.find({"hostel_id": review_data.hostel_id}, {"_id": 0}).to_list(1000)
    avg_rating = sum(r["rating"] for r in reviews) / len(reviews)
    await db.hostels.update_one(
        {"id": review_data.hostel_id},
        {"$set": {"rating": round(avg_rating, 1), "review_count": len(reviews)}}
    )
    
    return review

@api_router.get("/reviews/{hostel_id}", response_model=List[Review])
async def get_hostel_reviews(hostel_id: str):
    reviews = await db.reviews.find({"hostel_id": hostel_id}, {"_id": 0}).to_list(100)
    return reviews

# ==================== TESTIMONIAL ROUTES ====================

@api_router.get("/testimonials", response_model=List[Testimonial])
async def get_testimonials():
    testimonials = await db.testimonials.find({}, {"_id": 0}).to_list(20)
    return testimonials

# ==================== SEED DATA ====================

@api_router.post("/seed")
async def seed_database():
    """Seed the database with initial data"""
    
    # Clear existing data
    await db.destinations.delete_many({})
    await db.hostels.delete_many({})
    await db.experiences.delete_many({})
    await db.stories.delete_many({})
    await db.testimonials.delete_many({})
    
    # Destinations
    destinations = [
        {
            "id": "dest-1",
            "name": "Manali",
            "country": "India",
            "city": "Manali",
            "description": "A breathtaking valley nestled in the Himalayas, perfect for adventure seekers and nature lovers. From snow-capped peaks to lush green valleys, Manali offers an escape like no other.",
            "image_url": "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=800&q=80",
            "best_time": "March - June, October - February",
            "vibe": ["adventure", "nature", "peaceful"],
            "highlights": ["Rohtang Pass", "Old Manali", "Solang Valley", "Hidimba Temple"],
            "avg_budget": "$15-30/day",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "dest-2",
            "name": "Goa",
            "country": "India",
            "city": "Goa",
            "description": "Sun, sand, and soul - Goa is where backpackers come alive. From beach parties to Portuguese heritage, this coastal paradise has something for everyone.",
            "image_url": "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=800&q=80",
            "best_time": "November - March",
            "vibe": ["beach", "party", "cultural"],
            "highlights": ["Anjuna Beach", "Fort Aguada", "Dudhsagar Falls", "Night Markets"],
            "avg_budget": "$20-40/day",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "dest-3",
            "name": "Rishikesh",
            "country": "India",
            "city": "Rishikesh",
            "description": "The yoga capital of the world, where the Ganges flows pure and spirituality fills the air. Adventure meets enlightenment in this sacred city.",
            "image_url": "https://images.unsplash.com/photo-1482938289607-e9573fc25ebb?w=800&q=80",
            "best_time": "September - November, March - May",
            "vibe": ["spiritual", "adventure", "wellness"],
            "highlights": ["Ram Jhula", "White Water Rafting", "Beatles Ashram", "Yoga Classes"],
            "avg_budget": "$10-25/day",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "dest-4",
            "name": "Varanasi",
            "country": "India",
            "city": "Varanasi",
            "description": "The oldest living city in the world, where life and death dance on the ghats of the Ganges. An experience that transforms every traveler.",
            "image_url": "https://images.unsplash.com/photo-1561361513-2d000a50f0dc?w=800&q=80",
            "best_time": "October - March",
            "vibe": ["spiritual", "cultural", "historic"],
            "highlights": ["Ganga Aarti", "Boat Rides", "Kashi Vishwanath Temple", "Narrow Lanes"],
            "avg_budget": "$12-25/day",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "dest-5",
            "name": "Ladakh",
            "country": "India",
            "city": "Leh",
            "description": "The land of high passes, where monasteries perch on clifftops and the stars feel close enough to touch. A destination for the bold.",
            "image_url": "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80",
            "best_time": "May - September",
            "vibe": ["adventure", "nature", "spiritual"],
            "highlights": ["Pangong Lake", "Khardung La", "Thiksey Monastery", "Nubra Valley"],
            "avg_budget": "$25-50/day",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "dest-6",
            "name": "Hampi",
            "country": "India",
            "city": "Hampi",
            "description": "A surreal boulder-strewn landscape scattered with ancient temple ruins. Time stands still in this UNESCO World Heritage site.",
            "image_url": "https://images.unsplash.com/photo-1590766940554-634a4d5e9710?w=800&q=80",
            "best_time": "October - March",
            "vibe": ["historic", "peaceful", "budget"],
            "highlights": ["Virupaksha Temple", "Coracle Rides", "Sunset Point", "Boulder Climbing"],
            "avg_budget": "$8-20/day",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    
    # Hostels
    hostels = [
        {
            "id": "hostel-1",
            "name": "Mountain Tribe Hostel",
            "destination_id": "dest-1",
            "description": "A cozy community hostel in Old Manali with stunning mountain views. Join our family dinners, bonfire nights, and make friends from around the world.",
            "address": "Old Manali Road, Near Manu Temple, Manali",
            "images": [
                "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800&q=80",
                "https://images.unsplash.com/photo-1520277739336-7bf67edfa768?w=800&q=80",
                "https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=800&q=80"
            ],
            "amenities": ["Free WiFi", "Kitchen", "Bonfire", "Mountain View", "Hot Water", "Lockers", "Common Area", "Board Games"],
            "rooms": [
                {"id": "room-1-1", "name": "Mountain View Dorm", "type": "dorm", "beds": 8, "price_per_night": 12, "available_beds": 5, "amenities": ["Window View", "Reading Light", "Power Outlet"]},
                {"id": "room-1-2", "name": "Female Only Dorm", "type": "female-only", "beds": 6, "price_per_night": 14, "available_beds": 3, "amenities": ["Private Bathroom", "Hair Dryer", "Lockers"]},
                {"id": "room-1-3", "name": "Private Double", "type": "private", "beds": 2, "price_per_night": 35, "available_beds": 2, "amenities": ["En-suite Bathroom", "Balcony", "Heater"]}
            ],
            "rating": 4.8,
            "review_count": 234,
            "host_name": "Rahul Sharma",
            "host_bio": "Born and raised in the mountains, I left my corporate job to create a space where travelers can experience the real Himalayas.",
            "host_image": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80",
            "safety_features": ["24/7 Security", "Fire Extinguishers", "First Aid Kit", "Emergency Contacts"],
            "vibe_tags": ["social", "cozy", "adventurous"],
            "latitude": 32.2432,
            "longitude": 77.1892,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "hostel-2",
            "name": "Beach Vibes Hostel",
            "destination_id": "dest-2",
            "description": "Steps from Anjuna Beach, our hostel is the perfect base for beach lovers and party enthusiasts. Chill by day, dance by night.",
            "address": "Anjuna Beach Road, Near Curlies, Goa",
            "images": [
                "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=800&q=80",
                "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800&q=80",
                "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&q=80"
            ],
            "amenities": ["Beach Access", "Pool", "Bar", "AC", "Bike Rental", "Yoga Deck", "BBQ Area", "Hammocks"],
            "rooms": [
                {"id": "room-2-1", "name": "Beach Dorm", "type": "dorm", "beds": 10, "price_per_night": 15, "available_beds": 6, "amenities": ["AC", "Personal Locker", "USB Charging"]},
                {"id": "room-2-2", "name": "Garden View Private", "type": "private", "beds": 2, "price_per_night": 45, "available_beds": 2, "amenities": ["AC", "Private Bathroom", "Patio"]}
            ],
            "rating": 4.6,
            "review_count": 456,
            "host_name": "Maria Fernandes",
            "host_bio": "Goan by heart, global by soul. I built this hostel to share the magic of Goa with travelers from every corner of the world.",
            "host_image": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80",
            "safety_features": ["Lifeguard on Beach", "CCTV", "Secure Lockers", "Night Security"],
            "vibe_tags": ["party", "beach", "social"],
            "latitude": 15.5837,
            "longitude": 73.7420,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "hostel-3",
            "name": "Ganga Flow Hostel",
            "destination_id": "dest-3",
            "description": "Wake up to the sound of the Ganges and the bells of morning aarti. Our peaceful hostel offers yoga, meditation, and rafting adventures.",
            "address": "Lakshman Jhula Road, Rishikesh",
            "images": [
                "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80",
                "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80",
                "https://images.unsplash.com/photo-1584132967334-10e028bd69f7?w=800&q=80"
            ],
            "amenities": ["Yoga Shala", "River View", "Vegetarian Kitchen", "Meditation Room", "Library", "Rafting Desk", "WiFi"],
            "rooms": [
                {"id": "room-3-1", "name": "Riverside Dorm", "type": "dorm", "beds": 6, "price_per_night": 10, "available_beds": 4, "amenities": ["River View", "Locker", "Fan"]},
                {"id": "room-3-2", "name": "Yogi Private", "type": "private", "beds": 2, "price_per_night": 30, "available_beds": 2, "amenities": ["Balcony", "Attached Bath", "Yoga Mat"]}
            ],
            "rating": 4.9,
            "review_count": 312,
            "host_name": "Swami Anand",
            "host_bio": "After years of traveling, I found my peace in Rishikesh. Now I help others find theirs through yoga, adventure, and community.",
            "host_image": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&q=80",
            "safety_features": ["Certified Rafting Partners", "First Aid", "Emergency Evacuation Plan"],
            "vibe_tags": ["peaceful", "spiritual", "wellness"],
            "latitude": 30.1158,
            "longitude": 78.3178,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    
    # Experiences
    experiences = [
        {
            "id": "exp-1",
            "title": "Sunrise Trek to Bijli Mahadev",
            "destination_id": "dest-1",
            "description": "A moderate 4-hour trek to one of the most sacred temples in Himachal. Watch the sun rise over the Kullu Valley and visit the temple where lightning strikes the Shiva lingam.",
            "image_url": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80",
            "duration": "6 hours",
            "price": "$15 per person",
            "category": "adventure",
            "difficulty": "moderate",
            "highlights": ["Panoramic Valley Views", "Ancient Temple", "Local Guide", "Chai Break"],
            "included": ["Guide", "Transport", "Breakfast", "Temple Offerings"],
            "safety_notes": "Wear sturdy shoes and carry water. Not recommended during monsoon.",
            "host_name": "Mountain Tribe Hostel",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "exp-2",
            "title": "Secret Beach Hopping Tour",
            "destination_id": "dest-2",
            "description": "Escape the tourist crowds and discover Goa's hidden beaches. We'll take you to secret coves, cliff jumping spots, and end with sunset at a local fisherman's village.",
            "image_url": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80",
            "duration": "Full day",
            "price": "$25 per person",
            "category": "adventure",
            "difficulty": "easy",
            "highlights": ["Hidden Beaches", "Cliff Jumping", "Seafood Lunch", "Sunset Views"],
            "included": ["Scooter Rental", "Lunch", "Snorkeling Gear", "Local Guide"],
            "safety_notes": "Swimming ability required for some activities.",
            "host_name": "Beach Vibes Hostel",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "exp-3",
            "title": "White Water Rafting Adventure",
            "destination_id": "dest-3",
            "description": "Feel the rush of the Ganges! Our Grade III-IV rafting expedition takes you through 16km of thrilling rapids with cliff jumping and a riverside beach stop.",
            "image_url": "https://images.unsplash.com/photo-1530866495561-507c9faab2ed?w=800&q=80",
            "duration": "4 hours",
            "price": "$20 per person",
            "category": "adventure",
            "difficulty": "moderate",
            "highlights": ["16km Rapids", "Cliff Jumping", "Professional Guides", "Safety Briefing"],
            "included": ["All Equipment", "Transport", "Light Snacks", "Photos"],
            "safety_notes": "Must know basic swimming. Age 14+ only.",
            "host_name": "Ganga Flow Hostel",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "exp-4",
            "title": "Evening Ganga Aarti Experience",
            "destination_id": "dest-3",
            "description": "Witness the magical evening aarti ceremony at Triveni Ghat. We'll explain the rituals, help you offer a flower lamp, and end with dinner at a local cafe.",
            "image_url": "https://images.unsplash.com/photo-1609766418204-94aae0eceffc?w=800&q=80",
            "duration": "3 hours",
            "price": "$8 per person",
            "category": "cultural",
            "difficulty": "easy",
            "highlights": ["Aarti Ceremony", "Flower Lamp Offering", "Cultural Context", "Vegetarian Dinner"],
            "included": ["Guide", "Flower Lamp", "Dinner", "Chai"],
            "safety_notes": "Dress modestly. Crowded during festivals.",
            "host_name": "Ganga Flow Hostel",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    
    # Stories
    stories = [
        {
            "id": "story-1",
            "title": "How Manali Changed My Life",
            "content": "I came to Manali for a week and stayed for three months. What started as a solo trip turned into a journey of self-discovery. The mountains taught me patience, the locals taught me kindness, and the hostel family gave me friends for life. I arrived lost and left found.",
            "author_name": "Sarah Mitchell",
            "author_avatar": "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&q=80",
            "destination": "Manali",
            "image_url": "https://images.unsplash.com/photo-1585409677983-0f6c41ca9c3b?w=800&q=80",
            "likes": 234,
            "read_time": "5 min",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "story-2",
            "title": "Finding Myself on the Ghats of Varanasi",
            "content": "Varanasi is intense. It confronts you with life and death in the most raw way possible. I watched cremations, meditated at sunrise, and had conversations that changed my perspective forever. It's not comfortable, but it's real.",
            "author_name": "Marcus Chen",
            "author_avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80",
            "destination": "Varanasi",
            "image_url": "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=800&q=80",
            "likes": 189,
            "read_time": "7 min",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "story-3",
            "title": "The Magic of Goa's Monsoon",
            "content": "Everyone told me not to visit Goa in monsoon. They were wrong. Empty beaches, dramatic skies, waterfalls at their peak, and prices at their lowest. I had paradise almost to myself. The rain is warm, the people are welcoming, and the vibes are unmatched.",
            "author_name": "Emma Rodriguez",
            "author_avatar": "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&q=80",
            "destination": "Goa",
            "image_url": "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800&q=80",
            "likes": 312,
            "read_time": "4 min",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    
    # Testimonials
    testimonials = [
        {
            "id": "test-1",
            "name": "Alex Thompson",
            "avatar": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&q=80",
            "location": "London, UK",
            "quote": "Offbeat Packers isn't just about finding a bed - it's about finding your tribe. The connections I made traveling with them have become lifelong friendships.",
            "rating": 5
        },
        {
            "id": "test-2",
            "name": "Priya Patel",
            "avatar": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80",
            "location": "Mumbai, India",
            "quote": "As a solo female traveler, safety was my priority. Every hostel exceeded my expectations. The community made me feel like family from day one.",
            "rating": 5
        },
        {
            "id": "test-3",
            "name": "Johan Berg",
            "avatar": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&q=80",
            "location": "Stockholm, Sweden",
            "quote": "I've stayed at hostels worldwide. Offbeat Packers stands out for their attention to detail, curated experiences, and genuine care for travelers.",
            "rating": 5
        }
    ]
    
    # Insert all data
    await db.destinations.insert_many(destinations)
    await db.hostels.insert_many(hostels)
    await db.experiences.insert_many(experiences)
    await db.stories.insert_many(stories)
    await db.testimonials.insert_many(testimonials)
    
    return {"message": "Database seeded successfully", "data": {
        "destinations": len(destinations),
        "hostels": len(hostels),
        "experiences": len(experiences),
        "stories": len(stories),
        "testimonials": len(testimonials)
    }}

# ==================== HEALTH CHECK ====================

@api_router.get("/")
async def root():
    return {"message": "Offbeat Packers API", "status": "running"}

@api_router.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now(timezone.utc).isoformat()}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
