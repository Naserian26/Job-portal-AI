# backend/app/routes/notifications.py
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models.notification import Notification
from app import db
from datetime import datetime

notifications_bp = Blueprint('notifications', __name__)

@notifications_bp.route('', methods=['GET'])
@jwt_required()
def get_notifications():
    """Get user notifications"""
    user_id = get_jwt_identity()
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)
    unread_only = request.args.get('unread_only', type=bool)
    
    query = {'user_id': user_id}
    if unread_only:
        query['read'] = False
    
    notifications = Notification.objects(**query).order_by('-created_at').skip(
        (page - 1) * per_page
    ).limit(per_page)
    
    return jsonify({
        'notifications': [notif.to_dict() for notif in notifications],
        'page': page,
        'per_page': per_page,
        'total': Notification.objects(**query).count(),
        'unread_count': Notification.objects(user_id=user_id, read=False).count()
    })

@notifications_bp.route('/<notification_id>/read', methods=['PUT'])
@jwt_required()
def mark_notification_read(notification_id):
    """Mark notification as read"""
    user_id = get_jwt_identity()
    
    notification = Notification.objects(id=notification_id, user_id=user_id).first()
    if not notification:
        return jsonify({'error': 'Notification not found'}), 404
    
    notification.read = True
    notification.read_at = datetime.utcnow()
    notification.save()
    
    return jsonify({'message': 'Notification marked as read'})

@notifications_bp.route('/read-all', methods=['PUT'])
@jwt_required()
def mark_all_notifications_read():
    """Mark all notifications as read"""
    user_id = get_jwt_identity()
    
    Notification.objects(user_id=user_id, read=False).update(
        read=True,
        read_at=datetime.utcnow()
    )
    
    return jsonify({'message': 'All notifications marked as read'})

@notifications_bp.route('/count', methods=['GET'])
@jwt_required()
def get_notification_count():
    """Get unread notification count"""
    user_id = get_jwt_identity()
    
    count = Notification.objects(user_id=user_id, read=False).count()
    
    return jsonify({'unread_count': count})