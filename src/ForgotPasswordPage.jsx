import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from './apiConfig';
import { useLanguage } from './LanguageContext';
import { getAuthText } from './authTranslations';
import './authPage.css';

export default function ForgotPasswordPage({ notify }) {
  const navigate = useNavigate();
  const { currentLanguage } = useLanguage();
  const at = (key) => getAuthText(currentLanguage, key);

  const [channel, setChannel] = useState('MOBILE');
  const [identifier, setIdentifier] = useState('');
  const [step, setStep] = useState('REQUEST'); // REQUEST | RESET | DONE
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleRequestCode = async (e) => {
    e.preventDefault();
    if (!identifier.trim()) return notify('Please enter your verified mobile or email', 'error');
    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: identifier.trim(), channel }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        return notify(json?.message || 'Unable to initiate recovery', 'error');
      }
      notify(json.message || 'Recovery code sent if eligible.', 'success');
      setStep('RESET');
    } catch {
      notify('Network error initiating password recovery', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!otp.trim()) return notify('Please enter the recovery OTP', 'error');
    if (newPassword.length < 15) return notify('Password must be at least 15 characters', 'error');
    if (newPassword !== confirmPassword) return notify('Passwords do not match', 'error');

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: identifier.trim(),
          otp: otp.trim(),
          newPassword,
          confirmPassword,
          channel,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        return notify(json?.message || 'Password reset failed', 'error');
      }
      notify(json.message || 'Password reset successfully!', 'success');
      setStep('DONE');
    } catch {
      notify('Network error resetting password', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="sa-auth-container" style={{ justifyContent: 'center', padding: '32px 16px' }}>
      <div className="sa-auth-form-card" style={{ maxWidth: 480, width: '100%', margin: '0 auto' }}>
        <div className="sa-auth-header">
          <h2 className="sa-auth-title">{at('recoveryTitle')}</h2>
          <p className="sa-auth-subtitle">{at('recoverySubtitle')}</p>
        </div>

        {step === 'REQUEST' && (
          <form className="sa-auth-form" onSubmit={handleRequestCode}>
            <div className="sa-auth-tabs" style={{ marginBottom: 14 }}>
              <button
                type="button"
                className={`sa-auth-tab-btn ${channel === 'MOBILE' ? 'active' : ''}`}
                onClick={() => setChannel('MOBILE')}
              >
                {at('mobileTab')}
              </button>
              <button
                type="button"
                className={`sa-auth-tab-btn ${channel === 'EMAIL' ? 'active' : ''}`}
                onClick={() => setChannel('EMAIL')}
              >
                {at('emailTab')}
              </button>
            </div>
            <div className="sa-auth-field">
              <label>{channel === 'EMAIL' ? at('emailTab') : at('mobileTab')}</label>
              <input
                type={channel === 'EMAIL' ? 'email' : 'tel'}
                className="sa-auth-input"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={channel === 'EMAIL' ? 'devotee@example.com' : '+91 9876543210'}
              />
            </div>
            <button type="submit" className="sa-auth-submit-btn" disabled={submitting}>
              {submitting ? 'Sending...' : at('sendRecoveryCode')}
            </button>
          </form>
        )}

        {step === 'RESET' && (
          <form className="sa-auth-form" onSubmit={handleResetPassword}>
            <div className="sa-auth-field">
              <label>{at('enterOtp')}</label>
              <input
                type="text"
                className="sa-auth-input"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="6-digit OTP"
              />
            </div>
            <div className="sa-auth-field">
              <label>{at('newPassword')}</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  type={showPw ? 'text' : 'password'}
                  className="sa-auth-input"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 15 characters"
                  style={{ flex: 1 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  style={{ padding: '0 12px', borderRadius: 8, border: '1px solid #d4ae60', background: '#fbf5e6', color: '#173D32', fontWeight: 700 }}
                >
                  {showPw ? 'Hide' : 'Show'}
                </button>
              </div>
              <small style={{ color: '#6b5441' }}>{at('passwordPolicyHint')}</small>
            </div>
            <div className="sa-auth-field">
              <label>{at('confirmPassword')}</label>
              <input
                type={showPw ? 'text' : 'password'}
                className="sa-auth-input"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
              />
            </div>
            <button type="submit" className="sa-auth-submit-btn" disabled={submitting}>
              {submitting ? 'Resetting...' : at('resetPasswordBtn')}
            </button>
          </form>
        )}

        {step === 'DONE' && (
          <div style={{ textAlign: 'center', padding: '16px 0' }}>
            <p style={{ color: '#173D32', fontWeight: 700, marginBottom: 16 }}>
              Your password has been reset and existing sessions were signed out for your security.
            </p>
            <button type="button" className="sa-auth-submit-btn" onClick={() => navigate('/auth-login')}>
              {at('backToLogin')}
            </button>
          </div>
        )}

        {step !== 'DONE' && (
          <button
            type="button"
            onClick={() => navigate('/auth-login')}
            style={{ marginTop: 12, background: 'transparent', border: 'none', color: '#173D32', fontWeight: 700, cursor: 'pointer', width: '100%' }}
          >
            {at('backToLogin')}
          </button>
        )}
      </div>
    </div>
  );
}
