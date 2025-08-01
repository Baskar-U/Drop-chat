import asyncio
from datetime import datetime, timedelta
from database import database
from auth import AuthManager
import logging

logger = logging.getLogger(__name__)

async def seed_database():
    """Seed the database with sample data for development and testing"""
    try:
        logger.info("Starting database seeding...")
        
        # Connect to database
        await database.connect()
        
        # Clear existing data (optional - comment out for production)
        await database.db.users.delete_many({})
        await database.db.courses.delete_many({})
        await database.db.enrollments.delete_many({})
        await database.db.drop_requests.delete_many({})
        await database.db.support_tickets.delete_many({})
        await database.db.ticket_messages.delete_many({})
        
        # Create admin user
        admin_user = await AuthManager.create_user(
            email="admin@smartdrop.edu",
            name="System Administrator",
            password="admin123",
            role="admin"
        )
        logger.info(f"Created admin user: {admin_user['email']}")
        
        # Create faculty user
        faculty_user = await AuthManager.create_user(
            email="faculty@smartdrop.edu",
            name="Dr. Faculty Member",
            password="faculty123",
            role="faculty"
        )
        logger.info(f"Created faculty user: {faculty_user['email']}")
        
        # Create sample students
        students = []
        student_data = [
            ("john.doe@student.edu", "John Doe"),
            ("jane.smith@student.edu", "Jane Smith"),
            ("mike.johnson@student.edu", "Mike Johnson"),
            ("alice.brown@student.edu", "Alice Brown"),
            ("bob.wilson@student.edu", "Bob Wilson")
        ]
        
        for email, name in student_data:
            student = await AuthManager.create_user(
                email=email,
                name=name,
                password="student123",
                role="student"
            )
            students.append(student)
            logger.info(f"Created student: {student['email']}")
        
        # Create sample courses
        courses_data = [
            {
                "code": "CS101",
                "name": "Introduction to Computer Science",
                "instructor": "Dr. Smith",
                "credits": 3,
                "semester": "Fall 2024",
                "description": "An introduction to programming and computer science concepts.",
                "drop_deadline": datetime.now() + timedelta(days=30),
                "max_students": 50
            },
            {
                "code": "MATH201",
                "name": "Calculus II",
                "instructor": "Prof. Johnson",
                "credits": 4,
                "semester": "Fall 2024",
                "description": "Advanced calculus including integration techniques and series.",
                "drop_deadline": datetime.now() + timedelta(days=25),
                "max_students": 40
            },
            {
                "code": "ENG102",
                "name": "English Composition",
                "instructor": "Dr. Williams",
                "credits": 3,
                "semester": "Fall 2024",
                "description": "Academic writing and composition skills.",
                "drop_deadline": datetime.now() - timedelta(days=5),  # Past deadline
                "max_students": 30
            },
            {
                "code": "HIST201",
                "name": "World History",
                "instructor": "Prof. Davis",
                "credits": 3,
                "semester": "Fall 2024",
                "description": "Survey of world history from ancient times to present.",
                "drop_deadline": datetime.now() + timedelta(days=20),
                "max_students": 35
            },
            {
                "code": "PHYS101",
                "name": "Physics I",
                "instructor": "Dr. Anderson",
                "credits": 4,
                "semester": "Fall 2024",
                "description": "Introduction to mechanics and thermodynamics.",
                "drop_deadline": datetime.now() + timedelta(days=15),
                "max_students": 25
            }
        ]
        
        courses = []
        for course_data in courses_data:
            course = await database.create_course(course_data)
            courses.append(course)
            logger.info(f"Created course: {course['code']}")
        
        # Create enrollments
        enrollments_data = [
            (students[0]["id"], courses[0]["id"]),  # John -> CS101
            (students[0]["id"], courses[1]["id"]),  # John -> MATH201
            (students[0]["id"], courses[2]["id"]),  # John -> ENG102
            (students[1]["id"], courses[0]["id"]),  # Jane -> CS101
            (students[1]["id"], courses[3]["id"]),  # Jane -> HIST201
            (students[2]["id"], courses[1]["id"]),  # Mike -> MATH201
            (students[2]["id"], courses[4]["id"]),  # Mike -> PHYS101
            (students[3]["id"], courses[2]["id"]),  # Alice -> ENG102
            (students[4]["id"], courses[3]["id"]),  # Bob -> HIST201
        ]
        
        for student_id, course_id in enrollments_data:
            enrollment_data = {
                "student_id": student_id,
                "course_id": course_id,
                "is_active": True
            }
            enrollment = await database.create_enrollment(enrollment_data)
            logger.info(f"Created enrollment: {student_id} -> {course_id}")
        
        # Create sample drop requests
        drop_requests_data = [
            {
                "student_id": students[0]["id"],
                "course_id": courses[2]["id"],  # John dropping ENG102
                "reason": "Schedule conflict with other courses",
                "additional_notes": "Need to prioritize CS courses",
                "status": "pending",
                "priority": "medium"
            },
            {
                "student_id": students[1]["id"],
                "course_id": courses[3]["id"],  # Jane dropping HIST201
                "reason": "Medical reasons",
                "additional_notes": "Doctor's recommendation to reduce course load",
                "status": "approved",
                "priority": "high",
                "reviewed_at": datetime.now() - timedelta(days=2),
                "reviewed_by": admin_user["id"],
                "admin_notes": "Approved due to medical documentation"
            },
            {
                "student_id": students[2]["id"],
                "course_id": courses[4]["id"],  # Mike dropping PHYS101
                "reason": "Course difficulty level mismatch",
                "status": "rejected",
                "priority": "low",
                "reviewed_at": datetime.now() - timedelta(days=1),
                "reviewed_by": faculty_user["id"],
                "admin_notes": "Student should continue with tutoring support"
            }
        ]
        
        for request_data in drop_requests_data:
            drop_request = await database.create_drop_request(request_data)
            logger.info(f"Created drop request: {drop_request['id']}")
        
        # Create sample support tickets
        support_tickets_data = [
            {
                "student_id": students[3]["id"],  # Alice
                "subject": "Unable to drop CS101 course",
                "category": "Course Drop Issues",
                "message": "I am trying to drop CS101 but the system shows an error. Can you help?",
                "status": "open",
                "priority": "high"
            },
            {
                "student_id": students[4]["id"],  # Bob  
                "subject": "Login issues with Google OAuth",
                "category": "Technical Support",
                "message": "I cannot log in using my Google account. It keeps showing authentication failed.",
                "status": "in_progress",
                "priority": "medium",
                "assigned_to": admin_user["id"]
            },
            {
                "student_id": students[0]["id"],  # John
                "subject": "Course drop deadline extension",
                "category": "Academic Advising",
                "message": "Can I get an extension for the course drop deadline due to medical reasons?",
                "status": "closed",
                "priority": "low",
                "closed_at": datetime.now() - timedelta(days=1)
            }
        ]
        
        tickets = []
        for ticket_data in support_tickets_data:
            ticket = await database.create_support_ticket(ticket_data)
            tickets.append(ticket)
            logger.info(f"Created support ticket: {ticket['id']}")
        
        # Create sample ticket messages
        message_data = [
            {
                "ticket_id": tickets[0]["id"],
                "sender_id": students[3]["id"],  # Alice
                "sender_type": "student",
                "message": "I am trying to drop CS101 but the system shows an error. Can you help?",
                "created_at": datetime.now() - timedelta(hours=2)
            },
            {
                "ticket_id": tickets[0]["id"],
                "sender_id": admin_user["id"],
                "sender_type": "admin",
                "message": "Hi! I can help you with that. Let me check your enrollment status. Can you please confirm your student ID?",
                "created_at": datetime.now() - timedelta(hours=1)
            },
            {
                "ticket_id": tickets[2]["id"],
                "sender_id": students[0]["id"],  # John
                "sender_type": "student",
                "message": "Can I get an extension for the course drop deadline due to medical reasons?",
                "created_at": datetime.now() - timedelta(days=2)
            },
            {
                "ticket_id": tickets[2]["id"],
                "sender_id": faculty_user["id"],
                "sender_type": "faculty",
                "message": "Yes, we can provide an extension. Please submit your medical documentation.",
                "created_at": datetime.now() - timedelta(days=1)
            }
        ]
        
        for msg_data in message_data:
            message = await database.create_ticket_message(msg_data)
            logger.info(f"Created ticket message: {message['id']}")
        
        logger.info("Database seeding completed successfully!")
        
        # Print login credentials for testing
        print("\n" + "="*50)
        print("SAMPLE LOGIN CREDENTIALS")
        print("="*50)
        print("Admin: admin@smartdrop.edu / admin123")
        print("Faculty: faculty@smartdrop.edu / faculty123") 
        print("Student: john.doe@student.edu / student123")
        print("Student: jane.smith@student.edu / student123")
        print("Student: mike.johnson@student.edu / student123")
        print("="*50 + "\n")
        
    except Exception as e:
        logger.error(f"Error seeding database: {e}")
        raise
    finally:
        await database.disconnect()

if __name__ == "__main__":
    asyncio.run(seed_database())