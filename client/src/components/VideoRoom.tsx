import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Video, VideoOff, PhoneOff, MessageSquare, Users } from 'lucide-react';
import { io, Socket } from 'socket.io-client';
import { useNavigate } from 'react-router-dom';

const SOCKET_URL = 'http://localhost:5000';

export const VideoRoom: React.FC = () => {
    const navigate = useNavigate();

    // Chat & UI State
    const [messages, setMessages] = useState<{ sender: string, text: string }[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [showChat, setShowChat] = useState(false);
    const [showParticipants, setShowParticipants] = useState(false);
    const [participants, setParticipants] = useState<string[]>([]);

    // Video/Audio State
    const [isMuted, setIsMuted] = useState(false);
    const [isVideoOff, setIsVideoOff] = useState(false);
    const [status, setStatus] = useState('Connecting to server...');

    // Refs
    const localVideoRef = useRef<HTMLVideoElement>(null);
    const remoteVideoRef = useRef<HTMLVideoElement>(null);
    const peerConnection = useRef<RTCPeerConnection | null>(null);
    const socket = useRef<Socket | null>(null);
    const localStream = useRef<MediaStream | null>(null);

    const ROOM_ID = 'demo-room'; // Hardcoded for demo

    useEffect(() => {
        socket.current = io(SOCKET_URL);

        socket.current.on('connect', () => {
            setStatus('Connected. Joining room...');
            socket.current?.emit('join', { room: ROOM_ID });
        });

        socket.current.on('user-joined', async ({ sid }: { sid: string }) => {
            setStatus('Peer joined. Establishing connection...');
            setParticipants(prev => [...prev, 'Peer']);
            createOffer();
        });

        socket.current.on('user-left', ({ sid }: { sid: string }) => {
            setStatus('Peer left');
            setParticipants(prev => prev.filter(p => p !== 'Peer'));
            if (remoteVideoRef.current) {
                remoteVideoRef.current.srcObject = null;
            }
        });

        socket.current.on('chat-message', ({ message, sender }: { message: string, sender: string }) => {
            setMessages(prev => [...prev, { sender: 'Peer', text: message }]);
        });

        socket.current.on('offer', async ({ sdp }: { sdp: RTCSessionDescriptionInit }) => {
            setStatus('Incoming call...');
            await handleOffer(sdp);
        });

        socket.current.on('answer', async ({ sdp }: { sdp: RTCSessionDescriptionInit }) => {
            setStatus('Connected');
            await handleAnswer(sdp);
        });

        socket.current.on('candidate', async ({ candidate }: { candidate: RTCIceCandidateInit }) => {
            await handleCandidate(candidate);
        });

        startLocalStream();

        return () => {
            localStream.current?.getTracks().forEach(track => track.stop());
            peerConnection.current?.close();
            socket.current?.disconnect();
        };
    }, []);

    const startLocalStream = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
            localStream.current = stream;
            if (localVideoRef.current) {
                localVideoRef.current.srcObject = stream;
            }
            createPeerConnection();
        } catch (err: any) {
            console.error('Error accessing media devices:', err);
            if (err.name === 'NotAllowedError') {
                setStatus('Permission denied. Please allow camera/mic access.');
            } else {
                setStatus('Error accessing media devices: ' + err.message);
            }
        }
    };

    const createPeerConnection = () => {
        const pc = new RTCPeerConnection({
            iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
        });

        pc.onicecandidate = (event) => {
            if (event.candidate) {
                socket.current?.emit('candidate', { candidate: event.candidate, room: ROOM_ID });
            }
        };

        pc.ontrack = (event) => {
            if (remoteVideoRef.current) {
                remoteVideoRef.current.srcObject = event.streams[0];
            }
        };

        if (localStream.current) {
            localStream.current.getTracks().forEach(track => pc.addTrack(track, localStream.current!));
        }

        peerConnection.current = pc;
    };

    const createOffer = async () => {
        if (!peerConnection.current) return;
        const offer = await peerConnection.current.createOffer();
        await peerConnection.current.setLocalDescription(offer);
        socket.current?.emit('offer', { sdp: offer, room: ROOM_ID });
    };

    const handleOffer = async (sdp: RTCSessionDescriptionInit) => {
        if (!peerConnection.current) createPeerConnection();
        await peerConnection.current?.setRemoteDescription(new RTCSessionDescription(sdp));
        const answer = await peerConnection.current?.createAnswer();
        await peerConnection.current?.setLocalDescription(answer!);
        socket.current?.emit('answer', { sdp: answer, room: ROOM_ID });
    };

    const handleAnswer = async (sdp: RTCSessionDescriptionInit) => {
        await peerConnection.current?.setRemoteDescription(new RTCSessionDescription(sdp));
    };

    const handleCandidate = async (candidate: RTCIceCandidateInit) => {
        await peerConnection.current?.addIceCandidate(new RTCIceCandidate(candidate));
    };

    const toggleMute = () => {
        if (localStream.current) {
            localStream.current.getAudioTracks().forEach(track => track.enabled = !track.enabled);
            setIsMuted(!isMuted);
        }
    };

    const toggleVideo = () => {
        if (localStream.current) {
            localStream.current.getVideoTracks().forEach(track => track.enabled = !track.enabled);
            setIsVideoOff(!isVideoOff);
        }
    };

    const sendMessage = () => {
        if (!newMessage.trim()) return;
        socket.current?.emit('chat-message', { room: ROOM_ID, message: newMessage });
        setMessages(prev => [...prev, { sender: 'You', text: newMessage }]);
        setNewMessage('');
    };

    const containerStyle = {
        height: 'calc(100vh - 140px)',
        backgroundColor: '#000',
        borderRadius: 'var(--radius-lg)',
        overflow: 'hidden',
        position: 'relative' as const,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
    };

    const controlsStyle = {
        position: 'absolute' as const,
        bottom: '2rem',
        left: '50%',
        transform: 'translateX(-50%)',
        display: 'flex',
        gap: '1rem',
        padding: '1rem 2rem',
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        backdropFilter: 'blur(12px)',
        borderRadius: 'var(--radius-xl)',
        zIndex: 20,
    };

    const pipStyle = {
        position: 'absolute' as const,
        bottom: '2rem',
        right: '2rem',
        width: '240px',
        height: '135px',
        backgroundColor: '#333',
        borderRadius: 'var(--radius-md)',
        overflow: 'hidden',
        boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
        zIndex: 10,
        border: '2px solid rgba(255,255,255,0.1)',
    };

    const controlButtonStyle = (isActive: boolean, isDanger: boolean = false) => ({
        width: '50px',
        height: '50px',
        borderRadius: '50%',
        border: 'none',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        backgroundColor: isDanger ? 'var(--color-accent)' : (isActive ? 'white' : 'rgba(255,255,255,0.2)'),
        color: isDanger ? 'white' : (isActive ? 'var(--color-text-main)' : 'white'),
        transition: 'all 0.2s ease',
    });

    const overlayStyle = {
        position: 'absolute' as const,
        top: '2rem',
        right: '2rem',
        bottom: '6rem',
        width: '300px',
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        backdropFilter: 'blur(10px)',
        borderRadius: 'var(--radius-lg)',
        padding: '1rem',
        display: 'flex',
        flexDirection: 'column' as const,
        zIndex: 30,
        border: '1px solid rgba(255,255,255,0.1)',
        color: 'white',
    };

    return (
        <div style={containerStyle}>
            {/* Remote Video (Main) */}
            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', position: 'relative' }}>
                <video ref={remoteVideoRef} autoPlay playsInline style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <div style={{ position: 'absolute', top: '2rem', left: '2rem', backgroundColor: 'rgba(0,0,0,0.5)', padding: '0.5rem 1rem', borderRadius: '2rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <span>{status}</span>
                    {status.includes('Permission') && (
                        <button
                            onClick={startLocalStream}
                            style={{
                                background: 'var(--color-primary)',
                                border: 'none',
                                borderRadius: '1rem',
                                padding: '0.25rem 0.75rem',
                                color: 'white',
                                cursor: 'pointer',
                                fontSize: '0.875rem'
                            }}
                        >
                            Retry
                        </button>
                    )}
                </div>
            </div>

            {/* Local Video (PiP) */}
            <div style={pipStyle}>
                <video
                    ref={localVideoRef}
                    autoPlay
                    playsInline
                    muted
                    style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)' }}
                />
            </div>

            {/* Chat Overlay */}
            {showChat && (
                <div style={overlayStyle}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                        <h3>Chat</h3>
                        <button onClick={() => setShowChat(false)} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}>×</button>
                    </div>
                    <div style={{ flex: 1, overflowY: 'auto', marginBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {messages.map((msg, idx) => (
                            <div key={idx} style={{ alignSelf: msg.sender === 'You' ? 'flex-end' : 'flex-start', maxWidth: '80%' }}>
                                <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', marginBottom: '0.25rem' }}>{msg.sender}</div>
                                <div style={{
                                    backgroundColor: msg.sender === 'You' ? 'var(--color-primary)' : 'rgba(255,255,255,0.1)',
                                    padding: '0.5rem 0.75rem',
                                    borderRadius: '0.5rem',
                                    fontSize: '0.875rem'
                                }}>
                                    {msg.text}
                                </div>
                            </div>
                        ))}
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <input
                            type="text"
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                            placeholder="Type a message..."
                            style={{
                                flex: 1,
                                background: 'rgba(255,255,255,0.1)',
                                border: 'none',
                                borderRadius: '0.25rem',
                                padding: '0.5rem',
                                color: 'white'
                            }}
                        />
                        <button onClick={sendMessage} style={{ background: 'var(--color-primary)', border: 'none', borderRadius: '0.25rem', padding: '0.5rem', color: 'white', cursor: 'pointer' }}>Send</button>
                    </div>
                </div>
            )}

            {/* Participants Overlay */}
            {showParticipants && (
                <div style={overlayStyle}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                        <h3>Participants ({participants.length + 1})</h3>
                        <button onClick={() => setShowParticipants(false)} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}>×</button>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Y</div>
                            <span>You (Host)</span>
                        </div>
                        {participants.map((p, idx) => (
                            <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: 'var(--color-secondary)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>P</div>
                                <span>{p}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Controls */}
            <div style={controlsStyle}>
                <button
                    style={controlButtonStyle(isMuted)}
                    onClick={toggleMute}
                    title={isMuted ? "Unmute" : "Mute"}
                >
                    {isMuted ? <MicOff size={20} /> : <Mic size={20} />}
                </button>

                <button
                    style={controlButtonStyle(isVideoOff)}
                    onClick={toggleVideo}
                    title={isVideoOff ? "Turn Video On" : "Turn Video Off"}
                >
                    {isVideoOff ? <VideoOff size={20} /> : <Video size={20} />}
                </button>

                <button style={controlButtonStyle(true, true)} title="End Call" onClick={() => navigate('/dashboard')}>
                    <PhoneOff size={20} />
                </button>

                <button
                    style={controlButtonStyle(showChat)}
                    onClick={() => { setShowChat(!showChat); setShowParticipants(false); }}
                    title="Chat"
                >
                    <MessageSquare size={20} />
                </button>

                <button
                    style={controlButtonStyle(showParticipants)}
                    onClick={() => { setShowParticipants(!showParticipants); setShowChat(false); }}
                    title="Participants"
                >
                    <Users size={20} />
                </button>
            </div>
        </div>
    );
};
