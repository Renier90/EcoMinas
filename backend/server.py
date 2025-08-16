from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timedelta
import jwt
from passlib.context import CryptContext
import hashlib

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Security
security = HTTPBearer()
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
SECRET_KEY = "academic_management_secret_key_2025"
ALGORITHM = "HS256"

# Create the main app without a prefix
app = FastAPI(title="Academic Management System", version="1.0.0")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Models
class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    full_name: str
    role: str  # "student", "teacher", "admin"
    created_at: datetime = Field(default_factory=datetime.utcnow)
    is_active: bool = True

class UserCreate(BaseModel):
    email: str
    password: str
    full_name: str
    role: str

class UserLogin(BaseModel):
    email: str
    password: str

class Course(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    description: str
    teacher_id: str
    students: List[str] = []
    created_at: datetime = Field(default_factory=datetime.utcnow)
    is_active: bool = True

class CourseCreate(BaseModel):
    title: str
    description: str

class Assignment(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    description: str
    course_id: str
    teacher_id: str
    due_date: datetime
    created_at: datetime = Field(default_factory=datetime.utcnow)
    max_score: int = 100

class AssignmentCreate(BaseModel):
    title: str
    description: str
    course_id: str
    due_date: datetime
    max_score: int = 100

class Submission(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    assignment_id: str
    student_id: str
    content: str
    submitted_at: datetime = Field(default_factory=datetime.utcnow)
    score: Optional[int] = None
    feedback: Optional[str] = None

class SubmissionCreate(BaseModel):
    assignment_id: str
    content: str

class Grade(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    submission_id: str
    student_id: str
    course_id: str
    assignment_id: str
    score: int
    feedback: Optional[str] = None
    graded_at: datetime = Field(default_factory=datetime.utcnow)

class GradeCreate(BaseModel):
    submission_id: str
    score: int
    feedback: Optional[str] = None

# Utility functions
def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(hours=24)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid authentication credentials")
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid authentication credentials")
    
    user = await db.users.find_one({"id": user_id})
    if user is None:
        raise HTTPException(status_code=401, detail="User not found")
    return User(**user)

# Routes
@api_router.get("/")
async def root():
    return {"message": "Academic Management System API", "version": "1.0.0"}

# Authentication routes
@api_router.post("/register", response_model=dict)
async def register(user_data: UserCreate):
    existing_user = await db.users.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_password = get_password_hash(user_data.password)
    user_dict = user_data.dict()
    del user_dict["password"]
    user_obj = User(**user_dict)
    
    await db.users.insert_one({**user_obj.dict(), "hashed_password": hashed_password})
    
    access_token = create_access_token(data={"sub": user_obj.id})
    return {"access_token": access_token, "token_type": "bearer", "user": user_obj}

@api_router.post("/login", response_model=dict)
async def login(user_credentials: UserLogin):
    user = await db.users.find_one({"email": user_credentials.email})
    if not user or not verify_password(user_credentials.password, user["hashed_password"]):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
    
    access_token = create_access_token(data={"sub": user["id"]})
    user_obj = User(**user)
    return {"access_token": access_token, "token_type": "bearer", "user": user_obj}

@api_router.get("/me", response_model=User)
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user

# Course routes
@api_router.post("/courses", response_model=Course)
async def create_course(course_data: CourseCreate, current_user: User = Depends(get_current_user)):
    if current_user.role not in ["teacher", "admin"]:
        raise HTTPException(status_code=403, detail="Only teachers and admins can create courses")
    
    course_dict = course_data.dict()
    course_dict["teacher_id"] = current_user.id
    course_obj = Course(**course_dict)
    
    await db.courses.insert_one(course_obj.dict())
    return course_obj

@api_router.get("/courses", response_model=List[Course])
async def get_courses(current_user: User = Depends(get_current_user)):
    if current_user.role == "student":
        courses = await db.courses.find({"students": current_user.id}).to_list(1000)
    elif current_user.role == "teacher":
        courses = await db.courses.find({"teacher_id": current_user.id}).to_list(1000)
    else:  # admin
        courses = await db.courses.find().to_list(1000)
    
    return [Course(**course) for course in courses]

@api_router.post("/courses/{course_id}/enroll")
async def enroll_in_course(course_id: str, current_user: User = Depends(get_current_user)):
    if current_user.role != "student":
        raise HTTPException(status_code=403, detail="Only students can enroll in courses")
    
    course = await db.courses.find_one({"id": course_id})
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    
    if current_user.id not in course["students"]:
        await db.courses.update_one(
            {"id": course_id},
            {"$push": {"students": current_user.id}}
        )
    
    return {"message": "Successfully enrolled in course"}

# Assignment routes
@api_router.post("/assignments", response_model=Assignment)
async def create_assignment(assignment_data: AssignmentCreate, current_user: User = Depends(get_current_user)):
    if current_user.role not in ["teacher", "admin"]:
        raise HTTPException(status_code=403, detail="Only teachers and admins can create assignments")
    
    assignment_dict = assignment_data.dict()
    assignment_dict["teacher_id"] = current_user.id
    assignment_obj = Assignment(**assignment_dict)
    
    await db.assignments.insert_one(assignment_obj.dict())
    return assignment_obj

@api_router.get("/assignments", response_model=List[Assignment])
async def get_assignments(current_user: User = Depends(get_current_user)):
    if current_user.role == "student":
        enrolled_courses = await db.courses.find({"students": current_user.id}).to_list(1000)
        course_ids = [course["id"] for course in enrolled_courses]
        assignments = await db.assignments.find({"course_id": {"$in": course_ids}}).to_list(1000)
    elif current_user.role == "teacher":
        assignments = await db.assignments.find({"teacher_id": current_user.id}).to_list(1000)
    else:  # admin
        assignments = await db.assignments.find().to_list(1000)
    
    return [Assignment(**assignment) for assignment in assignments]

# Submission routes
@api_router.post("/submissions", response_model=Submission)
async def submit_assignment(submission_data: SubmissionCreate, current_user: User = Depends(get_current_user)):
    if current_user.role != "student":
        raise HTTPException(status_code=403, detail="Only students can submit assignments")
    
    submission_dict = submission_data.dict()
    submission_dict["student_id"] = current_user.id
    submission_obj = Submission(**submission_dict)
    
    await db.submissions.insert_one(submission_obj.dict())
    return submission_obj

@api_router.get("/submissions", response_model=List[Submission])
async def get_submissions(current_user: User = Depends(get_current_user)):
    if current_user.role == "student":
        submissions = await db.submissions.find({"student_id": current_user.id}).to_list(1000)
    elif current_user.role == "teacher":
        teacher_assignments = await db.assignments.find({"teacher_id": current_user.id}).to_list(1000)
        assignment_ids = [assignment["id"] for assignment in teacher_assignments]
        submissions = await db.submissions.find({"assignment_id": {"$in": assignment_ids}}).to_list(1000)
    else:  # admin
        submissions = await db.submissions.find().to_list(1000)
    
    return [Submission(**submission) for submission in submissions]

# Grading routes
@api_router.post("/submissions/{submission_id}/grade", response_model=Grade)
async def grade_submission(submission_id: str, grade_data: GradeCreate, current_user: User = Depends(get_current_user)):
    if current_user.role not in ["teacher", "admin"]:
        raise HTTPException(status_code=403, detail="Only teachers and admins can grade submissions")
    
    submission = await db.submissions.find_one({"id": submission_id})
    if not submission:
        raise HTTPException(status_code=404, detail="Submission not found")
    
    # Update submission with grade
    await db.submissions.update_one(
        {"id": submission_id},
        {"$set": {"score": grade_data.score, "feedback": grade_data.feedback}}
    )
    
    # Create grade record
    assignment = await db.assignments.find_one({"id": submission["assignment_id"]})
    grade_dict = grade_data.dict()
    grade_dict.update({
        "student_id": submission["student_id"],
        "course_id": assignment["course_id"],
        "assignment_id": submission["assignment_id"]
    })
    grade_obj = Grade(**grade_dict)
    
    await db.grades.insert_one(grade_obj.dict())
    return grade_obj

# Dashboard stats
@api_router.get("/dashboard/stats")
async def get_dashboard_stats(current_user: User = Depends(get_current_user)):
    if current_user.role == "student":
        enrolled_courses = await db.courses.find({"students": current_user.id}).count_documents({})
        submissions = await db.submissions.find({"student_id": current_user.id}).count_documents({})
        graded_submissions = await db.submissions.find({
            "student_id": current_user.id,
            "score": {"$ne": None}
        }).count_documents({})
        
        return {
            "enrolled_courses": enrolled_courses,
            "total_submissions": submissions,
            "graded_submissions": graded_submissions,
            "pending_assignments": submissions - graded_submissions
        }
    
    elif current_user.role == "teacher":
        courses = await db.courses.find({"teacher_id": current_user.id}).count_documents({})
        assignments = await db.assignments.find({"teacher_id": current_user.id}).count_documents({})
        teacher_assignments = await db.assignments.find({"teacher_id": current_user.id}).to_list(1000)
        assignment_ids = [assignment["id"] for assignment in teacher_assignments]
        submissions = await db.submissions.find({"assignment_id": {"$in": assignment_ids}}).count_documents({})
        
        return {
            "total_courses": courses,
            "total_assignments": assignments,
            "total_submissions": submissions,
            "pending_grades": await db.submissions.find({
                "assignment_id": {"$in": assignment_ids},
                "score": None
            }).count_documents({})
        }
    
    else:  # admin
        total_users = await db.users.count_documents({})
        total_courses = await db.courses.count_documents({})
        total_assignments = await db.assignments.count_documents({})
        total_submissions = await db.submissions.count_documents({})
        
        return {
            "total_users": total_users,
            "total_courses": total_courses,
            "total_assignments": total_assignments,
            "total_submissions": total_submissions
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

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()