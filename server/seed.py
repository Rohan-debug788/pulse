"""
Database seeding script for Pulse Telemedicine
Run with: cd /path/to/pulse_telemedicine && source server/venv/bin/activate && python -m server.seed
"""
from server.app import create_app, db
from server.models import User, Doctor, Patient, Appointment, MedicalRecord, Settings
from werkzeug.security import generate_password_hash
from datetime import datetime, timedelta
import random

app = create_app()

def seed_database():
    with app.app_context():
        # Clear existing data
        print("Clearing existing data...")
        db.drop_all()
        db.create_all()
        
        # Create doctors
        print("Creating doctors...")
        doctors_data = [
            {
                'name': 'Dr. Sarah Wilson',
                'email': 'sarah.wilson@pulse.com',
                'specialty': 'Cardiologist',
                'bio': 'Board-certified cardiologist with 15 years of experience in treating heart conditions.',
                'rating': 4.8,
                'years_experience': 15
            },
            {
                'name': 'Dr. James Chen',
                'email': 'james.chen@pulse.com',
                'specialty': 'Dermatologist',
                'bio': 'Specializing in skin care and cosmetic dermatology.',
                'rating': 4.6,
                'years_experience': 10
            },
            {
                'name': 'Dr. Emily Brooks',
                'email': 'emily.brooks@pulse.com',
                'specialty': 'Pediatrician',
                'bio': 'Passionate about children\'s health and development.',
                'rating': 4.9,
                'years_experience': 12
            },
            {
                'name': 'Dr. Michael Ross',
                'email': 'michael.ross@pulse.com',
                'specialty': 'Neurologist',
                'bio': 'Expert in neurological disorders and brain health.',
                'rating': 4.7,
                'years_experience': 18
            },
            {
                'name': 'Dr. Lisa Anderson',
                'email': 'lisa.anderson@pulse.com',
                'specialty': 'General Practitioner',
                'bio': 'Comprehensive primary care for all ages.',
                'rating': 4.5,
                'years_experience': 8
            }
        ]
        
        doctor_users = []
        for doc_data in doctors_data:
            user = User(
                email=doc_data['email'],
                password_hash=generate_password_hash('doctor123'),
                name=doc_data['name'],
                role='doctor'
            )
            db.session.add(user)
            db.session.flush()
            
            doctor = Doctor(
                user_id=user.id,
                specialty=doc_data['specialty'],
                bio=doc_data['bio'],
                rating=doc_data['rating'],
                years_experience=doc_data['years_experience']
            )
            db.session.add(doctor)
            doctor_users.append((user, doctor))
        
        # Create patients
        print("Creating patients...")
        patients_data = [
            {
                'name': 'John Doe',
                'email': 'john.doe@example.com',
                'phone': '+1 (555) 123-4567',
                'address': '123 Main St, Apt 4B, New York, NY 10001'
            },
            {
                'name': 'Jane Smith',
                'email': 'jane.smith@example.com',
                'phone': '+1 (555) 987-6543',
                'address': '456 Oak Ave, Los Angeles, CA 90001'
            },
            {
                'name': 'Bob Johnson',
                'email': 'bob.johnson@example.com',
                'phone': '+1 (555) 456-7890',
                'address': '789 Pine Rd, Chicago, IL 60601'
            }
        ]
        
        patient_users = []
        for pat_data in patients_data:
            user = User(
                email=pat_data['email'],
                password_hash=generate_password_hash('patient123'),
                name=pat_data['name'],
                role='patient'
            )
            db.session.add(user)
            db.session.flush()
            
            patient = Patient(
                user_id=user.id,
                phone=pat_data['phone'],
                address=pat_data['address']
            )
            db.session.add(patient)
            
            # Create settings for patient
            settings = Settings(
                user_id=user.id,
                email_notifications=True,
                sms_notifications=True,
                appointment_reminders=True,
                marketing_updates=False
            )
            db.session.add(settings)
            
            patient_users.append((user, patient))
        
        db.session.commit()
        
        # Create appointments
        print("Creating appointments...")
        now = datetime.now()
        
        # Upcoming appointments
        upcoming_appointments = [
            {
                'doctor': doctor_users[0][1],  # Dr. Sarah Wilson
                'patient': patient_users[0][1],  # John Doe
                'start_time': now.replace(hour=10, minute=0, second=0, microsecond=0),
                'type': 'video',
                'status': 'scheduled'
            },
            {
                'doctor': doctor_users[1][1],  # Dr. James Chen
                'patient': patient_users[0][1],
                'start_time': now + timedelta(days=3, hours=14, minutes=30),
                'type': 'in-person',
                'status': 'scheduled'
            },
            {
                'doctor': doctor_users[2][1],  # Dr. Emily Brooks
                'patient': patient_users[1][1],
                'start_time': now + timedelta(days=5, hours=11),
                'type': 'video',
                'status': 'scheduled'
            }
        ]
        
        # Past appointments
        past_appointments = [
            {
                'doctor': doctor_users[2][1],
                'patient': patient_users[0][1],
                'start_time': now - timedelta(days=12, hours=11),
                'type': 'video',
                'status': 'completed'
            },
            {
                'doctor': doctor_users[3][1],
                'patient': patient_users[0][1],
                'start_time': now - timedelta(days=25, hours=16, minutes=15),
                'type': 'video',
                'status': 'completed'
            },
            {
                'doctor': doctor_users[4][1],
                'patient': patient_users[1][1],
                'start_time': now - timedelta(days=40, hours=9),
                'type': 'in-person',
                'status': 'completed'
            }
        ]
        
        for apt_data in upcoming_appointments + past_appointments:
            end_time = apt_data['start_time'] + timedelta(minutes=30)
            appointment = Appointment(
                doctor_id=apt_data['doctor'].id,
                patient_id=apt_data['patient'].id,
                start_time=apt_data['start_time'],
                end_time=end_time,
                status=apt_data['status'],
                appointment_type=apt_data['type'],
                room_id=f"room-{random.randint(1000, 9999)}" if apt_data['type'] == 'video' else None
            )
            db.session.add(appointment)
        
        # Create medical records
        print("Creating medical records...")
        records_data = [
            {
                'patient': patient_users[0][1],
                'doctor': doctor_users[0][1],
                'title': 'Blood Test Results - CBP',
                'type': 'Lab Result',
                'size': '2.4 MB'
            },
            {
                'patient': patient_users[0][1],
                'doctor': doctor_users[1][1],
                'title': 'Amoxicillin Prescription',
                'type': 'Prescription',
                'size': '156 KB'
            },
            {
                'patient': patient_users[0][1],
                'doctor': doctor_users[3][1],
                'title': 'Chest X-Ray Report',
                'type': 'Imaging',
                'size': '15.8 MB'
            },
            {
                'patient': patient_users[0][1],
                'doctor': doctor_users[2][1],
                'title': 'Annual Physical Summary',
                'type': 'Report',
                'size': '1.2 MB'
            },
            {
                'patient': patient_users[0][1],
                'doctor': doctor_users[0][1],
                'title': 'Lipid Profile',
                'type': 'Lab Result',
                'size': '1.8 MB'
            }
        ]
        
        for i, rec_data in enumerate(records_data):
            record = MedicalRecord(
                patient_id=rec_data['patient'].id,
                doctor_id=rec_data['doctor'].id,
                title=rec_data['title'],
                record_type=rec_data['type'],
                file_size=rec_data['size'],
                file_url=f'/files/record_{i+1}.pdf',
                created_at=now - timedelta(days=random.randint(5, 60))
            )
            db.session.add(record)
        
        db.session.commit()
        
        print("\n✅ Database seeded successfully!")
        print("\nTest Credentials:")
        print("=" * 50)
        print("Patient Login:")
        print("  Email: john.doe@example.com")
        print("  Password: patient123")
        print("\nDoctor Login:")
        print("  Email: sarah.wilson@pulse.com")
        print("  Password: doctor123")
        print("=" * 50)

if __name__ == '__main__':
    seed_database()
