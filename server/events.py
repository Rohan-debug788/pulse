from flask import request
from flask_socketio import emit, join_room, leave_room
from .app import socketio

@socketio.on('join')
def on_join(data):
    room = data['room']
    join_room(room)
    print(f'User {request.sid} joined room {room}')
    # Notify others in the room
    emit('user-joined', {'sid': request.sid}, room=room, include_self=False)

@socketio.on('offer')
def on_offer(data):
    room = data['room']
    print(f'Offer from {request.sid} to room {room}')
    emit('offer', {'sdp': data['sdp'], 'sid': request.sid}, room=room, include_self=False)

@socketio.on('answer')
def on_answer(data):
    room = data['room']
    print(f'Answer from {request.sid} to room {room}')
    emit('answer', {'sdp': data['sdp'], 'sid': request.sid}, room=room, include_self=False)

@socketio.on('candidate')
def on_candidate(data):
    room = data['room']
    print(f'Candidate from {request.sid} to room {room}')
    emit('candidate', {'candidate': data['candidate'], 'sid': request.sid}, room=room, include_self=False)

@socketio.on('chat-message')
def on_chat_message(data):
    room = data['room']
    print(f'Chat message from {request.sid} in room {room}: {data["message"]}')
    emit('chat-message', {'message': data['message'], 'sender': request.sid}, room=room, include_self=False)

@socketio.on('disconnect')
def on_disconnect():
    print(f'User {request.sid} disconnected')
    # Broadcast to all rooms this user might be in (simplified for demo)
    # In a real app, we'd track rooms. For now, we rely on client handling or broadcast to all.
    # Since we don't track rooms easily here without extra state, we'll just let the client handle peer disconnection via WebRTC state
    # But we can try to emit to the demo room if we assume single room
    emit('user-left', {'sid': request.sid}, room='demo-room')
