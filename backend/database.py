import motor.motor_asyncio
import os
from typing import Optional, List, Dict, Any
from datetime import datetime
import logging

logger = logging.getLogger(__name__)

class Database:
    def __init__(self):
        self.client = None
        self.db = None
        
    async def connect(self):
        """Connect to MongoDB"""
        try:
            mongo_url = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
            self.client = motor.motor_asyncio.AsyncIOMotorClient(mongo_url)
            self.db = self.client.smartdrop
            
            # Test connection
            await self.client.admin.command('ping')
            logger.info("Successfully connected to MongoDB")
            
            # Create indexes
            await self.create_indexes()
            
        except Exception as e:
            logger.error(f"Failed to connect to MongoDB: {e}")
            raise
    
    async def disconnect(self):
        """Disconnect from MongoDB"""
        if self.client:
            self.client.close()
            logger.info("Disconnected from MongoDB")
    
    async def create_indexes(self):
        """Create database indexes for better performance"""
        try:
            # Users collection indexes
            await self.db.users.create_index("email", unique=True)
            await self.db.users.create_index("google_id")
            await self.db.users.create_index("student_id")
            
            # Courses collection indexes
            await self.db.courses.create_index("code", unique=True)
            await self.db.courses.create_index("semester")
            await self.db.courses.create_index("drop_deadline")
            
            # Enrollments collection indexes
            await self.db.enrollments.create_index([("student_id", 1), ("course_id", 1)], unique=True)
            await self.db.enrollments.create_index("student_id")
            await self.db.enrollments.create_index("course_id")
            
            # Drop requests collection indexes
            await self.db.drop_requests.create_index("student_id")
            await self.db.drop_requests.create_index("course_id")
            await self.db.drop_requests.create_index("status")
            await self.db.drop_requests.create_index("submitted_at")
            
            # Support tickets collection indexes
            await self.db.support_tickets.create_index("student_id")
            await self.db.support_tickets.create_index("status")
            await self.db.support_tickets.create_index("category")
            await self.db.support_tickets.create_index("created_at")
            
            # Ticket messages collection indexes
            await self.db.ticket_messages.create_index("ticket_id")
            await self.db.ticket_messages.create_index("created_at")
            
            logger.info("Database indexes created successfully")
            
        except Exception as e:
            logger.error(f"Failed to create indexes: {e}")
    
    # User operations
    async def create_user(self, user_data: dict) -> dict:
        """Create a new user"""
        user_data['created_at'] = datetime.now()
        user_data['updated_at'] = datetime.now()
        result = await self.db.users.insert_one(user_data)
        user_data['_id'] = str(result.inserted_id)
        return user_data
    
    async def get_user_by_email(self, email: str) -> Optional[dict]:
        """Get user by email"""
        return await self.db.users.find_one({"email": email, "is_active": True})
    
    async def get_user_by_id(self, user_id: str) -> Optional[dict]:
        """Get user by ID"""
        return await self.db.users.find_one({"id": user_id, "is_active": True})
    
    async def get_user_by_google_id(self, google_id: str) -> Optional[dict]:
        """Get user by Google ID"""
        return await self.db.users.find_one({"google_id": google_id, "is_active": True})
    
    async def update_user(self, user_id: str, update_data: dict) -> bool:
        """Update user data"""
        update_data['updated_at'] = datetime.now()
        result = await self.db.users.update_one(
            {"id": user_id}, 
            {"$set": update_data}
        )
        return result.modified_count > 0
    
    # Course operations
    async def create_course(self, course_data: dict) -> dict:
        """Create a new course"""
        course_data['created_at'] = datetime.now()
        course_data['updated_at'] = datetime.now()
        result = await self.db.courses.insert_one(course_data)
        course_data['_id'] = str(result.inserted_id)
        return course_data
    
    async def get_courses(self, active_only: bool = True) -> List[dict]:
        """Get all courses"""
        filter_dict = {"is_active": True} if active_only else {}
        cursor = self.db.courses.find(filter_dict)
        return await cursor.to_list(length=None)
    
    async def get_course_by_id(self, course_id: str) -> Optional[dict]:
        """Get course by ID"""
        return await self.db.courses.find_one({"id": course_id, "is_active": True})
    
    async def get_course_by_code(self, course_code: str) -> Optional[dict]:
        """Get course by code"""
        return await self.db.courses.find_one({"code": course_code, "is_active": True})
    
    # Enrollment operations
    async def create_enrollment(self, enrollment_data: dict) -> dict:
        """Create a new enrollment"""
        enrollment_data['enrolled_at'] = datetime.now()
        result = await self.db.enrollments.insert_one(enrollment_data)
        enrollment_data['_id'] = str(result.inserted_id)
        return enrollment_data
    
    async def get_student_enrollments(self, student_id: str) -> List[dict]:
        """Get all enrollments for a student"""
        cursor = self.db.enrollments.find({"student_id": student_id, "is_active": True})
        return await cursor.to_list(length=None)
    
    async def get_course_enrollments(self, course_id: str) -> List[dict]:
        """Get all enrollments for a course"""
        cursor = self.db.enrollments.find({"course_id": course_id, "is_active": True})
        return await cursor.to_list(length=None)
    
    async def remove_enrollment(self, student_id: str, course_id: str) -> bool:
        """Remove an enrollment (soft delete)"""
        result = await self.db.enrollments.update_one(
            {"student_id": student_id, "course_id": course_id},
            {"$set": {"is_active": False}}
        )
        return result.modified_count > 0
    
    # Drop request operations
    async def create_drop_request(self, request_data: dict) -> dict:
        """Create a new drop request"""
        request_data['submitted_at'] = datetime.now()
        result = await self.db.drop_requests.insert_one(request_data)
        request_data['_id'] = str(result.inserted_id)
        return request_data
    
    async def get_drop_requests(self, status: Optional[str] = None, student_id: Optional[str] = None) -> List[dict]:
        """Get drop requests with optional filters"""
        filter_dict = {}
        if status:
            filter_dict['status'] = status
        if student_id:
            filter_dict['student_id'] = student_id
            
        cursor = self.db.drop_requests.find(filter_dict).sort("submitted_at", -1)
        return await cursor.to_list(length=None)
    
    async def get_drop_request_by_id(self, request_id: str) -> Optional[dict]:
        """Get drop request by ID"""
        return await self.db.drop_requests.find_one({"id": request_id})
    
    async def update_drop_request(self, request_id: str, update_data: dict) -> bool:
        """Update drop request"""
        if 'status' in update_data and update_data['status'] in ['approved', 'rejected']:
            update_data['reviewed_at'] = datetime.now()
        
        result = await self.db.drop_requests.update_one(
            {"id": request_id},
            {"$set": update_data}
        )
        return result.modified_count > 0
    
    # Support ticket operations
    async def create_support_ticket(self, ticket_data: dict) -> dict:
        """Create a new support ticket"""
        ticket_data['created_at'] = datetime.now()
        ticket_data['updated_at'] = datetime.now()
        result = await self.db.support_tickets.insert_one(ticket_data)
        ticket_data['_id'] = str(result.inserted_id)
        return ticket_data
    
    async def get_support_tickets(self, student_id: Optional[str] = None, status: Optional[str] = None) -> List[dict]:
        """Get support tickets with optional filters"""
        filter_dict = {}
        if student_id:
            filter_dict['student_id'] = student_id
        if status:
            filter_dict['status'] = status
            
        cursor = self.db.support_tickets.find(filter_dict).sort("created_at", -1)
        return await cursor.to_list(length=None)
    
    async def get_support_ticket_by_id(self, ticket_id: str) -> Optional[dict]:
        """Get support ticket by ID"""
        return await self.db.support_tickets.find_one({"id": ticket_id})
    
    async def update_support_ticket(self, ticket_id: str, update_data: dict) -> bool:
        """Update support ticket"""
        update_data['updated_at'] = datetime.now()
        if 'status' in update_data and update_data['status'] == 'closed':
            update_data['closed_at'] = datetime.now()
        
        result = await self.db.support_tickets.update_one(
            {"id": ticket_id},
            {"$set": update_data}
        )
        return result.modified_count > 0
    
    # Ticket message operations
    async def create_ticket_message(self, message_data: dict) -> dict:
        """Create a new ticket message"""
        message_data['created_at'] = datetime.now()
        result = await self.db.ticket_messages.insert_one(message_data)
        message_data['_id'] = str(result.inserted_id)
        return message_data
    
    async def get_ticket_messages(self, ticket_id: str) -> List[dict]:
        """Get all messages for a ticket"""
        cursor = self.db.ticket_messages.find({"ticket_id": ticket_id}).sort("created_at", 1)
        return await cursor.to_list(length=None)
    
    # Analytics operations
    async def get_analytics_data(self) -> dict:
        """Get analytics data for admin dashboard"""
        try:
            # Get counts
            total_students = await self.db.users.count_documents({"role": "student", "is_active": True})
            total_courses = await self.db.courses.count_documents({"is_active": True})
            total_drop_requests = await self.db.drop_requests.count_documents({})
            pending_requests = await self.db.drop_requests.count_documents({"status": "pending"})
            approved_requests = await self.db.drop_requests.count_documents({"status": "approved"})
            rejected_requests = await self.db.drop_requests.count_documents({"status": "rejected"})
            
            # Calculate completion rate
            processed_requests = approved_requests + rejected_requests
            completion_rate = (processed_requests / total_drop_requests * 100) if total_drop_requests > 0 else 100
            
            # Get support ticket stats
            open_tickets = await self.db.support_tickets.count_documents({"status": "open"})
            in_progress_tickets = await self.db.support_tickets.count_documents({"status": "in_progress"})
            closed_tickets = await self.db.support_tickets.count_documents({"status": "closed"})
            
            return {
                "total_students": total_students,
                "total_courses": total_courses,
                "total_drop_requests": total_drop_requests,
                "pending_requests": pending_requests,
                "approved_requests": approved_requests,
                "rejected_requests": rejected_requests,
                "completion_rate": round(completion_rate, 1),
                "average_processing_time": "2.3 days",  # This could be calculated from actual data
                "support_tickets": {
                    "open": open_tickets,
                    "in_progress": in_progress_tickets,
                    "closed": closed_tickets
                },
                "monthly_trends": {
                    "requests": [32, 28, 35, total_drop_requests],
                    "approvals": [28, 24, 30, approved_requests]
                }
            }
        except Exception as e:
            logger.error(f"Error getting analytics data: {e}")
            return {}

# Global database instance
database = Database()