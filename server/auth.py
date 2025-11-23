from flask import Blueprint, request, jsonify
from .models import db, User, Doctor, Patient
from werkzeug.security import generate_password_hash, check_password_hash
from werkzeug.security import generate_password_hash, check_password_hash
import jwt
import datetime
import os

bp = Blueprint('auth', __name__, url_prefix='/auth')

@bp.route('/test', methods=['GET'])
def test():
    """Test endpoint to verify database connection"""
    try:
        user_count = User.query.count()
        john = User.query.filter_by(email='john.doe@example.com').first()
        return jsonify({
            'status': 'ok',
            'total_users': user_count,
            'john_exists': john is not None,
            'john_role': john.role if john else None
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    
    if User.query.filter_by(email=data['email']).first():
        return jsonify({'error': 'Email already registered'}), 400
        
    hashed_password = generate_password_hash(data['password'])
    
    new_user = User(
        email=data['email'],
        password_hash=hashed_password,
        name=data['name'],
        role=data['role']
    )
    
    db.session.add(new_user)
    db.session.commit()
    
    # Create profile based on role
    if data['role'] == 'doctor':
        profile = Doctor(user_id=new_user.id, specialty=data.get('specialty', 'General'))
        db.session.add(profile)
    else:
        profile = Patient(user_id=new_user.id)
        db.session.add(profile)
        
    db.session.commit()
    
    return jsonify({'message': 'User created successfully'}), 201

@bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    
    user = User.query.filter_by(email=data.get('email')).first()
    
    if not user or not check_password_hash(user.password_hash, data.get('password')):
        return jsonify({'error': 'Invalid credentials'}), 401
    
    # Generate Access Token (Short-lived)
    access_token = jwt.encode({
        'user_id': user.id,
        'role': user.role,
        'type': 'access',
        'exp': datetime.datetime.utcnow() + datetime.timedelta(minutes=15)
    }, os.environ.get('SECRET_KEY', 'dev_secret_key'), algorithm='HS256')
    
    # Generate Refresh Token (Long-lived)
    refresh_token = jwt.encode({
        'user_id': user.id,
        'type': 'refresh',
        'exp': datetime.datetime.utcnow() + datetime.timedelta(days=7)
    }, os.environ.get('SECRET_KEY', 'dev_secret_key'), algorithm='HS256')
    
    response = jsonify({
        'access_token': access_token,
        'user': user.to_dict()
    })
    
    # Set Refresh Token in HttpOnly Cookie
    response.set_cookie(
        'refresh_token',
        refresh_token,
        httponly=True,
        secure=False, # Set to True in production (HTTPS)
        samesite='Lax',
        max_age=7 * 24 * 60 * 60 # 7 days
    )
    
    return response

@bp.route('/refresh', methods=['POST'])
def refresh_token():
    refresh_token = request.cookies.get('refresh_token')
    
    if not refresh_token:
        return jsonify({'error': 'Missing refresh token'}), 401
        
    try:
        payload = jwt.decode(refresh_token, os.environ.get('SECRET_KEY', 'dev_secret_key'), algorithms=['HS256'])
        
        if payload.get('type') != 'refresh':
            return jsonify({'error': 'Invalid token type'}), 401
            
        user = User.query.get(payload['user_id'])
        if not user:
            return jsonify({'error': 'User not found'}), 404
            
        # Generate new Access Token
        new_access_token = jwt.encode({
            'user_id': user.id,
            'role': user.role,
            'type': 'access',
            'exp': datetime.datetime.utcnow() + datetime.timedelta(minutes=15)
        }, os.environ.get('SECRET_KEY', 'dev_secret_key'), algorithm='HS256')
        
        return jsonify({'access_token': new_access_token})
        
    except jwt.ExpiredSignatureError:
        return jsonify({'error': 'Refresh token expired'}), 401
    except jwt.InvalidTokenError:
        return jsonify({'error': 'Invalid refresh token'}), 401

@bp.route('/logout', methods=['POST'])
def logout():
    response = jsonify({'message': 'Logged out successfully'})
    response.delete_cookie('refresh_token')
    return response
