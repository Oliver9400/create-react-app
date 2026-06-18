import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useGmail } from '../hooks/useGmail';
import { useClaude } from '../hooks/useClaude';

export default function DraftPanel({ email, to, subject, onClose }) {
  const { state, dispatch } = useApp();
  const { saveDraft, send } = useGmail();
  const { generateDraft } = useClaude();

  const storedDraft = state.drafts[email.id] || '';
  const [body, setBody] = useState(storedDraft);
  const [sending, setSending] = useState(false);
  const [saving, setSaving] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [instructions, setInstructions] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setBody(state.drafts[email.id] || '');
  }, [state.drafts, email.id]);

  const handleRegenerate = async () => {
    setRegenerating(true);
    setError('');
    try {
      const emailWithInstructions = instructions
        ? { ...email, body: `${email.body}\n\n[ADDITIONAL INSTRUCTIONS: ${instructions}]` }
        : email;
      await generateDraft(emailWithInstructions, email.id);
    } catch (e) {
      setError(e.message);
    } finally {
      setRegenerating(false);
    }
  };

  const handleSend = async () => {
    if (!body.trim()) return;
    setSending(true);
    setError('');
    try {
      await send(to, subject, body, email.id);
      setSent(true);
      dispatch({ type: 'SET_DRAFT', payload: { emailId: email.id, draft: '' } });
      setTimeout(onClose, 1500);
    } catch (e) {
      setError(e.message);
    } finally {
      setSending(false);
    }
  };

  const handleSaveDraft = async () => {
    setSaving(true);
    setError('');
    try {
      await saveDraft(to, subject, body);
      dispatch({ type: 'SET_DRAFT', payload: { emailId: email.id, draft: body } });
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  if (sent) {
    return (
      <div className="draft-panel">
        <div className="sent-confirmation">
          <span>✅</span>
          <h3>Email sent!</h3>
        </div>
      </div>
    );
  }

  return (
    <div className="draft-panel">
      <div className="draft-header">
        <h3>✉️ Draft Reply</h3>
        <button className="close-btn-small" onClick={onClose}>✕</button>
      </div>

      <div className="draft-recipients">
        <span className="draft-label">To:</span>
        <span className="draft-to">{to}</span>
      </div>
      <div className="draft-recipients">
        <span className="draft-label">Subject:</span>
        <span className="draft-to">{subject}</span>
      </div>

      <textarea
        className="draft-textarea"
        value={body}
        onChange={(e) => {
          setBody(e.target.value);
          dispatch({ type: 'SET_DRAFT', payload: { emailId: email.id, draft: e.target.value } });
        }}
        placeholder="Your reply..."
        rows={10}
      />

      <div className="regenerate-section">
        <input
          type="text"
          className="form-input"
          placeholder="Optional: add instructions for regeneration (e.g., 'be more formal')"
          value={instructions}
          onChange={(e) => setInstructions(e.target.value)}
        />
        <button className="btn-ghost" onClick={handleRegenerate} disabled={regenerating}>
          {regenerating ? '🔄 Regenerating…' : '🤖 Regenerate'}
        </button>
      </div>

      {error && <div className="draft-error">⚠️ {error}</div>}

      <div className="draft-actions">
        <button className="btn-primary" onClick={handleSend} disabled={sending || !body.trim()}>
          {sending ? 'Sending…' : '📤 Send'}
        </button>
        <button className="btn-secondary" onClick={handleSaveDraft} disabled={saving || !body.trim()}>
          {saving ? 'Saving…' : '💾 Save Draft'}
        </button>
        <button className="btn-ghost" onClick={onClose}>Discard</button>
      </div>
    </div>
  );
}
