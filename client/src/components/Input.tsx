import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    leftIcon?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({
    label,
    error,
    leftIcon,
    className = '',
    id,
    ...props
}) => {
    const inputId = id || props.name || Math.random().toString(36).substr(2, 9);

    const containerStyle = {
        display: 'flex',
        flexDirection: 'column' as const,
        gap: '0.375rem',
        width: '100%',
    };

    const wrapperStyle = {
        position: 'relative' as const,
        display: 'flex',
        alignItems: 'center',
    };

    const inputStyle = {
        width: '100%',
        padding: '0.625rem 0.875rem',
        paddingLeft: leftIcon ? '2.5rem' : '0.875rem',
        borderRadius: 'var(--radius-md)',
        border: `1px solid ${error ? 'var(--color-accent)' : 'var(--color-border)'}`,
        backgroundColor: 'var(--color-surface)',
        color: 'var(--color-text-main)',
        fontSize: '0.95rem',
        transition: 'var(--transition-base)',
        outline: 'none',
    };

    const iconStyle = {
        position: 'absolute' as const,
        left: '0.75rem',
        color: 'var(--color-text-muted)',
        pointerEvents: 'none' as const,
        display: 'flex',
        alignItems: 'center',
    };

    const labelStyle = {
        fontSize: '0.875rem',
        fontWeight: 500,
        color: 'var(--color-text-main)',
    };

    const errorStyle = {
        fontSize: '0.75rem',
        color: 'var(--color-accent)',
        marginTop: '0.25rem',
    };

    return (
        <div style={containerStyle} className={className}>
            {label && (
                <label htmlFor={inputId} style={labelStyle}>
                    {label}
                </label>
            )}
            <div style={wrapperStyle}>
                {leftIcon && <div style={iconStyle}>{leftIcon}</div>}
                <input
                    id={inputId}
                    style={inputStyle}
                    onFocus={(e) => {
                        e.currentTarget.style.borderColor = 'var(--color-primary)';
                        e.currentTarget.style.boxShadow = '0 0 0 2px var(--color-secondary)';
                    }}
                    onBlur={(e) => {
                        e.currentTarget.style.borderColor = error ? 'var(--color-accent)' : 'var(--color-border)';
                        e.currentTarget.style.boxShadow = 'none';
                    }}
                    {...props}
                />
            </div>
            {error && <span style={errorStyle}>{error}</span>}
        </div>
    );
};
