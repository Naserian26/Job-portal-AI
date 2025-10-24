# backend/app/models/user.py
from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash
from app import db

class User(db.Document):
    email = db.EmailField(required=True, unique=True)
    password_hash = db.StringField(required=True)
    role = db.StringField(required=True, choices=['jobseeker', 'employer', 'admin'])
    
    # Profile fields
    first_name = db.StringField(required=True)
    last_name = db.StringField(required=True)
    phone = db.StringField()
    location = db.DictField()
    
    # Jobseeker specific fields
    skills = db.ListField(db.StringField())
    experience_years = db.IntField(default=0)
    education = db.DictField()
    resume_url = db.StringField()
    resume_text = db.StringField()
    portfolio_links = db.ListField(db.StringField())
    salary_range = db.DictField()
    
    # Employer specific fields
    company_name = db.StringField()
    company_description = db.StringField()
    company_website = db.StringField()
    company_size = db.StringField()
    industry = db.StringField()
    verified = db.BooleanField(default=False)
    
    # Common fields
    profile_complete = db.BooleanField(default=False)
    profile_completeness = db.IntField(default=0)
    last_active = db.DateTimeField(default=datetime.utcnow)
    email_verified = db.BooleanField(default=False)
    email_verification_token = db.StringField()
    password_reset_token = db.StringField()
    password_reset_expires = db.DateTimeField()
    
    # Behavioral signals
    behavioral_signals = db.DictField(default={})
    
    created_at = db.DateTimeField(default=datetime.utcnow)
    updated_at = db.DateTimeField(default=datetime.utcnow)
    
    meta = {
        'collection': 'users',
        'indexes': [
            'email',
            'role',
            ('location.city', 'location.state'),
            'skills',
            'last_active',
            'created_at'
        ]
    }
    
    def set_password(self, password):
        self.password_hash = generate_password_hash(password)
    
    def check_password(self, password):
        return check_password_hash(self.password_hash, password)
    
    def get_full_name(self):
        return f"{self.first_name} {self.last_name}"
    
    def calculate_profile_completeness(self):
        """Calculate profile completeness percentage"""
        required_fields = [
            self.first_name, self.last_name, self.email,
            self.phone, self.location
        ]
        
        if self.role == 'jobseeker':
            required_fields.extend([
                self.skills, self.experience_years, 
                self.education, self.resume_url
            ])
        elif self.role == 'employer':
            required_fields.extend([
                self.company_name, self.company_description,
                self.company_website, self.industry
            ])
        
        completed = sum(1 for field in required_fields if field)
        total = len(required_fields)
        
        self.profile_completeness = int((completed / total) * 100)
        self.profile_complete = self.profile_completeness >= 80
        
        return self.profile_completeness
    
    def to_dict(self):
        return {
            'id': str(self.id),
            'email': self.email,
            'role': self.role,
            'first_name': self.first_name,
            'last_name': self.last_name,
            'full_name': self.get_full_name(),
            'phone': self.phone,
            'location': self.location,
            'skills': self.skills,
            'experience_years': self.experience_years,
            'education': self.education,
            'resume_url': self.resume_url,
            'portfolio_links': self.portfolio_links,
            'salary_range': self.salary_range,
            'company_name': self.company_name,
            'company_description': self.company_description,
            'company_website': self.company_website,
            'company_size': self.company_size,
            'industry': self.industry,
            'verified': self.verified,
            'profile_complete': self.profile_complete,
            'profile_completeness': self.profile_completeness,
            'last_active': self.last_active.isoformat() if self.last_active else None,
            'created_at': self.created_at.isoformat()
        }