import React, { useState, useEffect } from 'react';
import { useGmail } from '../hooks/useGmail';
import { getOAuthClientId, setOAuthClientId, getApiKey, setApiKey } from '../utils/storage';
import { useApp } from '../context/AppContext';

export default function SetupScreen() {
  const { state } = useApp();
  const { initAuth, signIn } = useGmail();
  const [clientId, setClientId] = useState(getOAuthClientId());
  const [apiKey, setApiKeyState] = useState(getApiKey());
  const [step, setStep] = useState(
    (getOAuthClientId() && getApiKey()) ? 'connect' : 'keys'
  );
  const [error, setError] = useState('');
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    if (step === 'connect' && clientId) {
      initAuth().then(() => setAuthReady(true)).catch((e) => setError(e.message));
    }
  }, [step, clientId, initAuth]);

  const handleSaveKeys = () => {
    if (!clientId.trim()) return setError('Google OAuth Client ID is required');
    if (!apiKey.trim()) return setError('Claude API Key is required');
    if (!apiKey.startsWith('sk-ant-')) return setError('Claude API Key should start with sk-ant-');
    setOAuthClientId(clientId.trim());
    setApiKey(apiKey.trim());
    setError('');
    setStep('connect');
  };

  const handleConnect = async () => {
    setError('');
    try {
      await signIn();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <div className="setup-screen">
      <div className="setup-card">
        <div className="setup-logo">
          <span className="logo-icon">✉</span>
          <h1>Email Productivity AI</h1>
          <p>Your smart inbox, powered by Claude AI</p>
        </div>

        {step === 'keys' && (
          <div className="setup-form">
            <h2>Connect your accounts</h2>
            <p className="setup-hint">Enter your credentials to get started. These are stored locally in your browser.</p>

            <div className="form-group">
              <label>Google OAuth Client ID</label>
              <input
                type="text"
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                placeholder="xxxxxxxx.apps.googleusercontent.com"
                className="form-input"
              />
              <span className="form-hint">
                Create at <strong>console.cloud.google.com</strong> → APIs → Credentials → OAuth 2.0 Client ID (Web App). Add <code>http://localhost:3000</code> as authorized origin.
              </span>
            </div>

            <div className="form-group">
              <label>Claude API Key</label>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKeyState(e.target.value)}
                placeholder="sk-ant-..."
                className="form-input"
              />
              <span className="form-hint">
                Get your key at <strong>console.anthropic.com</strong>
              </span>
            </div>

            {error && <div className="setup-error">{error}</div>}

            <button className="btn-primary btn-large" onClick={handleSaveKeys}>
              Continue →
            </button>
          </div>
        )}

        {step === 'connect' && (
          <div className="setup-form">
            <h2>Sign in with Google</h2>
            <p className="setup-hint">
              Connect your Gmail account to allow the app to read, analyse, and respond to your emails.
            </p>

            <div className="permissions-list">
              <div className="permission-item">
                <span className="perm-icon">📬</span>
                <div>
                  <strong>Read emails</strong>
                  <span>Fetch and display your inbox</span>
                </div>
              </div>
              <div className="permission-item">
                <span className="perm-icon">📝</span>
                <div>
                  <strong>Draft & send replies</strong>
                  <span>Create AI-generated responses</span>
                </div>
              </div>
              <div className="permission-item">
                <span className="perm-icon">📎</span>
                <div>
                  <strong>Access attachments</strong>
                  <span>Analyse documents and files</span>
                </div>
              </div>
            </div>

            {state.errors?.auth && <div className="setup-error">{state.errors.auth}</div>}
            {error && <div className="setup-error">{error}</div>}

            <button
              className="btn-google"
              onClick={handleConnect}
              disabled={!authReady}
            >
              <svg viewBox="0 0 24 24" width="20" height="20">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Sign in with Google
            </button>

            <button className="btn-ghost btn-small" onClick={() => setStep('keys')}>
              ← Change credentials
            </button>
          </div>
        )}

        <div className="setup-security-note">
          🔒 Your credentials are stored only in your browser's local storage. No data is sent to any third-party server.
        </div>
      </div>
    </div>
  );
}
