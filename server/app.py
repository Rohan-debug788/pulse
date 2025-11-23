from flask import Flask
from flask_socketio import SocketIO
from flask_cors import CORS
from .models import db
import os

# Initialize extensions
socketio = SocketIO()

def create_app():
    app = Flask(__name__)
    
    # Configuration
    app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'dev_secret_key')
    # Use absolute path for database
    basedir = os.path.abspath(os.path.dirname(__file__))
    app.config['SQLALCHEMY_DATABASE_URI'] = f'sqlite:///{os.path.join(basedir, "instance", "pulse.db")}'
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

    # Init extensions with explicit CORS configuration
    # Init extensions with explicit CORS configuration
    CORS(app, resources={
        r"/*": {
            "origins": ["http://localhost:5173", "http://127.0.0.1:5173"],
            "methods": ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
            "allow_headers": ["Content-Type", "Authorization"],
            "supports_credentials": True
        }
    })
    socketio.init_app(app, cors_allowed_origins="*")
    db.init_app(app)

    # Register Blueprints
    from . import auth, api
    app.register_blueprint(auth.bp)
    app.register_blueprint(api.bp)

    with app.app_context():
        from . import models
        db.create_all()

    # Import socket events
    from . import events

    @app.route('/')
    def health_check():
        return {"status": "healthy", "service": "Pulse Telemedicine API"}

    return app

if __name__ == '__main__':
    app = create_app()
    socketio.run(app, debug=True, port=5000)
