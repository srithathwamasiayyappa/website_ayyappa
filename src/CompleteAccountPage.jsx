import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from './apiConfig';
import { websiteAuthorizedFetch } from './apiClient';
import { useLanguage } from './LanguageContext';
import { getAuthText } from './authTranslations';
import './authPage.css';

export default function CompleteAccountPage({ profile, setProfile, notify }) {
  const navigate = useNavigate();
  const { currentLanguage } = useLanguage();
  const at = (key) => getAuthText(currentLanguage, key);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null);

  const [fullName, setFullName] = useState(profile?.fullName || profile?.name || '');
  const [desiredRole, setDesiredRole] = useState(profile?.role === 'DHARMA_KARTHA' ? 'DHARMA_KARTHA' : 'CUSTOMER');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(true);

  const [mobileInput, setMobileInput] = useState('');
  const [mobileOtp, setMobileOtp] = useState('');
  const [mobileOtpSent, setMobileOtpSent] = useState(false);
  const [emailInput, setEmailInput] = useState('');
  const [emailOtp, setEmailOtp] = useState('');
  const [emailOtpSent, setEmailOtpSent] = useState(false);

  const loadAccountStatus = async () => {
    setLoading(true);
    try {
      const res = await websiteAuthorizedFetch(`${API_BASE_URL}/auth/account-status`);
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.accountCompletion) {
        setStatus(json.accountCompletion);
        if (json.accountCompletion.fullName && !fullName) {
          setFullName(json.accountCompletion.fullName);
        }
      }
    } catch {
      // Non-fatal
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAccountStatus();
  }, []);

  const handleSendMobileOtp = async () => {
    if (!mobileInput.trim()) return notify('Enter mobile number', 'error');
    const res = await websiteAuthorizedFetch(`${API_BASE_URL}/users/me/mobile/request-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phoneNumber: mobileInput.trim() }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return notify(json?.message || 'Failed to send mobile OTP', 'error');
    setMobileOtpSent(true);
    notify('Verification OTP sent to mobile number', 'success');
  };

  const handleVerifyMobileOtp = async () => {
    const res = await websiteAuthorizedFetch(`${API_BASE_URL}/users/me/mobile/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phoneNumber: mobileInput.trim(), otp: mobileOtp.trim() }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return notify(json?.message || 'Mobile verification failed', 'error');
    notify('Mobile number verified and linked!', 'success');
    setMobileOtpSent(false);
    setMobileOtp('');
    await loadAccountStatus();
  };

  const handleSendEmailOtp = async () => {
    if (!emailInput.trim()) return notify('Enter email address', 'error');
    const res = await websiteAuthorizedFetch(`${API_BASE_URL}/users/me/email/request-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: emailInput.trim() }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return notify(json?.message || 'Failed to send email OTP', 'error');
    setEmailOtpSent(true);
    notify('Verification OTP sent to email address', 'success');
  };

  const handleVerifyEmailOtp = async () => {
    const res = await websiteAuthorizedFetch(`${API_BASE_URL}/users/me/email/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: emailInput.trim(), otp: emailOtp.trim() }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return notify(json?.message || 'Email verification failed', 'error');
    notify('Email verified and linked!', 'success');
    setEmailOtpSent(false);
    setEmailOtp('');
    await loadAccountStatus();
  };

  const handleCompleteSubmit = async (e) => {
    e.preventDefault();
    if (!fullName.trim()) return notify('Please enter your full name', 'error');
    if (!termsAccepted) return notify('Please accept the Terms & Conditions', 'error');
    if (password && password.length < 15) {
      return notify('Password must be at least 15 characters long', 'error');
    }
    if (password && password !== confirmPassword) {
      return notify('Password and confirmation do not match', 'error');
    }

    setSubmitting(true);
    try {
      const payload = {
        fullName: fullName.trim(),
        desiredRole,
        preferredLang: currentLanguage,
        termsAccepted: true,
      };
      if (password) {
        payload.password = password;
        payload.confirmPassword = confirmPassword;
      }
      const res = await websiteAuthorizedFetch(`${API_BASE_URL}/auth/complete-account`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        return notify(json?.message || 'Could not complete account setup', 'error');
      }
      if (setProfile) {
        setProfile((prev) => ({ ...(prev || {}), fullName: fullName.trim(), name: fullName.trim() }));
      }
      notify('Account setup completed!', 'success');
      navigate(desiredRole === 'DHARMA_KARTHA' ? '/dharma-kartha/dashboard' : '/home');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="sa-auth-container" style={{ justifyContent: 'center', padding: '32px 16px' }}>
      <div className="sa-auth-form-card" style={{ maxWidth: 560, width: '100%', margin: '0 auto' }}>
        <div className="sa-auth-header">
          <h2 className="sa-auth-title">{at('completeAccountTitle')}</h2>
          <p className="sa-auth-subtitle">{at('completeAccountSubtitle')}</p>
        </div>

        {loading ? (
          <p style={{ textAlign: 'center', padding: 24 }}>Loading account status...</p>
        ) : (
          <form className="sa-auth-form" onSubmit={handleCompleteSubmit}>
            <div style={{ background: '#fbf5e6', border: '1px solid #d4ae60', borderRadius: 12, padding: 12, marginBottom: 14, fontSize: 13 }}>
              <div><strong>Mobile:</strong> {status?.mobileVerified ? at('verified') : at('unverified')}</div>
              <div><strong>Email:</strong> {status?.emailVerified ? at('verified') : at('unverified')}</div>
              <div><strong>Password:</strong> {status?.hasPassword ? at('configured') : at('notConfigured')}</div>
            </div>

            <div className="sa-auth-field">
              <label>Full Name *</label>
              <input
                type="text"
                className="sa-auth-input"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
              />
            </div>

            {!status?.mobileVerified && (
              <div className="sa-auth-field">
                <label>{at('mobileTab')} ({at('unverified')})</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    type="tel"
                    className="sa-auth-input"
                    value={mobileInput}
                    onChange={(e) => setMobileInput(e.target.value)}
                    placeholder="+91 9876543210"
                    style={{ flex: 1 }}
                  />
                  <button type="button" className="btn small" onClick={handleSendMobileOtp}>
                    {at('sendOtp')}
                  </button>
                </div>
                {mobileOtpSent && (
                  <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                    <input
                      type="text"
                      className="sa-auth-input"
                      value={mobileOtp}
                      onChange={(e) => setMobileOtp(e.target.value)}
                      placeholder={at('enterOtp')}
                      style={{ flex: 1 }}
                    />
                    <button type="button" className="btn gold small" onClick={handleVerifyMobileOtp}>
                      {at('verifyOtp')}
                    </button>
                  </div>
                )}
              </div>
            )}

            {!status?.emailVerified && (
              <div className="sa-auth-field">
                <label>{at('emailTab')} ({at('unverified')})</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    type="email"
                    className="sa-auth-input"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="devotee@example.com"
                    style={{ flex: 1 }}
                  />
                  <button type="button" className="btn small" onClick={handleSendEmailOtp}>
                    {at('sendOtp')}
                  </button>
                </div>
                {emailOtpSent && (
                  <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                    <input
                      type="text"
                      className="sa-auth-input"
                      value={emailOtp}
                      onChange={(e) => setEmailOtp(e.target.value)}
                      placeholder={at('enterOtp')}
                      style={{ flex: 1 }}
                    />
                    <button type="button" className="btn gold small" onClick={handleVerifyEmailOtp}>
                      {at('verifyOtp')}
                    </button>
                  </div>
                )}
              </div>
            )}

            {!status?.hasPassword && (
              <>
                <div className="sa-auth-field">
                  <label>{at('newPassword')}</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      className="sa-auth-input"
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 15 characters"
                      style={{ flex: 1 }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      style={{ padding: '0 12px', borderRadius: 8, border: '1px solid #d4ae60', background: '#fbf5e6', color: '#173D32', fontWeight: 700 }}
                    >
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                  <small style={{ color: '#6b5441' }}>{at('passwordPolicyHint')}</small>
                </div>
                <div className="sa-auth-field">
                  <label>{at('confirmPassword')}</label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="sa-auth-input"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                  />
                </div>
              </>
            )}

            <div className="sa-auth-field">
              <label>Desired Experience</label>
              <div className="sa-auth-role-tabs">
                <button
                  type="button"
                  className={`sa-auth-role-btn ${desiredRole === 'CUSTOMER' ? 'active' : ''}`}
                  onClick={() => setDesiredRole('CUSTOMER')}
                >
                  Devotee
                </button>
                <button
                  type="button"
                  className={`sa-auth-role-btn ${desiredRole === 'DHARMA_KARTHA' ? 'active' : ''}`}
                  onClick={() => setDesiredRole('DHARMA_KARTHA')}
                >
                  Dharma Kartha
                </button>
              </div>
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, marginBottom: 14 }}>
              <input type="checkbox" checked={termsAccepted} onChange={(e) => setTermsAccepted(e.target.checked)} />
              <span>I accept the Terms &amp; Conditions and Privacy Policy</span>
            </label>

            <button type="submit" className="sa-auth-submit-btn" disabled={submitting}>
              {submitting ? 'Saving...' : at('completeAccountBtn')}
            </button>
            <button
              type="button"
              onClick={() => navigate('/home')}
              style={{ marginTop: 10, background: 'transparent', border: 'none', color: '#173D32', fontWeight: 700, cursor: 'pointer', width: '100%' }}
            >
              {at('skipForNow')}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
