import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  getApiKey, setApiKey, clearApiKey,
  getOAuthClientId, setOAuthClientId,
  getSettings, saveSettings, clearAll,
} from '../utils/storage';

export default function SettingsModal() {
  const { dispatch } = useApp();
  const [apiKey, setApiKeyState] = useState(getApiKey());
  const [clientId, setClientId] = useState(getOAuthClientId());
  const settings = getSettings();
  const [maxEmails, setMaxEmails] = useState(settings.maxEmails || 30);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const handleSave = () => {
    setError('');
    if (apiKey && !apiKey.startsWith('sk-ant-')) {
      return setError('Claude API Key should start with sk-ant-');
    }
    if (apiKey) setApiKey(apiKey);
    else clearApiKey();
    setOAuthClientId(clientId);
    saveSettings({ maxEmails: parseInt(maxEmails, 10) });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleClearData = () => {
    if (window.confirm('This will clear all cached data and credentials. You will need to set up the app again.')) {
      clearAll();
      dispatch({ type: 'CLEAR_AUTH' });
      dispatch({ type: 'TOGGLE_SETTINGS' });
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <h2>⚙️ Settings</h2>
          <button className="close-btn" onClick={() => dispatch({ type: 'TOGGLE_SETTINGS' })}>✕</button>
        </div>

        <div className="modal-body">
          <div className="settings-section">
            <h3>API Keys</h3>
            <div className="form-group">
              <label>Claude API Key</label>
              <input
                type="password"
                className="form-input"
                value={apiKey}
                onChange={(e) => setApiKeyState(e.target.value)}
                placeholder="sk-ant-..."
              />
              <span className="form-hint">Get your key at console.anthropic.com</span>
            </div>
          </div>

          <div className="settings-section">
            <h3>Google OAuth</h3>
            <div className="form-group">
              <label>OAuth Client ID</label>
              <input
                type="text"
                className="form-input"
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                placeholder="xxxxxxxx.apps.googleusercontent.com"
              />
              <span className="form-hint">
                From Google Cloud Console → APIs → Credentials
              </span>
            </div>
          </div>

          <div className="settings-section">
            <h3>Email Settings</h3>
            <div className="form-group">
              <label>Max emails to fetch</label>
              <input
                type="number"
                className="form-input"
                value={maxEmails}
                onChange={(e) => setMaxEmails(e.target.value)}
                min={10}
                max={200}
              />
            </div>
          </div>

          <div className="settings-section">
            <h3>Security Note</h3>
            <div className="security-note">
              🔒 Your API key and OAuth credentials are stored in your browser's localStorage.
              They are never sent to any third-party server. This app makes direct API calls
              to Google and Anthropic from your browser.
            </div>
          </div>

          {error && <div className="setup-error">{error}</div>}

          <div className="modal-actions">
            <button className={`btn-primary ${saved ? 'btn-success' : ''}`} onClick={handleSave}>
              {saved ? '✅ Saved!' : 'Save Settings'}
            </button>
            <button className="btn-danger" onClick={handleClearData}>
              🗑️ Clear All Data
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
