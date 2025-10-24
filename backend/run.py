# backend/run.py
import os
from app import create_app, socketio
from app.models.user import User
from app.models.job import Job
from app.models.match import Match
from app.models.application import Application
from app.models.message import Message
from app.models.notification import Notification

app = create_app(os.getenv('FLASK_ENV') or 'default')

if __name__ == '__main__':
    socketio.run(app, debug=True, host='0.0.0.0', port=5000)