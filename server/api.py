from flask import Blueprint, jsonify, request
from .models import db, User, Doctor, Patient, Appointment, MedicalRecord, Settings
from .middleware import require_auth
from .middleware import require_auth
from datetime import datetime

bp = Blueprint('api', __name__, url_prefix='/api')

# ============ DOCTORS ============

@bp.route('/doctors', methods=['GET'])
def get_doctors():
    """Get all doctors with optional search and filter"""
    search = request.args.get('search', '')
    specialty = request.args.get('specialty', '')
    
    query = Doctor.query.join(User)
    
    if search:
        query = query.filter(User.name.ilike(f'%{search}%'))
    
    if specialty:
        query = query.filter(Doctor.specialty.ilike(f'%{specialty}%'))
    
    doctors = query.all()
    return jsonify([doc.to_dict() for doc in doctors])

@bp.route('/doctors/<int:id>', methods=['GET'])
def get_doctor(id):
    """Get specific doctor details"""
    doctor = Doctor.query.get_or_404(id)
    return jsonify(doctor.to_dict())

# ============ APPOINTMENTS ============

@bp.route('/appointments', methods=['GET'])
@require_auth
def get_appointments():
    """Get user's appointments with optional filters"""
    user_id = request.current_user['user_id']
    user = User.query.get(user_id)
    
    status_filter = request.args.get('status', '')  # upcoming, past, all
    limit = request.args.get('limit', type=int)
    
    if user.role == 'patient':
        patient = Patient.query.filter_by(user_id=user_id).first()
        query = Appointment.query.filter_by(patient_id=patient.id)
    else:
        doctor = Doctor.query.filter_by(user_id=user_id).first()
        query = Appointment.query.filter_by(doctor_id=doctor.id)
    
    # Filter by status
    now = datetime.now()
    if status_filter == 'upcoming':
        query = query.filter(Appointment.start_time >= now, Appointment.status == 'scheduled')
    elif status_filter == 'past':
        query = query.filter(
            db.or_(
                Appointment.start_time < now,
                Appointment.status.in_(['completed', 'cancelled'])
            )
        )
    
    query = query.order_by(Appointment.start_time.desc())
    
    if limit:
        query = query.limit(limit)
    
    appointments = query.all()
    return jsonify({'appointments': [apt.to_dict() for apt in appointments]})

@bp.route('/appointments', methods=['POST'])
@require_auth
def create_appointment():
    """Create a new appointment"""
    data = request.get_json()
    user_id = request.current_user['user_id']
    
    # Get patient
    patient = Patient.query.filter_by(user_id=user_id).first()
    if not patient:
        return jsonify({'error': 'Only patients can book appointments'}), 403
    
    # Validate doctor exists
    doctor = Doctor.query.get(data['doctor_id'])
    if not doctor:
        return jsonify({'error': 'Doctor not found'}), 404
    
    # Parse datetime
    start_time = datetime.fromisoformat(data['start_time'])
    end_time = datetime.fromisoformat(data['end_time'])
    
    appointment = Appointment(
        doctor_id=data['doctor_id'],
        patient_id=patient.id,
        start_time=start_time,
        end_time=end_time,
        appointment_type=data.get('type', 'video'),
        room_id=f"room-{patient.id}-{doctor.id}-{int(start_time.timestamp())}",
        status='scheduled'
    )
    
    db.session.add(appointment)
    db.session.commit()
    
    return jsonify({'appointment': appointment.to_dict()}), 201

@bp.route('/appointments/<int:id>', methods=['PATCH'])
@require_auth
def update_appointment(id):
    """Update appointment status"""
    appointment = Appointment.query.get_or_404(id)
    data = request.get_json()
    
    if 'status' in data:
        appointment.status = data['status']
    
    if 'notes' in data:
        appointment.notes = data['notes']
    
    db.session.commit()
    
    return jsonify({'appointment': appointment.to_dict()})

@bp.route('/appointments/<int:id>', methods=['DELETE'])
@require_auth
def cancel_appointment(id):
    """Cancel an appointment"""
    appointment = Appointment.query.get_or_404(id)
    appointment.status = 'cancelled'
    db.session.commit()
    
    return jsonify({'message': 'Appointment cancelled'})

# ============ MEDICAL RECORDS ============

