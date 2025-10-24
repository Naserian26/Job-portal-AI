# backend/app/routes/admin.py
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models.user import User
from app.models.job import Job
from app.models.application import Application
from app.models.match import Match
from datetime import datetime, timedelta
from calendar import month_name

admin_bp = Blueprint('admin', __name__)

@admin_bp.route('/dashboard', methods=['GET'])
@jwt_required()
def get_dashboard():
    """Get admin dashboard statistics"""
    user_id = get_jwt_identity()
    user = User.objects(id=user_id).first()
    
    if not user or user.role != 'admin':
        return jsonify({'error': 'Unauthorized'}), 403
    
    # Get basic stats
    total_users = User.objects().count()
    total_jobs = Job.objects().count()
    total_applications = Application.objects().count()
    total_matches = Match.objects().count()
    
    # Get user registration trend (last 30 days)
    user_trend = []
    for i in range(30):
        date = datetime.utcnow() - timedelta(days=i)
        next_date = date + timedelta(days=1)
        count = User.objects(created_at__gte=date, created_at__lt=next_date).count()
        user_trend.append({
            'date': date.strftime('%Y-%m-%d'),
            'users': count
        })
    user_trend.reverse()
    
    # Get user distribution by role
    user_distribution = []
    roles = ['jobseeker', 'employer', 'admin']
    for role in roles:
        count = User.objects(role=role).count()
        user_distribution.append({
            'role': role.capitalize(),
            'count': count
        })
    
    return jsonify({
        'totalUsers': total_users,
        'totalJobs': total_jobs,
        'totalApplications': total_applications,
        'totalMatches': total_matches,
        'userTrend': user_trend,
        'userDistribution': user_distribution
    })

@admin_bp.route('/users', methods=['GET'])
@jwt_required()
def get_users():
    """Get all users with pagination and filters"""
    user_id = get_jwt_identity()
    user = User.objects(id=user_id).first()
    
    if not user or user.role != 'admin':
        return jsonify({'error': 'Unauthorized'}), 403
    
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 10, type=int)
    role = request.args.get('role', '')
    verified = request.args.get('verified', '')
    
    # Build query
    query = {}
    if role:
        query['role'] = role
    if verified:
        query['email_verified'] = verified.lower() == 'true'
    
    # Get users
    users = User.objects(**query).order_by('-created_at').skip(
        (page - 1) * per_page
    ).limit(per_page)
    
    return jsonify({
        'users': [user.to_dict() for user in users],
        'page': page,
        'per_page': per_page,
        'total': User.objects(**query).count()
    })

@admin_bp.route('/users/<user_id>/approve', methods=['POST'])
@jwt_required()
def approve_user(user_id):
    """Approve employer account"""
    current_user_id = get_jwt_identity()
    current_user = User.objects(id=current_user_id).first()
    
    if not current_user or current_user.role != 'admin':
        return jsonify({'error': 'Unauthorized'}), 403
    
    user = User.objects(id=user_id).first()
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    if user.role != 'employer':
        return jsonify({'error': 'Only employers can be approved'}), 400
    
    user.verified = True
    user.save()
    
    return jsonify({'message': 'User approved successfully'})

@admin_bp.route('/users/<user_id>/suspend', methods=['POST'])
@jwt_required()
def suspend_user(user_id):
    """Suspend user account"""
    current_user_id = get_jwt_identity()
    current_user = User.objects(id=current_user_id).first()
    
    if not current_user or current_user.role != 'admin':
        return jsonify({'error': 'Unauthorized'}), 403
    
    user = User.objects(id=user_id).first()
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    # Toggle suspension status
    user.is_suspended = not user.is_suspended
    user.save()
    
    status = 'suspended' if user.is_suspended else 'unsuspended'
    return jsonify({'message': f'User {status} successfully'})

@admin_bp.route('/reports', methods=['GET'])
@jwt_required()
def get_reports():
    """Get platform reports and analytics"""
    user_id = get_jwt_identity()
    user = User.objects(id=user_id).first()
    
    if not user or user.role != 'admin':
        return jsonify({'error': 'Unauthorized'}), 403
    
    # Get monthly statistics
    monthly_stats = []
    for i in range(12):
        start_date = datetime.utcnow().replace(day=1) - timedelta(days=i*30)
        end_date = start_date + timedelta(days=30)
        
        stats = {
            'month': month_name[start_date.month],
            'users': User.objects(created_at__gte=start_date, created_at__lt=end_date).count(),
            'jobs': Job.objects(created_at__gte=start_date, created_at__lt=end_date).count(),
            'applications': Application.objects(applied_at__gte=start_date, applied_at__lt=end_date).count()
        }
        monthly_stats.append(stats)
    
    monthly_stats.reverse()
    
    # Get top skills
    pipeline = [
        {'$unwind': '$skills'},
        {'$group': {'_id': '$skills', 'count': {'$sum': 1}}},
        {'$sort': {'count': -1}},
        {'$limit': 10}
    ]
    
    top_skills = list(User.objects.aggregate(pipeline))
    
    # Get match success rate
    total_matches = Match.objects().count()
    high_matches = Match.objects(overall_score__gte=80).count()
    match_success_rate = (high_matches / total_matches * 100) if total_matches > 0 else 0
    
    return jsonify({
        'monthlyStats': monthly_stats,
        'topSkills': [{'skill': item['_id'], 'count': item['count']} for item in top_skills],
        'matchSuccessRate': round(match_success_rate, 2)
    })