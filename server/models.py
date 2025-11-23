from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(128))
    role = db.Column(db.String(20), nullable=False) # 'doctor' or 'patient'
    name = db.Column(db.String(100), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationships
    doctor_profile = db.relationship('Doctor', backref='user', uselist=False)
    patient_profile = db.relationship('Patient', backref='user', uselist=False)

    def to_dict(self):
        return {
            'id': self.id,
            'email': self.email,
            'name': self.name,
            'role': self.role
        }


class Doctor(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    specialty = db.Column(db.String(100))
    bio = db.Column(db.Text)
    rating = db.Column(db.Float, default=0.0)
    years_experience = db.Column(db.Integer, default=0)
    avatar = db.Column(db.String(255))
    
    appointments = db.relationship('Appointment', backref='doctor', lazy=True)

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.user.name,
            'specialty': self.specialty,
            'bio': self.bio,
            'rating': self.rating,
            'years_experience': self.years_experience,
            'avatar': self.avatar
        }

class Patient(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    date_of_birth = db.Column(db.Date)
    phone = db.Column(db.String(20))
    address = db.Column(db.String(255))
    
    appointments = db.relationship('Appointment', backref='patient', lazy=True)
    medical_records = db.relationship('MedicalRecord', backref='patient', lazy=True)

class Appointment(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    doctor_id = db.Column(db.Integer, db.ForeignKey('doctor.id'), nullable=False)
    patient_id = db.Column(db.Integer, db.ForeignKey('patient.id'), nullable=False)
    start_time = db.Column(db.DateTime, nullable=False)
    end_time = db.Column(db.DateTime, nullable=False)
    status = db.Column(db.String(20), default='scheduled') # scheduled, completed, cancelled
    appointment_type = db.Column(db.String(20), default='video') # video, in-person
    room_id = db.Column(db.String(100))
    notes = db.Column(db.Text)
    
    def to_dict(self):
        return {
            'id': self.id,
            'doctor_id': self.doctor_id,
            'doctor_name': self.doctor.user.name,
            'doctor_specialty': self.doctor.specialty,
            'patient_name': self.patient.user.name,
            'start_time': self.start_time.isoformat(),
            'end_time': self.end_time.isoformat(),
            'status': self.status,
            'type': self.appointment_type,
            'room_id': self.room_id
        }

class MedicalRecord(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.Integer, db.ForeignKey('patient.id'), nullable=False)
    doctor_id = db.Column(db.Integer, db.ForeignKey('doctor.id'))
    title = db.Column(db.String(200), nullable=False)
    record_type = db.Column(db.String(50), nullable=False) # Lab Result, Prescription, Imaging, Report
    file_url = db.Column(db.String(500))
    file_size = db.Column(db.String(20))
    notes = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        doctor_name = self.doctor.user.name if self.doctor else 'Unknown'
        return {
            'id': self.id,
            'title': self.title,
            'type': self.record_type,
            'date': self.created_at.strftime('%b %d, %Y'),
            'doctor': doctor_name,
            'size': self.file_size or '0 KB',
            'file_url': self.file_url
        }

class Settings(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False, unique=True)
    email_notifications = db.Column(db.Boolean, default=True)
    sms_notifications = db.Column(db.Boolean, default=True)
    appointment_reminders = db.Column(db.Boolean, default=True)
    marketing_updates = db.Column(db.Boolean, default=False)
    
    user = db.relationship('User', backref=db.backref('settings', uselist=False))
    
    def to_dict(self):
        return {
            'email_notifications': self.email_notifications,
            'sms_notifications': self.sms_notifications,
            'appointment_reminders': self.appointment_reminders,
            'marketing_updates': self.marketing_updates
        }
