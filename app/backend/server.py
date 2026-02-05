Now let me create all the files for the restaurant website in parallel:
Action: file_editor create /app/backend/server.py --file-text "from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix=\"/api\")

# ==================== MODELS ====================

class MenuItem(BaseModel):
    model_config = ConfigDict(extra=\"ignore\")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str
    price: float
    category: str
    image: str
    is_vegetarian: bool = False
    is_signature: bool = False

class MenuItemCreate(BaseModel):
    name: str
    description: str
    price: float
    category: str
    image: str
    is_vegetarian: bool = False
    is_signature: bool = False

class Reservation(BaseModel):
    model_config = ConfigDict(extra=\"ignore\")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: EmailStr
    phone: str
    date: str
    time: str
    guests: int
    special_requests: Optional[str] = \"\"
    status: str = \"pending\"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class ReservationCreate(BaseModel):
    name: str
    email: EmailStr
    phone: str
    date: str
    time: str
    guests: int
    special_requests: Optional[str] = \"\"

class OrderItem(BaseModel):
    item_id: str
    name: str
    price: float
    quantity: int

class Order(BaseModel):
    model_config = ConfigDict(extra=\"ignore\")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    customer_name: str
    customer_phone: str
    customer_email: EmailStr
    address: str
    items: List[OrderItem]
    total: float
    status: str = \"pending\"
    payment_method: str = \"cod\"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class OrderCreate(BaseModel):
    customer_name: str
    customer_phone: str
    customer_email: EmailStr
    address: str
    items: List[OrderItem]
    total: float
    payment_method: str = \"cod\"

class Review(BaseModel):
    model_config = ConfigDict(extra=\"ignore\")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    rating: int
    comment: str
    date: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class ReviewCreate(BaseModel):
    name: str
    rating: int
    comment: str

class ContactMessage(BaseModel):
    model_config = ConfigDict(extra=\"ignore\")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: EmailStr
    phone: str
    message: str
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class ContactMessageCreate(BaseModel):
    name: str
    email: EmailStr
    phone: str
    message: str

class Event(BaseModel):
    model_config = ConfigDict(extra=\"ignore\")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    description: str
    date: str
    time: str
    image: str

# ==================== ROUTES ====================

@api_router.get(\"/\")
async def root():
    return {\"message\": \"Romeo Lane Karnal API\"}

# Menu Routes
@api_router.get(\"/menu\", response_model=List[MenuItem])
async def get_menu():
    items = await db.menu_items.find({}, {\"_id\": 0}).to_list(1000)
    return items

@api_router.get(\"/menu/{category}\", response_model=List[MenuItem])
async def get_menu_by_category(category: str):
    items = await db.menu_items.find({\"category\": category}, {\"_id\": 0}).to_list(1000)
    return items

@api_router.post(\"/menu\", response_model=MenuItem)
async def create_menu_item(item: MenuItemCreate):
    menu_item = MenuItem(**item.model_dump())
    doc = menu_item.model_dump()
    await db.menu_items.insert_one(doc)
    return menu_item

# Reservation Routes
@api_router.post(\"/reservations\", response_model=Reservation)
async def create_reservation(reservation: ReservationCreate):
    res_obj = Reservation(**reservation.model_dump())
    doc = res_obj.model_dump()
    await db.reservations.insert_one(doc)
    return res_obj

@api_router.get(\"/reservations\", response_model=List[Reservation])
async def get_reservations():
    reservations = await db.reservations.find({}, {\"_id\": 0}).to_list(1000)
    return reservations

# Order Routes
@api_router.post(\"/orders\", response_model=Order)
async def create_order(order: OrderCreate):
    order_obj = Order(**order.model_dump())
    doc = order_obj.model_dump()
    await db.orders.insert_one(doc)
    return order_obj

@api_router.get(\"/orders\", response_model=List[Order])
async def get_orders():
    orders = await db.orders.find({}, {\"_id\": 0}).to_list(1000)
    return orders

# Reviews Routes
@api_router.get(\"/reviews\", response_model=List[Review])
async def get_reviews():
    reviews = await db.reviews.find({}, {\"_id\": 0}).to_list(100)
    return reviews

@api_router.post(\"/reviews\", response_model=Review)
async def create_review(review: ReviewCreate):
    review_obj = Review(**review.model_dump())
    doc = review_obj.model_dump()
    await db.reviews.insert_one(doc)
    return review_obj

# Contact Routes
@api_router.post(\"/contact\", response_model=ContactMessage)
async def create_contact_message(message: ContactMessageCreate):
    msg_obj = ContactMessage(**message.model_dump())
    doc = msg_obj.model_dump()
    await db.contact_messages.insert_one(doc)
    return msg_obj

# Events Routes
@api_router.get(\"/events\", response_model=List[Event])
async def get_events():
    events = await db.events.find({}, {\"_id\": 0}).to_list(100)
    return events

# Seed Data Route
@api_router.post(\"/seed\")
async def seed_data():
    # Seed Menu Items
    menu_items = [
        # Indian Cuisine
        {\"id\": str(uuid.uuid4()), \"name\": \"Butter Chicken\", \"description\": \"Tender chicken in rich, creamy tomato sauce with aromatic spices\", \"price\": 450, \"category\": \"indian\", \"image\": \"https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=800\", \"is_vegetarian\": False, \"is_signature\": True},
        {\"id\": str(uuid.uuid4()), \"name\": \"Paneer Tikka Masala\", \"description\": \"Grilled cottage cheese in spiced gravy with bell peppers\", \"price\": 380, \"category\": \"indian\", \"image\": \"https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=800\", \"is_vegetarian\": True, \"is_signature\": False},
        {\"id\": str(uuid.uuid4()), \"name\": \"Dal Makhani\", \"description\": \"Black lentils slow-cooked overnight in butter and cream\", \"price\": 320, \"category\": \"indian\", \"image\": \"https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=800\", \"is_vegetarian\": True, \"is_signature\": True},
        {\"id\": str(uuid.uuid4()), \"name\": \"Biryani Hyderabadi\", \"description\": \"Fragrant basmati rice layered with spiced lamb\", \"price\": 520, \"category\": \"indian\", \"image\": \"https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800\", \"is_vegetarian\": False, \"is_signature\": True},
        # Continental
        {\"id\": str(uuid.uuid4()), \"name\": \"Grilled Ribeye Steak\", \"description\": \"Premium cut with herb butter and roasted vegetables\", \"price\": 1200, \"category\": \"continental\", \"image\": \"https://images.unsplash.com/photo-1600891964092-4316c288032e?w=800\", \"is_vegetarian\": False, \"is_signature\": True},
        {\"id\": str(uuid.uuid4()), \"name\": \"Truffle Mushroom Risotto\", \"description\": \"Creamy arborio rice with wild mushrooms and truffle oil\", \"price\": 650, \"category\": \"continental\", \"image\": \"https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=800\", \"is_vegetarian\": True, \"is_signature\": False},
        {\"id\": str(uuid.uuid4()), \"name\": \"Grilled Salmon\", \"description\": \"Atlantic salmon with lemon dill sauce and asparagus\", \"price\": 950, \"category\": \"continental\", \"image\": \"https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=800\", \"is_vegetarian\": False, \"is_signature\": False},
        # Asian
        {\"id\": str(uuid.uuid4()), \"name\": \"Thai Green Curry\", \"description\": \"Coconut milk curry with vegetables and Thai basil\", \"price\": 420, \"category\": \"asian\", \"image\": \"https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?w=800\", \"is_vegetarian\": True, \"is_signature\": False},
        {\"id\": str(uuid.uuid4()), \"name\": \"Kung Pao Chicken\", \"description\": \"Wok-tossed chicken with peanuts and dried chilies\", \"price\": 450, \"category\": \"asian\", \"image\": \"https://images.unsplash.com/photo-1525755662778-989d0524087e?w=800\", \"is_vegetarian\": False, \"is_signature\": True},
        {\"id\": str(uuid.uuid4()), \"name\": \"Dim Sum Platter\", \"description\": \"Assorted steamed dumplings with dipping sauces\", \"price\": 580, \"category\": \"asian\", \"image\": \"https://images.unsplash.com/photo-1496116218417-1a781b1c416c?w=800\", \"is_vegetarian\": False, \"is_signature\": False},
        # Italian
        {\"id\": str(uuid.uuid4()), \"name\": \"Truffle Pasta\", \"description\": \"Fresh tagliatelle with black truffle and parmesan\", \"price\": 750, \"category\": \"italian\", \"image\": \"https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=800\", \"is_vegetarian\": True, \"is_signature\": True},
        {\"id\": str(uuid.uuid4()), \"name\": \"Margherita Pizza\", \"description\": \"San Marzano tomatoes, fresh mozzarella, basil\", \"price\": 480, \"category\": \"italian\", \"image\": \"https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=800\", \"is_vegetarian\": True, \"is_signature\": False},
        {\"id\": str(uuid.uuid4()), \"name\": \"Osso Buco\", \"description\": \"Braised veal shanks with gremolata and saffron risotto\", \"price\": 1100, \"category\": \"italian\", \"image\": \"https://images.unsplash.com/photo-1544025162-d76694265947?w=800\", \"is_vegetarian\": False, \"is_signature\": True},
        # Signature Platters
        {\"id\": str(uuid.uuid4()), \"name\": \"Romeo's Grand Platter\", \"description\": \"Selection of premium kebabs, tikkas, and grilled meats\", \"price\": 2500, \"category\": \"platters\", \"image\": \"https://images.unsplash.com/photo-1628497622763-36456bb4d56b?w=800\", \"is_vegetarian\": False, \"is_signature\": True},
        {\"id\": str(uuid.uuid4()), \"name\": \"Seafood Tower\", \"description\": \"Fresh oysters, prawns, lobster, and crab\", \"price\": 3200, \"category\": \"platters\", \"image\": \"https://images.unsplash.com/photo-1615141982883-c7ad0e69fd62?w=800\", \"is_vegetarian\": False, \"is_signature\": True},
        # Cocktails
        {\"id\": str(uuid.uuid4()), \"name\": \"Romeo's Signature\", \"description\": \"Vodka, elderflower, passion fruit, champagne top\", \"price\": 650, \"category\": \"cocktails\", \"image\": \"https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=800\", \"is_vegetarian\": True, \"is_signature\": True},
        {\"id\": str(uuid.uuid4()), \"name\": \"Neon Nights\", \"description\": \"Blue curacao, gin, tonic, citrus twist\", \"price\": 550, \"category\": \"cocktails\", \"image\": \"https://images.unsplash.com/photo-1597241693839-07d7fb803af1?w=800\", \"is_vegetarian\": True, \"is_signature\": True},
        {\"id\": str(uuid.uuid4()), \"name\": \"Old Fashioned\", \"description\": \"Bourbon, bitters, sugar, orange peel\", \"price\": 600, \"category\": \"cocktails\", \"image\": \"https://images.unsplash.com/photo-1470337458703-46ad1756a187?w=800\", \"is_vegetarian\": True, \"is_signature\": False},
        {\"id\": str(uuid.uuid4()), \"name\": \"Espresso Martini\", \"description\": \"Vodka, fresh espresso, coffee liqueur\", \"price\": 580, \"category\": \"cocktails\", \"image\": \"https://images.unsplash.com/photo-1545438102-799c3991ffef?w=800\", \"is_vegetarian\": True, \"is_signature\": False},
        # Mocktails
        {\"id\": str(uuid.uuid4()), \"name\": \"Virgin Mojito\", \"description\": \"Fresh mint, lime, soda, sugar syrup\", \"price\": 250, \"category\": \"mocktails\", \"image\": \"https://images.unsplash.com/photo-1546171753-97d7676e4602?w=800\", \"is_vegetarian\": True, \"is_signature\": False},
        {\"id\": str(uuid.uuid4()), \"name\": \"Sunset Splash\", \"description\": \"Orange, mango, grenadine, sparkling water\", \"price\": 280, \"category\": \"mocktails\", \"image\": \"https://images.unsplash.com/photo-1560508180-03f285f67ded?w=800\", \"is_vegetarian\": True, \"is_signature\": True},
    ]
    
    await db.menu_items.delete_many({})
    await db.menu_items.insert_many(menu_items)
    
    # Seed Reviews
    reviews = [
        {\"id\": str(uuid.uuid4()), \"name\": \"Rahul Sharma\", \"rating\": 5, \"comment\": \"Absolutely stunning ambiance! The cocktails are divine and the food is top-notch. Best nightlife spot in Karnal!\", \"date\": \"2024-12-01\"},
        {\"id\": str(uuid.uuid4()), \"name\": \"Priya Singh\", \"rating\": 5, \"comment\": \"Celebrated my birthday here - the team made it so special! Amazing DJ nights and the butter chicken is to die for.\", \"date\": \"2024-11-28\"},
        {\"id\": str(uuid.uuid4()), \"name\": \"Amit Verma\", \"rating\": 4, \"comment\": \"Great vibes, excellent service. The live music on weekends is fantastic. A bit pricey but worth every penny.\", \"date\": \"2024-11-25\"},
        {\"id\": str(uuid.uuid4()), \"name\": \"Neha Gupta\", \"rating\": 5, \"comment\": \"The interior design is absolutely gorgeous! Perfect for date nights. Romeo's Signature cocktail is a must-try!\", \"date\": \"2024-11-20\"},
        {\"id\": str(uuid.uuid4()), \"name\": \"Vikram Malhotra\", \"rating\": 5, \"comment\": \"Best lounge in Haryana! The seafood platter was incredible. Will definitely be coming back.\", \"date\": \"2024-11-15\"},
    ]
    
    await db.reviews.delete_many({})
    await db.reviews.insert_many(reviews)
    
    # Seed Events
    events = [
        {\"id\": str(uuid.uuid4()), \"title\": \"NYE Gala 2025\", \"description\": \"Ring in the new year with live DJ, unlimited drinks, and gourmet dinner\", \"date\": \"2024-12-31\", \"time\": \"20:00\", \"image\": \"https://images.unsplash.com/photo-1467810563316-b5476525c0f9?w=800\"},
        {\"id\": str(uuid.uuid4()), \"title\": \"Saturday Night Fever\", \"description\": \"Weekly DJ night featuring top Bollywood and International hits\", \"date\": \"Every Saturday\", \"time\": \"21:00\", \"image\": \"https://images.unsplash.com/photo-1429962714451-bb934ecdc4ec?w=800\"},
        {\"id\": str(uuid.uuid4()), \"title\": \"Live Band Sundays\", \"description\": \"Enjoy soulful live music with premium brunch experience\", \"date\": \"Every Sunday\", \"time\": \"12:00\", \"image\": \"https://images.unsplash.com/photo-1501612780327-45045538702b?w=800\"},
        {\"id\": str(uuid.uuid4()), \"title\": \"Ladies Night\", \"description\": \"Special offers for ladies - complimentary cocktails and appetizers\", \"date\": \"Every Wednesday\", \"time\": \"19:00\", \"image\": \"https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800\"},
    ]
    
    await db.events.delete_many({})
    await db.events.insert_many(events)
    
    return {\"message\": \"Database seeded successfully!\"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=[\"*\"],
    allow_headers=[\"*\"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event(\"shutdown\")
async def shutdown_db_client():
    client.close()
"
Observation: Overwrite successful: /app/backend/server.py
