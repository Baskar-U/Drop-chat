from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel
from typing import List, Optional
import os
from datetime import datetime, timedelta
import uuid
import motor.motor_asyncio
from bson import ObjectId
import json

# Initialize FastAPI app
app = FastAPI(title="SmartDrop API", description="Course Dropping and Student Support System")

# MongoDB connection
MONGO_URL = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
client = motor.motor_asyncio.AsyncIOMotorClient(MONGO_URL)
db = client.smartdrop

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Security
security = HTTPBearer()

# Pydantic models
class User(BaseModel):
    id: str
    email: str
    name: str
    role: str = "student"  # student, admin, faculty
    created_at: datetime

class Course(BaseModel):
    id: str
    code: str
    name: str
    instructor: str
    credits: int
    semester: str

class DropRequest(BaseModel):
    id: str
    student_id: str
    course_id: str
    reason: str
    status: str = "pending"  # pending, approved, rejected
    created_at: datetime
    deadline: datetime

class SupportTicket(BaseModel):
    id: str
    student_id: str
    subject: str
    message: str
    status: str = "open"  # open, closed, in_progress
    created_at: datetime

# Helper function to convert ObjectId to string
def serialize_doc(doc):
    if doc:
        doc['_id'] = str(doc['_id'])
    return doc

@app.get("/")
async def root():
    return {"message": "SmartDrop API is running", "version": "1.0.0"}

@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now()}

# Authentication endpoints
@app.post("/api/auth/login")
async def login():
    # Placeholder for Google OAuth implementation
    return {"message": "Google OAuth login endpoint - to be implemented"}

@app.post("/api/auth/logout")
async def logout():
    return {"message": "Logout successful"}

# User endpoints
@app.get("/api/users/profile")
async def get_user_profile():
    # Placeholder - will implement with JWT authentication
    return {"message": "User profile endpoint"}

# Course endpoints
@app.get("/api/courses")
async def get_courses():
    # Placeholder - will fetch from database
    sample_courses = [
        {
            "id": "1",
            "code": "CS101",
            "name": "Introduction to Computer Science",
            "instructor": "Dr. Smith",
            "credits": 3,
            "semester": "Fall 2024"
        },
        {
            "id": "2", 
            "code": "MATH201",
            "name": "Calculus II",
            "instructor": "Prof. Johnson",
            "credits": 4,
            "semester": "Fall 2024"
        }
    ]
    return {"courses": sample_courses}

# Drop request endpoints
@app.post("/api/drop-requests")
async def create_drop_request():
    # Placeholder for drop request creation
    return {"message": "Drop request created"}

@app.get("/api/drop-requests")
async def get_drop_requests():
    # Placeholder for fetching drop requests
    return {"drop_requests": []}

# Support ticket endpoints
@app.post("/api/support-tickets")
async def create_support_ticket():
    # Placeholder for support ticket creation
    return {"message": "Support ticket created"}

@app.get("/api/support-tickets")
async def get_support_tickets():
    # Placeholder for fetching support tickets
    return {"support_tickets": []}

# Admin endpoints
@app.get("/api/admin/analytics")
async def get_analytics():
    # Placeholder for analytics data
    return {
        "total_drop_requests": 0,
        "pending_requests": 0,
        "completion_rate": 0
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)