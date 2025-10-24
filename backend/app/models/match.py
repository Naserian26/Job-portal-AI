# backend/app/models/match.py
from datetime import datetime
from app import db

class Match(db.Document):
    user_id = db.StringField(required=True)
    job_id = db.StringField(required=True)
    overall_score = db.FloatField(required=True)
    breakdown = db.DictField(required=True)
    semantic_bonus = db.FloatField(default=0)
    explanations = db.ListField(db.StringField())
    computed_at = db.DateTimeField(default=datetime.utcnow)
    
    meta = {
        'collection': 'matches',
        'indexes': [
            ('user_id', 'job_id'),
            ('user_id', '-overall_score'),
            ('job_id', '-overall_score'),
            'computed_at'
        ]
    }
    
    def to_dict(self):
        return {
            'id': str(self.id),
            'user_id': self.user_id,
            'job_id': self.job_id,
            'overall_score': self.overall_score,
            'breakdown': self.breakdown,
            'semantic_bonus': self.semantic_bonus,
            'explanations': self.explanations,
            'computed_at': self.computed_at.isoformat()
        }