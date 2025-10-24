# backend/seed_data.py
from app import create_app, db
from app.models.user import User
from app.models.job import Job
from app.models.match import Match
from app.services.matching_service import MatchingService
from datetime import datetime, timedelta
import random
import sys
import traceback

def seed_users():
    """Create sample users"""
    print("Seeding users...")
    
    # Sample jobseekers
    jobseekers_data = [
        {
            'email': 'john.doe@example.com',
            'password': 'password123',
            'first_name': 'John',
            'last_name': 'Doe',
            'role': 'jobseeker',
            'skills': ['JavaScript', 'React', 'Node.js', 'Python'],
            'experience_years': 5,
            'education': {'level': 'bachelor', 'field': 'Computer Science'},
            'location': {'city': 'San Francisco', 'state': 'CA', 'country': 'USA'},
            'salary_range': {'min': 80000, 'max': 120000, 'currency': 'USD'}
        },
        {
            'email': 'jane.smith@example.com',
            'password': 'password123',
            'first_name': 'Jane',
            'last_name': 'Smith',
            'role': 'jobseeker',
            'skills': ['Python', 'Django', 'PostgreSQL', 'Docker'],
            'experience_years': 3,
            'education': {'level': 'master', 'field': 'Data Science'},
            'location': {'city': 'New York', 'state': 'NY', 'country': 'USA'},
            'salary_range': {'min': 90000, 'max': 130000, 'currency': 'USD'}
        },
        {
            'email': 'mike.wilson@example.com',
            'password': 'password123',
            'first_name': 'Mike',
            'last_name': 'Wilson',
            'role': 'jobseeker',
            'skills': ['Java', 'Spring Boot', 'AWS', 'Microservices'],
            'experience_years': 7,
            'education': {'level': 'bachelor', 'field': 'Software Engineering'},
            'location': {'city': 'Seattle', 'state': 'WA', 'country': 'USA'},
            'salary_range': {'min': 100000, 'max': 150000, 'currency': 'USD'}
        }
    ]
    
    # Sample employers
    employers_data = [
        {
            'email': 'hr@techcorp.com',
            'password': 'password123',
            'first_name': 'Sarah',
            'last_name': 'Johnson',
            'role': 'employer',
            'company_name': 'TechCorp Inc.',
            'company_description': 'Leading technology company specializing in innovative solutions',
            'company_website': 'https://techcorp.com',
            'company_size': '500+',
            'industry': 'Technology',
            'verified': True
        },
        {
            'email': 'careers@startupxyz.com',
            'password': 'password123',
            'first_name': 'David',
            'last_name': 'Brown',
            'role': 'employer',
            'company_name': 'StartupXYZ',
            'company_description': 'Fast-growing startup disrupting the industry',
            'company_website': 'https://startupxyz.com',
            'company_size': '51-200',
            'industry': 'Software',
            'verified': True
        }
    ]
    
    # Create users
    for user_data in jobseekers_data + employers_data:
        try:
            email = user_data.get('email')
            if not User.objects(email=email).first():
                pwd = user_data.pop('password', None)
                user = User(**user_data)
                if pwd:
                    user.set_password(pwd)
                # calculate_profile_completeness may be optional
                if hasattr(user, 'calculate_profile_completeness'):
                    try:
                        user.calculate_profile_completeness()
                    except Exception:
                        pass
                user.save()
                print(f"Created user: {user.email}")
        except Exception:
            print(f"Failed to create user {user_data.get('email')}", file=sys.stderr)
            traceback.print_exc()

    # Create admin user
    try:
        if not User.objects(email='admin@smartmatch.com').first():
            admin = User(
                email='admin@smartmatch.com',
                first_name='Admin',
                last_name='User',
                role='admin'
            )
            admin.set_password('admin123')
            admin.save()
            print("Created admin user: admin@smartmatch.com")
    except Exception:
        print("Failed to create admin user", file=sys.stderr)
        traceback.print_exc()

