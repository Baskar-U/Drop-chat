from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional
from datetime import datetime
from enum import Enum
import uuid

# Enums for status fields
class UserRole(str, Enum):
    STUDENT = "student"
    ADMIN = "admin"
    FACULTY = "faculty"

class DropRequestStatus(str, Enum):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"

class SupportTicketStatus(str, Enum):
    OPEN = "open"
    IN_PROGRESS = "in_progress"
    CLOSED = "closed"

class Priority(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"

# Base Models
class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    name: str
    role: UserRole = UserRole.STUDENT
    google_id: Optional[str] = None
    profile_picture: Optional[str] = None
    student_id: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.now)
    updated_at: datetime = Field(default_factory=datetime.now)
    is_active: bool = True

class UserCreate(BaseModel):
    email: EmailStr
    name: str
    password: Optional[str] = None
    google_id: Optional[str] = None
    role: UserRole = UserRole.STUDENT

class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    role: str
    student_id: Optional[str] = None
    profile_picture: Optional[str] = None
    created_at: datetime

class Course(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    code: str
    name: str
    instructor: str
    credits: int
    semester: str
    description: Optional[str] = None
    drop_deadline: datetime
    max_students: Optional[int] = None
    current_enrolled: int = 0
    created_at: datetime = Field(default_factory=datetime.now)
    updated_at: datetime = Field(default_factory=datetime.now)
    is_active: bool = True

class CourseCreate(BaseModel):
    code: str
    name: str
    instructor: str
    credits: int
    semester: str
    description: Optional[str] = None
    drop_deadline: datetime
    max_students: Optional[int] = None

class CourseResponse(BaseModel):
    id: str
    code: str
    name: str
    instructor: str
    credits: int
    semester: str
    description: Optional[str] = None
    drop_deadline: datetime
    can_drop: bool = True

class Enrollment(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    student_id: str
    course_id: str
    enrolled_at: datetime = Field(default_factory=datetime.now)
    is_active: bool = True

class DropRequest(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    student_id: str
    course_id: str
    reason: str
    additional_notes: Optional[str] = None
    status: DropRequestStatus = DropRequestStatus.PENDING
    priority: Priority = Priority.MEDIUM
    submitted_at: datetime = Field(default_factory=datetime.now)
    reviewed_at: Optional[datetime] = None
    reviewed_by: Optional[str] = None
    admin_notes: Optional[str] = None
    receipt_generated: bool = False

class DropRequestCreate(BaseModel):
    course_id: str
    reason: str
    additional_notes: Optional[str] = None
    priority: Priority = Priority.MEDIUM

class DropRequestResponse(BaseModel):
    id: str
    student_name: str
    course_code: str
    course_name: str
    reason: str
    additional_notes: Optional[str] = None
    status: str
    priority: str
    submitted_at: datetime
    reviewed_at: Optional[datetime] = None

class DropRequestUpdate(BaseModel):
    status: DropRequestStatus
    admin_notes: Optional[str] = None

class SupportTicket(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    student_id: str
    subject: str
    category: str
    message: str
    status: SupportTicketStatus = SupportTicketStatus.OPEN
    priority: Priority = Priority.MEDIUM
    created_at: datetime = Field(default_factory=datetime.now)
    updated_at: datetime = Field(default_factory=datetime.now)
    closed_at: Optional[datetime] = None
    assigned_to: Optional[str] = None

class SupportTicketCreate(BaseModel):
    subject: str
    category: str
    message: str
    priority: Priority = Priority.MEDIUM

class SupportTicketResponse(BaseModel):
    id: str
    student_name: str
    subject: str
    category: str
    status: str
    priority: str
    created_at: datetime
    updated_at: datetime
    message_count: int = 1

class TicketMessage(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    ticket_id: str
    sender_id: str
    sender_type: UserRole  # student, admin, faculty
    message: str
    created_at: datetime = Field(default_factory=datetime.now)
    is_internal: bool = False

class TicketMessageCreate(BaseModel):
    message: str
    is_internal: bool = False

class TicketMessageResponse(BaseModel):
    id: str
    sender_name: str
    sender_type: str
    message: str
    created_at: datetime

# Analytics Models
class AnalyticsData(BaseModel):
    total_students: int
    total_courses: int
    total_drop_requests: int
    pending_requests: int
    approved_requests: int
    rejected_requests: int
    completion_rate: float
    average_processing_time: str
    support_tickets: dict
    monthly_trends: dict

# JWT Token Models
class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int
    user: UserResponse

class TokenData(BaseModel):
    email: Optional[str] = None
    user_id: Optional[str] = None

# Google OAuth Models
class GoogleUser(BaseModel):
    email: str
    name: str
    picture: Optional[str] = None
    google_id: str

# Dashboard Models
class DashboardStats(BaseModel):
    enrolled_courses: int
    pending_requests: int
    approved_drops: int
    support_tickets: int

class StudentDashboard(BaseModel):
    user: UserResponse
    stats: DashboardStats
    courses: List[CourseResponse]
    recent_requests: List[DropRequestResponse]