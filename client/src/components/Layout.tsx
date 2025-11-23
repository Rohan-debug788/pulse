import React, { useEffect } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { useNavigate } from 'react-router-dom';

interface LayoutProps {
    children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
    const navigate = useNavigate();

    // Auth check is now handled by the protected route wrapper or api.init()
    // We don't check localStorage here anymore because tokens are in memory
    const mainStyle = {
        marginLeft: '280px', // Sidebar width
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column' as const,
    };

    const contentStyle = {
        flex: 1,
        padding: '0 2rem 2rem 2rem',
        maxWidth: '1600px',
        width: '100%',
        margin: '0 auto',
    };

    return (
        <div style={{ display: 'flex', minHeight: '100vh' }}>
            <Sidebar />
            <main style={mainStyle}>
                <Header />
                <div style={contentStyle}>
                    {children}
                </div>
            </main>
        </div>
    );
};
