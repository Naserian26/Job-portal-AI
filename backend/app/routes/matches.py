# backend/app/routes/matches.py
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models.match import Match
from app.models.job import Job
from app.models.user import User
from app.services.matching_service import MatchingService

matches_bp = Blueprint('matches', __name__)
matching_service = MatchingService()

@matches_bp.route('/matches', methods=['GET'])
@jwt_required()
def get_matches():
    """Get matches for the current user"""
    user_id = get_jwt_identity()
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 10, type=int)
    
    # Get user's matches with pagination
    matches = Match.objects(user_id=user_id).order_by('-overall_score').skip(
        (page - 1) * per_page
    ).limit(per_page)
    
    # Get job details for each match
    result = []
    for match in matches:
        job = Job.objects(id=match.job_id).first()
        if job:
            match_data = match.to_dict()
            match_data['job'] = job.to_dict()
            result.append(match_data)
    
    return jsonify({
        'matches': result,
        'page': page,
        'per_page': per_page,
        'total': Match.objects(user_id=user_id).count()
    })

@matches_bp.route('/matches/<job_id>', methods=['GET'])
@jwt_required()
def get_match_detail(job_id):
    """Get detailed match breakdown for a specific job"""
    user_id = get_jwt_identity()
    
    match = Match.objects(user_id=user_id, job_id=job_id).first()
    if not match:
        return jsonify({'error': 'Match not found'}), 404
    
    job = Job.objects(id=job_id).first()
    if not job:
        return jsonify({'error': 'Job not found'}), 404
    
    return jsonify({
        'match': match.to_dict(),
        'job': job.to_dict()
    })

@matches_bp.route('/matches/compute', methods=['POST'])
@jwt_required()
def compute_matches():
    """Trigger match computation for user (for testing)"""
    user_id = get_jwt_identity()
    user = User.objects(id=user_id).first()
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    # Get all active jobs
    jobs = Job.objects(is_active=True)
    
    # Compute matches for each job
    matches_created = 0
    for job in jobs:
        # Check if match already exists
        existing_match = Match.objects(user_id=user_id, job_id=str(job.id)).first()
        if existing_match:
            continue
        
        # Calculate match score
        match_data = matching_service.calculate_match_score(
            user.to_dict(),
            job.to_dict()
        )
        
        # Create match record
        match = Match(
            user_id=user_id,
            job_id=str(job.id),
            **match_data
        )
        match.save()
        matches_created += 1
    
    return jsonify({
        'message': f'Computed {matches_created} new matches',
        'total_matches': Match.objects(user_id=user_id).count()
    })