def seed_jobs():
    """Create sample jobs"""
    print("Seeding jobs...")
    
    employers = list(User.objects(role='employer'))
    if not employers:
        print("No employers found, skipping job seeding.")
        return
    
    jobs_data = [
        {
            'title': 'Senior Frontend Developer',
            'description': 'We are looking for an experienced Frontend Developer to join our team. You will be responsible for building responsive web applications using React and modern JavaScript frameworks.',
            'employment_type': 'full-time',
            'remote': True,
            'location': {'city': 'San Francisco', 'state': 'CA', 'country': 'USA'},
            'salary_range': {'min': 100000, 'max': 150000, 'currency': 'USD'},
            'required_skills': ['JavaScript', 'React', 'HTML', 'CSS'],
            'preferred_skills': ['TypeScript', 'Next.js', 'GraphQL'],
            'required_experience': 5,
            'required_education': {'level': 'bachelor'}
        },
        {
            'title': 'Python Backend Developer',
            'description': 'Join our backend team to build scalable APIs and services. Experience with Django, Flask, and cloud platforms is required.',
            'employment_type': 'full-time',
            'remote': False,
            'location': {'city': 'New York', 'state': 'NY', 'country': 'USA'},
            'salary_range': {'min': 90000, 'max': 130000, 'currency': 'USD'},
            'required_skills': ['Python', 'Django', 'PostgreSQL', 'REST APIs'],
            'preferred_skills': ['Docker', 'Kubernetes', 'AWS'],
            'required_experience': 3,
            'required_education': {'level': 'bachelor'}
        },
        {
            'title': 'Full Stack Engineer',
            'description': 'We need a versatile Full Stack Engineer who can work with both frontend and backend technologies. You will be involved in the entire development lifecycle.',
            'employment_type': 'full-time',
            'remote': True,
            'location': {'city': 'Remote', 'state': '', 'country': 'USA'},
            'salary_range': {'min': 110000, 'max': 160000, 'currency': 'USD'},
            'required_skills': ['JavaScript', 'Python', 'React', 'Node.js'],
            'preferred_skills': ['TypeScript', 'AWS', 'MongoDB'],
            'required_experience': 4,
            'required_education': {'level': 'bachelor'}
        },
        {
            'title': 'Data Scientist',
            'description': 'Looking for a Data Scientist to help us derive insights from large datasets. Experience with machine learning and statistical analysis is essential.',
            'employment_type': 'full-time',
            'remote': True,
            'location': {'city': 'Seattle', 'state': 'WA', 'country': 'USA'},
            'salary_range': {'min': 120000, 'max': 170000, 'currency': 'USD'},
            'required_skills': ['Python', 'Machine Learning', 'Statistics', 'SQL'],
            'preferred_skills': ['TensorFlow', 'PyTorch', 'Big Data'],
            'required_experience': 3,
            'required_education': {'level': 'master'}
        },
        {
            'title': 'DevOps Engineer',
            'description': 'We are seeking a DevOps Engineer to manage our cloud infrastructure and CI/CD pipelines. Experience with AWS and containerization is required.',
            'employment_type': 'full-time',
            'remote': False,
            'location': {'city': 'Austin', 'state': 'TX', 'country': 'USA'},
            'salary_range': {'min': 105000, 'max': 145000, 'currency': 'USD'},
            'required_skills': ['AWS', 'Docker', 'Kubernetes', 'CI/CD'],
            'preferred_skills': ['Terraform', 'Ansible', 'Monitoring'],
            'required_experience': 4,
            'required_education': {'level': 'bachelor'}
        }
    ]
    
    for job_data in jobs_data:
        try:
            employer = random.choice(employers)
            # avoid duplicate job title for same employer
            existing = Job.objects(title=job_data['title'], employer_id=str(employer.id)).first()
            if existing:
                print(f"Job already exists: {job_data['title']} for employer {employer.email}")
                continue

            job = Job(
                employer_id=str(employer.id),
                company_name=getattr(employer, 'company_name', ''),
                company_description=getattr(employer, 'company_description', ''),
                expires_at=datetime.utcnow() + timedelta(days=30),
                is_active=True,
                **job_data
            )
            job.save()
            print(f"Created job: {job.title}")
        except Exception:
            print(f"Failed to create job {job_data.get('title')}", file=sys.stderr)
            traceback.print_exc()

def seed_matches():
    """Generate matches between jobseekers and jobs"""
    print("Seeding matches...")
    
    jobseekers = list(User.objects(role='jobseeker'))
    jobs = list(Job.objects(is_active=True))
    if not jobseekers or not jobs:
        print("No jobseekers or jobs found, skipping matches.")
        return

    matching_service = MatchingService()
    
    for jobseeker in jobseekers:
        for job in jobs:
            try:
                # Check if match already exists
                existing_match = Match.objects(
                    user_id=str(jobseeker.id),
                    job_id=str(job.id)
                ).first()
                
                if existing_match:
                    continue

                # Calculate match score
                # Expecting MatchingService.calculate_match_score to return a dict like:
                # {'overall_score': 85, 'breakdown': {...}, ...}
                # Provide jobseeker/job as dicts if models implement to_dict
                try:
                    seeker_payload = jobseeker.to_dict()
                except Exception:
                    # fallback to basic fields
                    seeker_payload = {
                        'skills': getattr(jobseeker, 'skills', []),
                        'experience_years': getattr(jobseeker, 'experience_years', 0),
                        'education': getattr(jobseeker, 'education', {}),
                        'location': getattr(jobseeker, 'location', {}),
                        'salary_range': getattr(jobseeker, 'salary_range', {})
                    }
                try:
                    job_payload = job.to_dict()
                except Exception:
                    job_payload = {
                        'required_skills': getattr(job, 'required_skills', []),
                        'required_experience': getattr(job, 'required_experience', 0),
                        'required_education': getattr(job, 'required_education', {}),
                        'location': getattr(job, 'location', {})
                    }

                match_data = matching_service.calculate_match_score(seeker_payload, job_payload)
                if not isinstance(match_data, dict):
                    # normalize to dict if service returns a tuple or score
                    match_data = {'overall_score': int(match_data) if match_data is not None else 0}

                match = Match(
                    user_id=str(jobseeker.id),
                    job_id=str(job.id),
                    **match_data
                )
                match.save()
                print(f"Created match: {jobseeker.email} -> {job.title} ({match_data.get('overall_score', '?')}%)")
            except Exception:
                print(f"Failed to create match for {jobseeker.email} -> {job.title}", file=sys.stderr)
                traceback.print_exc()

def main():
    """Main seeding function"""
    app = create_app()
    
    with app.app_context():
        try:
            # Clear existing data (optional)
            print("Clearing existing data...")
            Match.objects.delete()
            Job.objects.delete()
            User.objects.delete()
            
            # Seed new data
            seed_users()
            seed_jobs()
            seed_matches()
            
            print("\nSeeding completed successfully!")
            print("\nLogin credentials:")
            print("Admin: admin@smartmatch.com / admin123")
            print("Jobseeker: john.doe@example.com / password123")
            print("Employer: hr@techcorp.com / password123")
        except Exception:
            print("Seeding failed", file=sys.stderr)
            traceback.print_exc()

if __name__ == '__main__':
    main()