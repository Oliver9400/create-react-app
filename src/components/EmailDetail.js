import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useClaude } from '../hooks/useClaude';
import { useGmail } from '../hooks/useGmail';
import DraftPanel from './DraftPanel';
import AttachmentCard from './AttachmentCard';

export default function EmailDetail() {
  const { state, dispatch } = useApp();
  const { generateDraft, extractTodos, hasApiKey } = useClaude();
  const { getAttachment } = useGmail();

  const email = state.emails.find((e) => e.id === state.selectedEmailId);
  const [showDraft, setShowDraft] = useState(false);
  const [attachmentInsights, setAttachmentInsights] = useState({});
  const [extractingTodos, setExtractingTodos] = useState(false);
  const [generatingDraft, setGeneratingDraft] = useState(false);
  const [todosExtracted, setTodosExtracted] = useState(false);
  const [showBody, setShowBody] = useState('text');

  useEffect(() => {
    setShowDraft(false);
    setTodosExtracted(false);
  }, [state.selectedEmailId]);

  if (!email) return null;

  const existingDraft = state.drafts[email.id];

  const handleGenerateDraft = async () => {
    if (!hasApiKey()) return alert('Add your Claude API key in Settings first.');
    setGeneratingDraft(true);
    try {
      await generateDraft(email, email.id);
      setShowDraft(true);
    } finally {
      setGeneratingDraft(false);
    }
  };

  const handleExtractTodos = async () => {
    if (!hasApiKey()) return alert('Add your Claude API key in Settings first.');
    setExtractingTodos(true);
    try {
      await extractTodos([email]);
      setTodosExtracted(true);
    } finally {
      setExtractingTodos(false);
    }
  };

  const handleAnalyzeAttachment = async (attachment) => {
    if (!hasApiKey()) return alert('Add your Claude API key in Settings first.');
    setAttachmentInsights((prev) => ({ ...prev, [attachment.id]: { loading: true } }));
    try {
      const content = await getAttachment(attachment.messageId, attachment.id);
      if (!content) throw new Error('Could not fetch attachment content');

      const { analyzeAttachment } = await import('../services/claude');
      const result = await analyzeAttachment(attachment.filename, content, email);
      setAttachmentInsights((prev) => ({ ...prev, [attachment.id]: { ...result, loading: false } }));
    } catch (err) {
      setAttachmentInsights((prev) => ({
        ...prev,
        [attachment.id]: { error: err.message, loading: false },
      }));
    }
  };

  const senderEmail = email.from?.match(/<([^>]+)>/) ? email.from.match(/<([^>]+)>/)[1] : email.from;
  const replySubject = email.subject.startsWith('Re:') ? email.subject : `Re: ${email.subject}`;

  return (
    <div className="email-detail">
      <div className="email-detail-overlay" onClick={() => dispatch({ type: 'SET_SELECTED_EMAIL', payload: null })} />
      <div className="email-detail-panel">
        <div className="detail-header">
          <button
            className="close-btn"
            onClick={() => dispatch({ type: 'SET_SELECTED_EMAIL', payload: null })}
          >
            ✕
          </button>
          <div className="detail-meta">
            <h2 className="detail-subject">{email.subject}</h2>
            <div className="detail-from">
              <span className="detail-avatar">{(email.from || '?').slice(0, 2).toUpperCase()}</span>
              <div>
                <span className="detail-sender">{email.from}</span>
                <span className="detail-date">{new Date(email.date).toLocaleString()}</span>
              </div>
            </div>
            {email.priority && (
              <div className={`detail-priority priority-${email.priority.toLowerCase()}`}>
                {email.priority} Priority
                {email.priorityReason && <span className="priority-reason"> — {email.priorityReason}</span>}
              </div>
            )}
            {email.suggestedAction && (
              <div className="suggested-action">
                <span>💡</span> {email.suggestedAction}
              </div>
            )}
          </div>
        </div>

        <div className="action-bar">
          <button
            className="btn-primary action-btn"
            onClick={handleGenerateDraft}
            disabled={generatingDraft}
          >
            {generatingDraft ? '🤖 Generating…' : existingDraft ? '✏️ Edit Draft' : '✉️ Draft Reply'}
          </button>
          <button
            className={`action-btn ${todosExtracted ? 'btn-success' : 'btn-secondary'}`}
            onClick={handleExtractTodos}
            disabled={extractingTodos}
          >
            {extractingTodos ? '🔄 Extracting…' : todosExtracted ? '✅ Todos Extracted' : '📋 Extract Todos'}
          </button>
          <button
            className="btn-ghost action-btn"
            onClick={() => {
              dispatch({ type: 'SET_VIEW', payload: 'inbox' });
              dispatch({ type: 'SET_SELECTED_EMAIL', payload: null });
            }}
          >
            Archive
          </button>
        </div>

        {email.body && (
          <div className="body-toggle">
            <button className={showBody === 'text' ? 'active' : ''} onClick={() => setShowBody('text')}>Plain text</button>
          </div>
        )}

        <div className="detail-body">
          <pre className="email-body-text">{email.body || email.snippet}</pre>
        </div>

        {email.attachments?.length > 0 && (
          <div className="attachments-section">
            <h3 className="section-title">📎 Attachments ({email.attachments.length})</h3>
            <div className="attachments-grid">
              {email.attachments.map((att) => (
                <AttachmentCard
                  key={att.id}
                  attachment={att}
                  insights={attachmentInsights[att.id]}
                  onAnalyze={() => handleAnalyzeAttachment(att)}
                />
              ))}
            </div>
          </div>
        )}

        {showDraft && (
          <DraftPanel
            email={email}
            to={senderEmail}
            subject={replySubject}
            onClose={() => setShowDraft(false)}
          />
        )}
      </div>
    </div>
  );
}
