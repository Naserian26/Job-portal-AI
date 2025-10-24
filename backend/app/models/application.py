# backend/app/models/application.py
from datetime import datetime
from app import db

class Application(db.Document):
    job_id = db.StringField(required=True)
    user_id = db.StringField(required=True)
    cover_letter = db.StringField()
    resume_snapshot = db.StringField()
    answers = db.ListField(db.DictField())
    
    # Application status
    status = db.StringField(
        default='applied',
        choices=['applied', 'under_review', 'interview_scheduled', 'hired', 'rejected']
    )
    
    # Employer actions
    employer_notes = db.StringField()
    employer_rating = db.IntField(min=1, max=5)
    shortlisted = db.BooleanField(default=False)
    
    # Timeline
    applied_at = db.DateTimeField(default=datetime.utcnow)
    updated_at = db.DateTimeField(default=datetime.utcnow)
    reviewed_at = db.DateTimeField()
    interview_date = db.DateTimeField()
    
    meta = {
        'collection': 'applications',
        'indexes': [
            ('job_id', 'user_id'),
            'job_id',
            'user_id',
            'status',
            'applied_at',
            ('job_id', 'status')
        ]
    }
    
    def to_dict(self):
        return {
            'id': str(self.id),
            'job_id': self.job_id,
            'user_id': self.user_id,
            'cover_letter': self.cover_letter,
            'resume_snapshot': self.resume_snapshot,
            'answers': self.answers,
            'status': self.status,
            'employer_notes': self.employer_notes,
            'employer_rating': self.employer_rating,
            'shortlisted': self.shortlisted,
            'applied_at': self.applied_at.isoformat(),
            'updated_at': self.updated_at.isoformat(),
            'reviewed_at': self.reviewed_at.isoformat() if self.reviewed_at else None,
            'interview_date': self.interview_date.isoformat() if self.interview_date else None
        }