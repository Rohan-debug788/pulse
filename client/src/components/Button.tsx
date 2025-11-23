import React from 'react';
import '../index.css';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
    size?: 'sm' | 'md' | 'lg';
    isLoading?: boolean;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
    children,
    variant = 'primary',
    size = 'md',
    isLoading,
    leftIcon,
    rightIcon,
    className = '',
    disabled,
    ...props
}) => {
    const baseStyles = {
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.5rem',
        borderRadius: 'var(--radius-md)',
        fontWeight: 600,
        transition: 'var(--transition-base)',
        cursor: disabled || isLoading ? 'not-allowed' : 'pointer',
        opacity: disabled || isLoading ? 0.7 : 1,
        position: 'relative' as const,
        overflow: 'hidden',
    };

    const variants = {
        primary: {
            background: 'var(--gradient-primary)',
            color: 'white',
            boxShadow: 'var(--shadow-colored)',
            border: 'none',
        },
        secondary: {
            backgroundColor: 'var(--color-secondary)',
            color: 'var(--color-primary-dark)',
            border: '1px solid transparent',
        },
        outline: {
            backgroundColor: 'transparent',
            borderColor: 'var(--color-border)',
            color: 'var(--color-text-main)',
        },
        ghost: {
            backgroundColor: 'transparent',
            color: 'var(--color-text-muted)',
            border: '1px solid transparent',
        },
        danger: {
            backgroundColor: 'var(--color-accent)',
            color: 'white',
            boxShadow: '0 4px 12px rgba(244, 63, 94, 0.3)',
            border: 'none',
        },
    };

    const sizes = {
        sm: { padding: '0.375rem 0.75rem', fontSize: '0.875rem' },
        md: { padding: '0.5rem 1rem', fontSize: '1rem' },
        lg: { padding: '0.75rem 1.5rem', fontSize: '1.125rem' },
    };

    const style = {
        ...baseStyles,
        ...variants[variant],
        ...sizes[size],
    };

    return (
        <button
            style={style as React.CSSProperties}
            className={className}
            disabled={disabled || isLoading}
            {...props}
        >
            {isLoading && <span className="spinner">...</span>}
            {!isLoading && leftIcon}
            {children}
            {!isLoading && rightIcon}
        </button>
    );
};
