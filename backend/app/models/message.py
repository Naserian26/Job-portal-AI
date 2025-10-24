# backend/app/models/message.py
from datetime import datetime
from app import db

class Message(db.Document):
    chat_id = db.StringField(required=True)
    from_user = db.StringField(required=True)
    to_user = db.StringField(required=True)
    text = db.StringField(required=True)
    attachments = db.ListField(db.DictField())
    
    # Message status
    read = db.BooleanField(default=False)
    read_at = db.DateTimeField()
    delivered = db.BooleanField(default=False)
    delivered_at = db.DateTimeField()
    
    timestamp = db.DateTimeField(default=datetime.utcnow)
    
    meta = {
        'collection': 'messages',
        'indexes': [
            ('chat_id', 'timestamp'),
            'from_user',
            'to_user',
            ('from_user', 'to_user'),
            'read'
        ]
    }
    
    def to_dict(self):
        return {
            'id': str(self.id),
            'chat_id': self.chat_id,
            'from_user': self.from_user,
            'to_user': self.to_user,
            'text': self.text,
            'attachments': self.attachments,
            'read': self.read,
            'read_at': self.read_at.isoformat() if self.read_at else None,
            'delivered': self.delivered,
            'delivered_at': self.delivered_at.isoformat() if self.delivered_at else None,
            'timestamp': self.timestamp.isoformat()
        }