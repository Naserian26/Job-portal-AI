# backend/app/routes/applications.py
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models.application import Application
from app.models.job import Job
from app.models.user import User
from app import db
from datetime import datetime

applications_bp = Blueprint('applications', __name__)

@applications_bp.route('', methods=['GET'])
@jwt_required()
def get_applications():
    """Get applications for current user (jobseeker) or job (employer)"""
    user_id = get_jwt_identity()
    user = User.objects(id=user_id).first()
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 10, type=int)
    job_id = request.args.get('job_id')
    status = request.args.get('status')
    
    if user.role == 'jobseeker':
        query = {'user_id': user_id}
    elif user.role == 'employer':
        query = {}
        if job_id:
            query['job_id'] = job_id
        # Only get applications for employer's jobs
        employer_jobs = Job.objects(employer_id=user_id).only('id')
        query['job_id__in'] = [str(job.id) for job in employer_jobs]
    else:
        return jsonify({'error': 'Unauthorized'}), 403
    
    if status:
        query['status'] = status
    
    applications = Application.objects(**query).order_by('-applied_at').skip(
        (page - 1) * per_page
    ).limit(per_page)
    
    # Get related job and user info
    result = []
    for app in applications:
        job = Job.objects(id=app.job_id).first()
        applicant = User.objects(id=app.user_id).first()
        
        app_data = app.to_dict()
        if job:
            app_data['job'] = job.to_dict()
        if applicant:
            app_data['applicant'] = applicant.to_dict()
        
        result.append(app_data)
    
    return jsonify({
        'applications': result,
        'page': page,
        'per_page': per_page,
        'total': Application.objects(**query).count()
    })

@applications_bp.route('/<application_id>', methods=['GET'])
@jwt_required()
def get_application(application_id):
    """Get application details"""
    user_id = get_jwt_identity()
    user = User.objects(id=user_id).first()
    
    application = Application.objects(id=application_id).first()
    if not application:
        return jsonify({'error': 'Application not found'}), 404
    
    # Check authorization
    if user.role == 'jobseeker' and application.user_id != user_id:
        return jsonify({'error': 'Unauthorized'}), 403
    elif user.role == 'employer':
        job = Job.objects(id=application.job_id).first()
        if not job or job.employer_id != user_id:
            return jsonify({'error': 'Unauthorized'}), 403
    
    # Get related data
    job = Job.objects(id=application.job_id).first()
    applicant = User.objects(id=application.user_id).first()
    
    result = application.to_dict()
    if job:
        result['job'] = job.to_dict()
    if applicant:
        result['applicant'] = applicant.to_dict()
    
    return jsonify({'application': result})

@applications_bp.route('/<application_id>/status', methods=['PUT'])
@jwt_required()
def update_application_status(application_id):
    """Update application status (employer only)"""
    user_id = get_jwt_identity()
    user = User.objects(id=user_id).first()
    
    if user.role != 'employer':
        return jsonify({'error': 'Unauthorized'}), 403
    
    application = Application.objects(id=application_id).first()
    if not application:
        return jsonify({'error': 'Application not found'}), 404
    
    # Verify employer owns this job
    job = Job.objects(id=application.job_id).first()
    if not job or job.employer_id != user_id:
        return jsonify({'error': 'Unauthorized'}), 403
    
    data = request.get_json()
    new_status = data.get('status')
    
    if new_status not in ['applied', 'under_review', 'interview_scheduled', 'hired', 'rejected']:
        return jsonify({'error': 'Invalid status'}), 400
    
    # Update status
    application.status = new_status
    application.updated_at = datetime.utcnow()
    
    if new_status == 'under_review':
        application.reviewed_at = datetime.utcnow()
    elif new_status == 'interview_scheduled':
        interview_date = data.get('interview_date')
        if interview_date:
            application.interview_date = datetime.fromisoformat(interview_date)
    
    application.save()
    
    # Send notification to applicant
    from app.services.notification_service import NotificationService
    notification_service = NotificationService()
    notification_service.send_application_status_notification(
        application.user_id,
        application.job_id,
        new_status
    )
    
    return jsonify({
        'message': 'Application status updated',
        'application': application.to_dict()
    })

@applications_bp.route('/<application_id>/notes', methods=['PUT'])
@jwt_required()
def update_application_notes(application_id):
    """Update employer notes for application"""
    user_id = get_jwt_identity()
    user = User.objects(id=user_id).first()
    
    if user.role != 'employer':
        return jsonify({'error': 'Unauthorized'}), 403
    
    application = Application.objects(id=application_id).first()
    if not application:
        return jsonify({'error': 'Application not found'}), 404
    
    # Verify employer owns this job
    job = Job.objects(id=application.job_id).first()
    if not job or job.employer_id != user_id:
        return jsonify({'error': 'Unauthorized'}), 403
    
    data = request.get_json()
    notes = data.get('notes', '')
    rating = data.get('rating')
    
    application.employer_notes = notes
    if rating and 1 <= rating <= 5:
        application.employer_rating = rating
    
    application.save()
    
    return jsonify({
        'message': 'Notes updated',
        'application': application.to_dict()
    })