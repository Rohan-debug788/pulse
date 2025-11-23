import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { Activity, Mail, Lock, ArrowRight, CheckCircle, User as UserIcon } from 'lucide-react';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { authAPI } from '../services/api';

export const Login: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const isRegister = location.pathname === '/register';

    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            if (isRegister) {
                await authAPI.register(email, password, name, 'patient');
                // On success, log them in automatically or redirect to login
                // For now, let's log them in automatically
                await authAPI.login(email, password);
            } else {
                await authAPI.login(email, password);
            }
            navigate('/dashboard');
        } catch (err: any) {
            setError(err.message || `Failed to ${isRegister ? 'register' : 'login'}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            display: 'flex',
            minHeight: '100vh',
            backgroundColor: 'white'
        }}>
            {/* Left Side - Form */}
            <div style={{
                flex: '1',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                padding: '4rem',
                maxWidth: '600px',
                position: 'relative',
                zIndex: 10
            }}>
                <div style={{ marginBottom: '3rem' }} className="animate-slide-up">
                    <div style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        marginBottom: '2rem'
                    }}>
                        <div style={{
                            width: '48px',
                            height: '48px',
                            borderRadius: '12px',
                            background: 'var(--gradient-primary)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: 'var(--shadow-colored)'
                        }}>
                            <Activity color="white" size={28} />
                        </div>
                        <span style={{
                            fontSize: '1.75rem',
                            fontWeight: 700,
                            background: 'var(--gradient-primary)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent'
                        }}>
                            Pulse
                        </span>
                    </div>
                    <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', color: 'var(--color-text-main)' }}>
                        {isRegister ? 'Create Account' : 'Welcome back'}
                    </h1>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: '1.125rem' }}>
                        {isRegister
                            ? 'Join Pulse to manage your health journey.'
                            : 'Please enter your details to access your patient portal.'}
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="animate-slide-up" style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1.5rem',
                    animationDelay: '0.1s'
                } as any}>
                    {error && (
                        <div style={{
                            padding: '1rem',
                            borderRadius: 'var(--radius-md)',
                            backgroundColor: '#fee2e2',
                            color: '#dc2626',
                            fontSize: '0.875rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem'
                        }}>
                            <span style={{ fontWeight: 600 }}>Error:</span> {error}
                        </div>
                    )}

                    {isRegister && (
                        <Input
                            label="Full Name"
                            type="text"
                            placeholder="John Doe"
                            leftIcon={<UserIcon size={20} />}
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    )}

                    <Input
                        label="Email Address"
                        type="email"
                        placeholder="john.doe@example.com"
                        leftIcon={<Mail size={20} />}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <div>
                        <Input
                            label="Password"
                            type="password"
                            placeholder="••••••••"
                            leftIcon={<Lock size={20} />}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                        {!isRegister && (
                            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                                <a href="#" style={{ fontSize: '0.875rem', color: 'var(--color-primary)', textDecoration: 'none', fontWeight: 500 }}>
                                    Forgot password?
                                </a>
                            </div>
                        )}
                    </div>

                    <Button
                        type="submit"
                        size="lg"
                        isLoading={loading}
                        rightIcon={<ArrowRight size={20} />}
                        style={{ marginTop: '1rem' }}
                    >
                        {isRegister ? 'Create Account' : 'Sign in to Account'}
                    </Button>
                </form>

                <div className="animate-slide-up" style={{
                    marginTop: '3rem',
                    textAlign: 'center',
                    color: 'var(--color-text-muted)',
                    animationDelay: '0.2s'
                } as any}>
                    {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
                    <Link
                        to={isRegister ? '/login' : '/register'}
                        style={{ color: 'var(--color-primary)', fontWeight: 600, textDecoration: 'none' }}
                    >
                        {isRegister ? 'Sign in' : 'Sign up for free'}
                    </Link>
                </div>
            </div>

            {/* Right Side - Image/Brand */}
            <div style={{
                flex: '1.5',
                background: 'var(--color-background)',
                position: 'relative',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            }}>
                <div style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'radial-gradient(circle at top right, rgba(20, 184, 166, 0.1), transparent 60%), radial-gradient(circle at bottom left, rgba(15, 118, 110, 0.1), transparent 60%)',
                    zIndex: 1
                }} />

                {/* Abstract Shapes */}
                <div style={{
                    position: 'absolute',
                    top: '10%',
                    right: '10%',
                    width: '400px',
                    height: '400px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, rgba(20, 184, 166, 0.2), rgba(15, 118, 110, 0.05))',
                    filter: 'blur(60px)',
                    zIndex: 0
                }} />

                <div style={{
                    position: 'relative',
                    zIndex: 2,
                    padding: '4rem',
                    maxWidth: '600px'
                }}>
                    <div className="glass-panel" style={{
                        padding: '3rem',
                        borderRadius: '2rem',
                        border: '1px solid rgba(255,255,255,0.8)'
                    }}>
                        <h2 style={{ fontSize: '2.5rem', marginBottom: '1.5rem', background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                            Modern Healthcare for the Digital Age
                        </h2>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            {[
                                'Instant video consultations with top specialists',
                                'Secure digital medical records access',
                                'Smart appointment scheduling & reminders',
                                '24/7 AI-powered health monitoring'
                            ].map((item, i) => (
                                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                    <div style={{
                                        minWidth: '24px',
                                        height: '24px',
                                        borderRadius: '50%',
                                        background: 'var(--color-secondary)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                    }}>
                                        <CheckCircle size={14} color="var(--color-primary)" />
                                    </div>
                                    <span style={{ fontSize: '1.125rem', color: 'var(--color-text-main)', fontWeight: 500 }}>{item}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
