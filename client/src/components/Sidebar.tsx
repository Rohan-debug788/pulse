import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Calendar, Video, FileText, Settings, LogOut, Activity } from 'lucide-react';

export const Sidebar: React.FC = () => {
    const location = useLocation();
    const isActive = (path: string) => location.pathname === path;

    const navItems = [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
        { icon: Calendar, label: 'Schedule', path: '/schedule' },
        { icon: Video, label: 'Consultations', path: '/consultations' },
        { icon: FileText, label: 'Records', path: '/records' },
        { icon: Settings, label: 'Settings', path: '/settings' },
    ];

    const sidebarStyle = {
        width: '280px',
        height: '100vh',
        backgroundColor: 'var(--color-surface)',
        borderRight: '1px solid var(--color-border)',
        display: 'flex',
        flexDirection: 'column' as const,
        padding: '2rem 1.5rem',
        position: 'fixed' as const,
        left: 0,
        top: 0,
        zIndex: 50,
        boxShadow: 'var(--shadow-lg)',
    };

    const logoStyle = {
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
        marginBottom: '3rem',
        padding: '0 0.5rem',
    };

    const linkStyle = (active: boolean) => ({
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
        padding: '0.875rem 1rem',
        borderRadius: 'var(--radius-md)',
        color: active ? 'var(--color-primary)' : 'var(--color-text-muted)',
        backgroundColor: active ? 'var(--color-primary-soft)' : 'transparent',
        textDecoration: 'none',
        fontWeight: active ? 600 : 500,
        transition: 'var(--transition-base)',
        cursor: 'pointer',
        position: 'relative' as const,
    });

    const navStyle = {
        display: 'flex',
        flexDirection: 'column' as const,
        gap: '0.5rem',
        marginTop: '1rem'
    };

    return (
        <aside style={sidebarStyle}>
            <div style={logoStyle}>
                <div style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '10px',
                    background: 'var(--gradient-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: 'var(--shadow-colored)'
                }}>
                    <Activity size={24} color="white" />
                </div>
                <span style={{
                    fontSize: '1.5rem',
                    fontWeight: 700,
                    fontFamily: 'var(--font-heading)',
                    color: 'var(--color-text-main)'
                }}>
                    Pulse
                </span>
            </div>

            <nav style={navStyle}>
                {navItems.map((item) => (
                    <Link
                        key={item.path}
                        to={item.path}
                        style={linkStyle(isActive(item.path))}
                    >
                        <item.icon size={20} />
                        {item.label}
                    </Link>
                ))}
            </nav>

            <div style={{ marginTop: 'auto', borderTop: '1px solid var(--color-border)', paddingTop: '1rem' }}>
                <button style={{ ...linkStyle(false), width: '100%', border: 'none', background: 'none' }}>
                    <LogOut size={20} />
                    Logout
                </button>
            </div>
        </aside>
    );
};
