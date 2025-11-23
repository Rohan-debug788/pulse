import React from 'react';

interface CardProps {
    children: React.ReactNode;
    className?: string;
    variant?: 'default' | 'glass' | 'flat';
    padding?: 'none' | 'sm' | 'md' | 'lg';
    style?: React.CSSProperties;
}

export const Card: React.FC<CardProps> = ({
    children,
    className = '',
    variant = 'default',
    padding = 'md',
    style: customStyle,
}) => {
    const baseStyles = {
        borderRadius: 'var(--radius-lg)',
        overflow: 'hidden',
        transition: 'var(--transition-smooth)',
        position: 'relative' as const,
    };

    const variants = {
        default: {
            backgroundColor: 'var(--color-surface)',
            boxShadow: 'var(--shadow-md)',
            border: '1px solid var(--color-border)',
        },
        glass: {
            backgroundColor: 'var(--color-surface-glass)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            border: '1px solid rgba(255, 255, 255, 0.6)',
            boxShadow: 'var(--shadow-lg)',
        },
        flat: {
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
        },
    };

    const paddings = {
        none: { padding: 0 },
        sm: { padding: '1rem' },
        md: { padding: '1.5rem' },
        lg: { padding: '2rem' },
    };

    const style = {
        ...baseStyles,
        ...variants[variant],
        ...paddings[padding],
        ...customStyle,
    };

    return (
        <div style={style as React.CSSProperties} className={className}>
            {children}
        </div>
    );
};