@bp.route('/records', methods=['GET'])
@require_auth
def get_records():
    """Get patient's medical records"""
    user_id = request.current_user['user_id']
    user = User.query.get(user_id)
    
    if user.role != 'patient':
        return jsonify({'error': 'Only patients can access medical records'}), 403
    
    patient = Patient.query.filter_by(user_id=user_id).first()
    
    # Filters
    record_type = request.args.get('type', '')
    search = request.args.get('search', '')
    
    query = MedicalRecord.query.filter_by(patient_id=patient.id)
    
    if record_type and record_type != 'All':
        query = query.filter(MedicalRecord.record_type == record_type)
    
    if search:
        query = query.filter(
            db.or_(
                MedicalRecord.title.ilike(f'%{search}%'),
                MedicalRecord.notes.ilike(f'%{search}%')
            )
        )
    
    query = query.order_by(MedicalRecord.created_at.desc())
    records = query.all()
    
    return jsonify({'records': [rec.to_dict() for rec in records]})

@bp.route('/records/<int:id>', methods=['GET'])
@require_auth
def get_record(id):
    """Get specific medical record"""
    record = MedicalRecord.query.get_or_404(id)
    
    # Verify access
    user_id = request.current_user['user_id']
    patient = Patient.query.filter_by(user_id=user_id).first()
    
    if record.patient_id != patient.id:
        return jsonify({'error': 'Access denied'}), 403
    
    return jsonify(record.to_dict())

# ============ USER PROFILE ============

@bp.route('/profile', methods=['GET'])
@require_auth
def get_profile():
    """Get current user's profile"""
    user_id = request.current_user['user_id']
    user = User.query.get(user_id)
    
    profile_data = user.to_dict()
    
    if user.role == 'patient':
        patient = Patient.query.filter_by(user_id=user_id).first()
        profile_data.update({
            'phone': patient.phone,
            'address': patient.address,
            'date_of_birth': patient.date_of_birth.isoformat() if patient.date_of_birth else None
        })
    elif user.role == 'doctor':
        doctor = Doctor.query.filter_by(user_id=user_id).first()
        profile_data.update({
            'specialty': doctor.specialty,
            'bio': doctor.bio,
            'rating': doctor.rating,
            'years_experience': doctor.years_experience
        })
    
    return jsonify(profile_data)

@bp.route('/profile', methods=['PATCH'])
@require_auth
def update_profile():
    """Update user profile"""
    user_id = request.current_user['user_id']
    user = User.query.get(user_id)
    data = request.get_json()
    
    # Update user fields
    if 'name' in data:
        user.name = data['name']
    
    if 'email' in data:
        # Check if email is already taken
        existing = User.query.filter_by(email=data['email']).first()
        if existing and existing.id != user_id:
            return jsonify({'error': 'Email already in use'}), 400
        user.email = data['email']
    
    # Update role-specific fields
    if user.role == 'patient':
        patient = Patient.query.filter_by(user_id=user_id).first()
        if 'phone' in data:
            patient.phone = data['phone']
        if 'address' in data:
            patient.address = data['address']
    
    db.session.commit()
    
    return jsonify({'message': 'Profile updated successfully'})

# ============ SETTINGS ============

@bp.route('/settings', methods=['GET'])
@require_auth
def get_settings():
    """Get user settings"""
    user_id = request.current_user['user_id']
    settings = Settings.query.filter_by(user_id=user_id).first()
    
    if not settings:
        # Create default settings
        settings = Settings(user_id=user_id)
        db.session.add(settings)
        db.session.commit()
    
    return jsonify(settings.to_dict())

@bp.route('/settings', methods=['PATCH'])
@require_auth
def update_settings():
    """Update user settings"""
    user_id = request.current_user['user_id']
    settings = Settings.query.filter_by(user_id=user_id).first()
    
    if not settings:
        settings = Settings(user_id=user_id)
        db.session.add(settings)
    
    data = request.get_json()
    
    if 'email_notifications' in data:
        settings.email_notifications = data['email_notifications']
    if 'sms_notifications' in data:
        settings.sms_notifications = data['sms_notifications']
    if 'appointment_reminders' in data:
        settings.appointment_reminders = data['appointment_reminders']
    if 'marketing_updates' in data:
        settings.marketing_updates = data['marketing_updates']
    
    db.session.commit()
    
    return jsonify({'message': 'Settings updated successfully'})

# ============ DASHBOARD STATS ============

@bp.route('/dashboard/stats', methods=['GET'])
@require_auth
def get_dashboard_stats():
    """Get dashboard statistics"""
    user_id = request.current_user['user_id']
    user = User.query.get(user_id)
    
    if user.role == 'patient':
        patient = Patient.query.filter_by(user_id=user_id).first()
        
        total_appointments = Appointment.query.filter_by(patient_id=patient.id).count()
        upcoming = Appointment.query.filter_by(
            patient_id=patient.id,
            status='scheduled'
        ).filter(Appointment.start_time >= datetime.now()).count()
        
        total_records = MedicalRecord.query.filter_by(patient_id=patient.id).count()
        
        return jsonify({
            'total_appointments': total_appointments,
            'upcoming_appointments': upcoming,
            'total_records': total_records
        })
    
    return jsonify({})
