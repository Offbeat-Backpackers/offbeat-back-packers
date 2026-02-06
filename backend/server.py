from fastapi import FastAPI, APIRouter, HTTPException, Depends, status, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import asyncio
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt
import razorpay
import resend
import hmac
import hashlib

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

# Razorpay Configuration
RAZORPAY_KEY_ID = os.environ.get('RAZORPAY_KEY_ID', '')
RAZORPAY_KEY_SECRET = os.environ.get('RAZORPAY_KEY_SECRET', '')
razorpay_client = None
if RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET and RAZORPAY_KEY_ID != 'rzp_test_yourtestkey':
    razorpay_client = razorpay.Client(auth=(RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET))

# Resend Configuration
RESEND_API_KEY = os.environ.get('RESEND_API_KEY', '')
SENDER_EMAIL = os.environ.get('SENDER_EMAIL', 'bookings@offbeatpackers.com')
if RESEND_API_KEY and RESEND_API_KEY != 're_your_api_key_here':
    resend.api_key = RESEND_API_KEY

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
    phone: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    email: str
    name: str
    phone: Optional[str] = None
    avatar: Optional[str] = None
    bio: Optional[str] = None
    countries_visited: int = 0
    trips_completed: int = 0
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
    short_description: str = ""
    image_url: str
    best_time: str
    vibe: List[str] = []
    highlights: List[str] = []
    avg_budget: str
    hostel_count: int = 0
    rating: float = 4.8
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

