import React, { useState } from 'react';

function fileIcon(mimeType) {
  if (mimeType?.includes('pdf')) return '📄';
  if (mimeType?.includes('image')) return '🖼️';
  if (mimeType?.includes('word') || mimeType?.includes('document')) return '📝';
  if (mimeType?.includes('sheet') || mimeType?.includes('excel')) return '📊';
  if (mimeType?.includes('presentation') || mimeType?.includes('powerpoint')) return '📑';
  if (mimeType?.includes('zip') || mimeType?.includes('compressed')) return '🗜️';
  return '📎';
}

function formatSize(bytes) {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1048576).toFixed(1)} MB`;
}

export default function AttachmentCard({ attachment, insights, onAnalyze }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="attachment-card">
      <div className="attachment-header">
        <span className="attachment-icon">{fileIcon(attachment.mimeType)}</span>
        <div className="attachment-meta">
          <span className="attachment-name">{attachment.filename}</span>
          <span className="attachment-size">{formatSize(attachment.size)}</span>
        </div>
        {!insights && (
          <button className="btn-ghost btn-small" onClick={onAnalyze}>
            🤖 Analyse
          </button>
        )}
        {insights && !insights.loading && !insights.error && (
          <button className="btn-ghost btn-small" onClick={() => setExpanded(!expanded)}>
            {expanded ? 'Hide ▲' : 'View ▼'}
          </button>
        )}
      </div>

      {insights?.loading && (
        <div className="attachment-loading">
          <span className="spinner-small" /> Analysing document…
        </div>
      )}

      {insights?.error && (
        <div className="attachment-error">⚠️ {insights.error}</div>
      )}

      {insights && !insights.loading && !insights.error && (
        <>
          <div className={`attachment-insights ${expanded ? 'expanded' : ''}`}>
            <div className="insight-summary">{insights.summary}</div>
            {expanded && (
              <>
                {insights.keyPoints?.length > 0 && (
                  <div className="insight-section">
                    <strong>Key Points</strong>
                    <ul>
                      {insights.keyPoints.map((p, i) => <li key={i}>{p}</li>)}
                    </ul>
                  </div>
                )}
                {insights.actionItems?.length > 0 && (
                  <div className="insight-section">
                    <strong>Action Items</strong>
                    <ul>
                      {insights.actionItems.map((a, i) => <li key={i} className="action-item-text">⚡ {a}</li>)}
                    </ul>
                  </div>
                )}
                {insights.urgentFlags?.length > 0 && (
                  <div className="insight-section urgent-flags">
                    <strong>⚠️ Flags</strong>
                    <ul>
                      {insights.urgentFlags.map((f, i) => <li key={i}>{f}</li>)}
                    </ul>
                  </div>
                )}
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}
