import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from './apiConfig';
import { websiteAuthorizedFetch, clearWebsiteSession } from './apiClient';
import { useLanguage } from './LanguageContext';
import { getAuthText } from './authTranslations';
import ProfilePortalLayout from './ProfilePortalLayout';

export default function AccountSecurityPage({ profile, god, notify }) {
  const navigate = useNavigate();
  const { currentLanguage } = useLanguage();
  const at = (key) => getAuthText(currentLanguage, key);

  const [loading, setLoading] = useState(true);
  const [linked, setLinked] = useState(null);
  const [sessions, setSessions] = useState([]);

  const [mobileModal, setMobileModal] = useState(false);
  const [newMobile, setNewMobile] = useState('');
  const [mobileOtp, setMobileOtp] = useState('');
  const [mobileOtpSent, setMobileOtpSent] = useState(false);

  const [emailModal, setEmailModal] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [emailOtp, setEmailOtp] = useState('');
  const [emailOtpSent, setEmailOtpSent] = useState(false);

  const [pwModal, setPwModal] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPw, setShowPw] = useState(false);

  const loadSecurityData = async () => {
    setLoading(true);
    try {
      const [linkedRes, sessionsRes] = await Promise.all([
        websiteAuthorizedFetch(`${API_BASE_URL}/users/me/linked-accounts`),
        websiteAuthorizedFetch(`${API_BASE_URL}/users/me/sessions`),
      ]);
      const linkedJson = await linkedRes.json().catch(() => ({}));
      const sessionsJson = await sessionsRes.json().catch(() => ({}));
      if (linkedRes.ok && linkedJson.linkedAccounts) {
        setLinked(linkedJson.linkedAccounts);
      }
      if (sessionsRes.ok && Array.isArray(sessionsJson.sessions)) {
        setSessions(sessionsJson.sessions);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSecurityData();
  }, []);

  const handleRequestMobileOtp = async () => {
    const res = await websiteAuthorizedFetch(`${API_BASE_URL}/users/me/mobile/request-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phoneNumber: newMobile.trim() }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return notify(json?.message || 'Failed to send mobile OTP', 'error');
    setMobileOtpSent(true);
    notify('OTP sent to your mobile number', 'success');
  };

  const handleVerifyMobile = async () => {
    const res = await websiteAuthorizedFetch(`${API_BASE_URL}/users/me/mobile/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phoneNumber: newMobile.trim(), otp: mobileOtp.trim() }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return notify(json?.message || 'Verification failed', 'error');
    notify('Mobile number verified and linked', 'success');
    setMobileModal(false);
    setMobileOtpSent(false);
    setNewMobile('');
    setMobileOtp('');
    await loadSecurityData();
  };

  const handleRequestEmailOtp = async () => {
    const res = await websiteAuthorizedFetch(`${API_BASE_URL}/users/me/email/request-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: newEmail.trim() }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return notify(json?.message || 'Failed to send email OTP', 'error');
    setEmailOtpSent(true);
    notify('Verification code sent to email', 'success');
  };

  const handleVerifyEmail = async () => {
    const res = await websiteAuthorizedFetch(`${API_BASE_URL}/users/me/email/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: newEmail.trim(), otp: emailOtp.trim() }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return notify(json?.message || 'Verification failed', 'error');
    notify('Email verified and linked', 'success');
    setEmailModal(false);
    setEmailOtpSent(false);
    setNewEmail('');
    setEmailOtp('');
    await loadSecurityData();
  };

  const handleSavePassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 15) return notify('Password must be at least 15 characters', 'error');
    if (newPassword !== confirmPassword) return notify('Passwords do not match', 'error');

    const hasExisting = Boolean(linked?.password?.configured);
    const endpoint = hasExisting ? '/users/me/change-password' : '/users/me/create-password';
    const payload = hasExisting
      ? { currentPassword, newPassword, confirmPassword }
      : { password: newPassword, confirmPassword };

    const res = await websiteAuthorizedFetch(`${API_BASE_URL}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return notify(json?.message || 'Failed to update password', 'error');
    notify(json.message || 'Password updated successfully', 'success');
    setPwModal(false);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    await loadSecurityData();
  };

  const handleUnlink = async (provider) => {
    const res = await websiteAuthorizedFetch(`${API_BASE_URL}/users/me/unlink-provider`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return notify(json?.message || 'Unable to unlink provider', 'error');
    notify(`${provider} unlinked`, 'success');
    await loadSecurityData();
  };

  const handleRevokeSession = async (sessionId) => {
    const res = await websiteAuthorizedFetch(`${API_BASE_URL}/users/me/sessions/${sessionId}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      notify('Session revoked', 'success');
      await loadSecurityData();
    }
  };

  const handleLogoutAll = async () => {
    const res = await websiteAuthorizedFetch(`${API_BASE_URL}/users/me/sessions/logout-all`, {
      method: 'POST',
    });
    if (res.ok) {
      clearWebsiteSession();
      notify('Logged out from all devices', 'success');
      navigate('/auth-login');
    }
  };

  return (
    <ProfilePortalLayout
      profile={profile}
      god={god}
      title={at('accountSecurityTitle')}
      subtitle={at('accountSecuritySubtitle')}
    >
      {loading ? (
        <div className="dk-card" style={{ padding: 24 }}>Loading security status...</div>
      ) : (
        <div style={{ display: 'grid', gap: 16 }}>
          <div className="dk-card" style={{ padding: 20 }}>
            <h3 style={{ marginTop: 0, color: '#173D32' }}>Contact Verification</h3>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #eadcc0' }}>
              <div>
                <strong>{at('mobileTab')}:</strong> {linked?.mobile?.value || at('notAdded')}{' '}
                <span className="tag">{linked?.mobile?.verified ? at('verified') : at('unverified')}</span>
              </div>
              <button type="button" className="btn small" onClick={() => setMobileModal(true)}>
                {linked?.mobile?.value ? at('update') : at('verify')}
              </button>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0' }}>
              <div>
                <strong>{at('emailTab')}:</strong> {linked?.email?.value || at('notAdded')}{' '}
                <span className="tag">{linked?.email?.verified ? at('verified') : at('unverified')}</span>
              </div>
              <button type="button" className="btn small" onClick={() => setEmailModal(true)}>
                {linked?.email?.value ? at('update') : at('verify')}
              </button>
            </div>
          </div>

          <div className="dk-card" style={{ padding: 20 }}>
            <h3 style={{ marginTop: 0, color: '#173D32' }}>{at('accountSecurityTitle')}</h3>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #eadcc0' }}>
              <div>
                <strong>{at('passwordMode')}:</strong>{' '}
                <span>{linked?.password?.configured ? at('configured') : at('notConfigured')}</span>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="btn gold small" onClick={() => setPwModal(true)}>
                  {linked?.password?.configured ? at('change') : at('create')}
                </button>
                <button type="button" className="btn outline small" onClick={() => navigate('/forgot-password')}>
                  {at('forgotPassword')}
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #eadcc0' }}>
              <div>
                <strong>Google:</strong> {linked?.google?.connected ? at('connected') : at('notConnected')}
              </div>
              {linked?.google?.connected && (
                <button type="button" className="btn outline small" onClick={() => handleUnlink('google')}>
                  {at('unlink')}
                </button>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0' }}>
              <div>
                <strong>Apple:</strong> {linked?.apple?.connected ? at('connected') : at('notConnected')}
              </div>
              {linked?.apple?.connected && (
                <button type="button" className="btn outline small" onClick={() => handleUnlink('apple')}>
                  {at('unlink')}
                </button>
              )}
            </div>
          </div>

          <div className="dk-card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ margin: 0, color: '#173D32' }}>{at('activeSessions')}</h3>
              <button type="button" className="btn outline small" onClick={handleLogoutAll}>
                {at('logoutAllDevices')}
              </button>
            </div>
            {sessions.length === 0 ? (
              <p style={{ margin: 0, color: '#6b5441' }}>No active sessions reported.</p>
            ) : (
              sessions.map((s) => (
                <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #eadcc0' }}>
                  <div>
                    <strong>{s.deviceName || s.platform || 'Web / Mobile Device'}</strong>{' '}
                    {s.isCurrent && <span className="tag">{at('currentDevice')}</span>}
                    <div style={{ fontSize: 12, color: '#6b5441' }}>
                      Last active: {new Date(s.lastUsedAt || s.createdAt).toLocaleString()}
                    </div>
                  </div>
                  {!s.isCurrent && (
                    <button type="button" className="btn outline small" onClick={() => handleRevokeSession(s.id)}>
                      {at('revoke')}
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {mobileModal && (
        <div className="modal-scrim">
          <div className="logout-modal" style={{ maxWidth: 420 }}>
            <h3>{at('mobileTab')}</h3>
            <input
              type="tel"
              className="sa-auth-input"
              value={newMobile}
              onChange={(e) => setNewMobile(e.target.value)}
              placeholder="+91 9876543210"
              style={{ width: '100%', marginBottom: 10 }}
            />
            {mobileOtpSent && (
              <input
                type="text"
                className="sa-auth-input"
                value={mobileOtp}
                onChange={(e) => setMobileOtp(e.target.value)}
                placeholder={at('enterOtp')}
                style={{ width: '100%', marginBottom: 10 }}
              />
            )}
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button type="button" className="btn outline small" onClick={() => setMobileModal(false)}>Cancel</button>
              {!mobileOtpSent ? (
                <button type="button" className="btn gold small" onClick={handleRequestMobileOtp}>{at('sendOtp')}</button>
              ) : (
                <button type="button" className="btn gold small" onClick={handleVerifyMobile}>{at('verifyOtp')}</button>
              )}
            </div>
          </div>
        </div>
      )}

      {emailModal && (
        <div className="modal-scrim">
          <div className="logout-modal" style={{ maxWidth: 420 }}>
            <h3>{at('emailTab')}</h3>
            <input
              type="email"
              className="sa-auth-input"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="devotee@example.com"
              style={{ width: '100%', marginBottom: 10 }}
            />
            {emailOtpSent && (
              <input
                type="text"
                className="sa-auth-input"
                value={emailOtp}
                onChange={(e) => setEmailOtp(e.target.value)}
                placeholder={at('enterOtp')}
                style={{ width: '100%', marginBottom: 10 }}
              />
            )}
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button type="button" className="btn outline small" onClick={() => setEmailModal(false)}>Cancel</button>
              {!emailOtpSent ? (
                <button type="button" className="btn gold small" onClick={handleRequestEmailOtp}>{at('sendOtp')}</button>
              ) : (
                <button type="button" className="btn gold small" onClick={handleVerifyEmail}>{at('verifyOtp')}</button>
              )}
            </div>
          </div>
        </div>
      )}

      {pwModal && (
        <div className="modal-scrim">
          <form className="logout-modal" onSubmit={handleSavePassword} style={{ maxWidth: 440, textAlign: 'left' }}>
            <h3 style={{ marginTop: 0 }}>{linked?.password?.configured ? at('changePasswordTitle') : at('createPasswordTitle')}</h3>
            {linked?.password?.configured && (
              <input
                type={showPw ? 'text' : 'password'}
                className="sa-auth-input"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder={at('currentPassword')}
                style={{ width: '100%', marginBottom: 10 }}
              />
            )}
            <input
              type={showPw ? 'text' : 'password'}
              className="sa-auth-input"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder={at('newPassword')}
              style={{ width: '100%', marginBottom: 10 }}
            />
            <input
              type={showPw ? 'text' : 'password'}
              className="sa-auth-input"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder={at('confirmPassword')}
              style={{ width: '100%', marginBottom: 8 }}
            />
            <label style={{ display: 'flex', gap: 6, fontSize: 12, marginBottom: 12 }}>
              <input type="checkbox" checked={showPw} onChange={(e) => setShowPw(e.target.checked)} />
              <span>Show passwords</span>
            </label>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button type="button" className="btn outline small" onClick={() => setPwModal(false)}>Cancel</button>
              <button type="submit" className="btn gold small">Save</button>
            </div>
          </form>
        </div>
      )}
    </ProfilePortalLayout>
  );
}
