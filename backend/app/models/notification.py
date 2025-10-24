# backend/app/models/notification.py
from datetime import datetime
from app import db

class Notification(db.Document):
    user_id = db.StringField(required=True)
    type = db.StringField(required=True)
    title = db.StringField(required=True)
    message = db.StringField(required=True)
    payload = db.DictField()
    
    read = db.BooleanField(default=False)
    read_at = db.DateTimeField()
    
    created_at = db.DateTimeField(default=datetime.utcnow)
    
    meta = {
        'collection': 'notifications',
        'indexes': [
            'user_id',
            ('user_id', 'read'),
            'created_at',
            'type'
        ]
    }
    
    def to_dict(self):
        return {
            'id': str(self.id),
            'user_id': self.user_id,
            'type': self.type,
            'title': self.title,
            'message': self.message,
            'payload': self.payload,
            'read': self.read,
            'read_at': self.read_at.isoformat() if self.read_at else None,
            'created_at': self.created_at.isoformat()
        }