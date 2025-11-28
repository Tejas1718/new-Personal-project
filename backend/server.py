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
JWT_SECRET = os.environ.get('JWT_SECRET', 'your-secret-key-change-in-production')
JWT_ALGORITHM = 'HS256'
JWT_EXPIRATION_HOURS = 24

security = HTTPBearer()

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# ================== Models ==================

class StudentRegister(BaseModel):
    name: str
    email: EmailStr
    rollNo: str
    password: str

class StudentLogin(BaseModel):
    email: EmailStr
    password: str

class AdminLogin(BaseModel):
    email: EmailStr
    password: str

class Student(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name: str
    email: str
    rollNo: str

class Admin(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    email: str

class NoticeCreate(BaseModel):
    title: str
    description: str
    category: str
    startDate: str
    endDate: str
    imageUrl: Optional[str] = None

class NoticeUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    startDate: Optional[str] = None
    endDate: Optional[str] = None
    imageUrl: Optional[str] = None

class Notice(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    title: str
    description: str
    category: str
    startDate: str
    endDate: str
    imageUrl: Optional[str] = None
    timestamp: str

class AuthResponse(BaseModel):
    token: str
    user: dict
    role: str

class ContactMessage(BaseModel):
    name: str
    email: EmailStr
    message: str

# ================== Helper Functions ==================

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(user_id: str, role: str) -> str:
    payload = {
        'user_id': user_id,
        'role': role,
        'exp': datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def verify_token(token: str) -> dict:
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    return verify_token(token)

async def get_admin_user(current_user: dict = Depends(get_current_user)):
    if current_user.get('role') != 'admin':
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user

# ================== Routes ==================

@api_router.get("/")
async def root():
    return {"message": "College Notify API"}

# Student Routes
@api_router.post("/student/register", response_model=AuthResponse)
async def register_student(student: StudentRegister):
    # Check if email already exists
    existing = await db.students.find_one({"email": student.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Check if roll number already exists
    existing_roll = await db.students.find_one({"rollNo": student.rollNo})
    if existing_roll:
        raise HTTPException(status_code=400, detail="Roll number already registered")
    
    # Create student
    student_id = str(uuid.uuid4())
    student_doc = {
        "id": student_id,
        "name": student.name,
        "email": student.email,
        "rollNo": student.rollNo,
        "password": hash_password(student.password),
        "createdAt": datetime.now(timezone.utc).isoformat()
    }
    
    await db.students.insert_one(student_doc)
    
    token = create_token(student_id, 'student')
    
    return AuthResponse(
        token=token,
        user={
            "id": student_id,
            "name": student.name,
            "email": student.email,
            "rollNo": student.rollNo
        },
        role='student'
    )

@api_router.post("/student/login", response_model=AuthResponse)
async def login_student(credentials: StudentLogin):
    student = await db.students.find_one({"email": credentials.email})
    if not student:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not verify_password(credentials.password, student['password']):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_token(student['id'], 'student')
    
    return AuthResponse(
        token=token,
        user={
            "id": student['id'],
            "name": student['name'],
            "email": student['email'],
            "rollNo": student['rollNo']
        },
        role='student'
    )

@api_router.get("/student/profile", response_model=Student)
async def get_student_profile(current_user: dict = Depends(get_current_user)):
    if current_user.get('role') != 'student':
        raise HTTPException(status_code=403, detail="Student access required")
    
    student = await db.students.find_one({"id": current_user['user_id']}, {"_id": 0, "password": 0})
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    
    return Student(**student)

# Admin Routes
@api_router.post("/admin/login", response_model=AuthResponse)
async def login_admin(credentials: AdminLogin):
    admin = await db.admins.find_one({"email": credentials.email})
    if not admin:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not verify_password(credentials.password, admin['password']):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_token(admin['id'], 'admin')
    
    return AuthResponse(
        token=token,
        user={
            "id": admin['id'],
            "email": admin['email']
        },
        role='admin'
    )

@api_router.post("/admin/create-default")
async def create_default_admin():
    """Development endpoint to create default admin"""
    existing = await db.admins.find_one({"email": "admin@college.com"})
    if existing:
        return {"message": "Default admin already exists"}
    
    admin_id = str(uuid.uuid4())
    admin_doc = {
        "id": admin_id,
        "email": "admin@college.com",
        "password": hash_password("admin123"),
        "createdAt": datetime.now(timezone.utc).isoformat()
    }
    
    await db.admins.insert_one(admin_doc)
    return {"message": "Default admin created", "email": "admin@college.com", "password": "admin123"}

# Notice Routes
@api_router.post("/notices", response_model=Notice)
async def create_notice(notice: NoticeCreate, current_user: dict = Depends(get_admin_user)):
    notice_id = str(uuid.uuid4())
    notice_doc = {
        "id": notice_id,
        "title": notice.title,
        "description": notice.description,
        "category": notice.category,
        "startDate": notice.startDate,
        "endDate": notice.endDate,
        "imageUrl": notice.imageUrl,
        "timestamp": datetime.now(timezone.utc).isoformat()
    }
    
    await db.notices.insert_one(notice_doc)
    return Notice(**notice_doc)

@api_router.get("/notices", response_model=List[Notice])
async def get_notices(category: Optional[str] = None):
    query = {}
    if category and category != "All":
        query["category"] = category
    
    notices = await db.notices.find(query, {"_id": 0}).sort("timestamp", -1).to_list(1000)
    return [Notice(**notice) for notice in notices]

@api_router.get("/notices/{notice_id}", response_model=Notice)
async def get_notice(notice_id: str):
    notice = await db.notices.find_one({"id": notice_id}, {"_id": 0})
    if not notice:
        raise HTTPException(status_code=404, detail="Notice not found")
    return Notice(**notice)

@api_router.put("/notices/{notice_id}", response_model=Notice)
async def update_notice(notice_id: str, notice_update: NoticeUpdate, current_user: dict = Depends(get_admin_user)):
    existing = await db.notices.find_one({"id": notice_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Notice not found")
    
    update_data = {k: v for k, v in notice_update.model_dump().items() if v is not None}
    
    if update_data:
        await db.notices.update_one({"id": notice_id}, {"$set": update_data})
    
    updated_notice = await db.notices.find_one({"id": notice_id}, {"_id": 0})
    return Notice(**updated_notice)

@api_router.delete("/notices/{notice_id}")
async def delete_notice(notice_id: str, current_user: dict = Depends(get_admin_user)):
    result = await db.notices.delete_one({"id": notice_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Notice not found")
    return {"message": "Notice deleted successfully"}

@api_router.get("/categories")
async def get_categories():
    return {
        "categories": [
            "All",
            "Exams",
            "Events",
            "Scholarships",
            "Placements",
            "Sports",
            "Cultural",
            "Academic",
            "General"
        ]
    }

@api_router.post("/contact")
async def contact_admin(message: ContactMessage, current_user: dict = Depends(get_current_user)):
    message_id = str(uuid.uuid4())
    message_doc = {
        "id": message_id,
        "name": message.name,
        "email": message.email,
        "message": message.message,
        "userId": current_user['user_id'],
        "timestamp": datetime.now(timezone.utc).isoformat()
    }
    
    await db.contact_messages.insert_one(message_doc)
    return {"message": "Message sent successfully"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()