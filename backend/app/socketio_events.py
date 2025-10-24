# backend/app/socketio_events.py (updated)
from app.services.local_storage_service import LocalStorageService
import base64

@socketio.on('send_message_with_attachment')
def handle_send_message_with_attachment(data):
    try:
        verify_jwt_in_request()
        sender_id = get_jwt_identity()
        
        # Validate message data
        if not data.get('chat_id') or not data.get('message'):
            emit('error', {'message': 'Invalid message data'})
            return
        
        # Handle file attachment
        attachment_url = None
        if 'attachment' in data and 'filename' in data:
            # Decode base64 file
            file_data = base64.b64decode(data['attachment'])
            filename = data['filename']
            
            # Create file-like object
            from io import BytesIO
            file_obj = BytesIO(file_data)
            file_obj.filename = filename
            
            # Upload file
            storage = LocalStorageService()
            attachment_url, error = storage.upload_file(
                file_obj,
                folder='chat_attachments',
                file_type='document'
            )
            
            if error:
                emit('error', {'message': f'File upload failed: {error}'})
                return
        
        # Create message
        message = Message(
            chat_id=data['chat_id'],
            from_user=sender_id,
            to_user=data['to_user'],
            text=data['message'],
            attachments=[{'url': attachment_url, 'name': data.get('filename', 'attachment')}]
        )
        message.save()
        
        # Send to chat room
        socketio.emit('new_message', {
            'id': str(message.id),
            'chat_id': message.chat_id,
            'from_user': message.from_user,
            'to_user': message.to_user,
            'text': message.text,
            'attachments': message.attachments,
            'timestamp': message.timestamp.isoformat()
        }, room=f"chat_{data['chat_id']}")
        
    except Exception as e:
        emit('error', {'message': 'Failed to send message'})