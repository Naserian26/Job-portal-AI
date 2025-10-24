# backend/app/services/notification_service.py
from app.models.notification import Notification
from app.models.user import User
from app.models.job import Job
from flask_socketio import SocketIO
from datetime import datetime

class NotificationService:
    def __init__(self):
        self.socketio = None

    def set_socketio(self, socketio: SocketIO):
        """Set SocketIO instance for real-time notifications."""
        self.socketio = socketio

    def create_notification(self, user_id, notification_type, title, message, payload=None):
        """Create and persist a new notification and emit it via Socket.IO if available."""
        payload = payload or {}
        notification = Notification(
            user_id=user_id,
            type=notification_type,
            title=title,
            message=message,
            payload=payload
        )
        try:
            notification.save()
        except Exception:
            # persist failure should not crash caller — return None to indicate failure
            return None

        # Emit real-time notification (room names use user_<id>)
        if self.socketio:
            try:
                self.socketio.emit('notification', {
                    'type': notification_type,
                    'title': title,
                    'message': message,
                    'payload': payload
                }, room=f"user_{user_id}")
            except Exception:
                # ignore emit errors
                pass

        return notification

    def send_new_application_notification(self, employer_id, job_id, applicant_id):
        """Notify employer about a new application."""
        applicant = User.objects(id=applicant_id).first()
        job = Job.objects(id=job_id).first()

        if not (applicant and job):
            return

        # use get_full_name if available, fallback to first/last
        applicant_name = getattr(applicant, 'get_full_name', None)
        if callable(applicant_name):
            name = applicant.get_full_name()
        else:
            name = f"{getattr(applicant, 'first_name', '')} {getattr(applicant, 'last_name', '')}".strip()

        title = "New Application"
        message = f"{name} applied for {job.title}"
        payload = {'job_id': str(job_id), 'applicant_id': str(applicant_id)}

        self.create_notification(employer_id, 'new_application', title, message, payload)

    def send_application_status_notification(self, applicant_id, job_id, status):
        """Notify applicant about application status change."""
        job = Job.objects(id=job_id).first()
        if not job:
            return

        title = "Application Status Update"
        message = f"Your application for {job.title} is now {status.replace('_', ' ').title()}"
        payload = {'job_id': str(job_id), 'status': status}

        self.create_notification(applicant_id, 'application_update', title, message, payload)

    def send_match_notification(self, user_id, job_id, match_score):
        """Notify user about a job match."""
        job = Job.objects(id=job_id).first()
        if not job:
            return

        title = "New Job Match"
        company = getattr(job, 'company_name', '')
        message = f"You have a {match_score}% match with {job.title}" + (f" at {company}" if company else "")
        payload = {'job_id': str(job_id), 'match_score': match_score}

        self.create_notification(user_id, 'new_match', title, message, payload)

    def send_interview_notification(self, applicant_id, job_id, interview_date):
        """Notify applicant about a scheduled interview. interview_date may be datetime or ISO string."""
        job = Job.objects(id=job_id).first()
        if not job:
            return

        # normalize interview_date to datetime for formatting
        if isinstance(interview_date, str):
            try:
                interview_dt = datetime.fromisoformat(interview_date)
            except Exception:
                interview_dt = None
        elif isinstance(interview_date, datetime):
            interview_dt = interview_date
        else:
            interview_dt = None

        date_str = interview_dt.strftime('%Y-%m-%d %H:%M') if interview_dt else str(interview_date)

        title = "Interview Scheduled"
        message = f"Interview scheduled for {job.title} on {date_str}"
        payload = {'job_id': str(job_id), 'interview_date': interview_dt.isoformat() if interview_dt else str(interview_date)}

        self.create_notification(applicant_id, 'interview_scheduled', title, message, payload)

    def send_welcome_notification(self, user_id):
        """Send welcome notification to a new user."""
        user = User.objects(id=user_id).first()
        if not user:
            return

        first_name = getattr(user, 'first_name', '') or ''
        title = "Welcome to SmartMatch!"
        message = f"Welcome {first_name}! Complete your profile to get better job matches."
        payload = {'action': 'complete_profile'}

        self.create_notification(user_id, 'welcome', title, message, payload)