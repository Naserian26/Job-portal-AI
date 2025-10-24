# backend/app/models/job.py
from datetime import datetime
from app import db

class Job(db.Document):
    employer_id = db.StringField(required=True)
    title = db.StringField(required=True)
    description = db.StringField(required=True)
    
    # Job details
    employment_type = db.StringField(choices=['full-time', 'part-time', 'contract', 'internship'])
    remote = db.BooleanField(default=False)
    location = db.DictField()
    salary_range = db.DictField()
    
    # Requirements
    required_skills = db.ListField(db.StringField())
    preferred_skills = db.ListField(db.StringField())
    required_experience = db.IntField(default=0)
    experience_range = db.DictField()
    required_education = db.DictField()
    
    # Company info (denormalized for performance)
    company_name = db.StringField()
    company_logo = db.StringField()
    company_description = db.StringField()
    
    # Status and metadata
    is_active = db.BooleanField(default=True)
    is_featured = db.BooleanField(default=False)
    application_count = db.IntField(default=0)
    view_count = db.IntField(default=0)
    
    created_at = db.DateTimeField(default=datetime.utcnow)
    updated_at = db.DateTimeField(default=datetime.utcnow)
    expires_at = db.DateTimeField()
    
    meta = {
        'collection': 'jobs',
        'indexes': [
            'employer_id',
            'is_active',
            'location.city',
            'location.state',
            'required_skills',
            'created_at',
            ('is_active', 'created_at'),
            ('is_active', '-created_at')
        ]
    }
    
    def to_dict(self):
        return {
            'id': str(self.id),
            'employer_id': self.employer_id,
            'title': self.title,
            'description': self.description,
            'employment_type': self.employment_type,
            'remote': self.remote,
            'location': self.location,
            'salary_range': self.salary_range,
            'required_skills': self.required_skills,
            'preferred_skills': self.preferred_skills,
            'required_experience': self.required_experience,
            'experience_range': self.experience_range,
            'required_education': self.required_education,
            'company_name': self.company_name,
            'company_logo': self.company_logo,
            'company_description': self.company_description,
            'is_active': self.is_active,
            'is_featured': self.is_featured,
            'application_count': self.application_count,
            'view_count': self.view_count,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat(),
            'expires_at': self.expires_at.isoformat() if self.expires_at else None
        }