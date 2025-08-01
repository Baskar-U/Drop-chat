from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from typing import List, Optional
import logging
from datetime import datetime, timedelta

# Import our modules
from database import database
from auth import AuthManager, get_current_user, get_current_student, get_current_admin, get_current_user_optional
from models import (
    User, UserCreate, UserResponse, Token,
    Course, CourseCreate, CourseResponse,
    DropRequest, DropRequestCreate, DropRequestResponse, DropRequestUpdate, 
    SupportTicket, SupportTicketCreate, SupportTicketResponse,
    TicketMessage, TicketMessageCreate, TicketMessageResponse,
    AnalyticsData, DashboardStats, StudentDashboard, GoogleUser
)

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await database.connect()
    logger.info("SmartDrop API started successfully")
    yield
    # Shutdown
    await database.disconnect()
    logger.info("SmartDrop API shutting down")

# Initialize FastAPI app
app = FastAPI(
    title="SmartDrop API",
    description="Course Dropping and Student Support System",
    version="1.0.0",
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Root endpoints
@app.get("/")
async def root():
    return {"message": "SmartDrop API is running", "version": "1.0.0"}

@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now()}

# Authentication endpoints
@app.post("/api/auth/login", response_model=Token)
async def login(email: str, password: str):
    """Authenticate user with email/password"""
    user = await AuthManager.authenticate_user(email, password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token_expires = timedelta(minutes=AuthManager.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = AuthManager.create_access_token(
        data={"sub": user["email"], "user_id": user["id"]}, 
        expires_delta=access_token_expires
    )
    
    user_response = UserResponse(
        id=user["id"],
        email=user["email"],
        name=user["name"],
        role=user["role"],
        student_id=user.get("student_id"),
        profile_picture=user.get("profile_picture"),
        created_at=user["created_at"]
    )
    
    return Token(
        access_token=access_token,
        expires_in=int(access_token_expires.total_seconds()),
        user=user_response
    )

@app.post("/api/auth/register", response_model=Token)
async def register(user_data: UserCreate):
    """Register a new user"""
    user = await AuthManager.create_user(
        email=user_data.email,
        name=user_data.name,
        password=user_data.password,
        role=user_data.role
    )
    
    access_token_expires = timedelta(minutes=AuthManager.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = AuthManager.create_access_token(
        data={"sub": user["email"], "user_id": user["id"]},
        expires_delta=access_token_expires
    )
    
    user_response = UserResponse(
        id=user["id"],
        email=user["email"],
        name=user["name"],
        role=user["role"],
        student_id=user.get("student_id"),
        profile_picture=user.get("profile_picture"),
        created_at=user["created_at"]
    )
    
    return Token(
        access_token=access_token,
        expires_in=int(access_token_expires.total_seconds()),
        user=user_response
    )

@app.post("/api/auth/google", response_model=Token)
async def google_login(google_user: GoogleUser):
    """Authenticate user with Google OAuth"""
    # Check if user exists
    user = await database.get_user_by_google_id(google_user.google_id)
    
    if not user:
        # Check by email
        user = await database.get_user_by_email(google_user.email)
        if user:
            # Update existing user with Google ID
            await database.update_user(user["id"], {"google_id": google_user.google_id})
        else:
            # Create new user
            user = await AuthManager.create_user(
                email=google_user.email,
                name=google_user.name,
                google_id=google_user.google_id,
                role="student"
            )
    
    access_token_expires = timedelta(minutes=AuthManager.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = AuthManager.create_access_token(
        data={"sub": user["email"], "user_id": user["id"]},
        expires_delta=access_token_expires
    )
    
    user_response = UserResponse(
        id=user["id"],
        email=user["email"],
        name=user["name"],
        role=user["role"],
        student_id=user.get("student_id"),
        profile_picture=user.get("profile_picture"),
        created_at=user["created_at"]
    )
    
    return Token(
        access_token=access_token,
        expires_in=int(access_token_expires.total_seconds()),
        user=user_response
    )

@app.post("/api/auth/logout")
async def logout():
    """Logout user (token invalidation handled client-side)"""
    return {"message": "Logged out successfully"}

# User endpoints
@app.get("/api/users/profile", response_model=UserResponse)
async def get_user_profile(current_user: UserResponse = Depends(get_current_user)):
    """Get current user profile"""
    return current_user

@app.get("/api/users/dashboard", response_model=StudentDashboard)
async def get_student_dashboard(current_user: UserResponse = Depends(get_current_student)):
    """Get student dashboard data"""
    # Get enrolled courses
    enrollments = await database.get_student_enrollments(current_user.id)
    course_ids = [e["course_id"] for e in enrollments]
    
    courses = []
    for course_id in course_ids:
        course = await database.get_course_by_id(course_id)
        if course:
            can_drop = course["drop_deadline"] > datetime.now()
            courses.append(CourseResponse(
                id=course["id"],
                code=course["code"],
                name=course["name"],
                instructor=course["instructor"],
                credits=course["credits"],
                semester=course["semester"],
                description=course.get("description"),
                drop_deadline=course["drop_deadline"],
                can_drop=can_drop
            ))
    
    # Get drop requests
    drop_requests_data = await database.get_drop_requests(student_id=current_user.id)
    recent_requests = []
    for req in drop_requests_data[:5]:  # Get latest 5
        course = await database.get_course_by_id(req["course_id"])
        student = await database.get_user_by_id(req["student_id"])
        recent_requests.append(DropRequestResponse(
            id=req["id"],
            student_name=student["name"] if student else "Unknown",
            course_code=course["code"] if course else "Unknown",
            course_name=course["name"] if course else "Unknown",
            reason=req["reason"],
            additional_notes=req.get("additional_notes"),
            status=req["status"],
            priority=req["priority"],
            submitted_at=req["submitted_at"],
            reviewed_at=req.get("reviewed_at")
        ))
    
    # Get support tickets count
    support_tickets = await database.get_support_tickets(student_id=current_user.id)
    
    # Calculate stats
    stats = DashboardStats(
        enrolled_courses=len(courses),
        pending_requests=len([r for r in drop_requests_data if r["status"] == "pending"]),
        approved_drops=len([r for r in drop_requests_data if r["status"] == "approved"]),
        support_tickets=len(support_tickets)
    )
    
    return StudentDashboard(
        user=current_user,
        stats=stats,
        courses=courses,
        recent_requests=recent_requests
    )

# Course endpoints
@app.get("/api/courses", response_model=List[CourseResponse]) 
async def get_courses(current_user: UserResponse = Depends(get_current_user)):
    """Get all available courses"""
    courses_data = await database.get_courses()
    courses = []
    
    for course in courses_data:
        can_drop = course["drop_deadline"] > datetime.now()
        courses.append(CourseResponse(
            id=course["id"],
            code=course["code"],
            name=course["name"],
            instructor=course["instructor"],
            credits=course["credits"],
            semester=course["semester"],
            description=course.get("description"),
            drop_deadline=course["drop_deadline"],
            can_drop=can_drop
        ))
    
    return courses

@app.get("/api/courses/enrolled", response_model=List[CourseResponse])
async def get_enrolled_courses(current_user: UserResponse = Depends(get_current_student)):
    """Get courses enrolled by current student"""
    enrollments = await database.get_student_enrollments(current_user.id)
    courses = []
    
    for enrollment in enrollments:
        course = await database.get_course_by_id(enrollment["course_id"])
        if course:
            can_drop = course["drop_deadline"] > datetime.now()
            courses.append(CourseResponse(
                id=course["id"],
                code=course["code"],
                name=course["name"],
                instructor=course["instructor"],
                credits=course["credits"],
                semester=course["semester"],
                description=course.get("description"),
                drop_deadline=course["drop_deadline"],
                can_drop=can_drop
            ))
    
    return courses

@app.post("/api/courses", response_model=dict)
async def create_course(course_data: CourseCreate, current_user: UserResponse = Depends(get_current_admin)):
    """Create a new course (Admin only)"""
    course = await database.create_course(course_data.dict())
    return {"message": "Course created successfully", "course_id": course["id"]}

# Drop request endpoints
@app.post("/api/drop-requests", response_model=dict)
async def create_drop_request(request_data: DropRequestCreate, current_user: UserResponse = Depends(get_current_student)):
    """Create a new drop request"""
    # Check if course exists and user is enrolled
    course = await database.get_course_by_id(request_data.course_id)
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    
    # Check enrollment
    enrollments = await database.get_student_enrollments(current_user.id)
    enrolled_course_ids = [e["course_id"] for e in enrollments]
    if request_data.course_id not in enrolled_course_ids:
        raise HTTPException(status_code=400, detail="You are not enrolled in this course")
    
    # Check if drop request already exists
    existing_requests = await database.get_drop_requests(student_id=current_user.id)
    for req in existing_requests:
        if req["course_id"] == request_data.course_id and req["status"] == "pending":
            raise HTTPException(status_code=400, detail="Drop request already exists for this course")
    
    # Create drop request
    drop_request_data = request_data.dict()
    drop_request_data["student_id"] = current_user.id
    
    drop_request = await database.create_drop_request(drop_request_data)
    
    return {"message": "Drop request submitted successfully", "request_id": drop_request["id"]}

@app.get("/api/drop-requests", response_model=List[DropRequestResponse])
async def get_drop_requests(current_user: UserResponse = Depends(get_current_user)):
    """Get drop requests (filtered by role)"""
    if current_user.role == "student":
        requests_data = await database.get_drop_requests(student_id=current_user.id)
    else:
        requests_data = await database.get_drop_requests()
    
    requests = []
    for req in requests_data:
        student = await database.get_user_by_id(req["student_id"])
        course = await database.get_course_by_id(req["course_id"])
        
        requests.append(DropRequestResponse(
            id=req["id"],
            student_name=student["name"] if student else "Unknown",
            course_code=course["code"] if course else "Unknown",
            course_name=course["name"] if course else "Unknown",
            reason=req["reason"],
            additional_notes=req.get("additional_notes"),
            status=req["status"],
            priority=req["priority"],
            submitted_at=req["submitted_at"],
            reviewed_at=req.get("reviewed_at")
        ))
    
    return requests

@app.put("/api/drop-requests/{request_id}", response_model=dict)
async def update_drop_request(request_id: str, update_data: DropRequestUpdate, current_user: UserResponse = Depends(get_current_admin)):
    """Update drop request status (Admin only)"""
    # Check if request exists
    request = await database.get_drop_request_by_id(request_id)
    if not request:
        raise HTTPException(status_code=404, detail="Drop request not found")
    
    # Update request
    update_dict = update_data.dict()
    update_dict["reviewed_by"] = current_user.id
    
    success = await database.update_drop_request(request_id, update_dict)
    if not success:
        raise HTTPException(status_code=500, detail="Failed to update drop request")
    
    # If approved, remove enrollment
    if update_data.status == "approved":
        await database.remove_enrollment(request["student_id"], request["course_id"])
    
    return {"message": "Drop request updated successfully"}

# Support ticket endpoints
@app.post("/api/support-tickets", response_model=dict)
async def create_support_ticket(ticket_data: SupportTicketCreate, current_user: UserResponse = Depends(get_current_student)):
    """Create a new support ticket"""
    ticket_dict = ticket_data.dict()
    ticket_dict["student_id"] = current_user.id
    
    ticket = await database.create_support_ticket(ticket_dict)
    
    # Create initial message
    message_data = {
        "ticket_id": ticket["id"],
        "sender_id": current_user.id,
        "sender_type": "student",
        "message": ticket_data.message
    }
    await database.create_ticket_message(message_data)
    
    return {"message": "Support ticket created successfully", "ticket_id": ticket["id"]}

@app.get("/api/support-tickets", response_model=List[SupportTicketResponse])
async def get_support_tickets(current_user: UserResponse = Depends(get_current_user)):
    """Get support tickets (filtered by role)"""
    if current_user.role == "student":
        tickets_data = await database.get_support_tickets(student_id=current_user.id)
    else:
        tickets_data = await database.get_support_tickets()
    
    tickets = []
    for ticket in tickets_data:
        student = await database.get_user_by_id(ticket["student_id"])
        messages = await database.get_ticket_messages(ticket["id"])
        
        tickets.append(SupportTicketResponse(
            id=ticket["id"],
            student_name=student["name"] if student else "Unknown",
            subject=ticket["subject"],
            category=ticket["category"],
            status=ticket["status"],
            priority=ticket["priority"],
            created_at=ticket["created_at"],
            updated_at=ticket["updated_at"],
            message_count=len(messages)
        ))
    
    return tickets

@app.get("/api/support-tickets/{ticket_id}/messages", response_model=List[TicketMessageResponse])
async def get_ticket_messages(ticket_id: str, current_user: UserResponse = Depends(get_current_user)):
    """Get messages for a support ticket"""
    # Check if ticket exists and user has access
    ticket = await database.get_support_ticket_by_id(ticket_id)
    if not ticket:
        raise HTTPException(status_code=404, detail="Support ticket not found")
    
    if current_user.role == "student" and ticket["student_id"] != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")
    
    messages_data = await database.get_ticket_messages(ticket_id)
    messages = []
    
    for msg in messages_data:
        sender = await database.get_user_by_id(msg["sender_id"])
        messages.append(TicketMessageResponse(
            id=msg["id"],
            sender_name=sender["name"] if sender else "Unknown",
            sender_type=msg["sender_type"],
            message=msg["message"],
            created_at=msg["created_at"]
        ))
    
    return messages

@app.post("/api/support-tickets/{ticket_id}/messages", response_model=dict)
async def create_ticket_message(ticket_id: str, message_data: TicketMessageCreate, current_user: UserResponse = Depends(get_current_user)):
    """Create a new message in a support ticket"""
    # Check if ticket exists and user has access
    ticket = await database.get_support_ticket_by_id(ticket_id)
    if not ticket:
        raise HTTPException(status_code=404, detail="Support ticket not found")
    
    if current_user.role == "student" and ticket["student_id"] != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")
    
    # Create message
    msg_dict = message_data.dict()
    msg_dict.update({
        "ticket_id": ticket_id,
        "sender_id": current_user.id,
        "sender_type": current_user.role
    })
    
    message = await database.create_ticket_message(msg_dict)
    
    # Update ticket status if needed
    if current_user.role in ["admin", "faculty"] and ticket["status"] == "open":
        await database.update_support_ticket(ticket_id, {"status": "in_progress"})
    
    return {"message": "Message sent successfully", "message_id": message["id"]}

# Admin endpoints
@app.get("/api/admin/analytics", response_model=AnalyticsData)
async def get_analytics(current_user: UserResponse = Depends(get_current_admin)):
    """Get analytics data for admin dashboard"""
    analytics = await database.get_analytics_data()
    return AnalyticsData(**analytics)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)