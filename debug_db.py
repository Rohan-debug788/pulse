from server.app import create_app
from server.models import db, User
from werkzeug.security import check_password_hash

app = create_app()

with app.app_context():
    # Check if users exist
    users = User.query.all()
    print(f"Total users in database: {len(users)}")
    
    for user in users[:5]:
        print(f"\nUser: {user.email}")
        print(f"Role: {user.role}")
        print(f"Password hash: {user.password_hash[:50]}...")
    
    # Try to find john.doe
    john = User.query.filter_by(email='john.doe@example.com').first()
    if john:
        print(f"\n✓ Found john.doe@example.com")
        print(f"  Role: {john.role}")
        print(f"  Hash starts with: {john.password_hash[:20]}")
        
        # Test password
        is_valid = check_password_hash(john.password_hash, 'patient123')
        print(f"  Password 'patient123' valid: {is_valid}")
    else:
        print("\n✗ john.doe@example.com NOT FOUND")
