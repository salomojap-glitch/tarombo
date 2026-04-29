import React, { type InputHTMLAttributes, useState } from 'react';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';
import './Input.css';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className = '', label, error, helperText, type, leftIcon, id, ...props }, ref) => {
    const [showPassword, setShowPassword] = useState(false);
    
    const inputId = id || `input-${Math.random().toString(36).substring(2, 9)}`;
    const isPassword = type === 'password';
    const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;
    
    const hasError = !!error;

    return (
      <div className={`input-group ${className}`}>
        {label && (
          <label htmlFor={inputId} className="input-label">
            {label}
          </label>
        )}
        
        <div className="input-wrapper">
          {leftIcon && <div className="input-icon-left">{leftIcon}</div>}
          
          <input
            ref={ref}
            id={inputId}
            type={inputType}
            className={`input-field ${leftIcon ? 'has-left-icon' : ''} ${isPassword ? 'has-right-icon' : ''} ${hasError ? 'input-error' : ''}`}
            {...props}
          />
          
          {isPassword && (
            <button
              type="button"
              className="input-icon-right toggle-password"
              onClick={() => setShowPassword(!showPassword)}
              tabIndex={-1}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          )}

          {hasError && !isPassword && (
            <div className="input-icon-right text-error">
              <AlertCircle size={18} />
            </div>
          )}
        </div>
        
        {(error || helperText) && (
          <p className={`input-feedback ${hasError ? 'is-error' : ''}`}>
            {error || helperText}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
