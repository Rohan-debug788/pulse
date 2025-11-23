import React, { useState } from 'react';
import { Bell, Search, User, LogOut, Settings as SettingsIcon } from 'lucide-react';
import { Input } from './Input';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';

export const Header: React.FC = () => {
    const navigate = useNavigate();
    const [showDropdown, setShowDropdown] = useState(false);

    const handleLogout = () => {
        authAPI.logout();
        navigate('/login');
    };

    const headerStyle = {
        height: '80px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 2rem',
        backgroundColor: 'var(--color-surface-glass)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        position: 'sticky' as const,
        top: 0,
        zIndex: 40,
        marginBottom: '2rem',
        borderBottom: '1px solid rgba(255,255,255,0.5)',
        boxShadow: 'var(--shadow-sm)',
    };

    const actionStyle = {
        display: 'flex',
        alignItems: 'center',
        gap: '1.5rem',
    };

    const iconButtonStyle = {
        background: 'none',
        border: 'none',
        color: 'var(--color-text-muted)',
        cursor: 'pointer',
        position: 'relative' as const,
    };

    const badgeStyle = {
        position: 'absolute' as const,
        top: -2,
        right: -2,
        width: '8px',
        height: '8px',
        borderRadius: '50%',
        backgroundColor: 'var(--color-accent)',
    };

    const dropdownStyle = {
        position: 'absolute' as const,
        top: '60px',
        right: '0',
        backgroundColor: 'var(--color-surface)',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-xl)',
        border: '1px solid var(--color-border)',
        minWidth: '220px',
        zIndex: 50,
        overflow: 'hidden',
        padding: '0.5rem',
    };

    const menuItemStyle = {
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        padding: '0.75rem 1rem',
        cursor: 'pointer',
        border: 'none',
        background: 'none',
        width: '100%',
        textAlign: 'left' as const,
        fontSize: '0.875rem',
        transition: 'background-color 0.2s'
    };

    return (
        <header style={headerStyle}>
            <div style={{ width: '300px' }}>
                <Input
                    placeholder="Search patients, doctors..."
                    leftIcon={<Search size={18} />}
                    style={{ backgroundColor: 'white' }}
                />
            </div>

            <div style={actionStyle}>
                <button style={iconButtonStyle}>
                    <Bell size={20} />
                    <span style={badgeStyle} />
                </button>

                <div style={{ position: 'relative' }}>
                    <div
                        onClick={() => setShowDropdown(!showDropdown)}
                        style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}
                    >
                        <div style={{ textAlign: 'right' }}>
                            <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>John Doe</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Patient</div>
                        </div>
                        <div style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '50%',
                            backgroundColor: 'var(--color-secondary)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'var(--color-primary)'
                        }}>
                            <User size={20} />
                        </div>
                    </div>

                    {showDropdown && (
                        <div style={dropdownStyle}>
                            <button
                                style={menuItemStyle}
                                onClick={() => {
                                    setShowDropdown(false);
                                    navigate('/settings');
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f3f4f6'}
                                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                            >
                                <SettingsIcon size={16} />
                                Settings
                            </button>
                            <button
                                style={{ ...menuItemStyle, color: '#dc2626' }}
                                onClick={handleLogout}
                                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#fee2e2'}
                                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                            >
                                <LogOut size={16} />
                                Logout
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
};
