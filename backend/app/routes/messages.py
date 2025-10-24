# backend/app/routes/messages.py
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models.message import Message
from app.models.user import User
from datetime import datetime
import logging
from bson.errors import InvalidId
from pymongo.errors import OperationFailure

messages_bp = Blueprint('messages', __name__)
logger = logging.getLogger(__name__)

@messages_bp.route('/chats', methods=['GET'])
@jwt_required()
def get_chats():
    """Get all chat conversations for the current user"""
    try:
        user_id = get_jwt_identity()
        if not user_id:
            return jsonify({'error': 'Unauthorized access'}), 401

        # Aggregation pipeline to get last message & unread count per chat
        pipeline = [
            {
                '$match': {
                    '$or': [
                        {'from_user': str(user_id)},
                        {'to_user': str(user_id)}
                    ]
                }
            },
            {
                '$group': {
                    '_id': '$chat_id',
                    'last_message': {'$last': '$$ROOT'},
                    'unread_count': {
                        '$sum': {
                            '$cond': [
                                {'$and': [
                                    {'$eq': ['$to_user', str(user_id)]},
                                    {'$eq': ['$read', False]}
                                ]},
                                1,
                                0
                            ]
                        }
                    }
                }
            },
            {'$sort': {'last_message.timestamp': -1}}
        ]

        try:
            chats = list(Message.objects.aggregate(pipeline))
        except Exception as e:
            logger.error(f"Aggregation failed: {str(e)}")
            return jsonify({'error': 'Failed to fetch chats'}), 500

        result = []
        for chat in chats:
            try:
                chat_id = str(chat.get('_id'))
                last_message = chat.get('last_message', {})
                if not chat_id or not last_message:
                    continue

                # Determine the other participant
                other_user_id = str(last_message.get('to_user') 
                                   if last_message.get('from_user') == str(user_id) 
                                   else last_message.get('from_user'))
                other_user = User.objects(id=other_user_id).first()

                if other_user:
                    result.append({
                        'chat_id': chat_id,
                        'other_user': other_user.to_dict(),
                        'last_message': {
                            'text': str(last_message.get('text', '')),
                            'timestamp': last_message.get('timestamp'),
                            'from_user': str(last_message.get('from_user'))
                        },
                        'unread_count': int(chat.get('unread_count', 0))
                    })
            except Exception as e:
                logger.error(f"Error processing chat {chat.get('_id')}: {str(e)}")
                continue

        return jsonify({'chats': result})

    except OperationFailure as e:
        logger.error(f"Database operation failed: {str(e)}")
        return jsonify({'error': 'Database operation failed'}), 500
    except Exception as e:
        logger.error(f"Unexpected error in get_chats: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500


@messages_bp.route('/chats/<chat_id>/messages', methods=['GET'])
@jwt_required()
def get_chat_messages(chat_id):
    """Get all messages in a specific chat"""
    try:
        user_id = get_jwt_identity()
        if not user_id:
            return jsonify({'error': 'Unauthorized access'}), 401

        # Validate pagination
        try:
            page = max(1, int(request.args.get('page', 1)))
            per_page = min(100, max(1, int(request.args.get('per_page', 50))))
        except (ValueError, TypeError):
            return jsonify({'error': 'Invalid pagination parameters'}), 400

        # Check if user is part of this chat
        chat_exists = Message.objects(
            chat_id=str(chat_id),
            **{'$or': [{'from_user': str(user_id)}, {'to_user': str(user_id)}]}
        ).first()
        if not chat_exists:
            return jsonify({'error': 'Chat not found or access denied'}), 404

        messages = Message.objects(chat_id=str(chat_id)).order_by('-timestamp')\
                          .skip((page - 1) * per_page).limit(per_page)

        # Mark unread messages as read
        try:
            Message.objects(
                chat_id=str(chat_id),
                to_user=str(user_id),
                read=False
            ).update(set__read=True, set__read_at=datetime.utcnow())
        except Exception as e:
            logger.error(f"Failed to mark messages as read for chat {chat_id}: {str(e)}")

        return jsonify({
            'messages': [msg.to_dict() for msg in messages],
            'page': page,
            'per_page': per_page,
            'total': Message.objects(chat_id=str(chat_id)).count()
        })

    except InvalidId:
        return jsonify({'error': 'Invalid chat ID format'}), 400
    except OperationFailure as e:
        logger.error(f"Database operation failed: {str(e)}")
        return jsonify({'error': 'Database operation failed'}), 500
    except Exception as e:
        logger.error(f"Unexpected error in get_chat_messages: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500


@messages_bp.route('/chats/<chat_id>/read', methods=['POST'])
@jwt_required()
def mark_chat_read(chat_id):
    """Mark all messages in a chat as read"""
    try:
        user_id = get_jwt_identity()
        if not user_id:
            return jsonify({'error': 'Unauthorized access'}), 401

        # Verify chat participation
        chat_exists = Message.objects(
            chat_id=str(chat_id),
            **{'$or': [{'from_user': str(user_id)}, {'to_user': str(user_id)}]}
        ).first()
        if not chat_exists:
            return jsonify({'error': 'Chat not found or access denied'}), 404

        updated_count = Message.objects(
            chat_id=str(chat_id),
            to_user=str(user_id),
            read=False
        ).update(set__read=True, set__read_at=datetime.utcnow())

        return jsonify({
            'message': 'Messages marked as read',
            'updated_count': updated_count
        })

    except InvalidId:
        return jsonify({'error': 'Invalid chat ID format'}), 400
    except OperationFailure as e:
        logger.error(f"Database operation failed: {str(e)}")
        return jsonify({'error': 'Database operation failed'}), 500
    except Exception as e:
        logger.error(f"Unexpected error in mark_chat_read: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500