# Hostel Models
class Room(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    type: str
    beds: int
    price_per_night: float
    available_beds: int
    amenities: List[str] = []
    description: str = ""

class Hostel(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    destination_id: str
    description: str
    tagline: str = ""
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
    highlights: List[str] = []
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

# Payment Models
class PaymentOrderCreate(BaseModel):
    booking_id: str
    amount: float

class PaymentOrder(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    booking_id: str
    razorpay_order_id: Optional[str] = None
    amount: float
    currency: str = "INR"
    status: str = "created"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class PaymentVerify(BaseModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str
    booking_id: str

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
    hostel_image: str = ""
    room_id: str
    room_name: str
    user_id: Optional[str] = None
    check_in: str
    check_out: str
    nights: int = 1
    guests: int
    guest_name: str
    guest_email: str
    guest_phone: Optional[str] = None
    special_requests: Optional[str] = None
    total_price: float
    currency: str = "INR"
    payment_status: str = "pending"
    razorpay_order_id: Optional[str] = None
    razorpay_payment_id: Optional[str] = None
    status: str = "pending"
    confirmation_code: str = Field(default_factory=lambda: f"OBP-{uuid.uuid4().hex[:8].upper()}")
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

# Experience Models
class Experience(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    destination_id: str
    description: str
    short_description: str = ""
    image_url: str
    icon: str = "compass"
    duration: str
    price: float
    price_display: str = ""
    category: str
    difficulty: str = "easy"
    highlights: List[str] = []
    included: List[str] = []
    safety_notes: Optional[str] = None
    host_name: str
    max_participants: int = 10
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

# Story Models
class Story(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    excerpt: str = ""
    content: str
    author_name: str
    author_avatar: Optional[str] = None
    author_location: str = ""
    destination: str
    image_url: str
    likes: int = 0
    comments: int = 0
    read_time: str = "5 min"
    featured: bool = False
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

# Review Models
class ReviewCreate(BaseModel):
    hostel_id: str
    rating: int
    title: str = ""
    comment: str

class Review(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    hostel_id: str
    user_id: str
    user_name: str
    user_avatar: Optional[str] = None
    rating: int
    title: str = ""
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
    initial: str = ""

# Contact/Newsletter Models
class ContactMessage(BaseModel):
    name: str
    email: EmailStr
    subject: str
    message: str

class NewsletterSubscribe(BaseModel):
    email: EmailStr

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

# ==================== EMAIL HELPERS ====================

def generate_booking_email_html(booking: dict, hostel: dict) -> str:
    """Generate HTML email for booking confirmation"""
    return f"""
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f5;">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: 0 auto; background-color: #ffffff;">
            <!-- Header -->
            <tr>
                <td style="background-color: #0055FF; padding: 30px; text-align: center;">
                    <h1 style="color: #ffffff; margin: 0; font-size: 28px;">Offbeat Packers</h1>
                    <p style="color: #ffffff; opacity: 0.9; margin: 10px 0 0 0;">Booking Confirmed!</p>
                </td>
            </tr>
            
            <!-- Confirmation Code -->
            <tr>
                <td style="padding: 30px; text-align: center; border-bottom: 1px solid #e4e4e7;">
                    <p style="color: #71717a; margin: 0 0 10px 0; font-size: 14px;">Your Confirmation Code</p>
                    <h2 style="color: #0055FF; margin: 0; font-size: 32px; letter-spacing: 2px;">{booking.get('confirmation_code', 'N/A')}</h2>
                </td>
            </tr>
            
            <!-- Booking Details -->
            <tr>
                <td style="padding: 30px;">
                    <h3 style="color: #18181b; margin: 0 0 20px 0;">Booking Details</h3>
                    
                    <table width="100%" cellpadding="8" cellspacing="0" style="background-color: #f4f4f5; border-radius: 12px;">
                        <tr>
                            <td style="color: #71717a; width: 40%;">Hostel</td>
                            <td style="color: #18181b; font-weight: 600;">{booking.get('hostel_name', 'N/A')}</td>
                        </tr>
                        <tr>
                            <td style="color: #71717a;">Room</td>
                            <td style="color: #18181b;">{booking.get('room_name', 'N/A')}</td>
                        </tr>
                        <tr>
                            <td style="color: #71717a;">Check-in</td>
                            <td style="color: #18181b;">{booking.get('check_in', 'N/A')[:10]}</td>
                        </tr>
                        <tr>
                            <td style="color: #71717a;">Check-out</td>
                            <td style="color: #18181b;">{booking.get('check_out', 'N/A')[:10]}</td>
                        </tr>
                        <tr>
                            <td style="color: #71717a;">Guests</td>
                            <td style="color: #18181b;">{booking.get('guests', 1)}</td>
                        </tr>
                        <tr>
                            <td style="color: #71717a;">Total Amount</td>
                            <td style="color: #0055FF; font-weight: 700; font-size: 18px;">₹{booking.get('total_price', 0):,.0f}</td>
                        </tr>
                    </table>
                </td>
            </tr>
            
            <!-- Guest Info -->
            <tr>
                <td style="padding: 0 30px 30px 30px;">
                    <h3 style="color: #18181b; margin: 0 0 15px 0;">Guest Information</h3>
                    <p style="color: #52525b; margin: 5px 0;"><strong>Name:</strong> {booking.get('guest_name', 'N/A')}</p>
                    <p style="color: #52525b; margin: 5px 0;"><strong>Email:</strong> {booking.get('guest_email', 'N/A')}</p>
                    <p style="color: #52525b; margin: 5px 0;"><strong>Phone:</strong> {booking.get('guest_phone', 'N/A')}</p>
                </td>
            </tr>
            
            <!-- Hostel Address -->
            <tr>
                <td style="padding: 0 30px 30px 30px;">
                    <div style="background-color: #f0f9ff; border-left: 4px solid #0055FF; padding: 15px; border-radius: 0 8px 8px 0;">
                        <h4 style="color: #18181b; margin: 0 0 8px 0;">Hostel Location</h4>
                        <p style="color: #52525b; margin: 0;">{hostel.get('address', 'Address will be shared separately')}</p>
                    </div>
                </td>
            </tr>
            
            <!-- CTA -->
            <tr>
                <td style="padding: 0 30px 30px 30px; text-align: center;">
                    <a href="https://offbeatpackers.com/booking/{booking.get('id', '')}" 
                       style="display: inline-block; background-color: #0055FF; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 50px; font-weight: 600;">
                        View Booking Details
                    </a>
                </td>
            </tr>
            
            <!-- Footer -->
            <tr>
                <td style="background-color: #f4f4f5; padding: 25px; text-align: center; border-top: 1px solid #e4e4e7;">
                    <p style="color: #71717a; margin: 0 0 10px 0; font-size: 14px;">
                        Questions? Contact us at <a href="mailto:support@offbeatpackers.com" style="color: #0055FF;">support@offbeatpackers.com</a>
                    </p>
                    <p style="color: #a1a1aa; margin: 0; font-size: 12px;">
                        © 2024 Offbeat Packers. All rights reserved.
                    </p>
                </td>
            </tr>
        </table>
    </body>
    </html>
    """

async def send_booking_confirmation_email(booking: dict, hostel: dict):
    """Send booking confirmation email"""
    if not RESEND_API_KEY or RESEND_API_KEY == 're_your_api_key_here':
        logger.info(f"Email service not configured. Would send confirmation to {booking.get('guest_email')}")
        return {"status": "skipped", "reason": "Email service not configured"}
    
    try:
        html_content = generate_booking_email_html(booking, hostel)
        params = {
            "from": SENDER_EMAIL,
            "to": [booking.get('guest_email')],
            "subject": f"Booking Confirmed! - {booking.get('confirmation_code')} | Offbeat Packers",
            "html": html_content
        }
        
        email = await asyncio.to_thread(resend.Emails.send, params)
        logger.info(f"Booking confirmation email sent to {booking.get('guest_email')}")
        return {"status": "sent", "email_id": email.get("id")}
    except Exception as e:
        logger.error(f"Failed to send email: {str(e)}")
        return {"status": "failed", "error": str(e)}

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
        "phone": user_data.phone,
        "password": hash_password(user_data.password),
        "avatar": None,
        "bio": None,
        "countries_visited": 0,
        "trips_completed": 0,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.users.insert_one(user)
    
    token = create_token(user_id, user_data.email)
    user_response = UserResponse(**{k: v for k, v in user.items() if k != 'password'})
    return TokenResponse(token=token, user=user_response)

@api_router.post("/auth/login", response_model=TokenResponse)
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email})
    if not user or not verify_password(credentials.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_token(user["id"], user["email"])
    user_response = UserResponse(**{k: v for k, v in user.items() if k not in ['password', '_id']})
    return TokenResponse(token=token, user=user_response)

@api_router.get("/auth/me", response_model=UserResponse)
async def get_me(user: dict = Depends(require_auth)):
    return UserResponse(**user)

# ==================== DESTINATION ROUTES ====================

@api_router.get("/destinations", response_model=List[Destination])
async def get_destinations(country: Optional[str] = None, vibe: Optional[str] = None):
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
async def get_hostels(destination_id: Optional[str] = None):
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

# ==================== PAYMENT ROUTES ====================

@api_router.post("/payments/create-order")
async def create_payment_order(order_data: PaymentOrderCreate):
    """Create Razorpay order for booking payment"""
    booking = await db.bookings.find_one({"id": order_data.booking_id}, {"_id": 0})
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    
    if not razorpay_client:
        # Return mock order for development/testing
        mock_order = {
            "id": f"order_mock_{uuid.uuid4().hex[:12]}",
            "amount": int(order_data.amount * 100),
            "currency": "INR",
            "status": "created",
            "key_id": RAZORPAY_KEY_ID or "rzp_test_mock"
        }
        
        # Update booking with mock order
        await db.bookings.update_one(
            {"id": order_data.booking_id},
            {"$set": {"razorpay_order_id": mock_order["id"]}}
        )
        
        return mock_order
    
    try:
        # Create actual Razorpay order
        razor_order = razorpay_client.order.create({
            "amount": int(order_data.amount * 100),  # Convert to paise
            "currency": "INR",
            "receipt": order_data.booking_id,
            "payment_capture": 1
        })
        
        # Update booking with order ID
        await db.bookings.update_one(
            {"id": order_data.booking_id},
            {"$set": {"razorpay_order_id": razor_order["id"]}}
        )
        
        return {
            "id": razor_order["id"],
            "amount": razor_order["amount"],
            "currency": razor_order["currency"],
            "status": razor_order["status"],
            "key_id": RAZORPAY_KEY_ID
        }
    except Exception as e:
        logger.error(f"Razorpay order creation failed: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Payment order creation failed: {str(e)}")

@api_router.post("/payments/verify")
async def verify_payment(payment_data: PaymentVerify):
    """Verify Razorpay payment signature and confirm booking"""
    booking = await db.bookings.find_one({"id": payment_data.booking_id}, {"_id": 0})
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    
    hostel = await db.hostels.find_one({"id": booking["hostel_id"]}, {"_id": 0})
    
    # For mock/test mode, skip signature verification
    if not razorpay_client or payment_data.razorpay_order_id.startswith("order_mock_"):
        # Update booking as paid
        await db.bookings.update_one(
            {"id": payment_data.booking_id},
            {"$set": {
                "payment_status": "paid",
                "status": "confirmed",
                "razorpay_payment_id": payment_data.razorpay_payment_id
            }}
        )
        
        # Get updated booking for email
        updated_booking = await db.bookings.find_one({"id": payment_data.booking_id}, {"_id": 0})
        
        # Send confirmation email
        await send_booking_confirmation_email(updated_booking, hostel or {})
        
        return {"status": "success", "message": "Payment verified (test mode)", "booking_id": payment_data.booking_id}
    
    try:
        # Verify signature
        params_dict = {
            'razorpay_order_id': payment_data.razorpay_order_id,
            'razorpay_payment_id': payment_data.razorpay_payment_id,
            'razorpay_signature': payment_data.razorpay_signature
        }
        razorpay_client.utility.verify_payment_signature(params_dict)
        
        # Update booking as paid
        await db.bookings.update_one(
            {"id": payment_data.booking_id},
            {"$set": {
                "payment_status": "paid",
                "status": "confirmed",
                "razorpay_payment_id": payment_data.razorpay_payment_id
            }}
        )
        
        # Get updated booking for email
        updated_booking = await db.bookings.find_one({"id": payment_data.booking_id}, {"_id": 0})
        
        # Send confirmation email
        await send_booking_confirmation_email(updated_booking, hostel or {})
        
        return {"status": "success", "message": "Payment verified successfully", "booking_id": payment_data.booking_id}
    except razorpay.errors.SignatureVerificationError:
        raise HTTPException(status_code=400, detail="Payment signature verification failed")
    except Exception as e:
        logger.error(f"Payment verification failed: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Payment verification failed: {str(e)}")

@api_router.get("/payments/config")
async def get_payment_config():
    """Get Razorpay configuration for frontend"""
    return {
        "key_id": RAZORPAY_KEY_ID or "rzp_test_mock",
        "currency": "INR",
        "name": "Offbeat Packers",
        "description": "Hostel Booking Payment",
        "image": "https://offbeatpackers.com/logo.png",
        "test_mode": not razorpay_client
    }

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
    check_in = datetime.fromisoformat(booking_data.check_in.replace('Z', '+00:00'))
    check_out = datetime.fromisoformat(booking_data.check_out.replace('Z', '+00:00'))
    nights = max((check_out - check_in).days, 1)
    total_price = room["price_per_night"] * nights * booking_data.guests
    
    booking = Booking(
        hostel_id=booking_data.hostel_id,
        hostel_name=hostel["name"],
        hostel_image=hostel.get("images", [""])[0] if hostel.get("images") else "",
        room_id=booking_data.room_id,
        room_name=room["name"],
        user_id=user["id"] if user else None,
        check_in=booking_data.check_in,
        check_out=booking_data.check_out,
        nights=nights,
        guests=booking_data.guests,
        guest_name=booking_data.guest_name,
        guest_email=booking_data.guest_email,
        guest_phone=booking_data.guest_phone,
        special_requests=booking_data.special_requests,
        total_price=total_price,
        currency="INR"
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
async def get_experiences(destination_id: Optional[str] = None, category: Optional[str] = None):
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
async def get_stories(destination: Optional[str] = None, featured: Optional[bool] = None):
    query = {}
    if destination:
        query["destination"] = destination
    if featured is not None:
        query["featured"] = featured
    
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
        title=review_data.title,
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

# ==================== CONTACT/NEWSLETTER ROUTES ====================

@api_router.post("/contact")
async def submit_contact(message: ContactMessage):
    contact_doc = {
        "id": str(uuid.uuid4()),
        **message.model_dump(),
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.contact_messages.insert_one(contact_doc)
    return {"status": "success", "message": "Message received. We'll get back to you soon!"}

@api_router.post("/newsletter/subscribe")
async def subscribe_newsletter(data: NewsletterSubscribe):
    existing = await db.newsletter_subscribers.find_one({"email": data.email})
    if existing:
        return {"status": "success", "message": "You're already subscribed!"}
    
    subscriber = {
        "id": str(uuid.uuid4()),
        "email": data.email,
        "subscribed_at": datetime.now(timezone.utc).isoformat()
    }
    await db.newsletter_subscribers.insert_one(subscriber)
    return {"status": "success", "message": "Welcome to the Offbeat community!"}

# ==================== STATS ROUTES ====================

@api_router.get("/stats")
async def get_stats():
    destinations_count = await db.destinations.count_documents({})
    hostels_count = await db.hostels.count_documents({})
    return {
        "destinations": destinations_count or 50,
        "travelers": "100K+",
        "safe_stays": "100%",
        "rating": 4.9
    }

# ==================== SEED DATA ====================

@api_router.post("/seed")
async def seed_database():
    """Seed the database with comprehensive data"""
    
    # Clear existing data
    await db.destinations.delete_many({})
    await db.hostels.delete_many({})
    await db.experiences.delete_many({})
    await db.stories.delete_many({})
    await db.testimonials.delete_many({})
    
    # Enhanced Destinations
    destinations = [
        {
            "id": "dest-manali",
            "name": "Manali",
            "country": "India",
            "city": "Manali",
            "description": "Snow-capped peaks, ancient temples, and cozy mountain hostels await in this Himalayan paradise. A breathtaking valley nestled in the Himalayas, perfect for adventure seekers and nature lovers.",
            "short_description": "Snow-capped peaks, ancient temples, and cozy mountain hostels await in this Himalayan paradise.",
            "image_url": "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=800&q=80",
            "best_time": "March - June, October - February",
            "vibe": ["adventure", "nature", "peaceful"],
            "highlights": ["Rohtang Pass", "Old Manali", "Solang Valley", "Hidimba Temple"],
            "avg_budget": "₹1,500-3,000/day",
            "hostel_count": 8,
            "rating": 4.9,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "dest-goa",
            "name": "Goa",
            "country": "India",
            "city": "Goa",
            "description": "Beach vibes, sunset parties, and the most laid-back community of travelers. Sun, sand, and soul - Goa is where backpackers come alive.",
            "short_description": "Beach vibes, sunset parties, and the most laid-back community of travelers.",
            "image_url": "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=800&q=80",
            "best_time": "November - March",
            "vibe": ["beach", "party", "cultural"],
            "highlights": ["Anjuna Beach", "Fort Aguada", "Dudhsagar Falls", "Night Markets"],
            "avg_budget": "₹2,000-4,000/day",
            "hostel_count": 12,
            "rating": 4.8,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "dest-rishikesh",
            "name": "Rishikesh",
            "country": "India",
            "city": "Rishikesh",
            "description": "The yoga capital of the world, where the Ganges flows pure and spirituality fills the air. Adventure meets enlightenment in this sacred city.",
            "short_description": "Yoga capital where adventure meets enlightenment by the sacred Ganges.",
            "image_url": "https://images.unsplash.com/photo-1482938289607-e9573fc25ebb?w=800&q=80",
            "best_time": "September - November, March - May",
            "vibe": ["spiritual", "adventure", "wellness"],
            "highlights": ["Ram Jhula", "White Water Rafting", "Beatles Ashram", "Yoga Classes"],
            "avg_budget": "₹1,000-2,500/day",
            "hostel_count": 10,
            "rating": 4.9,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "dest-hampi",
            "name": "Hampi",
            "country": "India",
            "city": "Hampi",
            "description": "Ancient ruins, boulder-strewn landscapes, and spiritual journeys through history. A surreal UNESCO World Heritage site where time stands still.",
            "short_description": "Ancient ruins, boulder-strewn landscapes, and spiritual journeys through history.",
            "image_url": "https://images.unsplash.com/photo-1590766940554-634a4d5e9710?w=800&q=80",
            "best_time": "October - March",
            "vibe": ["historic", "peaceful", "budget"],
            "highlights": ["Virupaksha Temple", "Coracle Rides", "Sunset Point", "Boulder Climbing"],
            "avg_budget": "₹800-2,000/day",
            "hostel_count": 5,
            "rating": 4.9,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "dest-ladakh",
            "name": "Ladakh",
            "country": "India",
            "city": "Leh",
            "description": "The land of high passes, where monasteries perch on clifftops and the stars feel close enough to touch. A destination for the bold.",
            "short_description": "Land of high passes with monasteries perched on clifftops under starlit skies.",
            "image_url": "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80",
            "best_time": "May - September",
            "vibe": ["adventure", "nature", "spiritual"],
            "highlights": ["Pangong Lake", "Khardung La", "Thiksey Monastery", "Nubra Valley"],
            "avg_budget": "₹2,500-5,000/day",
            "hostel_count": 6,
            "rating": 4.9,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "dest-varanasi",
            "name": "Varanasi",
            "country": "India",
            "city": "Varanasi",
            "description": "The oldest living city in the world, where life and death dance on the ghats of the Ganges. An experience that transforms every traveler.",
            "short_description": "The oldest living city where life and death dance on ancient ghats.",
            "image_url": "https://images.unsplash.com/photo-1561361513-2d000a50f0dc?w=800&q=80",
            "best_time": "October - March",
            "vibe": ["spiritual", "cultural", "historic"],
            "highlights": ["Ganga Aarti", "Boat Rides", "Kashi Vishwanath Temple", "Narrow Lanes"],
            "avg_budget": "₹1,200-2,500/day",
            "hostel_count": 7,
            "rating": 4.8,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    
    # Enhanced Hostels
    hostels = [
        {
            "id": "hostel-manali-tribe",
            "name": "Mountain Tribe Hostel",
            "destination_id": "dest-manali",
            "tagline": "Where mountains meet community",
            "description": "A cozy community hostel in Old Manali with stunning mountain views. Join our family dinners, bonfire nights, and make friends from around the world. Our hostel is more than just a place to stay - it's where strangers become family.",
            "address": "Old Manali Road, Near Manu Temple, Manali 175131",
            "images": [
                "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800&q=80",
                "https://images.unsplash.com/photo-1520277739336-7bf67edfa768?w=800&q=80",
                "https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=800&q=80",
                "https://images.unsplash.com/photo-1584132967334-10e028bd69f7?w=800&q=80"
            ],
            "amenities": ["Free WiFi", "Kitchen", "Bonfire", "Mountain View", "Hot Water", "Lockers", "Common Area", "Board Games", "Laundry", "24/7 Reception"],
            "rooms": [
                {"id": "room-mt-1", "name": "Mountain View Dorm", "type": "mixed-dorm", "beds": 8, "price_per_night": 599, "available_beds": 5, "amenities": ["Window View", "Reading Light", "Power Outlet"], "description": "Wake up to stunning Himalayan views"},
                {"id": "room-mt-2", "name": "Female Only Dorm", "type": "female-only", "beds": 6, "price_per_night": 699, "available_beds": 3, "amenities": ["Private Bathroom", "Hair Dryer", "Lockers"], "description": "Safe and comfortable space for solo female travelers"},
                {"id": "room-mt-3", "name": "Private Double", "type": "private", "beds": 2, "price_per_night": 1799, "available_beds": 2, "amenities": ["En-suite Bathroom", "Balcony", "Heater"], "description": "Perfect for couples or friends"}
            ],
            "rating": 4.9,
            "review_count": 234,
            "host_name": "Rahul Sharma",
            "host_bio": "Born and raised in the mountains, I left my corporate job to create a space where travelers can experience the real Himalayas. Every guest becomes family here.",
            "host_image": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80",
            "safety_features": ["24/7 Security", "Fire Extinguishers", "First Aid Kit", "Emergency Contacts", "CCTV", "Smoke Detectors"],
            "vibe_tags": ["social", "cozy", "adventurous"],
            "highlights": ["Daily community dinners", "Weekly bonfire nights", "Free trekking guidance", "Local experience connections"],
            "latitude": 32.2432,
            "longitude": 77.1892,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "hostel-goa-vibes",
            "name": "Beach Vibes Hostel",
            "destination_id": "dest-goa",
            "tagline": "Chill by day, dance by night",
            "description": "Steps from Anjuna Beach, our hostel is the perfect base for beach lovers and party enthusiasts. We're not just a hostel, we're a lifestyle. Join our sunset sessions, beach cleanups, and spontaneous road trips.",
            "address": "Anjuna Beach Road, Near Curlies, Goa 403509",
            "images": [
                "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=800&q=80",
                "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800&q=80",
                "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&q=80"
            ],
            "amenities": ["Beach Access", "Pool", "Bar", "AC", "Bike Rental", "Yoga Deck", "BBQ Area", "Hammocks", "Surf Boards", "Beach Towels"],
            "rooms": [
                {"id": "room-bv-1", "name": "Beach Dorm", "type": "mixed-dorm", "beds": 10, "price_per_night": 799, "available_beds": 6, "amenities": ["AC", "Personal Locker", "USB Charging"], "description": "Cool and comfortable with beach vibes"},
                {"id": "room-bv-2", "name": "Garden View Private", "type": "private", "beds": 2, "price_per_night": 2299, "available_beds": 2, "amenities": ["AC", "Private Bathroom", "Patio"], "description": "Your private paradise"}
            ],
            "rating": 4.8,
            "review_count": 456,
            "host_name": "Maria Fernandes",
            "host_bio": "Goan by heart, global by soul. I built this hostel to share the magic of Goa with travelers from every corner of the world.",
            "host_image": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80",
            "safety_features": ["Lifeguard on Beach", "CCTV", "Secure Lockers", "Night Security", "Emergency Medical Kit"],
            "vibe_tags": ["party", "beach", "social"],
            "highlights": ["Daily sunset sessions", "Weekly beach cleanups", "Free yoga classes", "Scooter rental deals"],
            "latitude": 15.5837,
            "longitude": 73.7420,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "hostel-rishikesh-flow",
            "name": "Ganga Flow Hostel",
            "destination_id": "dest-rishikesh",
            "tagline": "Find your flow by the Ganges",
            "description": "Wake up to the sound of the Ganges and the bells of morning aarti. Our peaceful hostel offers yoga, meditation, and rafting adventures. Perfect for those seeking both adventure and inner peace.",
            "address": "Lakshman Jhula Road, Rishikesh 249302",
            "images": [
                "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80",
                "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80",
                "https://images.unsplash.com/photo-1584132967334-10e028bd69f7?w=800&q=80"
            ],
            "amenities": ["Yoga Shala", "River View", "Vegetarian Kitchen", "Meditation Room", "Library", "Rafting Desk", "WiFi", "Chai Station"],
            "rooms": [
                {"id": "room-gf-1", "name": "Riverside Dorm", "type": "mixed-dorm", "beds": 6, "price_per_night": 499, "available_beds": 4, "amenities": ["River View", "Locker", "Fan"], "description": "Fall asleep to the sound of the Ganges"},
                {"id": "room-gf-2", "name": "Yogi Private", "type": "private", "beds": 2, "price_per_night": 1499, "available_beds": 2, "amenities": ["Balcony", "Attached Bath", "Yoga Mat"], "description": "Your peaceful retreat"}
            ],
            "rating": 4.9,
            "review_count": 312,
            "host_name": "Swami Anand",
            "host_bio": "After years of traveling, I found my peace in Rishikesh. Now I help others find theirs through yoga, adventure, and community.",
            "host_image": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&q=80",
            "safety_features": ["Certified Rafting Partners", "First Aid", "Emergency Evacuation Plan", "24/7 Support"],
            "vibe_tags": ["peaceful", "spiritual", "wellness"],
            "highlights": ["Free morning yoga", "Daily meditation sessions", "Rafting trips", "Ayurvedic cooking classes"],
            "latitude": 30.1158,
            "longitude": 78.3178,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "hostel-hampi-rocks",
            "name": "Boulder House Hostel",
            "destination_id": "dest-hampi",
            "tagline": "History, boulders, and endless stories",
            "description": "Set among the ancient boulders of Hampi, our hostel offers a unique experience where history meets backpacker culture. Watch the sunset over 14th-century ruins from our rooftop.",
            "address": "Hampi Bazaar, Near Virupaksha Temple, Hampi 583239",
            "images": [
                "https://images.unsplash.com/photo-1590766940554-634a4d5e9710?w=800&q=80",
                "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80"
            ],
            "amenities": ["Rooftop", "Bicycle Rental", "Book Exchange", "Chai Shop", "WiFi", "Common Kitchen", "Luggage Storage"],
            "rooms": [
                {"id": "room-bh-1", "name": "Boulder View Dorm", "type": "mixed-dorm", "beds": 6, "price_per_night": 399, "available_beds": 4, "amenities": ["Fan", "Locker", "Reading Light"], "description": "Budget-friendly with stunning views"},
                {"id": "room-bh-2", "name": "Heritage Room", "type": "private", "beds": 2, "price_per_night": 1199, "available_beds": 2, "amenities": ["Private Bathroom", "AC", "Balcony"], "description": "Traditional architecture with modern comfort"}
            ],
            "rating": 4.8,
            "review_count": 189,
            "host_name": "Karthik Reddy",
            "host_bio": "Local historian turned hostel owner. I love sharing the hidden stories of Hampi with curious travelers.",
            "host_image": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80",
            "safety_features": ["24/7 Reception", "First Aid", "Safe Deposit", "Emergency Contacts"],
            "vibe_tags": ["historic", "budget", "cultural"],
            "highlights": ["Free heritage walks", "Sunset coracle rides", "Boulder climbing trips", "Temple tours"],
            "latitude": 15.3350,
            "longitude": 76.4600,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    
    # Enhanced Experiences (Beyond the Hostel, Into Adventure)
    experiences = [
        {
            "id": "exp-sunrise-trek",
            "title": "Sunrise Treks",
            "destination_id": "dest-manali",
            "description": "Chase the golden hour on curated mountain trails with fellow early risers. Watch the sun paint the Himalayas in shades of gold and pink while sharing the moment with new friends.",
            "short_description": "Chase the golden hour on curated mountain trails with fellow early risers.",
            "image_url": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80",
            "icon": "sunrise",
            "duration": "5-6 hours",
            "price": 1500,
            "price_display": "₹1,500",
            "category": "adventure",
            "difficulty": "moderate",
            "highlights": ["Panoramic Valley Views", "Ancient Temple Visit", "Local Guide", "Chai Break", "Photography Spots"],
            "included": ["Expert Guide", "Transport", "Breakfast", "Temple Offerings", "Photos"],
            "safety_notes": "Wear sturdy shoes and carry water. Not recommended during monsoon.",
            "host_name": "Mountain Tribe Hostel",
            "max_participants": 12,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "exp-food-walks",
            "title": "Local Food Walks",
            "destination_id": "dest-varanasi",
            "description": "Taste authentic flavors with guides who know every hidden street food gem. From the famous Varanasi chaat to secret family recipes, discover India through its incredible cuisine.",
            "short_description": "Taste authentic flavors with guides who know every hidden street food gem.",
            "image_url": "https://images.unsplash.com/photo-1567337710282-00832b415979?w=800&q=80",
            "icon": "utensils",
            "duration": "3-4 hours",
            "price": 999,
            "price_display": "₹999",
            "category": "food",
            "difficulty": "easy",
            "highlights": ["10+ Food Stops", "Local Families", "Hidden Gems", "Cooking Tips", "Vegetarian Options"],
            "included": ["All Food Tastings", "Local Guide", "Water", "Recipe Cards"],
            "safety_notes": "Inform us of any allergies. Comfortable walking shoes recommended.",
            "host_name": "Local Foodie Collective",
            "max_participants": 8,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "exp-bonfire-nights",
            "title": "Bonfire Nights",
            "destination_id": "dest-manali",
            "description": "Stories, songs, and stargazing with travelers from across the globe. Our legendary bonfire nights have created countless friendships and even a few love stories.",
            "short_description": "Stories, songs, and stargazing with travelers from across the globe.",
            "image_url": "https://images.unsplash.com/photo-1475483768296-6163e08872a1?w=800&q=80",
            "icon": "flame",
            "duration": "4 hours",
            "price": 500,
            "price_display": "₹500",
            "category": "social",
            "difficulty": "easy",
            "highlights": ["Live Music", "Stargazing", "Hot Chocolate", "Story Sharing", "New Friends"],
            "included": ["Bonfire Setup", "Snacks", "Hot Beverages", "Blankets", "Music"],
            "safety_notes": "Dress warmly. Fire safety equipment on site.",
            "host_name": "Mountain Tribe Hostel",
            "max_participants": 30,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "exp-photo-expedition",
            "title": "Photo Expeditions",
            "destination_id": "dest-hampi",
            "description": "Capture breathtaking moments with photography-focused group adventures. Learn from professional photographers while exploring Hampi's surreal boulder landscapes and ancient ruins.",
            "short_description": "Capture breathtaking moments with photography-focused group adventures.",
            "image_url": "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=800&q=80",
            "icon": "camera",
            "duration": "Full day",
            "price": 2500,
            "price_display": "₹2,500",
            "category": "cultural",
            "difficulty": "easy",
            "highlights": ["Golden Hour Shoots", "Hidden Locations", "Pro Tips", "Photo Editing Session", "Group Portfolio"],
            "included": ["Professional Photographer", "Transport", "Lunch", "Editing Tutorial"],
            "safety_notes": "Bring your own camera/phone. Sun protection recommended.",
            "host_name": "Hampi Photo Tours",
            "max_participants": 10,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "exp-multi-day-hike",
            "title": "Multi-Day Hikes",
            "destination_id": "dest-ladakh",
            "description": "Epic journeys through untouched landscapes with expert local guides. Trek through high-altitude deserts, ancient monasteries, and remote villages that few tourists ever see.",
            "short_description": "Epic journeys through untouched landscapes with expert local guides.",
            "image_url": "https://images.unsplash.com/photo-1551632811-561732d1e306?w=800&q=80",
            "icon": "mountain",
            "duration": "3-5 days",
            "price": 15000,
            "price_display": "₹15,000",
            "category": "adventure",
            "difficulty": "challenging",
            "highlights": ["Remote Villages", "Monastery Stays", "Local Cuisine", "Wildlife Spotting", "Cultural Immersion"],
            "included": ["Expert Guide", "All Meals", "Camping Equipment", "Permits", "First Aid"],
            "safety_notes": "Good fitness required. Altitude acclimatization needed.",
            "host_name": "Ladakh Adventures",
            "max_participants": 8,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "exp-wilderness-camping",
            "title": "Wilderness Camping",
            "destination_id": "dest-rishikesh",
            "description": "Sleep under the stars in carefully selected off-grid destinations. Experience the raw beauty of nature with riverside camps, bonfire cooking, and zero light pollution.",
            "short_description": "Sleep under the stars in carefully selected off-grid destinations.",
            "image_url": "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=800&q=80",
            "icon": "tent",
            "duration": "2 days, 1 night",
            "price": 3500,
            "price_display": "₹3,500",
            "category": "nature",
            "difficulty": "moderate",
            "highlights": ["Riverside Location", "Star Gazing", "Bonfire Cooking", "Morning Yoga", "Nature Walks"],
            "included": ["Tent & Sleeping Bag", "All Meals", "Transport", "Guide", "Activities"],
            "safety_notes": "Waterproof gear provided. Not suitable during heavy monsoon.",
            "host_name": "Ganga Flow Hostel",
            "max_participants": 15,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "exp-rafting",
            "title": "White Water Rafting",
            "destination_id": "dest-rishikesh",
            "description": "Feel the rush of the Ganges! Our Grade III-IV rafting expedition takes you through 16km of thrilling rapids with cliff jumping and riverside beach stops.",
            "short_description": "16km of thrilling rapids, cliff jumping, and riverside adventures.",
            "image_url": "https://images.unsplash.com/photo-1530866495561-507c9faab2ed?w=800&q=80",
            "icon": "waves",
            "duration": "4 hours",
            "price": 1200,
            "price_display": "₹1,200",
            "category": "adventure",
            "difficulty": "moderate",
            "highlights": ["16km Rapids", "Cliff Jumping", "Beach Stop", "Professional Guides", "GoPro Photos"],
            "included": ["All Equipment", "Transport", "Light Snacks", "Photos", "Safety Briefing"],
            "safety_notes": "Must know basic swimming. Age 14+ only. Life jackets mandatory.",
            "host_name": "Ganga Flow Hostel",
            "max_participants": 20,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    
    # Enhanced Stories
    stories = [
        {
            "id": "story-elena",
            "title": "How a Solo Trip Turned Into a Life-Changing Year",
            "excerpt": "I booked a 5-night stay in Manali. Fourteen months later, I'm still traveling...",
            "content": "I booked a 5-night stay in Manali. Fourteen months later, I'm still traveling, have visited 12 countries, and found a community that feels like home. It started with a simple question at the hostel's communal dinner: 'What's your story?' That night, surrounded by strangers who would become lifelong friends, I realized I had been living someone else's life. The corporate ladder I was climbing led nowhere I wanted to go. Within a week, I had quit my job over email. Within a month, I had found remote work. Within a year, I had found myself. The hostels became my home, the travelers became my family, and the world became my classroom.",
            "author_name": "Elena Rodriguez",
            "author_avatar": "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&q=80",
            "author_location": "From Barcelona, Spain",
            "destination": "Manali",
            "image_url": "https://images.unsplash.com/photo-1585409677983-0f6c41ca9c3b?w=800&q=80",
            "likes": 847,
            "comments": 56,
            "read_time": "8 min",
            "featured": True,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "story-marcus",
            "title": "From Corporate Burnout to Digital Nomad Freedom",
            "excerpt": "Leaving my 6-figure job felt insane. But sitting on that beach, laptop open...",
            "content": "Leaving my 6-figure job felt insane. But sitting on that beach, laptop open, surrounded by new friends, I knew I made the right choice. The journey started at Beach Vibes Hostel in Goa. I came for a weekend escape from Mumbai's chaos. I found a community of remote workers, freelancers, and dreamers who showed me another way to live. They weren't rich, but they were wealthy in experiences. They worked hard, but they worked on their terms. Six months later, I had transitioned to freelance consulting, built a location-independent income, and discovered that success isn't measured by your salary—it's measured by your freedom.",
            "author_name": "Marcus Chen",
            "author_avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80",
            "author_location": "From Mumbai, India",
            "destination": "Goa",
            "image_url": "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800&q=80",
            "likes": 623,
            "comments": 42,
            "read_time": "6 min",
            "featured": True,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "story-priya",
            "title": "Rediscovering My Roots Through Backpacking",
            "excerpt": "As an Indian living abroad, I thought I knew my country. Backpacking showed me...",
            "content": "As an Indian living abroad, I thought I knew my country. Backpacking showed me the India tourists never see—and the one I'd been missing. Growing up in the US, India was a place I visited for family weddings and festivals. It was crowded, chaotic, and confusing. But when I returned as a backpacker, staying in hostels and traveling with locals, I discovered a different India. In Hampi, I learned about empires that rivaled Rome. In Rishikesh, I found spiritual practices my grandmother had tried to teach me. In Varanasi, I understood the cycle of life and death that defines our culture. This wasn't just travel—it was coming home.",
            "author_name": "Priya Sharma",
            "author_avatar": "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&q=80",
            "author_location": "From Sydney, Australia",
            "destination": "Hampi",
            "image_url": "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=800&q=80",
            "likes": 912,
            "comments": 78,
            "read_time": "10 min",
            "featured": True,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    
    # Enhanced Testimonials
    testimonials = [
        {
            "id": "test-1",
            "name": "Sarah K.",
            "initial": "S",
            "avatar": "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&q=80",
            "location": "From Berlin, Germany",
            "quote": "I came for a week and stayed for a month. The people I met here are now family.",
            "rating": 5
        },
        {
            "id": "test-2",
            "name": "Raj M.",
            "initial": "R",
            "avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80",
            "location": "From Mumbai, India",
            "quote": "Solo travel was scary until I found Offbeat. Now I have friends in every city.",
            "rating": 5
        },
        {
            "id": "test-3",
            "name": "Emma T.",
            "initial": "E",
            "avatar": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80",
            "location": "From Sydney, Australia",
            "quote": "This isn't just a hostel network. It's a movement of genuine human connection.",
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
    return {"message": "Offbeat Packers API", "version": "2.0", "status": "running"}

@api_router.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "services": {
            "database": "connected",
            "razorpay": "configured" if razorpay_client else "test_mode",
            "email": "configured" if (RESEND_API_KEY and RESEND_API_KEY != 're_your_api_key_here') else "test_mode"
        }
    }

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
