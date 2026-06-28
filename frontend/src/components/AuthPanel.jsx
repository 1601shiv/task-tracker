import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { CheckSquare, LogIn, UserPlus, Mail, Lock, User, AlertCircle } from 'lucide-react';

export const AuthPanel = ({ onAddToast }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const { login, register } = useAuth();

  const validate = () => {
    const newErrors = {};

    // Email validate
    if (!email) {
      newErrors.email = 'Email is required';
    } else if (!/^\S+@\S+\.\S+$/.test(email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    // Password validate
    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    // Register-only fields
    if (!isLogin) {
      if (!name.trim()) {
        newErrors.name = 'Name is required';
      }

      if (password !== confirmPassword) {
        newErrors.confirmPassword = 'Passwords do not match';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      if (isLogin) {
        await login(email.trim(), password);
        onAddToast('Logged in successfully!', 'success');
      } else {
        await register(name.trim(), email.trim(), password);
        onAddToast('Account created successfully!', 'success');
      }
    } catch (err) {
      onAddToast(err.message || 'Authentication failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleAuthMode = () => {
    setIsLogin(!isLogin);
    setName('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setErrors({});
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '80vh', padding: '1rem' }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '420px', overflow: 'hidden' }}>
        <div style={{ padding: '2.5rem 2rem 1.5rem', textAlign: 'center', borderBottom: '1px solid var(--border-color)' }}>
          <div className="brand-logo-container" style={{ margin: '0 auto 1rem', width: '56px', height: '56px' }}>
            <CheckSquare size={32} strokeWidth={2.5} />
          </div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, background: 'linear-gradient(135deg, #ffffff 40%, #a78bfa 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '0.25rem' }}>
            {isLogin ? 'Welcome Back' : 'Create Account'}
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            {isLogin ? 'Sign in to access your task dashboard' : 'Sign up to start organizing your projects'}
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          
          {/* Name Field (Sign Up Only) */}
          {!isLogin && (
            <div className="form-group">
              <label htmlFor="auth-name">Name</label>
              <div className="search-input-wrapper">
                <User className="search-icon" size={18} />
                <input
                  id="auth-name"
                  type="text"
                  className="form-input search-input"
                  placeholder="Your full name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors({ ...errors, name: '' });
                  }}
                  disabled={submitting}
                />
              </div>
              {errors.name && (
                <span className="validation-error">
                  <AlertCircle size={12} style={{ display: 'inline', marginRight: '4px' }} />
                  {errors.name}
                </span>
              )}
            </div>
          )}

          {/* Email Field */}
          <div className="form-group">
            <label htmlFor="auth-email">Email</label>
            <div className="search-input-wrapper">
              <Mail className="search-icon" size={18} />
              <input
                id="auth-email"
                type="email"
                className="form-input search-input"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors({ ...errors, email: '' });
                }}
                disabled={submitting}
              />
            </div>
            {errors.email && (
              <span className="validation-error">
                <AlertCircle size={12} style={{ display: 'inline', marginRight: '4px' }} />
                {errors.email}
              </span>
            )}
          </div>

          {/* Password Field */}
          <div className="form-group">
            <label htmlFor="auth-password">Password</label>
            <div className="search-input-wrapper">
              <Lock className="search-icon" size={18} />
              <input
                id="auth-password"
                type="password"
                className="form-input search-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) setErrors({ ...errors, password: '' });
                }}
                disabled={submitting}
              />
            </div>
            {errors.password && (
              <span className="validation-error">
                <AlertCircle size={12} style={{ display: 'inline', marginRight: '4px' }} />
                {errors.password}
              </span>
            )}
          </div>

          {/* Confirm Password Field (Sign Up Only) */}
          {!isLogin && (
            <div className="form-group">
              <label htmlFor="auth-confirm-password">Confirm Password</label>
              <div className="search-input-wrapper">
                <Lock className="search-icon" size={18} />
                <input
                  id="auth-confirm-password"
                  type="password"
                  className="form-input search-input"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: '' });
                  }}
                  disabled={submitting}
                />
              </div>
              {errors.confirmPassword && (
                <span className="validation-error">
                  <AlertCircle size={12} style={{ display: 'inline', marginRight: '4px' }} />
                  {errors.confirmPassword}
                </span>
              )}
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-block" style={{ marginTop: '0.5rem' }} disabled={submitting}>
            {submitting ? (
              <div className="spinner" style={{ width: '20px', height: '20px', borderThickness: '2px' }}></div>
            ) : isLogin ? (
              <>
                <LogIn size={18} /> Sign In
              </>
            ) : (
              <>
                <UserPlus size={18} /> Sign Up
              </>
            )}
          </button>

          <p style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button
              type="button"
              onClick={toggleAuthMode}
              style={{ background: 'transparent', border: 'none', color: 'var(--accent-light)', cursor: 'pointer', fontWeight: 600 }}
              disabled={submitting}
            >
              {isLogin ? 'Create one' : 'Sign in'}
            </button>
          </p>
        </form>
      </div>
    </div>
  );
};
